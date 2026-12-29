import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPTS = Path(__file__).resolve().parents[1]
SEARCH = SCRIPTS / "pilot.py"
DOC = SCRIPTS.parents[1] / "krish-design/scripts/design_doc.py"
PACKET = dict(owner="krish-design", arm="B", need="reference", decision="amount hierarchy",
              product_user="bank customer", surface="balance", existing_system="none",
              constraints="small screen", query="finance typography")


class Pilot(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)

    def call(self, script, *args, data=None, fail=False):
        result = subprocess.run([sys.executable, "-B", script, *args], cwd=self.root,
                                input=json.dumps(data), text=True, capture_output=True)
        self.assertEqual(result.returncode != 0, fail, result.stderr)
        return result.stdout

    def test_delegation(self):
        for field in PACKET:
            self.call(SEARCH, data={**PACKET, field: ""}, fail=True)
        for override in [dict(owner="user"), dict(arm="A,B"), dict(arm="all"),
                         dict(need="approve"), dict(persist=True)]:
            self.call(SEARCH, data={**PACKET, **override}, fail=True)
        self.assertFalse(list(self.root.iterdir()))

    def test_retrieval(self):
        index = json.loads((SCRIPTS.parent / "references/pilot.json").read_text())
        self.assertEqual(len(set(r["slug"] for r in index["references"])), len(index["references"]))
        for query, expected in [("finance typography", "stripe"), ("editorial news", "wired"),
                                ("mobile transfer", "wise"), ("marketplace travel", "airbnb"),
                                ("media player", "spotify"), ("documentation", "mintlify")]:
            hits = json.loads(self.call(SEARCH, data=dict(PACKET, query=query)))["candidates"]
            self.assertLessEqual(len(hits), 3)
            self.assertIn(expected, [row["slug"] for row in hits])
            for row in hits:
                self.assertIn(index["commit"], row["url"])
                self.assertRegex(row["sha256"], "^[a-f0-9]{64}$")
        self.assertEqual(json.loads(self.call(SEARCH, data=dict(PACKET, query="zzz")))["candidates"], [])
        self.assertFalse(list(self.root.iterdir()))

    @unittest.skipUnless(DOC.exists(), "paired harness checkout only")
    def test_handoff(self):
        template = json.loads(self.call(DOC, "--template"))
        record = {key: "fixture for " + key for key in template}
        record.update(status="approved")
        for field in template:
            self.call(DOC, "--candidate", data={**record, field: "pending"}, fail=True)
        self.call(DOC, "--create", data=record, fail=True)
        path = self.root / "DESIGN.md"
        candidate = self.root / "DESIGN.candidate.md"
        self.call(DOC, "--candidate", data=record)
        self.assertFalse(path.exists())
        self.call(DOC, "--check", candidate)
        candidate.rename(path)
        original = path.read_bytes()
        record["Revision"] = "v2"
        self.call(DOC, "--candidate", data=record)
        self.call(DOC, "--candidate", data=record, fail=True)
        self.assertEqual(path.read_bytes(), original)
        self.assertIn("v2", candidate.read_text())
        path.write_text(path.read_text().replace("## Revision", "## Missing"))
        self.call(DOC, "--check", path, fail=True)
