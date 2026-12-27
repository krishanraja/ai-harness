# Two sentences that lead sessions to the public skill search, 2026-12-27

Status: proposed in this change.

## The ask

`tool-router` can search the skills that other people have published, read the best ones in full and install none (`docs/proposals/2026-12-27-public-skill-search.md`). Only a session that had already loaded `tool-router` was told so. The first version of that change also put one sentence in the routing text that every session reads first and one in `harness-maintainer`. They were taken out before it merged, because Krish had not been told of them.

They were then put to him. The session's question in chat on 27 December was: "Should every Claude session be told, in the text it reads first, that it can search skills other people have published? The search already works, but most sessions won't know it exists." The same question on his actions list said that it adds one sentence to that first text and one to the skill that maintains his other skills. He typed: "yes to 2", which was the number of that question.

## What changes

| Where | The sentence that is added |
|---|---|
| `adapters/cloud/account-routing.md`, the text every session reads first | "When none of my skills fits a job that will come again, tool-router searches the public ones, reads the best in full and installs none." |
| `skills/harness-maintainer/SKILL.md`, Curated-only policy | "Before writing either, look at what others have published on the same problem, through `tool-router` ("Search public skills when nothing here fits"): its weekly list is made from the recorded problems. It installs nothing." |
| `evals/harness-maintainer-behavior-cases.jsonl` | One case, `harness-behavior-025`, for the second sentence |

No approval rule changes. A public skill still gets no route by being read, nothing is installed, and a skill that he should have as it stands still needs the full admission and his own yes.

## Which part of the North Star it moves

It is aimed at how often Krish has to give the same correction twice, through the search it leads to. It has not moved the number.

## What it costs

One more sentence, 25 words, in the text that every session reads. No model is called and nothing is spent.

## Not tried yet

Whether the new case passes with a model, which costs money and was not run.

## Rollback

Revert this change. The search in `tool-router` stays as it is.
