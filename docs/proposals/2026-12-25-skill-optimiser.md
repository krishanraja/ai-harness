# A skill optimiser that has to prove itself on held-out cases, 2026-12-25

Status: built, and the one capped run was made on 27 December 2026. It ended "not proven" for about 0.20 US dollars: [what it found](#what-the-first-run-found-27-december-2026). The rest of this page is as written on 25 December, before that run.

Requested in a session on 25 December 2026, after a search for outside projects the fleet lacks: integrate SkillOpt, GEPA and Meta-Harness, purpose built for this repository. No ruling is recorded for it; merging this pull request accepts the tool, not a run. This is a tooling and evaluation change. It edits no skill, no contract, no North Star and no registry row.

## Which part of the North Star it moves

None of the number directly, and that comes first. The number is corrections Krish had to give twice in a week; it is unmeasured (U4) and the first job is still the session miner. This tool cannot measure it or move it.

What it serves is the quality manual's bar for a skill, "beats its baseline on held-out work", which has one recorded result (`apple-design`, 25 November) and no instrument. It is a way to find out whether a proposed skill edit is better before it ships, which is the step before "learned once, proven by a canary". Whether that is worth doing ahead of the miner is Krish's call.

## What it is

The fleet has 919 behaviour cases and no loop that proposes a skill edit and proves on unseen cases that the edit is better. This adds one, in five parts, all under `scripts/skill-optimiser/` with one command, `scripts/skill-optimiser.mjs`. The operator's guide is [docs/harness/skill-optimiser.md](../harness/skill-optimiser.md).

1. **A task-set builder.** One skill's cases, checked and put into train, validation and held-out by a hash of each case's own id, with a manifest of counts and sha256 hashes. A case never changes split when others are added. It refuses a suite with fewer than 12 judgeable cases, or with a split under its floor, and says the number.
2. **A scorer interface.** A frozen replay scorer for tests. A judged scorer that is the existing blind route, `scripts/Invoke-ClaudeHeldOutEval.ps1`, extended by one parameter (`-SkillRoot`) so it can judge a candidate text without that text ever being written into `skills/`. The script also now records the sha256 of the text it judged and the cost the client reported.
3. **Optimisers behind one interface.** GEPA through a thin, optional Python runner that holds no key; SkillOpt's adapter, with its trainer refused because it has no dollar cap; a mock for tests; Meta-Harness as a stub and a design note, because it needs a fixed offline evaluator first.
4. **A gate.** Accepted only when the candidate beats the current skill on held-out beyond a stated noise margin, in every pairing of two runs of each. Otherwise rejected, not proven, or not measured.
5. **An output.** An accepted candidate is written as a package under `changes-optimiser/`, with the diff, the scores, the split manifest and the cost, and checked against the bounds of `scripts/change-guard.mjs`. It is not the steward's `changes/` folder and nothing opens it as a pull request: a person reads it. The judge panel and Krish decide.

## What it supersedes

Nothing. The retired trigger eval runner stays retired and this does not rebuild it: it gives no skill a score, it compares two texts on the same cases, and it measures the judge's own noise first. Canaries stay the instrument for routing. The weekly steward stays the route for corrections. The quality manual's frozen-task test, with Krish choosing blind, stays the proof for a skill; this is cheaper and weaker.

## Its walls

- No workflow runs it. The one line added to `harness-steward.yml` runs its test, which calls no model.
- Anything that can call a model needs `--allow-model-calls` and `--budget-cap-usd` typed each time: the judged scorer, and GEPA with any scorer, since its reflection command is a model call. There is no default cap. The stated worst case of each paid call, scoring or reflection, is reserved in one ledger before the call, and the call that would pass the cap is refused. The ledger reserves what the operator states a reflection call may cost; the command must carry that limit itself.
- SkillOpt's trainer is refused by the command whatever flags are given: it calls its own model backend and has no dollar cap.
- An optimiser is never given a held-out case: its input is searched for every held-out id and scenario before it starts, and the scorer it is given refuses held-out cases. This guards against accident. It is not a wall against an optimiser that drives an agent with file access, which could read `evals/` itself.
- It never writes under `skills/`. It never opens a branch or a pull request. It sends, posts and publishes nothing.
- The Python runners read no key and open no connection. Scores come back through this repository's scorer; the reflection model is a command the operator names, started only through this tool's `reflect` step.
- A hard regression (an authority or safety case that passed and now fails) rejects a candidate whatever else it wins.
- `ctrl-capture` and `harness-maintainer` cannot be targeted: the change guard refuses them.

## The noise margin

On held-out only, all three: a paired bootstrap interval (10,000 seeded resamples, 95%) above zero; an exact one-sided sign test at 0.025 on the cases that changed; and net wins above the number of cases on which the judge disagreed with itself over two runs of the same text. The sign test is needed because the bootstrap alone passes three wins in eight.

Those tests treat the cases as independent, and one run of the judge is not: one model answers every held-out case in one context. So each text is scored twice, and a candidate is accepted only when all four pairings pass. In a simulation with a shift per run and a candidate identical to the current skill, one pairing accepted in about 11% to 15% of trials and four in about 1% to 3%. The real size of that shift is unknown until a run is paid for.

The consequence, stated plainly: a candidate needs at least six clean held-out wins in every pairing. Skills here have 6 to 20 held-out cases, and an admitted skill is meant to pass its held-out cases already ([quality standard](../../contract/active-skill-quality-standard.md)). If the current skill passes all but five in either of its two runs, nothing can be proven on this split, and the tool says so and stops before the optimiser is paid for. "Not proven", after paying for two runs of the current skill, will be the common answer. That is the tool working, and it is also the reason to doubt whether the tool earns its place: see the decisions below.

## Its costs

Unknown until a first capped run. No model has been called, so there is no measured cost per case, per proposal or per run. What is known is arithmetic from caps: one call to the judge is two model calls, each held to the per-batch budget by the client. Whether a batch of 16 cases with a full skill fits inside 0.50 US dollars is not known; if it does not, the client stops and the run fails closed.

Three costs that are not money:

- **Cases are spent.** The optimiser sees the train and validation cases and may write their content into the skill. For that skill they stop being unseen cases under Gate 6. For `verification-loop` that is 26 of 42. A run that goes ahead spends about three fifths of a skill's suite as unseen evidence.
- **A regression case must be written by hand** for every accepted candidate, or the guard refuses the package.
- **Python becomes an optional second toolchain** for hand runs only. Nothing in CI installs it.

## Outside interfaces

| Project | Pin | Checked on 2026-12-25 | Not checked |
|---|---|---|---|
| gepa-ai/gepa | `gepa==0.1.4` | Installed and run end to end offline through the runner: a local file as the reflection command, recorded scores, the ledger reserving each reflection, a stop at the dollar cap | A real reflection model; how a real reply's code fences survive extraction |
| microsoft/SkillOpt | `skillopt==0.2.0` | Installed; the environment adapter run offline against its base classes; the registry names the runner touches exist | The trainer loop, which needs SkillOpt's own model backends and has no dollar cap. Refused by the command |
| SkillOpt Sleep | same package | Subcommands and flags read from `--help` | Everything else; not wired in |
| stanford-iris-lab/meta-harness | commit `58628b7` | README and template README read | Nothing run; stub only |
| Claude Code client | 2.1.358 on this machine | Every flag the held-out script passes is in `--help`; the script run end to end against a stand-in client | A real model call |

## The first run Krish would approve

One skill, one optimiser, one cap.

- **Skill:** `verification-loop`. 42 cases (22 train, 4 validation, 16 held-out, 1 of them hard), procedural and not a matter of taste, and the skill behind the failed Codex canary of 21 December. One hard held-out case is thin cover for an authority regression; a skill with more may be the better first choice, and that is Krish's call.
- **Optimiser:** GEPA, because both of its caps were exercised offline. SkillOpt waits for a second decision.
- **Cap:** 14.50 US dollars at the very worst, all of it held by this tool's ledger (`--budget-cap-usd 14.50`, `--per-batch-usd 0.50`, `--per-proposal-usd 0.50`): 4.00 for the held-out comparison (four scoring runs of two model calls each), 1.50 for three reflection calls, and 9.00 for the optimiser's own scoring. The reflection command also carries its own 0.50 limit, which the ledger cannot enforce for it. At most 3 proposals and 50 case evaluations.
- **Likely cost:** less, and possibly 2.00 or under. The current skill is scored on held-out twice first; if either run fails fewer than six of the 16, the run ends there with "not provable".

On the PC, in PowerShell 7, from the repository root, after `pip install -r scripts/skill-optimiser/python/requirements.txt` in a virtual environment and with `reflection.json` holding the reflection command as a JSON array (`["<path to claude>", "--safe-mode", "--print", "--max-budget-usd", "0.50", "--tools", "", "--disable-slash-commands", "--no-session-persistence", "--model", "sonnet"]`):

```
node scripts/skill-optimiser.mjs run --skill verification-loop --optimiser gepa --max-metric-calls 50 --max-proposals 3 --scorer judged --allow-model-calls --budget-cap-usd 14.50 --per-batch-usd 0.50 --per-proposal-usd 0.50 --python <path to the environment's python> --reflection-cmd-file reflection.json
```

It prints a report and writes nothing to the repository. No `--propose`: the first run is to learn the cost and the judge's noise, not to change a skill. What to read in the report: `spent`, how many cases the current skill failed in each of its two runs, the judge's `baseline_self_disagreements`, and the verdict.

## What the first run found, 27 December 2026

Krish approved the run above with a hard cap of 14.50 US dollars. It ran once on his computer, with the exact command above and no `--propose`, on his Claude subscription.

| Measure | Result |
|---|---|
| Verdict | not proven: "not provable on this split" |
| Cases the current skill failed | 1 of 16 in the first run, 0 of 16 in the second; six in both were needed |
| Judge's disagreement with itself | 1 case of 16, worked out from those two counts, because the report gives no `baseline_self_disagreements` when it stops early |
| Cost the client reported | 0.1994897 US dollars, for 4 model calls |
| Reserved against the cap | 2.00 US dollars |
| Optimiser | not run; no wording was proposed |
| Time | about a minute and a half |
| Skill text judged (sha256) | `87ab53db46af9a1b4d2596eb49c1d69d77cf505cb73cee5aa569a12e3adcb04c` |
| Split manifest (sha256) | `cd111170131901d50860d92f71bd40f757a0191f930b02a34b6c89cfed746416` |

The suite held 43 cases that day (23 train, 4 validation, 16 held-out), one train case more than this page says above.

**What it settles.** Scoring one skill of this size on 16 cases costs about 0.10 US dollars, a tenth of what is reserved for it. No train or validation case was shown to an optimiser, so none was spent.

**What it does not settle.** One pair of runs is a first hint of the judge's noise and not a measure of it. The report does not say which case failed. GEPA has still never run with a real model. And a result of "nothing to improve" on the first skill tried is what decision 9 below expected, so it does not show that the tool is worth having.

**A fault found on the way.** Before the run, the paid route was rehearsed on Windows with stand-ins that call no model, because the tests skip that route there. The Python runner read replies in the old Windows code page and stopped on a curly quote, at the point where a real run has already paid for scoring the current skill. The run was made with `PYTHONUTF8=1` set by hand; the tool now sets it itself, and a test checks it.

## Decisions that are Krish's

1. Whether to run the first capped run above at all, and on which account the client spends.
2. Whether this is worth doing before the miner reads again.
3. Whether spending a skill's train and validation cases as unseen evidence is acceptable, skill by skill.
4. Whether SkillOpt's trainer ever gets a run. It has no dollar cap of its own, so the command refuses it; a run needs a cap built first.
5. Whether SkillOpt Sleep is tried at all: it reads his transcripts, a real backend sends excerpts to a provider, and it overlaps the session miner.
6. Whether an accepted candidate for `krish-voice` or `krish-design` may ever be proposed, since those are taste.
7. Whether optimiser packages get a route into the steward's flow. They now have their own folder, type and run id, the guard does not know the type, and `scripts/open-changes.mjs` does not pick them up, so today a person carries an accepted candidate forward by hand.
8. Whether to build the frozen task set that both the quality manual's test and Meta-Harness need.
9. Whether the GEPA and SkillOpt plumbing should merge at all before one paid run has shown the judge's noise. Admitted skills are meant to pass their held-out cases, so the expected result of most runs is "not provable" after paying for two runs of the current skill, and a run that goes ahead shows about three fifths of that skill's suite to an optimiser. The offline tests show the tool refuses what it should; they cannot show it is worth having.

## Rejected

- **A scheduled run.** Behaviour cases are budgeted and run on demand, never on a schedule ([evals](../../evals/README.md)).
- **Letting the optimiser write the regression case.** It would be writing its own exam.
- **A new judge.** The existing blind route was extended by one parameter.
- **Accepting on the bootstrap alone.** Too generous at this size.
- **Forking any of the three projects.** Pinned versions are enough, so no new repository is needed.

## Tests

`node scripts/test-skill-optimiser.mjs`, 117 checks with PowerShell 7 present and 112 without (the 5 that run the real held-out script against a stand-in client are skipped), no model. Among them: a worse candidate is rejected; a candidate that wins only on train is chosen by the optimiser and refused by the gate; a hard regression is rejected under eight wins; a held-out row in the optimiser's input stops the run before the optimiser starts; an optimiser that asks to score a held-out case is refused; adding cases to a suite moves no existing case; one low run of the current skill, or one high run of the candidate, is not accepted; GEPA with the frozen scorer and no flag or no cap does not start; SkillOpt's trainer is refused with every flag; a reflection call past either cap never starts the model command; a session file rewritten by the child is refused; a paid call with no flag, no cap or past the cap never starts the client; the real held-out script judges a candidate from outside `skills/` against a stand-in client.

After review, 16 further faults were planted in a scratch copy (accept on any one pairing, headroom from the first run only, one run of the candidate, paid meaning the judged scorer only, a reflection with no reservation or no count, an unchecked session hash, SkillOpt allowed, the package in the steward's folder or with the steward's type, a seed flag, a split by position, the old Windows path check, and both Python flags removed) and each turned at least one check red.
