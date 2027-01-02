---
repo: krishanraja/ai-harness
product: The harness
as_of: 2027-01-01
head: c6f641cf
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

## Where it is right now (as of 2027-01-01)

<!-- north-star-state {"week_of":"2026-12-21","week_target":12,"current":null,"current_as_of":"2026-12-31","current_source":"state/observations: taste ledger repeats + harness correction clusters","urgency":4,"urgency_reason":"partly measured: PC conversations unread since 2026-10-23","counted":3,"coverage":"PC conversations unread since 2026-10-23"} --> **North Star number: partly measured, U4.** Corrections Krish had to give twice in a week, across the fleet: 3 counted so far for the week of 2026-12-21, from what the hub already holds (2 from the taste ledger, 1 from the harness's own corrections and stated preferences). PC conversations unread since 2026-10-23, so the true count may be higher and this is not yet the number. Checked 2026-12-31. Reading those conversations is the first job.

- ai-agent-eval, which tests whether an AI job did what the person needed, is on the fleet lists: canon sync, docs steward, capability guide and question routing. Its README names the jobs it can test today. It stays out of the repository administration publisher until Krish accepts it by name. (2026-12-31)
- the search over what Krish has ruled now matches a word whatever its ending, searches the repository name, and takes other words from the asker (`--also`). On 131 new plain questions it finds the right ruling for 100, up from 64. The 81 older cases read 63, or 69 with other words, short of the aim of 73. Control Center carries the same ranking. (2026-12-31)
- The shared rules that every repository carries now have a ceiling of 2,727 words. A pull request cannot pass it, and cannot raise it without a ruling line from Krish. A register names the check behind each of their 23 clauses, or says none: 7 have none, and no check holds a whole clause. The ceiling and the register each have an entry in the rule list, so neither changes without a recorded source. The Taste clause now tells a session to say what his words were about, what he saw and who it was for, never to file a bare yes or an AI's text as his words, and that an instruction he types holds the same day. It is the same length as before, and it describes changes in Control Center, taste-engine and content-engine that were in review the same day. The weekly count of corrections given twice now gives the repeats the hub already holds, with the date his PC's conversations were last read beside them. The number itself stays not measured until those conversations are read. (2026-12-30)
- The operating contract again says every finished pull request Krish or his bots open merges itself in all his projects, and no session asks him to merge one. A merge that would publish, send or spend stays his decision, so its opener adds the label `keep`. An earlier version reached main unread by the judge panel, was taken out on Krish's word, and came back through the panel (pull request 486). A workflow step that pushes now stops anywhere but on GitHub's own machines, and a test on every pull request enforces it. (2026-12-28)
- **Release, surfaces and credentials.** Read the latest approved release from `state/skill-registry.yaml` and the surface table from `CURRENT.md`, not from this line; read `state/heartbeats.json` before trusting a sync. The two supervised Claude accounts need the one-time setup, Codex Cloud an environment refresh, and `claude-secondary-cloud` is unknown. The credential exposure opened 2026-09-12 is in approved remediation, not closed (`state/credential-exposure-2026-09-12.md`). (2026-11-15)
- <!-- skill-review-state {"as_of":"2027-01-02","overdue":12,"total":35,"oldest":[{"name":"apify","days":82},{"name":"n8n-operator","days":82},{"name":"decision-ledger","days":81},{"name":"ctrl-build","days":60}]} --> **Skill review dates.** Written by `scripts/skill-reviews.mjs` from `state/skill-registry.yaml` on 2027-01-02: 12 of 35 skills are past their freshness SLA, led by `apify` (82 days), `n8n-operator` (82 days), `decision-ledger` (81 days), `ctrl-build` (60 days). A date moves only when a change to the skill carries Krish's ruling.

## What changed recently

- 2026-12-31 internal-auditor's scorecards for 2026-W50 to 2026-W53 asked for the missing row (docs/proposals/2026-12-30-ai-agent-eval.md).
- 2026-12-30 Krish approved the plan on 30 December 2026. He ruled that a taste report says what it was about, and that an instruction he types holds the same day. He gave no separate ruling on the word ceiling or the register (docs/proposals/2026-12-30-canon-word-budget.md and docs/proposals/2026-12-30-taste-reports-say-what-they-were-about.md).
- 2026-12-29 The reconciler shares two retries and up to eight minutes of waiting across the fleet. A failed write is never retried by the client. The watchdog has one spare read per snapshot.
- 2026-12-29 scripts/propose.mjs, scripts/repository-reviews.mjs, scripts/observe.mjs, scripts/lib/change-memory.mjs, scripts/lib/observe-parse.mjs, their tests, docs/harness/repository-administration.md
- 2026-12-29 Two simultaneous audits exhausted the shared request allowance on 29 December. The scheduled job failed at 04:12 UTC and a separate run succeeded at 05:49 UTC. The old monitor ignored it.
- 2026-12-28 Krish said on 28 December: "i want EVERYTHING to merge PRs automatically always". A session's mistake put the first version on main unread, so he had it taken out and put back through the panel (docs/proposals/2026-12-28-merging-terms-return.md).
- 2026-12-28 On 28 December a session tested a change by running every step of the workflows on its own machine, where git was signed in to GitHub. One step pushed the change to main, and the judge panel never read it (docs/proposals/2026-12-28-merging-rules-back-out.md).
- 2026-12-28 One paragraph of the contract is gone. The other sentences of that push stay, because they only correct text that Krish's ruling of 7 December had already made untrue. Every closed wording is kept in the rule list.
- 2026-12-28 Two transcripts, 129 MB and 196 MB, were found skipped on 2026-12-28. The archive's own `import-exports.mjs restore` command joins the pieces, because they use the names it already reads.
- 2026-12-26 Krish's rulings of the day changed what every session loads: building at full size is no longer paused, one approval releases a day's exact batch of posts, pitches and cold emails (never to anyone in his own network), and a ruling line on a commit can be checked against its session. Each is in the contract or the harness guide; the earlier detail is in docs/history/LOG.md.
- 2026-12-26 Learning-loop tools were built but none has run on real data: the recall search, the weekly sample of unrecorded corrections, the check of ruling lines and the judge panel for internal-auditor fixes were tested only with invented input, and the North Star count is still not measured.

## What is next and what is waiting on Krish

- Next (2026-12-31): Review the first canon sync pull request in ai-agent-eval, then replay the routing profiles in Control Center.
- Unproven until a canon proposal issue opens: that the reconciler closes it by itself. The proof is the log line `proposal settled and closed`. Issue 282 is no proof, because GitHub closed it from a word in the description of #417.
- Waiting on Krish: confirm or change the ruling line at the end of `docs/harness/VPS-ROLE-2026-10-03.md`. The old server is gone and its jobs moved on 2026-11-14 (`state/vps/MIGRATION-2026-11-14.md`), so only the wording is open (still open on 2026-12-23; the file last changed 2026-11-14).
- Waiting on Krish (I-08, open since 2026-11-14): whether the krish and jonny voices keep their pin on krish-raja's retired names (still open on 2026-12-23).
- Waiting on Krish: admit or drop two candidate skills, `tool-economics` (`docs/proposals/2026-10-19-tool-economics.md`) and `consumer-app-outcomes` (`docs/proposals/2026-09-25-consumer-app-outcomes.md`); both still undecided on 2026-12-23.
- Waiting on Krish, not rechecked on 2026-12-21 because this session cannot read secrets: `CLAUDE_CODE_OAUTH_TOKEN` in Heartside, Legibility and ai-observatory, for the nightly steward; the manual cloud uploads; and closing the credential exposure lifecycle (`state/credential-exposure-2026-09-12.md`).
- North Star check (2026-12-31): holds.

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
