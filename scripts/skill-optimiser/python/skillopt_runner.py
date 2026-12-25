"""Run microsoft/SkillOpt's trainer on one skill text. By hand only, and not through this repository's command.

`skill-optimiser.mjs run` refuses SkillOpt: the trainer calls SkillOpt's own
model backend with whatever provider settings the operator's machine holds, and
it has no dollar cap. This file can therefore only be started directly, and the
trainer path refuses to start without --allow-uncapped-model-calls. Whether it
ever gets a run is Krish's decision. --adapter-check is offline and needs no flag.

Interface used, read from skillopt 0.2.0 as installed on 2026-12-25:

    skillopt.envs.base.EnvAdapter         build_train_env, build_eval_env, rollout, get_task_types
    skillopt.datasets.base.SplitDataLoader  split_dir with train/ val/ test/, one JSON array each
    scripts.train                          the package's own entry point: --config, --env, --skill_init,
                                           --split_mode, --split_dir, --out_root, --num_epochs,
                                           --batch_size, --eval_test, --use_gate, --seed
    <out_root>/best_skill.md               the text the trainer keeps

What was checked and what was not. The two base classes were subclassed here and
the adapter's split loading and rollout were run offline against the frozen
scorer. The trainer loop itself was NOT run: every step of it calls SkillOpt's
optimiser model through SkillOpt's own backends, which need the operator's own
provider settings, and it has no dollar cap of its own. Treat the first real run
as the test of this file.

SkillOpt keeps its adapters in a registry inside scripts/train.py, and its guide
adds one by editing that file. This runner adds the entry at run time instead,
which touches a private name (scripts.train._ENV_REGISTRY) and may break on a
later version; the pin is exact for that reason.

SkillOpt wants three splits. It is given train, validation, and validation again
as its "test", with the final test turned off. The held-out split never enters.
"""

from __future__ import annotations

import json
import os
import sys

from common import BudgetStop, base_parser, load_input, make_scorer, same_ending, write_output

ENV_NAME = "harness_behaviour"
_STATE: dict = {}


def write_split_dir(root: str, data: dict) -> str:
    def item(case: dict) -> dict:
        return {
            "id": str(case["id"]),
            "question": case.get("scenario", ""),
            "task_type": case.get("category", "behaviour"),
            "case": case,
        }

    for name, rows in (("train", data["train"]), ("val", data["validation"]), ("test", data["validation"])):
        os.makedirs(os.path.join(root, name), exist_ok=True)
        with open(os.path.join(root, name, "items.json"), "w", encoding="utf-8") as f:
            json.dump([item(c) for c in rows], f)
    return root


def build_adapter_class():
    from skillopt.datasets.base import SplitDataLoader
    from skillopt.envs.base import EnvAdapter

    class HarnessBehaviourAdapter(EnvAdapter):
        """Behaviour cases as a SkillOpt environment; scoring stays with the repository's scorer."""

        def __init__(self, split_dir: str = "", split_mode: str = "split_dir", workers: int = 1,
                     analyst_workers: int = 1, failure_only: bool = False, minibatch_size: int = 4,
                     edit_budget: int = 4, seed: int = 42, limit: int = 0) -> None:
            self.workers = workers
            self.analyst_workers = analyst_workers
            self.failure_only = failure_only
            self.minibatch_size = minibatch_size
            self.edit_budget = edit_budget
            self.dataloader = SplitDataLoader(split_dir=split_dir, split_mode="split_dir", seed=seed, limit=limit)

        def setup(self, cfg: dict) -> None:
            super().setup(cfg)
            self.dataloader.setup(cfg)

        def get_dataloader(self):
            return self.dataloader

        def build_env_from_batch(self, batch, **kwargs):
            return list(batch.payload or [])

        def build_train_env(self, batch_size: int, seed: int, **kwargs):
            return self.build_env_from_batch(self.dataloader.build_train_batch(batch_size=batch_size, seed=seed, **kwargs))

        def build_eval_env(self, env_num: int, split: str, seed: int, **kwargs):
            return self.build_env_from_batch(self.dataloader.build_eval_batch(env_num=env_num, split=split, seed=seed, **kwargs))

        def rollout(self, env_manager, skill_content: str, out_dir: str, **kwargs) -> list[dict]:
            items = list(env_manager)
            text = same_ending(skill_content, _STATE["original"])
            scored = _STATE["score_pairs"]([(text, it["case"]) for it in items])
            results = []
            for it, score in zip(items, scored):
                case = it["case"]
                passed = bool(score["pass"])
                task_dir = os.path.join(out_dir, "predictions", str(it["id"]))
                os.makedirs(task_dir, exist_ok=True)
                verdict = "passed" if passed else "failed"
                with open(os.path.join(task_dir, "conversation.json"), "w", encoding="utf-8") as f:
                    json.dump([
                        {"role": "system", "content": skill_content},
                        {"role": "user", "content": case.get("scenario", "")},
                        {"role": "assistant", "content": f"[scored by the harness judge: {verdict}]"},
                    ], f)
                results.append({
                    "id": str(it["id"]),
                    "hard": 1 if passed else 0,
                    "soft": 1.0 if passed else 0.0,
                    "task_description": case.get("scenario", ""),
                    "question": case.get("scenario", ""),
                    "reference_text": json.dumps({"must": case.get("must", []), "must_not": case.get("must_not", [])}),
                    "task_type": case.get("category", "behaviour"),
                    "fail_reason": "" if passed else "the judge found a required behaviour missing or a forbidden one present",
                    "n_turns": 1,
                })
            return results

        def get_task_types(self) -> list[str]:
            seen: list[str] = []
            for it in self.dataloader.train_items + self.dataloader.val_items:
                t = str(it.get("task_type") or "behaviour")
                if t not in seen:
                    seen.append(t)
            return seen or ["behaviour"]

    return HarnessBehaviourAdapter


