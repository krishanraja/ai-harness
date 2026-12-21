# Krish AI Harness

Canonical source for Krish Raja's cross-client AI operating contract, personalized skills, routing rules, evaluations, and release artifacts.

## What it does for Krish

The harness is the brain structure of Krish's AI second brain: one operating contract, one routing contract and 35 skills, shipped identically to every AI that works for him, so a ruling he types once is learned everywhere and checked by hash on every copy. Of his three jobs it serves organise the mundane: its [North Star](docs/NORTH_STAR.md) number is the corrections he had to give twice in a week, driven to zero, and every correction never repeated is attention handed back for taste, rooms and the passions Ikigai rule 8 protects. Where that number stands, and the one next step that moves it, are at the top of [`NOW.md`](NOW.md); start there and push on that step first. The neighbours table (`skills/krish-principles/references/capabilities.md`) brings the creative specialists in at the right moment, and `docs/proposals/2026-11-29-the-second-brain.md` maps every repository to its job.

**This repository is public.** Anything committed here is readable by anyone and indexed permanently, so nothing in it is private. Krish chose to publish his ikigai, venture objectives, pricing and revenue here and in `krishanraja/control-center` (Ruling, Krish, 2026-10-05). control-center has been private since 2026-10-15; what it still publishes is `KRISH.md` and `PORTFOLIO.md`, at https://controlcenter.krishraja.com/api/canon/KRISH.md and beside it. Two limits still hold: no credentials, secret names or infrastructure identifiers, and no other person's personal details.

## Who Krish is

Who Krish is (his locked purpose, decision rules, the one queue in which his product portfolio rolls into the Mindmake mission, and his other standing rulings) lives in `skills/krish-principles/references/who-krish-is.md`, with his ikigai verbatim beside it in `ikigai-v5.md`. It ships inside `krish-principles` to every client, and the operating contract, the client adapters and the canon block point to it. What he works on (ventures, priorities, revenue) is dynamic and is read live from `krishanraja/control-center`, never copied here.

## Start here

Read `CURRENT.md` first. It is generated from the registry, heartbeats, deployment records, and live canary evidence. `NOW.md` is the longer narrative maintained by the documentation steward; it is not the live operational authority.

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
- `architecture/`: the governed GitHub-to-client release, rollback, freshness, and learning design.

Dynamic operational facts are retrieved from their live sources. They are not copied into skill bodies merely to make the harness feel complete.

## Validate

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\Test-Harness.ps1
```

The validator checks portable frontmatter, names, description limits, the 500-line main-file limit, reference integrity, UI metadata, duplicate manifests, required held-out suites, standalone package paths, CTRL stage numbering, adapter contracts, and high-confidence secret patterns.

## Build a preview release

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\Build-HarnessRelease.ps1 -ReleaseId preview
```

The builder requires a clean Git tree, validates first, then creates deterministic `.skill` archives and a release manifest containing the source commit, full source-skill SHA-256, manifest SHA-256, artifact SHA-256, and working-tree state. `-AllowDirtyPreview` exists only for testing the tooling and must not be used as release evidence.

## Plan or install a verified local release

`Install-HarnessRelease.ps1` defaults to a non-mutating plan. It verifies the clean release manifest, package hashes, archive paths, and extracted full-directory hashes before reporting exact, known-baseline replacement, explicitly reconciled replacement, unreconciled drift, and missing skills. `-Apply` refuses every unknown drift before mutation. A differing directory may be replaced only when it still matches the named prior deployment record or a release-bound reconciliation record matches both its current hash and the candidate hash. Approved replacements are backed up, installed, hash-verified, recorded, and transactionally rolled back on failure.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\Install-HarnessRelease.ps1 `
  -ManifestPath C:\path\to\release-v2026.08.05.1.json `
  -TargetSkillsDirectory C:\Users\krish\.claude\skills `
  -SurfaceId claude-code-user `
  -ExpectedDeploymentRecordPath C:\path\to\prior\deployment-record.json
```

GitHub validation runs on pull requests and `main`. A tag matching `harness-vYYYY.MM.DD.N` creates an immutable GitHub Release after another validation and repeat-build proof. Neither workflow installs or enables a client.

## Release boundary

A build does not install or publish anything. Local directory-link changes, Claude cloud uploads, enable/disable actions, credential changes, and external publication require their own explicit approval and verification.

See `architecture/CROSS_CLIENT_RELEASE_SYSTEM.md` for the governed automatic release and self-correction system. GitHub validation, immutable releases, local reconciliation, live canaries, heartbeat evidence, and controlled observation capture are active. Cloud catalogue uploads remain supervised because the personal catalogues expose no suitable unattended API.

Current release and surface status deliberately do not appear here. Run `node scripts/render-current-state.mjs --check` and read `CURRENT.md`.
