---
repo: krishanraja/ai-harness
product: The harness
as_of: 2026-11-30
head: 18a0503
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

## Where it is right now (as of 2026-11-30)

<!-- north-star-state {"week_of":"2026-11-23","week_target":0,"current":20,"current_as_of":"2026-11-30","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":5,"urgency_reason":"under 40% of the week's target two weeks running (0% now)"} --> **North Star number: U5, stalled.** Corrections Krish had to give twice in a week, across the fleet: 20 in the week of 2026-11-23 against a target of 0 that week (20 from the taste ledger, 0 from the harness's own corrections), measured 2026-11-30; under 40% of the week's target two weeks running (0% now).

- the krish-clone registry row is valid YAML again for strict readers; the internal auditor's nightly fleet scan failed three times on 30 Nov because one unquoted value carried a colon followed by a space. (2026-11-30)
- Krish's approved recommendations are applied: the Serves line in docs/NORTH_STAR.md, the 31 registry rows (music-watcher's trigger now says when it serves, with rule 8 keeping music his own), divergence-engine and dothinkdo as canon sync surfaces, and krish-raja renamed krishraja-site in live config, with old ledger records read through a `renamed` map. (2026-11-29)
- the weekly cloud session miner failed at its dry run on 1, 8, 15, 22 and 29 Nov (spawnSync gh ENOBUFS) because reading the observation ledger back from GitHub overflowed Node's default 1 MB buffer once a month's file neared 1 MB. scripts/mine-sessions.mjs now reads with a 256 MB buffer and fetches ledger months raw (the contents API leaves content empty over 1 MB); a test proves a 2 MB month is read whole. Live readback against main succeeds. Nothing was mined since 25 Oct. (2026-11-29)
- the fleet is written up as one second brain (docs/proposals/2026-11-29-the-second-brain.md): two brain structures, the engines, the four consultants, every in-scope repository mapped to one of Krish's three jobs, and the registry corrections it proposes (not applied until Krish says yes); README gains a short "What it does for Krish" section pointing to it. No contract, routing rule, scope or North Star changed. (2026-11-29)
- the registry rows for humour-engine, control-center, divergence-engine, content-watcher, music-watcher, krish-clone, taste-engine, internal-auditor and content-engine now say what each repository really does and how to call it, checked against each repository's files; capabilities.md is regenerated (docs/proposals/2026-11-29-registry-matches-the-repos.md). No scope changed. (2026-11-29)
- scripts/north-star.mjs now works out the state line's week_target from the ladder in docs/NORTH_STAR.md and its urgency from contract/north-star-metric.md for every measured week, so a measured reading no longer keeps an earlier "not measured" reason, U4 or the 2 November target of 18. Against today's ledger it reads 29 in the week of 16 November against a target of 3, after 21 against 8 the week before: U5, under 40% two weeks running. scripts/test-north-star.mjs holds that case. (2026-11-29)
- documentation checked against the code. README now opens with what the harness does for Krish: the brain structure of his second brain, serving organise the mundane. evals/README.md had stale case counts (613 and 767, now 774 and 919 across 33 suites each) and wrongly said the behaviour cases were never run; it now names the held-out runner and points to the canary contract instead of repeating its retirement story. Decorative banner rules came off 118 comment lines in 26 scripts, their words kept; the closeout hook and codex_thread copies, which ship byte for byte to other repositories, were left alone. Every relative link resolves; the backticked paths that do not resolve here are in other repositories, on the worker or are history. (2026-11-29)
- under Krish's ruling, apple-design loads beside krish-design (and, by the same principle, ux-foundations) as a contrarian second voice on Apple-platform work, and the owner decides. On the rerun the trigger suite scores precision 1.00 and recall 1.00 across 30 cases, 8 of them unseen; the behaviour suite passes 23 of 23 after the historical-label fix. The candidate stays inactive. North Star note: the ruling is recorded once in the acting commit. (2026-11-25)
- the blind trigger suite failed the gate (precision 0.77 against the 0.95 bar, recall 1.00). All three false positives were co-loads beside the right owner: two beside krish-design, one beside ux-foundations. The behaviour suite passed 23 of 23 with no hard failures. Details are in docs/proposals/2026-11-25-apple-design.md. The candidate stays inactive. North Star note: nothing was admitted. (2026-11-25)
- fixes for the always-load skip and framework claims are in the candidate. The krish-design routing change is staged in the proposal for the admission commit, because apple-design is not served yet. Canary round 2: the iPad design review that failed before now loads apple-design; the iPhone onboarding review loaded nothing; the web page correctly left it out. krish-design itself loaded in 0 of 3 design prompts (harness observation 364). The candidate stays inactive. North Star note: nothing admitted, and the krish-design miss is logged once. (2026-11-25)
- `apple-design` (from dickwu/apple-design-skill at `91e1566`) is staged as an inactive candidate under `candidates/apple-design/`, with upstream bytes unchanged, a harness wrapper that narrows its trigger to Apple-guidance questions, held-out suites, a manifest at `release_eligible: false` and a staged routing paragraph (`docs/proposals/2026-11-25-apple-design.md`). It is also a project skill in krishanraja/software-qa (`6a46242`). Not served by `get_skill`. North Star note: this work does not move the corrections number and is staged so it cannot add a mis-route. (2026-11-25)
- the baseline comparison ran. Detection on a planted-defect screen was equal (7 of 7 in both arms). Citation accuracy was not: with the skill, 14 of 14 quotes were verbatim from the cited page; without it, 0 of 10 were. Behaviour: 23 of 23 with the skill, 8 of 23 without. Canary: 2 of 3 passed. The iPad design review did not load apple-design beside krish-design, so the ruling needs a routing line before admission. The candidate stays inactive. North Star note: nothing admitted. (2026-11-25)
- krish-design's description now leads with ordinary review and redesign words and names apple-design as the Apple second voice. Blind routing precision went from 0.90 to 0.947, with recall 1.00 both times. Canary round 3 passed 4 of 4: the iPad and iPhone design reviews loaded krish-design then apple-design, the web review loaded krish-design only, and the control loaded nothing. apple-design is admitted as production skill 35: it moved to skills/, its suites to evals/, and the registry, routing contract, both cloud routing texts, routing cases, harness suite checks and rule ledger are all updated. North Star note: one correction (the second-voice ruling) is now enforced by routing rather than by memory. (2026-11-25)
- krish-principles, strategy-brief, krish-design, krish-content-marketer and mindmake each name krishanraja/strategist at the place they already route work, per docs/proposals/2026-11-28-skills-name-the-strategist.md. (2026-11-28)
- The insight-desk collision rule names the strategist as the grader of each idea a sheet returns (`qualify from-sheet`), so it agrees with the strategist rule added in #331. (2026-11-28)
- The cloud routing and the neighbours table send any strategy job, big or small, to the strategist's router (`src/cli.ts route`) and its MVP gate (`qualify check`), per docs/proposals/2026-11-28-strategist-on-demand.md. (2026-11-28)
- with Krish's yes, krishanraja/software-qa's vendored upstream apple-design copy (131 files) is replaced by a one-file pointer that loads the live skill and its references through get_skill (dfa149d). One home now holds the skill, and the candidate record is updated. (2026-11-25)
- software-qa's registry row, the rendered neighbours table, the cloud routing and the experience quality contract now send every build to software-qa: its UI library before writing UI from scratch, its floor scan and render before presenting. No skill text changed; krish-design keeps taste and approval (docs/proposals/2026-11-27-software-qa-build-floor.md). (2026-11-27)
- content-engine makes every Make Your Mind Up asset (carousels, memes, Notes and captions included) and growth-makeyourmindup only grows the channel, in state/fleet.yaml, the neighbours table and content-corpus's collision rules, per Krish's ruling of 2026-11-26 (docs/proposals/2026-11-26-one-engine.md). (2026-11-26)
- apple-design is admitted as production skill 35, a contrarian second voice beside krish-design; krish-design's trigger now leads with ordinary review and redesign words, which took blind routing precision from 0.90 to 0.947 with recall 1.00, and canary round 3 passed 4 of 4. The Perplexity account text changed, so one paste is owed there. (2026-11-25)
- internal-auditor merges every fleet repository's green pull request by Krish or his bots and its own green fixes, and may close and delete branches idle 7 days or more with each head sha recorded first; the council protocol carries seven discipline rules; insight-desk is production skill 34 and revenue-desk is a staged candidate. (2026-11-23 to 2026-11-24)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2026-11-30","overdue":9,"total":35,"oldest":[{"name":"apify","days":49},{"name":"n8n-operator","days":49},{"name":"decision-ledger","days":48},{"name":"design-intelligence-search","days":48}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2026-11-30: 9 of 35 skills are past their freshness SLA, led by `apify` (49 days), `n8n-operator` (49 days), `decision-ledger` (48 days), `design-intelligence-search` (48 days). A date moves only when a change to the skill carries Krish's ruling.
- Proposed, waiting on Krish: the canon's engine-instruction paragraph (I-13, `docs/proposals/2026-11-14-engine-instructions.md`); the krish and jonny voices' pin on krish-raja's retired names (I-08); File routing naming only folders that exist (I-15, `docs/proposals/2026-11-14-drive-truth.md`); no cold outbound routed to Instantly (#233); the canon preamble's start-marker wording. (2026-11-14)

