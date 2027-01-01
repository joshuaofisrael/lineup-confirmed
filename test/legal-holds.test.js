import assert from "node:assert/strict";
import test from "node:test";
import {
  applyLegalHoldsToNights,
  getLegalHolds,
  isCopiedProjectionSource,
  isDailyFaceoffSource,
} from "../lib/legal-holds.js";

test("legal hold flags default on and can be released", () => {
  assert.equal(getLegalHolds({}).dailyFaceoff, true);
  assert.equal(getLegalHolds({ LEGAL_HOLD_DAILY_FACEOFF: "false" }).dailyFaceoff, false);
  assert.equal(getLegalHolds({ LEGAL_HOLD_COPIED_PROJECTIONS: "0" }).copiedProjections, false);
});

test("Daily Faceoff.com URLs are held; reporter X confirmations are not", () => {
  assert.equal(
    isDailyFaceoffSource({ name: "Daily Faceoff", url: "https://www.dailyfaceoff.com/starting-goalies" }),
    true,
  );
  assert.equal(
    isDailyFaceoffSource({
      name: "Jeff Paterson (Daily Faceoff Vancouver) on X",
      url: "https://x.com/patersonjeff/status/1",
    }),
    false,
  );
  assert.equal(
    isDailyFaceoffSource(
      { name: "Daily Faceoff board", url: "https://example.com" },
      "Projected starter on Daily Faceoff's Dec. 31 board.",
    ),
    true,
  );
});

test("expected NHL.com projected lineups are treated as copied projections", () => {
  assert.equal(
    isCopiedProjectionSource(
      { name: "NHL.com (projected lineups)", url: "https://www.nhl.com/news/example-game-preview" },
      "Listed first in goal in NHL.com's projected lineups (Nov. 2).",
      "expected",
    ),
    true,
  );
  assert.equal(
    isCopiedProjectionSource(
      { name: "NHL.com GameCenter", url: "https://www.nhl.com/gamecenter/x" },
      "Started, per the NHL.com box score.",
      "confirmed",
    ),
    false,
  );
});

test("applyLegalHoldsToNights withholds copied expected projections", () => {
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
            note: "Listed first in goal in NHL.com's projected lineups.",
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
  const held = applyLegalHoldsToNights(nights, {
    dailyFaceoff: true,
    copiedProjections: true,
    thirdPartyMarks: true,
  });
  assert.equal(held[0].games[0].away.status, "unconfirmed");
  assert.equal(held[0].games[0].away.goalie, "Not announced");
  assert.match(held[0].games[0].away.note, /LEGAL_HOLD_COPIED_PROJECTIONS/);
  assert.equal(held[0].games[0].home.goalie, "Bob");
});
