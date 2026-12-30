"""Read two small weekly receipts. Only a confirmed incident reaches the user."""
import ctypes
import json
import os
from pathlib import Path
import subprocess as sp
import time

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from weekly import DAY, STATE, disabled, write


def status(receipt, now):
    if receipt.get("schema") != 1 or not -300 <= now - receipt["at"] <= 8 * DAY:
        return ["overdue"]
    if receipt["state"] == "disabled":
        return []
    checks = receipt["checks"]
    problems = sorted(k for k, v in checks.items() if v is not True)
    if problems:
        return problems
    if receipt["state"] != "ok" or not checks:
        return ["receipt"]
    return []


def message(key):
    if key == "unreachable":
        return "Restore the VPS SSH connection."
    if key == "overdue":
        return "Check the weekly schedule. Its receipt is over eight days old."
    if key == "daily-sync":
        return "Review the daily updater and its last receipt."
    if key == "isolated-runner":
        return "Review Antigravity isolation and its existing permission rule."
    if key == "kit" or key == "guide":
        return "Review a local file mismatch before replacing any edits."
    for client, label in (("agy", "Antigravity"), ("claude", "Claude Code"), ("codex", "Codex")):
        if key == client + "-version":
            return "Check the " + label + " installation."
        if key in (client + "-config", client + "-continuity"):
            return "Review " + label + " instructions and hook approvals."
    return "Review the failed checks in the weekly report."


def advance(previous, problems, now, notify):
    # Require the same problem on separate days. Clear on recovery; a recurrence
    # must qualify again. A failed transport never marks an alert delivered.
    current, alerts = {}, []
    for host, items in problems.items():
        for key in items:
            token = host + ":" + key
            entry = previous.get(token, {"first": now, "sent": False})
            current[token] = entry
            if not entry["sent"] and now - entry["first"] >= 20 * 3600:
                alerts.append((token, host + " — " + message(key)))
    if alerts:
        lines = list(dict.fromkeys(text for _, text in alerts))
        notify("\n".join(lines[:5]) + "\n\nDetails in %USERPROFILE%\\.contextkit\\weekly\\review.json")
        for token, _ in alerts:
            current[token]["sent"] = True
    return current


def windows_notice(text):
    # This limited interactive task targets only its own signed-in Windows session.
    from ctypes import wintypes as w
    session, response = w.DWORD(), w.DWORD()
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    send = ctypes.WinDLL("wtsapi32", use_last_error=True).WTSSendMessageW
    send.argtypes = [w.HANDLE, w.DWORD, w.LPWSTR, w.DWORD, w.LPWSTR, w.DWORD,
                     w.DWORD, w.DWORD, ctypes.POINTER(w.DWORD), w.BOOL]
    send.restype = w.BOOL
    if os.environ.get("CONTEXTKIT_DISABLED") == "1":
        raise OSError("Disabled")
    if not kernel.ProcessIdToSessionId(os.getpid(), ctypes.byref(session)) or not session.value:
        raise OSError("No interactive session")
    title = "ContextKit needs your attention"
    if not send(None, session, title, len(title.encode("utf-16-le")), text,
                len(text.encode("utf-16-le")), 0x30, 3600, ctypes.byref(response), False):
        raise ctypes.WinError()


def remote():
    ssh = Path(os.environ["SystemRoot"]) / "System32/OpenSSH/ssh.exe"
    host = json.loads((STATE / "enrolled.json").read_bytes())["ssh_host"]
    if not host or not host.isalnum():
        raise ValueError("Invalid configured SSH alias")
    p = sp.run([ssh, "-T", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
                "-o", "ConnectTimeout=12", "-o", "ClearAllForwardings=yes",
                "-o", "ForwardAgent=no", host, "head -c 8192 .contextkit/weekly/receipt.json"],
               cwd=STATE, input=b"", capture_output=True, creationflags=sp.CREATE_NO_WINDOW,
               timeout=35, check=True)
    return json.loads(p.stdout)


def review():
    if disabled() or (STATE / "paused").exists():
        return
    now = int(time.time())
    history = STATE / "alerts.json"
    previous = json.loads(history.read_bytes()) if history.exists() else {}
    try:
        local = status(json.loads((STATE / "receipt.json").read_bytes()), now)
    except Exception:
        local = ["receipt"]
    try:
        other = status(remote(), now)
        if any(type(k) is not str or len(k) > 40 or not k.replace("-", "").isalpha() for k in other):
            other = ["receipt"]
    except Exception:
        other = ["unreachable"]
    issues = {"Windows": local, "VPS": other}
    write(STATE / "review.json", dict(at=now, problems=issues))
    write(history, advance(previous, issues, now, windows_notice))


if __name__ == "__main__":
    review()
