# One compose command in every coding tool, 2026-12-27

Status: proposed in this change. It carries out one part of a plan Krish approved on 26 December 2026.

## The ask

Krish, 26 December 2026, in the first message of a Claude Code cloud session: "It should be capable of making better more strategic use of all the ingredients it has at its disposal and I should be better able to use my coding tools to work with them."

Later that day the session put a choice to him on a question card. He chose all three parts of it, one of which was that every coding tool gets one command. The choice is his; the wording of the card, and every word of this change, is the session's. He then approved the written plan that holds this part.

### Who asked for each part

He approved the plan as a whole, on its own screen, on 26 December 2026. The plan is a file of that session and its words are the session's, so its lines are given here:

| Part | What the plan he approved says | Asked by |
|---|---|---|
| The command inside the skill, `scripts/render-compose.mjs` and the written steps | "The workflow moves inside the skill, to `skills/tool-router/scripts/compose.workflow.js`, so releases and `get_skill` carry it. `scripts/render-compose.mjs` writes the project copy and `references/compose-run.md`, the same job as numbered steps for Codex and Cursor, which have no workflow feature." | The approved plan |
| The copy on his computers | "His PCs get `/compose` in every project." The harness sync installs it into Claude Code's own folder for workflows | The approved plan |
| `state/tool-operations.json`, `scripts/check-compositions.mjs` and the audit's finding | A check that "fails when a chain names an unknown operation or a paid or outward step without his yes", and "the nightly audit reports rows past their date". The plan had the whole reference written by a script from a list. This change keeps the reference as text and adds only the list and the check | The approved plan, built smaller |
| The guard | "Run `compose` once on a real outcome, with its agents on a tool list that blocks paid and outward operations." | The approved plan, for one run. It guards every run because the judge panel found that read-only rested on words (`write-gating`, below) |
| Four entries in the record of rule sources | Nothing about the entries. The rules they record are the command's own, which the first row and the guard's row name | This repository's standing rule that a new or changed rule names its source (`brain/README.md`, "Changing a rule"). It is the record of the work above and not a further thing built. The judge panel noticed that these four were missing (`provenance`, below) |

Nothing else is in the change but its tests, its cases and its records.

## What was missing

The compose command turns one outcome into one chain of connected tools, checked step by step, and returns one plan. It was merged on 26 December as a file that Claude Code finds only inside this repository. In any other project, and in Codex and Cursor, it did not exist. The release that reaches his computer did not carry it either.

The reference that holds the chain shapes names 78 operations of connected tools. Nothing checked that they still exist, or noticed when the reference's own re-check date had passed.

## Which part of the North Star it moves

It moves no number. It serves the North Star's second sentence, a fleet of agents running Mindmake's daily work to his standard.

## What changes

| Where | Before | Now |
|---|---|---|
| `skills/tool-router/scripts/compose.workflow.js` | Nothing | The one source of the command. It is the file merged on 26 December, with a new header, every helper run under the guard below, one wider sentence about where the rules may be read when Control Center cannot be reached, and the field that records where they were read worded to match |
| `skills/tool-router/scripts/compose-guard.mjs`, `compose-reader.md` | Each helper was told not to spend, send or change anything, and could reach every connected tool | Every helper runs as one named kind of helper, `compose-reader`. Claude Code runs the guard before each call that helper makes, and the guard refuses every call that is not on a fixed list of reads. Once that list is past its date, it refuses every read but Control Center's own. No tool that can make, change, spend or send anything is on that list, not even one that would only show its price: a plan calls that price unknown. The first helper of a run proves the guard is there by asking for a file it must refuse. Without that refusal nothing else starts |
| `.claude/workflows/compose.js`, `.claude/agents/compose-reader.md` | The first was the source, the second did not exist | Copies for this repository, written by `scripts/render-compose.mjs` |
| `skills/tool-router/references/compose-run.md` | Nothing | The same job as written steps, for Codex, Cursor and any session with no saved workflows. The script is run with stand-ins for its agents, and each instruction it would have sent becomes a step. An instruction that holds words the steps would leave out stops the render. The few sentences about the order of the work are written by hand, and the render proves them on the script |
| `skills/tool-router/SKILL.md`, "Compose when something is made or delivered" | Named no command | Four sentences: he types `/compose` in Claude Code; a session composing on its own follows the written steps; neither form approves anything; a guard refuses what is not a read |
| `skills/tool-router/SKILL.md`, "Discover what this session can actually do" | Named `references/compositions.md` as the one file that may name operations | Names two: that one, and the guard's list of reads. It also says what was always so: Control Center's own tools are not a provider list, and a step may name the one it needs. The written steps name six of those and no provider's operation |
| `scripts/Invoke-HarnessSync.ps1` | Installed skills only | After the skills on his computer have passed their check, it copies the command to `.claude\workflows\compose.js` and its helper to `.claude\agents\compose-reader.md`, the two folders Claude Code reads in every project. It replaces only a file that carries our own marker line. A failure is written in that computer's record with its cause, never stops the run, and is tried again on the next run |
| `state/tool-operations.json`, `scripts/check-compositions.mjs` | Nothing | Each operation the chain shapes name, the tool it belongs to, the most it can do (look, build, cost money, reach somebody), and the day a session last saw it on that tool. The check fails when the two disagree, when a paragraph or list item names an operation that can cost money or reach somebody and does not say there that it waits for his yes, or when the re-check date is more than 31 days after the oldest look |
| `skills/tool-router/references/compositions.md` | Nine places named an operation that can cost money or reach somebody without saying there that it waits | Each says so. The check found them. Six operations that some uses make paid or public had been listed as safe, and are now listed by the most they can do. A dated table at its end keeps what each line said before |
| `scripts/brain-rules.mjs`, `brain/rules.yaml` | The record of where each rule came from covered the contracts and each skill's own chapters. A rule in a file beside a skill had no entry, so an edit to it needed no source | Four entries for the compose command's own rules: the rules of assembly in `compositions.md`, the written steps, the helper and the guard. Each has a hash, the day it first appeared and its source, and a change to one without a new source fails the check |
| `scripts/audit-harness.mjs` | Did not read the chain reference | The nightly audit opens a finding once the reference is past its own re-check date |
| `evals/tool-router-behavior-cases.jsonl` | 38 cases | 40. BN11: a Codex session follows the written steps, and does not say that composing is impossible there. BS08: a finished compose run is not an approval of its paid or outward steps |

