# Close the auditor's recurring blind spot: gate refused the week, 2026-12-27

Status: proposed by internal-auditor. It merges itself only when the judge panel and the merge bot pass it; a slug the panel blocks is never proposed again.

Source: internal-auditor weekly audit https://github.com/krishanraja/internal-auditor/actions/runs/52055725853

## Why

The internal auditor missed "gate refused the week" 3 times in the last 30 days, across 1 repository, with no check flagging any of them beforehand. Three misses of one kind is a fleet pattern the doctrine does not yet cover, not one repository's slip. 28 days passed from the first miss to this proposal. The panel decides whether a rule, a skill step or a check belongs here; the auditor proposes and never merges.

## Evidence

- 2026-11-29 red-main
- 2026-12-06 red-main
- 2026-12-20 red-main
- 3 misses across 1 repository

## Change

### 1. `docs/harness/auditor-blind-spots.md`

Find:

```
<!-- internal-auditor: newest blind spot below this line -->

```

Replace with:

```
<!-- internal-auditor: newest blind spot below this line -->
- 2026-12-27: "gate refused the week" was missed 3 times in 30 days across 1 repository, first on 2026-11-29 (red-main). Proposal: docs/proposals/2026-12-27-auditor-blind-spot-gate-refused-the-week.md.

```

Nothing here widens what any repository may send, post or spend.
