# NOW.md audit 2026-12-29

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | fail | 2026-12-25 | too_long, recent_too_many, where_too_many |
| mindmake | pass |  | old_dated_claims |
| fractionl-circle | pass |  | none |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | none |
| content-engine | pass |  | none |
| contentarchives | fail | 2026-12-29 | too_long, where_too_many |
| ai-harness | fail | 2026-12-29 | too_long, recent_too_many, where_too_many |
| answers-engine | fail | 2026-12-29 | recent_too_many |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | fail | 2026-12-27 | where_too_many |
| legibility | pass |  | none |
| growth-heartside | fail | 2026-12-29 | where_too_many |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | fail | 2026-12-29 | where_too_many |
| growth-legibility | fail | 2026-12-24 | too_long, recent_too_old, where_too_many |
| claude-archive | fail | 2026-12-25 | recent_too_old |
| content-watcher | fail | 2026-12-26 | too_long |
| filearchives | fail | 2026-12-27 | where_too_many |
| taste-engine | fail | 2026-12-27 | where_too_many |
| krish-clone | fail | 2026-12-27 | where_too_many |
| krishraja-site | fail | 2026-12-26 | too_long, where_too_many |
| music-watcher | fail | 2026-12-27 | where_too_many, old_dated_claims |
| sendlinks | fail | 2026-12-27 | where_too_many |
| internal-auditor | fail | 2026-12-29 | too_long |
| strategist | fail | 2026-12-29 | where_too_many |
| humour-engine | fail | 2026-12-25 | where_too_many |
| divergence-engine | fail | 2026-12-27 | where_too_many |
| dothinkdo | fail | 2026-12-24 | recent_too_many, where_too_many |
| software-qa | fail | 2026-12-26 | recent_too_many, unfolded_notes, unreconciled |
| ghostwriter | pass |  | none |
| ai-observatory | fail | 2026-12-26 | unfolded_notes, unreconciled |
| legibility-worker | fail | 2026-12-26 | where_too_many |

## ctrl

- fail `too_long`: 27028 characters (limit 16000); line 45 is 1715 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 24 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 35 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## mindmake

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 142).

## contentarchives

- fail `too_long`: 16035 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## ai-harness

- fail `too_long`: 24962 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 19 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 20 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## answers-engine

- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 60).

## heartside

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-heartside

- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 64).

## growth-full-time

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-legibility

- fail `too_long`: 17410 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 39 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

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
- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## music-watcher

- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 42).

## sendlinks

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## internal-auditor

- fail `too_long`: line 44 is 2083 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## strategist

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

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
- fail `unreconciled`: A product commit from 2026-12-25 landed after the last NOW.md update and NOW.md still does not reflect it.

## ai-observatory

- fail `unfolded_notes`: 10 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.
- fail `unreconciled`: A product commit from 2026-12-25 landed after the last NOW.md update and NOW.md still does not reflect it.

## legibility-worker

- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
