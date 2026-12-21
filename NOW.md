---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-21
head: 1ddc83e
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

## Where it is right now (as of 2026-12-21)

<!-- north-star-state {"week_of":"2026-12-14","week_target":0,"current":null,"current_as_of":"2026-12-21","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":4,"urgency_reason":"not measured: AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources"} --> **North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of 2026-12-14 (AI-conversation corrections unread: the session miner last processed 2026-10-23; local session miner did not confirm both sources; 0 from the taste ledger, 0 from the harness's own corrections seen so far), checked 2026-12-21. Measuring it is the first job.

- The North Star contract now says how a README, an entry file and NOW.md push for the outcome, in every repository and not only the growth engines (Ruling, Krish, 2026-12-21; docs/proposals/2026-12-21-every-document-pushes.md). LORIMER's verification of v2026.12.12.2 is recorded (#410): Claude Code installed with 0 canary failures and 4 routes unmeasured; Codex installed with 1 failure, verification-trigger-005, where another skill fired in place of verification-loop. The stash of the interrupted run stays until that evidence is reviewed. (2026-12-21)
- Foreground recovery launcher for #408. Pinned to the tested sync script. The scheduled task stays unchanged. A disposable checkout proved the unrelated-file refusal and recovery of both tracked and untracked evidence from the local stash. (2026-12-21)
- Added explicit LORIMER verification recovery when all deployment records are current and an interrupted run saved the Claude submission. The original manifest must match. Recheck parity, rescore the saved cases and run Codex live. Keep Cursor manual. No install on this path. (2026-12-21)
- Both LORIMER ctrl-intake fingerprints match dcc6e643 in #248. The merged version adds two lines and removes none. Release and package checksums verified. Tested both records against disposable copies with Linux path separators. Further drift refused and backups matched. (2026-12-21)
- LORIMER's Claude sync recognises nine external directory names from the local diagnostic. The guard refuses unknown names and manifest collisions. Linux PowerShell passed the sync self-test and a private fixture for all nine names. No PC result yet. (2026-12-21)
- The owner pause covers both Heartside repository administration routes. The publisher skips them before GitHub access and reports the reason. Existing branches remain intact. (2026-12-21)
- The scoped publisher verified Content Watcher, SendLinks and Krish Raja Site on main. All three administration plans returned zero remaining files. The Windows heartbeat still reports an unclassified directory on LORIMER. (2026-12-20)
- The engineering adapter routes Control Center records through existing skills and stages evidence-backed learning for review. The local miner now attempts both sources, reports a fixed failure reason and keeps a blocked local clock from reading as a clean zero. Local fixtures passed. The live correction count remains unknown. (2026-12-20)
- internal-auditor proposes "Close the auditor's recurring blind spot: red systems" (docs/proposals/2026-12-20-auditor-blind-spot-red-systems.md). (2026-12-20)
- False-green sweep of the scheduled jobs. The North Star line no longer reads a clean 0 while the session miner, the only reader of corrections typed into AI conversations, is silent (last processed 2026-10-23): it reads "not measured, U4" with that date until the miner reaches the week measured. The scoreboard now writes the week a late Sunday run missed on Monday and warns when a week is lost; 2026-W50 stays unscored. The watchdog's red since 2026-12-11 is a true signal: central-docs failed until 2026-12-13, then central-proposals is failed because the 2026-12-13 and 2026-12-14 steward runs died in surfaces (a dated audit key, fixed on main in 8de4dad on 2026-12-14), so the weekly propose job was skipped; it clears on the next Sunday propose run. central-repository-administration stays partial: AEO-Engine #63 has a failing verify check and 13 repositories wait on that pilot. session-miner-lorimer has been blocked since 2026-10-18 with no reason recorded. (2026-12-19)
- Local shadow policy and offline adapter checked against the existing registry. No client installation or change to the active account route. Krish allowed isolated local Codex changes for this programme only. The offline client now resolves the current context before and after a read. Reordered replies, stale inputs and mismatched policy pins fail closed. Receipt fields keep a plan distinct from execution. The cue extractor remains experimental. (2026-12-14)
- The shadow routing policy now follows the documented owners on a fresh, independently adjudicated test, and refuses another venture named in untrusted text. It still fails blind admission: 12 of 20 unseen requests routed correctly, against 10 for the previous candidate. Nothing was installed, enabled or pushed; the active account route is unchanged. (2026-12-14)
- Activity receipts: every session decides first whether it is work, a personal project on Control Center's lane list, or private, and reports `report_activity` for the first two only; it is the cross-tool receipt beside a move's `report_session_move` and a repository's closeout note, replacing neither, and `get_work_context` is read for the work's own venture only. The Authority section exempts it from approval (Ruling, Krish, 2026-12-11; amended 2026-12-12).
- Voice: krish-voice carries Krish's 2026-12-10 rulings (an Email register, observation and recipient openers hard-failed except in a reply, "Not X, Y" machine-checked as `hard.not_x_y`, humour per channel), one current rule per file, and a tiktok kill-list channel; the canon block's Voice clause covers the five moments from reading before drafting to cloned speech bound by sha256. (2026-12-10; detail in `docs/proposals/2026-12-10-voice-at-the-right-moment.md`)
- Contract state: every pull request Krish or his bots open merges itself once nothing on it failed or is running (Ruling, Krish, 2026-12-07); subscription, card and plan changes are Krish's actions only (Ruling, Krish, 2026-12-06); the hourly watchdog fails only on a required route it saw fail, go stale, overrun or stop, and warns on a route it could not observe. (2026-12-07)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-21","overdue":16,"total":35,"oldest":[{"name":"apify","days":70},{"name":"n8n-operator","days":70},{"name":"decision-ledger","days":69},{"name":"design-intelligence-search","days":69}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-21: 16 of 35 skills are past their freshness SLA, led by `apify` (70 days), `n8n-operator` (70 days), `decision-ledger` (69 days), `design-intelligence-search` (69 days). A date moves only when a change to the skill carries Krish's ruling.
- Proposed, waiting on Krish (carried forward from 2026-11-14, unverified; the 2026-12-17 steward digest shows no change to those proposals): the canon's engine-instruction paragraph (I-13, `docs/proposals/2026-11-14-engine-instructions.md`); the krish and jonny voices' pin on krish-raja's retired names (I-08); File routing naming only folders that exist (I-15, `docs/proposals/2026-11-14-drive-truth.md`); no cold outbound routed to Instantly (#233); the canon preamble's start-marker wording.

## What changed recently

- 2026-12-12 activity reports now cover work or a personal project only; a private session reports nothing (#387, #388), narrowing the contract's exemption.
- 2026-12-12 the canon block was synced to v2026.12.11.3 (#386) and the activity-kinds proposal and its contract revision were filed (#387, #388).
- 2026-12-11 asks for Krish now live in one ledger with a proof of done, so the same ask is not given twice from different chats.
- 2026-12-10 contract/templates/canon-block.md, contract/skill-routing-contract.md, skills/krish-voice/SKILL.md, skills/krish-voice/references/kill-list.json, state/fleet.yaml, skills/krish-principles/references/capabilities.md, brain/rules.yaml, docs/proposals/2026-12-10-voice-at-the-right-moment.md.
- 2026-12-08 the canon block was synced to v2026.12.07.2 (#370) and operating knowledge was reviewed for content-engine (#366); the digest of 2026-12-07 to 2026-12-09 shows no change to the registry's skills.
- 2026-12-07 scripts/harness-watchdog.mjs, scripts/test-harness-watchdog.mjs and .github/workflows/harness-watchdog.yml (WATCHDOG_UNKNOWN: warn; Krish changes that one line to fail if unknown should fail); docs/proposals/2026-12-07-watchdog-fails-only-on-what-it-saw.md.
- 2026-12-07 contract/templates/canon-block.md, contract/krish-operating-contract.md, brain/rules.yaml, docs/proposals/2026-11-23-auditor-fixes-auto-merge.md, docs/proposals/2026-11-24-auditor-merges-the-fleet.md, docs/proposals/2026-12-07-merge-rule-tidy-ups.md.
- 2026-12-07 Ruling (Krish, 2026-12-07): every pull request in every session across every repository merges automatically; docs/proposals/2026-12-07-every-pull-request-merges-itself.md.

## What is next and what is waiting on Krish

- Next (2026-12-21): Get the session miner on LORIMER to confirm its saved batch against the ledger (a session on that PC; it has been blocked since 2026-10-18, now with reason miner-receipts), because the North Star number stays unmeasured until it does. Done when state/heartbeats.json shows session-miner-lorimer ok and the state line in NOW.md carries a count.
- Waiting on a person (2026-12-10): none. Six apple-design closeout notes of 2026-11-25 were refused by the fold for lacking an exact North Star check line; their lines are now corrected, and their content is already in the apple-design bullets above.
- Waiting on Krish: add `CONTENT_ENGINE_KEY` so the harness can confirm the digest reached the Control Center queue (carried forward, unverified since 2026-11-12, still open on 2026-12-13 with no change in the steward digest; `ANTHROPIC_API_KEY` works, the judge measured pull request 209 on 2026-11-09); add `CLAUDE_CODE_OAUTH_TOKEN` to Heartside and Legibility for the nightly steward.
- Waiting on Krish: rule on `docs/harness/VPS-ROLE-2026-10-03.md` (carried forward from 2026-10-03, still open per the last record on 2026-11-13, not rechecked since 2026-10-29, still open on 2026-12-13, the steward digest shows no change to that file; the Lozatron sandbox container was stopped then), and on founder visibility (commit `88a059d`).
- Waiting on Krish (carried forward from 2026-11-03; the 2026-12-09 steward digest shows no change to those proposals, so still open): whether `tool-router` goes back on Codex from the current `candidates/tool-router`, and admission decisions for `tool-router`, `tool-economics` and `consumer-app-outcomes` (`docs/proposals/2026-10-19-tool-router.md`, `docs/proposals/2026-10-19-tool-economics.md`, `docs/proposals/2026-09-25-consumer-app-outcomes.md`); the expired skill reviews (14 of 35, per the Skill review dates line above); the manual cloud uploads; closing the credential-exposure lifecycle.
- North Star check (2026-12-21): recalibration proposed. The deadline of 2026-11-30 passed with the number unmeasured, so Krish decides on a new deadline once the first reading is in.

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
