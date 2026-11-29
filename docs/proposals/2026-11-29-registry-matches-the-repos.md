# The registry says what each repository really does, 2026-11-29

Status: proposed. A fleet read on 2026-11-29 found registry rows that disagreed with their own repositories.

## What changed and why

Every session reads `skills/krish-principles/references/capabilities.md` to know what its neighbours can do. Where a row undersold or misdescribed a repository, sessions either missed a capability or called the wrong route. Each change below was checked against the repository's current files before it was made; `capabilities.md` and `state/ventures.json` are regenerated with `node scripts/render-capabilities.mjs --write`.

- `humour-engine`: it reads text for its comic mechanism, the words that carry it, its context and how sure anyone can be; it never writes or approves copy (its README, AGENTS.md rule 2, and `contract/skill-routing-contract.md`). Its surface note now says Krish set its North Star on 2026-11-24 and it is not measured yet.
- `control-center`: adds `check_voice`, `get_drive_home`, `get_ai_answers`, `find_research`, `make_send_link`, the board tools and `get_engine_brief` to the call line, the voice orb's private idea bank and its monthly read (ADR-045) to the capability, and says that every connector tool but `record_harness_observation` (and the taste pair, where served) reaches only Krish's own account connections (claude.ai, ChatGPT, Codex; `canReadEconomics` in `api/harness/_mcp-server.ts` and `api/harness/mcp.ts`), so any other session uses the engine protocol on its bearer, `/api/divergent/<caller>` and `/api/humour/<caller>`.
- `divergence-engine`: the `when` was circular ("the canon's Divergence rule says when"); it now carries the trigger itself, and the call line says the connector tools are on Krish's own account connections only.
- `content-watcher`: a pasted link or any file in the Inspiration folders, screenshots included, through its drop reader; plus `content-watch fetch` and `audio` (the fleet's media fetcher, which music-watcher's AGENTS.md sends every session to), the UX feedback timeline and `video-compress`.
- `music-watcher`: the MCP server (`trackcard mcp`: `analyze_track`, `read_brief`, `read_approved`), the production engine's briefs and Calvin's separate brain; its surface note now says the production engine replaces the Music Inspo watcher once its timer runs (Krish, 2026-11-16).
- `krish-clone`: the route was content-engine's takes intake, which only quotes a rule in a prompt. The real route is `config/synthetic-approvals.json`, read live as content-engine's `ve lint` does, and `clone likeness` on his machine.
- `taste-engine`: proposes rules from his words for his approval, counts the corrections given twice (this repository's North Star) and sends defects to the internal auditor.
- `internal-auditor`: the screenshot intake, the weekly UX walk, and the red-main and Systems intakes.
- `content-engine`: directed-shoot experiments and the production cycle registry (`config/cycle.json`, `scripts/post-pack/touch.py`); its surface note now calls it Make Your Mind Up's one maker, not the Mindmake Video Engine.

## Walls

Nothing widens. No row's scope changed and no repository joined the canon surfaces: those stay Krish's (higgsfield-generator's scope among them). A route named here goes through that repository's own walls.

## Which part of the North Star it moves

The corrections Krish gives twice in a week: "you did not know that existed", at the one table every session reads before it builds.
