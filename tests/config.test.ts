import assert from "node:assert/strict";
import {test} from "node:test";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {WidgetComponent} from "../api/ssr.tsx";
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

const contract = {
    data: {country: "gb", title: "Customer reviews"},
    integration: {requires: ["googleMaps"]},
    translations: {Reviews: "Avis"},
};
const googleMaps = {apiKey: " test-key ", placeId: " place-id "};
const runtime = {integrations: {googleMaps, unrelated: {}}};

test("preview and browser share defaults and only the browser resolves Google Maps", () => {
    const preview = readPreviewConfig(contract);
    const browser = readWidgetConfig(contract, runtime);
    assert.ok(Object.isFrozen(preview) && Object.isFrozen(browser));
    assert.deepEqual(preview, {...contract, data: {...contract.data, layout: "vertical", showBusinessName: true}});
    assert.deepEqual(browser, {...preview, integrations: {googleMaps: {apiKey: "test-key", placeId: "place-id"}}});
});

test("both readers reject invalid data and invalid Google Maps declarations", () => {
    const declarations = [[], ["other"], ["googleMaps", "googleMaps"]];
    for (const invalid of [{}, {...contract, data: {}}, {...contract, integration: undefined},
        ...declarations.map(requires => ({...contract, integration: {requires}}))]) {
        assert.throws(() => readPreviewConfig(invalid));
        assert.throws(() => readWidgetConfig(invalid, runtime));
    }
});

test("browser requires both Google Maps credentials", () => {
    assert.throws(() => readWidgetConfig(contract, undefined));
    assert.throws(() => readWidgetConfig(contract, {integrations: {}}));
    for (const field of ["apiKey", "placeId"]) {
        for (const value of [undefined, " ", 42]) {
            const integrations = {googleMaps: {...googleMaps, [field]: value}};
            assert.throws(() => readWidgetConfig(contract, {integrations}));
        }
    }
});

test("SSR and npm preview render the same reviews section without runtime", () => {
    const html = renderHtml(contract);
    assert.match(html, /^<section class="re-widget-reviews" aria-label="Customer reviews">/);
    assert.match(html, /<h3 data-googlereviews-title="true">Customer reviews<\/h3>/);
    const preview = renderToString(createElement(WidgetComponent, {contract}));
    assert.equal(preview, `<article class="reactedge-googlereviews">${html}</article>`);
});
