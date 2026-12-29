#!/usr/bin/python3 -I
"""Opt-in Linux Antigravity entry point. Never execute a project command on the host."""
import os
import pwd
import re
import resource
import runpy
import stat
import subprocess
import sys
import tempfile
from pathlib import Path

HOME = Path(pwd.getpwuid(os.getuid()).pw_dir)
BASE = HOME / ".contextkit"
LOOKUPS = {"query", "callers", "def"}
SOURCE = set("py js ts jsx tsx mjs cjs go rs java kt rb php cs c h cpp hpp cc swift scala lua sh dart vue svelte ex exs zig ps1 sql".split())
TEST = r"(?:[a-zA-Z0-9_-]+/)*(?:check|test|tests|test_[a-zA-Z0-9_]+|[a-zA-Z0-9_]+_test)\.py"


def refuse():
    raise SystemExit("Outside the isolated ContextKit operations. Regular review required.")


def validate(op, args):
    text = " ".join(args)
    if op in ("start", "guide") and not args:
        return
    if op in LOOKUPS and re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_. ]{0,99}", text):
        return
    if op in ("remember", "handoff") and len(text) <= (500 if op == "handoff" else 240) and re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_ .,:/-]*", text):
        return
    if op == "run" and len(args) == 2 and args[0] in ("python", "python3") and re.fullmatch(TEST, args[1]):
        return
    refuse()


def copy_sources(kit, target):
    # No repository mount. Never follow links, copy special files or include
    # ignored untracked, hidden, generated or multi-linked files.
    total = count = 0
    for name in kit["git"]("ls-files", "-z", "--cached", "--others", "--exclude-standard").split(b"\0"):
        path = Path(os.fsdecode(name))
        if path.is_absolute() or path.suffix[1:].lower() not in SOURCE or any(
            part.startswith(".") or part in {"node_modules", "vendor", "dist", "target", "build", "graphify-out"}
            for part in path.parts
        ):
            continue
        fd = os.open(".", os.O_DIRECTORY)
        try:
            for part in path.parts[:-1]:
                child = os.open(part, os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
                os.close(fd)
                fd = child
            if not stat.S_ISREG(os.stat(path.name, dir_fd=fd, follow_symlinks=False).st_mode):
                continue
            with os.fdopen(os.open(path.name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd), "rb") as src:
                info = os.fstat(src.fileno())
                if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size > 2097152:
                    continue
                data = src.read(2097153)
                total += len(data)
                count += 1
                if total > 300000000 or count > 25000 or len(data) > 2097152:
                    refuse()
                dest = target / path
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
        except FileNotFoundError:
            continue
        finally:
            os.close(fd)


def isolated(kit, op, args):
    with tempfile.TemporaryDirectory(dir=BASE) as directory:
        tree = Path(directory)
        copy_sources(kit, tree)
        command = [
            "/usr/bin/timeout", "-k", "3", "60", "/usr/bin/bwrap",
            "--unshare-all", "--unshare-net", "--unshare-user", "--disable-userns",
            "--new-session", "--die-with-parent", "--cap-drop", "ALL",
            "--clearenv", "--setenv", "HOME", "/tmp",
            "--ro-bind", "/usr/bin/python3", "/usr/bin/python3",
            "--ro-bind", "/usr/lib", "/usr/lib", "--symlink", "usr/lib", "/lib",
            "--ro-bind", "/usr/lib64", "/lib64", "--ro-bind", "/dev/null", "/dev/null",
            "--size", "33554432", "--tmpfs", "/tmp",
            "--ro-bind", directory, "/src", "--chdir", "/src",
        ]
        if op in LOOKUPS:
            deps = BASE / "venv/lib" / f"python{sys.version_info.major}.{sys.version_info.minor}" / "site-packages"
            command += ["--ro-bind", str(deps), "/deps", "--ro-bind", str(BASE / "contextkit.py"), "/kit.py"]
            program = (
                "import sys,runpy,pathlib;sys.path.insert(0,'/deps');"
                "files=[(p,) for p in pathlib.Path('.').rglob('*') if p.is_file()];"
                "runpy.run_path('/kit.py')['memory_graph'](files,sys.argv[1],sys.argv[2:])"
            )
            argv = [op, *args]
        else:
            if not (tree / args[1]).is_file():
                refuse()
            program = (
                "import resource,sys,runpy;resource.setrlimit(resource.RLIMIT_NPROC,(0,0));"
                "sys.path.insert(0,'/src');sys.argv=sys.argv[1:];"
                "runpy.run_path(sys.argv[0],run_name='__main__')"
            )
            argv = [args[1]]
        command += ["--", "/usr/bin/python3", "-I", "-B", "-S", "-c", program, *argv]
        return kit["noisy"](command)


def main(op, *args):
    validate(op, args)
    if (BASE / "disabled").exists() or os.getenv("CONTEXTKIT_DISABLED") == "1":
        sys.exit("ContextKit disabled")
    os.umask(0o077)
    os.environ.clear()
    os.environ.update(HOME=str(HOME), PATH="/usr/bin:/bin", GIT_CONFIG_GLOBAL="/dev/null",
                      GIT_CONFIG_NOSYSTEM="1", GIT_TERMINAL_PROMPT="0")
    os.dup2(os.open("/dev/null", os.O_RDONLY), 0)
    for key, limit in [(resource.RLIMIT_CPU, 45), (resource.RLIMIT_AS, 1073741824),
                       (resource.RLIMIT_FSIZE, 8388608), (resource.RLIMIT_CORE, 0)]:
        resource.setrlimit(key, (limit, limit))
    kit = runpy.run_path(str(BASE / "contextkit.py"))
    cwd = Path.cwd()
    p = kit["project"]()
    if not cwd.is_relative_to(Path.cwd()):
        refuse()
    if p.is_symlink() or p.parent.is_symlink() or Path.cwd() in (HOME, Path("/")):
        refuse()
    if op in LOOKUPS or op == "run":
        return isolated(kit, op, args)
    if op == "guide":
        print(kit["skill"].replace(kit["cmd"], str(Path(__file__).resolve())))
        print("Isolated Python checks only. Use run python3 check.py or a relative test file. No shell.")
        return
    if op == "start":
        print(kit["start"](p) or "No saved notes.")
        return
    # Only the current project's two bounded notes. Avoid running Git filters.
    key = p / ("memory" if op == "remember" else "handoff")
    if key.is_symlink():
        refuse()
    line = kit["datetime"].datetime.now(kit["datetime"].timezone.utc).isoformat(timespec="minutes") + " " + " ".join(args)
    prior = kit["read"](key).splitlines()[-5:] if op == "remember" else []
    kit["write"](key, "\n".join([*prior, line]))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        refuse()
    try:
        sys.exit(main(*sys.argv[1:]))
    except (OSError, subprocess.SubprocessError):
        sys.exit("ContextKit unavailable. No unsandboxed fallback.")
