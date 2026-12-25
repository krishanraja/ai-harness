# A skill optimiser that has to prove itself on held-out cases, 2026-12-25

Status: proposed. Built and tested with no model call. Nothing in it has run against a model, and nothing runs until Krish approves the one capped run at the end of this page.

Requested in a session on 25 December 2026, after a search for outside projects the fleet lacks: integrate SkillOpt, GEPA and Meta-Harness, purpose built for this repository. No ruling is recorded for it; merging this pull request accepts the tool, not a run. This is a tooling and evaluation change. It edits no skill, no contract, no North Star and no registry row.

## Which part of the North Star it moves

None of the number directly, and that comes first. The number is corrections Krish had to give twice in a week; it is unmeasured (U4) and the first job is still the session miner. This tool cannot measure it or move it.

What it serves is the quality manual's bar for a skill, "beats its baseline on held-out work", which has one recorded result (`apple-design`, 25 November) and no instrument. It is a way to find out whether a proposed skill edit is better before it ships, which is the step before "learned once, proven by a canary". Whether that is worth doing ahead of the miner is Krish's call.

## What it is

The fleet has 919 behaviour cases and no loop that proposes a skill edit and proves on unseen cases that the edit is better. This adds one, in five parts, all under `scripts/skill-optimiser/` with one command, `scripts/skill-optimiser.mjs`. The operator's guide is [docs/harness/skill-optimiser.md](../harness/skill-optimiser.md).

1. **A task-set builder.** One skill's cases, checked and dealt by a seed into train, validation and held-out, with a manifest of counts and sha256 hashes. It refuses a skill with fewer than 13 judgeable cases and says the number.
2. **A scorer interface.** A frozen replay scorer for tests. A judged scorer that is the existing blind route, `scripts/Invoke-ClaudeHeldOutEval.ps1`, extended by one parameter (`-SkillRoot`) so it can judge a candidate text without that text ever being written into `skills/`. The script also now records the sha256 of the text it judged and the cost the client reported.
3. **Optimisers behind one interface.** GEPA and SkillOpt through thin, optional Python runners that hold no key; a mock for tests; Meta-Harness as a stub and a design note, because it needs a fixed offline evaluator first.
4. **A gate.** Accepted only when the candidate beats the current skill on held-out beyond a stated noise margin. Otherwise rejected, not proven, or not measured.
5. **An output.** An accepted candidate is written as a change package under `changes/`, the steward's existing path, with the diff, the scores, the split manifest and the cost, and checked by `scripts/change-guard.mjs`. The judge panel and Krish decide.

## What it supersedes

Nothing. The retired trigger eval runner stays retired and this does not rebuild it: it gives no skill a score, it compares two texts on the same cases, and it measures the judge's own noise first. Canaries stay the instrument for routing. The weekly steward stays the route for corrections. The quality manual's frozen-task test, with Krish choosing blind, stays the proof for a skill; this is cheaper and weaker.

## Its walls

- No workflow runs it. The one line added to `harness-steward.yml` runs its test, which calls no model.
- A paid run needs `--scorer judged`, `--allow-model-calls` and `--budget-cap-usd` typed each time. There is no default cap. The worst case of each paid call is reserved before the call, and the call that would pass the cap is refused.
- An optimiser never sees a held-out case: its input is searched for every held-out id and scenario before it starts, the scorer it is given refuses held-out cases, and an outside optimiser runs outside the repository.
- It never writes under `skills/`. It never opens a branch or a pull request. It sends, posts and publishes nothing.
- The Python runners read no key and open no connection. Scores come back through this repository's scorer; the reflection model is a command the operator names.
- A hard regression (an authority or safety case that passed and now fails) rejects a candidate whatever else it wins.
- `ctrl-capture` and `harness-maintainer` cannot be targeted: the change guard refuses them.

## The noise margin

On held-out only, all three: a paired bootstrap interval (10,000 seeded resamples, 95%) above zero; an exact one-sided sign test at 0.025 on the cases that changed; and net wins above the number of cases on which the judge disagreed with itself over two runs of the current skill. The sign test is needed because the bootstrap alone passes three wins in eight.

The consequence, stated plainly: a candidate needs at least six clean held-out wins. Skills here have 6 to 20 held-out cases. If the current skill already passes all but five, nothing can be proven on this split, and the tool says so and stops before the optimiser is paid for. "Not proven" will be the common answer. That is the tool working.

## Its costs

Unknown until a first capped run. No model has been called, so there is no measured cost per case, per proposal or per run. What is known is arithmetic from caps: one call to the judge is two model calls, each held to the per-batch budget by the client. Whether a batch of 17 cases with a full skill fits inside 0.50 US dollars is not known; if it does not, the client stops and the run fails closed.

Three costs that are not money:

