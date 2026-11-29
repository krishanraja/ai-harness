# divergence-engine and dothinkdo join the canon sync, 2026-11-29

Status: ruled by Krish on 2026-11-29 ("Happy to implement your recommendations for all").

## What changes

The same set of edits that brought humour-engine into the canon sync on 2026-11-24
(`docs/proposals/2026-11-24-humour-engine-canon-sync.md`), once for each repository:

| File | Change |
|---|---|
| `state/fleet.yaml` | divergence-engine and dothinkdo under `repos`, canon target `AGENTS.md`. |
| `docs/steward/fleet.json` | A steward row for each. |
| `contract/repository-administration.json` | Both in `excluded`: the publisher administers nothing there until Krish accepts them by name. |

No collision rule is added: the canon's Divergence rule already says what divergence-engine owns,
and dothinkdo is a product that owns no skill route.

## The walls

Nothing widens. divergence-engine is public, so its row and its block carry no private figure.
dothinkdo keeps `figures: private` in the registry. The canon sync opens pull requests in both
through the same route as every other fleet repository.

## Rollback

Revert the rows; each repository keeps the block it has until the next release reports it stale.
