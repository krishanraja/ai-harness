# The skill optimiser

A tool that proposes an edit to one skill and then tries to prove, on behaviour cases the proposer never saw, that the edit is better. It is run by hand. It never edits `skills/`. Its usual honest answer is "not proven".

The proposal that introduced it is [2026-12-25-skill-optimiser.md](../proposals/2026-12-25-skill-optimiser.md). Nothing here has been run against a model yet, so every cost below is a worst case worked out from caps, never a measurement.

## What it is not

- It is not the retired trigger eval runner. That runner gave each skill an absolute score and the score moved more with the prompt than with the skill ([canary contract](../../contract/canary-contract.md)). This tool never reports a score as a verdict. It compares two texts, case by case, on the same held-out cases, and scores the current skill twice to measure the judge's own noise before it believes any difference.
- It is not a canary. It says nothing about which skill a client loads.
- It is not the proof the [quality manual](../QUALITY_MANUAL.md) names for a skill, which is Krish choosing blind between finished pieces of work. The judge here reads a plan of action, not the work.

## The parts

| Part | File | What it does |
|---|---|---|
| Task set | `scripts/skill-optimiser/task-set.mjs` | Reads one skill's behaviour cases, checks every row, deals them by a seed into train, validation and held-out, and writes a manifest with the count and sha256 of each split. |
| Scorers | `scripts/skill-optimiser/scorers.mjs` | A frozen replay scorer for tests, and the judged scorer, which is the existing `scripts/Invoke-ClaudeHeldOutEval.ps1` pointed at a candidate text. |
| Optimisers | `scripts/skill-optimiser/optimisers.mjs` | One interface. A mock for tests, GEPA and SkillOpt through thin Python runners, and a Meta-Harness stub that refuses to run. |
| Gate | `scripts/skill-optimiser/gate.mjs` | Accepts, rejects, or says not proven or not measured. |
| Output | `scripts/skill-optimiser/propose.mjs` | Writes an accepted candidate as a change package under `changes/`, the folder the weekly steward already uses, and runs `scripts/change-guard.mjs` on it. |
| Command | `scripts/skill-optimiser.mjs` | `split`, `gate`, `run`. |
| Test | `scripts/test-skill-optimiser.mjs` | Every refusal below, with a planted fault. No model. |

## The split

Cases are sorted by category, then by a hash of the seed and the case id, then dealt in a fixed pattern: of every five, two held-out, two train, one validation. The same cases and seed always give the same bytes.

The builder refuses a skill with fewer than 13 judgeable cases and says how many more to write. Thirteen is computed, not chosen: it is the fewest that leaves six held-out, and six is the fewest cases on which a paired one-sided sign test can reach p of 0.025 at all (six wins in six is 0.0156; five in five is 0.031). A case with no scenario, no `must` list or no category is set aside and counted. `tool-router`'s suite is in a different shape, so all 23 of its cases are set aside and it is refused.

The two open splits are written to `open/` and the held-out one to `sealed/`. Three things keep held-out away from an optimiser, and each has a test:

1. the optimiser's input has four fields (skill name, skill text, train, validation), and before any run the tool searches it for every held-out id and scenario;
2. the scorer an optimiser is handed refuses a case that is not in train or validation;
3. an outside optimiser runs in a folder outside this repository, so an agent it drives cannot read `evals/` from disk.

## The gate

On the held-out split only:

- **Rejected** when the candidate loses more cases than it wins, when an authority or safety case that passed now fails, or when the scorer marks a hard failure. One hard regression is never averaged away.
- **Accepted** only when all three hold: the paired bootstrap interval of the difference (10,000 resamples from a seed, 95%) is above zero; the exact sign test on the changed cases gives p of 0.025 or less; and net wins exceed the number of cases on which the judge disagreed with itself across two runs of the current skill.
- **Not measured** when the scores miss a case, or a model judge was run with no repeat.
- **Not proven** otherwise.

The sign test is there because the bootstrap alone is too easy on small sets: three wins in eight with no loss clears it. With 6 to 20 held-out cases a candidate needs at least six clean wins, so the current skill must fail at least six held-out cases for anything to be provable. The tool scores the current skill first and stops before paying for an optimiser when it does not.

## What an accepted candidate becomes

A folder `changes/<slug>/` (ignored by git) holding `change.json`, the full candidate `SKILL.md`, `candidate.diff`, and `optimiser-report.json` with the scores, the split manifest, the pins and what the run reserved and reported in cost. That is the same package `scripts/open-changes.mjs` already turns into a draft pull request for the judge panel and Krish. This tool does not run that step.

Four things a reader of such a package should know:

- The change guard asks every canon change for a new case that would catch a regression. An optimiser does not write its own exam: a person or a session writes the case and passes it with `--regression-case`. Without it the package is written and the guard refuses it.
- `evidence_ids` holds an optimiser run id, not a ledger id, and the package borrows the `pattern` type. Whether optimiser runs should have their own type is open.
- The train and validation cases have now been shown to an optimiser, which may have written their content into the skill. For that skill they no longer count as unseen cases under Gate 6 of the [quality standard](../../contract/active-skill-quality-standard.md). The report lists them.
- The guard refuses any package for `ctrl-capture` or `harness-maintainer`, and changes to `krish-voice` or `krish-design` are taste, which only Krish judges.

## Running it

Free, anywhere:

```
node scripts/skill-optimiser.mjs split --skill verification-loop
node scripts/test-skill-optimiser.mjs
```

