Status: Added `.claude/hooks/harness-command-guard.mjs`, a log-only PreToolUse guard on Bash with five rails (fetch-to-exec, raw-disk-op, catastrophic-delete, force-push-main, send-endpoint), wired into ai-harness's own settings, with tests in `scripts/guard/test-command-guard.mjs` run by docs-steward-checks. Proposal: docs/proposals/2026-12-21-command-guard.md.
Next: after a week of ai-harness sessions, read ~/.claude/harness-command-guard.jsonl for false matches before shipping it to the fleet.
North Star check (2026-12-21): holds.
