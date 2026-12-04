# Voice tools on the neighbours table, 2026-12-04

Status: applied in this change.

## The ask

Krish, 2026-12-04, after the voice-fleet work merged: "Make sure you update the documentation with what's possible everywhere you need to so these functionalities can be utilised." A read of `skills/krish-principles/references/capabilities.md` on main found that it named none of the voice tools another repository can use, so a session elsewhere could not find them from the table.

## Which part of the North Star it moves

The corrections Krish gives twice in a week: "you did not know that existed", at the one table every session reads before it builds. A session in content-engine that holds a clone take, or one that holds a private recording, now finds the tool that handles it instead of building or asking for its own.

## The gap

- krish-clone's row named the registry and `clone likeness`, but not `clone gate` (krish-clone #26 and #27, `docs/GATE.md`, read 2026-12-04), which judges a generated voice take before Krish hears it. Since content-engine #1109, content-engine's `ve ingest` and `ve file` read its report and refuse a failed take, so content-engine is a caller from another repository.
- content-watcher's row named readings and media fetches, but not `content-watch transcribe` (content-watcher README "Transcribing a conversation" and AGENTS.md, read 2026-12-04), which any session holding a recording of people talking can run.

Left out on purpose, because no other repository calls them: content-watcher's `bench-speech` (it compares content-watcher's own two speech kernels), content-engine's `ve coach`, full-time's soundbites and push disclosure, and control-center's transcription meter and spoken orb receipt. Each is documented in its own repository, and `docs/proposals/2026-12-04-voice-across-the-fleet.md`, "What landed", points to each.

## The registry is the one source; the panel does not read it

`state/fleet.yaml` is in this change's diff and is the only home of each row. The rendered table carries the generator's notice and `node scripts/render-capabilities.mjs` fails on any difference between the two, so a re-render always wins with the registry's text (Ruling, Krish, 2026-12-02: capabilities.md is generated from state/fleet.yaml). The judge panel reads only contract/, skills/ and brain/, so each changed registry value is quoted here whole.

## Old and new wording

Each old wording is recorded with `valid_until: 2026-12-04`, the day it stopped being current. Each added sentence is `first_seen: 2026-12-04`; the rows themselves keep their `first_seen: "2026-11-29"`, because the rows are not new.

- **krish-clone `capability`.** Kept whole, with one sentence added at its end (`first_seen: 2026-12-04`). Current value:
  > Holds the one registry of synthetic Krish voices and likenesses he approved (bound by sha256 and his words), and judges any generator's stills or video against his own photos (read from krish-clone docs/REGISTRY.md and AGENTS.md, 2026-11-29). It also gates every generated voice take against his real clips before he hears it (`clone gate`, identity and delivery checks, each take report carrying its file and sha256; krish-clone docs/GATE.md, read 2026-12-04; docs/proposals/2026-12-04-voice-tools-in-the-registry.md). Supersedes the route "content-engine's takes intake (board/_takesIn.ts)"; that intake only quotes this registry's rule to a session, so the registry is the source and the intake keeps working (docs/proposals/2026-11-29-registry-matches-the-repos.md).
- **krish-clone `call`.** Kept whole, with one clause added after the `clone likeness` clause (`first_seen: 2026-12-04`). Current value:
  > Read config/synthetic-approvals.json live from main (docs/REGISTRY.md), as content-engine's ve lint does; run `clone likeness --real <his photos> --clone <generated>` on his machine; for voice takes, `clone gate --real <his clips> --takes <folder> --out <a folder outside the repository>` on his machine before a clone take is ingested, whose `gate-report.json` content-engine's `ve ingest` and `ve file` read as the piece's `clone-gate.json` and use to refuse a failed take, whatever the report's `trusted` field says about calibration against his labels (docs/GATE.md). Krish approves each entry on his own say-so whenever one is proposed (Ruling, Krish, 2026-11-15, in docs/REGISTRY.md); every ElevenLabs or HeyGen call needs his yes first (krish-clone AGENTS.md).
