# Legal gate report — lineupconfirmed.com

Domain: **lineupconfirmed.com**  
Repo: `joshuaofisrael/lineup-confirmed`  
Branch: `legal-gate-2027-01`  
Report date: 1 January 2027  

This report does **not** claim zero risk or legal compliance. It records findings, reversible holds, tests run, and unresolved owners.

## Overlapping open PRs (listed; not merged)

| PR | Branch | Title |
| --- | --- | --- |
| #48 | `cursor/refresh-site-palette-5dec` | Refresh the site color palette |
| #47 | `cursor/nba-injury-hub-refresh-3b58` | Refresh the NBA injury hub with the official Dec. 29 report |
| #46 | `cursor/nhl-goalie-rotation-432d` | Fix stale NHL board dates and add a goalie rotation reference |
| #45 | `cursor/adsense-content-depth-f690` | Add sourced guides and deepen thin lineup pages |
| #44 | `cursor/starting-goalies-redirect-0e3c` | Redirect old starting goalies paths to the NHL board |
| #43 | `cursor/nhl-board-archive-3dc8` | Archive the frozen NHL starting goalie board |

No other open PR titled as a legal-gate remediation was found. Content/board PRs above may conflict with holds once ported.

## Live vs repo

Live Cloudflare/GitHub Pages build is **ahead** of `main` (home board dates through 2026-12-31 observed on fetch). Live Dec. 31 board cells cite Daily Faceoff projected starters (`dailyfaceoff.com/starting-goalies/2026-12-31`). That live-only DF projection copy is **not** in this repo snapshot; **fix must be ported** to live/content pipeline before further exposure. Repo-side holds and rebuilds in this PR still apply to in-repo DF posts, NHL.com projected-lineup copies, consent, and marks policy.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved requirement / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lineupconfirmed.com | https://lineupconfirmed.com/ (live board) | Daily Faceoff projected starters republished on live Dec. 31 board | P0 | Live HTML: “Projected starter on Daily Faceoff's Dec. 31 board” linking `dailyfaceoff.com/starting-goalies/2026-12-31` | Documented live-only; repo board filter holds DF.com / DF-board notes via `LEGAL_HOLD_DAILY_FACEOFF`; originals under `_legal_hold/` | Live consent still loads gtag before banner (pre-deploy). Repo local consent test: no trackers before accept/after reject | Port hold to live content pipeline — **Joshua** / publishing engineer; written DF rights — **counsel** |
| lineupconfirmed.com | `/articles/penguins-arturs-silovs-vs-blues-joel-hofer-starting-goalies-nov-19-2026/` | Copied Daily Faceoff board stats | P0 | Pre-hold body quoted DF GAA/SV% tables; source `dailyfaceoff.com/starting-goalies` | Original moved to `_legal_hold/posts/`; article rebuilt from team/reporter links; DF stats removed; Hofer labeled **reported** | `npm test` includes legal-hold unit tests; build OK | Confirm Lou Korac primary URL if upgrading Hofer to confirmed — **desk** |
| lineupconfirmed.com | `/articles/jets-nico-daws-starts-vs-islanders-varlamov-nov-19-2026/` | DF board used for Jets/Isles likely starters and form stats | P0 | Pre-hold cited DF board + DF form run | Rebuilt from McIntyre/Hrabchak morning-skate posts; Isles side unconfirmed; DF held | Build + validate-posts via `npm test` / build | Independent Isles confirmation — **desk** |
| lineupconfirmed.com | `/articles/flyers-joseph-woll-vs-senators-samuel-ersson-starting-goalies-nov-19-2026/` | DF board stats mixed into confirmed story | P0 | Pre-hold DF GAA/SV% paragraphs | Rebuilt from Flyers/O'Connor/Coming In Hot; DF stats withheld | Build OK | none for Woll confirmation; Ersson remains reported — **desk** |
| lineupconfirmed.com | `/nhl/starting-goalies/` and dated boards | `expected` rows sourced to NHL.com projected lineups (copied projection output) | P0 | `nhlNights.js` expected notes “Listed first in NHL.com's projected lineups”; NHL ToS checked 2027-01-01 restricts scraping and unauthorized commercial use of NHL Content | `applyLegalHoldsToNights` withholds those sides (`LEGAL_HOLD_COPIED_PROJECTIONS`); snapshot in `_legal_hold/nhlNights.js` | `test/legal-holds.test.js` pass | Written NHL commercial license — **counsel**; replace with independent projected/confirmed entries — **desk** |
| lineupconfirmed.com | Multiple `/articles/nhl-starting-goalies-*` and projection posts | Articles that republished NHL.com projected lineup roundups | P0 | e.g. `nhl-saturday-afternoon-goalie-projections-oct-31-2026.md` et al. | URLs kept live with hold notice; originals in `_legal_hold/posts/`; `legalHold: copiedProjections` | Build OK; legal-pages check OK | Rebuild from official announcements or independent projections — **desk** |
| lineupconfirmed.com | Sitewide images / marks | Team/league logos and player photos rights | P0 | NHL ToS trademarks clause; repo images are AI illustrations without logos; no player headshots found | `LEGAL_HOLD_THIRD_PARTY_MARKS`; image-policy + copyright updated; license-manifest rows | Visual/repo inventory: no finding of team logos or player photos in assets | Trademark clearance if marks ever added — **counsel** |
| lineupconfirmed.com | All pages (live + prior repo) | GA4 (`G-XLWSHPBTEY`) and Cloudflare beacon loaded without consent | P1 | Live/repo head included unconditional gtag + CF beacon; privacy described analytics without Accept/Reject CMP UI | Consent banner (equal Accept/Reject), Cookie settings withdraw, GPC→reject, scripts load only after Accept; privacy updated 2027-01-01; adsenseClient remains empty | Local Playwright consent test: no tracker requests before accept / after reject / after withdraw. Live still non-compliant until deploy (not deployed this sprint) | Google-certified CMP before personalized EEA/UK/CH ads — **Joshua**; deploy approval — **Joshua** |
| lineupconfirmed.com | `/privacy/` | Policy vs behavior mismatch (analytics always on) | P1 | Old privacy said GA4 may set cookies with only browser opt-out | Policy rewritten to match consent gating; CF analytics disclosed as optional | Legal-pages check OK | Counsel review of privacy text — **counsel** (optional) |
| lineupconfirmed.com | `/privacy/`, `/terms/`, `/disclaimer/`, `/copyright/`, `/sources-ethics/`, `/corrections/`, `/image-policy/`, `/ad-disclosure/`, `/contact/`, `/about/` | Legal page inventory | P1 | Footer links present; LLC named in site.js `operator` / `legalLine` | Presence check script `scripts/check-legal-pages.js`; footer now prints `legalLine`; cookie settings link added | **no finding** for missing core legal pages after build | Contact email still `desk@example.com` placeholder — **Joshua** |
| lineupconfirmed.com | WCAG 2.2 AA target | Automated a11y on home, privacy, NHL board | P1 | axe-core scan on local build | Scan script `scripts/a11y-scan.mjs` | See test results section | Manual AT review — **qualified engineer**; no conformance claim |
| lineupconfirmed.com | Harm / regulated topics | N/A for this sports lineup desk vs portfolio hazard list | monitor | No brick/electrical/venom/etc. tools in repo | Left alone | **no finding** | none |
| lineupconfirmed.com | Paid checkout / TaxDeed-style orders | N/A | monitor | No `/order` checkout; contact form only | Left alone | **no finding** | none |
| lineupconfirmed.com | COPPA / child-directed | Not an animal/classroom games site | monitor | Sports news desk; privacy says not directed to under-13 | Left alone | **no finding** for child-directed games content | none |
| lineupconfirmed.com | ads.txt / AdSense IDs | Keep intact but gated | monitor | `adsenseClient: ""`; ads.txt template present | IDs preserved; ads script still gated behind Accept when client set | ads-txt tests in `npm test` | AdSense queue / certified CMP — **Joshua** |

