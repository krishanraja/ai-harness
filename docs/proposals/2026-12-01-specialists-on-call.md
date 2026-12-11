# Specialists on call, by moment, 2026-12-01

Status: applied in this change. Krish asked for it on 2026-12-01 and, the same day, asked for it merged: "Merge to main and then finish off the things you didn't do."

## The ask

Krish, 2026-12-01: "Can you ensure that these repositories are all able to be included in any given session proactively by that session? When they are going to help the outcome, they need to act like a fleet of on-call specialists that come in when the job requires it to have their say and improve the outcome."

He named twelve: ai-harness, control-center, strategist, filearchives, internal-auditor, divergence-engine, taste-engine, claude-archive, software-qa, content-engine, humour-engine and content-watcher.

## What was already there

Every one of the twelve has a row in the registry (`state/fleet.yaml`), so every one is in the neighbours table (`skills/krish-principles/references/capabilities.md`) with what it does, how to call it and when. The canon's Neighbours rule tells a session to read that table "before you build or decide". The cloud routing names each neighbour (docs/proposals/2026-11-25-name-every-neighbour.md). The internal auditor's neighbours check measures whether sessions use them.

## The three gaps this closes

1. **The table was read once, at the start, and never again.** A specialist that should come in at the check (the build floor, the voice check, the humour read) was only reached if a session remembered the table at that moment. The two skills every material session already passes through, `strategy-brief` (the plan) and `verification-loop` (the check), said nothing about repositories, so a plan chained skills and never a neighbour. Now:
   - each in-scope registry row that is not a product carries `moments`: plan, make, check, handoff or close;
   - `scripts/render-capabilities.mjs` renders "Who to call, by moment" at the top of the table, and fails the registry when an in-scope specialist, service, producer, hub, keeper or doctrine row has no moment or an unknown one (`scripts/test-render-capabilities.mjs` proves each case fails);
   - `strategy-brief` step 7 runs down the roster and names each repository that fits, when it comes in and how it is called, and the ones ruled out;
   - `verification-loop` checks the named specialists had their say and runs the check line for any the plan missed; a specialist that should have been called and was not is `not run`, never a silent pass.
2. **software-qa never carried the canon block.** It was the one specialist of the twelve that is not a canon surface, so a session started there never learned the Neighbours rule. It joins the canon sync on the same terms as humour-engine, divergence-engine and dothinkdo: a row under `repos` in `state/fleet.yaml`, a steward row in `docs/steward/fleet.json`, and excluded from the repository administration publisher (`contract/repository-administration.json`, with its dated record) until Krish accepts it there by name.
3. **claude-archive's canon block stopped at v2026.11.14.5.** Its canon sync pull request (#5) sat open from 16 Nov because the vault check failed on the push run: the sync force-pushes its branch, so the push event's `before` commit no longer existed. Fixed in claude-archive#9 (compare with the merge base of main when `before` is gone), merged 2026-12-01; #5 then went green and merged the same day, and claude-archive's AGENTS.md now carries v2026.11.30.1 with the Neighbours rule (read back from main).

## The moments

| Moment | What the session is doing |
|---|---|
| plan | deciding what to do: strategy, ideas, state, earlier sessions, a pasted post to read |
| make | making it: UI from the library, taste read before writing, likeness, assets, research found |
| check | before anyone sees it: build floor, voice check, humour read, sameness score, likeness check |
| handoff | something leaves the session: Krish's yes, a file sent, a folder changed, a fault you cannot fix |
| close | closing out: a stated preference to the taste ledger, a repeated correction to the harness |

The moment assigned to each row is a reading of that row's own **When**, never a new trigger. A row's capability, call and when are unchanged.

music-watcher is on no moment line. Rule 8 protects music, so a production moment never routes through it; its row carries `moments_exempt` with that reason instead, and the renderer names it under the table as on no line. A row is either on moment lines or exempt with a reason in words; the renderer fails anything else.

The roster says where to look, never what to call. strategy-brief applies the minimum-chain rule to repositories exactly as to skills: only a repository whose **When** fits joins the chain, and the narrowest owner still wins. A micro brief skips the roster. Each specialist's own rule (the humour read, the voice check, the divergence namespace) stays in its own home; verification-loop only checks that it ran. A growth engine or divergence namespace is the session's own venture's only, a handoff call prepares and never sends, and a line is no priority order (PORTFOLIO.md is).

