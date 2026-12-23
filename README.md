# Lineup Confirmed

Static Eleventy site for lineupconfirmed.com: who is starting today across sports.

- Update tonight's NHL board in `src/_data/nhlNights.js` (newest first; every status needs a source). The rotation page at `/nhl/goalie-rotation/` is rebuilt from that same file.
- Articles go in `src/content/posts/` with a sources list.
- `npm test && npm run build`. GitHub Actions deploys to Pages.
