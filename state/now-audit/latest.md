# NOW.md audit 2026-12-02

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | fail | 2026-10-28 | as_of_stale, north_star_check, recent_too_old, unfolded_notes, unreconciled, old_dated_claims |
| ctrl | pass |  | none |
| mindmake | fail | 2026-11-17 | north_star_check, too_long, unfolded_notes, unreconciled |
| fractionl-circle | pass |  | north_star_check |
| fractionl-pulse | pass |  | north_star_check |
| full-time | fail | 2026-11-21 | north_star_check, unfolded_notes |
| content-engine | pass |  | none |
| contentarchives | pass |  | none |
| ai-harness | pass |  | old_dated_claims |
| answers-engine | pass |  | north_star_check, old_dated_claims |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | north_star_check, old_dated_claims |
| legibility | fail | 2026-11-24 | north_star_check, unfolded_notes |
| growth-heartside | pass |  | north_star_check |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | fail | 2026-11-17 | as_of_stale, north_star_check, unfolded_notes, old_dated_claims |
| growth-full-time | fail | 2026-11-29 | as_of_stale, north_star_check, recent_too_old, old_dated_claims |
| growth-legibility | fail | 2026-11-14 | as_of_stale, north_star_check, too_long, recent_too_old, recent_too_many, where_too_many, unfolded_notes, unreconciled, old_dated_claims |
| claude-archive | fail | 2026-11-14 | as_of_stale, north_star_check, recent_too_old, next_step, unfolded_notes |
| content-watcher | fail | 2026-11-17 | where_too_many, old_dated_claims |
| filearchives | pass |  | none |
| taste-engine | fail | 2026-12-01 | where_too_many |
| krish-clone | fail | 2026-11-17 | recent_too_old, where_too_many, old_dated_claims |
| krishraja-site | fail | 2026-11-25 | where_too_many, old_dated_claims |
| music-watcher | fail | 2026-12-01 | where_too_many, old_dated_claims |
| sendlinks | fail | 2026-11-17 | as_of_stale, north_star_check, where_too_many, old_dated_claims |
| internal-auditor | pass |  | none |
| strategist | fail | 2026-12-02 | too_long |
| humour-engine | fail | 2026-12-02 | unreconciled |
| divergence-engine | fail | 2026-11-30 | as_of_stale, north_star_check, next_step, unfolded_notes |
| dothinkdo | fail | 2026-11-30 | as_of_stale, north_star_check, recent_too_old, where_too_many, next_step |
| software-qa | fail | 2026-12-02 | north_star_check, next_step, unfolded_notes |

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-11-14, 18 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-10-23, 40 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-15); roll them into docs/history/LOG.md.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-14); run the fold.
- fail `unreconciled`: A product commit from 2026-11-15 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## mindmake

- warning `north_star_check`: The North Star check is dated 2026-11-16, 16 days ago (limit 7); the next session re-dates it.
- fail `too_long`: 227 lines (limit 200). Roll history into docs/history/LOG.md and keep what is current.
- fail `unfolded_notes`: 17 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.
- fail `unreconciled`: A product commit from 2026-11-28 landed after the last NOW.md update and NOW.md still does not reflect it.

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-10-23, 40 days ago (limit 7); the next session re-dates it.

## fractionl-pulse

- warning `north_star_check`: The North Star check is dated 2026-11-20, 12 days ago (limit 7); the next session re-dates it.

## full-time

- warning `north_star_check`: The North Star check is dated 2026-11-20, 12 days ago (limit 7); the next session re-dates it.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-20); run the fold.

## ai-harness

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 38).

## answers-engine

- warning `north_star_check`: The North Star check is dated 2026-11-15, 17 days ago (limit 7); the next session re-dates it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 33).

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## heartside

- warning `north_star_check`: The North Star check is dated 2026-11-17, 15 days ago (limit 7); the next session re-dates it.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 50).

## legibility

- warning `north_star_check`: The North Star check is dated 2026-11-15, 17 days ago (limit 7); the next session re-dates it.
- fail `unfolded_notes`: 1 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-20); run the fold.

## growth-heartside

- warning `north_star_check`: The North Star check is dated 2026-11-24, 8 days ago (limit 7); the next session re-dates it.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 61, 67).

## growth-mindmake

- fail `as_of_stale`: as_of is 2026-11-24, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-24, 8 days ago (limit 7); the next session re-dates it.
- fail `unfolded_notes`: 19 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-16); run the fold.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 46).

## growth-full-time

- fail `as_of_stale`: as_of is 2026-11-24, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-24, 8 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 4 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 27, 38, 58).

## growth-legibility

- fail `as_of_stale`: as_of is 2026-11-24, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-24, 8 days ago (limit 7); the next session re-dates it.
- fail `too_long`: 19320 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 8 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-27); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 14 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-24); run the fold.
- fail `unreconciled`: A product commit from 2026-11-24 landed after the last NOW.md update and NOW.md still does not reflect it.
- warning `old_dated_claims`: 4 line(s) speak of something open or pending with no date newer than 14 days (lines 35, 37, 47, 48).

## claude-archive

- fail `as_of_stale`: as_of is 2026-11-14, 18 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-14, 18 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-23); roll them into docs/history/LOG.md.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 3 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-15); run the fold.

## content-watcher

- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 39).

## taste-engine

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krish-clone

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 23 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 36, 39, 43).

## krishraja-site

- fail `where_too_many`: 16 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 44, 45).

## music-watcher

- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 29, 31, 32).

## sendlinks

- fail `as_of_stale`: as_of is 2026-11-15, 17 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-11-15, 17 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 7 line(s) speak of something open or pending with no date newer than 14 days (lines 30, 32, 33, 34, 37).

## strategist

- fail `too_long`: line 15 is 1524 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## humour-engine

- fail `unreconciled`: A product commit from 2026-11-29 landed after the last NOW.md update and NOW.md still does not reflect it.

## divergence-engine

- fail `as_of_stale`: as_of is 2026-11-18, 14 days old (limit 7).
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 8 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-18); run the fold.

## dothinkdo

- fail `as_of_stale`: as_of is missing.
- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-10-19); roll them into docs/history/LOG.md.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".

## software-qa

- fail `north_star_check`: No North Star check line under "What is next and what is waiting on Krish".
- fail `next_step`: No "- Next" line under "What is next and what is waiting on Krish".
- fail `unfolded_notes`: 5 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-11-18); run the fold.
