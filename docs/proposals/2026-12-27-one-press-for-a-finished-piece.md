# One press that starts a finished piece also approves its paid steps, inside a weekly limit he sets, 2026-12-27

Status: ruled. On 26 December 2026 Krish answered two questions from the session that was improving how his system uses his tools, by choosing one option in each. This file records what he chose, how far each choice reaches, and what the canon now says. The options were written by that session; he chose them and did not write them.

Superseded in part on 27 December 2026: the shared block (`contract/templates/canon-block.md`) no longer states this permission. It only says that the rule is in the operating contract. `docs/proposals/2026-12-27-one-press-panel-findings.md` now governs that sentence, and gives the sources for the figures and dates below. The rule in the operating contract is unchanged.

This note and that paragraph are the only change to this file since it merged. The rule index cites the text as it merged, sha256 `50E7AF149FC8E99853B8CBE3FB11831DAF72591A2E420E3BFF495DCDBC37E890`. To check it, run `git show 07be474:docs/proposals/2026-12-27-one-press-for-a-finished-piece.md | sha256sum`.

A finished piece is one thing a person can open or use, made with several of his connected tools. Control Center offers him one when a product's main number is behind.

## What he chose

| Question | The option he chose | How far it reaches |
|---|---|---|
| For a prepared piece of work that uses credits he has already paid for, what should one press cover? | "The whole piece, up to a ceiling" | **Standing.** It changes the approval rule for this one case. |
| How should a prepared piece of combined work start? | "Make a first proof, then ask once" | **Standing, and it changes no approval rule.** A growth engine makes the first proof from its own share of prepaid credits, which his ruling of 29 October 2026 already allows. Where there is no engine, one press in Control Center opens a cloud session. |

The question told him why it was asked: every paid step needed its own yes, and 62 of 66 such requests had expired unanswered. The first option said, in full: "Your one press to start a piece also approves its paid steps, up to a credit ceiling per venture per week that you set. Sending, posting and publishing still wait for you. This is a new rule in your contract, recorded as your ruling." The two options he did not choose were one that covered drafts only, and one that kept a yes for every paid step.

Ruling (Krish, 2026-12-26): one press to start a prepared piece also approves its paid steps, from credits he has already paid for, up to a weekly ceiling for each venture that he sets; sending, posting and publishing still wait for him. Chosen from the session's options.

## Which part of the North Star it moves

It moves no number. The North Star's second sentence is a fleet that runs Mindmake's daily work to his standard. Work that waits on a yes for each paid step does not run: that is what the 62 expired requests show. One decision for each piece, with a limit he set beforehand, is what lets a piece be finished.

## What changes

- `contract/krish-operating-contract.md`, Authority: one new rule that says what the press approves and what it never covers. The rule "Never publish, post, send email, charge money" points at it. The line on `report_session_move` now also names a session that his press opened, beside one he pasted a brief into.
- `contract/templates/canon-block.md`, Authority: one sentence, so that a session in any repository that is given such a piece does not read the general rule and stop at every step.

## Where it is enforced

The rule approves only what one tool grants. `reserve_credit_spend` in Control Center, called with the piece's id before each paid step, refuses unless all of these hold:

- his own press in his own signed-in browser started the piece, in this week;
- he set a weekly limit for that venture, by his own press, and the limit carries the server's proof of it;
- the tool is one he pays for in advance, is placed on that venture, and has a balance somebody has read;
- the amount fits inside the week's limit and inside what is left.

Control Center's code for this was merged on 27 December 2026 (`krishanraja/control-center` pull request 1280, `docs/app/os/spend.md`, "What finished pieces may use"). The database change it books through has not been applied, and he has set no limit. Until both are done the reservation grants nothing, so this rule approves nothing.

## What it does not change

- New money. A top-up, a plan change or any purchase is his own action, as before.
- A paid request through Control Center's gateway keeps its own approval of the exact request.
- His cloned voice and face keep their own yes, each time.
- Every send, post and publication waits for him.
- A yes to a plan made with the compose command is not this press. That yes starts free and reversible work and nothing else, as `tool-router` says.
- An engine's own share of prepaid credits stands as he ruled on 29 October 2026. A piece is booked against its own limit and never against that share.

## My reading, not his words

He chose a ceiling for each venture for each week. These terms are the careful reading of that: the press approves the week it was made in and no later one; no limit means nothing is approved; a balance nobody has read means nothing is approved; and past the limit the session asks him for one total. If he reads it differently, his reading wins.

## Rollback

Revert the commit, and set each weekly limit to nought on Control Center's Money screen. Every paid step then needs its own yes again.