## What changed recently

- 2026-11-29 state/fleet.yaml, docs/steward/fleet.json, contract/repository-administration.json, scripts/repository-brain.mjs, scripts/validate-repository-brain.mjs, brain/repositories/krishraja-site.json, skills/krish-principles/references/capabilities.md.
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

- Next (2026-11-30): watch the next nightly audit read the registry cleanly.
- Waiting on a person: none. Six apple-design closeout notes of 2026-11-25 were refused by the fold for lacking an exact North Star check line; their lines are now corrected, and their content is already in the apple-design bullets above.
- Waiting on Krish: add `CONTENT_ENGINE_KEY` so the harness can confirm the digest reached the Control Center queue (carried forward, unverified since 2026-11-12, reviewed for this page 2026-11-27; `ANTHROPIC_API_KEY` works, the judge measured pull request 209 on 2026-11-09); add `CLAUDE_CODE_OAUTH_TOKEN` to Heartside and Legibility for the nightly steward.
- Waiting on Krish: rule on `docs/harness/VPS-ROLE-2026-10-03.md` (carried forward from 2026-10-03, still open per the last record on 2026-11-13, not rechecked since 2026-10-29, reviewed for this page 2026-11-28; the Lozatron sandbox container was stopped then), and on founder visibility (commit `88a059d`).
- Waiting on Krish (carried forward from 2026-11-03, unverified since; reviewed for this page 2026-11-24): whether `tool-router` goes back on Codex from the current `candidates/tool-router`, and admission decisions for `tool-router`, `tool-economics` and `consumer-app-outcomes` (`docs/proposals/2026-10-19-tool-router.md`, `docs/proposals/2026-10-19-tool-economics.md`, `docs/proposals/2026-09-25-consumer-app-outcomes.md`); the expired skill reviews (9 of 35, per the Skill review dates line above); the manual cloud uploads; closing the credential-exposure lifecycle.
- North Star check (2026-11-30): holds.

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
