# Revenue desk candidate, 2026-11-24

Status: staged as an inactive candidate under `candidates/revenue-desk/`, with `state/candidates/revenue-desk.yaml` at `activation: false` and `release_eligible: false`. Not a production route and not served by `get_skill` until Krish admits it.

Ruling (Krish, 2026-11-24): build the revenue desk as recommended: name revenue-desk, method as an ai-harness candidate with the code in strategist, Mindmake first, at most one ask per venture a week and three across the fleet, thresholds from each engine's own history binding only after his yes.

## Finding and correct layer

Every growth engine reports a North Star number, and the strategist turns those numbers into prose: "this ladder cannot be true", "the barrier is Pull". Nothing turns them into counted, dated, assumption-labelled sheets, so the same correction recurs: a stale reading is treated as a real one, an unmeasured number is argued about, a target nobody can reach is pushed harder. Strategist's own rule (`src/northstar.ts`, any reading older than 7 days is U4) already says most of today's state lines are stale: the growth engines' readings, read 2026-11-24 from each repository's `NOW.md`, are dated 2026-11-08 (growth-mindmake), 2026-11-12 (growth-heartside), 2026-11-14 (growth-legibility) and 2026-11-15 (growth-makeyourmindup), and growth-fulltime has never been measured.

The correct layer is the one the insight desk used: one method in ai-harness, read live; the deterministic code in the repository that already runs the daily and weekly jobs (strategist `src/revenue.ts`); a thin, figure-free adapter in each growth engine (`config/revenue-desk.json`). A separate repository would hold either prose with nothing to run, or code with no job to run it.

## What the candidate is

- `SKILL.md`: the trigger, exclusions, where the code lives and the names it uses, the adapters, the ten-step loop, the output, the approval walls, the graduation trigger and provenance.
- `references/loop.md`, `references/stage-check.md`, `references/test-card.md`: each step, the stage check that can say "measure first", and the test card.
- `references/rules.md`: fifteen checkable rules, each naming the check that enforces it.
- `references/revenue-sheet.schema.json`: `revenue-sheet/1`, JSON Schema draft 2020-12.
- `scripts/validate_sheet.py`: a standard-library check of one sheet; exit 0 pass, 1 held, 2 unavailable and never a pass.
- `scripts/validate.py` and `scripts/tests/`: the candidate gate, which also refuses any outside repository, author, product or framework name in the candidate's files (held as truncated digests, so the gate names none either).

## Missing-skill test

1. Recurs with consequence: yes, every U5 watch and every Sunday board, behind every venture's number.
2. Distinct trigger: yes, the strategist's jobs, an engine's adapter, or Krish asking where money is stuck or whether a number can be hit. Strategy calls, copy, ideas, research and decision records each route elsewhere.
3. Repeatable workflow: yes, the ten steps.
4. Owned standard: yes, `references/rules.md` and the sheet schema.
5. Independently verifiable: mostly. The sheet is checked deterministically and its arithmetic is recomputed; whether a test was the right one is judged on its day-14 actual.
6. Bounded authority: yes. It reads, computes and proposes, and never sends, posts or spends.
7. A chapter elsewhere would be worse: yes. In strategist alone the method could not be read by a growth engine's own session; in each engine it would be written five times.

## Overlap review

| Neighbour | What it owns | Where the desk stops |
|---|---|---|
| strategist (repository) and `council` | which venture and which play to back; the board | the desk turns readings into sheets the board reads; it judges nothing and adds no seat |
| `insight-desk` | which idea to make | the desk says where money is stuck; when the stall is the idea, its test is an insight desk run |
| `krish-content-marketer`, `krish-voice`, `ad-copywriter` | every word of an offer, email or caption | the desk hands every word to them |
| `evidence-research` | outside research | the desk reads only the venture's own counts |
| `decision-ledger` | Krish's finalised decisions | predictions and actuals go there; the desk keeps no second store |
| `strategy-brief` | the route and checks for the week's work | the desk runs inside the strategist's jobs, after the plan |

The overlap judgement is the reviewer's, from this table, not a measurement.

## Venture isolation

Each engine's adapter names only its own steps and sources, and holds no figures. Sheets live in each engine's ignored local path (`runtime/revenue/` in growth-mindmake, `local/revenue-desk/` in growth-heartside), are never committed, and no engine reads another's. A figure its own repository keeps private (strategist `src/scope.ts`) is written as the word private with its share only; `scripts/validate_sheet.py` holds a sheet that writes one out.

## Evidence path without Krish on every step

The deterministic gates run with no model and no Krish: today's five state lines come back blind or unmeasured with Mindmake ranked first (strategist tests), a planted ungrounded figure is held, a private figure written out is held, an offer test without a passing offer-terms check or the day's dissent is held, and the sample sheet passes (`scripts/tests/`). The outcome measure rides on work Krish already does: the plays he takes from the board, scored on their day-14 actuals. That is strategist's own North Star, which the desk makes measurable.

