#!/usr/bin/env node
/**
 * Consent network/storage test (Playwright).
 * Targets LIVE_BASE (default https://lineupconfirmed.com) and LOCAL_BASE if set.
 * Records third-party analytics/ad requests before interaction, after Reject,
 * after withdraw, after Accept, and with Sec-GPC: 1.
 * Note: real geo-IP cannot be simulated; locales approximate US vs EEA-like contexts.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const LIVE = process.env.LIVE_BASE || "https://lineupconfirmed.com";
const LOCAL = process.env.LOCAL_BASE || "";
const OUT = process.env.CONSENT_OUT || path.join(process.cwd(), "consent-test-results.json");

const TRACKERS = [
  "googletagmanager",
  "google-analytics",
  "googlesyndication",
  "pagead2",
  "doubleclick",
  "fundingchoices",
  "googleadservices",
  "cloudflareinsights",
];

function isTracker(url) {
  const u = String(url).toLowerCase();
  return TRACKERS.some((t) => u.includes(t));
}

async function runContext(browser, label, locale, timezoneId, extraHTTPHeaders, base, pathName, actions, opts = {}) {
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders,
  });
  if (opts.simulateGpc) {
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
        get: () => true,
      });
    });
  }
  const page = await context.newPage();
  const requests = [];
  page.on("request", (req) => {
    const url = req.url();
    if (isTracker(url)) requests.push({ url, at: new Date().toISOString() });
  });

  const result = {
    label,
    base,
    path: pathName,
    locale,
    timezoneId,
    gpcHeader: !!(extraHTTPHeaders && extraHTTPHeaders["Sec-GPC"]),
    phases: {},
  };

  async function snapshot(phase) {
    const cookies = await context.cookies();
    const storage = await page.evaluate(() => {
      const out = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out[k] = localStorage.getItem(k);
      }
      return out;
    });
    result.phases[phase] = {
      trackerRequests: requests.map((r) => r.url),
      cookies: cookies.map((c) => ({ name: c.name, domain: c.domain })),
      localStorage: storage,
    };
    requests.length = 0;
  }

  await page.goto(new URL(pathName, base).toString(), { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  await snapshot("before_interaction");

  for (const action of actions) {
    if (action === "reject") {
      const btn = page.locator("#cookie-reject");
      if (await btn.count()) {
        await page.locator("#cookie-banner").evaluate((el) => {
          el.hidden = false;
        });
        await btn.click({ force: true });
        await page.waitForTimeout(1200);
      }
      await snapshot("after_reject");
    } else if (action === "withdraw") {
      const link = page.locator("#footer-cookie-settings");
      if (await link.count()) {
        await link.click({ force: true });
        await page.waitForTimeout(1200);
      }
      await snapshot("after_withdraw");
    } else if (action === "accept") {
      const btn = page.locator("#cookie-accept");
      if (await btn.count()) {
        await page.locator("#cookie-banner").evaluate((el) => {
          el.hidden = false;
        });
        await btn.click({ force: true });
        await page.waitForTimeout(2500);
      }
      await snapshot("after_accept");
    }
  }

  await context.close();
  return result;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const targets = [{ name: "live", base: LIVE }];
  if (LOCAL) targets.push({ name: "local", base: LOCAL });

  const report = {
    generatedAt: new Date().toISOString(),
    note: "Real geo-IP cannot be simulated; de-DE/Europe/Berlin is an EEA-like locale/timezone only.",
    targets: [],
  };

  for (const target of targets) {
    const rows = [];
    rows.push(
      await runContext(
        browser,
        `${target.name}-US`,
        "en-US",
        "America/New_York",
        {},
        target.base,
        "/",
        ["reject", "withdraw", "accept"],
      ),
    );
    rows.push(
      await runContext(
        browser,
        `${target.name}-EEA-like`,
        "de-DE",
        "Europe/Berlin",
        {},
        target.base,
        "/",
        ["reject", "accept"],
      ),
    );
    rows.push(
      await runContext(
        browser,
        `${target.name}-GPC`,
        "en-US",
        "America/New_York",
        { "Sec-GPC": "1" },
        target.base,
        "/",
        [],
        { simulateGpc: true },
      ),
    );
    report.targets.push({ target: target.name, base: target.base, runs: rows });
  }

  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log("Wrote", OUT);

  // Branch expectation helper: local should have zero trackers before accept / after reject.
  for (const block of report.targets) {
    if (block.target !== "local") continue;
    for (const run of block.runs) {
      for (const phase of ["before_interaction", "after_reject", "after_withdraw"]) {
        const p = run.phases[phase];
        if (!p) continue;
        if (p.trackerRequests.length) {
          console.error(`FAIL ${run.label} ${phase}:`, p.trackerRequests);
          process.exitCode = 1;
        } else {
          console.log(`OK ${run.label} ${phase}: no tracker requests`);
        }
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
