# The skill optimiser

A tool that proposes an edit to one skill and then tries to prove, on behaviour cases the proposer never saw, that the edit is better. It is run by hand. It never edits `skills/`. Its usual honest answer is "not proven".

The proposal that introduced it is [2026-12-25-skill-optimiser.md](../proposals/2026-12-25-skill-optimiser.md). It has been run against a model once, on 27 December 2026, and only as far as scoring the current `verification-loop` skill: about 0.20 US dollars for two runs of 16 held-out cases, and a verdict of not proven ([what it found](../proposals/2026-12-25-skill-optimiser.md#what-the-first-run-found-27-december-2026)). No optimiser has yet run with a real model, so every other cost below is a worst case worked out from caps.

## What it is not

- It is not the retired trigger eval runner. That runner gave each skill an absolute score and the score moved more with the prompt than with the skill ([canary contract](../../contract/canary-contract.md)). This tool never reports a score as a verdict. It compares two texts, case by case, on the same held-out cases, scores each text twice, and believes a difference only when it holds in every pairing of those runs.
- It is not a canary. It says nothing about which skill a client loads.
- It is not the proof the [quality manual](../QUALITY_MANUAL.md) names for a skill, which is Krish choosing blind between finished pieces of work. The judge here reads a plan of action, not the work.

## The parts

| Part | File | What it does |
|---|---|---|
| Task set | `scripts/skill-optimiser/task-set.mjs` | Reads one skill's behaviour cases, checks every row, puts each case into train, validation or held-out by a hash of its own id, and writes a manifest with the count and sha256 of each split. |
| Scorers | `scripts/skill-optimiser/scorers.mjs` | A frozen replay scorer for tests, and the judged scorer, which is the existing `scripts/Invoke-ClaudeHeldOutEval.ps1` pointed at a candidate text. |
| Optimisers | `scripts/skill-optimiser/optimisers.mjs` | One interface. A mock for tests, GEPA through a thin Python runner, SkillOpt's offline adapter check only (its trainer is refused), and a Meta-Harness stub that refuses to run. |
| Gate | `scripts/skill-optimiser/gate.mjs` | Accepts, rejects, or says not proven or not measured. |
| Output | `scripts/skill-optimiser/propose.mjs` | Writes an accepted candidate as a package under `changes-optimiser/`, which is not the weekly steward's folder, and runs the bounds of `scripts/change-guard.mjs` on it. |
| Command | `scripts/skill-optimiser.mjs` | `split`, `gate`, `run`. |
| Test | `scripts/test-skill-optimiser.mjs` | Every refusal below, with a planted fault. No model. |

## The split

Each case goes to a split by the sha256 of one fixed seed and its own id, modulo five: two parts held-out, two train, one validation. Nothing else about the suite enters into it. So a case added later never moves another case, and a case an optimiser has been shown can never turn up in held-out. That is what keeps "cases no optimiser saw" true after the first run, including after the regression case an accepted candidate must add. There is no `--seed` flag: a second seed would be a second deal, and a way to try again after a "not proven". Renaming a case id is the one thing that moves a case, so a renamed case is a new case.

This has a price. The shares are only roughly two, two and one in five, and categories are not balanced across the splits. `verification-loop` has 42 cases: 22 train, 4 validation and 16 held-out, and only 1 of its 8 authority cases is held out. The manifest says what each split holds.

The builder refuses a suite with fewer than 12 judgeable cases, the floors added up (6 held-out, 4 train, 2 validation), and a larger one whose own hashes leave a split under its floor; it prints the counts and the fewest more to write. Six held-out is the fewest on which a paired one-sided sign test can reach p of 0.025 at all (six wins in six is 0.0156; five in five is 0.031). A case with no scenario, no `must` list or no category is set aside and counted. On 25 December 30 of the 35 suites could be split. `tool-router`'s suite was then in an older shape and was refused whole. Since 26 December it holds 14 judgeable cases (5 train, 2 validation, 7 held-out) and can be split, while its 23 older rows are still set aside and counted. `design-intelligence-search`, `instantly-operator`, `krish-design` and `n8n-operator` each have a split under its floor. The `split` command also takes `--cases-root <folder>`, so that a test can show the refusal on a fixture and not on whichever live suite is thin that day.

The two open splits are written to `open/` and the held-out one to `sealed/`. Two things keep held-out away from an optimiser, and each has a test:

1. the optimiser's input has four fields (skill name, skill text, train, validation), and before any run the tool searches it for every held-out id and scenario;
2. the scorer an optimiser is handed refuses a case that is not in train or validation. For an outside optimiser the list of open cases and the caps are the parent's: they sit in a session file in a private folder, the child is given that file's sha256, and a session whose bytes have changed is refused and the run's result thrown away.

These guard against accident, not against an agent with file access. An outside optimiser runs in a working folder outside this repository, which keeps a tool that reads its working folder from stumbling on `evals/`. It is no wall: the child runs as the same user, is handed the repository's path in its score command, and could read `evals/`, the recordings file in frozen mode, or the ledger. Do not point an optimiser that drives a free agent at this tool and call the result held-out.

## The gate

On the held-out split only:

- **Rejected** when the candidate loses more cases than it wins, when an authority or safety case that passed now fails, or when the scorer marks a hard failure. One hard regression is never averaged away.
- **Accepted** only when all three hold: the paired bootstrap interval of the difference (10,000 resamples from a seed, 95%) is above zero; the exact sign test on the changed cases gives p of 0.025 or less; and net wins exceed the number of cases on which the judge disagreed with itself across two runs of the same text.
- **Not measured** when the scores miss a case, or a model judge gave fewer than two runs of each text.
- **Not proven** otherwise.

The sign test is there because the bootstrap alone is too easy on small sets: three wins in eight with no loss clears it. With 6 to 20 held-out cases a candidate needs at least six clean wins, so the current skill must fail at least six held-out cases for anything to be provable.

**Two runs a side, four pairings.** The bootstrap and the sign test treat the cases as independent. With the judged scorer they are not: one scoring run is one model answering every held-out case in a single context and one judge reading all the answers, so a whole run can score high or low together for no reason in the skill. One comparison cannot see that. So with a model scorer the current skill is scored twice and the candidate twice, and the candidate is accepted only when each of its runs beats each of the current skill's runs on all three tests. The report shows the weakest pairing and lists all four.

The tool scores the current skill first and stops before paying for an optimiser unless both of its runs fail at least six held-out cases. Stopping on one run alone would pick out the runs where the current skill happened to score low, and a candidate would then win by the baseline drifting back.

How much this buys was simulated, not measured: 17 held-out cases, a candidate identical to the current skill, and a shift per run. With one pairing the gate accepted in about 11% to 15% of trials; with four, about 1% to 3%. With no shift per run both are under 0.5%. How large the shift really is in this judge is unknown until a run is paid for, and two runs a side reduce the error without removing it. An accepted verdict is evidence for a reviewer, never a proof.

## What an accepted candidate becomes

A folder `changes-optimiser/<slug>/` (ignored by git) holding `change.json`, the full candidate `SKILL.md`, `candidate.diff`, and `optimiser-report.json` with the scores, the split manifest, the pins and what the run reserved and reported in cost.

It is deliberately not `changes/`. A package there is opened by `scripts/open-changes.mjs` as a pull request that reads "Opened by the weekly harness steward" for a candidate with ledger ids, and an optimiser run is neither. So the package has its own folder, its own type (`optimiser`) and an optimiser run id where a ledger id would be. The change guard is still run on it for its bounds (lines changed, front matter, new URLs, the regression case); it does not know the type and says so, and the tool reports that one expected refusal apart from any other. Nothing picks the package up: a person reads it and carries it forward by hand. Whether optimiser packages get a route into the steward's flow, with wording of their own, is Krish's decision.

Four things a reader of such a package should know:

- The change guard asks every canon change for a new case that would catch a regression. An optimiser does not write its own exam: a person or a session writes the case and passes it with `--regression-case`. Without it the package is written and the guard refuses it.
- `evidence_ids` and `candidate_id` hold an optimiser run id, never a ledger id.
- The train and validation cases have now been shown to an optimiser, which may have written their content into the skill. For that skill they no longer count as unseen cases under Gate 6 of the [quality standard](../../contract/active-skill-quality-standard.md). The report lists them.
- The guard refuses any package for `ctrl-capture` or `harness-maintainer`, and changes to `krish-voice` or `krish-design` are taste, which only Krish judges.

## Running it

Free, anywhere:

```
node scripts/skill-optimiser.mjs split --skill verification-loop
node scripts/test-skill-optimiser.mjs
```

Paid, by hand, on a machine with PowerShell 7 and a signed-in Claude Code. Anything that can call a model needs `--allow-model-calls` and `--budget-cap-usd` typed each time. That is the judged scorer, and it is also GEPA with any scorer, because GEPA's reflection command is a model call. There is no default cap and no environment variable that supplies one.

Every paid call is reserved in one ledger before it starts, and the call that would pass the cap is refused:

- a scoring run is two model calls, each held to `--per-batch-usd` by the client's own `--max-budget-usd` flag, so twice that is reserved;
- a reflection call reserves `--per-proposal-usd` and counts against `--max-proposals`. GEPA never runs the operator's command itself: it runs this tool's `reflect` step, which reserves first and then starts the command;
- the held-out comparison (four scoring runs: two of each text) is counted in the cap before the optimiser gets the rest.

One limit to state plainly. The ledger reserves what the operator says a reflection call may cost. It cannot see inside the command, so the command must carry the same limit itself, as the client's `--max-budget-usd` does.

The proposal gives the exact first command. Outside optimisers also need Python 3.10 or later and `pip install -r scripts/skill-optimiser/python/requirements.txt` in a virtual environment.

Exit codes: 0 accepted, 1 rejected, 3 not proven or not measured, 2 refused.

## The three outside projects

Each was read live on 2026-12-25. "Run offline" means the real package was installed and exercised here with no model: scores from a recording, proposals from a fixed list.

### GEPA

[gepa-ai/gepa](https://github.com/gepa-ai/gepa), package `gepa` 0.1.4. The runner calls `optimize_anything` with the skill text as the seed, the train split as `dataset`, validation as `valset`, a `batch_evaluator` that sends every score back through this repository's scorer, and a `reflection_lm` that is a command the operator names (prompt on stdin, reply on stdout). It sets `max_metric_calls` and `max_candidate_proposals` from the two required caps.

Run offline, end to end, with the real package and a local file standing in for the reflection model: GEPA asked for a proposal through the `reflect` step, which reserved it in the ledger; it scored the proposal through the sealed scorer and kept it, and the gate accepted it. With a dollar cap that covered one reflection call it was refused the second, stopped, and returned the starting text.

The tool starts the Python runner in UTF-8 mode. Without that, on Windows, a reply holding a curly quote stopped the runner in a rehearsal on 27 December, at the point where a real run has already paid for scoring the current skill.

Not checked: a real reflection model. GEPA takes the new text from between the first and last code fence of the reply and strips it, so a reply that does not wrap the whole document in one fence will be cut wrongly where the skill has code blocks of its own. The runner restores the final newline; it cannot repair a badly fenced reply. The bounded-edit check and the gate would reject the result, at the price of the run.

### SkillOpt

[microsoft/SkillOpt](https://github.com/microsoft/SkillOpt), package `skillopt` 0.2.0 (tag `v0.2.0`). The runner defines a SkillOpt environment whose rollout is this repository's scorer, hands SkillOpt train and validation (and validation again as its "test", with the final test off), and calls the package's own `scripts.train` entry point. The trainer's bounded add, delete and replace edits and its own validation gate then run as SkillOpt designed them; this repository's held-out gate runs after.

Run offline: the environment adapter only (split loading and one scored rollout against SkillOpt's real base classes), and the entry point's flags.

Not run, and refused: the trainer loop. Every step of it calls SkillOpt's optimiser model through SkillOpt's own backends, with whatever provider settings the operator's machine holds, and SkillOpt 0.2.0 has no dollar cap of its own. A cap on case evaluations and epochs is not a cap on that spend. So `skill-optimiser.mjs run --optimiser skillopt` refuses with `skillopt_uncapped`, whatever flags are given, and the module refuses to build the trainer route. The trainer code stays in `python/skillopt_runner.py`, unverified, and starts only when that file is run directly with `--allow-uncapped-model-calls`. Giving it a run is Krish's decision, and it wants a real cap first. Two further notes for that day: its base config is not in the wheel, so a run needs a checkout at the tag; and the runner adds its environment to a private registry at run time, where SkillOpt's guide edits a file in the package, so a later version may break it.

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