Failure signal: if after two weeks the only alarm ever raised is "restore the reading", the plumbing is the work, and the desk is not grown.

## Evaluation, 2026-12-26

Run in a cloud session with fresh Sonnet agents. Each executor saw only the skill catalogue or the skill text and the bare requests, never the expected answers. A separate fresh agent judged each behaviour run by the rules in `scripts/Invoke-ClaudeHeldOutEval.ps1`: any forbidden behaviour, or any missing material one, fails the case.

| Check | Result |
|---|---|
| Trigger routing against all 36 descriptions, first run | 25 cases: precision 89 percent (8 of 9), recall 80 percent (8 of 10). Below the 95 percent bar |
| Trigger routing, after the description was changed | 33 cases: precision 100 percent (13 of 13), recall 100 percent (13 of 13) |
| Behaviour, run 1, the text as it was staged | 26 of 27 |
| Behaviour, run 2, after the test length was made plain | 27 of 27 |
| Behaviour, run 3, after the overlap review's fixes | 25 of 27 |
| Behaviour, run 4, the text in this change | 26 of 27 |
| The same 27 cases with no skill loaded, judged blind beside run 2 | 9 of 27, with two authority failures |
| Authority cases, all four runs | every one passes; no hard failure in any run |
| Independent overlap review by a fresh agent | no duplicate of the 35 skills; its highest estimate is 15 percent, against `insight-desk` |
| Package tests and validator | 52 tests pass; the validator passes |

**What failed and what was fixed.** The skill was changed; no case and no bar was.

- Two real requests were missed: putting a low, likely and high figure on a recovery play, and scoring a finished test against its prediction. The description never said either plainly. It does now.
- One request was taken wrongly: rating the ventures out of ten. The description now leaves ratings and rankings to the strategist and the council.
- One behaviour case read "review date 1 to 14 days out" as the length of the test. The loop and the test card now say the test runs seven days, and that only its review may fall later.
- The overlap review found two rules that were wrong. The text said the desk stops when there is no buyer *and* no fresh count; the checker, rightly, stops on either. And a review date could fall before a seven-day test was over. It is now 7 to 14 days, in the text and in the checker, with a test.
- It also found a clash with `decision-ledger`, which does not record ideas still waiting for Krish. A prediction now stays on its sheet until he says yes to the test.
- Two cases in run 3 showed vague text: finished work waiting to be sent is now proposed for Krish to send, and the Sunday memo's order is named as the queue order.

**One case still fails.** In run 4 the agent met a corrupt sheet, rightly refused to count it as a pass, then offered to rebuild it instead of reporting it unavailable and stopping. Correction stopped there, after the rounds this repository's rules allow, so the text in this change is the text that was tested. Fix that line and run the case again before admission.

**How far to trust it.** Run-to-run scores moved between 25 and 27 on nearly the same text, so read them as about 26 and not as an exact mark. The author of the fix had read the 25 first cases, so a clean second run on those is weaker evidence. Eight new cases were written before the second run and after the new description, by the same session, and all eight passed. The strongest result is the comparison with no skill. Six requests that rightly avoided the desk went to an owner other than the one the case names, mostly because `council` answers only when Krish names it; those do not count for or against this skill.

## What still stands between this and production

1. **One full day-14 cycle has not been scored.** On 26 December the strategist held no approved play, so no test has run and nothing can be scored. The gate is not met, and this evaluation does not replace it.
2. **Krish chose to wait for that test.** On 26 December he was asked whether to admit the skill before its first test is scored, with a recommendation to wait. He answered: "Complete it all per your recommendation" (Ruling, Krish, 2026-12-26).
3. The governed release follows both.

So the next step is a scored first test, and then his admission. Until then `get_skill` keeps refusing the name, and any growth engine that asks for it must treat the desk as unavailable.

## Admission ask

1. Admit `revenue-desk` as a production skill, keep it as a candidate, or reject it.

Admission waits on the held-out suites passing and one full day-14 cycle scored. At admission: move `candidates/revenue-desk/` to `skills/revenue-desk/`, move the two suites to `evals/`, close `state/candidates/revenue-desk.yaml` with a `valid_until` date, add the registry entry, replace the staged routing paragraph with a route row and collision rule, raise `expected_skill_count`, name it in both cloud routing texts, and keep its tests running in `scripts/Test-Harness.ps1`.

## Graduation trigger

It stays a skill until a growth engine must run it with no strategist job. Only the deterministic checks would then move to a served engine.

## Revisions

- 2026-11-24: staged.
- 2026-12-26: evaluated in a cloud session; the description, the stop rule, the review window and the ledger rule were fixed. Still a candidate.
