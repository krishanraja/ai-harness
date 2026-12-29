#!/bin/sh
# Run under a user scheduler with a bounded lifetime. No model calls.
set -eu
umask 077
export PATH="$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin"
export GIT_TERMINAL_PROMPT=0
base="$HOME/.contextkit"
mkdir -p "$base"
cd "$base"
exec 9>sync.lock
flock -n 9 || exit 75
receipt() {
    printf '%s %s %s\n' "$(date -u +%FT%TZ)" "$1" "$rev" > last-sync.tmp
    mv last-sync.tmp last-sync
}
rev=unknown
trap 'receipt failed' EXIT
receipt running
if [ -e disabled ] || [ "${CONTEXTKIT_DISABLED:-}" = 1 ]; then
    receipt disabled
    trap - EXIT
    exit 0
fi
if [ ! -d source.git ]; then git init --bare -q source.git; fi
upstream=https://github.com/krishanraja/ai-harness.git
git --git-dir=source.git fetch -q --no-tags --depth=1 "$upstream" refs/heads/main
rev=$(git --git-dir=source.git rev-parse 'FETCH_HEAD^{commit}')
git --git-dir=source.git show "$rev:scripts/contextkit/contextkit.py" > candidate.py
if [ -e contextkit.py ] && ! cmp -s candidate.py contextkit.py; then
    # Bootstrap only from identical bytes. On subsequent runs reject local edits.
    sha256sum -c --status installed.sha256 || exit 1
fi
python3 -I candidate.py sync
if [ -e disabled ]; then receipt disabled; trap - EXIT; exit 0; fi
cmp candidate.py contextkit.py
sha256sum contextkit.py > installed.tmp
mv installed.tmp installed.sha256
receipt installed
trap - EXIT
