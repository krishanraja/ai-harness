"""Compile a validated public brief or standalone upstream specification."""

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

PIN = "a246c09152489aaa2f24324f9332f97f16692600"


def load_renderer(repo, root):
    # Enforce the reviewed import boundary before loading any upstream module.
    manifest = Path(__file__).with_name("renderer-files.json")
    for name, checksum in json.loads(manifest.read_text(encoding="utf-8")).items():
        target = (root / name).resolve()
        if not target.is_relative_to(root.resolve()):
            raise ValueError("Unsafe renderer path")
        data = subprocess.check_output(
            [
                "git",
                "--no-replace-objects",
                "-C",
                repo,
                "cat-file",
                "blob",
                PIN + ":" + name,
            ]
        )
        if hashlib.sha256(data).hexdigest() != checksum:
            raise ValueError("Unreviewed renderer file: " + name)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    if "renderer" in sys.modules:
        raise RuntimeError("Run each build in a fresh interpreter")
    sys.path.insert(0, str(root))


def label(b):
    return b["labels"][b["mode"]]


def amount(b, e):
    return f"{b['currency']} {e['amount']:,.2f}"


def copy_line(e):
    return (
        e["kind"].capitalize() + " · "
        if e["kind"] in ("estimate", "hypothesis")
        else ""
    ) + e["text"]


def apply_palette(b):
    if "palette" not in b:
        return
    from renderer import tokens

    path = Path(tokens.THEMES_PATH)
    data = json.loads(path.read_text())
    colors = b["palette"]
    data["themes"][b["theme"]].update(
        **colors, title=colors["primary"], big_number=colors["highlight"]
    )
    # Keep the verified theme intact. Select a separate data file for this run.
    overlay = path.parent.parent / "venture-colors.json"
    with overlay.open("x", encoding="utf-8") as f:
        json.dump(data, f)
    tokens.THEMES_PATH = str(overlay)


def proposal(b):
    rows = {e["id"]: e for e in b["evidence"]}
    slides = [dict(id="cover", role="cover", status="filled")]
    points, sources = [], []
    for n, s in enumerate(b["sections"], 1):
        columns = [
            dict(header=rows[k]["claim"], detail=[copy_line(rows[k])], emphasis=i == 0)
            for i, k in enumerate(s["refs"])
        ]
        if s["gaps"] or not columns:
            columns.append(
                dict(
                    header=b["labels"]["gap"],
                    detail=s["gaps"] or [b["labels"]["missing"]],
                )
            )
        if len(columns) > 4:
            raise ValueError("Split crowded sections before rendering")
        slides.append(
            dict(
                id=str(n),
                role="content",
                status="filled",
                lead_message={"text": s["title"]},
                claim_ids=s["refs"],
                unit_line=s["exhibit"],
                body=dict(kind="text", style="columns", columns=columns),
                so_what=s["implication"],
                footnotes=[label(b)],
            )
        )
    if b["options"]:
        for o in b["options"]:
            p = rows[o["price"]]
            points.append(
                dict(
                    id=p["id"],
                    label=o["label"],
                    slide_id="fees",
                    value=p["amount"],
                    source_id=p["id"],
                    excerpt=p["text"],
                    locator=p["locator"],
                    period=p["date"],
                    used_in="Fee comparison",
                    unit=b["currency"],
                )
            )
            sources.append(
                dict(
                    id=p["id"],
                    kind="user_provided",
                    name=b["labels"]["schedule"],
                    accessed=p["date"],
                )
            )
        slides.append(
            dict(
                id="fees",
                role="content",
                status="filled",
                lead_message={"text": b["decision"]},
                unit_line=b["labels"]["fees"] + ", " + b["currency"],
                footnotes=[label(b)],
                so_what=b["next"],
                body=dict(
                    kind="chart",
                    chart_type="bar",
                    categories=[o["label"] for o in b["options"]],
                    series=[
                        dict(
                            name=b["currency"],
                            points=[{"data_ref": p["id"]} for p in points],
                        )
                    ],
                    sort="none",
                    highlight=[b["recommended"]] if b.get("recommended") else [],
                    value_format="#,##0.00",
                ),
                layout=dict(
                    variant="takeaway_sidebar",
                    sidebar=dict(
                        kind="bullets",
                        header=b["labels"]["scope"],
                        bullets=[
                            "**" + o["label"] + "**  " + rows[o["scope"]]["text"]
                            for o in b["options"]
                        ],
                    ),
                ),
            )
        )
    else:
        slides[-1]["footnotes"].append(b["labels"]["noQuoteShort"] + " " + b["next"])
    return dict(
        meta=dict(
            title=b["title"],
            subtitle=label(b),
            company_name=b["brand"],
            audience=b["recipient"],
            theme=b["theme"],
        ),
        slides=slides,
        data_points=points,
        sources=sources,
    )


