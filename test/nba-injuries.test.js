import assert from "node:assert/strict";
import { test } from "node:test";
import report from "../src/_data/nbaInjuries.js";

const STATUSES = new Set(["Out", "Doubtful", "Questionable", "Probable", "Available"]);

test("NBA injury board cites the official Dec. 29 report and lists every game", () => {
  assert.equal(report.date, "2026-12-29");
  assert.equal(report.reportTime, "1:30 p.m. ET");
  assert.match(report.source.url, /Injury-Report_2026-12-29_01_30PM\.pdf$/);
  assert.equal(report.games.length, 9);

  const names = [];
  for (const game of report.games) {
    assert.ok(game.matchup);
    assert.ok(game.time);
    for (const side of [game.away, game.home]) {
      assert.ok(side.players.length > 0, `${side.team} has no listed players`);
      for (const player of side.players) {
        assert.ok(player.name);
        assert.ok(STATUSES.has(player.status), `${player.name} has status ${player.status}`);
        assert.ok(player.reason);
        names.push(player.name);
      }
    }
  }

  for (const expected of [
    "Victor Wembanyama",
    "Luka Doncic",
    "Joel Embiid",
    "LeBron James",
    "Tyrese Haliburton",
    "Kyrie Irving",
    "Paolo Banchero",
    "Damian Lillard",
  ]) {
    assert.ok(names.includes(expected), `missing ${expected}`);
  }
});
