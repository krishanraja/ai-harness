# Every finished pull request merges itself, and no session asks Krish to merge one, 2026-12-28

Status: ruled, and not in force. The text it describes is out of the operating contract until the judge panel has read it (Ruling, Krish, 2026-12-28; docs/proposals/2026-12-28-merging-rules-back-out.md). Krish gave the instruction below on 28 December 2026. The terms under "What changes" are how the session that wrote this carries it out.

## Krish's words

Krish, 28 December 2026, in a cloud session: "i want EVERYTHING to merge PRs automatically always".

Ruling (Krish, 2026-12-28): i want EVERYTHING to merge PRs automatically always

He had said the same on 18 November ("ai-harness always needs to auto merge, 100% of the time"), on 24 November ("All repos should also be auto merge") and on 7 December ("I want ALL PRs in ALL sessions to merge automatically", then "across ALL repos").

## What was true when he said it

A pull request is a finished piece of work that waits to be joined to a project's main code. Two programs already join them without him. One works in this repository, `scripts/merge-bot-prs.mjs`, and it waits for the judge panel. The other is internal-auditor's merger, which goes round the other projects every hour. Four things still left finished work waiting:

1. internal-auditor's merger skipped every project off the map, which means a project that the registry in `state/fleet.yaml` marks as excluded, personal or dormant, or that internal-auditor keeps on a private list of its own.
2. The check on session notes refuses any session that changes one of the two files ai-harness's publisher delivers to other projects. In a project the publisher skips, a session has to bring those files itself, so an exact copy of the approved file was refused for ever.
3. A pull request with a failing check got a ticket, and a program repaired it. A pull request that conflicted with the main code was only named in a log. That was so for content-engine 1164 from 17 to 21 December and for 1175 on 20 December. On 28 December it was so for content-engine 1266 and control-center 1308.
4. Sessions still asked him whether they might merge.

control-center 1308 shows how the third one happens. It carries the shared rules to that project and was opened at 00:15 UTC on 28 December. At 00:45 pull request 1309 changed one test on the main code. At 03:27 internal-auditor's fix queue repaired the same test on 1308's own branch, in different words, so the two sides no longer fitted together. The program here never rebuilds a branch that holds other files, and no other program repaired conflicts, so nothing could move it.

## What a person will see

Krish is no longer asked to merge finished work in any of his projects. A pull request that is still open has a reason a person can read. The usual ones are these: a check failed or is still running; it conflicts, and in a fleet repository other than ai-harness it has or will get a repair ticket; it is a draft that says what is missing; somebody put a hold label on it; somebody other than Krish or his bots opened it; or merging it would itself publish, send, post or spend. In a project off the map, a finished pull request joins the main code by itself and nothing else there changes.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week. This one he has given four times. It is now written as a term that programs carry out, and as a rule about what no session asks him. Whether it stops coming back will show in that number, which is not measured at the moment.

## What changes

- `contract/krish-operating-contract.md`, Authority. The item on merging gains four terms and restates one older rule, and the sentence that said a pull request elsewhere "waits for Krish's merge unless" it meets a condition now says that it merges itself once it meets every condition, and never before.
  - internal-auditor's merger covers every other repository he owns, those off the map included. ai-harness is not one of them and keeps its own judged merge program. In a project off the map it only merges, and updates a branch that is merely behind. A repository whose name starts `personal-` is always off the map. Any other one that the registry has not placed yet counts as a fleet repository, and is worked in full.
  - In a fleet repository other than ai-harness, a pull request that conflicts gets a fix ticket as a failing one does. The repair merges the default branch into that pull request's own branch.
  - Outside ai-harness, a pull request is not held by the session note check when three things are all true: that is its only failed check, the check's only complaint is that a file the publisher delivers was changed, and each such file is byte for byte the one this repository's main approves.
  - A session never asks him whether a finished pull request may merge. A draft is only for unfinished work, and says what is missing.
  - The older rule: a merge that would itself publish a post, send a message or spend money is still his decision. A project's own deploy is not such a merge, because he approved those in advance. The session puts the `keep` label on a pull request that is, because the merger cannot tell by itself what a merge would publish. The sentence that approves other merges in advance, with the deploy that follows, stands right after this rule, so it now says that it never covers a merge this rule keeps for him.
  - The contract now says which label to use. `keep` holds a pull request everywhere. internal-auditor's merger and the merge program here also obey `do-not-merge` and `wip`, and the merge jobs that some projects have of their own read `keep` alone.
