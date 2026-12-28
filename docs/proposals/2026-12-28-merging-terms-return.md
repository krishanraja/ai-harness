# The merging terms come back, read by the judge panel, 2026-12-28

Status: ruled. Krish gave the instructions below on 28 December 2026. This file holds the terms as they are in force. `docs/proposals/2026-12-28-everything-merges-itself.md` holds the reasons and the details, and where the two differ, this one counts.

## Krish's words

On 28 December 2026, in a cloud session:

- "i want EVERYTHING to merge PRs automatically always". He had asked for the same on 18 November, 24 November and 7 December.
- "yes, take it out and put it back through the panel". The session had told him that a mistake of its own put the first version on main without a pull request, and had asked whether it might take the terms out and bring them back corrected, in a pull request that the panel reads. Pull request 483 took them out.
- "yes to all, merge all to main now". This was his answer, after the panel's last reading of pull request 486, to the question: "May I record your yes as overruling both objections, so that the merging rules go into `ai-harness` and the corrections stay?" He had been told what the two objections were. One: a merge that would publish, send or spend waits for him only if it carries the label `keep`, and if a session forgets the label the merge goes through, in his personal projects too. Two: some corrections to the rules and skills reached main before the panel had read them.

## The terms

They are in `contract/krish-operating-contract.md`, Authority.

1. internal-auditor's merger, a program that goes round Krish's projects every hour and joins finished pull requests to their main code, covers every project he owns. In a project off the map, which means one that the registry leaves out, calls personal or calls dormant, it merges, or updates a branch that is merely behind, and does nothing else.
2. In a fleet project other than ai-harness, a pull request that conflicts with the main code gets a repair ticket, as one with a failing check already does.
3. Outside ai-harness, the check on session notes does not hold a pull request when its only complaint is an exact copy of a file that ai-harness's main approves.
4. A session marks a finished pull request ready. A draft is for unfinished work only, and says what is missing. The shared rules (`contract/templates/canon-block.md`) already say that no session asks him to merge a finished one, so the contract does not repeat it.

ai-harness keeps its own merge program and this panel. Failing code never merges, and nor does a pull request from a stranger or from a copy that somebody else owns.

The words are shorter than in the first version. Its sentence about two more labels, `do-not-merge` and `wip`, is gone from the contract, and nothing about those labels changes: the merge programs here (`HOLD_LABELS` in `scripts/merge-bot-prs.mjs`) and internal-auditor's merger still leave such a pull request alone. The merge jobs that some projects have of their own read `keep` only, so `keep` is the one label the contract tells a session to use.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week. He has given this one four times, and programs now carry it out in every project. It serves the goal that the North Star here names, "Mindmake runs from day to day without him". None of the five jobs in his Ikigai is about joining finished work to a project, so this file claims none of them.

## The merge that publishes, sends or spends

That one stays his decision, in every project. No program can tell from a pull request what its merge would publish, so the hold is a label. Whoever opens such a pull request for him, a session or a bot, puts `keep` on it as it opens it. The mergers take only what he or his bots opened, so somebody is always there to do that. Four programs read the label: internal-auditor's merger, the two merge programs here, and the merge jobs that some projects have of their own. One of the two here, `scripts/reconcile-repository-admin.mjs`, read no label until now, and a test holds that it does.

This is a limit that a person should know. If a session forgets the label, the merge goes through. That was already so in every fleet project since 24 November, and term 1 makes it so in the projects off the map too. A project whose site is rebuilt from its main code is rebuilt after such a merge. His word for the reach is "EVERYTHING".

## How the first version reached main

At 16:21 UTC on 28 December a session tested the change by running every step of the workflows on a copy. One step pushes to main, and git on that machine was signed in. Pull request 484 closes that hole: a step that pushes now stops anywhere but on GitHub's own machines, and a test on every pull request refuses one that does not. The terms return only after it.

internal-auditor's code for the terms merged at 16:34 UTC, in its pull request 147. It does nothing until it finds the sentence that opens term 1 on this repository's main. So this text is the switch, and the panel's pass turns it on.

