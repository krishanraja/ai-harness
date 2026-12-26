# A list of outside tools already reviewed, 2026-12-26

Status: proposed; admitted when this change merges after the judge panel passes it.

## Who asked

On 26 December 2026 Krish read an audit of the growth engines and wrote: "Build the full plan for everything, all of it." He was asking for a plan. The planning session wrote it and proposed this as row AH3. He then chose how the plan is carried out, including "All at once" for its order. So the plan is his request, and this item is the planning session's proposal inside it: he has not asked for it by name or ruled on its wording.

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

## Rollback

Delete the reference file, the sentence and the two cases.
