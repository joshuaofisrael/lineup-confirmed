import assert from "node:assert/strict";
import test from "node:test";
import {
  applyLegalHoldsToNights,
  getLegalHolds,
  isFactualLineupSide,
  looksLikeVerbatimExtract,
} from "../lib/legal-holds.js";

test("facts policy: projection holds default off; marks/verbatim default on", () => {
  const holds = getLegalHolds({});
  assert.equal(holds.dailyFaceoff, false);
  assert.equal(holds.copiedProjections, false);
  assert.equal(holds.thirdPartyMarks, true);
  assert.equal(holds.verbatimCopy, true);
  assert.equal(getLegalHolds({ LEGAL_HOLD_DAILY_FACEOFF: "true" }).dailyFaceoff, true);
});

test("factual starter sides are recognized", () => {
  assert.equal(isFactualLineupSide({ status: "expected", goalie: "Alice" }), true);
  assert.equal(isFactualLineupSide({ status: "confirmed" }), true);
  assert.equal(isFactualLineupSide({ status: "mystery" }), false);
});

test("applyLegalHoldsToNights leaves factual projections in place by default", () => {
  const nights = [
    {
      date: "2026-11-02",
      updated: "2026-11-02T11:00:00Z",
      games: [
        {
          matchup: "A at B",
          away: {
            team: "A",
            goalie: "Alice",
            status: "expected",
            note: "Per NHL.com projected lineups, Alice is listed first.",
            source: { name: "NHL.com (projected lineups)", url: "https://www.nhl.com/news/a" },
          },
          home: {
            team: "B",
            goalie: "Bob",
            status: "confirmed",
            note: "Coach named Bob.",
            source: { name: "Reporter on X", url: "https://x.com/r/1" },
          },
        },
      ],
    },
  ];
  const out = applyLegalHoldsToNights(nights, getLegalHolds({}));
  assert.equal(out[0].games[0].away.goalie, "Alice");
  assert.equal(out[0].games[0].away.status, "expected");
  assert.equal(out[0].games[0].home.goalie, "Bob");
});

test("verbatim extract heuristic catches long pasted snippets", () => {
  const src =
    "The veteran netminder somehow rediscovered his butterfly timing after months of mechanical tinkering that left scouts puzzled.";
  assert.equal(looksLikeVerbatimExtract(`Desk note: ${src} More facts.`, src), true);
  assert.equal(looksLikeVerbatimExtract("Per Daily Faceoff, Alice starts tonight.", src), false);
});
