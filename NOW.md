---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-12
head: df5fbeb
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

## Where it is right now (as of 2026-12-12)

<!-- north-star-state {"week_of":"2026-11-30","week_target":0,"current":12,"current_as_of":"2026-12-07","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":5,"urgency_reason":"past the deadline, off target"} --> **North Star number: U5, stalled.** Corrections Krish had to give twice in a week, across the fleet: 12 in the week of 2026-11-30 against a target of 0 that week (12 from the taste ledger, 0 from the harness's own corrections), measured 2026-12-07; past the deadline, off target.

- the operating contract's report_activity exemption now covers work or a personal lane only; a private session reports nothing. (2026-12-12)
- the routing and the canon tell every session to decide first whether it is work, a personal project on Control Center's lane list, or private, and to report private sessions not at all. (2026-12-12)
- the Activity clause, the routing and the Authority sentence now say report_activity is the cross-tool receipt only, beside a move's report_session_move and a repository's closeout note and replacing neither, and get_work_context is read for the work's own venture only (the judge panel's findings on #384). (2026-12-11)
- every session that loads the routing or the canon now reports its own work to Control Center with report_activity and reads get_work_context before consequential work; the Authority section exempts report_activity from approval (Ruling, Krish, 2026-12-11). (2026-12-11)
- the canon carries an **Asks for Krish:** clause: no session leaves an ask for Krish only in its chat; it files it in his actions ledger with Control Center's register_krish_action (krishanraja/control-center#1124), which feeds his one list, Home, his 06:37 London email and Monday's follow-through review. The claude.ai routing says the same; the review stays in Control Center, so no new skill. (2026-12-11)
- the x and tiktok kill-list notes say their linkedin_post score compares cadence only, and how funny a post is comes from humour.md's Lively row. (2026-12-10)
- krish-voice carries Krish's rulings of 10 Dec on email banter (none), publication titles (a question or a held-back twist), exclamation marks (dry in writing, one in a first DM), humour on his own X and TikTok (Lively), and Threads and Instagram (the publication's), with the judge panel's #379 findings fixed. (2026-12-10)
- the krish-voice files hold one current rule each: "We, not I" scoped to Mindmake's site and practice copy, the channel branches as the one map of voices, one rule for a long email's shape, the named-prospect opener aligned to the 10 Dec ruling, Instantly and stale stamps gone, and "Not X, Y" machine-checked as hard.not_x_y. (2026-12-10)
- recipient_opener and observation_opener leave a reply alone ("You're right", "You have a point", "Saw your note", "I saw your email", "I hear you,"); production held "You're right, Friday works better." until this, and seven replies are now held clear in the kill-list test. (2026-12-10)
- observation_opener ("I saw your...", "Congratulations on...") is a hard fail on email, email_jonny and message by Krish's ruling of 2026-12-10, after growth-mindmake rewrote its cold and catch-up openings; voice-profile.md and the proposal record it. (2026-12-10)
- the voice-profile changelog line for the Email register cites the proposal follow-up and both pull requests, and the retired Cold mode guidance ("Use one observation") has a dated closing row in the proposal, answering the judge panel's provenance and temporal-validity findings on #375. (2026-12-10)
- krish-voice has an Email register (voice-profile.md) read from 13 of his own sent emails, Cold mode asks for his own idea or news in place of an observation, and the kill list holds an email whose first sentence is about the recipient (recipient_opener, hard) and warns on an opener about something of theirs (observation_opener), on email, email_jonny and message. (2026-12-10)
- the paid X scrape ran (35 posts, about $0.014); his X posts cannot be measured as a register, since the fingerprint skips pieces under 60 words and the posts carry retired habits, so x stays on linkedin_post; the result is in the 10 Dec voice proposal. (2026-12-10)
- the kill list's self_name rule and emoji_count limit now cover the tiktok channel, as they cover x, threads, substack_note and instagram, so his TikTok words lose no check when content-engine moves them off instagram onto their own channel. (2026-12-10)
- the canon block has a Voice clause covering the five moments (read krish-voice and taste before drafting, check_voice before Krish sees it, his corrections to the taste engine, cloned speech only on checked text bound by sha256, fail closed); krish-voice names its readers and their pointers; the routing contract says words a synthetic Krish voice will say are validated by krish-voice before generation; the kill list has a tiktok channel and a note on x, both scored against linkedin_post until measured; krish-clone and ghostwriter's registry rows say they read krish-voice. (2026-12-10)
- the hourly watchdog now fails only on a required route it saw fail, go stale, overrun or stop; a route it could not observe, or saw only in part, is a warning that names the route and why, exit 0, and the report still never reads healthy. It had been red since 2026-11-14 because the pilot AEO-Engine's administration pull request #63 is held on a failing verify check, so 13 repositories wait behind it, not because any secret or permission was missing. (2026-12-07)
- the canon block's merge exception and the operating contract now say every pull request Krish or his bots open, in every repository, merges itself once nothing on it failed or is still running and it has no conflict, with a 30-minute quiet wait when it has no checks and never a failed docs steward run; internal-auditor's merger also takes one with no checks and closes older Sunday ideas runs (Ruling, Krish, 2026-12-07; docs/proposals/2026-12-07-every-pull-request-merges-itself.md). (2026-12-07)
- The operating contract's Authority section now says cancelling, downgrading or pausing a subscription, freezing or changing a card, and changing a plan, seat count or spending limit at a vendor are Krish's actions; agents recommend and prepare them and never take them, even where a connected tool offers the operation (Ruling, Krish, 2026-12-06; decision 5 of control-center's tool spend memo). Proposal: docs/proposals/2026-12-06-subscription-changes-are-krish.md; provenance in brain/rules.yaml. (2026-12-06)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-12","overdue":9,"total":35,"oldest":[{"name":"apify","days":61},{"name":"n8n-operator","days":61},{"name":"decision-ledger","days":60},{"name":"design-intelligence-search","days":60}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-12: 9 of 35 skills are past their freshness SLA, led by `apify` (61 days), `n8n-operator` (61 days), `decision-ledger` (60 days), `design-intelligence-search` (60 days). A date moves only when a change to the skill carries Krish's ruling.
- Proposed, waiting on Krish (carried forward from 2026-11-14, still unverified as of 2026-12-02): the canon's engine-instruction paragraph (I-13, `docs/proposals/2026-11-14-engine-instructions.md`); the krish and jonny voices' pin on krish-raja's retired names (I-08); File routing naming only folders that exist (I-15, `docs/proposals/2026-11-14-drive-truth.md`); no cold outbound routed to Instantly (#233); the canon preamble's start-marker wording.

## What changed recently

- 2026-12-11 asks for Krish now live in one ledger with a proof of done, so the same ask is not given twice from different chats.
- 2026-12-10 contract/templates/canon-block.md, contract/skill-routing-contract.md, skills/krish-voice/SKILL.md, skills/krish-voice/references/kill-list.json, state/fleet.yaml, skills/krish-principles/references/capabilities.md, brain/rules.yaml, docs/proposals/2026-12-10-voice-at-the-right-moment.md.
- 2026-12-08 the canon block was synced to v2026.12.07.2 (#370) and operating knowledge was reviewed for content-engine (#366); the digest of 2026-12-07 to 2026-12-09 shows no change to the registry's skills.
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

## What is next and what is waiting on Krish

- Next (2026-12-12): none here; the Control Center side waits on control-center #1143.
- Waiting on a person (2026-12-10): none. Six apple-design closeout notes of 2026-11-25 were refused by the fold for lacking an exact North Star check line; their lines are now corrected, and their content is already in the apple-design bullets above.
- Waiting on Krish: add `CONTENT_ENGINE_KEY` so the harness can confirm the digest reached the Control Center queue (carried forward, unverified since 2026-11-12, reviewed for this page 2026-11-27; `ANTHROPIC_API_KEY` works, the judge measured pull request 209 on 2026-11-09); add `CLAUDE_CODE_OAUTH_TOKEN` to Heartside and Legibility for the nightly steward.
- Waiting on Krish: rule on `docs/harness/VPS-ROLE-2026-10-03.md` (carried forward from 2026-10-03, still open per the last record on 2026-11-13, not rechecked since 2026-10-29, reviewed for this page 2026-11-28; the Lozatron sandbox container was stopped then), and on founder visibility (commit `88a059d`).
- Waiting on Krish (carried forward from 2026-11-03; the 2026-12-09 steward digest shows no change to those proposals, so still open): whether `tool-router` goes back on Codex from the current `candidates/tool-router`, and admission decisions for `tool-router`, `tool-economics` and `consumer-app-outcomes` (`docs/proposals/2026-10-19-tool-router.md`, `docs/proposals/2026-10-19-tool-economics.md`, `docs/proposals/2026-09-25-consumer-app-outcomes.md`); the expired skill reviews (9 of 35, per the Skill review dates line above); the manual cloud uploads; closing the credential-exposure lifecycle.
- North Star check (2026-12-12): holds.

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
