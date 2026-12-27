---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-27
head: c5c5697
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

## Where it is right now (as of 2026-12-27)

<!-- north-star-state {"week_of":"2026-12-14","week_target":12,"current":null,"current_as_of":"2026-12-21","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":4,"urgency_reason":"not measured: AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources"} --> **North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of 2026-12-14 (AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources; 0 from the taste ledger, 0 from the harness's own corrections seen so far), checked 2026-12-21. New ladder: 12 in the week of 4 January 2027, 0 by 15 February 2027. Measuring it is the first job.

- The nightly job that records what is installed on Krish's computer now counts an install even when a newer release was registered before the job ran. It used to read only the receipt of the newest release, so `CURRENT.md` said Codex, Claude Code and Cursor were on the release of 12 December when their receipts proved the release of 25 December. `CURRENT.md` also gives the day of each install and says when a newer release is waiting. One written test case was added for a reported fault that an earlier change has already repaired; no model has been run on it. (2026-12-27)
- The weekly script that deletes branches whose work is already merged now passes the code-style check in the forecasting-bot repository, which had refused one line of it. What it deletes and keeps is unchanged. (2026-12-27)
- Every session is now told, in the text it reads first, where to go when none of Krish's own skills fits a job: `tool-router`, which can search the skills other people have published, and `harness-maintainer` looks there before it writes a new skill or chapter. Krish said yes to both on 27 December. Nothing is installed by the search, and no approval rule changed. (2026-12-27)
- tool-router can search public skills, read one in full and install none, and a Sunday job makes a list from the recorded problems and puts it in a pull request. The first list and the first whole review are in state/skill-search. The workflow itself has not run on GitHub yet. (2026-12-27)
- the skill optimiser, the tool that tries to prove a skill edit is better on cases the editor never saw, made its first paid run on 27 December, on the `verification-loop` skill. The verdict was not proven: the current skill failed 1 and then 0 of 16 held-out cases, where six in both runs were needed, so no edit was tried. It cost about 0.20 US dollars of a 14.50 cap. A text encoding fault that would have stopped a longer run on Windows is fixed. (2026-12-27)
- Krish keeps the rule that one press approves a finished piece's paid steps, after hearing that the judge panel objected to it. The two contract rules now agree, and the shared block that every repository carries only says where the rule is. Control Center's database change for it was applied on 27 December. No weekly limit is set, so it approves nothing yet. (2026-12-27)
- The operating contract and the shared block now carry Krish's ruling of 26 December: his one press that starts a finished piece also approves its paid steps, only from credits he has already paid for and only what Control Center's reservation grants inside the weekly limit he set. No limit is set yet, so it approves nothing today. (2026-12-27)
- the compose command, which turns one outcome into one checked plan across Krish's connected tools, now ships inside the `tool-router` skill. The next release puts it into every Claude Code project on Krish's computer, and Codex, Cursor and cloud sessions get the same job as written steps. In Claude Code a guard stops the command's helpers from making any call that is not on a fixed list of reads, so a run cannot spend, send or change anything. A new check keeps the 80 tool operations named in the chain shapes true, and the nightly audit says when they are due to be looked at again. The first run with a real outcome finished on 27 December: the workflow made its designs, and a session finished it by the written steps. Its plan has not been carried out. (2026-12-27)
- internal-auditor proposes "Close the auditor's recurring blind spot: gate refused the week" (docs/proposals/2026-12-27-auditor-blind-spot-gate-refused-the-week.md). (2026-12-27)
- The first code fix by internal-auditor's sealed fixer in this repository, pull request 460, passed the judge panel and was held by a test of ours that failed on every branch the fixer uses. That test now leaves out what GitHub says about the pull request it runs on. Every test file that no workflow names is now run on each pull request, so a test that arrives with a fix keeps counting after the merge. (2026-12-27)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-27","overdue":17,"total":35,"oldest":[{"name":"apify","days":76},{"name":"n8n-operator","days":76},{"name":"decision-ledger","days":75},{"name":"design-intelligence-search","days":75}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-27: 17 of 35 skills are past their freshness SLA, led by `apify` (76 days), `n8n-operator` (76 days), `decision-ledger` (75 days), `design-intelligence-search` (75 days). A date moves only when a change to the skill carries Krish's ruling.

## What changed recently

- 2026-12-26 Krish's rulings of the day changed what every session loads: building at full size is no longer paused, one approval releases a day's exact batch of posts, pitches and cold emails (never to anyone in his own network), and a ruling line on a commit can be checked against its session. Each is in the contract or the harness guide; the earlier detail is in docs/history/LOG.md.
- 2026-12-26 Learning-loop tools were built but none has run on real data: the recall search, the weekly sample of unrecorded corrections, the check of ruling lines and the judge panel for internal-auditor fixes were tested only with invented input, and the North Star count is still not measured.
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

- Next (2026-12-27): After the next nightly steward run, read `CURRENT.md` and check that those three clients show v2026.12.25.4 or a newer release.
- Unproven until a canon proposal issue opens: that the reconciler closes it by itself. The proof is the log line `proposal settled and closed`. Issue 282 is no proof, because GitHub closed it from a word in the description of #417.
- Waiting on Krish: confirm or change the ruling line at the end of `docs/harness/VPS-ROLE-2026-10-03.md`. The old server is gone and its jobs moved on 2026-11-14 (`state/vps/MIGRATION-2026-11-14.md`), so only the wording is open (still open on 2026-12-23; the file last changed 2026-11-14).
- Waiting on Krish (I-08, open since 2026-11-14): whether the krish and jonny voices keep their pin on krish-raja's retired names (still open on 2026-12-23).
- Waiting on Krish: admit or drop two candidate skills, `tool-economics` (`docs/proposals/2026-10-19-tool-economics.md`) and `consumer-app-outcomes` (`docs/proposals/2026-09-25-consumer-app-outcomes.md`); both still undecided on 2026-12-23.
- Waiting on Krish, not rechecked on 2026-12-21 because this session cannot read secrets: `CLAUDE_CODE_OAUTH_TOKEN` in Heartside, Legibility and ai-observatory, for the nightly steward; the manual cloud uploads; and closing the credential exposure lifecycle (`state/credential-exposure-2026-09-12.md`).
- North Star check (2026-12-27): holds.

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
