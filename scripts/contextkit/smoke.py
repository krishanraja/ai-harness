"""Test with a disposable home, two Git roots and simulated hook inputs."""

import json
import os
import runpy
import subprocess as sp
import sys
import tempfile
from pathlib import Path

script = Path(__file__).resolve().with_name("contextkit.py")
handlers = runpy.run_path(str(script))["managed_handlers"]
exe = r"C:\Users\Test Name\.contextkit\venv\Scripts\python.exe"
app = r"C:\Users\Test Name\.contextkit\contextkit.py"
for op in ["start", "stop"]:
    direct, legacy = handlers("claude", op, exe, app, "old", True)
    assert direct["hooks"] == [
        {"type": "command", "command": exe, "args": [app, "hook", "claude", op]}
    ]
    assert legacy["hooks"][0]["command"] == f"old hook claude {op}"
    for client in ["codex", "agy"]:
        current, old = handlers(client, op, exe, app, "old", True)
        assert current == old
with tempfile.TemporaryDirectory() as path:
    home = Path(path)
    env = dict(
        os.environ,
        HOME=path,
        USERPROFILE=path,
        CODEX_HOME=str(home / ".codex"),
        CLAUDE_CONFIG_DIR=str(home / ".claude"),
    )

    def k(*args, code=0):
        r = sp.run(
            [sys.executable, script, *args],
            env=env,
            capture_output=True,
            text=True,
            check=False,
        )
        assert r.returncode == code, (r.stdout, r.stderr)
        return r.stdout

    a = home / "old project"
    b = home / "new"
    a.mkdir()
    os.chdir(a)
    sp.check_call(["git", "init", "-q"])
    doc = home / ".codex/AGENTS.md"
    doc.parent.mkdir()
    doc.write_text("Keep me\n")
    settings = home / ".claude/settings.json"
    settings.parent.mkdir()
    settings.write_text('{"env":{"KEEP":"1"},"hooks":{"Stop":[{"hooks":[]}]}}')
    k("install")
    legacy = home / ".claude/skills/contextkit/SKILL.md"
    legacy.parent.mkdir(parents=True)
    legacy.write_bytes((home / ".contextkit/SKILL.md").read_bytes())
    k("install")
    assert not legacy.parent.exists()
    assert "K query" in k("guide")
    assert "Updated" not in k("install")
    assert doc.read_text().count("contextkit-v1") == 2
    f = Path("sample.py")
    f.write_text("def one(): return 1\n")
    assert "sample.py:1" in k("def", "one")
    f.write_text("def two(): return 2\n")
    assert "two" in k("query", "two")
    assert not Path("graphify-out").exists()
    # Reproduce a denied index write without changing the host ACLs.
    runtime = home / ".contextkit/venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    for name in ("alpha", "bravo", "restricted"):
        f.write_text(f"def {name}(): return 1\n")
        check = sp.run(
            [runtime, "-I", "-B", "-c",
             "import runpy,sys; from unittest.mock import patch; "
             "m=runpy.run_path(sys.argv[1]); "
             "patch('tempfile.TemporaryDirectory',side_effect=AssertionError if sys.argv[2]=='restricted' else PermissionError).start(); "
             "m['lookup'].__globals__['restricted_windows_token']=lambda:sys.argv[2]=='restricted'; "
             "m['main']('def',sys.argv[2])", script, name],
            env=env, capture_output=True, text=True, check=True,
        )
        assert "Graphify in memory" in check.stdout and f"sample.py:1 {name}" in check.stdout
    k("remember", "keep decision")
    k("handoff", "test result")
    for file, key in [
        (settings, "hooks"),
        (home / ".codex/hooks.json", "hooks"),
        (home / ".gemini/config/hooks.json", "contextkit-v1"),
    ]:
        for event in ("Stop", "SessionStart"):
            obj = json.loads(file.read_text())[key][event][-1]
            handler = obj.get("hooks", [obj])[-1]
            command = handler["command"]
            if "args" in handler:
                command = [command, *handler["args"]]
            output = sp.check_output(
                command,
                input=json.dumps({"cwd": str(a)}),
                shell=isinstance(command, str),
                text=True,
                env=env,
            )
            if event == "SessionStart":
                assert all(
                    x in output for x in ("keep decision", "test result", "snapshot")
                )
                assert (
                    "injectSteps" if key != "hooks" else "hookSpecificOutput"
                ) in json.loads(output)
    b.mkdir()
    os.chdir(b)
    sp.check_call(["git", "init", "-q"])
    assert "No saved" in k("start")
    f.write_text("def three(): return 3\n")
    assert "sample.py:1" in k("def", "three")
    out = k(
        "run",
        sys.executable,
        "-c",
        "for i in range(1000): print('ERROR here' if i==500 else i)\nexit(7)",
        code=7,
    )
    assert "ERROR here" in out and "999" in out and len(out) < 500
    stats = json.loads(k("stats"))
    assert stats["difference"] > 3000
    assert "ERROR" not in (home / ".contextkit/usage.tsv").read_text()
    k("disable")
    assert "disabled" in k("sync")
    assert "contextkit" not in doc.read_text()
    k("install")
    assert "Updated" not in k("sync")
    k("uninstall")
    assert doc.read_text() == "Keep me\n"
    assert json.loads(settings.read_text()) == {
        "env": {"KEEP": "1"},
        "hooks": {"Stop": [{"hooks": []}]},
    }
    os.chdir(script.parent)
    print("Passed")
