# Route cross-story AI questions to the Observatory

Status: implementation requested by Krish. Last reviewed against Fleet on 30 December 2026. Recheck on any role, scope, capability, profile or matcher change and on a routing miss. Review the profiles and independent cases before refreshing the reviewed digest and review date together in `scripts/test-context-routing.mjs`.

## Request and outcome

Krish asked to “Make sure everything that uses the upgraded observatory is upgraded to match too” and for “all documentation correct, so that anything that needs to use this engine knows how to use it in full”. This covers both the capability guide distributed to clients and finding its reader instructions. He also asked for connections across the entire news collection. The existing specialist owns this work.

This supports the job of filling the room. A leader weighing a decision should be able to trace a connection to the original reports and see what would disprove it. Within 90 days check whether a verified lead helped an existing opportunity reach a conversation or paid room. Do not count a headline, impression or routing match as an outcome.

## Two documentation changes and their limits

1. Extend the [context routing review](2026-12-29-context-routing.md) with three specific AI news phrases and two independent questions. The work list, matcher, scoring, exclusions, private boundaries and permissions stay unchanged.
2. Amend the Observatory entry in `state/fleet.yaml` and regenerate the capability guide. The [prior entry](https://github.com/krishanraja/ai-harness/blob/da4b1bff0a9a49044c602a682996d50bd1a97a54/state/fleet.yaml#L557-L565) is the historical record through this review. Preserve its original [proposal](2026-12-03-ai-observatory.md), live receipts, supersession of ai-harness#351, counts-only public read, private input boundary and 26-point, four-week gate. The [news method](https://github.com/krishanraja/ai-observatory/blob/48d466fb89b59da1a423d4dc4d97df483788096a/docs/NEWS_METHOD.md) and [shared route](https://github.com/krishanraja/control-center/blob/1ecf009fa2ce10dd979323dd91166cbff8806177/docs/app/everywhere/trends.md) document existing discovery, revisions and holds.

The 3 December description of calls as “internal only” and “never published” was superseded for forecast visibility alone by [Krish's 25 December decision, Observatory rule 2](https://github.com/krishanraja/ai-observatory/blob/080f26801cf12a8010692cdacdb9b94dac52f510/AGENTS.md#L22-L29), effective 28 December. The original wording remains in the historical entry. Open calls stay out of content. That rule governs the separate client audience and each scored post, right or wrong. Only Krish can approve each post or record his ruling. Nothing proceeds while a decision waits. For an ordinary news question no forecast decision is needed.

This change grants no right to publish, post, send or spend. The harness reader does none of these. The specialist's approved model jobs already use the capped fleet route under rule 9. A budget ceiling is never permission. No dispatch, audience, spend limit or approval workflow changes here.

## Verification

Run `node scripts/render-capabilities.mjs`, `node scripts/test-context-routing.mjs` and `node scripts/brain-rules.mjs --check`. The profile change is recorded in the rule ledger. The capability file is generated from Fleet and checked by the renderer and the reviewed digest. Replay the same profiles in Control Center with `npx tsx scripts/replay-context-routing.mts ../ai-harness`. Confirm the served profile version separately. Local checks do not prove a client has installed the release.
