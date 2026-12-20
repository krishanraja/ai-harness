# NOW.md audit 2026-12-20

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | old_dated_claims |
| mm-ctrl | fail | 2026-10-28 | as_of_stale, north_star_check, recent_too_old, unfolded_notes, unreconciled, old_dated_claims |
| ctrl | fail | 2026-12-05 | too_long, recent_too_many, where_too_many, old_dated_claims |
| mindmake | fail | 2026-12-17 | unfolded_notes |
| fractionl-circle | fail | 2026-12-19 | north_star_check, recent_too_old |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | none |
| content-engine | pass |  | old_dated_claims |
| contentarchives | fail | 2026-12-09 | where_too_many, unfolded_notes, old_dated_claims |
| ai-harness | pass |  | none |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | none |
| legibility | pass |  | none |
| growth-heartside | fail | 2026-12-19 | recent_too_old |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | old_dated_claims |
| growth-full-time | pass |  | old_dated_claims |
| growth-legibility | fail | 2026-11-14 | too_long, recent_too_old, recent_too_many, where_too_many, old_dated_claims |
| claude-archive | fail | 2026-11-14 | as_of_stale, north_star_check, recent_too_old, next_step, unfolded_notes |
| content-watcher | fail | 2026-12-06 | where_too_many |
| filearchives | pass |  | none |
| taste-engine | fail | 2026-12-01 | recent_too_old, where_too_many, old_dated_claims |
| krish-clone | fail | 2026-11-17 | as_of_stale, north_star_check, recent_too_old, where_too_many, old_dated_claims |
| krishraja-site | fail | 2026-11-25 | recent_too_old, recent_too_many, where_too_many, old_dated_claims |
| music-watcher | fail | 2026-12-01 | as_of_stale, north_star_check, recent_too_old, where_too_many, unfolded_notes, unreconciled, old_dated_claims |
| sendlinks | fail | 2026-11-17 | recent_too_old, where_too_many, old_dated_claims |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-02 | recent_too_old, old_dated_claims |
| divergence-engine | fail | 2026-11-30 | as_of_stale, north_star_check, next_step, unfolded_notes, unreconciled |
| dothinkdo | fail | 2026-11-30 | as_of_stale, north_star_check, recent_too_old, recent_too_many, where_too_many, next_step, unreconciled, old_dated_claims |
| software-qa | fail | 2026-12-02 | as_of_stale, north_star_check, next_step, unfolded_notes |
| ghostwriter | pass |  | none |

## control-center

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 78).

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-11-14, 36 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-10-23, 58 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-15); roll them into docs/history/LOG.md.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-14); run the fold.
- fail `unreconciled`: A product commit from 2026-11-15 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## ctrl

- fail `too_long`: 72262 characters (limit 16000); line 130 is 3958 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 35 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 74 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 89, 96, 97, 98, 103).

## mindmake

- fail `unfolded_notes`: 3 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-09); run the fold.

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-10-23, 58 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-19); roll them into docs/history/LOG.md.

## content-engine

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 48).

## contentarchives

- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-14); run the fold.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 62, 63, 64, 65, 66).

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## growth-heartside

- fail `recent_too_old`: 3 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-19); roll them into docs/history/LOG.md.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 61, 67).

## growth-mindmake

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## growth-full-time

- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 35, 50).

## growth-legibility

- fail `too_long`: 20957 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 13 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-27); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 14 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 20 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 4 line(s) speak of something open or pending with no date newer than 14 days (lines 38, 40, 50, 51).

## claude-archive

- fail `as_of_stale`: as_of is 2026-11-14, 36 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-14, 36 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-23); roll them into docs/history/LOG.md.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 4 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.

## content-watcher

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## taste-engine

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 15 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 6 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 34, 35, 36, 38).

## krish-clone

- fail `as_of_stale`: as_of is 2026-12-10, 10 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-10, 10 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 5 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 29 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 23, 31, 42, 45, 49).

## krishraja-site

- fail `recent_too_old`: 8 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-09); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 37, 49, 50).

## music-watcher

- fail `as_of_stale`: as_of is 2026-12-07, 13 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-07, 13 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 12 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-11); run the fold.
- fail `unreconciled`: A product commit from 2026-12-11 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 23, 26, 30, 32, 33).

## sendlinks

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 7 line(s) speak of something open or pending with no date newer than 14 days (lines 32, 34, 35, 36, 39).

## humour-engine

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-17); roll them into docs/history/LOG.md.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 15).

## divergence-engine

- fail `as_of_stale`: as_of is 2026-11-18, 32 days old (limit 7).
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 10 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-18); run the fold.
- fail `unreconciled`: A product commit from 2026-12-03 landed after the last NOW.md update and NOW.md still does not reflect it.

## dothinkdo

- fail `as_of_stale`: as_of is missing.
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `recent_too_old`: 4 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-19); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 22 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unreconciled`: A product commit from 2026-12-11 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 9).

## software-qa

- fail `as_of_stale`: as_of is 2026-11-27, 23 days old (limit 7).
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 9 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-18); run the fold.
