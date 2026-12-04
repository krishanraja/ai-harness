# Commands for Krish are Windows PowerShell, in krish-principles, 2026-12-04

Ruling (Krish, 2026-12-04): every command an AI gives Krish to run on his own machine is Windows PowerShell; he uses PowerShell only.

## Source

On 2026-12-04 a cloud session gave Krish commands to mint his onboarding links and find his local checkout. It wrote them for bash and macOS:

- `cd tools/intake && vercel link`;
- `mdfind`;
- `find … 2>/dev/null`.

He pasted back three PowerShell errors:

- `&&` is not a valid statement separator;
- `mdfind` is not recognised;
- `2>/dev/null` became a path, `C:\dev\null`.

His words: "why can't you ever recall from the 24732975437563485345 times you've made this error? You know i ONLY use powershell?"

The first error names the version: Windows PowerShell 5.1 rejects `&&` as a statement separator, while PowerShell 7 accepts it. So the line says 5.1.

The session recorded it as harness observation 421 (Control Center `record_harness_observation`, inbox id 421) and asked whether to fix it in the harness. He said yes.

## Why it repeats

Nothing loaded in a session says what shell Krish types into.

- **krish-build, "Environment truth".** It tells an agent to check its own shell live, and not to force PowerShell or bash from an older success. That rule is right for the agent's own commands. A cloud session cannot inspect Krish's terminal, so it guessed, and it guessed bash.
- **The correction never stuck.** It lived only in chat windows, so every new session met the gap again.

## Change

`skills/krish-principles/SKILL.md`, "Working with Krish", gains one line after **Tools**.

- **The rule.** Commands for Krish are Windows PowerShell 5.1, in a block tagged `powershell`.
- **The habits that broke this time:**
  - one command per block;
  - no `&&`;
  - no `2>/dev/null`;
  - `Get-ChildItem` to find a file;
  - Windows paths;
  - `vercel.cmd` or `npm.cmd`, so PowerShell does not drop a `--` argument.
- **The limit.** The line covers only what he types. The agent's own shell stays a live check. krish-build "Environment truth" gains one sentence pointing to this line, so a reader arriving from the build chain sees the carve-out too.

krish-principles is the right home because every surface loads it before substantive work, through `get_skill` or the installed copy. That covers Claude, Codex and Cursor in every repository.

## What this moves

It moves the North Star's first part: a correction Krish has given many times is learned once, in the harness, and shipped everywhere.

The canary to watch is simple. The next time a session hands him a local command, it is PowerShell on the first try.
