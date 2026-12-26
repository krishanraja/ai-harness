# Report your work, or say that you cannot, 2026-12-26

Status: proposed. Two of its three parts carry out what Krish wrote on 26 December 2026. The third part, one new sentence, is this session's proposal, and he has not ruled on it by name. The change touches no contract, no skill and no entry in the rule record, so the judge panel does not read it. The usual checks do.

## Who asked

On 26 December 2026 Krish wrote to a session, in his own typed words: "Muse cannot be connected as it does not yet allow custom MCP. Antigravity is connected to the same account as my Gemini. I think the rest are connected as can be with the custom instructions updated, can you ensure all is as required?" MCP is the standard an AI tool uses to connect to an outside service.

- **Muse.** His words are a ruling (Ruling, Krish, 2026-12-26): Muse cannot be connected, because it does not yet allow a custom connection of that kind.
- **Antigravity.** His words say that Antigravity is connected to the same account as his Gemini. This change reads that as: Antigravity is one of the tools he works in, and it belongs beside Gemini in the list of tools. That reading is the session's.
- **The new sentence.** He asked the session to make sure that everything is as required. The session then audited the live records and proposes the sentence below from what it found. He did not ask for the sentence, and he has not ruled on it.

## The problem

Krish works in several AI tools. Each one is told to report its work to Control Center, the application where he sees what all of them did. The instruction is one paragraph in `adapters/cloud/account-routing.md`, the text a session loads when it starts. A session files each report with a tool named `report_activity`, which Control Center offers through its connection to each AI tool. This repository first records that tool on 11 December 2026 (`docs/proposals/2026-12-11-activity-receipts.md`).

An audit of Control Center's live records on 26 December 2026 found the following.

- ChatGPT made 868 calls to Control Center's tools in one week, and 1,185 in fourteen days. Of those 1,185 calls, 678 were to `get_skill`, the tool that loads a skill or this routing text.
- ChatGPT has never called `report_activity`. It has also never called `get_work_context`, the tool that shows a session what the other tools did on the same work.
- The newest tool ChatGPT has ever called was first called, by any connection, on 8 December 2026. Eleven tools were first called by some connection on or after 11 December 2026, the report tool among them, and ChatGPT has not called one of them once. Not every one of the eleven is offered to ChatGPT, but the report tool and `get_work_context` are.
- A ChatGPT session wrote the cause down itself. Its note of 11 December 2026 is record `3e2da4d5af533875` in `state/observations/2026-12.jsonl`. It says: "The live routing skill requires work-context, activity-receipt and action-ledger tools that are not exposed by this connection." It says that "the unavailable ledger steps were left unclaimed". It ends: "Routing should distinguish mandatory steps supported by the current connection from unavailable optional receipt paths." The note does not say that the session told Krish.
- The paragraph says when to report. It has no sentence for a session whose connection does not offer the report tool. So the session did its work and filed nothing, and nothing told Krish. That went on for fifteen days, from 11 to 26 December 2026.

**What is inferred and not proven.** The most likely cause is that ChatGPT holds a list of Control Center's tools that it read before the report tool existed, and has not read the list again. This is an inference from which tools ChatGPT has called. Nobody has read the list ChatGPT holds, so it is not a proven fact.

The second fault is in the same paragraph. It listed the tools as "(Claude, ChatGPT and Dorothy, Codex, Gemini, Grok, Muse)". Dorothy is the name of ChatGPT's helper. By his words above, Muse cannot report at all, and Antigravity was missing.

## What changes

- `adapters/cloud/account-routing.md`, in the paragraph that starts "Report your work to Control Center as you go":
  - The list of tools no longer names Muse, and it names Antigravity beside Gemini: "(Claude, ChatGPT and Dorothy, Codex, Gemini and Antigravity, Grok)".
  - One new sentence follows the sentence that says when to report: "If a report is due and report_activity is not among this connection's tools, say so in one line at the end of your reply, so that I can refresh the connector in this app, and carry on with the work; never skip a report in silence."
  - Every other word of the paragraph is unchanged, and so are both rulings it cites. The file grows from 8,440 to 8,681 bytes.
- `scripts/test-account-sync.mjs`: one new case keeps the sentence in place. It fails if Muse returns to the routing text or Antigravity leaves it.

The sentence applies only when a report is due. A private session reports nothing, as before, so it has nothing to say about a missing tool.

## What was checked

- The note of 11 December 2026 was read in this repository, and it is quoted above word for word.
- A search of the repository found no limit on the size of the routing text and no check that pins its wording, apart from the test named above and the harness validator. The validator requires the routing text to name every production skill and to contain no file path that a cloud account cannot load. Both were checked by hand, because PowerShell, which the validator needs, is not installed where this change was written.
- `node scripts/test-account-sync.mjs` passes with the new case. The new case fails on the text as it was before this change.
- The routing text is not one of the files counted in `contract/context-budget.yaml`, so `node scripts/context-budget.mjs` reports the same count before and after.

Not checked:

- The audit's figures come from Control Center's live records of connector calls, counted by day, connection kind and tool, as read on 26 December 2026 by the session that asked for this change. Those counts begin on 25 November 2026, and they hold no record of when ChatGPT last read the list of tools.
- No AI tool was given the new text to see whether it follows it. The first proof will come from ChatGPT. If Krish refreshes the Control Center connection inside ChatGPT, its next work session should file a report. If he does not, that session should end its reply with one line saying that the report tool is missing. If neither happens, the session did not load or did not follow the routing text, and the cause is somewhere else.

## What it moves

The harness's number is corrections Krish had to give twice in a week. It is not measured at the moment. This change serves the first line of the North Star, that no AI working for Krish needs the same correction twice. The instruction to report reached ChatGPT and failed without a sign, so he would have had to give it again without knowing why it failed. With the new sentence, a tool that cannot report says so the first time, and he can fix the connection once. The effect is not measured.

## What it does not change

- No approval rule changes. The sentence asks a session for one line in its own reply. It sends nothing, posts nothing and spends nothing, and it reaches nobody else.
- It connects no tool and refreshes no connection. Refreshing the Control Center connection inside ChatGPT is Krish's step, in that app.
- The paragraph every repository carries in its `AGENTS.md` has its own sentences about reporting, which apply "where the Control Center connector offers them". They are unchanged, so a session that reads only that paragraph still says nothing when the tools are missing.
- The next paragraph of the routing text, about filing a request for Krish with `register_krish_action`, is unchanged. The same note said that this tool was missing too.
- Control Center is unchanged. Whether its page of connected tools still shows a card for Muse was not read.
- `state/fleet.yaml` still says that ChatGPT reads nothing from the harness. The audit shows that ChatGPT loads skills through Control Center, so that line is out of date. It is left for a change of its own.

## Rollback

To withdraw the new sentence, remove it from the routing text and remove its two lines from the test case, in one pull request. Leave the list of tools as it is: it follows Krish's ruling on Muse, and only he changes a ruling.
