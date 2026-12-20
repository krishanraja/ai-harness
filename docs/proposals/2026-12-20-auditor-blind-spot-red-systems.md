# Close the auditor's recurring blind spot: red systems, 2026-12-20

Status: proposed by internal-auditor. It merges itself only when the judge panel and the merge bot pass it; a slug the panel blocks is never proposed again.

Source: internal-auditor weekly audit https://github.com/krishanraja/internal-auditor/actions/runs/50579980977

## Why

The internal auditor missed "red systems" 9 times in the last 30 days, across 1 repository, with no check flagging any of them beforehand. Three misses of one kind is a fleet pattern the doctrine does not yet cover, not one repository's slip. 23 days passed from the first miss to this proposal. The panel decides whether a rule, a skill step or a check belongs here; the auditor proposes and never merges.

## Evidence

- 2026-12-19 systems
- 2026-12-19 systems
- 2026-12-19 systems
- 2026-12-19 systems
- 2026-12-19 systems
- 2026-12-19 systems
- 2026-12-19 systems
- 9 misses across 1 repository

## Change

### 1. `docs/harness/auditor-blind-spots.md`

Find:

```
<!-- internal-auditor: newest blind spot below this line -->

```

Replace with:

```
<!-- internal-auditor: newest blind spot below this line -->
- 2026-12-20: "red systems" was missed 9 times in 30 days across 1 repository, first on 2026-11-26 (systems). Proposal: docs/proposals/2026-12-20-auditor-blind-spot-red-systems.md.

```

Nothing here widens what any repository may send, post or spend.
