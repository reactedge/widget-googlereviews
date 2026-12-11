import { expect, test } from "@playwright/test";

test('Google Reviews renders the business rating and reviews after Google Maps loads', async ({ page }) => {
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
                            reviews: [{ author_name: 'Alex', rating: 5, text: 'Great service.' }]
                        }, 'OK');
                    }
                }
                window.google = { maps: { places: { PlacesService, PlacesServiceStatus: { OK: 'OK' } } } };
                window.initMap();
            `
        })
    );
    await page.goto('/?reactedge_debug=eager');

    const widget = page.locator('googlereviews-widget');
    await expect(widget.getByRole('heading', { name: 'Business Reviews' })).toBeVisible();
    await expect(widget.getByText('Example Business', { exact: true })).toBeVisible();
    await expect(widget.getByText('4.5 (12 reviews)', { exact: true })).toBeVisible();
    await expect(widget.getByRole('listitem').getByText('Great service.')).toBeVisible();
});
