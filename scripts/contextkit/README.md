# ContextKit for Codex, Claude Code and Google Antigravity

Install once per OS account and environment. Requires Python 3.10+ with venv and pip or uv, Git, and package download access. Tested on Linux with Python 3.12. On Windows use py instead of python3. Use a trusted directory.

    python3 contextkit.py install

Restart the clients. In Codex CLI open /hooks and review and trust the two ContextKit commands. Review any prompts in the other clients. Managed policies or project overrides may disable rules or hooks. No API key or global shell interception is required.

For new Codex Cloud instances, run the installer in the environment setup chat, then use Save for future chats. Test on a fresh instance. Keep private notes and indexes out of the saved setup. Cloud instructions can also be set in Settings → Personalization → Custom instructions → Codex. Only reference this tool on machines that have it installed.

## What happens

- Global rules guide the agent to request Graphify lookups for unfamiliar code. First lookup builds a private structural graph. On later lookups file metadata changes trigger a rebuild. No semantic LLM indexing. Use only with trusted projects. Temporary source copies and the graph can contain private code. The model sees command output and injected notes.
- Each Git checkout path gets six decisions, one handoff and a snapshot under ~/.contextkit/projects. Branches in the same checkout share them. Moving a checkout changes the key. Reusing a path can reuse old notes. No cross-machine sync.
- The private ContextKit guide loads on demand through the guide command outside managed skills directories. Existing skills are unchanged. Global rules encourage selective loading.
- The run wrapper limits stdout and stderr together, retaining first, diagnostic and last lines and the exit status. It can omit diagnostics. Use raw commands for interactive work, pipelines or exact output.
- Trusted Stop hooks capture branch and tracked changes. SessionStart returns prior notes. Agents write summaries and decisions using explicit commands per instructions. No transcript scraping. Agents can skip instructions. The hooks do not rewrite every command.

Indexing skips hidden paths, common build and vendor directories, ignored untracked files, unsupported extensions and files over 2 MiB. Above 25,000 eligible files or 300 MB use targeted search. Verify important findings in the actual source.

## Check from a Git checkout

    python3 ~/.contextkit/contextkit.py start
    python3 ~/.contextkit/contextkit.py query "a real symbol name"
    python3 ~/.contextkit/contextkit.py run git status --short
    python3 ~/.contextkit/contextkit.py remember "A durable design decision"
    python3 ~/.contextkit/contextkit.py handoff "Result, checks and next step"

Open another client in that same directory to verify recall. Run python3 smoke.py for disposable integration tests including package installation.

## Remove

    python3 ~/.contextkit/contextkit.py uninstall

This removes the managed rules, skill and hook entries. Pre-edit copies are under ~/.contextkit/backup. After uninstall, delete ~/.contextkit if you want to erase the package, notes, backups and indexes. The installer expects JSON settings and stops on invalid JSON. It preserves unrelated keys but may reformat files.

## Harness sync and rollback

Normal Windows harness sync runs the installer in sync mode after updating to the exact origin/main commit. This works even without a new skill release. The local run record reports contextkit as installed, unavailable, install-failed, checkout-mismatch or disabled. A skipped checkout or canary-only run does not install it. Installed means the installer exited successfully. Check hook trust and verify a handoff in each client separately. Other machines need the one-time install above. The installer runs Graphify from a private Python environment. It may download Python packages on first use.

Disable just ContextKit and keep it off through future syncs with the following command. It removes managed entries while keeping data and backups. Uninstall does the same. Run install explicitly to re-enable. For a temporary pause set CONTEXTKIT_DISABLED=1 in the client environment before launching.

    python3 ~/.contextkit/contextkit.py disable

Check output reduction locally with the following command.

    python3 ~/.contextkit/contextkit.py stats

The usage.tsv log stores two numbers per filtered invocation, including graph commands. Stats totals the raw subprocess bytes and the estimated UTF-8 size after filtering, including the wrapper header. Their difference can be negative. These figures exclude model reasoning, tool definitions, graph preparation and follow-up reads. They do not measure billed tokens. No usage report leaves the machine automatically.

## Read-only and unattended clients

A denied private index directory uses Graphify's structural extraction in memory. It runs again for each lookup. The fallback returns up to 16 matching locations or direct neighbours and does not persist an index. It needs no new write grant. Read-only sessions can recover decisions and handoffs. Saving new ones still requires a writable session with permission for the checkout's private state. Stop snapshots depend on the client's trusted hook runner.

