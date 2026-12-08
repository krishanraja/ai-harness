---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-07
head: 8f31209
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

## Where it is right now (as of 2026-12-07)

<!-- north-star-state {"week_of":"2026-11-30","week_target":0,"current":12,"current_as_of":"2026-12-07","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":5,"urgency_reason":"past the deadline, off target"} --> **North Star number: U5, stalled.** Corrections Krish had to give twice in a week, across the fleet: 12 in the week of 2026-11-30 against a target of 0 that week (12 from the taste ledger, 0 from the harness's own corrections), measured 2026-12-07; past the deadline, off target.

- the hourly watchdog now fails only on a required route it saw fail, go stale, overrun or stop; a route it could not observe, or saw only in part, is a warning that names the route and why, exit 0, and the report still never reads healthy. It had been red since 2026-11-14 because the pilot AEO-Engine's administration pull request #63 is held on a failing verify check, so 13 repositories wait behind it, not because any secret or permission was missing. (2026-12-07)
- the canon block's merge exception now names the 30-minute quiet wait for a pull request with no checks and that a failed docs steward run never merges, the contract's merger sentence no longer lists one venture's run kinds, and the 2026-11-23 and 2026-11-24 proposals say they were superseded in part on 2026-12-07. (2026-12-07)
- the contract and the canon block say every pull request Krish or his bots open, in every repository, merges itself once nothing on it failed or is still running and it has no conflict; internal-auditor's merger now also takes one with no checks, ignores a stale needs-krish label and closes older Sunday ideas runs. (2026-12-07)
- The Authority line on subscription changes no longer names HeyGen or Higgsfield; it says "where a connected tool offers the operation". The dated tool names and how often the rule lands on Krish (only as a money ask on his list, at most 3 shown) are in the proposal's 2026-12-07 revision, and brain/rules.yaml keeps the first wording's hash under history. This answers the judge panel's venture-isolation, cited-or-silent and stall-risk findings on #364. (2026-12-07)
- The operating contract's Authority section now says cancelling, downgrading or pausing a subscription, freezing or changing a card, and changing a plan, seat count or spending limit at a vendor are Krish's actions; agents recommend and prepare them and never take them, even where a connected tool offers the operation (Ruling, Krish, 2026-12-06; decision 5 of control-center's tool spend memo). Proposal: docs/proposals/2026-12-06-subscription-changes-are-krish.md; provenance in brain/rules.yaml. (2026-12-06)
- C:\Users\krish\dev was flattened to dev\<repo> (mirrors GitHub; worktrees in <repo>\.wt, non-repo material in dev\_workspace, tools in dev\_vendor); this repo's live paths, config roots and the tests that pin them now point there. (2026-12-06)
- internal-auditor proposes "Close the auditor's recurring blind spot: red main with no cause read" (docs/proposals/2026-12-06-auditor-blind-spot-red-main-with-no-cause-read.md). (2026-12-06)
- internal-auditor proposes "Close the auditor's recurring blind spot: product bugs Krish saw first" (docs/proposals/2026-12-06-auditor-blind-spot-product-bugs-krish-saw-first.md). (2026-12-06)
- the seven open voice decisions are recorded as decided in docs/proposals/2026-12-04-voice-across-the-fleet.md, per Krish's "do the things still open per your recommendation" (2026-12-05): a $10 monthly voice ceiling with an alert at 80%, a narrow ADR-045 note for the phone reading its receipt, and No to the orb token on /api/act, spoken approvals, a transcribe filing hook, a Full Time Ask scope change and a voice-engine repository before V04. (2026-12-05)
- Krish's three voice rulings of 2026-12-04 are recorded: spoken orb words he confirms by tap count as his words, the Full Time morning push sends with no press, and he labels clone takes to calibrate the gate. (2026-12-05)
- The neighbours table names krish-clone's clone gate and content-watcher's transcribe, the two voice tools another repository can call, and the voice-fleet proposal says what landed in each repository and where each is documented. (2026-12-04)
- added docs/harness/auditor-blind-spots.md, the one file internal-auditor's miss-theme proposals edit, with its marker once; until it existed every such proposal was dropped. (2026-12-04)
- The voice-across-the-fleet proposal is filed as docs/proposals/2026-12-04-voice-across-the-fleet.md: no new repository yet, voice layers in control-center, krish-clone and content-watcher, a voice-engine specialist only after the Sunday interviewer test, and eight decisions only Krish can make. No contract, skill or registry row changed. (2026-12-04)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-08","overdue":9,"total":35,"oldest":[{"name":"apify","days":57},{"name":"n8n-operator","days":57},{"name":"decision-ledger","days":56},{"name":"design-intelligence-search","days":56}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-08: 9 of 35 skills are past their freshness SLA, led by `apify` (57 days), `n8n-operator` (57 days), `decision-ledger` (56 days), `design-intelligence-search` (56 days). A date moves only when a change to the skill carries Krish's ruling.
- Proposed, waiting on Krish (carried forward from 2026-11-14, still unverified as of 2026-12-02): the canon's engine-instruction paragraph (I-13, `docs/proposals/2026-11-14-engine-instructions.md`); the krish and jonny voices' pin on krish-raja's retired names (I-08); File routing naming only folders that exist (I-15, `docs/proposals/2026-11-14-drive-truth.md`); no cold outbound routed to Instantly (#233); the canon preamble's start-marker wording.

## What changed recently

- 2026-12-07 scripts/harness-watchdog.mjs, scripts/test-harness-watchdog.mjs and .github/workflows/harness-watchdog.yml (WATCHDOG_UNKNOWN: warn; Krish changes that one line to fail if unknown should fail); docs/proposals/2026-12-07-watchdog-fails-only-on-what-it-saw.md.
- 2026-12-07 contract/templates/canon-block.md, contract/krish-operating-contract.md, brain/rules.yaml, docs/proposals/2026-11-23-auditor-fixes-auto-merge.md, docs/proposals/2026-11-24-auditor-merges-the-fleet.md, docs/proposals/2026-12-07-merge-rule-tidy-ups.md.
- 2026-12-07 Ruling (Krish, 2026-12-07): every pull request in every session across every repository merges automatically; docs/proposals/2026-12-07-every-pull-request-merges-itself.md.
- 2026-11-29 krish-raja was renamed krishraja-site in the registry, the steward manifest, the repository administration contract and the brain records, with the old name kept as an alias and old ledger records read through a `renamed` map, so a renamed repository does not split its history.
- 2026-11-27 every build now has a library and a floor to check against before Krish sees it; the anti-defaults he rejects on sight are caught by a command.
- 2026-11-26 two repositories made assets, so carousels, memes, Notes, covers and captions had two routes, two looks and two sets of checks, and nobody could tell which was current; Krish: "I want everything to be one harmonious engine."
- 2026-11-25 apple-design was staged, tested on held-out cases (trigger failed, behaviour passed), repaired and admitted in one day: the first routing run missed because krish-design's description crowded out the second voice, so the fix was to the other skill's trigger, not apple-design's.
- 2026-11-26 state/ split into truth files, evidence folders and history, so a stranger can tell what the harness reads from what it keeps as evidence; the README design list now names brain/, config/, docs/ and now-notes/. This moves the public-reference part of the North Star, not the corrections number.
- 2026-11-24 the council protocol gained seven discipline rules (steel-man first, evidence rule, earned severity, ledger of settled decisions, anonymous drafts, two-round cap, grounded winning claim), each backed by a held-out behavior case (`docs/proposals/2026-11-24-council-discipline.md`).
- 2026-11-24 two copies of a privacy rule had to be changed in the same week by hand; now a registry row is the only place to change it.
- 2026-11-24 music-watcher is in scope as a service (trackcard, the Music Brains and the production engine), by Krish's choice, knowing the Ikigai's rule 8 protects music.
- 2026-11-24 Ruling (Krish, 2026-11-24): every repository knows what the others can do, so collaboration is proactive at all times.
- 2026-11-24 Ruling (Krish, 2026-11-24): all repos should also be auto merge; the auditor merges centrally.
- 2026-11-24 Krish ruled that everything should happen automatically.
- 2026-11-24 Krish asked that every repository report folder changes to filearchives.

## What is next and what is waiting on Krish

- Next (2026-12-07): fix AEO-Engine #63's failing verify check so the administration pilots clear and the other 13 repositories receive their views.
- Waiting on a person: none. Six apple-design closeout notes of 2026-11-25 were refused by the fold for lacking an exact North Star check line; their lines are now corrected, and their content is already in the apple-design bullets above.
- Waiting on Krish: add `CONTENT_ENGINE_KEY` so the harness can confirm the digest reached the Control Center queue (carried forward, unverified since 2026-11-12, reviewed for this page 2026-11-27; `ANTHROPIC_API_KEY` works, the judge measured pull request 209 on 2026-11-09); add `CLAUDE_CODE_OAUTH_TOKEN` to Heartside and Legibility for the nightly steward.
- Waiting on Krish: rule on `docs/harness/VPS-ROLE-2026-10-03.md` (carried forward from 2026-10-03, still open per the last record on 2026-11-13, not rechecked since 2026-10-29, reviewed for this page 2026-11-28; the Lozatron sandbox container was stopped then), and on founder visibility (commit `88a059d`).
- Waiting on Krish (carried forward from 2026-11-03, unverified since; reviewed for this page 2026-11-24): whether `tool-router` goes back on Codex from the current `candidates/tool-router`, and admission decisions for `tool-router`, `tool-economics` and `consumer-app-outcomes` (`docs/proposals/2026-10-19-tool-router.md`, `docs/proposals/2026-10-19-tool-economics.md`, `docs/proposals/2026-09-25-consumer-app-outcomes.md`); the expired skill reviews (9 of 35, per the Skill review dates line above); the manual cloud uploads; closing the credential-exposure lifecycle.
- North Star check (2026-12-07): holds.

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
