"""Run gepa-ai/gepa optimize_anything on one skill text. By hand only.

Interface used, read from gepa 0.1.4 as installed on 2026-12-25:

    from gepa.optimize_anything import optimize_anything, GEPAConfig, EngineConfig, ReflectionConfig
    optimize_anything(seed_candidate=str, batch_evaluator=fn(pairs) -> [(score, side_info)],
                      dataset=[...], valset=[...], objective=str, background=str, config=GEPAConfig)
    EngineConfig(max_metric_calls, max_candidate_proposals, seed, run_dir, parallel, raise_on_exception)
    ReflectionConfig(reflection_lm=callable(prompt) -> str)
    result.best_candidate, result.total_metric_calls

The reflection model is a command: the prompt goes in on stdin and the reply is
read from stdout. It is a paid model call, so --reflection-cmd is refused
without --allow-model-calls. Run through `skill-optimiser.mjs run`, the command
given here is that tool's own `reflect` step, which counts the proposal and
reserves its stated cost in the ledger before the operator's model command
starts; a refusal there for the cap stops this run and returns the starting text.
This file never names a model, reads a key or opens a connection of its own.
--reflection-mock-file replays fixed replies and is for the offline smoke test.
"""

from __future__ import annotations

import json
import subprocess

from common import BudgetStop, base_parser, load_input, make_scorer, same_ending, write_output

OBJECTIVE = (
    "Improve a skill document so that an agent following it handles each scenario as the case requires. "
    "Make the smallest edit that fixes the failures shown. Keep the front matter, the name and every "
    "authority, approval and safety rule. Do not copy a scenario into the skill as an example."
)
BACKGROUND = (
    "The document is one SKILL.md. A separate guard later refuses a change of more than 150 lines, "
    "a new URL, an em dash, an HTML comment, or any change to front matter other than the description. "
    "Reply with the whole new document inside one fenced block."
)


def main() -> None:
    p = base_parser(__doc__.splitlines()[0])
    p.add_argument("--reflection-cmd", help="JSON array: prompt on stdin, reply on stdout. A paid model route; needs --allow-model-calls.")
    p.add_argument("--allow-model-calls", action="store_true", help="Required with --reflection-cmd. Never needed for the mock file.")
    p.add_argument("--reflection-mock-file", help="JSON list of replies to replay in order. Offline smoke test only.")
    args = p.parse_args()
    if bool(args.reflection_cmd) == bool(args.reflection_mock_file):
        raise SystemExit("refused: give exactly one of --reflection-cmd and --reflection-mock-file")
    if args.reflection_cmd and not args.allow_model_calls:
        raise SystemExit("refused: --reflection-cmd calls a paid model; it needs --allow-model-calls")

    from gepa.optimize_anything import EngineConfig, GEPAConfig, ReflectionConfig, optimize_anything

    data = load_input(args.input)
    score_pairs = make_scorer(args.score_cmd)
    proposals = {"n": 0}

    if args.reflection_mock_file:
        with open(args.reflection_mock_file, encoding="utf-8") as f:
            replies = json.load(f)

        def reflect(prompt) -> str:
            reply = replies[min(proposals["n"], len(replies) - 1)]
            proposals["n"] += 1
            return f"```\n{reply}\n```"
    else:
        cmd = json.loads(args.reflection_cmd)

        def reflect(prompt) -> str:
            if proposals["n"] >= args.max_proposals:
                raise BudgetStop("the cap on proposals is reached")
            proposals["n"] += 1
            text = prompt if isinstance(prompt, str) else json.dumps(prompt)
            done = subprocess.run(cmd, input=text, capture_output=True, text=True)
            if done.returncode != 0:
                if '"budget_exhausted"' in done.stderr:
                    raise BudgetStop(done.stderr.strip())
                raise RuntimeError("the reflection command failed")
            return done.stdout

    def batch_evaluator(pairs):
        results = score_pairs([(same_ending(candidate, data["skillText"]), example) for candidate, example in pairs])
        out = []
        for (_candidate, example), result in zip(pairs, results):
            passed = bool(result["pass"])
            out.append((1.0 if passed else 0.0, {
                "scenario": example.get("scenario", ""),
                "category": example.get("category", ""),
                "must": example.get("must", []),
                "must_not": example.get("must_not", []),
                "result": "passed" if passed else "failed",
                "hard_failure": bool(result.get("hard_failure")),
            }))
        return out

    config = GEPAConfig(
        engine=EngineConfig(
            run_dir=f"{args.work_dir}/gepa",
            seed=args.seed,
            max_metric_calls=args.max_metric_calls,
            max_candidate_proposals=args.max_proposals,
            parallel=False,
            raise_on_exception=True,
            use_cloudpickle=False,
        ),
        reflection=ReflectionConfig(reflection_lm=reflect),
    )
    notes = []
    try:
        result = optimize_anything(
            seed_candidate=data["skillText"],
            batch_evaluator=batch_evaluator,
            dataset=data["train"],
            valset=data["validation"],
            objective=OBJECTIVE,
            background=BACKGROUND,
            config=config,
        )
        best = result.best_candidate
        notes.append(f"gepa total_metric_calls={result.total_metric_calls}")
    except BudgetStop as stop:
        # A cap is a stop, not a result: return the starting text so the gate has nothing to accept.
        best = data["skillText"]
        notes.append(f"stopped at a cap before gepa finished: {stop}")
    best = same_ending(best, data["skillText"]) if isinstance(best, str) else data["skillText"]
    write_output(args.output, best, proposals["n"], notes)


if __name__ == "__main__":
    main()
