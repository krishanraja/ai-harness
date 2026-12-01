# Control Center's session moves, on the roster and in the routing, 2026-12-01

Status: applied in this change. Krish asked for it on 2026-12-01: "Why don't you take care of it all here?" and, on the move trailer, "that rule for moved is fine, keep going".

## The ask

Control Center now prepares "session moves" (its ADR-046; the report tools merged 2026-12-01 in control-center #1054): today's move in a prepared form. Krish copies a move's brief and pastes it into a new Claude session. The brief begins by telling the session to call `get_session_move(<move id>)` first, and ends by telling it to report with `report_session_move` and to carry `Move: <move id>` in each material commit body. Both tools are on his Control Center connector, read from control-center `api/harness/_session-moves-mcp.ts` on main at edfe9be.

A brief is only as good as the session's routing when the brief is not the first thing it reads. Two gaps:

1. **The neighbours table does not know the route.** The control-center row of the registry names the engine protocol and the connector tools, but not `get_session_move` or `report_session_move`, and control-center is on no "close" line, though a move's session reports back to it at the close.
2. **The cloud routing does not say what to do with a pasted move.** A session that loads the routing before it reads the pasted text could start planning from the brief's copy instead of the live move. The live read matters: the brief is rebuilt from live state, so a prompt pasted days later is never stale, and Krish's newest steers are only in the live read.

## What changes

Two additions, nothing removed.

1. **The control-center registry row** (`state/fleet.yaml`) gains the moment `close`, one sentence on its **How to call** and one clause on its **When**. `scripts/render-capabilities.mjs` re-renders `skills/krish-principles/references/capabilities.md` from it.
2. **The cloud account routing** (`adapters/cloud/account-routing.md`) gains one paragraph, after the strategy-brief paragraph, saying that a session pasted from a move calls `get_session_move` first and reports with `report_session_move`.

No contract, skill or brain text changes. `node scripts/brain-rules.mjs --revise --kind proposal` was run once after this proposal was final and records no rule change, because neither contract changes.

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
A session Krish started from a session move (a brief he copied from Control Center, naming a move id that starts sm_) calls get_session_move with that id first, reports with report_session_move at start, progress, blocked and done, and carries a Move trailer with the id in each material commit body (control-center ADR-046).
```

`when`, old:

```
Anything needs Krish's yes, a live number, another venture's state, a paid model route under a cap, or words in his name are about to land.
```

`when`, new:

```
Anything needs Krish's yes, a live number, another venture's state, a paid model route under a cap, or words in his name are about to land; or the session began from a session move's brief, which it reads live first and reports back to at the close.
```

`adapters/cloud/account-routing.md`, the one new paragraph, placed after "Apply krish-principles to substantive work. ... take-the-brief runs only for an explicit interview or ambiguous high-stakes ownership transfer.":

```
A session pasted from a Control Center session move (its brief names a move id starting sm_) calls get_session_move with that id first, before any other work, and says so in one line and stops if it cannot; it reports with report_session_move at start, progress, blocked and done.
```

The rendered roster line, after:

| Moment | Check these |
|---|---|
| When you close out (close) | ai-harness, control-center, internal-auditor, taste-engine |

## Why these words

- **"first, before any other work", and "stops if it cannot".** These are the words control-center puts on the tool itself (`get_session_move`'s description: "If it fails, say so in one line and stop before doing any work"). The routing repeats the rule; its home stays the tool and the brief.
- **"a move id starting sm_".** That is the id's real shape (control-center `session_moves.id`, `^sm_[a-z0-9]{6,40}$`), so a session can tell a pasted move from any other pasted text without guessing.
- **The Move trailer.** internal-auditor counts it (internal-auditor `src/neighbours.ts`, `moveTrailer`, in its pull request of the same day), beside the `Specialists-called:` trailer strategy-brief already asks for. The rule's home is the brief's close-the-loop appendix in Control Center; the row only names it so a session reading the table alone knows it.
- **close, not a new moment.** The moments are fixed (plan, make, check, handoff, close). A move's session reads at plan, which control-center already has, and reports at close, which it did not.

## Which part of the North Star it moves

The corrections Krish gives twice in a week. "You worked from an old copy" and "I never heard back from that session" are the corrections a pasted move would otherwise earn; the routing and the roster put the live read and the report where a session meets them.

## The walls

Nothing widens. `get_session_move` only reads. `report_session_move` records a session's own progress on the move in Control Center; it sends, posts, spends and approves nothing, and a done report never closes the move by itself (Control Center's done-check does, on independent proof). Neither file carries a figure, a person or Krish's words beyond his quoted asks above. An engine never uses these tools; it reports on its own routes.

## What a person will see

The weekly internal-auditor scorecard's Neighbours section names how many commits carried a `Move:` trailer. Today it reads none. Once a move's session follows the routing, that count rises, and the move kind's calls edge on the architecture map holds.

## Rollback

Revert this change. The roster loses control-center's close line and the routing loses one paragraph; the tools and the briefs in Control Center keep working, since every brief carries its own first instruction.
