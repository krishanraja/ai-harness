# NOW.md audit 2026-11-29

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | fail | 2026-11-27 | unfolded_notes |
| mm-ctrl | fail | 2026-10-28 | as_of_stale, north_star_check, recent_too_old, unfolded_notes, unreconciled, old_dated_claims |
| ctrl | pass |  | none |
| mindmake | fail | 2026-11-17 | north_star_check, too_long, unfolded_notes |
| fractionl-circle | pass |  | north_star_check |
| fractionl-pulse | pass |  | north_star_check |
| full-time | fail | 2026-11-21 | north_star_check, unfolded_notes, old_dated_claims |
| content-engine | pass |  | none |
| contentarchives | pass |  | north_star_check, old_dated_claims |
| ai-harness | fail | 2026-11-26 | unfolded_notes, old_dated_claims |
| answers-engine | pass |  | north_star_check |
| makeyourmindup | fail | 2026-11-29 | too_long, where_too_many, old_dated_claims |
| heartside | pass |  | north_star_check |
| legibility | fail | 2026-11-24 | as_of_stale, north_star_check, recent_too_old, unfolded_notes, unreconciled |
| growth-heartside | pass |  | old_dated_claims |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | fail | 2026-11-17 | unfolded_notes, old_dated_claims |
| growth-full-time | fail | 2026-11-29 | recent_too_old, old_dated_claims |
| growth-legibility | fail | 2026-11-14 | too_long, recent_too_old, recent_too_many, where_too_many, unfolded_notes, unreconciled, old_dated_claims |
| claude-archive | fail | 2026-11-14 | as_of_stale, north_star_check, recent_too_old, next_step, unfolded_notes, unreconciled |
| content-watcher | fail | 2026-11-17 | as_of_stale, north_star_check, where_too_many |
| filearchives | pass |  | none |
| taste-engine | pass |  | none |
| krish-clone | fail | 2026-11-17 | as_of_stale, north_star_check, recent_too_old, where_too_many, old_dated_claims |
| krishraja-site | fail | 2026-11-25 | as_of_stale, north_star_check, where_too_many, old_dated_claims |
| music-watcher | fail | 2026-11-24 | as_of_stale, north_star_check |
| sendlinks | fail | 2026-11-17 | as_of_stale, north_star_check, where_too_many, old_dated_claims |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-11-25 | as_of_stale, north_star_check, unfolded_notes |

## control-center

- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-25); run the fold.

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-11-14, 15 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-10-23, 37 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-15); roll them into docs/history/LOG.md.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-14); run the fold.
- fail `unreconciled`: A product commit from 2026-11-15 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## mindmake

- warning `north_star_check`: The North Star check is dated 2026-11-16, 13 days ago (limit 7); the next session re-dates it.
- fail `too_long`: 227 lines (limit 200). Roll history into docs/history/LOG.md and keep what is current.
- fail `unfolded_notes`: 15 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-10-23, 37 days ago (limit 7); the next session re-dates it.

## fractionl-pulse

- warning `north_star_check`: The North Star check is dated 2026-11-20, 9 days ago (limit 7); the next session re-dates it.

## full-time

- warning `north_star_check`: The North Star check is dated 2026-11-13, 16 days ago (limit 7); the next session re-dates it.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-20); run the fold.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 67).

## contentarchives

- warning `north_star_check`: The North Star check is dated 2026-10-27, 33 days ago (limit 7); the next session re-dates it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 58).

## ai-harness

- fail `unfolded_notes`: 6 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-25); run the fold.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 38).

## answers-engine

- warning `north_star_check`: The North Star check is dated 2026-11-15, 14 days ago (limit 7); the next session re-dates it.

## makeyourmindup

- fail `too_long`: 202 lines (limit 200). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## heartside

- warning `north_star_check`: The North Star check is dated 2026-11-17, 12 days ago (limit 7); the next session re-dates it.

## legibility

- fail `as_of_stale`: as_of is 2026-11-17, 12 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-15, 14 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-23); roll them into docs/history/LOG.md.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-20); run the fold.
- fail `unreconciled`: A product commit from 2026-11-20 landed after the last NOW.md update and NOW.md still does not reflect it.

## growth-heartside

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 71).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 61, 67).

## growth-mindmake

- fail `unfolded_notes`: 19 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-16); run the fold.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## growth-full-time

- fail `recent_too_old`: 3 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 58).

## growth-legibility

- fail `too_long`: 19320 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 8 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-27); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 14 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-24); run the fold.
- fail `unreconciled`: A product commit from 2026-11-24 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 47, 48).

## claude-archive

- fail `as_of_stale`: as_of is 2026-11-14, 15 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-14, 15 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-23); roll them into docs/history/LOG.md.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 3 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.
- fail `unreconciled`: A product commit from 2026-11-24 landed after the last NOW.md update and NOW.md still does not reflect it.

## content-watcher

- fail `as_of_stale`: as_of is 2026-11-15, 14 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-15, 14 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 15 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krish-clone

- fail `as_of_stale`: as_of is 2026-11-18, 11 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-18, 11 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 39).

## krishraja-site

- fail `as_of_stale`: as_of is 2026-11-21, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-21, 8 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 42).

## music-watcher

- fail `as_of_stale`: as_of is 2026-11-16, 13 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-16, 13 days ago (limit 7); the next session re-dates it.

## sendlinks

- fail `as_of_stale`: as_of is 2026-11-15, 14 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-15, 14 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 6 line(s) speak of something open or pending with no date newer than 14 days (lines 32, 33, 34, 37, 39).

## humour-engine

- fail `as_of_stale`: as_of is 2026-11-17, 12 days old (limit 7).
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-24); run the fold.
