"""Weekly offline checks for an already enrolled ContextKit account. No model prompts."""
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import runpy
import shutil
import subprocess as sp
import sys
import tempfile
import time
import tomllib

WIN = os.name == "nt"
HOME = Path.home()
BASE = HOME / ".contextkit"
STATE = BASE / "weekly"
APP = BASE / "contextkit.py"
RUNTIME = BASE / "venv" / ("Scripts/python.exe" if WIN else "bin/python")
CLIENTS = ("codex", "claude", "agy")
DAY = 86400


def disabled():
    return (STATE / "paused").exists() or (BASE / "disabled").exists() or os.environ.get("CONTEXTKIT_DISABLED") == "1"


def write(path, body):
    # Never edit a receipt in place. A killed run cannot masquerade as success.
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        f.write(json.dumps(body, sort_keys=True, indent=2).encode())
    os.replace(f.name, path)


def require(value):
    if not value:
        raise ValueError("check failed")


def run(argv, cwd, payload=None, code=0, timeout=60, env=None):
    p = sp.run(argv, cwd=cwd, input=(payload or "").encode(), capture_output=True,
               timeout=timeout, env=env, creationflags=sp.CREATE_NO_WINDOW if WIN else 0)
    require(p.returncode == code)
    return p.stdout


def source(name):
    # Compare against the same revision as the existing daily updater, never pull here.
    rel = "scripts/contextkit/" + name
    if WIN:
        repo = HOME / "dev" / "ai-harness"
        commit = run(["git", "rev-parse", "HEAD:" + rel, "origin/main:" + rel], repo).splitlines()
        require(len(commit) == 2 and commit[0] == commit[1])
        return run(["git", "show", "HEAD:" + rel], repo)
    rev = (BASE / "last-sync").read_text().split()[2]
    require(re.fullmatch("[a-f0-9]{40}", rev))
    return run(["git", "--git-dir=source.git", "show", rev + ":" + rel], BASE)


def restore(path, data, repairs):
    """Only create absent managed files. Atomic link fails if another writer wins."""
    require(data and not path.is_symlink() and not path.parent.is_symlink())
    require(not getattr(path.parent, "is_junction", lambda: False)())
    if not path.exists():
        require(not disabled() and path.parent == BASE)
        with tempfile.TemporaryDirectory(dir=BASE) as t:
            tmp = Path(t) / "copy"
            tmp.write_bytes(data)
            require(not disabled())
            os.link(tmp, path)
        repairs.append(path.name)
    require(path.is_file() and path.read_bytes() == data)


def sync_ok():
    if WIN:
        folder = HOME / ".scratch/ai-harness/machine-sync"
        last = max(folder.glob("????????T??????Z-lorimer/run.json"), key=lambda f: f.parent.name)
        info = json.loads(last.read_bytes())
        require(info["contextkit"] == "installed" and info["status"] in ("completed", "no-op-verified"))
        require(info["surfaces"] and all(s["verified"] for s in info["surfaces"]))
        stamp = info["completed_at_utc"]
    else:
        stamp, state, _ = (BASE / "last-sync").read_text().split()
        require(state == "installed")
        require(b"sync-linux.sh" in run(["crontab", "-l"], BASE))
    require(-300 < time.time() - dt.datetime.fromisoformat(stamp).timestamp() < 3 * DAY)


def settings(name, kit):
    codex = Path(os.getenv("CODEX_HOME") or HOME / ".codex")
    claude = Path(os.getenv("CLAUDE_CONFIG_DIR") or HOME / ".claude")
    gem = HOME / ".gemini"
    override = codex / "AGENTS.override.md"
    doc, config = {
        "codex": (override if override.exists() else codex / "AGENTS.md", codex / "hooks.json"),
        "claude": (claude / "CLAUDE.md", claude / "settings.json"),
        "agy": (gem / "GEMINI.md", gem / "config/hooks.json"),
    }[name]
    body = doc.read_text(encoding="utf-8-sig")
    block = re.findall(r"<!-- contextkit-v1 -->(.*?)<!-- /contextkit-v1 -->", body, re.S)
    require(len(block) == 1 and len(body.encode()) <= 65536)
    for term in ("K def", "K guide", "K run", "K handoff", "K remember"):
        require(term in block[0])
    exe = BASE / "agy_safe.py" if name == "agy" and not WIN else APP
    require(str(exe).replace("\\", "/") in block[0].replace("\\", "/"))
    data = json.loads(config.read_bytes())
    require(not data.get("disableAllHooks"))
    events = data["contextkit-v1" if name == "agy" else "hooks"]
    if name == "codex":
        cfg = tomllib.loads((codex / "config.toml").read_text(encoding="utf-8-sig"))
        require(cfg.get("features", {}).get("hooks") is not False)
        require(cfg.get("features", {}).get("codex_hooks") is not False)
    if name == "claude":
        for env in (data.get("env", {}), os.environ):
            require(str(env.get("ENABLE_TOOL_SEARCH", "")).lower() not in ("0", "false"))
        require("ToolSearch" not in data.get("permissions", {}).get("deny", []))
    for event, op in (("SessionStart", "start"), ("Stop", "stop")):
        expected, _ = kit["managed_handlers"](name, op, RUNTIME, APP, kit["cmd"], WIN)
        require(events[event].count(expected) == 1)
        if name == "codex":
            index = events[event].index(expected)
            key = f"{config}:{'session_start' if op == 'start' else 'stop'}:{index}:0"
            item = cfg["hooks"]["state"][key]
            require(item.get("trusted_hash") and item.get("enabled") is not False)
        # Never execute command strings from user-editable configuration.


