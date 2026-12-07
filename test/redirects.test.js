import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const TARGET = "/nhl/starting-goalies/";
const SOURCES = [
  "/starting-goalies",
  "/starting-goalies/",
  "/starting-goalies.html",
  "/starting-goalies/index.html",
];

function redirectRules(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const parts = line.split(/\s+/);
      assert.equal(parts.length, 3, `redirect line needs source, destination, and status: ${line}`);
      return { source: parts[0], destination: parts[1], code: parts[2] };
    });
}

test("old starting goalies addresses 301 to the NHL board", () => {
  const text = fs.readFileSync(new URL("../_redirects", import.meta.url), "utf8");
  const rules = redirectRules(text);
  for (const source of SOURCES) {
    const match = rules.filter((rule) => rule.source === source);
    assert.equal(match.length, 1, source);
    assert.equal(match[0].destination, TARGET);
    assert.equal(match[0].code, "301");
  }
  assert.equal(rules.length, SOURCES.length);
  const config = fs.readFileSync(new URL("../eleventy.config.js", import.meta.url), "utf8");
  assert.match(config, /addPassthroughCopy\(\{\s*_redirects:\s*"_redirects"\s*\}\)/);
});

test("the not found page stays noindex and out of the sitemap", () => {
  const page = fs.readFileSync(new URL("../src/404.njk", import.meta.url), "utf8");
  assert.match(page, /permalink:\s*\/404\.html/);
  assert.match(page, /noindex:\s*true/);
  assert.match(page, /sitemapIgnore:\s*true/);
  const sitemap = fs.readFileSync(new URL("../src/sitemap.njk", import.meta.url), "utf8");
  assert.match(sitemap, /sitemapIgnore != true/);
  assert.match(sitemap, /noindex != true/);
});
