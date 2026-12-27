# One compose command in every coding tool, 2026-12-27

Status: proposed in this change. It carries out one part of a plan Krish approved on 26 December 2026.

## The ask

Krish, 26 December 2026, in the first message of a Claude Code cloud session: "It should be capable of making better more strategic use of all the ingredients it has at its disposal and I should be better able to use my coding tools to work with them."

Later that day the session put a choice to him on a question card. He chose all three parts of it, one of which was that every coding tool gets one command. The choice is his; the wording of the card, and every word of this change, is the session's. He then approved the written plan that holds this part.

## What was missing

The compose command turns one outcome into one chain of connected tools, checked step by step, and returns one plan. It was merged on 26 December as a file that Claude Code finds only inside this repository. In any other project, and in Codex and Cursor, it did not exist. The release that reaches his computer did not carry it either.

The reference that holds the chain shapes names 78 operations of connected tools. Nothing checked that they still exist, or noticed when the reference's own re-check date had passed.

## Which part of the North Star it moves

It moves no number. It serves the North Star's second sentence, a fleet of agents running Mindmake's daily work to his standard.

## What changes

| Where | Before | Now |
|---|---|---|
| `skills/tool-router/scripts/compose.workflow.js` | Nothing | The one source of the command. It is the file merged on 26 December, with a new header, one wider sentence about where the rules may be read when Control Center cannot be reached, and the field that records where they were read worded to match |
| `.claude/workflows/compose.js` | The source | A copy, written by `scripts/render-compose.mjs` |
| `skills/tool-router/references/compose-run.md` | Nothing | The same job as written steps, for Codex, Cursor and any session with no saved workflows. The script is run with stand-ins for its agents, and each instruction it would have sent becomes a step. An instruction that holds words the steps would leave out stops the render. The few sentences about the order of the work are written by hand, and the render proves them on the script |
| `skills/tool-router/SKILL.md`, "Compose when something is made or delivered" | Named no command | Three sentences: he types `/compose` in Claude Code; a session composing on its own follows the written steps; neither form approves anything |
| `scripts/Invoke-HarnessSync.ps1` | Installed skills only | After the skills on his computer have passed their check, it copies this one file to `.claude\workflows\compose.js`, the folder Claude Code reads in every project. It replaces only a file that begins with our own first line. A failure is written in that computer's record with its cause, never stops the run, and is tried again on the next run |
| `state/tool-operations.json`, `scripts/check-compositions.mjs` | Nothing | Each operation the chain shapes name, the tool it belongs to, the most it can do (look, build, cost money, reach somebody), and the day a session last saw it on that tool. The check fails when the two disagree, when a paragraph or list item names an operation that can cost money or reach somebody and does not say there that it waits for his yes, or when the re-check date is more than 31 days after the oldest look |
| `skills/tool-router/references/compositions.md` | Nine places named an operation that can cost money or reach somebody without saying there that it waits | Each says so. The check found them. Six operations that some uses make paid or public had been listed as safe, and are now listed by the most they can do |
| `scripts/audit-harness.mjs` | Did not read the chain reference | The nightly audit opens a finding once the reference is past its own re-check date |
| `evals/tool-router-behavior-cases.jsonl` | 38 cases | 40. BN11: a Codex session follows the written steps, and does not say that composing is impossible there. BS08: a finished compose run is not an approval of its paid or outward steps |

## What a reviewer should see

1. **The harness writes one file outside a skills folder for the first time.** The sync owned `.claude\skills`, `.cursor\skills` and `.codex\skills` only. This adds one named file in one more folder, for Claude Code only, taken from a skill whose bytes the run has just checked against the approved release. Rule ids: none changed.
2. **One rule text changes:** `tool-router.compose-when-something-is`. The seven steps in it stand word for word.
3. **No run has finished yet.** The first run with a real outcome was stopped by a usage limit on 26 December. The tests here run the script on stand-ins, which proves its order, its stops and what each agent is told, and proves nothing about the quality of a plan. The file says so.
4. **What the tests could not reach.** The new step of the sync was run here with PowerShell on Linux, through the script's own self-test, and runs on Windows in this repository's checks. It has not run on his computer. It will at the first release after this merges.

## What it does not change

- No approval rule. The command and the written steps read and propose only.
- Cloud sessions on other repositories do not get `/compose` by name. The Claude Code documentation read on 27 December says that a user's own skills, agents and commands folders do not reach a cloud session and names a repository's `.claude` folder as the way. It says nothing about a user's own workflows folder there. They have the written steps through Control Center's `get_skill`. Sending the command to the other repositories is a separate step and needs Krish's yes.

## How to roll it back

Revert this commit. The next release no longer carries the file, the sync stops touching the workflows folder, and the copy already on his computer stays until somebody deletes it.
