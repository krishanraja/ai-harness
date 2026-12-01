# Control Center's session moves, on the roster and in the routing, 2026-12-01

Status: applied in this change. Krish asked for it on 2026-12-01: "Why don't you take care of it all here?" and, on the move trailer, "that rule for moved is fine, keep going".

## The ask

Control Center now prepares "session moves" (its ADR-046; the report tools merged 2026-12-01 in control-center #1054): today's move in a prepared form. Krish copies a move's brief and pastes it into a new Claude session. The brief begins by telling the session to call `get_session_move(<move id>)` first, and ends by telling it to report with `report_session_move` and to carry `Move: <move id>` in each material commit body. Both tools are on his Control Center connector, read from control-center `api/harness/_session-moves-mcp.ts` on main at edfe9be.

A brief is only as good as the session's routing when the brief is not the first thing it reads. Two gaps:

1. **The neighbours table does not know the route.** The control-center row of the registry names the engine protocol and the connector tools, but not `get_session_move` or `report_session_move`, and control-center is on no "close" line, though a move's session reports back to it at the close.
2. **The cloud routing does not say what to do with a pasted move.** A session that loads the routing before it reads the pasted text could start planning from the brief's copy instead of the live move. The live read matters: the brief is rebuilt from live state, so a prompt pasted days later is never stale, and Krish's newest steers are only in the live read.

## What changes

Three additions, nothing removed.

1. **The control-center registry row** (`state/fleet.yaml`) gains the moment `close`, one sentence on its **How to call** and one clause on its **When**. `scripts/render-capabilities.mjs` re-renders `skills/krish-principles/references/capabilities.md` from it.
2. **The cloud account routing** (`adapters/cloud/account-routing.md`) gains one paragraph, after the strategy-brief paragraph, saying that a session pasted from a move calls `get_session_move` first and reports with `report_session_move`, and what that write is and is not.
3. **The operating contract's Authority section** (`contract/krish-operating-contract.md`) names `report_session_move` beside `ack_engine_instruction`, and the `record_harness_observation` item points at both, so no rule is left reading as if the new write did not exist. This is a proposed contract change, below, for the judge panel and Krish to read; it carries no ruling of his.

`node scripts/brain-rules.mjs --revise --kind proposal` was run once after this proposal was final, so the two changed rules (`authority.never-publish-post-send`, `authority.record-harness-observation-is`) carry their new text.

## The proposed contract change

The judge panel's first pass (4 blocking regressions) found that the earlier draft made `report_session_move` a standing write into Control Center without naming the Authority rules that bound such writes: `authority.record-harness-observation-is` names `record_harness_observation` as the carved-out write an agent makes unprompted and says it "authorizes no other outbound write", and `authority.never-publish-post-send` bounds outbound actions and already carves out `ack_engine_instruction` (Ruling, Krish, 2026-11-14). Both read as current beside the new write. This change names the write in both places instead of leaving it implied.

The existing clause, in the `Never publish, post, send email...` item, unchanged:

```
An engine's `ack_engine_instruction` is not one of these: it records only the state of Krish's own instruction in Control Center (received, started, blocked or done), reaches no one, and needs no approval (Ruling, Krish, 2026-11-14).
```

The sentence added straight after it:

```
A session's `report_session_move` is not one either, on the same terms: it records only that session's own progress (started, progress, blocked or done) on the Control Center session move Krish pasted into it, in that move's own record, reaches no one, approves nothing, and never closes the move (Control Center's done-check does, on independent proof); it needs no approval beyond his paste of the brief that names it (proposed in docs/proposals/2026-12-01-control-center-session-moves.md).
```

The `record_harness_observation` item, old ending:

```
It authorizes no other outbound write and no expansion of the payload.
```

New ending:

```
It authorizes no other outbound write and no expansion of the payload; the item above names two other records that need no approval, `ack_engine_instruction` and `report_session_move`, each on its own terms, and neither widens this one.
```

Why it is the same carve-out and no wider. `ack_engine_instruction` records the state of an instruction Krish gave an engine; `report_session_move` records the state of a move Krish handed a session by pasting its brief. Each writes one row about Krish's own ask, in Control Center, which only he reads; neither sends, posts, publishes, spends, approves anything or reaches a person; neither closes the item it reports on. The approval wall is unchanged for everything else, the session's own work included: a move's brief keeps its own walls (control-center ADR-046, section H of the brief), and a session that reaches a send, a post or a spend still stops for his yes.

## How the first panel's findings are met

- **contradiction-surfaced and write-gating** (`authority.record-harness-observation-is`, `authority.treat-approval-as-a`): the contract change above names the write, its exact bounds and the rule it sits beside, and the routing paragraph and the registry row point at it. The gate for the session's own work is unchanged.
- **ghost-facts** (`one-system-where-each-fact-lives.write-a-fact-only`): the registry row no longer copies the protocol (the report points, the trailer, the id format), and the routing keeps only what a session needs before it can read the move. Both say the brief and the two tools' own descriptions are its one home, control-center ADR-046, and point there. The routing keeps only the `sm_` shape a session needs to recognise a pasted move.
- **provenance, temporal-validity, cited-or-silent**: the row now carries Krish's ask with its date, a read date for ADR-046 (2026-12-01) and this proposal; the row's **When** says why control-center joins the close line.
- **stale-with-confidence**: the row and the routing tell the session to check the tool is connected and to stop in one line when it is not or the read fails, never to rely on the tool list.
- **context-pollution**: the row and the routing say a move report is no closeout note; `session-closeout` keeps its own duty, in its own store.
- **deterministic-replay**: the reasons for the close line and the trailer are in this proposal, which the row now cites, under "Why these words".
- **stall-risk**: the row says how often a move is offered (at most 3 a day, ADR-046 decision 3).
- **mission-fit**: below, under the North Star.

## The exact writes the judge panel does not read

The panel reads contract/, skills/ and brain/ and the files they cite. The capabilities table it reads is rendered from the registry, so its new text is the registry's text below. The two source files change exactly like this, read from the files at this change's head.

`state/fleet.yaml`, the control-center registry row, three fields (old, then new):

```yaml
    moments: [plan, check, handoff]
```

```yaml
    moments: [plan, check, handoff, close]
```

`call` keeps its text and gains, at the end:

```
A session Krish started from a session move (a brief he copied from Control Center; Control Center offers at most 3 a day) follows that brief. It first checks get_session_move is connected in this session and reads the move live with it, and reports back with report_session_move as the brief says. The brief and those two tools' own descriptions are the one home of the protocol (control-center ADR-046, read 2026-12-01); this row only points there. report_session_move writes only that move's own record in Control Center and sends, posts, approves or closes nothing; the contract's Authority section names it beside ack_engine_instruction, and it never replaces the closeout note (Krish asked on 2026-12-01, "Why don't you take care of it all here?"; docs/proposals/2026-12-01-control-center-session-moves.md).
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
A session pasted from a Control Center session move (its brief names a move id starting sm_) calls get_session_move with that id first, before any other work, and says so in one line and stops if the tool is not connected or the read fails; it reports with report_session_move as the brief says. report_session_move writes only that move's own record in Control Center, the way ack_engine_instruction and a taste report do: it is not a send, post or publish to anyone, it approves and closes nothing, and it is no closeout note. The operating contract's Authority section names it beside ack_engine_instruction (docs/proposals/2026-12-01-control-center-session-moves.md); the brief and the tools' own descriptions stay the protocol's home (control-center ADR-046, read 2026-12-01).
```

The rendered roster line, after:

| Moment | Check these |
|---|---|
| When you close out (close) | ai-harness, control-center, internal-auditor, taste-engine |

## Why these words

- **"first, before any other work", and "stops if it cannot".** These are the words control-center puts on the tool itself (`get_session_move`'s description: "If it fails, say so in one line and stop before doing any work"). The routing repeats the rule; its home stays the tool and the brief.
- **"a move id starting sm_".** That is the id's real shape (control-center `session_moves.id`, `^sm_[a-z0-9]{6,40}$`), so a session can tell a pasted move from any other pasted text without guessing.
- **The Move trailer.** internal-auditor counts it (internal-auditor `src/neighbours.ts`, `moveTrailer`, in its pull request of the same day), beside the `Specialists-called:` trailer strategy-brief already asks for. Its one home is the brief's close-the-loop block in Control Center, so the row no longer names it; a session started from a move reads it there. It is how a commit can be traced back to the move that asked for it, which is what lets the auditor count whether moves are used (Krish on the trailer, 2026-12-01: "that rule for moved is fine, keep going").
- **close, not a new moment.** The moments are fixed (plan, make, check, handoff, close). A move's session reads at plan, which control-center already has, and reports at close, which it did not.

## Which part of the North Star it moves

The corrections Krish gives twice in a week. A session move exists to carry his most leveraged work (ADR-046 wave 1: shipping the week's content, booking the week's meetings, stopping a repeat correction), so the routing is in service of those jobs, not plumbing of its own. "You worked from an old copy" and "I never heard back from that session" are the corrections a pasted move would otherwise earn; the routing and the roster put the live read and the report where a session meets them.

## The walls

Nothing widens beyond the one named record. `get_session_move` only reads. `report_session_move` records a session's own progress on the move in Control Center; it sends, posts, spends and approves nothing, and a done report never closes the move by itself (Control Center's done-check does, on independent proof). The contract change above names it, so the approval wall reads the same before and after for every send, post, spend or publish. Neither file carries a figure, a person or Krish's words beyond his quoted asks above. An engine never uses these tools; it reports on its own routes.

## What a person will see

The weekly internal-auditor scorecard's Neighbours section names how many commits carried a `Move:` trailer. Today it reads none. Once a move's session follows the routing, that count rises, and the move kind's calls edge on the architecture map holds.

## Rollback

Revert this change. The roster loses control-center's close line, the routing loses one paragraph and the contract loses the two sentences; the tools and the briefs in Control Center keep working, since every brief carries its own first instruction.
