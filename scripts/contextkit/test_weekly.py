"""No credentials, network or desktop notifications. Exercise failures before enrolment."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import weekly as kit
import watch


class Maintenance(unittest.TestCase):
    def test_create_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            with patch.object(kit, "BASE", base), patch.object(kit, "STATE", base):
                path = base / "SKILL.md"
                changes = []
                kit.restore(path, b"trusted", changes)
                kit.restore(path, b"trusted", changes)
                self.assertEqual(changes, [path.name])
                path.write_bytes(b"user edit")
                with self.assertRaises(ValueError):
                    kit.restore(path, b"trusted", changes)
                self.assertEqual(path.read_bytes(), b"user edit")
                path.unlink()
                for switch in ("paused", "disabled"):
                    marker = base / switch
                    marker.touch()
                    with self.assertRaises(ValueError):
                        kit.restore(path, b"trusted", changes)
                    self.assertFalse(path.exists())
                    marker.unlink()
                other = base / "other"
                other.write_bytes(b"private")
                try:
                    path.symlink_to(other)
                except OSError:
                    return
                with self.assertRaises(ValueError):
                    kit.restore(path, b"trusted", changes)
                self.assertEqual(other.read_bytes(), b"private")

    def test_receipt(self):
        now = 10 * kit.DAY
        r = {"schema": 1, "at": now, "state": "ok", "checks": {"kit": True}}
        self.assertEqual(watch.status(r, now), [])
        self.assertEqual(watch.status(dict(r, at=0), now), ["overdue"])
        self.assertEqual(watch.status(dict(r, state="disabled"), now), [])
        self.assertEqual(watch.status(dict(r, checks={"kit": False}), now), ["kit"])
        self.assertEqual(watch.status(dict(r, state="attention"), now), ["receipt"])

    def test_retry_quiet_and_rearm(self):
        bad = {"Windows": ["kit"], "VPS": ["unreachable"]}
        sent = []
        state = watch.advance({}, bad, 0, sent.append)
        state = watch.advance(state, bad, 60, sent.append)
        self.assertEqual(sent, [])
        self.assertEqual(watch.advance(state, {}, kit.DAY, sent.append), {})
        self.assertEqual(sent, [])
        confirmed = watch.advance(state, bad, kit.DAY, sent.append)
        self.assertEqual(len(sent), 1)
        self.assertIn("Windows", sent[0])
        self.assertIn("VPS", sent[0])
        watch.advance(confirmed, bad, kit.DAY * 3, sent.append)
        self.assertEqual(len(sent), 1)
        clean = watch.advance(confirmed, {}, kit.DAY * 4, sent.append)
        new = watch.advance(clean, bad, kit.DAY * 5, sent.append)
        with self.assertRaises(OSError):
            watch.advance(new, bad, kit.DAY * 6, lambda _: (_ for _ in ()).throw(OSError()))
        watch.advance(new, bad, kit.DAY * 7, sent.append)
        self.assertEqual(len(sent), 2)

    def test_end_to_end_without_sending(self):
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp)
            ok = dict(schema=1, at=1, state="ok", checks={"kit": True})
            with patch.object(watch, "STATE", base), patch.object(watch, "disabled", return_value=False), \
                    patch.object(watch, "remote", return_value=ok) as remote, \
                    patch.object(watch, "windows_notice") as send, patch.object(watch.time, "time", return_value=1) as clock:
                kit.write(base / "receipt.json", ok)
                watch.review()
                remote.side_effect = TimeoutError()
                watch.review()
                send.assert_not_called()
                clock.return_value += kit.DAY
                watch.review()
                send.assert_called_once()
                clock.return_value += kit.DAY
                watch.review()
                send.assert_called_once()
                remote.side_effect = None
                watch.review()
                self.assertEqual(json.loads((base / "alerts.json").read_bytes()), {})


if __name__ == "__main__":
    unittest.main()
