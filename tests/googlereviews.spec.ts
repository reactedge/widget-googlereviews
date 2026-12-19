import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, info) => {
    if (info.project.name !== "local") return;
    await page.route("**/reactedge-runtime.json", route => route.fulfill({
        json: {integrations: {googleMaps: {apiKey: "test-key", placeId: "test-place"}}},
    }));
    await page.route(/^https:\/\/maps\.googleapis\.com\/maps\/api\/js\?/, route =>
        route.fulfill({
            contentType: 'text/javascript',
            body: `
                class PlacesService {
                    getDetails(_request, callback) {
                        callback({
                            name: 'Example Business',
                            rating: 4.5,
                            user_ratings_total: 12,
                            reviews: [
                                { author_name: 'Alex', rating: 5, text: 'Great service.' },
                                { author_name: 'Sam', rating: 4, text: 'Would use again.' }
                            ]
                        }, 'OK');
                    }
                }
                window.google = { maps: { places: { PlacesService, PlacesServiceStatus: { OK: 'OK' } } } };
                window.initMap();
            `
        })
    );
});

test("Google Reviews displays the configured heading and business rating", async ({page}) => {
    await page.goto("/?reactedge_debug=eager");
    const reviews = page.locator("googlereviews-widget").first();
    await expect(reviews.locator("[data-googlereviews-title]")).toHaveText(/\S/);
    await expect(reviews.locator(".re-widget-reviews__rating")).toBeVisible();
});

test("Google Reviews shows all reviews without navigation when no layout is specified", async ({ page }) => {
    test.skip(test.info().project.name !== "local", "Uses the local contract and mock Google Places service");
    await page.route('**/default.json', route => route.fulfill({
        json: {
            data: { country: 'gb', title: 'Business Reviews' },
            integration: { requires: ['googleMaps'] }
        }
    }));
    await page.goto('/?reactedge_debug=eager');

    const widget = page.locator('googlereviews-widget');
    await expect(widget.getByRole('heading', { name: 'Business Reviews' })).toBeVisible();
    await expect(widget.getByText('Example Business', { exact: true })).toBeVisible();
    await expect(widget.getByText('4.5 (12 reviews)', { exact: true })).toBeVisible();
    await expect(widget.getByRole('listitem')).toHaveCount(2);
    for (const review of await widget.getByRole('listitem').all()) await expect(review).toBeVisible();
    await expect(widget.getByRole('button', { name: 'Next review' })).toHaveCount(0);
});

test("Visitors can navigate Google reviews manually and wrap from either end of the carousel", async ({ page }) => {
    test.skip(test.info().project.name !== "local", "Uses the local contract and mock Google Places service");
    await page.route('**/default.json', route => route.fulfill({
        json: {
            data: { country: 'gb', title: 'Business Reviews', layout: 'horizontal', showBusinessName: false },
            integration: { requires: ['googleMaps'] }
        }
    }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('/?reactedge_debug=eager');

    const widget = page.locator('googlereviews-widget');
    const previous = widget.getByRole('button', { name: 'Previous review' });
    const next = widget.getByRole('button', { name: 'Next review' });
    const first = widget.getByText('Great service.');
    const second = widget.getByText('Would use again.');

    await expect(first).toBeInViewport();
    await expect(widget.getByText('Example Business', { exact: true })).toHaveCount(0);
    await expect(widget.getByText('4.5 (12 reviews)', { exact: true })).toBeVisible();
    await expect(second).not.toBeInViewport();
    await page.clock.fastForward(30_000);
    await expect(widget.getByRole('status')).toHaveText('Review 1 of 2');

    await previous.click();
    await expect(second).toBeInViewport();
    await expect(first).not.toBeInViewport();
    await expect(widget.getByRole('listitem')).toHaveCount(1);

    await next.press('Enter');
    await expect(first).toBeInViewport();
    await next.click();
    await expect(second).toBeInViewport();
    await next.click();
    await expect(widget.getByRole('status')).toHaveText('Review 1 of 2');
});
