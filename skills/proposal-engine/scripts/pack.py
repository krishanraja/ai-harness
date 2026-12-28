"""Build an isolated review pack from Strategist, with no network calls."""

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from docx import Document
from docx.shared import Mm, Pt, RGBColor

SKILLS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SKILLS / "strategy-decks/scripts"))
import deck


def document(b, path, short=False):
    from renderer import tokens

    ink = tokens.resolve(b["theme"])["primary"][1:]
    doc = Document()
    page = doc.sections[0]
    page.page_width, page.page_height = Mm(210), Mm(297)
    page.left_margin = page.right_margin = Mm(22)
    page.top_margin = page.bottom_margin = Mm(22)
    normal = doc.styles["Normal"]
    normal.font.name = "Liberation Sans"
    normal.font.size = Pt(11)
    normal.font.color.rgb = RGBColor.from_string("263743")
    normal.paragraph_format.space_after = Pt(7)
    for style, size in [("Title", 29), ("Heading 1", 17), ("Heading 2", 12)]:
        st = doc.styles[style]
        st.font.color.rgb = RGBColor.from_string(ink)
        st.font.name = "Liberation Serif"
        st.font.size = Pt(size)
    page.header.paragraphs[0].add_run(
        b["brand"].upper() + "     /     " + b["recipient"]
    ).bold = True
    page.footer.paragraphs[0].add_run(deck.label(b)).font.size = Pt(9)
    doc.add_heading(b["title"], 0)
    doc.add_paragraph(b["decision"]).runs[0].bold = True
    rows = {e["id"]: e for e in b["evidence"]}
    for s in b["sections"]:
        doc.add_heading(s["title"], level=2 if short else 1)
        if not short:
            for key in s["refs"]:
                e = rows[key]
                p = doc.add_paragraph()
                p.add_run(e["claim"] + ". ").bold = True
                p.add_run(deck.copy_line(e))
        doc.add_paragraph(s["implication"])
        if s["gaps"] or not s["refs"]:
            doc.add_paragraph(
                b["labels"]["outstanding"]
                + " • "
                + ", ".join(s["gaps"] or [b["labels"]["missing"]])
            )
    if not short and b["options"]:
        doc.add_page_break()
    doc.add_heading(b["labels"]["fees"], 1)
    terms = {rows[o["price"]]["text"] for o in b["options"]}
    for option in b["options"]:
        price = rows[option["price"]]
        suffix = (
            "   /   " + b["labels"]["recommendation"]
            if option["label"] == b.get("recommended")
            else ""
        )
        doc.add_heading(option["label"] + "   /   " + deck.amount(b, price) + suffix, 2)
        doc.add_paragraph(rows[option["scope"]]["text"])
        if len(terms) > 1:
            doc.add_paragraph(price["text"])
    if len(terms) == 1:
        doc.add_paragraph(next(iter(terms)))
    if not b["options"]:
        doc.add_paragraph(b["labels"]["noQuote"])
    doc.add_heading(b["labels"]["next"], 1)
    doc.add_paragraph(b["next"])
    doc.save(path)


def verify_strategist(root):
    """Verify the PR 103 source set before dispatching the commercial command."""
    manifest = Path(__file__).with_name("strategist-files.json")
    expected = json.loads(manifest.read_text(encoding="utf-8"))
    actual = {"tsconfig.json", "package.json", "package-lock.json"}
    for directory in ("src", "schemas"):
        if (root / directory).is_symlink():
            raise ValueError("Strategist directory must not be linked")
        for file in (root / directory).rglob("*"):
            if file.is_symlink():
                raise ValueError("Linked Strategist file")
            if file.is_file():
                actual.add(file.relative_to(root).as_posix())
    if actual != set(expected):
        raise ValueError("Unexpected Strategist source set")
    for name, digest in expected.items():
        path = root / name
        if path.is_symlink() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError("Unreviewed Strategist file: " + name)


def build(brief, strategist, repo, out, office, labels, email=None):
    if out.exists():
        raise FileExistsError("Choose a fresh private output directory")
    verify_strategist(strategist)
    command = [
        "node",
        "--import",
        "tsx",
        "src/cli.ts",
        "commercial",
        str(brief.resolve()),
    ]
    result = json.loads(subprocess.check_output(command, cwd=strategist, text=True))
    b = result["outward"]
    supplied = json.loads(labels.read_text(encoding="utf-8"))
    keys = set(
        "example draft review missing gap outstanding fees recommendation noQuote noQuoteShort next schedule scope".split()
    )
    if (
        not isinstance(supplied, dict)
        or set(supplied) != keys
        or not all(
            isinstance(v, str) and v.strip() and len(v) <= 140 and "\n" not in v
            for v in supplied.values()
        )
    ):
        raise ValueError("Expected complete writer-supplied label set")
    if b["mode"] not in supplied[b["mode"]].lower():
        raise ValueError("Writer must identify the review mode")
    b["labels"] = supplied
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as tmp:
        root = Path(tmp).resolve()
        deck.load_renderer(repo, root)
        pack = root / "pack"
        private, review = pack / "private", pack / "review"
        private.mkdir(parents=True)
        review.mkdir()
        deck.apply_palette(b)
        deck.render(deck.proposal(b), review, b["evidence"])
        (review / "sources.xlsx").rename(private / "sources.xlsx")
        for name in ("proposal", "one-page"):
            document(b, review / (name + ".docx"), name == "one-page")
        (private / "deal.json").write_text(
            json.dumps(result["private"], indent=2), encoding="utf-8"
        )
        if email is not None:
            # Correspondence is the writer's work. Transport the approved draft verbatim.
            draft = email.read_bytes()
            if not draft.decode("utf-8").strip():
                raise ValueError("Empty email draft")
            (private / "email.txt").write_bytes(draft)
        if office:
            files = list(review.iterdir())
            subprocess.run(
                [
                    office,
                    "-env:UserInstallation=" + (root / "office").as_uri(),
                    "--headless",
                    "--convert-to",
                    "pdf",
                    "--outdir",
                    review,
                    *files,
                ],
                check=True,
                timeout=120,
            )
            for src in files:
                pdf = src.with_suffix(".pdf")
                if not pdf.read_bytes().startswith(b"%PDF"):
                    raise ValueError("PDF conversion failed")
            from pypdf import PdfReader

            if len(PdfReader(review / "one-page.pdf").pages) != 1:
                raise ValueError("Shorten the one-page summary")
        pack.rename(out)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    for name in ("brief", "strategist", "repo", "out"):
        p.add_argument(name, type=Path)
    p.add_argument(
        "--office", default=shutil.which("soffice") or shutil.which("libreoffice")
    )
    p.add_argument(
        "--email",
        type=Path,
        help="Optional writer-supplied UTF-8 draft, copied privately without edits",
    )
    p.add_argument("--labels", type=Path, required=True)
    build(**vars(p.parse_args()))