def render(spec, output, evidence=()):
    from openpyxl import load_workbook
    from openpyxl.styles import Alignment, Font
    from renderer import pptx_render, tokens, xlsx_render

    output.mkdir(parents=True, exist_ok=True)
    report = pptx_render.render(spec, str(output / "presentation.pptx"))
    if report["warnings"]:
        raise ValueError(report["warnings"])
    book = output / "sources.xlsx"
    if evidence:
        original = {e["id"]: e["source"] for e in evidence}
        for src in spec["sources"]:
            src["name"] = original[src["id"]]
    xlsx_render.render(spec, str(book), tokens.resolve(report["theme"])["primary"])
    wb = load_workbook(book)
    if evidence:
        claims = {e["id"]: e for e in evidence}
        for page, slide in enumerate(spec["slides"], 1):
            if not slide.get("claim_ids"):
                continue
            sheet = wb[f"p{page} (slide {slide['id']})"]
            for key in slide["claim_ids"]:
                item = claims[key]
                sheet.append(
                    [
                        item["claim"],
                        item.get("amount"),
                        None,
                        item["date"],
                        item["source"],
                        item["kind"],
                        None,
                        None,
                        None,
                        item["text"],
                        item["locator"],
                        None,
                        "Claim " + key,
                        item.get("operation"),
                        item["confidence"],
                    ]
                )
        ws = wb.create_sheet("Claim register")
        keys = "id claim text source locator date confidence kind amount operation inputs".split()
        ws.append(keys)
        for e in evidence:
            ws.append(
                [
                    ", ".join(e[k]) if k == "inputs" and k in e else e.get(k)
                    for k in keys
                ]
            )
        for col in ws.columns:
            ws.column_dimensions[col[0].column_letter].width = 32
            col[0].font = Font(bold=True)
            for cell in col:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
        ws.freeze_panes = "B2"
    for ws in wb:
        for row in ws:
            for c in row:
                if c.data_type == "f" and not (
                    ws.title == "Calculations"
                    and c.column == 3
                    and re.fullmatch(r"=[C0-9+*/^(). -]+", c.value)
                ):
                    c.data_type = "s"
                if c.hyperlink and not re.match(
                    r"^(https?://|#)", c.hyperlink.target or ""
                ):
                    c.hyperlink = None
    wb.save(book)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("repo", type=Path)
    parser.add_argument("--schema", action="store_true")
    parser.add_argument("spec", type=Path, nargs="?")
    parser.add_argument("output", type=Path, nargs="?")
    args = parser.parse_args()
    import jsonschema  # Fail closed if the upstream checker would skip schema validation

    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        load_renderer(args.repo, root)
        if args.schema:
            sys.stdout.buffer.write(
                (root / "docs/spec/storyline.schema.json").read_bytes()
            )
            return
        if not args.spec or not args.output:
            parser.error("provide spec and output paths or --schema")
        spec = json.loads(args.spec.read_text(encoding="utf-8"))
        schema = json.loads(
            (root / "docs/spec/storyline.schema.json").read_text(encoding="utf-8")
        )
        jsonschema.Draft202012Validator(schema).validate(spec)
        snapshot = root / "input.json"
        snapshot.write_text(json.dumps(spec), encoding="utf-8")
        subprocess.run(
            [sys.executable, root / "tools/spec/check.py", snapshot], check=True
        )
        args.output.mkdir(parents=True, exist_ok=False)
        render(spec, args.output)


if __name__ == "__main__":
    main()