## Flags (reversible)

| Env / config | Default | Purpose |
| --- | --- | --- |
| `LEGAL_HOLD_DAILY_FACEOFF` | on | Hold DF board/stats republication |
| `LEGAL_HOLD_COPIED_PROJECTIONS` | on | Hold third-party projected-lineup copies |
| `LEGAL_HOLD_THIRD_PARTY_MARKS` | on | Document unused logos/player photos without rights |

## Unverified / owners

1. Written commercial rights from Daily Faceoff / Nation Network — **counsel** / **Joshua**  
2. Written rights for NHL.com projected lineup republication / NHL marks — **counsel**  
3. Port live-only Dec DF board holds into the out-of-repo daily publisher — **Joshua** / qualified engineer  
4. Deploy of this branch — **Joshua** (explicitly not done)  
5. Google-certified CMP if personalized ads target EEA/UK/CH — **Joshua**  
6. Replace held projection articles with independent desk projections — **desk**  
7. Accessibility: automated only; manual screen reader / keyboard pass incomplete — **qualified engineer**  

## Tests run (1 Jan 2027)

| Check | Result |
| --- | --- |
| `npm test` | 29/29 pass |
| `npm run build` | pass (Eleventy wrote 334 files) |
| `npm run check:legal-pages` | OK (privacy, terms, disclaimer, copyright, sources-ethics, corrections, image-policy, ad-disclosure, contact, about) |
| Playwright consent — **local** branch build | US + EEA-like + GPC: **0** tracker requests before interaction, after Reject, after withdraw; trackers appear only after Accept (gtag + Cloudflare beacon). Real geo-IP not simulated. |
| Playwright consent — **live** lineupconfirmed.com | Before interaction: gtag + Cloudflare beacon load (pre-deploy). No Accept/Reject UI on live yet. |
| axe-core (home, `/privacy/`, `/nhl/starting-goalies/`) | **0** violations after footer Cookie-settings contrast fix; incomplete color-contrast nodes remain for manual review |
| Link check (changed URLs on local serve) | 200 for `/`, `/privacy/`, `/nhl/starting-goalies/`, rebuilt DF articles, held projection stub, `/sources-ethics/`, `/image-policy/`, `/copyright/` |
| `license-manifest.csv` | Present at repo root |

### Accessibility

Automated WCAG 2.2 AA-oriented axe run: **no finding** of remaining violations on the three scanned pages after the footer link contrast fix. This is not a conformance certification.
