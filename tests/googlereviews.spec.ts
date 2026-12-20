import {expect, test, type Locator, type Page} from "@playwright/test";

const placeId = "test-place-742";
const title = "Feedback from our customers";
const reviews = [
    {author_name: "Alex", rating: 5, text: "Great service."},
    {author_name: "Sam", rating: 3, text: "The team explained each step. ".repeat(10).trim()},
    {author_name: "Jo", rating: 4, text: "Would use again."},
];
const business = {name: "Example Business", rating: 4.7, user_ratings_total: 42, reviews};

type Preferences = {layout?: "vertical" | "horizontal"; showBusinessName?: boolean};

async function configure(page: Page, preferences: Preferences) {
    await page.route("**/default.json", route => route.fulfill({
        json: {data: {country: "gb", title, ...preferences}, integration: {requires: ["googleMaps"]}},
    }), {times: 1});
}

async function mockPlaces(page: Page) {
    await page.route("**/reactedge-runtime.json", route => route.fulfill({
        json: {integrations: {googleMaps: {apiKey: "test-key", placeId}}},
    }));
    await page.route(/^https:\/\/maps\.googleapis\.com\/maps\/api\/js\?/, route => route.fulfill({
        contentType: "application/javascript",
        body: `
            class PlacesService {
                getDetails(request, callback) {
                    document.body.dataset.placeId = request.placeId;
                    const place = ${JSON.stringify(business)};
                    const result = Object.fromEntries(request.fields.map(key => [key, place[key]]));
                    callback(result, "OK");
                }
            }
            window.google = {maps: {places: {PlacesService, PlacesServiceStatus: {OK: "OK"}}}};
            window.initMap();
        `,
    }));
}

async function openReviews(page: Page, preferences: Preferences = {}) {
    if (test.info().project.name === "local") {
        await mockPlaces(page);
        await configure(page, preferences);
    }
    await page.goto("/?reactedge_debug=eager");
    const widget = page.locator("googlereviews-widget").first();
    await expect(widget).toBeVisible();
    return widget;
}

function requireLocal() {
    test.skip(test.info().project.name !== "local", "Requires controlled Google Places data and layout settings");
}

test.describe("Business and reviews", () => {
    let widget: Locator;

    test.beforeEach(async ({page}) => {
        widget = await openReviews(page);
    });

    test("Display the heading defined in the contract.", async () => {
        const heading = widget.getByRole("heading");
        await expect(heading).toBeVisible();
        await expect(heading).toHaveText(test.info().project.name === "local" ? title : /\S/);
    });

    test("Retrieve reviews for the business identified by the Google Place ID supplied through the runtime integration.", async ({page}) => {
        requireLocal();
        await expect(page.locator("body")).toHaveAttribute("data-place-id", placeId);
        await expect(widget.getByText(business.name, {exact: true})).toBeVisible();
        await expect(widget.getByRole("listitem")).toHaveCount(reviews.length);
    });

    test("Display the business name by default unless explicitly disabled in the contract.", async ({page}) => {
        requireLocal();
        const name = widget.getByText(business.name, {exact: true});
        await expect(name).toBeVisible();
        for (const showBusinessName of [false, true]) {
            await configure(page, {showBusinessName});
            await page.reload();
            await expect(widget.getByRole("listitem")).toHaveCount(reviews.length);
            await expect(name).toBeVisible({visible: showBusinessName});
        }
    });

    test("Display the overall business rating and total number of reviews returned by Google.", async () => {
        const rating = widget.locator(".re-widget-reviews__rating");
        await expect(rating).toBeVisible();
        if (test.info().project.name === "local") {
            await expect(rating).toContainText(`${business.rating} (${business.user_ratings_total} reviews)`);
        }
    });

    test("Display the author's name, star rating and a preview of the review text for each available review.", async () => {
        requireLocal();
        const cards = widget.getByRole("listitem");
        await expect(cards).toHaveCount(reviews.length);
        for (const review of reviews) {
            const card = cards.filter({hasText: review.author_name});
            await expect(card.getByText(review.author_name, {exact: true})).toBeVisible();
            const stars = card.getByLabel(`Rating ${review.rating} out of 5`);
            await expect(stars).toBeVisible();
            await expect(stars).toHaveText("★".repeat(review.rating));
            const preview = card.locator("p");
            await expect(preview).toBeVisible();
            if (review.author_name === "Sam") {
                const excerpt = (await preview.innerText()).replace(/(\.\.\.|…)$/, "");
                expect(excerpt.length).toBeGreaterThan(0);
                expect(excerpt.length).toBeLessThan(review.text.length);
                expect(review.text.startsWith(excerpt)).toBe(true);
            } else {
                await expect(preview).toHaveText(review.text);
            }
        }
    });

    test("Display reviews in a vertical list when the layout preference is vertical or unspecified in the contract.", async ({page}) => {
        requireLocal();
        for (const layout of ["unspecified", "vertical"] as const) {
            await test.step(layout, async () => {
                if (layout === "vertical") {
                    await configure(page, {layout});
                    await page.reload();
                }
                const cards = widget.getByRole("listitem");
                await expect(cards).toHaveCount(reviews.length);
                await expect(widget.getByRole("button", {name: /Next review|Previous review/})).toHaveCount(0);
                let bottom = 0;
                for (const card of await cards.all()) {
                    await expect(card).toBeVisible();
                    const box = await card.boundingBox();
                    expect(box!.y).toBeGreaterThanOrEqual(bottom);
                    bottom = box!.y + box!.height;
                }
            });
        }
    });
});

