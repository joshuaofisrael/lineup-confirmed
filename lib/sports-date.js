// Sports dates are US Eastern (America/New_York) calendar dates, "YYYY-MM-DD".
export function sportsDateET(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}

export function labelForDate(ymd) {
  const [y, m, d] = String(ymd).split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function daysBetween(fromYmd, toYmd) {
  const [fy, fm, fd] = String(fromYmd).split("-").map(Number);
  const [ty, tm, td] = String(toYmd).split("-").map(Number);
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  return Math.round((to - from) / 86400000);
}

export function isBoardStale(boardDate, today) {
  return Boolean(boardDate && today && boardDate < today);
}

// nights: newest first. Returns the board to show plus whether it is today's.
export function selectBoard(nights, now = new Date()) {
  const today = sportsDateET(now);
  const list = Array.isArray(nights) ? nights : [];
  const night = list.find((n) => n.date <= today) || list[list.length - 1] || null;
  const isCurrent = !!night && night.date === today;
  const stale = isBoardStale(night?.date, today);
  const daysBehind = night?.date ? Math.max(0, daysBetween(night.date, today)) : 0;
  return {
    night,
    today,
    todayLabel: labelForDate(today),
    isCurrent,
    stale,
    daysBehind,
    lastVerified: night?.updated || "",
    boardDate: night?.date || "",
    boardLabel: night?.label || night?.date || "",
  };
}
