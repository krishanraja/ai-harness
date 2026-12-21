# A command guard before Claude Code runs a shell command, 2026-12-21

Status: proposed. Krish, 2026-12-21, after a review of the OpenHands repositories that mapped their patterns onto the OS: "Attach ai-harness and software-qa and build those too", naming this guard among the borrowed patterns.

## What it is

`.claude/hooks/harness-command-guard.mjs`, a Claude Code `PreToolUse` hook on `Bash`. It reads each command before it runs and names five rails that cross the walls in `contract/krish-operating-contract.md`:

| Rail | What it catches |
|---|---|
| fetch-to-exec | curl or wget output piped or fed into a shell or interpreter |
| raw-disk-op | dd onto a device, mkfs, a redirect onto a block device |
| catastrophic-delete | rm with -r and -f on /, a system root, the home directory or the repository root |
| force-push-main | git push with force (or a +ref) to main or master |
| send-endpoint | a direct call to Gmail's send route or a mail API's send route |

The first three are the rails in OpenHands' software-agent-sdk (`openhands/sdk/security/defense_in_depth/policy_rails.py`, MIT), rewritten with no dependencies. The idea kept from it: judge each shell segment on its own, so words from two separate commands never combine into a false match. The last two are this OS's own walls: main is merged by its owners' merge routes, and sending is Krish's press only.

## How it runs

Log-only first. A match is appended to `~/.claude/harness-command-guard.jsonl` with the rail, the time, the session id and a sha256 of the command (never the command), named on stderr, and the command runs. `HARNESS_GUARD_ENFORCE=1` turns a match into a deny with the rail's reason. Any error in the guard allows the command, so it never traps a session.

This pull request wires it into ai-harness's own `.claude/settings.json` only.

## Steps after this, each its own change

1. One week log-only in ai-harness sessions. Read the log for false matches.
2. If the log is clean, ship the hook to the repository administration targets the way `.claude/hooks/harness-closeout.mjs` ships (byte for byte, checked by its sha256), still log-only.
3. Enforce (`HARNESS_GUARD_ENFORCE=1`) only by Krish's ruling.

## What it does not do

It reads Claude Code's Bash tool only, so Codex, n8n and GitHub Actions are untouched. It is a tripwire on the obvious shapes and no sandbox: an encoded or indirect command passes it. The fix queue's own wall (no `.github` changes) and the sandboxes stay where they are.

## Tests

`scripts/guard/test-command-guard.mjs`, run by `docs-steward-checks.yml`: every rail fires on its cases and stays quiet on near misses (a download saved to a file, `rm -rf node_modules`, a plain push to main, a force push to a feature branch, a quoted string that only mentions a command). It also checks that the log holds no command text, that only enforce mode denies, and that a broken payload exits 0.

## Which part of the North Star it moves

The first goal and its number: "no AI working for Krish ... needs the same correction twice". A wall that is enforced in code is one no session has to be told again. The number is still unmeasured (U4).

## Rejected

Running OpenHands' security analyzer itself: it needs the SDK, tree-sitter and its event model, and it judges risk for its own confirmation policy rather than this contract's walls.