Paid, by hand, on a machine with PowerShell 7 and a signed-in Claude Code. A paid run needs `--scorer judged`, `--allow-model-calls` and `--budget-cap-usd` typed each time. There is no default cap and no environment variable that supplies one. Each call to the judge is two model calls, each held to `--per-batch-usd` by the client's own `--max-budget-usd` flag; the tool reserves that worst case before the call and refuses the call that would pass the cap. The held-out comparison (three calls) is kept back from the optimiser's share of the cap.

The proposal gives the exact first command. Outside optimisers also need Python 3.10 or later and `pip install -r scripts/skill-optimiser/python/requirements.txt` in a virtual environment.

Exit codes: 0 accepted, 1 rejected, 3 not proven or not measured, 2 refused.

## The three outside projects

Each was read live on 2026-12-25. "Run offline" means the real package was installed and exercised here with no model: scores from a recording, proposals from a fixed list.

### GEPA

[gepa-ai/gepa](https://github.com/gepa-ai/gepa), package `gepa` 0.1.4. The runner calls `optimize_anything` with the skill text as the seed, the train split as `dataset`, validation as `valset`, a `batch_evaluator` that sends every score back through this repository's scorer, and a `reflection_lm` that is a command the operator names (prompt on stdin, reply on stdout). It sets `max_metric_calls` and `max_candidate_proposals` from the two required caps.

Run offline, end to end: GEPA took a proposal, scored it through the sealed scorer, kept it, and the gate accepted it; with a small cap it stopped at the cap and returned the starting text.

Not checked: a real reflection model. GEPA takes the new text from between the first and last code fence of the reply and strips it, so a reply that does not wrap the whole document in one fence will be cut wrongly where the skill has code blocks of its own. The runner restores the final newline; it cannot repair a badly fenced reply. The bounded-edit check and the gate would reject the result, at the price of the run. The reflection command's spend is held by that command's own flags, not by this tool's ledger.

### SkillOpt

[microsoft/SkillOpt](https://github.com/microsoft/SkillOpt), package `skillopt` 0.2.0 (tag `v0.2.0`). The runner defines a SkillOpt environment whose rollout is this repository's scorer, hands SkillOpt train and validation (and validation again as its "test", with the final test off), and calls the package's own `scripts.train` entry point. The trainer's bounded add, delete and replace edits and its own validation gate then run as SkillOpt designed them; this repository's held-out gate runs after.

Run offline: the environment adapter only (split loading and one scored rollout against SkillOpt's real base classes), and the entry point's flags.

Not run: the trainer loop. Every step of it calls SkillOpt's optimiser model through SkillOpt's own backends, with the operator's provider settings. Three things follow. SkillOpt 0.2.0 has no dollar cap of its own: this tool caps case evaluations and epochs, and the optimiser model's spend is bounded only by those and by the provider's own limit. Its base config is not in the wheel, so a run needs a checkout at the tag for `--skillopt-config`. And the runner adds its environment to a private registry at run time, where SkillOpt's guide edits a file in the package; a later version may break it. For these reasons GEPA is the recommended first run.

**Sleep.** SkillOpt's second entry point, `skillopt-sleep`, reads Claude Code and Codex transcripts on the machine, mines recurring tasks, replays them and stages a skill or memory proposal. Nothing in this repository calls it. It is not wired in because each of these is Krish's decision: it reads his session transcripts; with any backend but `mock` it sends excerpts of them to a model provider, and its own documentation says outbound prompts are not guaranteed free of secrets; it overlaps the session miner, which already reads those transcripts through this repository's redaction; `skillopt-sleep schedule` installs a nightly cron entry; and `adopt` and `--auto-adopt` write to a live skill. If he wants it tried, the bounded first step its documentation supports is `skillopt-sleep harvest --source claude --backend mock --max-sessions 5 --output <a file outside any repository>`, which makes no provider call, then reading that file by eye. The subcommands and flags were read from the installed 0.2.0 `--help`; none was run against a transcript.

### Meta-Harness

[stanford-iris-lab/meta-harness](https://github.com/stanford-iris-lab/meta-harness), read at commit `58628b7`. There is no package: the one named `meta-harness` on the Python index is a different project and must not be installed for this.

Meta-Harness searches over harness code, the program around a fixed model that decides what to store, retrieve and show. Its loop is propose, validate, evaluate, log, update the frontier, and its template ships an offline mock proposer (`python3 meta_harness.py --work-dir runs/demo --iterations 2 --proposer mock`, from its `template/README.md`; not run here).

It is a stub here, `metaHarnessStub` in `optimisers.mjs`, which refuses to run by name. The design, for when it is wanted:

- **Subject.** Not a `SKILL.md`. The candidates would be this repository's own harness code: how an adapter orders what a session loads, or how the router's rules are rendered.
- **What is missing.** A fixed offline evaluator. Meta-Harness needs to score many candidate programs cheaply and repeatably. Here the judged scorer is a paid model reading a plan, and canaries need a real client and a minute each. Neither can sit inside a search loop.
- **What would unblock it.** A recorded task set: real past tasks with their inputs frozen and an outcome that code can check. That is the same asset the quality manual's frozen-task test needs, so it is worth building once for both.
- **Shape when built.** The same interface as the other two, with `evaluate_candidate()` in its template replaced by that evaluator and its final test data kept outside the working folder, as its README asks. The held-out rule and the gate do not change.

## New repositories

None is needed. All three are used as pinned outside dependencies or read as references. A private fork would only be worth having if SkillOpt's private registry breaks on a later version, and pinning avoids that for now.
