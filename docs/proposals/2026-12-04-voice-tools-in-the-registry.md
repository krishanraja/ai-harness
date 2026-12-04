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
- **content-watcher `capability`.** Kept whole, with one sentence added at its end (`first_seen: 2026-12-04`). Current value:
  > Reads a pasted post link, or a file dropped in the Inspiration folders (screenshots included), into a text reading and files it. It also fetches a post's media or audio for another repository (content-watch fetch, content-watch audio), the route music-watcher's AGENTS.md already sends sessions to (read from content-watcher AGENTS.md and docs/FALLBACKS.md, 2026-11-29; the build Krish asked for on 2026-10-24). It transcribes a recording of people talking into a named-speaker transcript on the machine that holds it, local only and filing nothing (`content-watch transcribe`; README "Transcribing a conversation", read 2026-12-04); docs/proposals/2026-12-04-voice-tools-in-the-registry.md).
- **content-watcher `call`.** Kept whole, with one clause added at its end (`first_seen: 2026-12-04`). Current value:
  > Control Center's inspiration queue, or content-engine api/watch, for a reading; for media or audio, run content-watch on the machine that holds the file (docs/FALLBACKS.md lists each platform's route); for a transcript, `content-watch transcribe <file> --speakers N` there too (content-watcher AGENTS.md says where and how on each machine).
- **content-watcher `when`.** Replaced. Old, `valid_until: 2026-12-04`: "A link or screenshot should become a reading Krish can use, or you need a post's media or audio." New, `first_seen: 2026-12-04`:
  > A link or screenshot should become a reading Krish can use, you need a post's media or audio, or a private recording of people talking needs a transcript.

  Nothing is retired: both old triggers stay, and one is added. A reader holding the old row loses nothing; it also misses only the transcript trigger.

`skills/krish-principles/references/capabilities.md` is regenerated by `node scripts/render-capabilities.mjs --write`, which reports no drift afterwards; `node scripts/test-render-capabilities.mjs` passes.

## When it runs and who acts on it

- `clone gate` runs on Krish's home computer, where his clips live, before any clone take is ingested into a content-engine piece. Its report is what content-engine's `ve ingest` and `ve file` read, so the outcome reaches the piece's maker without Krish carrying it: a failed take is refused there, and he hears only takes that passed. content-engine refuses a failed take whenever a report is placed beside the piece, whatever the report's trust (content-engine `scripts/velib/clone_gate.py`, read 2026-12-04); the report's own `trusted` field says whether his labels have yet calibrated it (80% agreement over at least 10 takes, krish-clone `docs/GATE.md`), so whoever places a report places it knowing that.
- `content-watch transcribe` runs on the machine that holds the recording, the laptop for a private one (content-watcher AGENTS.md), and hands Krish the transcript path.

The outcome outside this repository is a content-engine session that finds `clone gate` from the table before it ingests a clone take. It is checked the next time a clone take is ingested: the piece's folder either holds a `clone-gate.json` or it does not.

## The walls

Naming a tool in the table is not leave to run it anywhere. `clone gate` calls no platform; any regeneration it leads to still needs his yes and `reserve_credit_spend`. `transcribe` is local only and files nothing. Nothing here changes a contract, a skill's text, a canon block or a routing row.
