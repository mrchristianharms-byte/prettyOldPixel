import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import test from "node:test";
import { cssGzipBudget } from "../../src/site-generation/widget/css-budget.mjs";
import { buildSiteCss } from "../../src/site-generation/generate-site.mjs";

const vendor = new URL("../../src/site-generation/vendor/", import.meta.url);
const original = await readFile(new URL("pico-2.1.1.min.css", vendor), "utf8");
const reduced = await readFile(new URL("pico-2.1.1.site.min.css", vendor), "utf8");
const custom = await readFile(new URL("../../src/site-generation/site.css", import.meta.url), "utf8");

test("reduziert die übertragenen CSS-Bytes um mindestens 30 Prozent", async () => {
  const before = gzipSync(await buildSiteCss(original, custom)).length;
  const after = gzipSync(await buildSiteCss(reduced, custom)).length;
  assert.ok(after <= before * .7, `${before} → ${after} Bytes gzip`);
  assert.ok(after <= cssGzipBudget, `${after} Bytes gzip`);
  assert.match(reduced, /Pico CSS/u);
  assert.doesNotMatch(reduced, /sourceMappingURL|@import/u);
  for (const selector of ["[data-tooltip]", "dialog{", "progress{"]) {
    assert.ok(!reduced.includes(selector), `Ungenutzte Komponente: ${selector}`);
  }
});

test("entfernt ungenutzte Framework-Animationen für Reserve beim gzip-Budget", () => {
  const keyframes = [...reduced.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)/gu)].map((match) => match[1]);
  assert.deepEqual(keyframes, []);
});

test("erhält Themen, responsive Regeln, Überschriftenabstände und interaktive Zustände", () => {
  for (const selector of ["[data-theme=light]", "[data-theme=dark]", "prefers-color-scheme:dark",
    ":focus", ":checked", "[disabled]", "details", "summary", "table", "~:is(h1,h2,h3,h4,h5,h6)"]) {
    assert.ok(reduced.includes(selector), `Benötigte Regel fehlt: ${selector}`);
  }
  assert.match(reduced, /:where\(a:not\(\[role=button\]\)\):focus-visible/u);
  assert.match(reduced, /button:is\(:hover,:active,:focus\)/u);
  assert.match(custom, /\.game-info\s*\{[^}]*border:\s*1px solid var\(--pico-muted-border-color\)[^}]*background:\s*var\(--pico-code-background-color\)/u);
  assert.match(custom, /\.player-toolbar,\s*\.player-controls,\s*\.player-setting\s*\{[^}]*flex-wrap:\s*wrap/u);
  assert.match(custom, /\.player-title\s*\{[^}]*text-align:\s*left/u);
  assert.match(custom, /\.player-controls\s*\{[^}]*justify-content:\s*flex-end[^}]*margin-left:\s*auto/u);
  for (const [, name] of custom.matchAll(/var\((--[\w-]+)/gu)) {
    assert.ok(reduced.includes(`${name}:`) || custom.includes(`${name}:`), `CSS-Variable fehlt: ${name}`);
  }
});
