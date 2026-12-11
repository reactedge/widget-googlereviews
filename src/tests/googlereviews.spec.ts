import { expect, test } from "@playwright/test";

test('Google Reviews shows its configured title when Google Maps fails to load', async ({ page }) => {
    const mapsScript = /^https:\/\/maps\.googleapis\.com\/maps\/api\/js\?/;
    await page.route(mapsScript, route => route.abort());
    const failedRequest = page.waitForEvent('requestfailed', request => mapsScript.test(request.url()));
    await page.goto('/?reactedge_debug=eager');
    await failedRequest;

    const title = page.locator('googlereviews-widget').getByRole('heading', { name: 'Business Reviews' });
    await expect(title).toBeVisible();
});
