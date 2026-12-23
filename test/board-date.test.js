import test from "node:test";
import assert from "node:assert/strict";
import { daysBetween, isBoardStale, selectBoard, sportsDateET } from "../lib/sports-date.js";
import { formatUtcStamp } from "../lib/dates.js";
import nhlNights from "../src/_data/nhlNights.js";

const nights = [{ date: "2026-10-29", label: "Thursday, October 29, 2026", updated: "2026-10-29T15:00:00Z" }, { date: "2026-10-28" }];
test("ET sports date, not UTC", () => {
  assert.equal(sportsDateET(new Date("2026-10-30T03:00:00Z")), "2026-10-29");
  assert.equal(sportsDateET(new Date("2026-10-30T10:35:00Z")), "2026-10-30");
});
test("current board when today's exists", () => {
  const s = selectBoard(nights, new Date("2026-10-29T18:00:00Z"));
  assert.equal(s.isCurrent, true); assert.equal(s.stale, false);
  assert.equal(s.lastVerified, "2026-10-29T15:00:00Z");
  assert.equal(s.daysBehind, 0);
});
test("stale board flagged when no board for today's ET date", () => {
  const s = selectBoard(nights, new Date("2026-10-30T15:00:00Z"));
  assert.equal(s.night.date, "2026-10-29"); assert.equal(s.isCurrent, false); assert.equal(s.stale, true);
  assert.equal(s.daysBehind, 1);
});
test("a board several days old reports the real gap, not previous-day copy", () => {
  const s = selectBoard(nights, new Date("2026-12-23T18:00:00Z"));
  assert.equal(s.stale, true);
  assert.equal(s.daysBehind, daysBetween("2026-10-29", "2026-12-23"));
  assert.ok(s.daysBehind > 1);
  assert.equal(isBoardStale("2026-10-29", "2026-12-23"), true);
});
test("UTC stamp keeps minutes that are not on the hour", () => {
  assert.equal(formatUtcStamp("2026-10-31T21:15:00Z"), "October 31, 2026, 21:15 UTC");
  assert.equal(formatUtcStamp("2026-11-02T11:00:00Z"), "November 2, 2026, 11:00 UTC");
});
test("nights are unique and newest first", () => {
  const d = nhlNights.map((n) => n.date);
  assert.deepEqual([...d].sort().reverse(), d); assert.equal(new Set(d).size, d.length);
});
test("no cross-game future-tense notes", () => {
  for (const n of nhlNights) for (const g of n.games || []) for (const side of [g.away, g.home]) {
    if (!side) continue;
    assert.doesNotMatch(side.note, /play (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) .* first;/, `${n.date} ${g.matchup}`);
  }
});