For a Linux account with an existing install, compare the installed script with the reviewed main revision before the first run of sync-linux.sh. Schedule that script as the same user under a five-minute timeout. It needs Git, Python, flock and sha256sum. It reads public main over HTTPS, checks for drift against its last installed hash, respects the disabled marker, and records the time, result and source commit in the private last-sync file. A running receipt older than five minutes indicates interruption. To roll back, pause the timer, check the previous script against the original Git revision and run that script with sync. Verify the restored file and client rules before resuming updates. Keep the prior hash until reconciliation.

In headless Antigravity check the final response, tool output and denied_actions even when status is SUCCESS. A command requiring interactive review cannot run in print mode. Do not auto-approve arbitrary commands through the run wrapper.

The PC sync checks a local hold before Claude canaries. A confirmed weekly rejection uses the structured provider reset plus five minutes when available, otherwise a seven-day hold. Expiry only permits the next requested verification. A parity-only run never proves client behaviour. The canary phase stops starting requests after 85 minutes and retains partial results.

## Optional Antigravity checks on Linux

The user can enrol a single absolute executable, agy_safe.py, on a Linux x86-64 account with the matching system Python and Graphify venv, Bubblewrap, Git and GNU timeout. It accepts start, guide, symbol lookups, short plain project notes and a small family of Python checks. The client still controls approval for every other command. No automatic enrolment occurs.

For an authorised install, back up the previous client settings, managed instructions, runner, install hashes and updater. Verify the exact Git revision first. Install agy_safe.py mode 0700 in the private ContextKit directory and record its sha256sum there in installed-agy.sha256. Run test_agy_safe.py with the absolute executable as its only argument. Install the matching sync-linux.sh and run a sync. Configure one anchored command rule for this executable and the permitted arguments only. Keep all unrelated rules, workspace trust, namespace policies and sandbox settings. Never grant general interpreter or shell permissions. Verify real client traces and a denied unrelated command. To withdraw, remove only the added permission, retain the private backups, remove the enrolment marker and sync the client instructions. The normal disabled marker also stops the runner.

Graphify runs in memory. Each check gets a disposable source snapshot with no project mount, private environment or host network. The trusted wrapper exposes only the system interpreter and libraries, plus the Graphify libraries for lookups. It omits hidden paths, linked files, untracked ignored files and generated directories. The Python entry point must be check.py, test.py, tests.py, test_NAME.py or NAME_test.py, optionally below a relative source directory. The isolated runtime supports standard library checks on the copied source. Dependency installs, general build commands, tests needing other data or services and commands outside this grammar still require ordinary review. A sandbox failure never triggers an unrestricted retry.

The Linux updater verifies the enrolled runner's previous hash before replacement and keeps a local copy of the previous version. It does not write permission rules. A successful update is a file receipt. Check for a completed client response, no denied actions and the expected tool results separately.

## Weekly checks without model calls

The optional weekly.py runner checks a previously enrolled account with Python 3.11 or newer. It reads the daily sync receipt and compares the installed code with the local Git blobs used by the daily updater. It reads client settings without running commands from them. It checks CLI versions, instruction size and routing, Codex hook trust, explicit ToolSearch exclusions, actual guide loading, a changed definition, a noisy failing test, separate project histories and three pairs of synthetic hook events. Linux also exercises the enrolled isolated runner and its refusal path. It cannot prove current provider authentication, server-side prompt size or how a model will choose tools. A real client session is separate evidence.

Place the reviewed scripts in the private ContextKit weekly directory. Prepare enrolled.json there with a clients object mapping codex, claude and agy to verified absolute executable paths. On Linux include agy_rule with the SHA-256 digest of the single approved helper rule. On Windows include ssh_host with the existing alphanumeric SSH alias for the other account. Keep this file private. Use the account's own scheduler with normal user permissions and a bounded lifetime. Run Python with -I -B and weekly.py on the primary day. Use --retry on the next day to skip a recent success. Keep daily sync enabled.

The runner only recreates absent ContextKit code or its guide from a verified source. A file appearing during recovery wins. Unknown edits and permission changes stay for review. The daily updater still owns normal installation, including the managed hooks. The disabled marker remains authoritative. A weekly/paused file stops these probes without changing the daily rollout.

Run watch.py once a day in the signed-in Windows session. It reads the local receipt and up to 8 KiB of remote status through noninteractive SSH with host key verification. No model runs. A problem must persist across checks at least 20 hours apart to generate one local Windows alert. A healthy read clears that incident. Keep the review and alert receipts private. The signed-in machine must be available for notification. Check test_weekly.py with Python -I -B before enrolment.
