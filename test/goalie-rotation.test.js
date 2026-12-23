import assert from "node:assert/strict";
import { test } from "node:test";
import nights from "../src/_data/nhlNights.js";
import { NHL_TEAMS, buildGoalieRotation } from "../lib/goalie-rotation.js";

test("rotation covers all 32 clubs and never invents a starter", () => {
  const rotation = buildGoalieRotation(nights, new Date("2026-12-23T18:00:00Z"));
  assert.equal(NHL_TEAMS.length, 32);
  assert.equal(rotation.teams.length, 32);
  assert.equal(rotation.stale, true);
  assert.equal(rotation.boardEnd, "2026-11-02");
  for (const team of rotation.teams) {
    assert.ok(team.recentStarts.length <= 10);
    for (const start of team.recentStarts) {
      assert.equal(start.status, "confirmed");
      assert.ok(start.goalie);
      assert.notEqual(start.goalie, "Not announced");
      assert.ok(start.sourceUrl);
    }
    if (team.lastGameInFile?.status === "unconfirmed") {
      assert.equal(team.lastGameInFile.goalie, "");
    }
    if (team.lastGameInFile?.status === "expected") {
      assert.equal(team.lastGameInFile.projected, true);
      assert.equal(team.lastGameInFile.confirmed, false);
    }
  }
});

test("Oilers verified starts stay confirmed and projections stay off the observed list", () => {
  const rotation = buildGoalieRotation(nights, new Date("2026-11-02T18:00:00Z"));
  const oilers = rotation.teams.find((team) => team.slug === "oilers");
  assert.ok(oilers);
  assert.ok(oilers.recentStarts.some((start) => start.goalie === "Tristan Jarry" && start.date === "2026-10-31"));
  assert.equal(oilers.recentStarts.some((start) => start.date === "2026-11-02"), false);
  const last = oilers.lastGameInFile;
  assert.equal(last.date, "2026-11-01");
  assert.equal(last.goalie, "Matt Tomkins");
  assert.equal(last.confirmed, true);
});

test("Nov. 2 projections are labelled projected, not observed starts", () => {
  const rotation = buildGoalieRotation(nights, new Date("2026-11-02T18:00:00Z"));
  const lightning = rotation.teams.find((team) => team.slug === "lightning");
  assert.equal(lightning.nextGame.date, "2026-11-02");
  assert.equal(lightning.nextGame.goalie, "Andrei Vasilevskiy");
  assert.equal(lightning.nextGame.projected, true);
  assert.equal(lightning.recentStarts.some((start) => start.date === "2026-11-02"), false);
});

test("a later sports date does not invent a next opponent", () => {
  const rotation = buildGoalieRotation(nights, new Date("2026-12-23T18:00:00Z"));
  const bruins = rotation.teams.find((team) => team.slug === "bruins");
  assert.equal(bruins.hasUpcomingGame, false);
  assert.equal(bruins.nextGame, null);
  assert.ok(bruins.lastGameInFile);
  assert.ok(bruins.lastGameInFile.date <= "2026-11-02");
});

test("consecutive verified starts count only the current confirmed streak", () => {
  const rotation = buildGoalieRotation(nights, new Date("2026-12-23T18:00:00Z"));
  const canucks = rotation.teams.find((team) => team.slug === "canucks");
  assert.ok(canucks.lastStart);
  assert.ok(canucks.consecutive >= 1);
  const names = canucks.recentStarts.map((start) => start.goalie);
  for (let i = 0; i < canucks.consecutive; i += 1) {
    assert.equal(names[i], canucks.lastStart.goalie);
  }
  if (names.length > canucks.consecutive) {
    assert.notEqual(names[canucks.consecutive], canucks.lastStart.goalie);
  }
});
