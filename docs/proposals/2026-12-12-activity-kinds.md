# Activity: work, a personal project, or private, 2026-12-12

Status: ruled. Krish, 2026-12-12, asked how Control Center should tell what concerns his OS from what does not: a slammed finger he asks an AI about, or a gig he is going to, which is no work but which his music-watcher repository should know. He said yes to this plan.

## The ruling

Every session decides what it is before it reports anything, because only the assistant knows what the chat was about:

1. **Work** for one of his ventures: reported as `docs/proposals/2026-12-11-activity-receipts.md` says.
2. **A personal project he named**: reported with that project's lane and no venture. The lanes are a list Control Center holds (`PERSONAL_LANES` in krishanraja/control-center `src/lib/activity.ts`), offered by `report_activity`; a lane not on it is refused. Its words are sealed by Control Center's vault and kept off every work view; the session working that project reads them privately.
3. **Private**, his health, family or private life included: never reported. When unsure, never reported.

Control Center also refuses a report that reads as his health or body, whatever it names, so an assistant that ignores the rule still keeps nothing private there.

## Rejected

Classifying on Control Center's side after the report arrives: it would mean keeping the private words first.

## Sources read (2026-12-12)

- krishanraja/control-center pull request #1143 (the lanes, the sealing and the health guard), branch head as pushed that day.
- ai-harness `adapters/cloud/account-routing.md` and `contract/templates/canon-block.md` at main that day.

## Which part of the North Star it moves

The first goal and its number: "no AI working for Krish ... needs the same correction twice", counted as corrections he had to give twice in a week. Without this, every assistant must be told again what is work and what is private, or private words land in a work log he then has to clean. One rule at the source, read by every session, removes that repeated correction. The number is still unmeasured (U4); this removes one known cause.
