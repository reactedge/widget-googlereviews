import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import contract from "../public/default.json" with { type: "json" };
import { Widget } from "../dist/npm/index.js";
import { WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: false });
assert.equal(typeof Widget, "function");
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract }));
assert.ok(html.includes(`class="reactedge-${id}"`));
assert.ok(html.includes(`aria-label="${contract.data.title}"`));
assert.ok(html.includes(`>${contract.data.title}</h3>`));
assert.throws(() => renderToStaticMarkup(createElement(WidgetComponent, { contract: {} })));
