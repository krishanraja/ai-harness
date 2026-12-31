# The eval cases

**The automated trigger eval runner was retired on 2026-09-08 by Krish's ruling. Canaries
are the instrument now.** Why it went, with both controls and the four defects canaries found
that it missed, is in `contract/canary-contract.md`; the controls themselves are in `state/evals/`.

The case files are kept. They were not the problem.

## What is here

| | Files | Cases | How they are used |
|---|---|---|---|
| `*-trigger-cases.jsonl` | 33 | 774 | The corpus `scripts/canaries.mjs` selects canaries from, and the blind trigger suite of a held-out run. |
| `*-behavior-cases.jsonl` | 33 | 919 | What a skill should do once loaded, judged blind by `scripts/Invoke-ClaudeHeldOutEval.ps1` when a change or an admission needs it. Budgeted and run on demand, never on a schedule. |
| `skill-routing-cases.jsonl`, `global-chain-cases.jsonl` | 2 | | Routing and chain cases `scripts/Test-Harness.ps1` validates. |
| `recall-cases.jsonl` | 1 | 81 | Corrections grouped by theme. `scripts/test-recall.mjs` scores the search over past rulings on them; no skill is judged by them. |
| `recall-questions.jsonl` | 1 | 131 | Plain questions, each with the past ruling that answers it and other words an asker might offer. `scripts/test-recall.mjs` scores the same search on them; no skill is judged by them. |
| `candidates/` | 6 | | Suites for candidate skills under evaluation; they move up into `evals/` when the skill is admitted. |

Counted on 2026-11-29. The trigger cases are a careful written record of what should and should
not fire, including the exclusions that caught real defects: `Video engine!`, the dollar form, a
quoted mention, the same words on a later turn. Those exclusions are why `video-engine`'s narrowing
could be tested at all.

A case sitting in a directory is not coverage. A behaviour suite counts only for the run that
judged it, with its report saved beside the change (for example the apple-design admission in
`docs/proposals/2026-11-25-apple-design.md`).

## Using the behaviour cases to compare two versions of a skill

`node scripts/skill-optimiser.mjs split --skill <name>` puts one skill's behaviour cases into
train, validation and held-out splits by a hash of each case's own id and prints their hashes.
A case never changes split when others are added, so do not rename a case id: a renamed case is a new one. The held-out split is what
`scripts/skill-optimiser.mjs` gates a proposed skill edit on. It is run by hand, budgeted, and never
on a schedule; the guide is `docs/harness/skill-optimiser.md`. It is not the retired runner: it gives
no skill a score, and it compares two texts on the same cases, twice each, after measuring the judge's own noise.
A case shown to an optimiser no longer counts as unseen for that skill.
