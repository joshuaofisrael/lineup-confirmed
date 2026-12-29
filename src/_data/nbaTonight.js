import report from "./nbaInjuries.js";
import { labelForDate, sportsDateET } from "../../lib/sports-date.js";

// Injury board for the current NBA night by America/New_York sports date at build time.
// If the stored report is not today's ET date, it is flagged stale and must not be titled as tonight.
export default function () {
  const today = sportsDateET();
  const isCurrent = report.date === today;
  if (!isCurrent) {
    console.warn(`[nbaTonight] WARNING: no NBA injury report for ET date ${today}; showing ${report.date} as dated information.`);
  }
  return {
    report,
    today,
    todayLabel: labelForDate(today),
    isCurrent,
    stale: report.date < today,
  };
}
