/**
 * Reversible legal holds for third-party copied lineup/projection outputs.
 * Defaults are ON. Set LEGAL_HOLD_<FEATURE>=false to release a hold after rights review.
 */

function envFlag(env, name, defaultOn = true) {
  const raw = env?.[name];
  if (raw === undefined || raw === null || String(raw).trim() === "") return defaultOn;
  return !/^(0|false|off|no)$/i.test(String(raw).trim());
}

export function getLegalHolds(env = process.env) {
  return {
    dailyFaceoff: envFlag(env, "LEGAL_HOLD_DAILY_FACEOFF", true),
    copiedProjections: envFlag(env, "LEGAL_HOLD_COPIED_PROJECTIONS", true),
    thirdPartyMarks: envFlag(env, "LEGAL_HOLD_THIRD_PARTY_MARKS", true),
  };
}

const NHL_PROJECTION_RE = /projected lineups?|nhl\.com.*project/i;

export function isDailyFaceoffSource(source = {}, note = "") {
  const url = String(source.url || "");
  // Hold Daily Faceoff site/board republication. Do not hold an on-site reporter's
  // own X confirmation merely because their outlet affiliation mentions Daily Faceoff.
  if (/dailyfaceoff\.com/i.test(url)) return true;
  const blob = `${source.name || ""} ${source.publisher || ""} ${note || ""}`;
  if (/Projected starter on Daily Faceoff/i.test(note || "")) return true;
  if (/Daily Faceoff[^.]{0,40}(board|starting goalies|projected|lists|says)/i.test(blob)) return true;
  return false;
}

export function isCopiedProjectionSource(source = {}, note = "", status = "") {
  const blob = `${source.name || ""} ${source.url || ""} ${note || ""}`;
  if (/dailyfaceoff\.com/i.test(blob) || /Projected starter on Daily Faceoff/i.test(note || "")) return true;
  const st = String(status).toLowerCase();
  if (st === "expected" && NHL_PROJECTION_RE.test(blob)) return true;
  if (st === "expected" && /listed first in goal/i.test(note || "") && /nhl\.com/i.test(blob)) {
    return true;
  }
  return false;
}

export function holdSide(side, reason, checkedIso) {
  const checked = checkedIso || new Date().toISOString();
  return {
    team: side.team,
    goalie: "Not announced",
    status: "unconfirmed",
    note:
      reason === "dailyFaceoff"
        ? `Daily Faceoff-derived projection or stats are withheld (LEGAL_HOLD_DAILY_FACEOFF). Checked ${checked}. Starters will appear here when a team, league, or on-site reporter announces them, or as a Lineup Confirmed independent projection labeled projected.`
        : `Third-party copied projection withheld (LEGAL_HOLD_COPIED_PROJECTIONS). Checked ${checked}. We publish team/league/on-site reporter announcements as confirmed or reported, or Lineup Confirmed independent projections labeled projected.`,
    source: {
      name: "Lineup Confirmed legal hold",
      url: "/sources-ethics/",
    },
    legalHold: reason,
  };
}

export function applyLegalHoldsToNights(nights, holds = getLegalHolds()) {
  if (!holds.dailyFaceoff && !holds.copiedProjections) return nights;
  return (nights || []).map((night) => ({
    ...night,
    games: (night.games || []).map((game) => {
      const next = { ...game };
      for (const key of ["away", "home"]) {
        const side = game[key];
        if (!side) continue;
        if (holds.dailyFaceoff && isDailyFaceoffSource(side.source || {}, side.note || "")) {
          next[key] = holdSide(side, "dailyFaceoff", night.updated);
          continue;
        }
        if (
          holds.copiedProjections &&
          isCopiedProjectionSource(side.source || {}, side.note || "", side.status)
        ) {
          next[key] = holdSide(side, "copiedProjections", night.updated);
        }
      }
      return next;
    }),
  }));
}

export function isHeldPost(data, holds = getLegalHolds()) {
  const flag = String(data?.legalHold || "").trim();
  if (!flag) return false;
  if (flag === "dailyFaceoff") return !!holds.dailyFaceoff;
  if (flag === "copiedProjections") return !!holds.copiedProjections;
  if (flag === "thirdPartyMarks") return !!holds.thirdPartyMarks;
  return false;
}