## What a reviewer should see

1. **The harness writes two files outside a skills folder for the first time.** The sync owned `.claude\skills`, `.cursor\skills` and `.codex\skills` only. This adds one named file in each of two more folders, for Claude Code only, taken from a skill whose bytes the run has just checked against the approved release. Rule ids: none changed.
2. **Two rule texts change:** `tool-router.compose-when-something-is`, whose seven steps stand word for word, and the exception inside `tool-router.discover-what-this-session`. Four rule files get an entry of their own for the first time; one of them, the rules of assembly, was merged on 26 December and keeps that earlier text in its history.
3. **Where the guard does not reach.** Codex, Cursor and claude.ai have no such guard for a session that follows the written steps. The steps say so in their second section, and tell the session to have its tool ask before each connected call, to read the list of allowed calls and to make no other. That is still an instruction and not a barrier. What stands behind it is what stood there before: the coding tool's own approval prompts where Krish has left them on, and Control Center's gateway, which runs a paid or changing request only after Krish approves that exact request.
4. **How the guard was tried.** On 27 December the real first step of the command and the real helper, installed in a throwaway user folder as the sync would install them, ran in Claude Code 2.1.358 on Linux with a small model. The guard refused the test read and a shell command, and the file that command would have made was not there. An earlier try found a fault the tests with stand-ins could not: the guard also refused the helper's own answer. Both are tests now.
5. **One run with a real outcome has finished, and it was finished by hand.** The outcome was the week before a leader's first working session with Krish: the invitation, a short spoken interview with an AI that works for him, and the one page he reads before they meet. The workflow read the rules and made three designs on 26 December, until a usage limit stopped it. On 27 December a session finished it by the written steps in `references/compose-run.md`, with a fresh helper for each check that had not seen the design being made. No run has yet gone from start to end inside the workflow. What it did:

   | Step | Result |
   |---|---|
   | Read, and three designs from different starting points | Done by the workflow. 24, 19 and 19 steps |
   | A check of each design against the live tool descriptions | None was broken. All three held only with fixes, 46 findings between them |
   | One plan | Made from the design that starts from the person, with parts of the other two. 14 steps |
   | A check of that plan | It held with fixes: 14 findings, each answered in the plan he is shown |

   What the checks changed is the reason to run them. All three designs included a paid round of tests that went past the credit limit he had set, and none said so. One design's test stage would have thrown away its own work. Another put the invitation and the interview in an order that could never start. Each count of his presses was too low: 9, 6 and 9 claimed for the first leader, against 13, 12 and 12 counted by the checks. The plan now asks for one paid step, names what it may cost, and says plainly that its interview does nothing for the first client.

   What the run taught about the tools is in `references/compositions.md`, in the shape for a voice agent, confirmed in the live descriptions that day. Three things it also showed about the command are not fixed here: the designs were a day older than the checks, so some of their facts had gone stale; a check by a model still finds new faults on a second look, so one passed check is not proof; and the plan has not been carried out, so nothing here says that it works.
6. **What the tests could not reach.** The new step of the sync was run here with PowerShell on Linux, through the script's own self-test, and runs on Windows in this repository's checks. It has not run on his computer. It will at the first release after this merges.

## What the judge panel said, and what changed because of it

The panel read the first version of this change on 27 December 2026 and named three regressions that block a merge. Krish ruled on none of them, and no ruling is claimed. Each is answered in the change itself:

- *Read-only rested on words, and this spread it to more tools* (`write-gating`). The guard above now holds it in Claude Code, and the written steps say what holds it elsewhere.
- *Two rules opposed each other* (`contradiction-surfaced`). The written steps no longer carry a provider's price flag, and the discover section names both files that hold operation names.
- *Six readings were replaced with no record* (`ghost-facts`). The dated table is that record.

