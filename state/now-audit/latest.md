# NOW.md audit 2026-12-23

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | pass |  | none |
| mindmake | fail | 2026-12-23 | too_long, unfolded_notes |
| fractionl-circle | fail | 2026-12-22 | where_too_many |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | none |
| content-engine | pass |  | none |
| contentarchives | pass |  | none |
| ai-harness | pass |  | none |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | none |
| legibility | pass |  | none |
| growth-heartside | pass |  | none |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | pass |  | none |
| growth-legibility | pass |  | none |
| claude-archive | pass |  | none |
| content-watcher | pass |  | none |
| filearchives | pass |  | none |
| taste-engine | pass |  | none |
| krish-clone | pass |  | none |
| krishraja-site | pass |  | none |
| music-watcher | pass |  | none |
| sendlinks | pass |  | none |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | pass |  | none |
| divergence-engine | pass |  | none |
| dothinkdo | pass |  | none |
| software-qa | pass |  | none |
| ghostwriter | pass |  | none |
| ai-observatory | pass |  | none |
| legibility-worker | pass |  | none |

## mindmake

- fail `too_long`: 16601 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-21); run the fold.

## fractionl-circle

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 65).