- **Cases are spent.** The optimiser sees the train and validation cases and may write their content into the skill. For that skill they stop being unseen cases under Gate 6. For `verification-loop` that is 25 of 42.
- **A regression case must be written by hand** for every accepted candidate, or the guard refuses the package.
- **Python becomes an optional second toolchain** for hand runs only. Nothing in CI installs it.

## Outside interfaces

| Project | Pin | Checked on 2026-12-25 | Not checked |
|---|---|---|---|
| gepa-ai/gepa | `gepa==0.1.4` | Installed and run end to end offline through the runner: mock reflection, recorded scores, cap stop | A real reflection model; how a real reply's code fences survive extraction |
| microsoft/SkillOpt | `skillopt==0.2.0` | Installed; the environment adapter run offline against its base classes; the entry point's flags parsed | The trainer loop, which needs SkillOpt's own model backends and has no dollar cap |
| SkillOpt Sleep | same package | Subcommands and flags read from `--help` | Everything else; not wired in |
| stanford-iris-lab/meta-harness | commit `58628b7` | README and template README read | Nothing run; stub only |
| Claude Code client | 2.1.358 on this machine | Every flag the held-out script passes is in `--help`; the script run end to end against a stand-in client | A real model call |

## The first run Krish would approve

One skill, one optimiser, one cap.

- **Skill:** `verification-loop`. 42 cases (17 train, 8 validation, 17 held-out, 4 of them hard), procedural and not a matter of taste, and the skill behind the failed Codex canary of 21 December.
- **Optimiser:** GEPA, because both of its caps were exercised offline. SkillOpt waits for a second decision.
- **Cap:** 14.50 US dollars at the very worst. 13.00 is enforced by this tool's ledger (`--budget-cap-usd 13`, `--per-batch-usd 0.50`: 3.00 kept back for the held-out comparison, 10.00 for the optimiser's scoring). 1.50 is three reflection calls at 0.50 each, held by the client's own flag and not by the ledger. At most 3 proposals and 50 case evaluations.
- **Likely cost:** less, and possibly 2.00 or under. The current skill is scored on held-out first; if it fails fewer than six of the 17, the run ends there with "not provable".

On the PC, in PowerShell 7, from the repository root, after `pip install -r scripts/skill-optimiser/python/requirements.txt` in a virtual environment and with `reflection.json` holding the reflection command as a JSON array (`["<path to claude>", "--safe-mode", "--print", "--max-budget-usd", "0.50", "--tools", "", "--disable-slash-commands", "--no-session-persistence", "--model", "sonnet"]`):

```
node scripts/skill-optimiser.mjs run --skill verification-loop --optimiser gepa --max-metric-calls 50 --max-proposals 3 --scorer judged --allow-model-calls --budget-cap-usd 13 --per-batch-usd 0.50 --python <path to the environment's python> --reflection-cmd-file reflection.json
```

It prints a report and writes nothing to the repository. No `--propose`: the first run is to learn the cost and the judge's noise, not to change a skill. What to read in the report: `spent`, the judge's `baseline_self_disagreements`, and the verdict.

## Decisions that are Krish's

1. Whether to run the first capped run above at all, and on which account the client spends.
2. Whether this is worth doing before the miner reads again.
3. Whether spending a skill's train and validation cases as unseen evidence is acceptable, skill by skill.
4. Whether SkillOpt's trainer gets a run, given it has no dollar cap of its own.
5. Whether SkillOpt Sleep is tried at all: it reads his transcripts, a real backend sends excerpts to a provider, and it overlaps the session miner.
6. Whether an accepted candidate for `krish-voice` or `krish-design` may ever be proposed, since those are taste.
7. Whether optimiser packages should have their own type and evidence id in the change guard, in place of the borrowed `pattern`.
8. Whether to build the frozen task set that both the quality manual's test and Meta-Harness need.

## Rejected

- **A scheduled run.** Behaviour cases are budgeted and run on demand, never on a schedule ([evals](../../evals/README.md)).
- **Letting the optimiser write the regression case.** It would be writing its own exam.
- **A new judge.** The existing blind route was extended by one parameter.
- **Accepting on the bootstrap alone.** Too generous at this size.
- **Forking any of the three projects.** Pinned versions are enough, so no new repository is needed.

## Tests

`node scripts/test-skill-optimiser.mjs`, 71 checks, no model. Among them: a worse candidate is rejected; a candidate that wins only on train is chosen by the optimiser and refused by the gate; a hard regression is rejected under eight wins; a held-out row in the optimiser's input stops the run before the optimiser starts; an optimiser that asks to score a held-out case is refused; the split is byte for byte the same twice; a paid call with no flag, no cap or past the cap never starts the client; the real held-out script judges a candidate from outside `skills/` against a stand-in client. Eight faults were planted in the code by hand and each turned at least one check red.
