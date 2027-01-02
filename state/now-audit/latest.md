# NOW.md audit 2027-01-02

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | fail | 2027-01-02 | where_too_many |
| mm-ctrl | fail | 2026-12-30 | as_of_stale, north_star_check |
| ctrl | fail | 2026-12-25 | too_long, recent_too_many, where_too_many |
| mindmake | pass |  | none |
| fractionl-circle | pass |  | north_star_check |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | old_dated_claims |
| content-engine | fail | 2027-01-02 | where_too_many |
| contentarchives | pass |  | none |
| ai-harness | pass |  | none |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | none |
| legibility | pass |  | none |
| growth-heartside | pass |  | none |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | fail | 2027-01-01 | where_too_many |
| growth-legibility | fail | 2026-12-24 | too_long, recent_too_old, where_too_many |
| claude-archive | fail | 2026-12-25 | recent_too_old, unreconciled |
| content-watcher | fail | 2026-12-26 | too_long |
| filearchives | fail | 2027-01-01 | recent_too_many |
| taste-engine | fail | 2026-12-27 | where_too_many |
| krish-clone | fail | 2026-12-27 | as_of_stale, north_star_check, where_too_many |
| krishraja-site | fail | 2026-12-26 | too_long, recent_too_old, where_too_many |
| music-watcher | fail | 2026-12-27 | recent_too_old, recent_too_many, where_too_many, old_dated_claims |
| sendlinks | fail | 2026-12-27 | where_too_many |
| internal-auditor | pass |  | none |
| strategist | fail | 2027-01-02 | recent_too_many, where_too_many |
| humour-engine | fail | 2026-12-25 | recent_too_old, where_too_many |
| divergence-engine | fail | 2026-12-27 | as_of_stale, north_star_check, recent_too_old, where_too_many |
| dothinkdo | fail | 2026-12-24 | as_of_stale, north_star_check, recent_too_many, where_too_many |
| software-qa | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ghostwriter | pass |  | north_star_check |
| ai-observatory | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ai-agent-eval | fail | 2027-01-01 | too_long, recent_too_many, where_too_many, next_step, unfolded_notes |
| legibility-worker | fail | 2026-12-26 | recent_too_old, where_too_many, unfolded_notes, unreconciled |

## control-center

- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-12-22, 11 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-22, 11 days ago (limit 7); the next session re-dates it.

## ctrl

- fail `too_long`: 32973 characters (limit 16000); line 51 is 1715 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 24 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 49 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-12-22, 11 days ago (limit 7); the next session re-dates it.

## full-time

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 50).

## content-engine

- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 61).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 64).

## growth-full-time

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-legibility

- fail `too_long`: 18471 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 44 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## claude-archive

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `unreconciled`: A product commit from 2026-12-29 landed after the last NOW.md update and NOW.md still does not reflect it.

## content-watcher

- fail `too_long`: line 33 is 1703 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## filearchives

- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).

## taste-engine

- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krish-clone

- fail `as_of_stale`: as_of is 2026-12-25, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-25, 8 days ago (limit 7); the next session re-dates it.
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krishraja-site

- fail `too_long`: line 49 is 2278 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 14 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## music-watcher

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 42).

## sendlinks

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## strategist

- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## humour-engine

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## divergence-engine

- fail `as_of_stale`: as_of is 2026-12-25, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-25, 8 days ago (limit 7); the next session re-dates it.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## dothinkdo

- fail `as_of_stale`: as_of is 2026-12-24, 9 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-24, 9 days ago (limit 7); the next session re-dates it.
- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## software-qa

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 6 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ghostwriter

- warning `north_star_check`: The North Star check is dated 2026-12-25, 8 days ago (limit 7); the next session re-dates it.

## ai-observatory

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 48 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ai-agent-eval

- fail `too_long`: 26496 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 20 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `next_step`: 2 "Next" lines under "What is next and what is waiting on Krish"; keep the single next action.
- fail `unfolded_notes`: 10 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-21); run the fold.

## legibility-worker

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-28); run the fold.
- fail `unreconciled`: A product commit from 2026-12-28 landed after the last NOW.md update and NOW.md still does not reflect it.
