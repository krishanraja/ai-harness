# Choose repositories from everyday questions

Status: implementation requested by Krish in this session on 29 December 2026. Last reviewed against Fleet on 29 December 2026. Recheck on any role, scope, capability, profile or matcher change and on a reported routing error.

Krish asked, “How can we build a set of trigger words and phrases that are quite robust into my control centre and AI harness routing system?” His instruction after the scope was “do it all, build it all now to the most diligent and best of your ability”. He then said “merge everything to main”. These instructions cover this implementation and its ordinary review and merge process. Existing authorisation, spending and release checks still apply.

Krish asked for one routing system for a new conversation and a conversation already in a project. A useful first answer draws on the right sources without making him repeat repository names. This change addresses repeat corrections in the harness North Star. It gives no new access.

## What runs

The caller classifies privacy and interprets a paraphrase. It passes only a sanitised work question to Control Center's read-only `resolve_context`. The client alone handles private topics. See [the client instructions](../../skills/krish-principles/references/context-routing.md). Keep the first required read of a session move and all existing evidence and approval rules. A tool cannot intercept a message on its own.

[Profiles](../../state/context-routes.json) cover every active work capability in Fleet and the registry itself. Fleet stays the authority for membership. Personal, excluded, dormant and unplaced entries never become work suggestions. New repositories need a reviewed scope and tests before automatic selection. Explicit repository work still follows that repository's existing rules. Private routing uses the client's authorised inventory. No patient details, private inventories or transcripts belong here.

[The matcher](../../scripts/lib/context-router.ts) normalises whole phrases, checks exclusions and explicit choices, separates product from action, and compares token overlap with the reviewed examples. It uses an optional semantic hint from the calling model. Scores are ranking weights, not probabilities. One lead, up to three contributors and one challenger can supply evidence. A tied match or ambiguous sale gets one question. General questions require no retrieval. On a new topic discard history. The local entry point accepts the same JSON on stdin and also handles explicit personal intent locally.

## Implementation choices

The 1,200 character ceiling bounds one short work intent on both clients and the connector. It excludes transcript dumps. It is an engineering limit, not a preference attributed to Krish. Cue vocabularies generalise the examples in the brief using synthetic questions, Fleet roles and ordinary synonyms. Family words are generic relationships. No person's name, record or private lookup list is needed. The client matches against authorised names locally. Private projects stay outside the work profiles. The existing rules on where files belong are unchanged.

The review includes the entry point, matcher, profiles and regression suite. The ledger fingerprints the policy files and guide. The regression questions stay separate from the examples so corrections can be replayed. The five-minute connector cache is for public data only.

## Check and release

Run `node scripts/test-context-routing.mjs` and `node scripts/render.mjs --check` with Node 24. Compare local and connector decisions in a checkout of Control Center using its context routing runbook. Control Center pins executable code and the approved work IDs. Only profile data is read live. For a scope or code change, update the reviewed copy in the same release window. An incompatible registry disables suggestions until the versions agree.

Before following a new route, compare the predictions against held-out work cases with `shadow: true`. The release operator or installed client automation should then canary one client in fresh chats. Do not assign routine verification to Krish. Try a new project choice, a selected site with a pricing question, an ambiguous sale, a generic question and an invented private example. Check actual tool calls and omissions, not the assistant's description. Never send private examples to the work connector. Require correct leads and exclusions, no private transmissions, no unauthorised actions, and the expected reads before expanding. Run twice more where a client varies. Check whether the first real work answer used the relevant evidence without requiring the user to name a repository. Record the client, build, date and results in the existing canary process. An automated replay cannot certify an installed client.

For a missed lead, wrong lead, missing collaborator, extra read or unnecessary question, record a redacted work observation. Add a synthetic failing case before changing the narrowest profile. Review the correction and rerun all collisions. No observation edits live rules. Roll back the paired commits and restore the last verified client release through the existing harness process if a canary fails.
