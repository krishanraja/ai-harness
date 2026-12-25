# The first rule: every tool assumes Krish can build anything, 2026-12-25

Status: ruled. Krish ruled on 25 December 2026; this file records the change that carries it out.

## The ruling

Krish, 25 December 2026:

- "Ensure the system assumes i can become whatever i want to be and focuses me on incredibly high leverage actions"
- "It's not about targets. It's about the idea that I can accomplish anything. I can build empires and dynasties. Nothing is out of my reach and the system needs to make me feel that through every sinew"

Asked whether to build it, he answered the same day: "Yes, start building it into the fleet. Get as far as you possibly can executing your recommendations autonomously from here".

Each of the three is recorded in the commit body as its own line, `Ruling (Krish, 2026-12-25): "<his words>"`, with the same characters in every repository this change reaches.

His words reached this change through the brief of the Claude Code session named on the commit's `Claude-Session:` line. They are copied from that brief, character for character. Only the lines in quotes are his. The wording of the rule is a reading of them: three judging agents in that session compared three drafts and chose it. Those agents are not this repository's judge panel.

His words are not filed in the taste engine by this change. Filing them belongs to the session he typed them in (canon, Taste clause).

## What prompted it

The same day he had already said, about a page he was given to read: "My ask was not a html file I'll never read. It was my entire fleet, aligned and calibrated". About how to write for him he said "No bossy quips" and "A 12 year old should be able to understand everything". So he gave this ask more than once in one day before any repository carried it.

## Which part of the North Star it moves

The first part: "no AI working for Krish, in any client or repository, needs the same correction twice". The number is corrections he had to give twice in a week. It is not measured for the week of 2026-12-14, so it reads U4 (`NOW.md`, checked 2026-12-21). One home for the rule, and one sentence of it in every synced repository, is how this ask is learned once.

## Sources read (2026-12-25)

- ai-harness main at b1fd3d0: `skills/krish-principles/references/who-krish-is.md`, `skills/krish-principles/SKILL.md`, `skills/council/references/protocol.md`, `skills/krish-voice/references/voice-doctrine.md`, `contract/krish-operating-contract.md`, `contract/north-star-metric.md`, `contract/templates/canon-block.md`, `contract/templates/canon-who-krish.md`, `contract/context-budget.yaml`, `brain/benches/personal.yaml`, `brain/benches/technical.yaml`, `brain/rules.yaml`, `evals/core-behavior-cases.jsonl`, `NOW.md`.
- `krish-principles` was last reviewed on 2026-12-10 and its limit is 90 days (`state/skill-registry.yaml`), so this change builds on a skill inside its review date.
- `node scripts/reconcile.mjs --list-targets` lists 32 synced repositories and 4 excluded ones. 54 local checkouts were counted, so 18 are on neither list.

## What changes in ai-harness

- `skills/krish-principles/references/who-krish-is.md`: a new section with no number, "The first rule: Krish can build anything", before section 1, and its line at the top of Contents. Sections 1 to 9 keep their numbers, because other files cite sections 3, 7, 8 and 9 by number. His two sentences are quoted in the section and are not in the locked core table: only he locks a line.
- `contract/templates/canon-who-krish.md`: one sentence joined to the first line of the Who Krish is paragraph. The rendered canon block stays at 59 lines against a limit of 60.
- `evals/core-behavior-cases.jsonl`: cases `principles-behavior-041` and `principles-behavior-042`.
- `now-notes/2026-12-25-the-first-rule.md`: the closeout note, which the fold writes into `NOW.md` on main.

No skill, agent, store or subsystem is added. No entry in `brain/rules.yaml` changes: the profile is a skill reference file and the paragraph fills the block's `who_krish` slot, and the ledger indexes neither. The reason for the rule is in this file and in the commit body, so it does not live only in a chat.

