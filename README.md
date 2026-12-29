# Krish AI Harness

Canonical source for Krish Raja's cross-client AI operating contract, personalized skills, routing rules, evaluations, and release artifacts.

[ContextKit setup, verification and rollback](scripts/contextkit/README.md) covers shared local project memory and smaller command output for coding clients.

## What it does for Krish

Krish wants to give a correction once and see it hold across clients. The harness packages 35 skills with a common operating and routing contract. Each installation needs a file comparison. Each client needs its own test of what actually loaded.

The [North Star](docs/NORTH_STAR.md) is zero repeat corrections in a week by 15 February 2027. A missing source leaves the count unknown. Check [CURRENT.md](CURRENT.md) for release evidence and [NOW.md](NOW.md) for priorities. The [specialist guide](skills/krish-principles/references/capabilities.md) explains which skill to bring in. [The second brain](docs/proposals/2026-11-29-the-second-brain.md) maps each repository to its job.

**This repository is public.** Anything committed here is readable by anyone and indexed permanently, so nothing in it is private. Krish chose to publish his ikigai, venture objectives, pricing and revenue here and in `krishanraja/control-center` (Ruling, Krish, 2026-10-05). control-center has been private since 2026-10-15; what it still publishes is `KRISH.md` and `PORTFOLIO.md`, at https://controlcenter.krishraja.com/api/canon/KRISH.md and beside it. Two limits still hold: no credentials, secret names or infrastructure identifiers, and no other person's personal details.

## Who Krish is

Who Krish is (his locked purpose, decision rules, the one queue in which his product portfolio rolls into the Mindmake mission, and his other standing rulings) lives in `skills/krish-principles/references/who-krish-is.md`, with his ikigai verbatim beside it in `ikigai-v5.md`. It ships inside `krish-principles` to every client, and the operating contract, the client adapters and the canon block point to it. What he works on (ventures, priorities, revenue) is dynamic and is read live from `krishanraja/control-center`, never copied here.

## Start here

Open [CURRENT.md](CURRENT.md) for the saved release and the next check. For the latest evidence in this checkout, run the read-only status command from the repository root with Node 24 and Git history available.

```sh
node scripts/render-current-state.mjs --status
node scripts/render-current-state.mjs --status --case verification-trigger-005
```

The exit code is intentional. `1` means a recorded failure, `2` invalid evidence or arguments, `3` incomplete coverage and `0` passed checks. Check the client that failed even if the sync clock is healthy. Add `--json` for structured results. The [operator guide](docs/harness/MACHINE-JOB.md) covers inspection, recovery and rollback. [NOW.md](NOW.md) describes the broader work.

For an unknown weekly count, use `node scripts/inspect-miner.mjs`. It reads one local Git revision, reports the last job and each source's latest observation, and leaves private state alone. [Compare private copies on the machine](docs/harness/MACHINE-JOB.md#recover-a-missing-week) when the ledger cannot explain the gap.

## Documents

Current documents, by what you need:

| You want | Read |
|---|---|
| Where things stand | [NOW.md](NOW.md), [CURRENT.md](CURRENT.md) (generated), [the North Star](docs/NORTH_STAR.md) |
| To raise the quality of any part | [Quality manual](docs/QUALITY_MANUAL.md): read it before you start |
| The rules every session follows | [Operating contract](contract/krish-operating-contract.md), [routing contract](contract/skill-routing-contract.md), [North Star metric](contract/north-star-metric.md), [channel tasks](contract/channel-tasks.md) |
| To add or change a skill | [Quality standard](contract/active-skill-quality-standard.md), [canary contract](contract/canary-contract.md), [eval cases](evals/README.md), [skill optimiser](docs/harness/skill-optimiser.md), [experience quality](contract/experience-quality-contract.md), [harness theory](contract/references/harness-theory.md) |
| To make or refresh a brand's library and Claude design system | [Brand kits](scripts/brand-kit/README.md) |
| To release, install or recover | [Operator guide](docs/harness/MACHINE-JOB.md), [release design](architecture/CROSS_CLIENT_RELEASE_SYSTEM.md), [account setup](adapters/cloud/account-setup.md) |
| To follow what is learned | [Capture](docs/harness/capture-connectors.md), [event envelope](architecture/HARNESS_EVENT_ENVELOPE.md), [the brain](brain/README.md), [search past rulings](docs/harness/recall.md), [the weekly session sample](docs/harness/session-sample.md), [the check on ruling lines](docs/harness/ruling-check.md), [auditor blind spots](docs/harness/auditor-blind-spots.md) |
| To work on the fleet's documents and guides | [Steward runbook](docs/steward/RUNBOOK.md), [NOW.md schema](docs/steward/SCHEMA.md), [repository administration](docs/harness/repository-administration.md), [measurements](docs/harness/repository-measurements.md), [operating guide](docs/HARNESS_CONTEXT.md) (generated) |
| To run a scheduled job or an engineering mission | [Automation routes](docs/harness/subscription-independence.md), [engineering missions](docs/harness/engineering-missions.md) |
| State files and history | [state](state/README.md), [history log](docs/history/LOG.md) |

Records, kept and not current: `docs/proposals/` (one file per change, with its ruling), `docs/research/`, and in `docs/harness/` every `VPS-` and `OPENCLAW-` file (the server went on 2026-11-14, whether or not the file says so), `OPEN-ON-KRISH.md`, `cloud-session-miner.md` and the two `repository-administration-*-2026-10-17.md` reports. [The output sentinel](architecture/SENTINEL.md) is a plan that is not built.

