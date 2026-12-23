import { daysBetween, labelForDate, sportsDateET } from "./sports-date.js";

export const NHL_TEAMS = [
  { slug: "ducks", short: "Ducks", name: "Anaheim Ducks" },
  { slug: "bruins", short: "Bruins", name: "Boston Bruins" },
  { slug: "sabres", short: "Sabres", name: "Buffalo Sabres" },
  { slug: "flames", short: "Flames", name: "Calgary Flames" },
  { slug: "hurricanes", short: "Hurricanes", name: "Carolina Hurricanes" },
  { slug: "blackhawks", short: "Blackhawks", name: "Chicago Blackhawks" },
  { slug: "avalanche", short: "Avalanche", name: "Colorado Avalanche" },
  { slug: "blue-jackets", short: "Blue Jackets", name: "Columbus Blue Jackets" },
  { slug: "stars", short: "Stars", name: "Dallas Stars" },
  { slug: "red-wings", short: "Red Wings", name: "Detroit Red Wings" },
  { slug: "oilers", short: "Oilers", name: "Edmonton Oilers" },
  { slug: "panthers", short: "Panthers", name: "Florida Panthers" },
  { slug: "kings", short: "Kings", name: "Los Angeles Kings" },
  { slug: "wild", short: "Wild", name: "Minnesota Wild" },
  { slug: "canadiens", short: "Canadiens", name: "Montreal Canadiens" },
  { slug: "predators", short: "Predators", name: "Nashville Predators" },
  { slug: "devils", short: "Devils", name: "New Jersey Devils" },
  { slug: "islanders", short: "Islanders", name: "New York Islanders" },
  { slug: "rangers", short: "Rangers", name: "New York Rangers" },
  { slug: "senators", short: "Senators", name: "Ottawa Senators" },
  { slug: "flyers", short: "Flyers", name: "Philadelphia Flyers" },
  { slug: "penguins", short: "Penguins", name: "Pittsburgh Penguins" },
  { slug: "sharks", short: "Sharks", name: "San Jose Sharks" },
  { slug: "kraken", short: "Kraken", name: "Seattle Kraken" },
  { slug: "blues", short: "Blues", name: "St. Louis Blues" },
  { slug: "lightning", short: "Lightning", name: "Tampa Bay Lightning" },
  { slug: "maple-leafs", short: "Maple Leafs", name: "Toronto Maple Leafs" },
  { slug: "mammoth", short: "Mammoth", name: "Utah Mammoth" },
  { slug: "canucks", short: "Canucks", name: "Vancouver Canucks" },
  { slug: "golden-knights", short: "Golden Knights", name: "Vegas Golden Knights" },
  { slug: "capitals", short: "Capitals", name: "Washington Capitals" },
  { slug: "jets", short: "Jets", name: "Winnipeg Jets" },
];

const TEAM_BY_SHORT = new Map(NHL_TEAMS.map((team) => [team.short, team]));

function namedGoalie(entry) {
  const name = String(entry?.goalie || "").trim();
  return name && name !== "Not announced" ? name : "";
}

function opponentShort(game, side) {
  return side === "away" ? game?.home?.team || "" : game?.away?.team || "";
}

function statusLabel(status) {
  if (status === "confirmed") return "Confirmed";
  if (status === "expected") return "Projected";
  if (status === "unconfirmed") return "Unconfirmed";
  return "Unconfirmed";
}

function gameRow(night, game, side, entry) {
  const opponent = opponentShort(game, side);
  const opponentTeam = TEAM_BY_SHORT.get(opponent);
  return {
    date: night.date,
    label: night.label || labelForDate(night.date),
    time: game.time || "",
    matchup: game.matchup || "",
    side,
    opponent,
    opponentName: opponentTeam?.name || opponent,
    goalie: namedGoalie(entry),
    status: entry?.status || "unconfirmed",
    statusLabel: statusLabel(entry?.status),
    projected: entry?.status === "expected",
    confirmed: entry?.status === "confirmed",
    unconfirmed: entry?.status !== "confirmed" && entry?.status !== "expected",
    sourceName: entry?.source?.name || "",
    sourceUrl: entry?.source?.url || "",
    boardUpdated: night.updated || "",
    boardPath: `/nhl/starting-goalies/${night.date}/`,
  };
}

function consecutiveVerifiedStarts(startsNewestFirst) {
  if (!startsNewestFirst.length) return 0;
  const goalie = startsNewestFirst[0].goalie;
  let count = 0;
  for (const start of startsNewestFirst) {
    if (start.goalie !== goalie) break;
    count += 1;
  }
  return count;
}

export function buildGoalieRotation(nights, now = new Date()) {
  const today = sportsDateET(now);
  const ordered = [...(nights || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const byShort = new Map(
    NHL_TEAMS.map((team) => [team.short, { ...team, starts: [], games: [] }]),
  );

  for (const night of ordered) {
    for (const game of night.games || []) {
      for (const side of ["away", "home"]) {
        const entry = game?.[side];
        if (!entry?.team) continue;
        const rec = byShort.get(entry.team);
        if (!rec) continue;
        const row = gameRow(night, game, side, entry);
        rec.games.push(row);
        if (row.confirmed && row.goalie) rec.starts.push(row);
      }
    }
  }

  const teams = NHL_TEAMS.map((team) => {
    const rec = byShort.get(team.short);
    const startsNewestFirst = [...rec.starts].reverse();
    const recentStarts = startsNewestFirst.slice(0, 10);
    const lastStart = recentStarts[0] || null;
    const latestGame = rec.games[rec.games.length - 1] || null;
    const upcoming = latestGame && latestGame.date >= today ? latestGame : null;
    return {
      ...team,
      recentStarts,
      verifiedStartCount: rec.starts.length,
      lastStart,
      consecutive: consecutiveVerifiedStarts(startsNewestFirst),
      latestGame,
      nextGame: upcoming,
      lastGameInFile: latestGame,
      hasUpcomingGame: Boolean(upcoming),
      sharePath: `/nhl/goalie-rotation/?team=${team.slug}`,
    };
  });

  const boardDates = ordered.map((night) => night.date).filter(Boolean);
  const latestNight = ordered[ordered.length - 1] || null;
  const boardEnd = boardDates[boardDates.length - 1] || "";
  const stale = Boolean(boardEnd && boardEnd < today);

  return {
    teams,
    today,
    todayLabel: labelForDate(today),
    boardStart: boardDates[0] || "",
    boardEnd,
    lastVerified: latestNight?.updated || "",
    lastVerifiedDate: latestNight?.date || "",
    lastVerifiedLabel: latestNight?.label || "",
    stale,
    daysBehind: boardEnd ? Math.max(0, daysBetween(boardEnd, today)) : 0,
    teamCount: teams.length,
  };
}