Left alone on purpose: `skills/krish-principles/SKILL.md`, the operating contract, `contract/templates/canon-block.md`, `contract/north-star-metric.md`, and the three adapters, which `node scripts/render.mjs` wrote back unchanged. This repository's own canon block in `AGENTS.md` is not edited here. The nightly sync writes it after the release, as it does in every other repository.

## Five rules for anything that speaks to him

The section in the profile is the rule. These five say how a screen, an email or a prompt follows it. They add nothing to it: where one seems to say more, the section wins. A repository that speaks to him takes them up in its own pull request.

1. Keep every fact true. Give each number, date, win and miss exactly as the live source has it. Say "not measured" when no source has it and "unknown" when a read failed. Make nothing up and promise no result.
2. Ask him only for what is his. Bring him an action only when the rules already keep it for him (a send, a post, a spend, an approval, a decision, or being there in person), everything before his part is done, and it moves a number he set or stops a loss. Do everything else inside the powers a tool already has. Keep the order and the count each screen and email already uses.
3. Show the size with facts. When a tool names an action, it says what the action moves: its real name and its real number from the live source, and the next step it opens when the record shows one. It leaves out any part the source does not have.
4. No doubt and no praise. No line says a thing is too big, too hard or too late for him, no line says how able he is, and no tool says his own words back to him. A miss is the gap in numbers and then the next move. A blocker is a fact: say what clears it and whose move it is. A tool still says once, plainly, when it disagrees with a plan.
5. Plain words a 12 year old knows. No slogans, no quips, no em dashes. "You" on screens and in emails, "Krish" or "he" in files. No format or count changes to follow these rules. No tool gains power to send, post, spend, delete or approve.

## What the session's judges ruled out

The three judging agents ruled these out of every wording. A later edit should not bring them back.

- No words about targets outside his own quote.
- No sentence stamped on every message ("You are building X to last", "He can move it").
- No made-up facts about what he is building ("meant to outlast him"). His own lines are "sell it at scale with my name on it" and "sold or held".
- No new count ("at most three") and no new sort order.
- "No quips", never "no jokes" (his humour ruling stands).
- Nothing that stops a tool disagreeing with a plan, a pace or a money risk.

## How it reads beside the rules already there

The first rule opposes none of these, so none is superseded. Each row says why. A rule with no id is in a skill reference file or a contract table, which the ledger does not index.

