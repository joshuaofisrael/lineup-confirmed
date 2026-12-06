// Copy for the NHL starting goalie hub and the homepage.
// Live titles are used only when a board exists for today's Eastern date.

export const HOME_LIVE_TITLE = "Who's Starting Today: NHL Starting Goalies Tonight, Injuries and Lineups";
export const HOME_LIVE_SUMMARY = "Tonight's NHL starting goalies, NBA injury status and Premier League lineups, each marked expected or confirmed with a linked source. Updated daily.";
export const HOME_ARCHIVE_TITLE = "Who's Starting Today: Lineups, Injuries and Team News";
export const HOME_ARCHIVE_SUMMARY = "Lineups, injuries and team news, each marked expected or confirmed with a linked source. The NHL starting goalie board is an archive of the last published night.";

export const HUB_LIVE_TITLE = "NHL Starting Goalies Tonight: Expected and Confirmed Starters";
export const HUB_LIVE_SUMMARY = "Tonight's NHL starters, game by game, marked expected or confirmed with the team or reporter source.";

export function hubArchiveTitle(night) {
  const label = night?.label || "the last published night";
  return `NHL Starting Goalies Archive, ${label}`;
}

export function hubArchiveSummary(night) {
  const label = night?.label || "the last published night";
  return `Archive of the NHL starting goalie board. The last night on file is ${label}. This is not a slate for today.`;
}

export function nhlHubTitle(sel) {
  return sel?.isCurrent ? HUB_LIVE_TITLE : hubArchiveTitle(sel?.night);
}

export function nhlHubSummary(sel) {
  return sel?.isCurrent ? HUB_LIVE_SUMMARY : hubArchiveSummary(sel?.night);
}

export function nhlHubNoindex(sel) {
  return !sel?.isCurrent;
}

export function homeTitle(sel) {
  return sel?.isCurrent ? HOME_LIVE_TITLE : HOME_ARCHIVE_TITLE;
}

export function homeSummary(sel) {
  return sel?.isCurrent ? HOME_LIVE_SUMMARY : HOME_ARCHIVE_SUMMARY;
}
