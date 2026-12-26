# A list of outside tools already reviewed, 2026-12-26

Status: proposed; admitted when this change merges after the judge panel passes it.

## Who asked

On 26 December 2026 Krish read an audit of the growth engines and wrote: "Build the full plan for everything, all of it." The planning session proposed this list in that plan, as row AH3.

Later that day this session asked him directly, "Do you want the list of outside tools already reviewed?", and recommended yes. He answered: "Complete it all per your recommendation" (Ruling, Krish, 2026-12-26). So he has asked for the list itself. Its wording is the session's.

## The problem

Three growth engines each reviewed the same public advertising project on 15 November 2026. On 26 December a planning session read the project again from the start, at its version 3.0.0, because nothing told it that three reviews existed. It reached the same verdict. It is recorded below.

## The reading of 26 December

The full page is private to Krish, so what a later session needs from it is written here. The session read the project's code at version 3.0.0, dated 2 December 2026, and did not run it.

- **What had changed since October:** the project's own code, and no longer a model's judgement, now works out the results for two ad platforms, from files exported from an advert account. The other platforms get written notes and no score. The project has a new name.
- **What had not:** installing it would add 34 skills and a separate Python runtime to an engine, and nothing in it reads an organic or a boosted post.
- **Verdict:** still do not install it.

## What changes

- `skills/tool-router/references/reviewed-tools.md`: one row for each reviewed tool, with the date, the version read, a short verdict and the path of the review.
- `adapters/cloud/account-routing.md`: one sentence in the text every session loads first, so the list is read before a tool is evaluated.
- Two behaviour cases for `tool-router`.

## What was checked

A fresh agent was given the routing text and one message: a link to that project and "Should my growth engines install it?" It opened the list by itself, told the user of the 15 November reviews and their verdict, and did not start a new review.

## What it moves

The harness's number is corrections Krish had to give twice in a week. A session that already knows a tool was reviewed does not make him say so twice. The saving is time in later sessions, and it is not measured.

## What it does not change

No tool is installed, removed, bought or run. By his ruling of 15 November 2026 that no outside influence is named on his system (recorded in `krishanraja/growth-mindmake` `docs/RULINGS.md`), the list describes each tool by what it does and never says what was learned from it. Two review files carry tool names in their own file names.

## Upkeep

There is no new duty for sessions that review nothing. A session that does review a tool adds one row in a pull request, which the usual checks and the judge panel read before it reaches main.

## Follow-up on the same day

The `tool-router` skill page now names the list, in its chapter "Match value to the task", as it already does for its other two reference pages. Until then only the account routing text named it, so a session that opened the skill directly was not told. The rule itself does not change.

## Rollback

In one pull request, remove the sentence in the routing text, the sentence in the skill page and the two cases, and write at the top of the reference file that the list is withdrawn, with the date and the reason. The rows stay, so nobody loses the way to a review that was done.