## Design

- `contract/`: durable operating, routing, and active-skill quality contracts.
- `adapters/`: thin client-specific entry points for Claude, Cursor, and Codex.
- `skills/`: admitted skills only. Every directory here with a `SKILL.md` is packaged by the release builder, so nothing unadmitted may live here. Research corpora and bulk downloaded libraries do not belong here.
- `candidates/`: candidate skill packages under evaluation. They are validated but never packaged; each has a manifest in `state/candidates/` and moves into `skills/` only on named admission.
- `evals/`: trigger, routing, and behavior fixtures.
- `scripts/`: validation and deterministic release tooling.
- `state/`: lifecycle registry and cross-surface release evidence. `state/README.md` names the truth files, the evidence folders and `state/history/`, where dated one-off reports live.
- `brain/`: the learning brain: accepted knowledge, rules, decisions, proposals and their reviews.
- `config/`: settings for the scheduled harness jobs, notifications, inference and session extraction.
- `docs/`: the North Star, the history log, proposals behind each change, steward runbooks and harness explainers.
- `now-notes/`: session closeout notes, folded into `NOW.md` on main.
- `scripts/brand-kit/` and `brand-kits/`: one builder and one recipe a brand, which make its Drive library and its Claude design system files from its own repository.
- `architecture/`: the governed GitHub-to-client release, rollback, freshness, and learning design.

Dynamic operational facts are retrieved from their live sources. They are not copied into skill bodies merely to make the harness feel complete.

## Validate a change

Use PowerShell 7, Node 24 and Git from the repository root. Run each command separately and stop on any nonzero exit. These checks validate the contracts and generated files, then exercise client reports, correction history, interrupted jobs and recovery with fixtures.

```powershell
pwsh -NoProfile -File ./scripts/Test-Harness.ps1
node scripts/render.mjs --check
node scripts/render-current-state.mjs --check
node scripts/validate-release-coherence.mjs
node scripts/check-skill-cases.mjs
node scripts/check-quality-manual.mjs
node scripts/test-canary-evidence.mjs
node scripts/test-learning-evidence.mjs
node scripts/test-miner-recovery.mjs
node scripts/test-recall.mjs
pwsh -NoProfile -File ./scripts/Invoke-HarnessSync.ps1 -SelfTest
```

Keep `-SelfTest` on the last command. A normal sync can install skills and submit evidence. A passing fixture says nothing about which skill a live client chose.

## Preview packages and an installation plan

In a clean checkout, build into a new temporary directory. In the same PowerShell session, plan against an unused target. The example leaves installed skills alone.

```powershell
$preview = Join-Path ([IO.Path]::GetTempPath()) ("harness-" + [guid]::NewGuid())
pwsh -NoProfile -File ./scripts/Build-HarnessRelease.ps1 -ReleaseId preview -OutputDirectory $preview
if ($LASTEXITCODE -ne 0) { throw 'Preview build failed' }
pwsh -NoProfile -File ./scripts/Install-HarnessRelease.ps1 `
  -ManifestPath (Join-Path $preview 'release-preview.json') `
  -TargetSkillsDirectory (Join-Path $preview 'trial/skills') -SurfaceId preview
```

Expect a plan with missing skills for the empty target. The installer checks the manifest, archive paths, package hashes and extracted trees. Reusing a directory containing the same release's artifacts stops the build. A dirty preview cannot serve as release evidence.

For an existing installation, [plan against the last complete deployment record](docs/harness/MACHINE-JOB.md#plan-from-a-verified-baseline). Preserve unexplained edits. [Recover an interrupted run](docs/harness/MACHINE-JOB.md#interrupted-install-or-rollback) before retrying.

## What a merge releases

After validation passes on `main`, [automatic release](.github/workflows/harness-auto-release.yml) compares `skills/` and `contract/templates/canon-block.md` with the last release. Changes there trigger a [repeat build, installer test, immutable publication and registration](.github/workflows/release.yml). An approved release becomes eligible for automatic installation on the PCs. Review this effect before merging.

Check [the release and each client separately](docs/harness/MACHINE-JOB.md#after-a-release). A skill archive excludes the repository adapter and helper scripts. Cloud uploads remain supervised. See the [cross-client design](architecture/CROSS_CLIENT_RELEASE_SYSTEM.md) for the full approval and rollback process.

## Proposal and presentation production

For a client, partner or investor use [proposal-engine](skills/proposal-engine/SKILL.md). For a standalone executive exhibit, deck or outline use [strategy-decks](skills/strategy-decks/SKILL.md). Both use Strategist for the argument. Keep working data and recipient drafts outside the repository. The three fictional briefs live in evals/fixtures/proposal-engine, outside the installed skills.

With [the pinned dependency](skills/strategy-decks/UPSTREAM.md), a Strategist checkout after npm ci and LibreOffice on PATH, run the offline acceptance suite from this directory.

    python -B scripts/test-proposal-packs.py /path/strategist /path/hire-your-mck

It rebuilds every example, reopens the Office files, compares chart data with the brief and workbook, checks the PDF text and page counts, and verifies that private walk-away conditions stayed private. The authored trigger and behaviour suites are separate from this automated check.
