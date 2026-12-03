# The fleet model route on the neighbours table, 2026-12-03

Status: applied in this change.

## The gap

Control Center's fleet model route, `POST /api/models/<caller>`, went live on 2026-12-03 (control-center#1065). Ruling (Krish, 2026-12-03): fleet callers may call the cheap models without asking each time, within their daily cap and the $18 monthly ceiling; nothing they produce sends, posts or spends anything else. Five repositories call it: content-engine, internal-auditor, strategist, CTRL and divergence-engine.

The neighbours table (`skills/krish-principles/references/capabilities.md`) did not name it. The control-center row's **When** already said "a paid model route under a cap", but its **How to call it** named only the divergent and humour routes and the connector tools, so a session in any other repository could not learn the route exists.

## The change

The control-center row's `call` in `state/fleet.yaml` names the route, which model suits which work, and the route's own doc as its one home: control-center `docs/app/everywhere/fleet-models.md`. Measured on 2026-12-03, long text costs about ten times as much on Ergo as on gpt-oss-120b, because Ergo caches every prompt and thinks at length. That is why CTRL's pool facts, content-engine's claim reader and internal-auditor's daily judge read long text on gpt-oss-120b (Ruling, Krish, 2026-12-03: move CTRL facts and content-engine's page reader off Ergo to gpt-oss-120b).

The row's capability, when and moments are unchanged. A new caller still needs its own bearer, minted in Control Center; this line widens nothing a session may spend.
