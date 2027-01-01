# Legal gate report — lineupconfirmed.com

Domain: **lineupconfirmed.com**  
Repo: `joshuaofisrael/lineup-confirmed`  
Branch: `legal-gate-2027-01`  
Report date: 1 January 2027 (revised same day for owner facts policy)

This report does **not** claim zero risk or legal compliance. It records findings, reversible holds, tests run, and unresolved owners.

## Owner policy change (1 Jan 2027) — facts vs owned material

Revised on this draft branch (still unmerged; not deployed):

1. **Public facts stay up** when restated in our own layout and words with attribution (“per Daily Faceoff” / “per NHL.com”) and a link: who is projected or confirmed to start, goalie confirmations, line combinations as facts, injuries.
2. **Take down only clearly owned/protected material**: copied images, word-for-word article text or blurbs, distinctive written analysis, or data under terms that explicitly prohibit reuse (cite the clause).
3. **Corrections and takedown requests** contact clarified on `/corrections/` and `/contact/`.

`LEGAL_HOLD_DAILY_FACEOFF` and `LEGAL_HOLD_COPIED_PROJECTIONS` now **default off**. Factual projection/board rows and DF-attributed stats articles were restored and lightly restated. `LEGAL_HOLD_THIRD_PARTY_MARKS` and `LEGAL_HOLD_VERBATIM_COPY` remain on.

### What stays / what comes down

| Stays (facts, restated + attributed) | Comes down / stays unused (owned or protected) |
| --- | --- |
| Projected and confirmed starters on boards and articles | Team/league logos and player photos (`LEGAL_HOLD_THIRD_PARTY_MARKS`; NHL ToS trademarks clause requires prior written consent for club/league marks) |
| Goalie confirmations, injury status facts, line-combo facts | Word-for-word DF/NHL article prose, marketing blurbs, distinctive analysis (`LEGAL_HOLD_VERBATIM_COPY`) |
| GAA/SV%/W-L and similar public stats restated “per Daily Faceoff” / “per NHL.com” with links | Automated scraping/harvesting of NHL.com (ToS: unauthorized spidering/scraping prohibited — use manual/light restatement, not bulk harvest tooling) |
| Consent-gated GA4/CF analytics code paths; legal pages | Unlicensed third-party photographs |

## Overlapping open PRs (listed; not merged)

| PR | Branch | Title |
| --- | --- | --- |
| #48 | `cursor/refresh-site-palette-5dec` | Refresh the site color palette |
| #47 | `cursor/nba-injury-hub-refresh-3b58` | Refresh the NBA injury hub with the official Dec. 29 report |
| #46 | `cursor/nhl-goalie-rotation-432d` | Fix stale NHL board dates and add a goalie rotation reference |
| #45 | `cursor/adsense-content-depth-f690` | Add sourced guides and deepen thin lineup pages |
| #44 | `cursor/starting-goalies-redirect-0e3c` | Redirect old starting goalies paths to the NHL board |
| #43 | `cursor/nhl-board-archive-3dc8` | Archive the frozen NHL starting goalie board |

## Live vs repo

Live build remains **ahead** of this repo (boards through 2026-12-31). Live Dec. 31 board already states DF projected starters with links — that matches the facts policy if restated in our layout (not a paste of DF’s page). Port the **restate-rather-than-copy** desk rule into the out-of-repo daily publisher; do not re-apply a blanking hold to those facts.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved requirement / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lineupconfirmed.com | live `/` + DF-attributed boards | Earlier blanking hold on public projected-starter facts | P0 | Prior PR withheld DF/NHL.com expected rows | Hold defaults off; facts restored; sources-ethics requires restate + “per …” attribution | Unit tests assert projections pass through | Port restate rule to live publisher — **Joshua** |
| lineupconfirmed.com | `/articles/…silovs…`, `…daws…`, `…woll…` | DF stats had been removed under old hold | P0 | `_legal_hold/posts/` snapshots | Articles restored; wording restated with “Per Daily Faceoff” + link; team/reporter confirmations kept | Build + validate-posts | Desk may still prefer primary Korac URL — **desk** |
| lineupconfirmed.com | `/nhl/starting-goalies/` expected rows | NHL.com projected starters blanked under old hold | P0 | Prior `LEGAL_HOLD_COPIED_PROJECTIONS` | Expected rows publish again with per NHL.com notes/links | `applyLegalHoldsToNights` no longer blanks them | Avoid scrape tooling — **desk**; counsel on ToS if bulk reuse expands |
| lineupconfirmed.com | projection roundup articles | Had been replaced with hold stubs | P0 | Archive under `_legal_hold/posts/` | Full factual posts restored from archive | Build OK | Continue restating in own words on edits — **desk** |
| lineupconfirmed.com | images / marks | Logos & player photos | P0 | NHL ToS trademarks; AI images only in repo | Hold remains; image-policy + copyright | **no finding** of logos/headshots in assets | Counsel if marks added |
| lineupconfirmed.com | verbatim prose / analysis | Risk of pasting owned blurbs | P0 | Editorial risk | `LEGAL_HOLD_VERBATIM_COPY`; sources-ethics “restate rather than copy” | Heuristic unit test present | Spot-check live Dec pipeline — **desk** |
| lineupconfirmed.com | `/corrections/`, `/contact/` | Need clear takedown path | P1 | Old corrections page lacked takedown heading | Corrections retitled; takedown section; contact/footer updated | Legal-pages check looks for “takedown” | Monitor inbox — **Joshua** |
| lineupconfirmed.com | All pages | GA4/CF without consent (live) | P1 | Live still loads gtag/beacon pre-choice | Branch: consent banner + gated scripts (unchanged this revision) | Local consent: 0 trackers before accept | Deploy — **Joshua**; certified CMP — **Joshua** |
| lineupconfirmed.com | legal page set | Inventory | P1 | Footer + LLC | Presence check includes corrections/contact/sources-ethics | **no finding** | Placeholder contact email — **Joshua** |
| lineupconfirmed.com | a11y | WCAG target | P1 | axe on 3 pages | Prior contrast fix kept | Re-run in this revision | Manual AT — **engineer** |
| lineupconfirmed.com | harm / checkout / COPPA games | N/A | monitor | Sports desk | Left alone | **no finding** | — |

## Flags (reversible)

| Env / config | Default | Purpose |
| --- | --- | --- |
| `LEGAL_HOLD_DAILY_FACEOFF` | **off** | Legacy only; do not use to blank factual DF-attributed starters |
| `LEGAL_HOLD_COPIED_PROJECTIONS` | **off** | Legacy only; do not use to blank factual projected-lineup rows |
| `LEGAL_HOLD_THIRD_PARTY_MARKS` | on | Logos / player photos |
| `LEGAL_HOLD_VERBATIM_COPY` | on | Verbatim owned prose / distinctive analysis / terms-prohibited datasets |

## Unverified / owners

1. Whether any live Dec content is still a word-for-word DF paste (vs restated facts) — **desk** / **Joshua**  
2. NHL marks if ever added — **counsel**  
3. Deploy of consent + editorial text — **Joshua** (not done)  
4. Google-certified CMP for personalized EEA/UK/CH ads — **Joshua**  
5. Manual accessibility pass — **qualified engineer**

## Tests run

Recorded after this revision in the PR update message: `npm test`, `npm run build`, `npm run check:legal-pages`, consent/a11y as re-run if environment allows, plus diff size vs prior commit.
