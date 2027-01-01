#!/usr/bin/env node
/**
 * axe-core accessibility scan on home + 2 key pages of a running local server.
 * Usage: LOCAL_BASE=http://127.0.0.1:8080 node scripts/a11y-scan.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = process.env.LOCAL_BASE || "http://127.0.0.1:8080";
const OUT = process.env.A11Y_OUT || path.join(process.cwd(), "a11y-scan-results.json");
const PAGES = ["/", "/privacy/", "/nhl/starting-goalies/"];

async function scan(page, urlPath) {
  await page.goto(new URL(urlPath, BASE).toString(), { waitUntil: "networkidle", timeout: 60000 });
  await page.addScriptTag({ content: axeSource });
  const results = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    return await axe.run(document, {
      resultTypes: ["violations", "incomplete"],
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    });
  });
  return {
    path: urlPath,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
    })),
    incomplete: results.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
  };
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const report = { generatedAt: new Date().toISOString(), base: BASE, pages: [] };
for (const p of PAGES) {
  report.pages.push(await scan(page, p));
}
await browser.close();
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log("Wrote", OUT);
for (const p of report.pages) {
  console.log(p.path, "violations:", p.violations.length);
  for (const v of p.violations) console.log(" -", v.impact, v.id, v.help, `(${v.nodes})`);
}
const total = report.pages.reduce((n, p) => n + p.violations.length, 0);
if (total > 0) process.exitCode = 1;
