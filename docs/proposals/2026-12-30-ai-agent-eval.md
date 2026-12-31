# Put ai-agent-eval on the fleet lists

Status: proposed on 30 December 2026 by a Claude session. The same day Krish asked for a plan to be carried out that named registering this repository among its first steps. It already existed, so this makes no new agent. No separate ruling line was written, so merging this change is his to decide. Merging it lets the canon sync open a pull request in ai-agent-eval and lets the docs steward read it.

## Why

ai-agent-eval is private and has run since December 2026, but it has no row in `state/fleet.yaml`. So it gets no canon sync and no docs steward, and no session is told it exists. internal-auditor's scorecards for 2026-W50 to 2026-W53 each asked for the row (krishanraja/internal-auditor, `docs/scorecards/`).

It stands closest to the check that goes before anyone sees the work. `software-qa` checks screens and code, and `ctrl-check` reviews one CTRL change; this one checks whether an AI job's answers did what the person needed.

The part of the [North Star](../NORTH_STAR.md) this serves is corrections Krish has to give twice. A session that does not know the tester exists can widen what an AI job may do with nothing checked, and he has to say so again.

## What it does, and what it does not

It tests whether an AI job did what the person needed, by running that job's real code on set cases and checking the result independently. Call it before an AI job is given more freedom, or after its prompt or model changes.

Its README names the jobs it can test today, and the registry row points there rather than keeping a copy. At e4fdc1a, main as read on 30 December 2026, it tests CTRL Decide only. The other jobs on its list have no contract, cases or run on main yet. It sends its results nowhere yet. A run that pays for new answers needs his yes.

Read at krishanraja/ai-agent-eval@e4fdc1a: `AGENTS.md`, `README.md`, `NOW.md`, `config/job-families.json` and `docs/RUNBOOK.md`.

## What changes

| File | Change |
| --- | --- |
| `state/fleet.yaml` | A canon sync row and a capability row |
| `docs/steward/fleet.json` | A docs steward entry. The steward may write `NOW.md`, `README.md`, `docs/RUNBOOK.md` and `docs/history` only, because that repository checks the files of its written standard byte for byte. Its docs check is `node .github/scripts/check-quality-manual.mjs` |
| `contract/repository-administration.json` | Excluded from the repository administration publisher until Krish accepts it by name |
| `contract/skill-routing-contract.md` | One clause beside `ctrl-check`: this repository tests an AI job's answers and never reviews a change, and neither one's pass stands in for the other's |
| `state/context-routes.json`, `evals/context-routing.json`, `scripts/test-context-routing.mjs` | Every working repository on the list needs a routing profile and its own test questions. This adds them and records the reviews of 30 and 31 December |
| `brain/rules.yaml` | The source of the changed routing profiles |
| `skills/krish-principles/references/capabilities.md` | Generated again from the list |

## Not in this change

- Nothing is written in ai-agent-eval itself. Its first canon sync pull request is reviewed there.
- It does not join the repository administration publisher.
- Control Center keeps its own reviewed copy of the routing profiles. It needs the usual replay and update before `resolve_context` can suggest this repository.

## Undo

Revert this change. If a canon sync pull request is already open in ai-agent-eval, close it. If it has merged, that repository keeps the block it has until someone removes it.
