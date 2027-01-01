# Legal hold archive (historical + narrow holds)

Owner policy update **1 January 2027**: public facts (projected/confirmed starters, confirmations, line combinations as facts, injuries) stay publishable when restated in our own layout and words with attribution and a link. The Dec 2026 hold that blanked those facts was reversed on branch `legal-gate-2027-01`.

This folder keeps evidence of the earlier hold and any material that remains withheld as clearly owned/protected.

## Active flags

| Flag | Default | Effect |
| --- | --- | --- |
| `LEGAL_HOLD_THIRD_PARTY_MARKS` | on | Team/league logos and player photos unused without written rights |
| `LEGAL_HOLD_VERBATIM_COPY` | on | Word-for-word blurbs, distinctive analysis, or terms-prohibited datasets (cite clause) |
| `LEGAL_HOLD_DAILY_FACEOFF` | **off** | Legacy; does not withhold factual DF-attributed starter facts |
| `LEGAL_HOLD_COPIED_PROJECTIONS` | **off** | Legacy; does not withhold factual projected-lineup rows |

## Contents

- `posts/` — snapshots from the Dec 2026 hold (restored to `src/content/posts/` under the facts policy; kept here as evidence)
- `nhlNights.js` — board snapshot from that hold window

Do not delete this folder as ordinary cleanup; it is evidence for the legal gate.
