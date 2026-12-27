# NOW.md audit 2026-12-26

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | fail | 2026-12-25 | too_long, recent_too_many, where_too_many |
| mindmake | fail | 2026-12-26 | too_long |
| fractionl-circle | pass |  | none |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | none |
| content-engine | fail | 2026-12-26 | too_long |
| contentarchives | pass |  | none |
| ai-harness | fail | 2026-12-26 | too_long |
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
| content-watcher | fail | 2026-12-26 | too_long |
| filearchives | pass |  | none |
| taste-engine | pass |  | none |
| krish-clone | pass |  | none |
| krishraja-site | fail | 2026-12-26 | too_long |
| music-watcher | pass |  | old_dated_claims |
| sendlinks | pass |  | none |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-25 | where_too_many |
| divergence-engine | pass |  | none |
| dothinkdo | fail | 2026-12-24 | recent_too_many, where_too_many |
| software-qa | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ghostwriter | pass |  | none |
| ai-observatory | fail | 2026-12-26 | unfolded_notes |
| legibility-worker | fail | 2026-12-26 | unfolded_notes |

## ctrl

- fail `too_long`: 18114 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 20 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 23 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## mindmake

- fail `too_long`: 16020 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.

## content-engine

- fail `too_long`: line 41 is 2269 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## ai-harness

- fail `too_long`: line 33 is 1570 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 64).

## growth-legibility

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 16 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## claude-archive

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.

## content-watcher

- fail `too_long`: line 33 is 1703 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## krishraja-site

- fail `too_long`: line 46 is 2278 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## music-watcher

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 40).

## humour-engine

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## dothinkdo

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## software-qa

- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ai-observatory

- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## legibility-worker

- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.
