#!/usr/bin/env node
/**
 * Static legal-pages presence check against a built _site (or SITE_DIR).
 */
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] || path.join(process.cwd(), "_site");
const required = [
  "/privacy/",
  "/terms/",
  "/disclaimer/",
  "/copyright/",
  "/sources-ethics/",
  "/corrections/",
  "/image-policy/",
  "/ad-disclosure/",
  "/contact/",
  "/about/",
];

const missing = [];
const notes = [];

for (const urlPath of required) {
  const file = path.join(root, urlPath.replace(/^\//, ""), "index.html");
  if (!fs.existsSync(file)) {
    missing.push(urlPath);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  if (urlPath === "/privacy/") {
    for (const needle of ["Cookie settings", "G-XLWSHPBTEY", "Reject", "Global Privacy Control"]) {
      if (!html.includes(needle) && !html.includes("GPC")) {
        // GPC may be spelled out
        if (needle === "Global Privacy Control" && /global privacy control|GPC/i.test(html)) continue;
        if (needle === "Reject" && !/Reject/.test(html)) notes.push(`privacy missing mention: ${needle}`);
        else if (needle !== "Reject") notes.push(`privacy missing mention: ${needle}`);
      }
    }
    if (!/Joshua Israel Ventures LLC/.test(html)) notes.push("privacy missing LLC operator name");
  }
  if (urlPath === "/image-policy/" && !/logos|player photos|LEGAL_HOLD_THIRD_PARTY_MARKS/i.test(html)) {
    notes.push("image-policy missing third-party marks hold language");
  }
  if (urlPath === "/corrections/" && !/takedown/i.test(html)) {
    notes.push("corrections missing takedown request language");
  }
  if (urlPath === "/contact/" && !/takedown/i.test(html)) {
    notes.push("contact missing takedown request language");
  }
  if (urlPath === "/sources-ethics/" && !/restate/i.test(html)) {
    notes.push("sources-ethics missing restate-rather-than-copy guidance");
  }
}

if (missing.length) {
  console.error("Missing legal pages:", missing.join(", "));
  process.exit(1);
}

console.log("Legal pages check: OK");
for (const n of notes) console.log("note:", n);
if (notes.length) process.exitCode = 0;
