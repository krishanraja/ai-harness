# Activity: work, a personal project, or private, 2026-12-12

Status: ruled. Krish, 2026-12-12, asked how Control Center should tell what concerns his OS from what does not: a slammed finger he asks an AI about, or a gig he is going to, which is no work but which his music-watcher repository should know. He said yes to this plan.

## The ruling

Every session decides what it is before it reports anything, because only the assistant knows what the chat was about:

1. **Work** for one of his ventures: reported as `docs/proposals/2026-12-11-activity-receipts.md` says.
2. **A personal project he named**: reported with that project's lane and no venture. The lanes are a list Control Center holds (`PERSONAL_LANES` in krishanraja/control-center `src/lib/activity.ts`), offered by `report_activity`; a lane not on it is refused. Its words are sealed by Control Center's vault and kept off every work view; the session working that project reads them privately.
3. **Private**, his health, family or private life included: never reported. When unsure, never reported.

Control Center also refuses a report that reads as his health or body, whatever it names, so an assistant that ignores the rule still keeps nothing private there.

## What it narrows

Three texts said every session reports, and each now says the kinds first: the routing paragraph in `adapters/cloud/account-routing.md`, the canon's Activity clause in `contract/templates/canon-block.md`, and the `report_activity` exemption in the operating contract's Authority section. `docs/proposals/2026-12-11-activity-receipts.md` and its amendment each carry a line saying they are narrowed in part by this one.

## What it does not change

A session that changed a repository still writes that repository's closeout note as its rules say: these kinds decide only what Control Center's activity log receives. A build for a venture is work, never a personal lane; a lane holds only what its line on the list says.

## How we will know it worked

A personal lane is added as one entry on the list when Krish names a project. It worked when a music-watcher session reads tonight's gig through `read_personal_lane` with nothing of it in any work view, and when a private chat in any connected tool leaves no row in the activity log.

## Rejected

Classifying on Control Center's side after the report arrives: it would mean keeping the private words first.

## Sources read (2026-12-12)

- krishanraja/control-center pull request #1143 (the lanes, the sealing and the health guard) at commit 6ee3cd21209ef6c68ee30aa24eabf712ea45da8c: `PERSONAL_LANES` and `looksPrivate` in `src/lib/activity.ts`, `sealLaneWords` in `api/_lifeVault.ts`, migration `supabase/migrations/20261231280000_activity_lanes.sql`.
- ai-harness `adapters/cloud/account-routing.md` and `contract/templates/canon-block.md` at main that day.

## Which part of the North Star it moves

The first goal and its number: "no AI working for Krish ... needs the same correction twice", counted as corrections he had to give twice in a week. Without this, every assistant must be told again what is work and what is private, or private words land in a work log he then has to clean. One rule at the source, read by every session, removes that repeated correction. The number is still unmeasured (U4); this removes one known cause.