## Measuring the seven no connector reaches

strategist, filearchives, software-qa, content-watcher, krish-clone, claude-archive and music-watcher were "not measurable" in the auditor's neighbours check: no connector tool reaches them. strategy-brief step 7, the one home of the rule, now asks a committed piece of work to carry `Specialists-called: <names>` (or `none`) in its commit body. internal-auditor reads that trailer from the commits it already gathers (`specialistsTrailer`, `withTrailerUse` in its `src/neighbours.ts`); once one commit in the window carries it, every capability is measured. Before the first trailer nothing changes, so a convention nobody uses yet never reads as nobody using the specialists.

## The exact writes the judge panel does not read

The panel reads contract/, skills/ and brain/ and the files they cite. Two data files change too; their changes are below, read from the files at this change's head, so the whole change can be replayed from here. `scripts/render-capabilities.mjs` and `scripts/test-render-capabilities.mjs` are cited from capabilities.md, so the panel reads them directly.

`state/fleet.yaml`, the `moments` (or `moments_exempt`) each registry row gains, and nothing else on those rows:

| Registry row | moments |
|---|---|
| ai-harness | plan, close |
| control-center | plan, check, handoff |
| internal-auditor | handoff, close |
| strategist | plan |
| divergence-engine | plan, check |
| humour-engine | check |
| answers-engine | plan |
| filearchives | handoff |
| software-qa | make, check |
| sendlinks | handoff |
| content-watcher | plan, make |
| taste-engine | make, close |
| krish-clone | make, check |
| content-engine | plan, make |
| growth-makeyourmindup | plan |
| growth-mindmake | plan |
| growth-heartside | plan |
| growth-full-time | plan |
| growth-legibility | plan |
| claude-archive | plan |
| music-watcher | none (moments_exempt: Rule 8 protects music, so it is on no moment line; call it only when Krish brings his own music.) |

`state/fleet.yaml`, the new canon surface under `repos` (the whole entry):

```yaml
  - name: software-qa
    canon_target: AGENTS.md
    entry: CLAUDE.md
    rules_files: [AGENTS.md]
    note: >-
      The UI library and the build floor every build checks against, and venture QA evidence. A
      registry specialist and the one specialist that did not carry the canon block, so a session
      started there never learned the Neighbours rule or the on-call roster. Admitted to the canon
      sync on the same terms as humour-engine and divergence-engine, at Krish's ask of 2026-12-01
      that every specialist can be brought into any session. Out of the repository administration
      publisher until Krish accepts it there by name.
```

`docs/steward/fleet.json`, the new steward entry (the whole entry):

```json
{
  "name": "software-qa",
  "product": "software-qa (the UI library, the build floor and venture QA evidence)",
  "docs_roots": [
    "docs"
  ],
  "state_doc": "NOW.md",
  "history_dir": "docs/history",
  "truth_files": [
    "docs/NORTH_STAR.md"
  ],
  "docs_check": null,
  "rules_files": [
    "AGENTS.md"
  ],
  "write_allowlist": [
    "**/*.md"
  ]
}
```

## Not in this change

- The canon text. Its Neighbours rule already points at the table; the roster now sits at the top of that table, and the Route already passes every material session through strategy-brief and verification-loop. A canon edit would open a sync pull request in every repository for no added reach.


## What a person will see

The weekly scorecard's neighbours line: today it reads "7 not measurable". Once sessions carry the trailer, that number goes to 0 and any specialist nobody called is named there for Krish, with its moment. That is the first outside signal this change works; a renderer test alone is not.

## Which part of the North Star it moves

The corrections Krish gives twice in a week. "You did not know that existed" and "why did nobody check this before I saw it" are the same correction given at two moments; the roster puts the specialist in the plan and the check, where the correction used to land.

## The walls

Nothing widens. Every call still goes through the specialist's own route and walls; the roster names when to ask, not what may be posted, sent or spent. software-qa is private; its canon block carries no figure.

## Rollback

Revert this change and internal-auditor#48 (its trailer reader does nothing without a trailer). Rows without `moments` fail the renderer only once this change is in, so a revert is clean; software-qa keeps whatever block it has until the next release reports it stale.
