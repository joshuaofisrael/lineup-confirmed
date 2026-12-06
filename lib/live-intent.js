import { coerceDate } from "./dates.js";
import { labelForDate, sportsDateET } from "./sports-date.js";

// A title claims a live slate when it says tonight or today. After that
// Eastern sports date, the public title becomes an archive title.

function tonightPattern() {
  return /\b(?:tonight|today)(?:['’]s)?\b/gi;
}

export function hasLiveClaim(text) {
  return tonightPattern().test(String(text ?? ""));
}

export function sportsStamp(value) {
  if (typeof value === "string") {
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
    if (match) return match[1];
  }
  const date = coerceDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}

export function isPastSportsDate(stamp, now = new Date()) {
  return !!stamp && stamp < sportsDateET(now);
}

export function stripLiveClaim(text) {
  let cleaned = String(text ?? "").replace(tonightPattern(), "");
  cleaned = cleaned.replace(/\s+/g, " ");
  cleaned = cleaned.replace(/\s+([,:;.!?])/g, "$1");
  // "for tonight," leaves a dangling "for,". Drop that preposition and its space.
  cleaned = cleaned.replace(/\s+for,/gi, ",");
  // Drop a space left in front of a closing quote. Keep the space after a colon
  // that opens a quotation.
  cleaned = cleaned.replace(/\s+(['’"])(?=\s|$|[,.;:!?])/g, "$1");
  cleaned = cleaned.replace(/\(\s+/g, "(");
  cleaned = cleaned.replace(/\s+\)/g, ")");
  cleaned = cleaned.replace(/\(\s*\)/g, "");
  cleaned = cleaned.replace(/^[\s,:;.]+/, "");
  cleaned = cleaned.replace(/[\s,:;]+$/, "");
  return cleaned.replace(/\s{2,}/g, " ").trim();
}

export function archiveDocumentTitle(text) {
  const stripped = stripLiveClaim(text);
  if (!stripped) return "Archive";
  if (/^archive\b/i.test(stripped)) return stripped;
  return `Archive: ${stripped}`;
}

export function resolveLiveTitle(text, liveUntil, now = new Date()) {
  const raw = text == null ? "" : String(text);
  if (!hasLiveClaim(raw)) {
    return {
      expired: false,
      title: raw,
      h1: raw,
      archiveTitle: raw,
      archiveH1: raw,
      liveUntil: "",
      liveLabel: "",
    };
  }
  const archived = archiveDocumentTitle(raw);
  const stamp = sportsStamp(liveUntil);
  if (!stamp) {
    return {
      expired: false,
      title: raw,
      h1: raw,
      archiveTitle: archived,
      archiveH1: archived,
      liveUntil: "",
      liveLabel: "",
    };
  }
  const expired = isPastSportsDate(stamp, now);
  return {
    expired,
    title: expired ? archived : raw,
    h1: expired ? archived : raw,
    archiveTitle: archived,
    archiveH1: archived,
    liveUntil: stamp,
    liveLabel: labelForDate(stamp),
  };
}

export function sectionHasFreshStory(posts, category, now = new Date()) {
  const today = sportsDateET(now);
  return (posts || []).some((post) => {
    if (post?.data?.category !== category) return false;
    return sportsStamp(post.date || post?.data?.date) === today;
  });
}

export function sectionTitle(name, fresh) {
  if (!name) return "Topic";
  return fresh ? `${name} Today: Latest News and Updates` : `${name}: Latest News and Updates`;
}
