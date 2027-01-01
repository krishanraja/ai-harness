# NOW.md audit 2027-01-01

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | fail | 2026-12-30 | as_of_stale, north_star_check |
| ctrl | fail | 2026-12-25 | too_long, recent_too_many, where_too_many |
| mindmake | fail | 2027-01-01 | too_long, old_dated_claims |
| fractionl-circle | pass |  | north_star_check |
| fractionl-pulse | fail | 2026-12-30 | too_long, where_too_many |
| full-time | fail | 2027-01-01 | too_long, where_too_many |
| content-engine | pass |  | none |
| contentarchives | pass |  | none |
| ai-harness | pass |  | none |
| answers-engine | fail | 2026-12-31 | where_too_many |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | fail | 2027-01-01 | where_too_many |
| legibility | fail | 2027-01-01 | where_too_many |
| growth-heartside | fail | 2027-01-01 | where_too_many |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | fail | 2027-01-01 | where_too_many |
| growth-legibility | fail | 2026-12-24 | too_long, recent_too_old, where_too_many |
| claude-archive | fail | 2026-12-25 | recent_too_old, unreconciled |
| content-watcher | fail | 2026-12-26 | too_long |
| filearchives | fail | 2027-01-01 | where_too_many |
| taste-engine | fail | 2026-12-27 | where_too_many |
| krish-clone | fail | 2026-12-27 | where_too_many |
| krishraja-site | fail | 2026-12-26 | too_long, recent_too_old, where_too_many |
| music-watcher | fail | 2026-12-27 | recent_too_old, recent_too_many, where_too_many, old_dated_claims |
| sendlinks | fail | 2026-12-27 | where_too_many |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | fail | 2026-12-25 | recent_too_old, where_too_many |
| divergence-engine | fail | 2026-12-27 | recent_too_old, where_too_many |
| dothinkdo | fail | 2026-12-24 | as_of_stale, north_star_check, recent_too_many, where_too_many |
| software-qa | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ghostwriter | pass |  | none |
| ai-observatory | fail | 2026-12-26 | recent_too_many, unfolded_notes |
| ai-agent-eval | fail | 2027-01-01 | too_long, where_too_many, next_step, unfolded_notes |
| legibility-worker | fail | 2026-12-26 | recent_too_old, where_too_many, unfolded_notes, unreconciled |

## mm-ctrl

- fail `as_of_stale`: as_of is 2026-12-22, 10 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-22, 10 days ago (limit 7); the next session re-dates it.

## ctrl

- fail `too_long`: 31518 characters (limit 16000); line 51 is 1715 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_many`: 24 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 45 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## mindmake

- fail `too_long`: 16787 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 145).

## fractionl-circle

- warning `north_star_check`: The North Star check is dated 2026-12-22, 10 days ago (limit 7); the next session re-dates it.

## fractionl-pulse

- fail `too_long`: 17474 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## full-time

- fail `too_long`: 22307 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 22 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## answers-engine

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 61).

## heartside

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## legibility

- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-heartside

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 59, 64).

## growth-full-time

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-legibility

- fail `too_long`: 18215 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `where_too_many`: 43 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## claude-archive

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-24); roll them into docs/history/LOG.md.
- fail `unreconciled`: A product commit from 2026-12-29 landed after the last NOW.md update and NOW.md still does not reflect it.

## content-watcher

- fail `too_long`: line 33 is 1703 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.

## filearchives

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## taste-engine

- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krish-clone

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## krishraja-site

- fail `too_long`: line 49 is 2278 characters (limit 1500). Roll history into docs/history/LOG.md and keep what is current.
- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 11 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## music-watcher

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `recent_too_many`: 13 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 19 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 42).

## sendlinks

- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## humour-engine

- fail `recent_too_old`: 2 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 13 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## divergence-engine

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## dothinkdo

- fail `as_of_stale`: as_of is 2026-12-24, 8 days old (limit 7).
- warning `north_star_check`: The North Star check is dated 2026-12-24, 8 days ago (limit 7); the next session re-dates it.
- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `where_too_many`: 10 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## software-qa

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 6 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ai-observatory

- fail `recent_too_many`: 16 "What changed recently" bullets older than a day (limit 12).
- fail `unfolded_notes`: 47 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-24); run the fold.

## ai-agent-eval

- fail `too_long`: 16927 characters (limit 16000). Roll history into docs/history/LOG.md and keep what is current.
- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `next_step`: 2 "Next" lines under "What is next and what is waiting on Krish"; keep the single next action.
- fail `unfolded_notes`: 7 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-21); run the fold.

## legibility-worker

- fail `recent_too_old`: 1 "What changed recently" bullet(s) older than 30 days (oldest 2026-11-29); roll them into docs/history/LOG.md.
- fail `where_too_many`: 18 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.
- fail `unfolded_notes`: 2 closeout note(s) in now-notes/ not folded into NOW.md (oldest 2026-12-28); run the fold.
- fail `unreconciled`: A product commit from 2026-12-28 landed after the last NOW.md update and NOW.md still does not reflect it.
