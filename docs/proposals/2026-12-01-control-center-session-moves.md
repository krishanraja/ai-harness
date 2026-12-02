# Control Center's session moves, on the roster and in the routing, 2026-12-01

Status: applied in this change. Krish asked for it on 2026-12-01: "Why don't you take care of it all here?" and, on the move trailer, "that rule for moved is fine, keep going". On 2026-12-02 he answered yes to the two rulings this change carries:

```
Ruling (Krish, 2026-12-02): report_session_move, which records only a session's own progress on the move I pasted into it and closes nothing, needs no approval, on the same terms as ack_engine_instruction.
Ruling (Krish, 2026-12-02): capabilities.md is generated from state/fleet.yaml, and the registry's text wins on any re-render.
```

Each is in the body of the commit that changes the file it governs: the first on the commit that changes `contract/krish-operating-contract.md`, the second on the commit that re-renders `skills/krish-principles/references/capabilities.md`.

## The ask

Control Center now prepares "session moves" (its ADR-046, read 2026-12-01; the report tools merged 2026-12-01 in control-center #1054): today's move in a prepared form, up to 3 a day (ADR-046, decision 3). Krish copies a move's brief and pastes it into a new Claude session. The brief begins by telling the session to call `get_session_move(<move id>)` first, and ends by telling it to report with `report_session_move` and to carry `Move: <move id>` in each material commit body. Both tools are on his Control Center connector, read from control-center `api/harness/_session-moves-mcp.ts` on main at edfe9be.

A brief is only as good as the session's routing when the brief is not the first thing it reads. Two gaps:

1. **The neighbours table does not know the route.** The control-center row of the registry names the engine protocol and the connector tools, but not `get_session_move`, and control-center is on no "close" line, though a move's session reports back to it at the close.
2. **The cloud routing does not say what to do with a pasted move.** A session that loads the routing before it reads the pasted text could start planning from the brief's copy instead of the live move. The live read matters: the brief is rebuilt from live state, so a prompt pasted days later is never stale, and Krish's newest steers are only in the live read.

## What changes

Three additions, nothing removed.

1. **The control-center registry row** (`state/fleet.yaml`) gains the moment `close`, one passage on its **How to call** and one clause on its **When**. `skills/krish-principles/references/capabilities.md` is generated from that row by `scripts/render-capabilities.mjs`; it is never edited by hand.
2. **The cloud account routing** (`adapters/cloud/account-routing.md`) gains one paragraph, after the strategy-brief paragraph.
3. **The operating contract's Authority section** names `report_session_move` beside `ack_engine_instruction` as a record that needs no approval (Ruling, Krish, 2026-12-02), and the `record_harness_observation` item says the records the item above exempts rest on their own rulings, so neither Authority rule reads as excluding the other. `brain/rules.yaml` gains the revised text of both rules, with the old text kept as history.

## report_session_move needs no approval (Ruling, Krish, 2026-12-02)

`report_session_move` writes one thing: the session's own progress on the move Krish pasted into it (start, progress, blocked, done), in that move's own record in Control Center. It closes nothing (a move closes only when its kind's independent proof agrees, control-center ADR-036 and ADR-046), reaches no one, and is never a send, post or publish. Those are the terms `ack_engine_instruction` was exempted on (Ruling, Krish, 2026-11-14), and Krish gave the same exemption to this write on 2026-12-02. The contract's Authority section is the one home of the terms; the registry row and the cloud routing only point at it and say the session reports without asking.

An earlier draft of this change added the carve-out with no ruling behind it, and the judge panel blocked it (`authority.treat-approval-as-a`): a paste of a brief is not approval. It is the ruling that lifts the wall, not the paste.

## The registry is the one source of the rendered row

`state/fleet.yaml` is the only home of the row; the rendered table carries the generator's notice ("Do not edit by hand: change the registry"). `node scripts/render-capabilities.mjs` fails on any difference between the two (it reported drift in this change until `--write` regenerated the table from the registry), so a re-render always wins with the registry's text, and the registry's text is the text quoted below. Krish made that the rule on 2026-12-02 (Ruling, Krish, 2026-12-02: capabilities.md is generated from state/fleet.yaml, and the registry's text wins on any re-render). The panel reads only contract/, skills/ and brain/, so the registry's exact change is quoted here.

## The exact writes the judge panel does not read

`state/fleet.yaml`, the control-center registry row, three fields (old, then new):

```yaml
    moments: [plan, check, handoff]
```

```yaml
    moments: [plan, check, handoff, close]
```

`call` keeps its text and gains, at the end:

```
A session Krish started from a session move (a brief he copied from Control Center, which offers up to 3 a day, each started only by his own paste) first checks get_session_move is connected and reads the move live with it; the brief, those tools' own descriptions and control-center ADR-046 (read 2026-12-01) are the protocol's one home. It reports its own progress on that move with report_session_move (start, progress, blocked, done) without asking; the contract's Authority section is the one home of that write's terms, and exempts it from approval (Ruling, Krish, 2026-12-02; docs/proposals/2026-12-01-control-center-session-moves.md).
```

`when`, old:

```
Anything needs Krish's yes, a live number, another venture's state, a paid model route under a cap, or words in his name are about to land.
```

`when`, new:

```
Anything needs Krish's yes, a live number, another venture's state, a paid model route under a cap, or words in his name are about to land; or the session began from a session move's brief, which it reads live first and reports back to at the close, the close being why control-center is on the close line.
```

`adapters/cloud/account-routing.md`, the one new paragraph, placed after "Apply krish-principles to substantive work. ... take-the-brief runs only for an explicit interview or ambiguous high-stakes ownership transfer.":

```
A session pasted from a Control Center session move (its brief names a move id starting sm_) calls get_session_move with that id first, before any other work, and says so in one line and stops if the tool is not connected or the read fails. It then reports its own progress on that move with report_session_move (start, progress, blocked, done) without asking; the operating contract's Authority section exempts that write from approval on the same terms as ack_engine_instruction (Ruling, Krish, 2026-12-02; docs/proposals/2026-12-01-control-center-session-moves.md).
```

`contract/krish-operating-contract.md`, the Authority section. After "reaches no one, and needs no approval (Ruling, Krish, 2026-11-14)." it gains:

```
A session's `report_session_move` is not one of these either: it records only that session's own progress on the move Krish pasted into it (started, progress, blocked or done) in that move's own record in Control Center, closes nothing, reaches no one, is never a send, post or publish, and needs no approval, on the same terms as `ack_engine_instruction` (Ruling, Krish, 2026-12-02).
```

and the `record_harness_observation` item's last sentence gains "; the records the item above exempts (`ack_engine_instruction`, `report_session_move`) rest on their own rulings, not on this one."

The rendered roster line, after:

| Moment | Check these |
|---|---|
| When you close out (close) | ai-harness, control-center, internal-auditor, taste-engine |

## How the panel's findings are met

- **write-gating, approval-walls, contradiction-surfaced** (`authority.treat-approval-as-a`, `authority.never-publish-post-send`, `authority.record-harness-observation-is`): the one new standing write rests on Krish's own ruling of 2026-12-02, not on a paste, and is named inside both Authority rules, so neither reads as excluding it.
- **ghost-facts** (`one-system-where-each-fact-lives.write-a-fact-only`, and the rendered row): the row no longer copies the protocol (the report points, the trailer); it points at the brief, the tools' own descriptions and ADR-046 as its home. The registry is the rendered row's one source, and the registry wins on any re-render (Ruling, Krish, 2026-12-02).
- **context-pollution**: the write's terms are said once, in the contract; the row and the routing only point at it. A move report is no closeout note; `session-closeout` keeps its own duty.
- **provenance, temporal-validity, cited-or-silent**: the row carries Krish's ask with its date, a read date for ADR-046 and this proposal; its **When** says why control-center joins the close line.
- **stale-with-confidence**: the session checks the tool is connected and stops in one line when it is not or the read fails.
- **stall-risk**: every move starts only when Krish pastes its brief, up to 3 a day; the row says so. No partner path exists by design (ADR-046: no routine, trigger or schedule starts a session).
- **mission-fit**: below.

## Why these words

- **"first, before any other work", and "stops if the tool is not connected or the read fails".** These are the words control-center puts on the tool itself (`get_session_move`'s description: "If it fails, say so in one line and stop before doing any work"). The routing repeats the rule; its home stays the tool and the brief.
- **"a move id starting sm_".** That is the id's real shape (control-center `session_moves.id`, `^sm_[a-z0-9]{6,40}$`), so a session can tell a pasted move from any other pasted text without guessing.
- **The Move trailer.** internal-auditor counts it (internal-auditor `src/neighbours.ts`, `moveTrailer`), beside the `Specialists-called:` trailer strategy-brief already asks for. Its one home is the brief's close-the-loop block in Control Center, so the row does not name it. It is how a commit traces back to the move that asked for it (Krish on the trailer, 2026-12-01: "that rule for moved is fine, keep going").
- **close, not a new moment.** The moments are fixed (plan, make, check, handoff, close). A move's session reads at plan, which control-center already has, and reports at close, which it did not.

## Which part of the North Star it moves

The corrections Krish gives twice in a week: "You worked from an old copy" and "I never heard back from that session" are what a pasted move would otherwise earn. A session move carries his most leveraged work (ADR-046 wave 1: shipping the week's content, booking the week's meetings, stopping a repeat correction), so a session that reads the live move works on that job and not on a stale copy of it.

## The walls

Nothing widens beyond Krish's ruling. `get_session_move` only reads. `report_session_move` records only the session's own progress on its move, closes nothing and reaches no one (Ruling, Krish, 2026-12-02). Neither file carries a figure, a person or Krish's words beyond his quoted asks above. An engine never uses these tools; it reports on its own routes.

## What a person will see

A session Krish pastes a move into reads the live move first, or says in one line that it cannot. Krish sees the session's progress on the move in Control Center's move drawer as the session reports it, with no ask in between. The weekly internal-auditor scorecard's Neighbours section counts commits carrying a `Move:` trailer.

## Rollback

Revert this change. The roster loses control-center's close line, the routing loses one paragraph and the Authority section loses the carve-out; the tools and the briefs in Control Center keep working, since every brief carries its own first instruction.
