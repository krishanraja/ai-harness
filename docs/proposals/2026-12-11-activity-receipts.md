# Activity receipts: every session tells Control Center what it did, 2026-12-11

Status: ruled. Krish ruled on 11 December 2026; this file records the change that carries it out.

## The ruling

Krish, 11 December 2026: "Claude MCP is already connected to control center, every other tool has a custom MCP connector, and ai-harness governs the rules for how any session acts. surely that is enough to pass back the right information as to what each session has done?" And: "we should be able to create custom MCP connections to each tool from this page, and I ensure each is connected, and then this page shows they are connected, and ai-harness ensures each tool acts as needed."

Ruling (Krish, 2026-12-11): every session, in every tool he uses, reports its own work to Control Center as it goes, unasked, through the connector; report_activity needs no approval, on the same terms as ack_engine_instruction.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week (`NOW.md`). Work done in one tool is invisible to the next, so he repeats context, finds out late, or corrects the same thing twice. One activity log every session writes to, read back by the next session before it starts, takes that repetition away.

## What exists now (krishanraja/control-center#1129, #1130, #1131 and the Tools page change)

- The connector tools `report_activity` (every link), and `read_activity` and `get_work_context` (his account links: claude.ai, ChatGPT, Codex, Gemini, Grok), with the reporting instruction first in the connector's server instructions.
- Fleet > Activity: a card per tool that makes its custom MCP link (Claude Mindmake and Gmail, ChatGPT, Codex, Gemini Mindmake and Gmail, Grok, Muse), turns Connected when the link first reaches Control Center and Working on its first report, with a one-press fix beside every problem.
- Source: control-center `docs/app/os/activity.md` and its ADR-048.

## What changes in ai-harness

- `adapters/cloud/account-routing.md`: one paragraph, so a claude.ai, ChatGPT, Codex or Gemini session that loads the routing reports by default.
- `contract/templates/canon-block.md`: an **Activity:** clause after Asks for Krish. Every fleet repository's Claude Code and Codex sessions get it at the next canon sync.
  (Superseded in part on 2026-12-11: the clause, the routing paragraph and the Authority sentence now also say report_activity is the cross-tool receipt only, beside a move's report_session_move and a repository's closeout note and replacing neither, and read get_work_context for the work's own venture only, within the bounds in docs/proposals/2026-12-11-activity-receipts-amended.md. The canon block and the operating contract's Authority section are current.)
  (Narrowed in part on 2026-12-12 by docs/proposals/2026-12-12-activity-kinds.md and docs/proposals/2026-12-12-activity-kinds-contract.md: a session first decides whether it is work, a personal project on Control Center's list of lanes, or private, and a private session reports nothing.)
- `contract/krish-operating-contract.md`: the Authority section names `report_activity` beside `ack_engine_instruction`, `report_session_move` and `register_krish_action` as a record that needs no approval.

## Why no new skill

The rule is two lines of behaviour (read context first, report as you go), and the tools and their limits live, tested, in Control Center. A skill would copy them. By `harness-maintainer`'s missing-skill test, question 7, a router line and a canon clause are enough.

## What it never does

It never sends, posts, publishes, spends or approves. A report is a claim, never proof: Control Center checks outputs where it can and says so. A decision a session proposes in a report is never a ruling. It never carries a transcript, a prompt, an email body or a secret; Control Center's envelope refuses them.
