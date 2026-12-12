# Activity receipts, amended: one record each, one venture each, 2026-12-11

Status: ruled. Amends docs/proposals/2026-12-11-activity-receipts.md (ruled and merged in #384; its text stands, with one line added marking it superseded in part by this amendment) after the judge panel on #384 found the Activity clause gave a session's work a third home without naming how it relates, and set no venture bound. It narrows the clause; it widens nothing.

Narrowed in part on 2026-12-12 by docs/proposals/2026-12-12-activity-kinds.md and docs/proposals/2026-12-12-activity-kinds-contract.md: a session first decides whether it is work, a personal project on Control Center's list of lanes, or private, and a private session reports nothing. What this amendment says of work still stands.

Ruling (Krish, 2026-12-11): every session reports its own work to Control Center as it goes; report_activity needs no approval. The two limits below are not Krish's words: the judge panel asked for them, and they only narrow the ruling (one fact, one home; one venture's work never carried into another's). They widen nothing and cannot be cited to widen anything later.

Sources read 2026-12-11: control-center docs/app/os/activity.md and ADR-048 on main at b829d39 (krishanraja/control-center#1129 to #1132, all merged); ai-harness contract/templates/canon-block.md on main at f5ed9b8.

## How it relates to the records that already exist

One fact, one home. `report_activity` holds only what no other record holds: a receipt, across every tool, that a session started, made something, got stuck or finished, so the next session in another tool can continue. A session started from a session move still reports on the move itself with `report_session_move` (the move's own record, which its done-check closes); a session that changed a repository still writes its closeout note (that repository's own record). The activity receipt links to those where they exist and never restates them, so neither older rule is superseded.

## Venture bound

`get_work_context` is read for the work's own venture only, as the Divergence clause binds its namespace. Another venture's work is never carried into this venture's output.

## Which part of the North Star it moves

The first goal and its number: "no AI working for Krish ... needs the same correction twice", counted as corrections he had to give twice in a week. A session that does not know what another tool already did repeats it, and he corrects it again. One receipt per session, kept apart from the move report and the closeout note and read for the work's own venture, lets the next session start from what is true without a second copy that could drift. The number is still unmeasured (U4); this keeps the path clean, not the count.
