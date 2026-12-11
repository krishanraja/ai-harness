# Close the auditor's recurring blind spot: product bugs Krish saw first, 2026-12-06

Status: proposed by internal-auditor. It merges itself only when the judge panel and the merge bot pass it; a slug the panel blocks is never proposed again.

Source: internal-auditor weekly audit https://github.com/krishanraja/internal-auditor/actions/runs/47607489472

## Why

The internal auditor missed "product bugs Krish saw first" 5 times in the last 30 days, across 2 repositories, with no check flagging any of them beforehand. Three misses of one kind is a fleet pattern the doctrine does not yet cover, not one repository's slip. 9 days passed from the first miss to this proposal. The panel decides whether a rule, a skill step or a check belongs here; the auditor proposes and never merges.

## Evidence

- 2026-11-26 screenshot
- 2026-11-26 screenshot
- 2026-11-26 screenshot
- 2026-11-26 screenshot
- 2026-11-26 screenshot
- 5 misses across 2 repositories

## Change

### 1. `docs/harness/auditor-blind-spots.md`

Find:

```
<!-- internal-auditor: newest blind spot below this line -->

```

Replace with:

```
<!-- internal-auditor: newest blind spot below this line -->
- 2026-12-06: "product bugs Krish saw first" was missed 5 times in 30 days across 2 repositories, first on 2026-11-26 (screenshot). Proposal: docs/proposals/2026-12-06-auditor-blind-spot-product-bugs-krish-saw-first.md.

```

Nothing here widens what any repository may send, post or spend.