test.describe("Review carousel", () => {
    let widget: Locator;
    let previous: Locator;
    let next: Locator;

    test.beforeEach(async ({page}) => {
        requireLocal();
        await page.emulateMedia({reducedMotion: "reduce"});
        await page.clock.install();
        widget = await openReviews(page, {layout: "horizontal", showBusinessName: false});
        previous = widget.getByRole("button", {name: "Previous review"});
        next = widget.getByRole("button", {name: "Next review"});
        await expect(next).toBeVisible();
        await expect(previous).toBeVisible();
    });

    async function expectCurrent(index: number) {
        const current = widget.getByRole("listitem");
        await expect(current).toHaveCount(1);
        await expect(current).toContainText(reviews[index]!.author_name);
        await expect(current).toBeInViewport({ratio: 0.9});
    }

    test("Display reviews in a horizontal carousel when the layout preference is horizontal in the contract.", async ({page}) => {
        await expectCurrent(0);
        const cards = widget.getByRole("listitem", {includeHidden: true});
        await expect(cards).toHaveCount(reviews.length);
        const first = await cards.first().boundingBox();
        const second = await cards.nth(1).boundingBox();
        expect(second!.x).toBeGreaterThan(first!.x);
        expect(second!.y).toBeCloseTo(first!.y);
        await expect(cards.nth(1)).not.toBeInViewport();
        await page.clock.fastForward(30_000);
        await expectCurrent(0);
    });

    test("Allow visitors to navigate to the next review in carousel mode.", async () => {
        await expectCurrent(0);
        for (let step = 1; step <= reviews.length; step++) {
            await next.click();
            await expectCurrent(step % reviews.length);
        }
    });

    test("Allow visitors to navigate to the previous review in carousel mode.", async () => {
        await expectCurrent(0);
        for (let index = reviews.length - 1; index >= 0; index--) {
            await previous.click();
            await expectCurrent(index);
        }
    });

    test("Indicate the current review position and the number of available reviews when navigating the carousel.", async () => {
        const status = widget.getByRole("status");
        await expect(status).toBeVisible();
        await expect(status).toHaveText(`Review 1 of ${reviews.length}`);
        await next.press("Enter");
        await expect(status).toHaveText(`Review 2 of ${reviews.length}`);
        await previous.click();
        await expect(status).toHaveText(`Review 1 of ${reviews.length}`);
        await previous.click();
        await expect(status).toHaveText(`Review ${reviews.length} of ${reviews.length}`);
    });
});