def isolated_runner(path, pin):
    helper = BASE / "agy_safe.py"
    require(not helper.is_symlink() and helper.stat().st_mode & 0o077 == 0)
    require(helper.read_bytes() == source("agy_safe.py"))
    require(hashlib.sha256(helper.read_bytes()).hexdigest() ==
            (BASE / "installed-agy.sha256").read_text().split()[0])
    data = json.loads((HOME / ".gemini/antigravity-cli/settings.json").read_bytes())
    rules = [v for v in data["permissions"]["allow"] if "agy_safe" in v]
    require(len(rules) == 1 and hashlib.sha256(rules[0].encode()).hexdigest() == pin)
    require(b"name: contextkit" in run([helper, "guide"], path))
    require(b"sample.py:1" in run([helper, "def", "second_name"], path))
    require(b"exit 7" in run([helper, "run", "python3", "check.py"], path, code=7))
    require(b"review required" in run_refusal(helper, path))


def run_refusal(helper, path):
    p = sp.run([helper, "run", "python3", "../never.py"], cwd=path, input=b"",
               timeout=10, capture_output=True)
    require(p.returncode != 0)
    return p.stderr


def probes(report, check, pin):
    # Move only the scratch data root. Use the installed Python, graph binary and
    # helper functions. No real client credentials, checkout or project notes.
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        a, b = root / "project one", root / "project two"
        for path in (a, b):
            path.mkdir()
            run(["git", "init", "-q", "--template=", "."], path)
        env = {k: v for k, v in os.environ.items()
               if k.upper() in {"PATH", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT",
                                "TEMP", "TMP", "LANG", "LC_ALL", "LOCALAPPDATA", "HOME", "USERPROFILE"}}
        env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1", GIT_TERMINAL_PROMPT="0")
        shim = ("import sys,runpy,pathlib; f=runpy.run_path(sys.argv[1])['main'];"
                "f.__globals__['base']=pathlib.Path(sys.argv[2]);sys.exit(f(*sys.argv[3:]))")

        def invoke(*args, path=a, stdin=None, code=0):
            return run([RUNTIME, "-I", "-B", "-c", shim, APP, root / "data", *args],
                       path, stdin, code, 200, env)

        check("guide-load", lambda: require(b"name: contextkit" in invoke("guide")))

        def graph():
            f = a / "sample.py"
            for name in ("first", "second_name"):
                f.write_text(f"def {name}(): return 1\n")
                require(b"sample.py:1" in invoke("def", name))

        def filtered():
            (a / "check.py").write_text(
                "for i in range(1200): print('ERROR probe' if i == 639 else 'row', i)\n"
                "raise SystemExit(7)\n")
            out = invoke("run", RUNTIME, "-I", "check.py", code=7)
            require(len(out) < 1600 and all(x in out for x in
                    (b"ERROR probe 639", b"row 1199", b"/1200 chunks, exit 7")))
            report["filtered_bytes"] = len(out)

        def history():
            invoke("remember", "probe-decision")
            invoke("handoff", "probe-next")
            require(b"No saved" in invoke("start", path=b))

        def hook(name):
            payload = json.dumps({"cwd": str(a)})
            invoke("hook", name, "stop", stdin=payload)
            data = json.loads(invoke("hook", name, "start", stdin=payload))
            text = (data["injectSteps"][0]["systemMessage"]["systemMessage"] if name == "agy"
                    else data["hookSpecificOutput"]["additionalContext"])
            require(all(x in text for x in ("probe-decision", "probe-next", "snapshot")))
            require(not invoke("hook", name, "start", path=b, stdin=json.dumps({"cwd": str(b)})))

        check("graph-refresh", graph)
        check("failure-filter", filtered)
        check("memory-isolation", history)
        for name in CLIENTS:
            check(name + "-continuity", lambda: hook(name))
        if not WIN:
            check("isolated-runner", lambda: isolated_runner(a, pin))


def verify():
    report = dict(schema=1, at=int(time.time()), checks={}, repairs=[], versions={})

    def check(label, fn):
        try:
            fn()
            report["checks"][label] = True
        except Exception:
            report["checks"][label] = False
        return report["checks"][label]

    if disabled():
        return dict(report, state="disabled")
    check("daily-sync", sync_ok)
    enrollment = json.loads((STATE / "enrolled.json").read_bytes())

    def core():
        blob = source("contextkit.py")
        if not WIN:
            require(hashlib.sha256(blob).hexdigest() == (BASE / "installed.sha256").read_text().split()[0])
        restore(APP, blob, report["repairs"])

    if check("kit", core):
        kit = runpy.run_path(str(APP))
        check("guide", lambda: restore(BASE / "SKILL.md", kit["skill"].encode(), report["repairs"]))
        for name in CLIENTS:
            def version():
                path = Path(enrollment["clients"][name])
                require(path.is_absolute() and path.is_file())
                out = run([path, "--version"], BASE, timeout=30)
                report["versions"][name] = re.search(rb"\d+\.\d+\.\d+", out)[0].decode()
            check(name + "-version", version)
            check(name + "-config", lambda: settings(name, kit))
        probes(report, check, enrollment.get("agy_rule"))
    return dict(report, state="ok" if all(report["checks"].values()) else "attention")


if __name__ == "__main__":
    os.umask(0o077)
    result = STATE / "receipt.json"
    if "--retry" in sys.argv and result.is_file():
        try:
            old = json.loads(result.read_bytes())
            if old["state"] in ("ok", "disabled") and 0 <= time.time() - old["at"] < 2 * DAY:
                sys.exit(0)
        except Exception:
            pass
    try:
        receipt = verify()
    except Exception:
        receipt = dict(schema=1, at=int(time.time()), state="attention", checks={"runner": False})
    write(result, receipt)
    sys.exit(1 if receipt["state"] == "attention" else 0)