- `contract/templates/canon-block.md`, the shared rules every project carries. The sentence on merging says that no session asks him to merge a finished one. The list of asks that go on his actions list now says "a merge that publishes" where it said "a merge". `adapters/cloud/account-routing.md` has the same list and the same change.
- The weekly summary this repository writes for him (`scripts/digest.mjs`, `scripts/merge-bot-prs.mjs` and `scripts/steward-housekeeping.mjs`). It said that the pull requests it lists waited on him, and it offered him finished change requests to merge. Pull requests that are still open are now listed in its text only, and a week in which nothing else needs him sends him nothing. It asks him about a pull request only when the `keep` label holds it, and says that the label is the reason. It reads only the projects that receive the shared rules, and leaves out the branches that this repository's own programs open there. So the route for every pull request held this way is his actions list, and the shared rules already tell a session to put a merge that publishes on it.
- Control Center reads the same summary and could put "Merge the harness change" on his list. It finds no finished change request there any more, so it stops asking. The code that made those items still stands in control-center and now has nothing to do.
- Sentences elsewhere that told a session to wait for his merge are corrected: `contract/skill-routing-contract.md`, `contract/learning-policy.yaml`, `brain/README.md`, `docs/QUALITY_MANUAL.md`, the skills `ctrl-capture` and `ux-testing-agent`, two workflow files, and the comments above the judge panel's criteria in `brain/benches`. No criterion changes.
- `ctrl-capture`, the skill that learns from corrections, counted what the owner merged as a sign of what the owner prefers. It now counts only a merge made by hand, and says that an automatic merge is no evidence. One test case is added for this.
- Six sentences that said a file changes only when he merges a pull request now say what does protect it. They are in `skills/krish-voice` (three), `skills/krish-design` (two) and `skills/mindmake/references/brand-profile.md`. Each approved taste rule is one he approved himself, on the board or in Control Center. The two public files of those rules now say that the last ones arrived on 13 November and that no more are sent: on 7 December he had the pull request with more of them closed, "now and in future". The list of writers he admires and the brand profile change only after he has said so, and a pull request for either stays a draft until then. The brand profile also said that it was only proposed; he approved it on 18 November, and it now says that. No taste rule and no brand fact changes. Each of the three skills gains one test case for this. `scripts/test-skill-optimiser.mjs` had the old number of cases written into one of its checks, and now counts them.
- Text that programs write is corrected in `scripts/open-changes.mjs`, `scripts/draft-harness-changes.mjs`, `scripts/steward/run-central.mjs` and the instructions in `.github/workflows/harness-steward.yml`. Each said that a pull request waits for Krish, a named person or a review. Each now says that it is a draft until its checks pass, and here the judge panel too, and that it then merges itself.
- `scripts/repository-reviews.mjs` still says that merging as the owner accepts the proposal. It is left as it is. The program that acts on such a merge checks that the owner's account made it, and both merge programs work from that account. Somebody has to decide whether an automatic merge still means that he accepted the proposal. These places hold the same question and are left as well: `docs/harness/repository-administration.md`, `docs/harness/repository-measurements.md`, `architecture/HARNESS_EVENT_ENVELOPE.md`, `brain/README.md`, `skills/harness-maintainer/references/reconciliation-and-release-evidence.md`, the entry on the brain in `docs/QUALITY_MANUAL.md`, the checks in `scripts/lib/learning-evidence.mjs` and `scripts/lib/repository-measurements.mjs`, and a comment in `scripts/validate-repository-brain.mjs`.
- `scripts/test-merge-text.mjs` is new. It holds the three sentences that internal-auditor's running code reads word for word, the terms above, and that no live text says again that a finished pull request waits for a person to merge it.

A repair of conflicts in this repository was built with this change and taken out again before it was finished. internal-auditor's repair joins the two sides on the pull request's own branch with an ordinary merge commit, so nothing needs to be overwritten, and one way of repairing a conflict is easier to trust than two. The program here still holds a branch that carries the shared rules and other files too, and internal-auditor's merger merges it once it is green and has no conflict.

The code for the first three terms belongs in internal-auditor, in a change of its own, which is merged before this one and does nothing until this text is on main. Its merger reads this contract on main every hour. The visits to projects off the map, the tickets for conflicts and the exception for the session note check all start with one sentence here, the one that begins "The same merger covers every other repository Krish owns".

The merger leaves out a repository that is a copy (a fork) of somebody else's project. Krish owns no such copy today.

## The earlier limits it replaces

- `docs/proposals/2026-11-24-auditor-merges-the-fleet.md` limited the merger to fleet repositories. That limit goes, for merging alone.
- `docs/proposals/2026-12-07-every-pull-request-merges-itself.md` said that a conflict holds a pull request. It still does, and in a fleet repository it now also gets a repair ticket.
- The same file said that a failed check holds a pull request. That stands, with the one exception for the session note check above.

## What it does not change

- Failing code never merges. The one failed check that no longer holds a pull request is the session note check, on the terms above, and that check reads notes and lists of files, never code.
- A draft still means unfinished. The label `keep` still holds a pull request everywhere, and both central merge programs still leave one labelled `do-not-merge` or `wip`.
- A pull request opened by a stranger, or from a copy of a repository that somebody else owns, is never merged.
- A merge that would itself publish, send, post or spend is still his decision.
- ai-harness keeps its own merge program and its judge panel.
- In a project off the map the merger files no ticket, posts no comment and closes nothing. Its log names the repository and the number, and never a title.
- The check on session notes keeps its exact bytes. Krish approved the version whose fingerprint begins 1d3277ca, and a new version would need a new yes. That is why the exception is in the merger's terms and the check is as it was.
- Files that hold his own choices, such as his approved taste rules and his brand profile, still change only when he has said so. Each of those files says this itself. It is a decision about the words, and it comes before the pull request is finished.

## My reading, not his words

His sentence has no exceptions. The exceptions above are older rulings of his, or follow from them: a failing check, a draft and a hold label were kept on 7 December, and publishing, sending and spending have their own rule in the contract. Using the `keep` label to hold a pull request whose merge would publish is this session's way of keeping that rule. If he meant to lift one of these too, his reading wins.

## What it costs

2,129 characters in what every session reads, as `scripts/context-budget.mjs` counts them. 76 of those are in the shared rules that every project carries. No model is called and nothing is spent.

## Rollback

Put back the earlier wording of the contract and the shared rules. internal-auditor's merger reads its terms from this contract on main, so the wider reach ends when the wording does. The change to the weekly summary can be undone alone.
