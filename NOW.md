---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-26
head: 27e2e75
lifecycle: live
production_url: none
state_doc: state/skill-registry.yaml
history_log: docs/history/LOG.md
truth_files: [state/skill-registry.yaml, state/fleet.yaml, contract/paths.yaml]
authority_order: [live target readback for volatile external state, state/skill-registry.yaml, state/heartbeats.json, contract/krish-operating-contract.md, contract/skill-routing-contract.md, contract/active-skill-quality-standard.md, CURRENT.md, README.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
---
# The harness: where it is right now

## What it is

The harness is Krish's canonical cross-client AI operating layer, published in a public repository: one operating contract, one skill-routing contract, 35 curated production skills, deterministic release packaging, per-surface deployment evidence, behavioral canaries and a controlled learning path, delivered the same way to Claude, Codex and Cursor so a rule written once is enforced everywhere instead of copied by hand and left to drift.

## Who it is for and why it matters for Mindmake

This repository is not sold and carries no product name of its own; it is the infrastructure every other Mindmake surface runs on. It is the evidence behind the sales claim the rest of the fleet makes to a buyer: that AI agents can carry consistent judgment, bounded authority and verified execution across tools and sessions, not just inside one chat window. The harness proves that claim on Krish's own agents first, including its own governance of itself (it was added to the fleet the docs steward maintains on 2026-09-08 specifically so the canon repository is not exempt from the discipline it imposes on every other repo).

## Where it is right now (as of 2026-12-26)

<!-- north-star-state {"week_of":"2026-12-14","week_target":12,"current":null,"current_as_of":"2026-12-21","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":4,"urgency_reason":"not measured: AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources"} --> **North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of 2026-12-14 (AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources; 0 from the taste ledger, 0 from the harness's own corrections seen so far), checked 2026-12-21. New ladder: 12 in the week of 4 January 2027, 0 by 15 February 2027. Measuring it is the first job.

- A script, `node scripts/session-sample.mjs`, now enforces the terms of the weekly count of corrections that no tool recorded. It keeps only sessions on his work repositories, refuses any field that could hold his exact words, refuses a lesson with a quotation, a full name or an amount of money, counts a correction filed as another kind of record apart from a missing one, refuses to write inside a repository, and always says how many sessions were offered, examined and dropped. It has been tested on invented sessions only, and no scheduled task has been created. The judge panel still does not read a change that touches only `scripts/`, because the judge job in `.github/workflows/harness-steward.yml` starts the panel only for `contract/`, `skills/` and `brain/`, so internal-auditor still opens no code fix here. Until the panel reads such a fix, `scripts/merge-bot-prs.mjs` holds every branch that starts with `auditor/fix-`, whatever its checks say. The table of what is built in `contract/closing-the-loops.md` now carries dates and a history, and a test (`scripts/test-loops-state.mjs`) fails when a row this repository can check stops being true. The judge panel blocked four readings of that file, and the two points that were not about wording went to Krish, who answered them on 26 December 2026: his own recorded request counts as the asker, and a session records his choice word for word on the change while the check on such lines is built next. The clearer wording of the two exceptions is therefore in, with his choices on the commit. (2026-12-26)
- The text every session loads first now tells a session what to do when the tool for reporting its work to Control Center is missing: say so in one line at the end of its reply, and carry on. The list of tools in that text no longer names Muse, which cannot be connected, and it names Antigravity beside Gemini. (2026-12-26)
- A command, `node scripts/recall.mjs`, now searches what Krish has already ruled, corrected and decided. In 62 of 81 hand-labelled cases it found an earlier correction on the same theme, where the present word matching found none. The ledger no longer counts one ruling twice when a commit trailer is joined to it, and the weekly review no longer reopens a change request that was closed without merging. The weekly brief holds a refused request too, until the evidence behind it has doubled. (2026-12-26)
- On 26 December 2026 Krish chose to have seven parts built that close the learning loops in his AI system, and made three standing choices: his exact words may be kept privately and shown back to his own sessions, a guess of his answer may be sealed and scored, and internal-auditor may repair this repository through its own review panel. The terms are in `contract/closing-the-loops.md`. Nothing is switched on by this change. (2026-12-26)
- Two shared rules added on 26 December can now be found from the older text beside them: the opening line of every growth engine report points to the rule about old readings, and the tool-router skill page points to the list of outside tools already reviewed. (2026-12-26)
- A dated list of the outside tools already reviewed now exists, with each verdict and where the review lives, and the routing text every session loads first points to it. (2026-12-26)
- Krish ruled on 26 December 2026 that a new capability or invention he asks for is built at full size. Another session merged the main line the same day ("Never tell him to stop building"). This change adds what that one did not reach: the smallest-move rule in the principles skill and in strategy-brief no longer sizes what he asks for, and his profile says how Rule 6 reads beside it, with three new test cases. No approval rule changed. (2026-12-26)
- Krish chose on 26 December 2026 to wait before admitting the revenue desk skill, which finds where a venture's money is stuck, until its first fourteen-day test has been scored. Until then it stays a switched-off candidate, and no growth engine may use it. (2026-12-26)
- The contracts now say what every growth engine must do in two places: put a forecast beside its number, and start its opening line with the age when the reading is old. All six growth engines now carry both in their code. No live report carrying either has been checked yet. (2026-12-26)
- Krish ruled on 26 December 2026 that one approval of a day's exact batch releases every post, pitch from Jonny's box and cold email in it, each with a receipt, and never one to anyone inside his own network. The rule is in the operating contract, the routing contract and the paragraph every repository carries. (2026-12-26)
- The revenue desk skill, which finds where a venture's money is stuck, has been tested and corrected but is still a candidate, so get_skill does not serve it. It chose the right requests in all 33 routing cases and passed 26 of 27 behaviour cases, against 9 of 27 with no skill. (2026-12-26)
- The standing rules that told sessions to stop, pause or shrink building are gone, and so is the return protocol, on what Krish typed on 26 December 2026. A number that is behind still goes first in every session; nothing else is paused for it. (2026-12-26)
- Krish ruled that everything must be easy to understand for anyone with no context. All 35 goal names and their text are now whole, plain sentences, and the rule is in krish-principles and in the paragraph every repository carries. (2026-12-25)
- The weekly question about a number that needs a new route now asks Krish for a new plan only, and the target keeps its size (contract/north-star-metric.md; Ruling, Krish, 2026-12-25: "Keep it, new date"). (2026-12-25)
- Krish answered nineteen questions on 25 December 2026 about the whole picture. The goals carry his own sizes and one line at the top, his name leads beside Mindmake, and a number that misses its date keeps its size and moves 13 weeks on. (2026-12-25)
- The North Star file now names the goal of Krish's that this repository serves, and says in one line what the repository is there to do. Its North Star, number, target and date are unchanged. (2026-12-25)
- the rules now say what sits above every North Star (his Ikigai, then his goals) and what sits below it. Heartside, Full Time, Legibility and Pulse run on their own and are off the order that decides what is pushed to Krish. No number, target or date changed. (2026-12-25)
- The words shown beside a North Star number now say how far there is to go and what comes next, and the old names for being off pace are retired; no level, number, target or date changed. (2026-12-25)
- Every tool now starts from the first rule, that Krish can build anything he decides to build. It is a new section at the top of who-krish-is.md and one sentence in the paragraph every synced repository carries. No authority, number or decision rule changed. (2026-12-25)
- a skill optimiser is built, reviewed once and has never called a model. `scripts/skill-optimiser.mjs` puts one skill's behaviour cases into fixed splits by a hash of each case's id, lets GEPA propose an edit, and accepts it only when it beats the current text on held-out cases in every pairing of two runs of each; otherwise it says not proven. Review found two blockers, both closed: one comparison could accept on a judge's good run, and GEPA's model command could start with no flag and no cap. SkillOpt's trainer is now refused because it has no dollar cap. It never edits `skills/`, no workflow runs it, and its costs are unknown. It moves nothing on the North Star number, which is still unmeasured; the miner remains the first job. (2026-12-25)
- `docs/QUALITY_MANUAL.md` gives each live part of the harness its bar, check, judge and last result, and the README lists every current document. Every pull request now fails when a skill has fewer cases than the quality standard asks for, or when the manual names a command that has moved. A pull request that changes a skill and no case is named in its summary and still passes. (2026-12-24)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-26","overdue":18,"total":35,"oldest":[{"name":"apify","days":75},{"name":"n8n-operator","days":75},{"name":"decision-ledger","days":74},{"name":"design-intelligence-search","days":74}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-26: 18 of 35 skills are past their freshness SLA, led by `apify` (75 days), `n8n-operator` (75 days), `decision-ledger` (74 days), `design-intelligence-search` (74 days). A date moves only when a change to the skill carries Krish's ruling.

## What changed recently

- 2026-12-26 The weekly review had opened one change request four times since 2 November because it kept no memory of its own requests, and the word matching that counts repeated corrections found none of the 81 labelled repeats.
- 2026-12-26 A read-only study found that this repository records his rulings within a day and ships a rule in minutes, and that no test shows a tool obeyed any ruling. The detector of repeated corrections found none where a hand reading found 92 of 241 (Rulings, Krish, 2026-12-26; docs/proposals/2026-12-26-closing-the-loops.md).
- 2026-12-26 A session planned those three abilities as small on purpose, citing the smallest-move rule and Rule 6, and he corrected it (Ruling, Krish, 2026-12-26: "Don't make it small on purpose."). He gave the same correction to a second session that day.
- 2026-12-26 contract/north-star-metric.md (two rows and a note), contract/krish-operating-contract.md (one sentence), skills/krish-principles/SKILL.md (one line, and section 5.5 removed), brain/rules.yaml, docs/proposals/2026-12-26-no-blanket-stop-building.md.
- 2026-12-25 a target that does not match what is counted is still brought to him, as that mismatch and with its reason. The proposal page is docs/proposals/2026-12-25-a-new-plan-never-another-target.md.
- 2026-12-25 `state/goals.yaml`, who-krish-is, `contract/north-star-metric.md` ("When a date passes"), three cases, and the record in `docs/proposals/2026-12-25-his-nineteen-answers.md`.
- 2026-12-25 Krish ruled both on 2026-12-24 (docs/proposals/2026-12-25-ikigai-above-every-north-star.md).
- 2026-12-25 Krish ruled the direction on 2026-12-25; the new names and the narrower weekly U5 question are a session's reading of it (docs/proposals/2026-12-25-plain-words-about-numbers.md).
- 2026-12-25 Krish said on 2026-12-25 that the system must assume he can accomplish anything and bring him only the actions that move the most (docs/proposals/2026-12-25-the-first-rule.md).
- 2026-12-25 the fleet had 919 behaviour cases and no way to show that a proposed skill edit is better before it ships.
- 2026-12-24 the harness validator counts cases skill by skill from a list kept by hand, and `tool-router` was never on it. The release design, capture, repository administration and steward pages also described behaviour the code had left behind.
- 2026-12-23 The release and recovery guide separates installed files, client results and job clocks. Private receipt checks identify gaps without reading sessions or advancing a cursor. The Codex helper handles paths with spaces here. Fleet copies remain unchanged.
- 2026-12-23 Krish banned Instrument Serif and the common AI fonts, kept room for a common font used in an uncommon way, and ruled that ventures must not look alike.
- 2026-12-22 The steward's publish job now replays its commits onto a moved main (#424), and the watchdog separates a judge panel that said no from one that broke (#419), after nightly steward runs fell back to a branch on 14, 15, 16 and 22 December.
- 2026-12-21 Four guards were green or red for the wrong reason: #339, #365 and #402 all arrived with a failing test caused by the change they proposed, #282 stayed open after its repository was exact, and an expired fleet credential would have read as a quiet night.

## What is next and what is waiting on Krish

- Next (2026-12-26): Give one cloud session the prompt in `docs/harness/session-sample.md`, and check that its reply states how many sessions were offered, examined and dropped, and that no lesson it sent holds a quotation, a name, a company or a figure.
- Unproven until a canon proposal issue opens: that the reconciler closes it by itself. The proof is the log line `proposal settled and closed`. Issue 282 is no proof, because GitHub closed it from a word in the description of #417.
- Waiting on Krish: confirm or change the ruling line at the end of `docs/harness/VPS-ROLE-2026-10-03.md`. The old server is gone and its jobs moved on 2026-11-14 (`state/vps/MIGRATION-2026-11-14.md`), so only the wording is open (still open on 2026-12-23; the file last changed 2026-11-14).
- Waiting on Krish (I-08, open since 2026-11-14): whether the krish and jonny voices keep their pin on krish-raja's retired names (still open on 2026-12-23).
- Waiting on Krish: admit or drop two candidate skills, `tool-economics` (`docs/proposals/2026-10-19-tool-economics.md`) and `consumer-app-outcomes` (`docs/proposals/2026-09-25-consumer-app-outcomes.md`); both still undecided on 2026-12-23.
- Waiting on Krish, not rechecked on 2026-12-21 because this session cannot read secrets: `CLAUDE_CODE_OAUTH_TOKEN` in Heartside, Legibility and ai-observatory, for the nightly steward; the manual cloud uploads; and closing the credential exposure lifecycle (`state/credential-exposure-2026-09-12.md`).
- North Star check (2026-12-26): holds.

## Read next

1. `docs/NORTH_STAR.md`: the ambition every session works toward; only Krish changes it.

2. `CURRENT.md`: generated current release, surface and canary state.
3. `state/skill-registry.yaml`: machine-owned release and deployment register.
4. `contract/krish-operating-contract.md`: authority, verification, truth, freshness, secrets and observation capture.
5. `contract/skill-routing-contract.md`: which skill owns which request.
6. `contract/active-skill-quality-standard.md`: the admission standard for a production skill.
7. `contract/experience-quality-contract.md`: durable product-experience gates.
8. `docs/history/LOG.md`: append-only chronology.

## Do not trust

Nothing at the moment. No document in this repository currently claims to be authoritative on a fact that `CURRENT.md`, `state/skill-registry.yaml` or a canonical contract already settles differently. Dated material under `docs/proposals/`, `state/` and `docs/harness/` is historical evidence of what happened and what was decided at the time; it is not a second current-state surface and does not compete with `CURRENT.md`.
