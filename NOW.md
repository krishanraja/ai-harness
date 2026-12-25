---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-25
head: 5311554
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

## Where it is right now (as of 2026-12-25)

<!-- north-star-state {"week_of":"2026-12-14","week_target":12,"current":null,"current_as_of":"2026-12-21","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":4,"urgency_reason":"not measured: AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources"} --> **North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of 2026-12-14 (AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources; 0 from the taste ledger, 0 from the harness's own corrections seen so far), checked 2026-12-21. New ladder: 12 in the week of 4 January 2027, 0 by 15 February 2027. Measuring it is the first job.

- Krish ruled that everything must be easy to understand for anyone with no context. All 35 goal names and their text are now whole, plain sentences, and the rule is in krish-principles and in the paragraph every repository carries. (2026-12-25)
- The weekly question about a number that needs a new route now asks Krish for a new plan only, and the target keeps its size (contract/north-star-metric.md; Ruling, Krish, 2026-12-25: "Keep it, new date"). (2026-12-25)
- Krish answered nineteen questions on 25 December 2026 about the whole picture. The goals carry his own sizes and one line at the top, his name leads beside Mindmake, and a number that misses its date keeps its size and moves 13 weeks on. (2026-12-25)
- The North Star file now names the goal of Krish's that this repository serves, and says in one line what the repository is there to do. Its North Star, number, target and date are unchanged. (2026-12-25)
- the rules now say what sits above every North Star (his Ikigai, then his goals) and what sits below it. Heartside, Full Time, Legibility and Pulse run on their own and are off the order that decides what is pushed to Krish. No number, target or date changed. (2026-12-25)
- The words shown beside a North Star number now say how far there is to go and what comes next, and the old names for being off pace are retired; no level, number, target or date changed. (2026-12-25)
- Every tool now starts from the first rule, that Krish can build anything he decides to build. It is a new section at the top of who-krish-is.md and one sentence in the paragraph every synced repository carries. No authority, number or decision rule changed. (2026-12-25)
- a skill optimiser is built, reviewed once and has never called a model. `scripts/skill-optimiser.mjs` puts one skill's behaviour cases into fixed splits by a hash of each case's id, lets GEPA propose an edit, and accepts it only when it beats the current text on held-out cases in every pairing of two runs of each; otherwise it says not proven. Review found two blockers, both closed: one comparison could accept on a judge's good run, and GEPA's model command could start with no flag and no cap. SkillOpt's trainer is now refused because it has no dollar cap. It never edits `skills/`, no workflow runs it, and its costs are unknown. It moves nothing on the North Star number, which is still unmeasured; the miner remains the first job. (2026-12-25)
- `docs/QUALITY_MANUAL.md` gives each live part of the harness its bar, check, judge and last result, and the README lists every current document. Every pull request now fails when a skill has fewer cases than the quality standard asks for, or when the manual names a command that has moved. A pull request that changes a skill and no case is named in its summary and still passes. (2026-12-24)
- The Codex post-fix route now calls for verification-loop. On v2026.12.12.2 it matched once in three attempts. A fresh client result is still needed. The miner remains blocked and the week of 14 December is unmeasured. (2026-12-23)
- the banned font list and its exception test are in krish-design, and any repository can call one shared check that fails a pull request adding a banned font. (2026-12-23)
- Krish accepted legibility-worker by name on 2026-12-23, so it is in the canon sync and the docs steward list. It stays out of the repository administration publisher, which he was not asked about. (2026-12-23)
- The docs steward's validator now reports `NOW.md`'s length as `wc -l` counts it, the only counter the steward has. It used to say one more, so on 17, 18, 19 and 20 December the steward cut mindmake's page to a measured 200, was refused for "201 lines", and the night's work was lost. What passes is unchanged: 199 lines at most. Runbook Step 6 now lists the four things that have refused a night, for the steward to check before it commits, and a fallback branch's message lists what the validator found instead of only "validator failed". Repositories pinned to an older workflow get the fuller message with their next pin; the rest holds everywhere from tonight. (2026-12-23)
- A docs steward night that lands nowhere is red. When its work goes to a `steward/YYYY-MM-DD` branch, no pull request can be opened and the bot merger does not work in that repository, the publish job fails and names the branch (`scripts/steward/bot-merger-covers.mjs` reads `state/fleet.yaml`, as the merger does). That is true of mindmake, fractionl-circle, contentarchives and the retired mm-ctrl. From 10 to 23 December mindmake's documentation missed main on 11 of 14 nights and contentarchives' on 13, every run green. The three that still run nightly call the workflow at `@main`, so it holds from tonight. (2026-12-23)
- The nightly docs steward is now told which closeout notes wait in a repository, and how to fold them where no fold script runs. mindmake has none: its run of 23 December moved seven notes to its history without the banner the validator needs, so the night's work went to the fallback. The same work with the banner added passes the strict validator. Tonight's mindmake run is the live proof: it should land on main. The caller template's pin moves to #424, whose replay step ran cleanly in the six repositories that used it on 23 December. main had not moved in any of them, so the replay itself is still proven by its test alone. (2026-12-23)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-25","overdue":18,"total":35,"oldest":[{"name":"apify","days":74},{"name":"n8n-operator","days":74},{"name":"decision-ledger","days":73},{"name":"design-intelligence-search","days":73}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-25: 18 of 35 skills are past their freshness SLA, led by `apify` (74 days), `n8n-operator` (74 days), `decision-ledger` (73 days), `design-intelligence-search` (73 days). A date moves only when a change to the skill carries Krish's ruling.

## What changed recently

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
- 2026-12-12 activity reports now cover work or a personal project only; a private session reports nothing (#387, #388), narrowing the contract's exemption.
- 2026-12-12 the canon block was synced to v2026.12.11.3 (#386) and the activity-kinds proposal and its contract revision were filed (#387, #388).
- 2026-12-11 asks for Krish now live in one ledger with a proof of done, so the same ask is not given twice from different chats.
- 2026-12-10 contract/templates/canon-block.md, contract/skill-routing-contract.md, skills/krish-voice/SKILL.md, skills/krish-voice/references/kill-list.json, state/fleet.yaml, skills/krish-principles/references/capabilities.md, brain/rules.yaml, docs/proposals/2026-12-10-voice-at-the-right-moment.md.
- 2026-12-08 the canon block was synced to v2026.12.07.2 (#370) and operating knowledge was reviewed for content-engine (#366); the digest of 2026-12-07 to 2026-12-09 shows no change to the registry's skills.
- 2026-12-07 scripts/harness-watchdog.mjs, scripts/test-harness-watchdog.mjs and .github/workflows/harness-watchdog.yml (WATCHDOG_UNKNOWN: warn; Krish changes that one line to fail if unknown should fail); docs/proposals/2026-12-07-watchdog-fails-only-on-what-it-saw.md.
- 2026-12-07 contract/templates/canon-block.md, contract/krish-operating-contract.md, brain/rules.yaml, docs/proposals/2026-11-23-auditor-fixes-auto-merge.md, docs/proposals/2026-11-24-auditor-merges-the-fleet.md, docs/proposals/2026-12-07-merge-rule-tidy-ups.md.
- 2026-12-07 Ruling (Krish, 2026-12-07): every pull request in every session across every repository merges automatically; docs/proposals/2026-12-07-every-pull-request-merges-itself.md.

## What is next and what is waiting on Krish

- Next (2026-12-25): Update the line in each repository's North Star file that quotes a goal's name, and Control Center's copy of the names.
- Unproven until a canon proposal issue opens: that the reconciler closes it by itself. The proof is the log line `proposal settled and closed`. Issue 282 is no proof, because GitHub closed it from a word in the description of #417.
- Waiting on Krish: confirm or change the ruling line at the end of `docs/harness/VPS-ROLE-2026-10-03.md`. The old server is gone and its jobs moved on 2026-11-14 (`state/vps/MIGRATION-2026-11-14.md`), so only the wording is open (still open on 2026-12-23; the file last changed 2026-11-14).
- Waiting on Krish (I-08, open since 2026-11-14): whether the krish and jonny voices keep their pin on krish-raja's retired names (still open on 2026-12-23).
- Waiting on Krish: admit or drop two candidate skills, `tool-economics` (`docs/proposals/2026-10-19-tool-economics.md`) and `consumer-app-outcomes` (`docs/proposals/2026-09-25-consumer-app-outcomes.md`); both still undecided on 2026-12-23.
- Waiting on Krish, not rechecked on 2026-12-21 because this session cannot read secrets: `CLAUDE_CODE_OAUTH_TOKEN` in Heartside, Legibility and ai-observatory, for the nightly steward; the manual cloud uploads; and closing the credential exposure lifecycle (`state/credential-exposure-2026-09-12.md`).
- North Star check (2026-12-25): holds.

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
