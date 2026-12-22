# NOW.md audit 2026-12-22

Fixed rules, config/now-audit.json; written by scripts/steward/audit-now.mjs. The docs steward fixes its repository's findings on its next run.

| Repository | Verdict | Failing since | Rules |
|---|---|---|---|
| control-center | pass |  | none |
| mm-ctrl | pass |  | none |
| ctrl | pass |  | none |
| mindmake | pass |  | none |
| fractionl-circle | pass |  | old_dated_claims |
| fractionl-pulse | pass |  | none |
| full-time | pass |  | none |
| content-engine | pass |  | none |
| contentarchives | pass |  | none |
| ai-harness | pass |  | old_dated_claims |
| answers-engine | pass |  | none |
| makeyourmindup | pass |  | old_dated_claims |
| heartside | pass |  | none |
| legibility | fail | 2026-12-22 | where_too_many |
| growth-heartside | pass |  | old_dated_claims |
| growth-makeyourmindup | pass |  | old_dated_claims |
| growth-mindmake | pass |  | none |
| growth-full-time | pass |  | none |
| growth-legibility | pass |  | none |
| claude-archive | pass |  | none |
| content-watcher | pass |  | none |
| filearchives | pass |  | none |
| taste-engine | pass |  | none |
| krish-clone | pass |  | none |
| krishraja-site | pass |  | none |
| music-watcher | pass |  | none |
| sendlinks | pass |  | none |
| internal-auditor | pass |  | none |
| strategist | pass |  | none |
| humour-engine | pass |  | none |
| divergence-engine | pass |  | none |
| dothinkdo | pass |  | none |
| software-qa | fail | 2026-12-02 | next_step |
| ghostwriter | pass |  | none |
| ai-observatory | pass |  | none |

## fractionl-circle

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 57).

## ai-harness

- warning `old_dated_claims`: 3 line(s) speak of something open or pending with no date newer than 14 days (lines 56, 57, 58).

## makeyourmindup

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 59).

## legibility

- fail `where_too_many`: 9 bullets in "Where it is right now" (limit 8); it says where things are, not how they got there.

## growth-heartside

- warning `old_dated_claims`: 1 line(s) speak of something open or pending with no date newer than 14 days (lines 71).

## growth-makeyourmindup

- warning `old_dated_claims`: 2 line(s) speak of something open or pending with no date newer than 14 days (lines 61, 67).

## software-qa

- fail `next_step`: 2 "Next" lines under "What is next and what is waiting on Krish"; keep the single next action.
