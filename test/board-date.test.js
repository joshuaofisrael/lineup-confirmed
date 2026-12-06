import test from "node:test";
import assert from "node:assert/strict";
import { selectBoard, sportsDateET } from "../lib/sports-date.js";
import { homeTitle, nhlHubNoindex, nhlHubTitle } from "../lib/nhl-board.js";
import nhlNights from "../src/_data/nhlNights.js";

const nights = [{ date: "2026-10-29" }, { date: "2026-10-28" }];
test("ET sports date, not UTC", () => {
  assert.equal(sportsDateET(new Date("2026-10-30T03:00:00Z")), "2026-10-29");
  assert.equal(sportsDateET(new Date("2026-10-30T10:35:00Z")), "2026-10-30");
});
test("current board when today's exists", () => {
  const s = selectBoard(nights, new Date("2026-10-29T18:00:00Z"));
  assert.equal(s.isCurrent, true); assert.equal(s.stale, false);
});
test("stale board flagged when no board for today's ET date", () => {
  const s = selectBoard(nights, new Date("2026-10-30T15:00:00Z"));
  assert.equal(s.night.date, "2026-10-29"); assert.equal(s.isCurrent, false); assert.equal(s.stale, true);
});
test("nights are unique and newest first", () => {
  const d = nhlNights.map((n) => n.date);
  assert.deepEqual([...d].sort().reverse(), d); assert.equal(new Set(d).size, d.length);
});
test("frozen board is an archive with no tonight title", () => {
  const s = selectBoard(nhlNights, new Date("2026-12-06T18:00:00Z"));
  assert.equal(s.night.date, "2026-11-02");
  assert.equal(s.isCurrent, false);
  assert.equal(s.stale, true);
  assert.equal(nhlHubNoindex(s), true);
  assert.equal(nhlHubTitle(s), "NHL Starting Goalies Archive, Monday, November 2, 2026");
  assert.doesNotMatch(nhlHubTitle(s), /tonight/i);
  assert.doesNotMatch(homeTitle(s), /tonight/i);
  assert.match(homeTitle(s), /Lineups, Injuries and Team News/);
});
test("a board dated today stays live", () => {
  const s = selectBoard(nhlNights, new Date("2026-11-02T18:00:00Z"));
  assert.equal(s.isCurrent, true);
  assert.equal(nhlHubNoindex(s), false);
  assert.match(nhlHubTitle(s), /Tonight/);
  assert.match(homeTitle(s), /Tonight/);
});
test("no cross-game future-tense notes", () => {
  for (const n of nhlNights) for (const g of n.games || []) for (const side of [g.away, g.home]) {
    if (!side) continue;
    assert.doesNotMatch(side.note, /play (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) .* first;/, `${n.date} ${g.matchup}`);
  }
});
