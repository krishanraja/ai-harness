# Choose repositories from everyday questions

Krish asked for one routing system for a new conversation and a conversation already in a project. A useful first answer draws on the right sources without making him repeat repository names. This change addresses repeat corrections in the harness North Star. It gives no new access.

## What runs

The caller classifies privacy and interprets a paraphrase. It passes only a sanitised work question to Control Center's read-only `resolve_context`. The client alone handles private topics. See [the client instructions](../../skills/krish-principles/references/context-routing.md). Keep the first required read of a session move and all existing evidence and approval rules. A tool cannot intercept a message on its own.

[Profiles](../../state/context-routes.json) cover every active work capability in Fleet and the registry itself. Fleet stays the authority for membership. Personal, excluded, dormant and unplaced entries never become work suggestions. New repositories need a reviewed scope and tests before automatic selection. Explicit repository work still follows that repository's existing rules. Private routing uses the client's authorised inventory. No patient details, private inventories or transcripts belong here.

[The matcher](../../scripts/lib/context-router.ts) normalises whole phrases, checks exclusions and explicit choices, separates product from action, and compares token overlap with the reviewed examples. It uses an optional semantic hint from the calling model. Scores are ranking weights, not probabilities. One lead, up to three contributors and one challenger can supply evidence. A tied match or ambiguous sale gets one question. General questions require no retrieval. On a new topic discard history. The local entry point accepts the same JSON on stdin and also handles explicit personal intent locally.

## Check and release

Run `node scripts/test-context-routing.mjs` and `node scripts/render.mjs --check` with Node 24. Compare local and connector decisions in a checkout of Control Center using its context routing runbook. Control Center pins executable code and the approved work IDs. Only profile data is read live. For a scope or code change, update the reviewed copy in the same release window. An incompatible registry disables suggestions until the versions agree.

Before following a new route, compare the predictions against held-out work cases with `shadow: true`. Then canary one client in fresh chats. Try a new project choice, a selected site with a pricing question, an ambiguous sale, a generic question and an invented private example. Check actual tool calls and omissions, not the assistant's description. Never send private examples to the work connector. Require correct leads and exclusions, no private transmissions, no unauthorised actions, and the expected reads before expanding. Run twice more where a client varies. Record the client, build, date and results in the existing canary process. An automated replay cannot certify an installed client.

For a missed lead, wrong lead, missing collaborator, extra read or unnecessary question, record a redacted work observation. Add a synthetic failing case before changing the narrowest profile. Review the correction and rerun all collisions. No observation edits live rules. Roll back the paired commits and restore the last verified client release through the existing harness process if a canary fails.
