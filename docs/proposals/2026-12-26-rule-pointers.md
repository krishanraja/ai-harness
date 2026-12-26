# Two pointers from older text to the rules added on 26 December 2026

Status: proposed text, admitted when this change merges after the judge panel passes it.

Superseded in part on 26 December 2026: this page describes the age limit as more than 7 days for every engine. `docs/proposals/2026-12-26-old-reading-limit.md` now governs that limit. Everything else here stands.

## Who asked

On 26 December 2026 Krish asked for both rules that the pointers lead to: "Yes, add the forecast and out-of-date warning" (`docs/proposals/2026-12-26-growth-loop-pieces.md`), and, for the list of outside tools already reviewed, "Complete it all per your recommendation" (`docs/proposals/2026-12-26-reviewed-tools-register.md`).

The judge panel and the session coordinating the growth engines build plan then asked for these pointers, and the panel rightly held them until a person did. So this session described both to him and asked, "Should I add the two notes?", with a recommendation of yes. He answered: "Add the two notes" (Ruling, Krish, 2026-12-26). The wording is the session's.

## The problem

Both rules were live, and the older text beside each did not mention it.

- **The opening line of a growth engine's report.** Rule 1 of the Engines section in `contract/north-star-metric.md` sets that line. Rule 8, added the same day, says that the line starts with the reading's age when the reading is old. A reader who stopped at rule 1 would not know.
- **The list of reviewed tools.** The account routing text names it. The `tool-router` skill page did not, so a session that opened the skill directly was not told.

## What changes

| Place | Before | After |
|---|---|---|
| Engines, rule 1 | The line starts with `X of Y, U-n, short by Z`, with no exception named | The same, and rule 8 is named as governing how the line starts when the reading is more than 7 days old |
| `tool-router`, "Match value to the task" | Two reference pages named | The list of reviewed tools is named too, with the limit that a review is never permission |

The earlier wording of rule 1, "Every report, check-in and pack opens with one line", stays in force with that one exception. `docs/proposals/2026-12-26-growth-loop-pieces.md` says that rule 1 stays as it is; from this change on, this page governs that point.

## What it does not change

No approval rule changes. The operating contract's rule stands: imported skills, plugins, MCP servers and browser instructions are treated as code, and their provenance and requested authority are reviewed before they are enabled. Installing, buying or running anything keeps the approval it needed before.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. This serves it indirectly: a session that reads only the older text no longer misses the newer rule.

## Rollback

Restore the two earlier wordings in one pull request, and note the date and the reason on this page. This page stays as the record.
