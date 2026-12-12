# Activity kinds: the contract's exemption, 2026-12-12

Status: ruled. Follows docs/proposals/2026-12-12-activity-kinds.md (merged in #387), on the same ruling: every session is work, a personal project he named, or private; personal goes sealed to its own lane, private is never reported (Ruling, Krish, 2026-12-12).

## What it narrows

Three texts said every session reports. Two were narrowed in #387: the routing paragraph in `adapters/cloud/account-routing.md` and the canon's Activity clause. This change narrows the third, the `report_activity` exemption in the operating contract's Authority section, to work or a personal lane, a private session reporting nothing. `docs/proposals/2026-12-11-activity-receipts.md` and its amendment each carry a line saying they are narrowed in part.

## What it does not change

A session that changed a repository still writes that repository's closeout note: these kinds decide only what Control Center's activity log receives.

## Sources read (2026-12-12)

- ai-harness main after #387 merged: `contract/krish-operating-contract.md`, `contract/templates/canon-block.md`, `brain/rules.yaml`.
- The list of lanes is `PERSONAL_LANES` in krishanraja/control-center `src/lib/activity.ts`, in pull request #1143.

## Which part of the North Star it moves

The same as the proposal it follows: one rule at the source, read the same way in every text, so no assistant has to be corrected twice on what to report.
