"""Linux integration check. Run with a real installed ContextKit and Bubblewrap."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

entry = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as d:
    root = Path(d)
    subprocess.run(["git", "init", "-q"], cwd=d, check=True)
    (root / "garden.py").write_text("def sprout(): return 'green'\n")
    (root / "check.py").write_text("""import os, pathlib, socket
from garden import sprout
assert sprout() == 'green'
for name in ['/home', '/root', '/etc', '/proc', '/src/.git', '/src/.env', '/src/hidden.py', '/src/link.py', '/src/ignore.py', '/src/notes.txt']:
    assert not pathlib.Path(name).exists(), name
assert 'SAMPLE_PRIVATE_ENV' not in os.environ
try:
    pathlib.Path('garden.py').write_text('unexpected write')
except OSError:
    pass
else:
    raise AssertionError('source is writable')
assert not [name for _,name in socket.if_nameindex() if name!='lo']
for i in range(1200):
    print('ERROR garden failed' if i == 670 else 'row ' + str(i))
raise SystemExit(7)
""")
    (root / ".env").write_text("private sample")
    (root / "hidden.py").symlink_to(root / ".env")
    (root / "link.py").hardlink_to(root / ".env")
    (root / "ignore.py").write_text("ignore")
    (root / ".gitignore").write_text("ignore.py\n")
    (root / "notes.txt").write_text("should stay outside")
    def call(*args, **env):
        return subprocess.run([entry, *args], cwd=d, env={**os.environ, "SAMPLE_PRIVATE_ENV": "demo", **env},
                              timeout=80, capture_output=True, text=True)
    for args in [("run","bash","check.py"),("run","python3","../check.py"),
                 ("run","python3","/check.py"),("run","python3","-c","exit()"),
                 ("run","python3","garden.py"), ("def","--help"), ("install",),
                 ("run","python3","check.py","more"), ("remember","bad;argument")]:
        assert call(*args).returncode != 0, args
    assert call("run","python3","check.py",CONTEXTKIT_DISABLED="1").returncode != 0
    assert "name: contextkit" in call("guide").stdout
    assert "garden.py:1" in call("def","sprout").stdout
    r = call("run","python3","check.py")
    assert r.returncode == 7 and "ERROR garden failed" in r.stdout and "exit 7" in r.stdout, (r.returncode,r.stdout,r.stderr)
    assert len(r.stdout)<500 and 'row 1199' in r.stdout
    (root / "garden.py").write_text("def blossom(): return 'rose'\n")
    assert "garden.py:1" in call("def","blossom").stdout
    print("Passed restricted runner, source refresh, exit, bounds and isolation checks.")