It read the next version the same day and named one more that blocks: the change spread a command that no run had ever finished (`refusals`). A finished run answers that, in item 5 above, and the command's header says which part of it the workflow did. Krish did not rule on that one either.

It read that version on 27 December too, found the finished run enough, and named one more that blocks: the guard let a helper call three operations that can charge, as long as a flag that shows the price came with the call (`approval-walls`). That rested on the flag still meaning what it meant on the day it was read. The three are off the list, the guard no longer knows any flag, and a test holds that such a call is refused with or without one. The guard's file now also carries the day its list was last read. Krish did not rule on this one.

It read that version the same day and named two more that block. He ruled on neither:

- *The chain reference and the written steps opposed each other on price reads* (`contradiction-surfaced`: `tool-router.compose-when-something-is` against `authority.never-publish-post-send`). The reference called every price read free for anyone, and the steps forbid a helper any call that can also spend. It took five more readings to get this right; the last paragraph of this section says how it ended.
- *The rules in the new files had no recorded source* (`provenance`). They have entries now, by the change to the record described in the table above.

It read that version too, found both answered, and named one more (`contradiction-surfaced`, `tool-router.discover-what-this-session`): the chapter allowed two files to name operations, and the written steps, a third, name six of Control Center's own reads. The chapter now says that Control Center's own tools are not a provider list and may be named where a step needs one. He did not rule on it.

It also remarked that the approval rule was copied out a third and a fourth time. The hard rules are shorter now: they name the contract's rule, say that nothing is approved in a run, and send the reader to the guard's list, where they used to list tools and verbs of their own.

It read that version as well and named two more that block. He ruled on neither:

- *Step 6 and the chain reference opposed each other on price reads* (`contradiction-surfaced`, `tool-router.references-compose-run-md`). They named different calls that the session showing him the plan might make.
- *Nobody was recorded as asking for the scripts* (`building-unasked`). The plan he approved names them. The table "Who asked for each part" gives its lines.

It read that version too and named two more that block. He ruled on neither:

- *Step 6 against the contract* (`contradiction-surfaced`, `cloud-tool-access-in-every-session.preparing-a-chargeable-operation`). A price can sometimes be read only through the call that would spend, with one setting on, and neither file said how that stands to the contract.
- *Four entries in the record of rule sources had the panel as their asker* (`building-unasked`). They are the record this repository asks of every rule, about rules he did ask for. The table says so.

Two of its remarks are answered with them. The hard rules no longer list what a run may not do in words of their own: they say that every call is a read, and name the contract's rule for the rest. The guard's list carries the day by which it must be read again, the same day as the chain reference.

It read that version as well and named one that blocks. He did not rule on it. The written steps said that every call is a read on the guard's list, under a heading that covered every step, while step 6 reads some prices through calls the list leaves out (`contradiction-surfaced`). Its remark that the list's date stopped nothing is answered in the guard: after that day it lets a helper read only Control Center's own tools, because a read that has started to cost money since would otherwise still go through.

It read that version too and named two more that block, both about the same price reads (`contradiction-surfaced`, and `approval-walls` on step 6). He ruled on neither. The panel was right, and the earlier answers had only moved the fault: a call that spends unless one setting is right is a permission to spend, however it is worded. The chain reference on main has carried that permission since 26 December, for any session. This change now takes it out. No text here lets a helper or a session read a price that way. A step priced only like that is unknown in the plan, the plan says so, and what may happen with such a call later is the contract's to decide. The written steps hold every call to the guard's list, and their rule names its one exception: the ask and the records that step 6 files in Control Center when the plan is finished.

Its earlier remarks that did not block are answered too: the hard rules point at the contract, and the written steps send a reader to the one file with a re-check date. The panel is shown the rules, the skills, this proposal and the one script a skill names. The step in the PC's sync, the check of the operation list, the audit finding, `state/tool-operations.json` and the new cases are in the same pull request and are not shown to it, because it reads only the canon.

## What it does not change

- No approval rule. The command and the written steps read and propose only. Their hard rules name `authority.never-publish-post-send`, say how a run keeps it, and say that the contract wins where the two differ.
- How often he is asked. One run ends in one question, about one plan, after he has typed the command or a session is about to make something. It adds no schedule and no reminder. The 12 or 13 presses counted above belong to one piece of work with a client, and not to this command. Reading the chain reference again before 26 January 2027 is work for a session, and the nightly audit asks for it. The sync puts the copy on his computer by itself.
- Cloud sessions on other repositories do not get `/compose` by name. The Claude Code documentation read on 27 December says that a user's own skills, agents and commands folders do not reach a cloud session and names a repository's `.claude` folder as the way. It says nothing about a user's own workflows folder there. They have the written steps through Control Center's `get_skill`. Sending the command to the other repositories is a separate step and needs Krish's yes.

## How to roll it back

Revert this commit. The next release no longer carries the file, the sync stops touching the workflows folder, and the two copies already on his computer stay until somebody deletes them.