## The corrections that stayed on main

Pull request 483 took out the terms and left the corrections that agree with rulings already in force. The panel never saw those as a change. Here is every one of them in the rules and skills, so that it can judge them now. The rest of each sentence is as it was.

| File | It said | It says |
|---|---|---|
| `contract/krish-operating-contract.md` | a pull request in any other repository "waits for Krish's merge unless it meets every condition" of an approval he gave in advance | it "merges itself once it meets every condition", "and never before" |
| `contract/skill-routing-contract.md` | elsewhere "a named human merges or closes" a change request | in his other repositories "it merges itself on the operating contract's terms" |
| `contract/templates/canon-block.md` | he is asked for "a merge" | he is asked for "a merge that publishes", and "no session asks him to merge a finished one" |
| `adapters/cloud/account-routing.md` | "a merge" | "a merge that publishes" |
| `contract/learning-policy.yaml` | "merged by a person" | "it merges itself once green" |
| `contract/learning-policy.yaml` | "open change requests included" | "and change requests open at once" |
| `brain/README.md` | "a person merges" | "judged like any other" |
| `skills/ctrl-capture/SKILL.md` and `leaves/weekly.md` | what the owner merged shows what the owner prefers | only a merge made by hand does: "An automatic merge is no evidence of what the owner prefers" |
| `skills/ctrl-capture/SKILL.md` and `leaves/weekly.md` | "The owner's merge" is acceptance | "The merge" is acceptance |
| `skills/ctrl-capture/SKILL.md` | elsewhere a named human merges it | that holds in anyone else's repository; in his, it merges itself on the contract's terms |
| `skills/krish-voice/SKILL.md` and `skills/krish-design/SKILL.md` | his approved taste rules change "only by a pull request he merges" | "Only he approves one, on the board or in Control Center, and a merged pull request never does" |
| `references/approved-taste.md` in both of those skills | rules arrive "only by a pull request he merges" | the last arrived on 13 November and no more are sent, because the file is public (Ruling, Krish, 2026-12-07) |
| `skills/krish-voice/references/inspiration-writers.md` | a writer is added "only by a pull request Krish merges" | "only on Krish's yes", and the pull request stays a draft until then |
| `skills/mindmake/references/brand-profile.md` | proposed, and changes "only by a pull request Krish merges" | approved by him on 18 November, and changes "only when Krish has said so"; the pull request stays a draft until then |
| `skills/ux-testing-agent/SKILL.md` | code approval does not authorise a merge | a finished pull request in his repository merges itself, so the skill never asks him for that merge; `keep` holds one when he said to hold the release or when the merge would publish, send or spend |

To read them whole: `git diff b59263a3 21f72c2b -- contract skills brain adapters`.

## The earlier limits it replaces

- `docs/proposals/2026-11-24-auditor-merges-the-fleet.md` limited the merger to fleet projects.
- `docs/proposals/2026-12-07-every-pull-request-merges-itself.md` said that a conflict, and any failed check, holds a pull request. Both still do, apart from terms 2 and 3.

Each says so at the limit itself.

## What the panel said, and what was done

It read two earlier versions, in pull request 484 before that one became the guard alone.

- *Older limits still read as current.* Repaired, as above.
- *The rule list names one proposal by two fingerprints.* `docs/proposals/2026-12-28-everything-merges-itself.md` is back byte for byte, so the fingerprint that ten rows of the list give for that file matches it again. The rule on merging cites this file.
- *The guard on steps that push was put off, and the corrections went unread.* The guard came first, and the table above shows the corrections.
- *A claim about control-center had no source.* It is out.
- *The comment above the panel's criteria lost its source.* That comment is no longer changed.
- *Nobody would label a merge that publishes in a project off the map.* The contract now says who does it and when. The panel then said that such a label is an agent watching its own work. The section above says what the label can do and what it cannot.

## What it costs

1,702 characters in the operating contract, which every session reads. No model is called and nothing is spent.

## Rollback

Take the terms out of the contract again. internal-auditor's merger reads them on main every hour, so the wider reach ends when the words do.
