# Close the auditor's recurring blind spot: broken builds, 2026-12-13

Status: proposed by internal-auditor. It merges itself only when the judge panel and the merge bot pass it; a slug the panel blocks is never proposed again.

Source: internal-auditor weekly audit https://github.com/krishanraja/internal-auditor/actions/runs/49065865411

## Why

The internal auditor missed "broken builds" 6 times in the last 30 days, across 5 repositories, with no check flagging any of them beforehand. Three misses of one kind is a fleet pattern the doctrine does not yet cover, not one repository's slip. 12 days passed from the first miss to this proposal. The panel decides whether a rule, a skill step or a check belongs here; the auditor proposes and never merges.

## Evidence

- 2026-11-30 red-main
- 2026-12-09 red-main
- 2026-12-10 red-main
- 2026-12-11 red-main
- 2026-12-12 red-main
- 2026-12-12 red-main
- 6 misses across 5 repositories

## Change

### 1. `docs/harness/auditor-blind-spots.md`

Find:

```
<!-- internal-auditor: newest blind spot below this line -->

```

Replace with:

```
<!-- internal-auditor: newest blind spot below this line -->
- 2026-12-13: "broken builds" was missed 6 times in 30 days across 5 repositories, first on 2026-11-30 (red-main). Proposal: docs/proposals/2026-12-13-auditor-blind-spot-broken-builds.md.

```

Nothing here widens what any repository may send, post or spend.
