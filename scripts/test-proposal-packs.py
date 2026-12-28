"""End-to-end offline acceptance. Pass a Strategist checkout and the pinned upstream checkout."""

import json
import runpy
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from zipfile import ZipFile

from docx import Document
from openpyxl import load_workbook
from pptx import Presentation
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1] / "skills/proposal-engine"


def check(pack, brief):
    review = pack / "review"
    private = pack / "private"
    records = {e["id"]: e for e in brief["evidence"]}
    fees = [records[o["price"]]["amount"] for o in brief["options"]]
    ppt = Presentation(review / "presentation.pptx")
    assert len(ppt.slides) == len(brief["sections"]) + 1 + bool(fees)
    charts = [
        shape.chart for slide in ppt.slides for shape in slide.shapes if shape.has_chart
    ]
    if fees:
        assert len(charts) == 1 and list(charts[0].series[0].values) == fees
    else:
        assert not charts
    book = load_workbook(private / "sources.xlsx")
    assert book["Claim register"].max_row == len(records) + 1
    for n, section in enumerate(brief["sections"], 1):
        sheet = book[f"p{n + 1} (slide {n})"]
        assert [r[10].value for r in list(sheet.rows)[4:]] == [
            records[i]["locator"] for i in section["refs"]
        ]
    if fees:
        assert [r[1].value for r in list(book.worksheets[-3].rows)[4:]] == fees
    for name in ["proposal", "one-page", "presentation"]:
        pdf = PdfReader(review / (name + ".pdf"))
        if name == "one-page":
            assert len(pdf.pages) == 1
        if name == "presentation":
            assert len(pdf.pages) == len(ppt.slides)
        text = " ".join(p.extract_text() for p in pdf.pages)
        assert all(f"{value:,.2f}" in text for value in fees)
        if not fees:
            assert "Terms outstanding" in text and "GBP" not in text
        assert "Fictional example" in text
        if name != "presentation":
            doc = Document(review / (name + ".docx"))
            assert brief["next"] in [p.text for p in doc.paragraphs]
    for f in review.iterdir():
        if f.suffix == ".pdf":
            raw = " ".join(p.extract_text() for p in PdfReader(f).pages)
        else:
            with ZipFile(f) as z:
                raw = " ".join(
                    z.read(n).decode(errors="ignore")
                    for n in z.namelist()
                    if n.endswith("xml")
                )
        assert brief["internal"]["walkAway"] not in raw
    notes = json.loads((private / "deal.json").read_text())
    assert [e["contribution"] for e in notes["economics"]] == [
        fee - o["cost"] for fee, o in zip(fees, brief["options"])
    ]


if __name__ == "__main__":
    strategist, repo = map(Path, sys.argv[1:3])
    with TemporaryDirectory() as tmp:
        loader = runpy.run_path(str(ROOT / "scripts/pack.py"))
        loader["verify_strategist"](strategist)
        with patch.object(Path, "read_bytes", return_value=b"changed source"):
            try:
                loader["verify_strategist"](strategist)
            except ValueError as exc:
                assert "Unreviewed Strategist file" in str(exc)
            else:
                raise AssertionError("Accepted unreviewed strategist code")
        deck = runpy.run_path(str(ROOT.parent / "strategy-decks/scripts/deck.py"))
        with patch("subprocess.check_output", return_value=b"unreviewed blob"):
            try:
                deck["load_renderer"](repo, Path(tmp) / "untrusted")
            except ValueError as exc:
                assert "Unreviewed renderer file" in str(exc)
            else:
                raise AssertionError("Unexpected renderer bytes were accepted")
        assert "renderer" not in sys.modules
        data_root = Path(tmp) / "palette-test"
        deck["load_renderer"](repo, data_root)
        verified = data_root / "templates/themes.json"
        original = verified.read_bytes()
        deck["apply_palette"](
            {"theme": "navy", "palette": {"primary": "#234567", "highlight": "#112233"}}
        )
        assert verified.read_bytes() == original
        overlay = json.loads((data_root / "venture-colors.json").read_text())
        assert overlay["themes"]["navy"]["primary"] == "#234567"
        email = Path(tmp) / "supplied.txt"
        email.write_bytes(b"Subject: Example only\r\n\r\nTest draft.\r\n")
        fixtures = sorted(
            (ROOT.parents[1] / "evals/fixtures/proposal-engine").glob("*.json")
        )
        assert {"heartside", "mindmake", "publication"} <= {f.stem for f in fixtures}
        assert not (ROOT / "examples").exists()
        for path in fixtures:
            out = Path(tmp) / path.stem
            labels = Path(tmp) / "labels.json"
            wording = json.loads((path.parents[1] / "pack-labels.json").read_text())
            wording["fees"] = "Budget for review"
            labels.write_text(json.dumps(wording))

            subprocess.run(
                [
                    sys.executable,
                    "-B",
                    ROOT / "scripts/pack.py",
                    path,
                    strategist,
                    repo,
                    out,
                    "--labels",
                    labels,
                    *(["--email", email] if path.stem != "mindmake" else []),
                ],
                check=True,
            )
            check(out, json.loads(path.read_text()))
            assert wording["fees"] in [
                p.text for p in Document(out / "review/proposal.docx").paragraphs
            ]
            if path.stem != "mindmake":
                assert any(
                    wording["fees"] in page.extract_text()
                    for page in PdfReader(out / "review/presentation.pdf").pages
                )
            copy = out / "private/email.txt"
            if path.stem == "mindmake":
                assert not copy.exists()
            else:
                assert copy.read_bytes() == email.read_bytes()
            print("PASS", path.stem)
