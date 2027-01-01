# Legal hold archive (reversible)

These files preserve pre-hold copies of Daily Faceoff-derived text and other third-party copied lineup/projection outputs. They are **not** published by the Eleventy build.

## Flags

| Flag | Default | Effect |
| --- | --- | --- |
| `LEGAL_HOLD_DAILY_FACEOFF` | on (`true` unless set to `false`) | Withholds Daily Faceoff board/stats republication |
| `LEGAL_HOLD_COPIED_PROJECTIONS` | on | Withholds third-party projected-lineup copies (including NHL.com projected lineups used as the sole “expected” source) |
| `LEGAL_HOLD_THIRD_PARTY_MARKS` | on | Documents that team/league logos and player photos stay unused without written rights |

To release a hold after written rights review, set the matching env var to `false` and restore content from this folder as needed.

## Contents

- `posts/` — original Markdown for held or rebuilt articles
- `nhlNights.js` — board data snapshot before projection holds were applied at build time

Do not delete this folder as part of ordinary cleanup; it is evidence for the legal gate.
