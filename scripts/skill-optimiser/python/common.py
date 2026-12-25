"""Shared by the two runners: the bridge back to the repository's own scorer.

A runner holds no key and calls no model. Every score comes from
`node scripts/skill-optimiser.mjs score-batch`, which refuses a case outside the
open splits and refuses the batch that would pass the cap. A refusal there ends
the run here: it is never caught and scored as zero.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys


class BudgetStop(BaseException):
    """The cap is reached. Not an Exception, so no library in between can swallow it and carry on."""


def same_ending(text: str, like: str) -> str:
    """Optimisers strip the text they return. Give it back the ending the original had."""
    if like.endswith("\n"):
        return text.rstrip("\n") + "\n"
    return text


def base_parser(description: str) -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description=description)
    p.add_argument("--input", required=True, help="JSON: skill, skillText, train, validation. Never held-out.")
    p.add_argument("--output", required=True)
    p.add_argument("--work-dir", required=True)
    p.add_argument("--max-metric-calls", type=int, required=True, help="Cap on case evaluations. No default.")
    p.add_argument("--max-proposals", type=int, required=True, help="Cap on candidate proposals. No default.")
    p.add_argument("--score-cmd", required=True, help="JSON array: the command that scores a batch.")
    p.add_argument("--seed", type=int, default=0)
    return p


def load_input(path: str) -> dict:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    extra = set(data) - {"skill", "skillText", "train", "validation"}
    if extra:
        raise SystemExit(f"refused: the optimiser input carries unexpected fields {sorted(extra)}")
    return data


def make_scorer(score_cmd_json: str):
    cmd = json.loads(score_cmd_json)

    def score_pairs(pairs: list[tuple[str, dict]]) -> list[dict]:
        request = {"pairs": [{"candidate": candidate, "example": example} for candidate, example in pairs]}
        done = subprocess.run(cmd, input=json.dumps(request), capture_output=True, text=True)
        if done.returncode != 0:
            message = done.stderr.strip() or "the scorer refused the batch"
            if '"budget_exhausted"' in message:
                raise BudgetStop(message)
            # Anything else (a sealed case, a missing recording, a failed judge) is a fault, not a cap.
            raise RuntimeError(message)
        return json.loads(done.stdout)["results"]

    return score_pairs


def write_output(path: str, candidate_text: str, proposals: int | None, notes: list[str]) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"candidate_text": candidate_text, "proposals": proposals, "notes": notes}, f)
    print(f"wrote {path}", file=sys.stderr)
