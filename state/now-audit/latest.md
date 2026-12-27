# NOW.md audit 2026-12-27

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | fail | 2026-12-25 | too_long, recent_too_many, where_too_many |
| mindmake | pass |  | none |
| fractionl-circle | pass |  | none |
| fractionl-pulse | pass |  | none |
| full-time | fail | 2026-12-27 | too_long |
| content-engine | pass |  | none |
| contentarchives | pass |  | none |
| ai-harness | pass |  | none |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | fail | 2026-12-27 | too_long, where_too_many |
| legibility | fail | 2026-12-27 | too_long, where_too_many |
| growth-heartside | pass |  | none |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | pass |  | none |
| growth-legibility | fail | 2026-12-24 | recent_too_old, where_too_many |
| claude-archive | fail | 2026-12-25 | recent_too_old |
| content-watcher | fail | 2026-12-26 | too_long |
| filearchives | fail | 2026-12-27 | where_too_many |
| taste-engine | fail | 2026-12-27 | where_too_many |
| krish-clone | fail | 2026-12-27 | where_too_many |
| krishraja-site | fail | 2026-12-26 | too_long, where_too_many |
| music-watcher | fail | 2026-12-27 | where_too_many, old_dated_claims |
| sendlinks | fail | 2026-12-27 | where_too_many |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-25 | where_too_many |
| divergence-engine | fail | 2026-12-27 | where_too_many |
| dothinkdo | fail | 2026-12-24 | recent_too_many, where_too_many |
| software-qa | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ghostwriter | pass |  | none |
| ai-observatory | fail | 2026-12-26 | unfolded_notes |
| legibility-worker | fail | 2026-12-26 | unfolded_notes |

## ctrl

- fail `too_long`: 20283 characters (limit 16000); line 33 is 1707 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 22 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 29 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## full-time

- fail `too_long`: 18068 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 60).

## heartside

- fail `too_long`: 18658 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## legibility

- fail `too_long`: 16943 characters (limit 16000); line 51 is 1959 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 64).

## growth-legibility

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## claude-archive

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.

## content-watcher

- fail `too_long`: line 33 is 1703 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## filearchives

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## taste-engine

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krish-clone

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krishraja-site

- fail `too_long`: line 46 is 2278 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## music-watcher

- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 41).

## sendlinks

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## humour-engine

- fail `where_too_many`: 12 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## divergence-engine

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## dothinkdo

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## software-qa

- fail `recent_too_many`: 14 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 4 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ai-observatory

- fail `unfolded_notes`: 6 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## legibility-worker

- fail `unfolded_notes`: 10 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.
