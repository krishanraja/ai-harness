# Put ai-agent-eval on the fleet lists

Status: proposed on 30 December 2026 by a Claude session. No ruling by Krish admitting this repository by name was found, so merging this change is his to decide. Merging it lets the canon sync open a pull request in ai-agent-eval and lets the docs steward read it.

## Why

ai-agent-eval is private and has run since December 2026, but it has no row in `state/fleet.yaml`. So it gets no canon sync and no docs steward, and no session is told it exists. internal-auditor's scorecards for 2026-W50 to 2026-W53 each asked for the row (krishanraja/internal-auditor, `docs/scorecards/`).

The part of the [North Star](../NORTH_STAR.md) this serves is corrections Krish has to give twice. A session that does not know the tester exists can widen what an AI job may do with nothing checked, and he has to say so again.

## What it does, and what it does not

It tests whether an AI job did what the person needed, by running that job's real code on set cases and checking the result independently. Call it before an AI job is given more freedom, or after its prompt or model changes.

On 31 December 2026 its branch `claude/fleet-examiner` tests two jobs, CTRL Decide and the fact check of the daily makeyourmindup.ai edition in content-engine. Before that branch merges, main tests CTRL Decide only. The other jobs on its list have no contract, cases or run yet. It sends its results nowhere yet. A run that pays for new answers needs his yes.

Read at krishanraja/ai-agent-eval@e4fdc1a and on that branch: `AGENTS.md`, `README.md`, `NOW.md`, `config/job-families.json` and `docs/RUNBOOK.md`.

## What changes

| File | Change |
| --- | --- |
| `state/fleet.yaml` | A canon sync row and a capability row |
| `docs/steward/fleet.json` | A docs steward entry. The steward may write `NOW.md`, `README.md`, `docs/RUNBOOK.md` and `docs/history` only, because that repository checks the files of its written standard byte for byte. Its docs check is `node .github/scripts/check-quality-manual.mjs` |
| `contract/repository-administration.json` | Excluded from the repository administration publisher until Krish accepts it by name |
| `state/context-routes.json`, `evals/context-routing.json`, `scripts/test-context-routing.mjs` | Every working repository on the list needs a routing profile and its own test questions. This adds them and records the reviews of 30 and 31 December |
| `brain/rules.yaml` | The source of the changed routing profiles |
| `skills/krish-principles/references/capabilities.md` | Generated again from the list |

## Not in this change

- Nothing is written in ai-agent-eval itself. Its first canon sync pull request is reviewed there.
- It does not join the repository administration publisher.
- Control Center keeps its own reviewed copy of the routing profiles. It needs the usual replay and update before `resolve_context` can suggest this repository.

## Undo

Revert this change. If a canon sync pull request is already open in ai-agent-eval, close it. If it has merged, that repository keeps the block it has until someone removes it.
