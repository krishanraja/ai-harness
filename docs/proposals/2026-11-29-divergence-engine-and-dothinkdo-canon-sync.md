# divergence-engine and dothinkdo join the canon sync, 2026-11-29

Status: ruled and applied. Krish asked for it in the session of 2026-11-29 and ruled, in his words: "Happy to implement your recommendations for all". The recommendations he answered were the Serves line, the registry rows (`docs/proposals/2026-11-29-registry-matches-the-repos.md`), divergence-engine and dothinkdo as canon surfaces, and krish-raja renamed krishraja-site. The commit that applies it carries `Ruling (Krish, 2026-11-29): implement Claude's recommendations for all: the Serves line, the registry rows, divergence-engine and dothinkdo as canon surfaces, krish-raja renamed krishraja-site.`

## What changes

The same set of edits that brought humour-engine into the canon sync on 2026-11-24
(`docs/proposals/2026-11-24-humour-engine-canon-sync.md`), once for each repository:

| File | Change |
|---|---|
| `state/fleet.yaml` | divergence-engine and dothinkdo under `repos`, canon target `AGENTS.md`. |
| `docs/steward/fleet.json` | A steward row for each. |
| `contract/repository-administration.json` | Both in `excluded`: the publisher administers nothing there until Krish accepts them by name. Each has an `excluded_records` entry with actor Krish, date 2026-11-29, what it extends, who asked and this file as its source. |

No collision rule is added: the canon's Divergence rule already says what divergence-engine owns,
and dothinkdo is a product that owns no skill route.

## krish-raja renamed krishraja-site

krish-raja was a retired name for the krishraja.com repository, whose GitHub name is krishraja-site. Live config now uses krishraja-site: the publisher's targets, its repository profile and the validator's FLEET_KIT list.

Dated records are not edited. The 2026-11-14 acceptance `plan:fleet-kit-v1` in `contract/repository-administration.json` keeps the name krish-raja, as Krish approved it that day. The rename is its own dated record under `renamed` (actor Krish, date 2026-11-29, `supersedes: plan:fleet-kit-v1`, who asked and this file as its source), and `scripts/repository-brain.mjs` reads that acceptance, and the records in `brain/knowledge.jsonl` that name krish-raja, through the rename. A rename with no owner, date, source or superseded record fails to load.

## The walls

Nothing widens. divergence-engine is public, so its row and its block carry no private figure.
dothinkdo keeps `figures: private` in the registry. The canon sync opens pull requests in both
through the same route as every other fleet repository.

## Rollback

Revert the rows; each repository keeps the block it has until the next release reports it stale.
