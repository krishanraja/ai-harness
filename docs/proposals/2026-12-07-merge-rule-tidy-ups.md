# The merge rule, tidied after the judge panel, 2026-12-07

## Krish's approval

**Ruled.** Krish, 2026-12-07, in a cloud session: "every pull request in every session across every repository merges automatically". docs/proposals/2026-12-07-every-pull-request-merges-itself.md carried that ruling into the contract and the canon block (#368, merged the same day). This change only finishes it: the judge panel's second run on #368 flagged three loose ends, and each is answered here without widening anything.

## What it moves

The North Star asks that a ruling is learned once and shipped everywhere. A session that reads only the canon block, or opens an older proposal first, should learn the same rule the contract states. Three places still taught an older or narrower version.

## What a person will see

- docs/proposals/2026-11-23-auditor-fixes-auto-merge.md and docs/proposals/2026-11-24-auditor-merges-the-fleet.md each say, beside the bound that changed, that it was superseded in part on 2026-12-07 and point to docs/proposals/2026-12-07-every-pull-request-merges-itself.md, the same house pattern as the 2026-11-24 note already in the first.
- The canon block's standing exception names the two terms a session most needs and could not see before: a pull request with no checks merges once its head is quiet 30 minutes, and a docs steward run whose validator failed never merges. It still says the contract holds the exact terms; it grows by one short parenthesis and loses a clause that restated the purpose, and it restates no other term.
- The contract's merger sentence says "a bot pull request a newer run of the same kind supersedes is closed with a comment", with no list of kinds.

## Change

1. `contract/templates/canon-block.md`: the standing exception adds "(with no checks at all, once its head is quiet 30 minutes; never a docs steward run whose validator failed)" and drops "so no session leaves one waiting on a hand merge", so it gains the two terms for about 60 characters. Rendered into `AGENTS.md` by `scripts/render.mjs`.
2. `contract/krish-operating-contract.md`, Authority: "(a docs steward run, a canon sync, a scheduled Sunday ideas run)" is removed from the merger sentence. A scheduled Sunday ideas run is one venture's job, and the canon names no venture's detail. The kinds stay where they belong: docs steward runs and canon syncs in docs/proposals/2026-11-24-auditor-merges-the-fleet.md, Sunday ideas runs in docs/proposals/2026-12-07-every-pull-request-merges-itself.md, and all three in internal-auditor's own `AGENTS.md` and `src/prTriage.ts`.
3. The two older proposals carry their superseded-in-part notes.

## What it does not change

- What merges and what waits. The merger's terms in the contract are the same; only the example list is gone.
- The two phrases internal-auditor's merger reads from the contract on main to know it may act (`CONTRACT_MARK` and `EVERY_PR_MARK` in its `src/prTriage.ts`): both are untouched.
- A merge that would publish, send, post or spend is still Krish's decision, and ai-harness keeps its own merge bot and judge panel.
