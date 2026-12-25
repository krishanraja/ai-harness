# NOW.md audit 2026-12-25

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | fail | 2026-12-25 | recent_too_many, where_too_many |
| mindmake | pass |  | none |
| fractionl-circle | pass |  | none |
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
| growth-legibility | fail | 2026-12-24 | recent_too_old, where_too_many |
| claude-archive | fail | 2026-12-25 | recent_too_old |
| content-watcher | pass |  | none |
| filearchives | pass |  | none |
| taste-engine | pass |  | none |
| krish-clone | pass |  | none |
| krishraja-site | pass |  | none |
| music-watcher | pass |  | none |
| sendlinks | pass |  | none |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-25 | where_too_many |
| divergence-engine | pass |  | none |
| dothinkdo | fail | 2026-12-24 | recent_too_many, where_too_many |
| software-qa | pass |  | none |
| ghostwriter | pass |  | none |
| ai-observatory | pass |  | none |
| legibility-worker | pass |  | none |

## ctrl

- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 65).

## growth-legibility

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 15 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## claude-archive

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.

## humour-engine

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## dothinkdo

- fail `recent_too_many`: 15 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
