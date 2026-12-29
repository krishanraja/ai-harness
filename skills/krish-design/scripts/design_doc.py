"""Render a confirmed design handoff locally, or check its structure."""
import argparse
import json
from pathlib import Path
import sys

SECTIONS = (
    "Project and scope", "Revision", "Approval evidence", "Approved render",
    "User action and design principle", "Brand and token sources",
    "Colour and typography", "Spacing and layout", "Components and states",
    "Interaction and motion", "Responsive behaviour", "Accessibility",
    "Avoid", "Verification plan", "Decision reference",
)
TITLE = "# Project design\n\nScope is limited to the cited approval. No release authority."


def validate(value):
    if not isinstance(value, str) or not value.strip() or value.strip().lower() in (
            "unknown", "tbd", "pending", "none", "n/a", "draft"):
        raise ValueError("Missing confirmed detail")
    if any(line.lstrip().startswith("# ") or line.lstrip().startswith("## ")
           for line in value.splitlines()):
        raise ValueError("Unexpected section")
    return value.strip()


def render(record):
    if not isinstance(record, dict) or set(record) != {*SECTIONS, "status"}:
        raise ValueError("Use the exact fields from --template")
    if record["status"] != "approved":
        raise ValueError("Explicit approval required")
    return TITLE + "".join(f"\n\n## {key}\n\n{validate(record[key])}" for key in SECTIONS) + "\n"


def check(text):
    chunks = text.split("\n## ")
    if chunks[0].strip() != TITLE or len(chunks) != len(SECTIONS) + 1:
        raise ValueError("Missing or extra sections")
    for key, chunk in zip(SECTIONS, chunks[1:]):
        label, _, body = chunk.partition("\n")
        if label != key:
            raise ValueError(f"Expected {key}")
        validate(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--template", action="store_true")
    mode.add_argument("--check", type=Path)
    mode.add_argument("--create", action="store_true")
    mode.add_argument("--candidate", action="store_true")
    args = parser.parse_args()
    if args.template:
        print(json.dumps(dict.fromkeys(("status", *SECTIONS), ""), indent=2))
    elif args.check:
        check(args.check.read_text(encoding="utf-8"))
        print("Structure valid. Confirm evidence and rendered behaviour separately.")
    else:
        text = render(json.load(sys.stdin))
        check(text)
        target = Path("DESIGN.candidate.md" if args.candidate else "DESIGN.md")
        with target.open("x", encoding="utf-8") as output:
            output.write(text)
        print(target)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
