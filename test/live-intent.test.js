import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import matter from "gray-matter";
import {
  archiveDocumentTitle,
  resolveLiveTitle,
  sectionHasFreshStory,
  sectionTitle,
  stripLiveClaim,
} from "../lib/live-intent.js";

const CHECKED = new Date("2026-12-06T18:00:00Z");
const LIVE_WORD = /\b(?:tonight|today)(?:['’]s)?\b/i;

test("strips tonight and today without leaving stray punctuation", () => {
  assert.equal(
    stripLiveClaim("NHL Starting Goalies Tonight, Oct. 25, 2026: Confirmed & Expected"),
    "NHL Starting Goalies, Oct. 25, 2026: Confirmed & Expected",
  );
  assert.equal(
    stripLiveClaim("Flyers Starting Goalie Tonight: Dan Vladar vs Blue Jackets (Oct. 27)"),
    "Flyers Starting Goalie: Dan Vladar vs Blue Jackets (Oct. 27)",
  );
  assert.equal(
    stripLiveClaim("Connor Hellebuyck Starts His Devils Debut at Dallas: 'He Is Going Tonight'"),
    "Connor Hellebuyck Starts His Devils Debut at Dallas: 'He Is Going'",
  );
  assert.equal(
    stripLiveClaim("Haiti vs USMNT team news: predicted lineups for today's Nations League quarter-final in Miami"),
    "Haiti vs USMNT team news: predicted lineups for Nations League quarter-final in Miami",
  );
  assert.equal(
    archiveDocumentTitle("Jets vs Islanders starting goalies tonight: Daws vs Varlamov, Nov 19"),
    "Archive: Jets vs Islanders starting goalies: Daws vs Varlamov, Nov 19",
  );
  assert.equal(
    stripLiveClaim("Nico Daws is in the Jets' starter's net for tonight, and Semyon Varlamov looks set to start for the Islanders"),
    "Nico Daws is in the Jets' starter's net, and Semyon Varlamov looks set to start for the Islanders",
  );
  assert.doesNotMatch(archiveDocumentTitle("Starting Tonight"), LIVE_WORD);
});

test("a same day title stays live and a past title becomes an archive", () => {
  const live = resolveLiveTitle("Starting goalies tonight", "2026-12-06", CHECKED);
  assert.equal(live.expired, false);
  assert.match(live.title, /tonight/i);
  const past = resolveLiveTitle("Starting goalies tonight", "2026-11-02", CHECKED);
  assert.equal(past.expired, true);
  assert.equal(past.liveLabel, "Monday, November 2, 2026");
  assert.doesNotMatch(past.title, LIVE_WORD);
  assert.doesNotMatch(past.h1, LIVE_WORD);
});

test("published live claim titles are archives on 6 Dec 2026", () => {
  const dir = path.resolve("src/content/posts");
  let seen = 0;
  for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".md"))) {
    const parsed = matter(fs.readFileSync(path.join(dir, name), "utf8"));
    for (const key of ["title", "seoTitle"]) {
      const value = parsed.data[key];
      if (typeof value !== "string") continue;
      const shown = resolveLiveTitle(value, parsed.data.liveUntil || parsed.data.date, CHECKED);
      if (!shown.liveUntil) continue;
      seen += 1;
      if (shown.liveUntil < "2026-12-06") {
        assert.equal(shown.expired, true, `${name} ${key}`);
        assert.doesNotMatch(shown.title, LIVE_WORD, `${name} ${key} title`);
        assert.doesNotMatch(shown.h1, LIVE_WORD, `${name} ${key} h1`);
      } else {
        assert.equal(shown.expired, false, `${name} ${key}`);
      }
    }
  }
  assert.ok(seen > 0, "expected at least one tonight or today title");
});

test("a desk title says today only when a story is dated today", () => {
  const posts = [
    { data: { category: "Premier League Lineups", date: "2026-11-22" }, date: "2026-11-22" },
  ];
  assert.equal(sectionHasFreshStory(posts, "Premier League Lineups", CHECKED), false);
  assert.equal(sectionTitle("Premier League Lineups", false), "Premier League Lineups: Latest News and Updates");
  assert.doesNotMatch(sectionTitle("Premier League Lineups", false), /\bToday\b/);
  const fresh = [{ data: { category: "Premier League Lineups" }, date: "2026-12-06" }];
  assert.equal(sectionHasFreshStory(fresh, "Premier League Lineups", CHECKED), true);
  assert.match(sectionTitle("Premier League Lineups", true), /Today/);
});
