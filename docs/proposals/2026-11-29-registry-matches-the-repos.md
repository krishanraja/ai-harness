# The registry says what each repository really does, 2026-11-29

Status: proposed, not ruled, and not applied. The registry rows below wait on Krish's yes; until then `state/fleet.yaml` and the rendered `capabilities.md` stay as they are on main (the judge panel on krishanraja/ai-harness#335 held that the always-read table may not change ahead of a ruling). A fleet read on 2026-11-29 (the one written up in `docs/proposals/2026-11-29-the-second-brain.md`) found registry rows that disagreed with their own repositories. No `Ruling (Krish, ...)` line is claimed here; each change below is a correction of a row to its repository's own current files, cited to the file and the read date, and widens nothing.

## Why

Every session reads `skills/krish-principles/references/capabilities.md` to know what its neighbours can do. Where a row misdescribed a repository, a session either missed a route or called one that does not exist. `capabilities.md` and `state/ventures.json` are regenerated with `node scripts/render-capabilities.mjs --write`.

The table stays the place for what a session's trigger needs. A repository's own subsystems that no other session calls (single-venture file paths, its internal skills, its MCP server, its production pipeline) stay in that repository's own docs, as `docs/proposals/2026-11-26-one-engine.md` kept Make Your Mind Up's handoff out of the always-loaded table.

## What it supersedes

Each old row is closed with `valid_until: 2026-11-29`; each new row carries `first_seen: 2026-11-29` and a `source` line in `state/fleet.yaml`.

- **humour-engine.** Old capability, `valid_until: 2026-11-29`: "Makes copy funny the way Krish means it, and checks a joke against the definition." Old `when`: "Public copy should land with humour, or a line needs a humour check before it goes out." New (`first_seen: 2026-11-29`): it reads any text for whether it lands as humour, by which mechanism, on which words, in what context and how sure anyone can be; it never writes, rewrites or approves copy. Reason: humour-engine's README diagram says it "NEVER picks a house style or writes jokes", and its AGENTS.md rule 2 says taste lives with the caller (both read 2026-11-29). The copy-making capability was never load bearing: the repository never had it, so no working route is retired; a reader holding the old row should stop asking it for copy. Its surface note also now says Krish set its North Star on 2026-11-24 (humour-engine AGENTS.md and `docs/NORTH_STAR.md`, read 2026-11-29).
- **krish-clone.** Old capability and call, `valid_until: 2026-11-29`: "Supplies approved voice and likeness material for content", called through "content-engine's takes intake (board/_takesIn.ts)". New (`first_seen: 2026-11-29`): the one registry of synthetic voices and likenesses he approved, `config/synthetic-approvals.json`, read live as content-engine's `ve lint` does, and `clone likeness` on his machine. Reason: content-engine `apps/control-plane/api/board/_takesIn.ts` (read 2026-11-29) only quotes this registry's rule to a session; the registry is the source it quotes, so the intake keeps working and nothing is retired. Krish approves each entry on his own say-so (Ruling, Krish, 2026-11-15, recorded in krish-clone `docs/REGISTRY.md`).
- **music-watcher.** Old `when`, `valid_until: 2026-11-29`: "You need an audio file measured, music or a sound bed chosen against measured taste, or a pattern for learning someone's taste only from what they approve." New (`first_seen: 2026-11-29`): only when Krish asks, because Ikigai rule 8 (`skills/krish-principles/references/ikigai-v5.md`) protects music and football; no session routes work to it, or brings music into a venture's work, on its own initiative. Reason: the old trigger invited sessions to pull music into venture work, which rule 8 forbids until the work runs without him. Its capability and call are unchanged; its production engine, MCP server and Calvin's brain are not advertised in the table.
- **control-center.** Adds `check_voice` (control-center AGENTS.md, one voice check, Rulings, Krish, 2026-11-07, read 2026-11-29) and names `/api/divergent/<caller>` and `/api/humour/<caller>` beside the connector tools a session has connected. It does not restrict any tool to particular account connections: which route to try first stays with the operating contract's "Cloud tool access in every session" rules.
- **divergence-engine.** The old `when`, "The canon's Divergence rule says when", `valid_until: 2026-11-29`, was circular; the new row restates that rule's trigger so the row carries its own. The call line says the connector tools are used where a session has them connected.
- **content-watcher.** Adds the media and audio fetcher (`content-watch fetch`, `content-watch audio`), which music-watcher's AGENTS.md already sends every session to, and dropped files as well as pasted links (content-watcher AGENTS.md and `docs/FALLBACKS.md`, read 2026-11-29; the build Krish asked for on 2026-10-24).
- **taste-engine.** Adds that it proposes rules from his words and only he approves them (taste-engine AGENTS.md rule 5, read 2026-11-29). Its North Star and the routing of defects to the internal auditor have their own homes and are not restated.
- **internal-auditor.** Adds the screenshot and Systems intakes (Rulings, Krish, 2026-11-23, read from internal-auditor AGENTS.md 2026-11-29).
- **content-engine.** Its surface note now calls it Make Your Mind Up's one maker (Ruling, Krish, 2026-11-26; `docs/proposals/2026-11-26-one-engine.md`). Its registry row is unchanged.

## Walls

Nothing widens. No row's scope changed and no repository joined the canon surfaces. A route named here goes through that repository's own walls.

## Which part of the North Star it moves

The corrections Krish gives twice in a week: "you did not know that existed", at the one table every session reads before it builds.
