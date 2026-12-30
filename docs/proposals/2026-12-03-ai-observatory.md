# The AI observatory: one compounding record of where AI is going, 2026-12-03

Status: applied in this change for ai-harness's part (the registry row, the store references and this record). Krish approved the observatory plan on 2026-12-03 and chose to build and push the first wave across six repositories. The North Star wording below is proposed; only Krish locks it.

**Historical text, 3 December.** The original status, quotes, derived bullet and walls below are retained for audit. The third quotation, calls bullet and walls paragraph are superseded for audience and publication only from 28 December. Read [current forecast visibility](#forecast-visibility) and the [locked North Star](https://github.com/krishanraja/ai-observatory/blob/48d466fb89b59da1a423d4dc4d97df483788096a/docs/NORTH_STAR.md) before using this record.

```
Ruling (Krish, 2026-12-03): the observatory serves leaders (Mindmake) and Make Your Mind Up first; a data product one day, not soon.
Ruling (Krish, 2026-12-03): six domains: sentiment about AI inside businesses, AI startups by number, size and growth, leader and org adoption, capability and models, work and jobs, money and power.
Ruling (Krish, 2026-12-03): calls are dated, scored and internal only; Make Your Mind Up stays 5 Whys and the 24 Nov ruling stands for content.
Ruling (Krish, 2026-12-03): collection is exhaust first; small cheap additions are proposed with their cost.
Ruling (Krish, 2026-12-03): a new private specialist repository, ai-observatory, owns reading, calling and scoring; storage stays in control-center's trend tables.
Ruling (Krish, 2026-12-03): private inputs come in as counts and metadata only, including personal-hunter's role counts as a named exception outside the OS.
```

Each is in the body of the commit that changes the files it governs.

## The problem

Every engine in the fleet already reads evidence about how AI is changing, and almost none of it is kept. A roll call of 13 repositories on 2026-12-03 found:

- **A store that exists and is barely fed.** Control Center's `trend_observations` is append-only by trigger and grows by about 150 rows a week, all from content-engine. Its weekly metrics and momentum have no reader. Its entity list has not changed since September.
- **About a dozen collectors that throw their reads away.** The hub drops its rejects, CTRL deletes its pools after 45 days, AEO re-lands delete earlier rows, mindmake's price snapshot holds nothing live, and growth-mindmake discards its AI-anxiety reads.
- **No one who reads it, and no calls.** Nothing turns the record into a dated view of where AI is going, and nothing is scored, so nothing compounds.

The cost is the asset Krish wants within six months: a record nobody else can rebuild, and calls on it that are honestly scored.

## The decision

Four steps, in order:

1. **Stop losing data.** Each repair carries a test that fails if the path deletes or overwrites again.
2. **Feed the one store through one way in.** content-engine keeps writing directly; every other writer uses one additive Control Center route on its own engine bearer. No repository imports a shared module, and no other project gets the OS service key.
3. **Score calls only against fixed external series** that can be backfilled (model prices and benchmarks, company incorporations, public economic series, the fleet's own meters), never against the fleet's own feed counts, which move whenever a collector changes.
4. **Grow from there**, one domain at a time, ordered by which domain still lacks a qualifying series.

## The rulings it rests on

All from Krish on 2026-12-03, when he approved the plan.

- **Who it serves.** Leaders (Mindmake) and Make Your Mind Up first. A data product one day, not soon.
- **Domains.** Sentiment about AI inside businesses; AI startups by number, size and growth; leader and org adoption; capability and models; work and jobs; money and power.
- **Historical wording from 3 December, superseded for visibility.** See [forecast visibility](#forecast-visibility). The 24 November content ruling still applies to open forecasts. Original bullet follows.
  > **Calls are internal only.** They are dated and scored. Leaders, the strategist and Krish see them. Make Your Mind Up stays 5 Whys, and his ruling of 24 November stands for content: no call appears in a piece.
- **Collection is exhaust first.** The record is built from what engines already read. Any small cheap addition is proposed with its cost first.
- **Ownership.** A new private specialist repository, `ai-observatory` (the name is proposed), owns reading, calling and scoring. Storage stays in Control Center's `trend_*` tables, so there is one home for the record and no copy.
- **Private inputs as counts and metadata only.** Claude usage metadata, leaders' AI-pressure choices, fleet model usage, and personal-hunter's role counts. personal-hunter is outside the OS; its counts are a named exception, and nothing else from it comes in.
- **The Supabase connector** is approved at the connector level. Schema changes still go through each repository's reviewed migration path.

## The North Star (proposed wording, for Krish to lock)

> By 3 June 2027, at least 50 machine calls resolved; their mean Brier score is lower than the frozen baseline's on the same calls, reported weekly with a 90% paired bootstrap interval on the Brier skill score, clustered by series.

- Krish's own calls are a separate track and do not count toward the 50.
- The state line starts at U4 until the first call resolves.
- It is the new repository's North Star once he locks it. It does not change ai-harness's own.

## How a call stays honest

- **Binary threshold questions on numeric series only.**
- **Baselines in code, versioned**, fitted only on rows retrieved before the call was made.
- **Thresholds by rule, never by the writer**, drawn from fixed quantiles of the baseline forecast, so no call can beat the baseline by construction.
- **A series is callable only after** at least 26 backfilled points and 4 weeks of fresh collection with no stall.
- **Independence caps.** At most 2 open calls per series per horizon; the 50 span at least 8 series across at least 3 domains.
- **Every call stays in the denominator.** One that cannot be checked counts as a failure and is reported.
- **Only Krish's tap records a ruling.** The machine proposes each outcome once a week in one batch on his one list; he confirms or overrides each, and overrides are logged.
- **Anti-echo.** His approvals and taste never rank observations or calls.

## Which part of ai-harness's North Star it moves

The harness's number is the corrections Krish has to give twice in a week (U5, read from `NOW.md`). This change moves it a little and says so plainly: without a registry row, a session that needs a dated view of where AI is going either invents one or asks Krish again; with the row on the neighbours table it finds the observatory, and until it is built it is told to say nothing answers rather than guess. Its main value is to the fleet's other numbers, not this one.

## What each repository gives and takes (first wave)

| Repository | Gives now | Takes |
|---|---|---|
| control-center | Migrations for `trend_measurements`, a readings side table, `trend_calls` and `trend_call_rulings`, and the specialist row; the one trend ingest route (`POST /api/trends/<caller>`, on the fleet model gate); `features.ai_trends` | Its trend record gets a reader |
| content-engine | Hub candidates and rejects into the observations store; AEO ingest re-land appends instead of deleting | Momentum and first-seen dates for plan-week, with no calls shown |
| ctrl | Removes the 45-day delete in its own database | Long-lived pool history |
| mindmake | The price snapshot repaired and posting through the route; daily counts of AI-pressure choices kept before the purge | Dated evidence for the pitch |
| growth-mindmake | WORRY tag counts in its report | Rising topics for its signals |
| ai-harness | This record; the `ai-observatory` registry row; symbolic `brain/stores.yaml` references for `trend_observations`, `trend_measurements` and `trend_calls` | Model-release series to attribute changes in corrections |
| internal-auditor | Nothing new; it reads the quiet-source alarms it already sees | One fewer prose-only record |

Deferred to a second wave, after calls are live: growth-makeyourmindup radar ids, claude-archive and miner usage series, the auditor's cache and judge-draft snapshots, ghostwriter theses as Krish-track calls, the makeyourmindup and research-library backfill (as observations only), embeddings in a sibling table, mindmake's AI-stack panel and further company series (each with its cost first), and personal-hunter's counts.

Needs Krish's own ruling before anything is built: taste-engine sending its future-of-AI claims and card opinions to the trend store. Its rule 11 today allows only the taste ledger and the auditor.

## What changes here

| File | Change |
|---|---|
| `state/fleet.yaml` | An `ai-observatory` registry row: scope `in`, layer `specialist`, moments `plan` and `close`. Its role and call say it is planned and not yet built, and that until it is, nothing answers. It is not added to the canon surfaces under `repos`: there is no repository to sync yet. |
| `skills/krish-principles/references/capabilities.md` | Regenerated with `node scripts/render-capabilities.mjs --write`; never edited by hand. |
| `brain/stores.yaml` | Three `reference` entries, `trend_observations`, `trend_measurements` and `trend_calls` (which covers `trend_call_rulings`), owned by control-center and named by table only, with no project address. |
| `docs/proposals/2026-12-03-ai-observatory.md` | This record. |

## Not in this change

- **The canon sync, the steward fleet and the cloud routing.** (Done 2026-12-21 in krishanraja/ai-harness#416, except the cloud routing; see Revisions.) On 2026-12-03, when this was written, the repository did not exist yet, and the plan was that when it was created it would join `repos`, `docs/steward/fleet.json` and the repository administration exclusions in its own change, as ghostwriter did.
- **Any migration or route.** Those are control-center's, through its own reviewed change (the trend tables and `POST /api/trends/<caller>`). Nothing here is applied to a live database. `brain/stores.yaml` says in each new table's holds line that it is planned until that change is applied.
- **The North Star.** Proposed wording only; Krish locks it in the new repository.

## The walls

**Historical paragraph from 3 December.** The second sentence was superseded for audience and publication by the [25 December decision](#forecast-visibility). The other safeguards stand.

> Nothing widens. Calls are internal only and never published. Nothing sends, posts or spends without Krish's yes; paid model calls go only through Control Center's fleet route inside its caps. Public repositories and runners carry no verbatim text and no infrastructure identifiers; this file and the store entries name tables, never a project. Only his tap records a ruling.

## Rollback

Revert this change. The registry row and store references go, the neighbours table re-renders without the observatory, and no other repository is affected.

## Revisions

- Revised 2026-12-03, after krishanraja/ai-harness#349 merged: the registry row first called the trend ingest route built; it ships in control-center's own change and is live only once that change is applied. The store rows gained first_seen and say in words whether each table is live or planned, so a planned table never reads as live. (A first revision added status, status_source and valid_from keys; they were dropped in the same pull request as an unasked schema change.)
- Revised 2026-12-03, once live: control-center's trend tables and route were applied and read back, mindmake's Artificial Analysis feed wrote its first measurements, and krishanraja/ai-observatory was created with its scoring core, at Krish's ask ("open the PRs merge to main, and create the \"ai-observatory\" repo" and "do everything else end to end", 2026-12-03). The registry row and the store rows now say so; ai_trends is not served yet.
- Revised 2026-12-03, reading live: the observatory's weekly job ran live against Control Center protocol 1.57.0, posted 689 measurements across 13 series (8 FRED series, the fleet meter, three Artificial Analysis aggregates built on 69 backfilled days) and posted the first reading, which Control Center serves as ai_trends: in full to private engines, as counts and momentum to public ones (unchanged from the access rule above). Calls, the weekly verdict batch and Krish's rulings are built at his ask ("make a plan to complete this all here one by one on autopilot til done and merged to main", 2026-12-03, building the dated, scored calls ruled above); calls start once a series meets the rule above, at least 26 backfilled points and 4 weeks of fresh collection with no stall.
- Revised 2026-12-21, joining the fleet lists: the repository has existed since 2026-12-03, so the line under "Not in this change" that said otherwise is superseded. krishanraja/ai-harness#416 adds ai-observatory to `repos` in `state/fleet.yaml` and to `docs/steward/fleet.json`, and excludes it from the repository administration publisher until Krish accepts it by name. Cloud routing is still not done.

- Revised 2026-12-30, forecast visibility. The third original quotation, audience list and publication sentence in The walls describe the 3 December position. The decision of 25 December supersedes those terms alone from 28 December. The [reader review](2026-12-30-observatory-readers.md) traces this change through the registry and generated guide.

## Forecast visibility

On 25 December Krish chose “Clients first, then everyone (Recommended)”. [The recorded decision and rule 2](https://github.com/krishanraja/ai-observatory/blob/080f26801cf12a8010692cdacdb9b94dac52f510/AGENTS.md#L22-L29) explicitly amend the 3 December ruling. Effective Monday 28 December 2026, the following governs.

- **Open.** Krish, the strategist and Mindmake's paying clients alone can see an open forecast. Public engines still receive counts and momentum only. No open call appears in a piece.
- **Scored.** A public account must show the original date and claim, outcome and score. Include wrong calls as well as right ones. As set out in the [existing weekly process](https://github.com/krishanraja/ai-observatory/blob/48d466fb89b59da1a423d4dc4d97df483788096a/docs/RUNBOOK.md#showing-a-call), decisions arise only for due calls in the weekly batch. After the ruling, the writer prepares the individual posts. Each waits for Krish's approval. No partner can stand in for him. A score, a ruling, a reader permission and a publication decision are separate.
- **Unchanged.** The 26-point and four-week gate, baseline, scoring denominator, private store and approval requirements all stand. The weekly reading and the search for editorial questions do not wait for a post. A lead never carries publishing permission.
