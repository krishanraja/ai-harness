---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-12-04
head: ae2afcb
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

## Where it is right now (as of 2026-12-04)

<!-- north-star-state {"week_of":"2026-11-23","week_target":0,"current":20,"current_as_of":"2026-12-01","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":5,"urgency_reason":"past the deadline, off target"} --> **North Star number: U5, stalled.** Corrections Krish had to give twice in a week, across the fleet: 20 in the week of 2026-11-23 against a target of 0 that week (20 from the taste ledger, 0 from the harness's own corrections), measured 2026-12-01; past the deadline, off target.

- The neighbours table names krish-clone's clone gate and content-watcher's transcribe, the two voice tools another repository can call, and the voice-fleet proposal says what landed in each repository and where each is documented. (2026-12-04)
- added docs/harness/auditor-blind-spots.md, the one file internal-auditor's miss-theme proposals edit, with its marker once; until it existed every such proposal was dropped. (2026-12-04)
- The voice-across-the-fleet proposal is filed as docs/proposals/2026-12-04-voice-across-the-fleet.md: no new repository yet, voice layers in control-center, krish-clone and content-watcher, a voice-engine specialist only after the Sunday interviewer test, and eight decisions only Krish can make. No contract, skill or registry row changed. (2026-12-04)
- krish-build "Environment truth" points to krish-principles' PowerShell line, approved by Krish on 2026-12-04 ("add the pointer yes."): an agent checks its own shell live, and commands handed to Krish are Windows PowerShell. The #353 proposal stays byte for byte as approved; the 5.1 evidence and observation 421 live in the addendum. (2026-12-04)
- krish-principles "Working with Krish" now says every command an AI hands Krish to run himself is Windows PowerShell 5.1 (one command per block, no &&, no 2>/dev/null, Get-ChildItem, vercel.cmd and npm.cmd). It follows his ruling after a session gave him bash and macOS commands again. (2026-12-04)
- The AI observatory reads and reports: its weekly job ran live on 2026-12-03 against Control Center protocol 1.57.0, posted 689 measurements across 13 series and the first reading, which Control Center serves as ai_trends. Calls, the verdict batch and Krish's rulings are built and wait for a series with four clean weeks of collection. The registry row says so. (2026-12-03)
- The AI observatory's store is live. control-center's trend tables and POST /api/trends/<caller> were applied and read back on 2026-12-03, mindmake's Artificial Analysis feed posted its first 1,502 measurements, and krishanraja/ai-observatory exists with its scoring core. The registry row and the store rows now say what is live. (2026-12-03)
- the planned ai-observatory specialist is on the fleet registry and the neighbours table, and brain/stores.yaml references Control Center's trend_observations, trend_measurements and trend_calls by table name. docs/proposals/2026-12-03-ai-observatory.md records Krish's observatory rulings and the proposed North Star wording. (2026-12-03)
- the neighbours table names Control Center's fleet model route as a pointer to its one home, and the contract's Authority section names the route's calls as an exemption (Ruling, Krish, 2026-12-03; docs/proposals/2026-12-03-fleet-model-route-listed.md). (2026-12-03)
- krish-voice carries Krish's later ghostwriter rulings of 2026-12-03. Words spoken in Mindmake workshops are now Selective humour, while their slides and exercise sheets stay Never. The kill list gains a book channel, the publication canon minus personal_name and product_in_editorial, and a talk channel in Krish's voice. "Let's dive in" stays banned everywhere. (2026-12-03)
- ghostwriter is on the fleet registry as a producer at the make moment and a canon surface, so the canon block renders into its AGENTS.md by the normal sync; it is in the docs steward fleet and excluded from the repository administration publisher until Krish accepts it by name. The routing contract makes it the one primary writer of Krish's first-person long-form and spoken words with krish-voice as the final-prose validator, the Make Your Mind Up script switch-over gated on one script passing every content-engine gate and his approval. The humour table now has Mindmake keynotes and webinars as Selective and the book as Full, and "Not X, Y" is banned in every output with the krish-voice signature retired (Rulings, Krish, 2026-12-03). docs/proposals/2026-12-03-ghostwriter.md. (2026-12-03)
- Control Center's session moves are on the roster and in the routing. The control-center registry row carries the close moment and names get_session_move, the cloud account routing tells a session pasted from a move to read it live first and report its own progress with report_session_move without asking, and the Authority section exempts that write on the same terms as ack_engine_instruction (Ruling, Krish, 2026-12-02). capabilities.md stays a rendering of state/fleet.yaml, whose text wins on any re-render (Ruling, Krish, 2026-12-02). docs/proposals/2026-12-01-control-center-session-moves.md. (2026-12-01)
- the fleet registry and capabilities table say content-engine makes every Make Your Mind Up asset, not only hero pieces. The video engine's craft rules stay in content-engine's own docs, not the always-loaded table. (2026-12-01)
- two proposals written at Krish's ask: Heartside's own voice (one home in heartside docs/VOICE.md, built from his grading, ad-copywriter widened to every word in a venture's own voice) and krish-content-marketer for every venture (buyer from Control Center's product_icp, final words to the speaker's own voice). Nothing applied. (2026-12-01)
- every in-scope specialist, service, producer, hub and keeper in the registry now carries the moments it is called at (plan, make, check, handoff, close); the neighbours table opens with "Who to call, by moment"; strategy-brief names the specialists that fit in the plan and verification-loop checks they had their say; software-qa joins the canon sync (excluded from the publisher until Krish accepts it by name). docs/proposals/2026-12-01-specialists-on-call.md. (2026-12-01)
- the krish-clone registry row is valid YAML again for strict readers; the internal auditor's nightly fleet scan failed three times on 30 Nov because one unquoted value carried a colon followed by a space. (2026-11-30)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-12-05","overdue":9,"total":35,"oldest":[{"name":"apify","days":54},{"name":"n8n-operator","days":54},{"name":"decision-ledger","days":53},{"name":"design-intelligence-search","days":53}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-12-05: 9 of 35 skills are past their freshness SLA, led by `apify` (54 days), `n8n-operator` (54 days), `decision-ledger` (53 days), `design-intelligence-search` (53 days). A date moves only when a change to the skill carries Krish's ruling.
- Proposed, waiting on Krish (carried forward from 2026-11-14, still unverified as of 2026-12-02): the canon's engine-instruction paragraph (I-13, `docs/proposals/2026-11-14-engine-instructions.md`); the krish and jonny voices' pin on krish-raja's retired names (I-08); File routing naming only folders that exist (I-15, `docs/proposals/2026-11-14-drive-truth.md`); no cold outbound routed to Instantly (#233); the canon preamble's start-marker wording.

## What changed recently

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

- Next (2026-12-04): Krish rules on Decision 1 in docs/proposals/2026-12-04-voice-across-the-fleet.md (whether a spoken, tap-confirmed orb excerpt counts as his words).
- Waiting on a person: none. Six apple-design closeout notes of 2026-11-25 were refused by the fold for lacking an exact North Star check line; their lines are now corrected, and their content is already in the apple-design bullets above.
- Waiting on Krish: add `CONTENT_ENGINE_KEY` so the harness can confirm the digest reached the Control Center queue (carried forward, unverified since 2026-11-12, reviewed for this page 2026-11-27; `ANTHROPIC_API_KEY` works, the judge measured pull request 209 on 2026-11-09); add `CLAUDE_CODE_OAUTH_TOKEN` to Heartside and Legibility for the nightly steward.
- Waiting on Krish: rule on `docs/harness/VPS-ROLE-2026-10-03.md` (carried forward from 2026-10-03, still open per the last record on 2026-11-13, not rechecked since 2026-10-29, reviewed for this page 2026-11-28; the Lozatron sandbox container was stopped then), and on founder visibility (commit `88a059d`).
- Waiting on Krish (carried forward from 2026-11-03, unverified since; reviewed for this page 2026-11-24): whether `tool-router` goes back on Codex from the current `candidates/tool-router`, and admission decisions for `tool-router`, `tool-economics` and `consumer-app-outcomes` (`docs/proposals/2026-10-19-tool-router.md`, `docs/proposals/2026-10-19-tool-economics.md`, `docs/proposals/2026-09-25-consumer-app-outcomes.md`); the expired skill reviews (9 of 35, per the Skill review dates line above); the manual cloud uploads; closing the credential-exposure lifecycle.
- North Star check (2026-12-04): holds.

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
