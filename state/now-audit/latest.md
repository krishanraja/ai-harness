# NOW.md audit 2026-12-19

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | fail | 2026-12-19 | where_too_many |
| mm-ctrl | fail | 2026-10-28 | as_of_stale, north_star_check, recent_too_old, unfolded_notes, unreconciled, old_dated_claims |
| ctrl | fail | 2026-12-05 | too_long, recent_too_many, where_too_many, old_dated_claims |
| mindmake | fail | 2026-12-17 | too_long, unfolded_notes |
| fractionl-circle | fail | 2026-12-19 | north_star_check, recent_too_old |
| fractionl-pulse | fail | 2026-12-19 | recent_too_old |
| full-time | pass |  | none |
| content-engine | fail | 2026-12-19 | where_too_many |
| contentarchives | fail | 2026-12-09 | where_too_many, unfolded_notes, old_dated_claims |
| ai-harness | pass |  | none |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | none |
| legibility | fail | 2026-12-17 | where_too_many |
| growth-heartside | fail | 2026-12-19 | recent_too_old |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | old_dated_claims |
| growth-full-time | fail | 2026-12-11 | as_of_stale, north_star_check, recent_too_old, old_dated_claims |
| growth-legibility | fail | 2026-11-14 | as_of_stale, north_star_check, too_long, recent_too_old, recent_too_many, where_too_many, unfolded_notes, unreconciled, old_dated_claims |
| claude-archive | fail | 2026-11-14 | as_of_stale, north_star_check, recent_too_old, next_step, unfolded_notes |
| content-watcher | fail | 2026-12-06 | as_of_stale, north_star_check, where_too_many |
| filearchives | pass |  | north_star_check |
| taste-engine | fail | 2026-12-01 | as_of_stale, north_star_check, recent_too_old, where_too_many, old_dated_claims |
| krish-clone | fail | 2026-11-17 | as_of_stale, north_star_check, recent_too_old, where_too_many, old_dated_claims |
| krishraja-site | fail | 2026-11-25 | recent_too_old, recent_too_many, where_too_many, old_dated_claims |
| music-watcher | fail | 2026-12-01 | as_of_stale, north_star_check, recent_too_old, where_too_many, unfolded_notes, unreconciled, old_dated_claims |
| sendlinks | fail | 2026-11-17 | as_of_stale, north_star_check, recent_too_old, where_too_many, old_dated_claims |
| internal-auditor | pass |  | north_star_check, old_dated_claims |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-02 | as_of_stale, north_star_check, recent_too_old, unreconciled, old_dated_claims |
| divergence-engine | fail | 2026-11-30 | as_of_stale, north_star_check, next_step, unfolded_notes, unreconciled |
| dothinkdo | fail | 2026-11-30 | as_of_stale, north_star_check, recent_too_old, recent_too_many, where_too_many, next_step, unreconciled, old_dated_claims |
| software-qa | fail | 2026-12-02 | as_of_stale, north_star_check, next_step, unfolded_notes |
| ghostwriter | pass |  | north_star_check |

## control-center

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-11-14, 35 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-10-23, 57 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-15); roll them into docs/history/LOG.md.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-14); run the fold.
- fail `unreconciled`: A product commit from 2026-11-15 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## ctrl

- fail `too_long`: 70935 characters (limit 16000); line 128 is 3958 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 35 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 72 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 4 line(s) speak of something open or pending with no date newer than 14 days (lines 94, 95, 96, 101).

## mindmake

- fail `too_long`: 209 lines (limit 200). Roll history into docs/history/LOG.md and keep what is current.
- fail `unfolded_notes`: 3 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-09); run the fold.

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-10-23, 57 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-18); roll them into docs/history/LOG.md.

## fractionl-pulse

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-18); roll them into docs/history/LOG.md.

## content-engine

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## contentarchives

- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-14); run the fold.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 62, 63, 64, 65, 66).

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## legibility

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-heartside

- fail `recent_too_old`: 6 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-18); roll them into docs/history/LOG.md.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 60, 66).

## growth-mindmake

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## growth-full-time

- fail `as_of_stale`: as_of is 2026-12-09, 10 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-09, 10 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 6 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-10); roll them into docs/history/LOG.md.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 34, 55).

## growth-legibility

- fail `as_of_stale`: as_of is 2026-11-24, 25 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-24, 25 days ago (limit 7); the next session re-dates it.
- fail `too_long`: 19320 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 13 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-27); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 14 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-24); run the fold.
- fail `unreconciled`: A product commit from 2026-11-24 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 4 line(s) speak of something open or pending with no date newer than 14 days (lines 35, 37, 47, 48).

## claude-archive

- fail `as_of_stale`: as_of is 2026-11-14, 35 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-14, 35 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-23); roll them into docs/history/LOG.md.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 4 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.

## content-watcher

- fail `as_of_stale`: as_of is 2026-12-06, 13 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-06, 13 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## filearchives

- warning `north_star_check`: The North Star check is dated 2026-12-06, 13 days ago (limit 7); the next session re-dates it.

## taste-engine

- fail `as_of_stale`: as_of is 2026-12-07, 12 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-07, 12 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 15 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 6 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 33, 34, 35, 37).

## krish-clone

- fail `as_of_stale`: as_of is 2026-12-10, 9 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-10, 9 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 5 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 29 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 23, 31, 42, 45, 49).

## krishraja-site

- fail `recent_too_old`: 8 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-09); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 35, 47, 48).

## music-watcher

- fail `as_of_stale`: as_of is 2026-12-07, 12 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-07, 12 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 12 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-11); run the fold.
- fail `unreconciled`: A product commit from 2026-12-11 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 5 line(s) speak of something open or pending with no date newer than 14 days (lines 23, 26, 30, 32, 33).

## sendlinks

- fail `as_of_stale`: as_of is 2026-11-15, 34 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-15, 34 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-14); roll them into docs/history/LOG.md.
- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 7 line(s) speak of something open or pending with no date newer than 14 days (lines 30, 32, 33, 34, 37).

## internal-auditor

- warning `north_star_check`: The North Star check is dated 2026-12-11, 8 days ago (limit 7); the next session re-dates it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 33).

## humour-engine

- fail `as_of_stale`: as_of is 2026-11-29, 20 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-29, 20 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-17); roll them into docs/history/LOG.md.
- fail `unreconciled`: A product commit from 2026-11-29 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 14).

## divergence-engine

- fail `as_of_stale`: as_of is 2026-11-18, 31 days old (limit 7).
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

- fail `as_of_stale`: as_of is 2026-11-27, 22 days old (limit 7).
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 9 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-18); run the fold.

## ghostwriter

- warning `north_star_check`: The North Star check is dated 2026-12-10, 9 days ago (limit 7); the next session re-dates it.