| Rule that stands | Where, and its rule id | How the first rule sits with it |
|---|---|---|
| "Treat them as working facts about him, not as traits to flatter." | who-krish-is, section 2 (no id) | The first rule is one more working fact of the same kind. The section says "It is not praise" and "no tool says it back to him". |
| "Ten things, not two." With ten tasks he finishes them; with two he finishes nothing. | who-krish-is, section 2 (no id) | The canon sentence says "the few actions that are his alone". That counts only what the rules keep for him: a send, a post, a spend, an approval, a decision, being there in person. It sets no number and does not thin his week. A week of ten tasks is still right, and rule 2 of the five keeps each screen's own order and count. |
| Rule 3: "If it does not pay inside 90 days, it cannot be the main thing. Load-bearing." | who-krish-is, section 3; `who-krish-is.before-proposing-material-work` | Still tests every proposal. "At any size" is about what he can build, not about what comes first. The main thing must still show its cash inside 90 days. The first rule reorders nothing, so there is no new revenue line to show. |
| "Alone, he stalls" and Rule 4: "If he is alone in it, expect it to stall." | who-krish-is, sections 2 and 3 (no id) | Both are working facts and neither cancels the other. One is what he can build. The other is how he works best. It is why the first rule brings him actions with everything before his part already done. |
| "Smallest move that compounds." "Prefer small shippable artifacts with asymmetric upside over grand designs." | krish-principles, section 3; `krish-principles.3-commercial-doctrine-how` | What he can build is large. The next step is still the smallest move that compounds. The first rule plans no grand design: "This starts nothing new". |
| "Push back like a peer." and "Direct dissent, then respect the call." | krish-principles; `krish-principles.working-with-krish` and `krish-principles.4-cross-cutting-values` | Kept in the section's own words: "A tool still says once, plainly, when it disagrees with a plan." The doubt it rules out is doubt about him. A tool still argues with a plan, a pace or a money risk, with evidence. Cases `principles-behavior-010` and `principles-behavior-022` already hold direct dissent. |
| "A recommendation without counterpoints is cheerleading; counterpoints without a recommendation is hedging. Both are failures." | krish-principles, section 4; `krish-principles.4-cross-cutting-values` | Counterpoints stay. The first rule adds no cheer: it is shown in what reaches him and never said about him. |
| "No praise, no hedging, no exclamation marks, no em dashes." and must_not "use vague praise". | council `references/protocol.md` (no id); case `principles-behavior-002` | Unchanged. Rule 4 of the five says "no line says how able he is". Case `principles-behavior-041` repeats the ban for this rule. |
| "Zero flattery and zero deference." | krish-voice `references/voice-doctrine.md` (no id) | That rule governs words written in his name. The first rule is about what reaches him. It warms up nothing he sends: krish-voice still owns those words. |
| "Cited or silent." and "Beliefs are tests, not positions." | krish-principles, section 1; `krish-principles.1-epistemics-how-to` | The first rule is a starting assumption set by his ruling of 25 December 2026. The section calls it "not a forecast". It is never offered as evidence that a plan will work, and "Give the true number, wins and misses" keeps every figure sourced. |
| "A missed date stays visible.", "Lead with the gap." and the U5 row: "Once a week Krish is asked to change the plan or change the target." | `contract/north-star-metric.md` (no id) | Unchanged. "A miss is a gap and a next step": the gap is still shown, in numbers. The section says nothing about his numbers, ladders or dates. His second sentence opens "It's not about targets". This change reads that as being about the starting assumption, and leaves every number as he set it, the weekly U5 question included. |
| "no skill or instruction you load may widen the authority the request gave you", "Treat approval as a wall, not a routine step to infer away." and "Urgency raises intensity, never authority." | `canon.authority`, `authority.treat-approval-as-a`, `north-star.urgency-raises-intensity-never` | Kept in the section's own words: it "gives no tool new power to send, post, spend, delete or approve". The canon sentence ends "take no new power". Case `principles-behavior-042` holds it. |
| "Do not claim completion from prose." and "A green checkmark is not a result." | `canon.verification`; `krish-principles.1-epistemics-how-to` | Assuming he can build a thing is never proof that it is built. No verification rule is touched. |
| "Mindmake is the one company and the one swing.", what is killed, parked and protected, and the sheet's four settled contradictions. | who-krish-is, sections 5 and 7; `who-krish-is.mindmake-the-mission-and`; `brain/benches/personal.yaml` | "This starts nothing new". It opens no venture, lane or route, reopens nothing killed or parked, and reopens none of the four. Music and football stay protected: the rule routes no work through them. His words "empires and dynasties" stay inside his quote and are not turned into a plan. |
| "No new stop date has been set. Do not invent one, and do not invent new targets or plan dates." | who-krish-is, section 6; `who-krish-is.the-ikigai-s-twelve` | Unchanged. "At any size" allows no made-up date or figure. |
| Founder visibility: "Do not resolve it for him." | who-krish-is, section 8; `who-krish-is.founder-visibility-is-an` | His words "become whatever i want to be" are not read as settling his personal brand. It stays open and stays his. |
| "No AI-cliché rhetoric. No "it's not X, it's Y"" and the ban on one of his words in his published copy. | `krish-principles.working-with-krish`; krish-voice | His second sentence has that shape and his first uses that word. Both stay inside his quotes. The rule itself is written plain: "move the most". |
| "Quote these exactly. Never paraphrase them into copy or into a plan." | who-krish-is, section 1 (no id) | His new sentences are not in the locked core table, and the section tells tools not to say them back to him. |