def main() -> None:
    p = base_parser(__doc__.splitlines()[0])
    p.add_argument("--config", help="A SkillOpt YAML config from a checkout at tag v0.2.0, with the operator's own model settings.")
    p.add_argument("--num-epochs", type=int, default=1)
    p.add_argument("--batch-size", type=int, default=4)
    p.add_argument("--allow-uncapped-model-calls", action="store_true",
                   help="Required for the trainer. It calls SkillOpt's own model backend and nothing here caps its spend.")
    p.add_argument("--adapter-check", action="store_true", help="Offline: load the split and score one validation rollout, then stop. No trainer, no model.")
    args = p.parse_args()
    if not args.adapter_check:
        # Refusals first, before anything is imported or written.
        if not args.allow_uncapped_model_calls:
            raise SystemExit("refused: the SkillOpt trainer calls its own model backend and has no dollar cap; "
                             "it needs --allow-uncapped-model-calls, typed by the person who accepts that")
        if not args.config:
            raise SystemExit("refused: --config is required for a real run (SkillOpt's base config is not in the wheel)")
        if args.num_epochs > args.max_proposals:
            raise SystemExit("refused: --num-epochs may not exceed --max-proposals")

    data = load_input(args.input)
    _STATE["original"] = data["skillText"]
    _STATE["score_pairs"] = make_scorer(args.score_cmd)
    split_dir = write_split_dir(os.path.join(args.work_dir, "skillopt-split"), data)
    out_root = os.path.join(args.work_dir, "skillopt-out")
    skill_init = os.path.join(args.work_dir, "skill-init.md")
    with open(skill_init, "w", encoding="utf-8") as f:
        f.write(data["skillText"])
    adapter_class = build_adapter_class()

    if args.adapter_check:
        adapter = adapter_class(split_dir=split_dir)
        adapter.setup({"split_dir": split_dir, "split_mode": "split_dir", "out_root": out_root})
        env = adapter.build_eval_env(env_num=0, split="valid_seen", seed=args.seed)
        results = adapter.rollout(env, data["skillText"], os.path.join(out_root, "check"))
        write_output(args.output, data["skillText"], 0, [
            f"adapter check only: {len(results)} validation case(s) scored, {sum(r['hard'] for r in results)} passed; task types {adapter.get_task_types()}; the trainer was not run"])
        return


    import scripts.train as skillopt_train

    skillopt_train._register_builtins()
    skillopt_train._ENV_REGISTRY[ENV_NAME] = adapter_class
    sys.argv = ["skillopt-train", "--config", args.config, "--env", ENV_NAME, "--skill_init", skill_init,
                "--split_mode", "split_dir", "--split_dir", split_dir, "--out_root", out_root,
                "--num_epochs", str(args.num_epochs), "--batch_size", str(args.batch_size),
                "--eval_test", "false", "--use_gate", "true", "--seed", str(args.seed)]
    notes = [f"skillopt num_epochs={args.num_epochs} batch_size={args.batch_size}; SkillOpt has no dollar cap of its own"]
    stopped = False
    try:
        skillopt_train.main()
    except BudgetStop as stop:
        # A cap is a stop, not a result: return the starting text so the gate has nothing to accept.
        stopped = True
        notes.append(f"stopped at a cap before skillopt finished: {stop}")
    best_path = os.path.join(out_root, "best_skill.md")
    best = data["skillText"]
    if not stopped and os.path.exists(best_path):
        with open(best_path, encoding="utf-8") as f:
            best = same_ending(f.read(), data["skillText"])
    write_output(args.output, best, None, notes)


if __name__ == "__main__":
    main()
