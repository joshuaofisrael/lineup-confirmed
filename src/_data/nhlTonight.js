import nhlNights from "./nhlNights.js";
import { HOME_ARCHIVE_TITLE, hubArchiveTitle } from "../../lib/nhl-board.js";
import { selectBoard } from "../../lib/sports-date.js";

// Board for the current hockey night by explicit America/New_York sports date at build time.
// If no board exists for today's ET date, the latest earlier board is an archive.
// It is not presented as tonight. Client JS (assets/js/board-date.js) rechecks in the browser.
export default function () {
  const sel = selectBoard(nhlNights);
  if (sel.stale) {
    console.warn(`[nhlTonight] NHL board is an archive. No board for ET date ${sel.today}. Last night on file is ${sel.night.date}.`);
  }
  return {
    ...sel,
    hubArchiveTitle: hubArchiveTitle(sel.night),
    homeArchiveTitle: HOME_ARCHIVE_TITLE,
  };
}