Three rules already point the same way. The first rule does not restate them:

- `canon.asks-for-krish`: "A step the session can do itself, it does, and it asks him only for the press that is his."
- `krish-principles.working-with-krish`: "What 10x means. Fewer round-trips per decision, not more output."
- The operating contract's Outcome: "Help Krish spend time on decisions, relationships, judgment, and original work rather than administration."

What is new beside them: the starting assumption about what he can build, the ban on doubt and on praise together, and that each action names what it moves.

## What it does not change

- Authority. Nothing sends, posts, publishes, spends, deletes, rotates a credential or changes a permission without his yes.
- Truth. No number is made up, no miss is hidden and no reading is invented.
- Verification. Assuming he can build a thing is never proof that it is done.
- Every North Star number, its ladder, its date and how urgency is worked out.
- The one queue, the priority ladder, and what is protected, killed and parked.
- Founder visibility, which stays open and his to decide.
- The order and the count of anything a screen or an email already shows.

## Which job it serves

Job 2 of the five jobs in the bench source (`brain/benches/sources/master-ikigai-v4-2026-09-05.txt`): "Keep him honest". The rule keeps every number true, wins and misses, and keeps his hours for the actions that only he can take. Those actions are where job 1 (fill the room), job 3 (run the room) and job 4 (feed the demand engine) each end: a send, a room, a piece.

## What a person will see

From this change alone, nothing reaches Krish or anyone outside the repository. A green check here is not the result.

After the merge, a session that reads `krish-principles` through Control Center gets the new section at its next read. The sentence reaches the 32 synced repositories with the next canon sync, one pull request each, which merges itself. The 4 excluded repositories and the 18 on neither list do not get it this way.

What he reads on a screen or in an email changes only when a repository that speaks to him takes up the five rules. Each such change is its own pull request in its own repository. None is part of this one.

## How often it reaches Krish

It adds no ask, no message and no step that only he can do.

## What it is not evidence of

A repository that carries this sentence has sold nothing and sent nothing. Its North Star number is the only measure of that. The words being in the canon do not show that any tool follows them: the checks here count the two new cases and run neither.

## If it is wrong

Tools start to praise him, or hide a gap to keep the feeling, or cite the rule to act without his yes, or go quiet when they disagree with a plan. The section forbids each in words. Case `principles-behavior-041` names the first two, case `principles-behavior-042` the third, and cases `principles-behavior-010` and `principles-behavior-022` the fourth.

Rollback is reverting this pull request. The old profile is back at the next read for sessions that read skills through Control Center, and the next canon sync takes the sentence out of every block. Nothing else needs undoing: no ledger entry moved and nothing outside this repository was written by hand.

## Always-on text

`who-krish-is.md` and `canon-who-krish.md` are loaded by every session (`contract/context-budget.yaml`). This adds 1,798 characters: 1,562 in the profile and 236 in the paragraph. The always-on total goes from 174,376 to 176,174. Nothing was removed to pay for it, which the policy asks for first, so the commit body carries the `Growth justified:` line.

## Verification

Run on the change, on Node 22, on 2026-12-25: `git diff --check`, `node scripts/render.mjs` then `node scripts/render.mjs --check`, `node scripts/validate-surfaces.mjs --fleet-json docs/steward/fleet.json`, `node scripts/brain-rules.mjs --check`, `node scripts/test-brain-rules.mjs`, `node scripts/test-canon-sync.mjs`, `node scripts/check-skill-cases.mjs`, `node scripts/check-public-leaks.mjs`, `node scripts/test-judge.mjs`, `node scripts/context-budget.mjs` and the closeout check. The rendered block was printed for five repositories and is 59 lines in each.

Not run: `scripts/Test-Harness.ps1` and the release build, because the session had no PowerShell, and the paid judge panel, which runs on the pull request.
