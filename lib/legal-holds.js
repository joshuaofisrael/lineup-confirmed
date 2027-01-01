/**
 * Legal holds after owner policy 1 Jan 2027 (facts vs owned/protected material).
 *
 * Public facts (who is projected/confirmed to start, confirmations, line combos as
 * facts, injuries) stay publishable in our own layout and words with attribution
 * and a link. Do not withhold projected lineups merely because a third party also
 * published the same fact.
 *
 * Hold only clearly owned/protected material: third-party logos/player photos,
 * word-for-word article text/blurbs, distinctive written analysis, or datasets
 * whose terms explicitly prohibit reuse (cite the clause when applying a hold).
 *
 * Set LEGAL_HOLD_<FEATURE>=true to force a hold on; defaults below match policy.
 */

function envFlag(env, name, defaultOn) {
  const raw = env?.[name];
  if (raw === undefined || raw === null || String(raw).trim() === "") return defaultOn;
  return !/^(0|false|off|no)$/i.test(String(raw).trim());
}

export function getLegalHolds(env = process.env) {
  return {
    // Offline by default: factual projections/confirmations may be restated with attribution.
    dailyFaceoff: envFlag(env, "LEGAL_HOLD_DAILY_FACEOFF", false),
    copiedProjections: envFlag(env, "LEGAL_HOLD_COPIED_PROJECTIONS", false),
    // On by default: team/league logos and player photos need written rights.
    thirdPartyMarks: envFlag(env, "LEGAL_HOLD_THIRD_PARTY_MARKS", true),
    // On by default: strip/withhold verbatim owned prose if a page is flagged.
    verbatimCopy: envFlag(env, "LEGAL_HOLD_VERBATIM_COPY", true),
  };
}

/** True when a board side is only repeating a public starter fact (not owned prose). */
export function isFactualLineupSide(side = {}) {
  const status = String(side.status || "").toLowerCase();
  return ["confirmed", "expected", "projected", "reported", "unconfirmed"].includes(status);
}

/**
 * Board pipeline: under current policy, factual projected/confirmed starters pass through.
 * Holds for dailyFaceoff/copiedProjections remain available if explicitly enabled.
 */
export function applyLegalHoldsToNights(nights, holds = getLegalHolds()) {
  if (!holds.dailyFaceoff && !holds.copiedProjections) return nights;

  return (nights || []).map((night) => ({
    ...night,
    games: (night.games || []).map((game) => {
      const next = { ...game };
      for (const key of ["away", "home"]) {
        const side = game[key];
        if (!side) continue;
        // Even if a legacy hold flag is forced on, do not blank factual starter rows
        // unless the note is flagged as verbatim owned prose.
        if (side.legalHold === "verbatimCopy" && holds.verbatimCopy) {
          next[key] = {
            ...side,
            note: `Verbatim third-party prose withheld (LEGAL_HOLD_VERBATIM_COPY). Factual starter status retained where known. Checked ${night.updated || ""}.`,
          };
        }
      }
      return next;
    }),
  }));
}

export function isHeldPost(data, holds = getLegalHolds()) {
  const flag = String(data?.legalHold || "").trim();
  if (!flag) return false;
  if (flag === "thirdPartyMarks") return !!holds.thirdPartyMarks;
  if (flag === "verbatimCopy") return !!holds.verbatimCopy;
  // Legacy flags no longer withhold factual projection posts by default.
  if (flag === "dailyFaceoff") return !!holds.dailyFaceoff;
  if (flag === "copiedProjections") return !!holds.copiedProjections;
  return false;
}

/**
 * Editorial helper for the daily pipeline: prefer restatement over paste.
 * Returns true when a string looks like a long verbatim extract (heuristic only).
 */
export function looksLikeVerbatimExtract(text, sourceSnippet) {
  const body = String(text || "").replace(/\s+/g, " ").trim().toLowerCase();
  const src = String(sourceSnippet || "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!body || !src || src.length < 40) return false;
  return body.includes(src.slice(0, Math.min(120, src.length)));
}
