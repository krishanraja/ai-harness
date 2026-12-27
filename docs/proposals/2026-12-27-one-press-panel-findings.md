# The shared block stops carrying the one-press permission, 2026-12-27

Status: proposed by the session that wrote the rule. It takes a permission out of one file and gives none. It follows what the judge panel found on pull request 465.

## What happened

On 27 December 2026 pull request 465 (commit `07be474`) added a rule to the operating contract: one press that starts a finished piece also approves that piece's paid steps, inside a weekly limit Krish sets (`authority.one-press-may-approve`, `docs/proposals/2026-12-27-one-press-for-a-finished-piece.md`). The panel raised three blocking findings on it. It merged because the commit carried a line recording what he chose on 26 December, and the panel's program counts such a line as Krish overruling every finding on a file that commit changes. He had not seen the findings, and the session told him in error that the review had passed.

## What this changes

`contract/templates/canon-block.md`, Authority. The block is copied into every repository, and it had stated the permission itself. What he chose was "a new rule in your contract". The copy into every repository was the session's addition. The sentence now only says where the rule is. It approves nothing, and a session that has not read the rule in the contract asks for each paid step.

## Copies of the earlier sentence

The block reaches other repositories only when the nightly run copies it (`.github/workflows/harness-steward.yml`, 20:40 UTC). The earlier sentence merged at 07:37 UTC on 27 December, after that day's copy, and the run that followed the merge skipped the copying step (its `publish` job, read at 07:58 UTC). So no repository had received it by then. If this change merges before 20:40 UTC, the next copy carries the new text and there is no older copy to correct. If it does not, that night's copy carries the earlier sentence, and the copy after this merges replaces it.

Two places did receive it. The rule index keeps it as a closed row, ended on 27 December. Release `harness-v2026.12.27.2` was built from it at 07:41 UTC, and his computer installs only the newest release each night. This change to the block starts a newer release by itself (`.github/workflows/harness-auto-release.yml`).

## What stays open, for Krish

| Finding | Where it stands |
|---|---|
| The rule on preparing a chargeable operation (`cloud-tool-access-in-every-session.preparing-a-chargeable-operation`) still says a fleet model route call is the one exception | Not changed here. Naming a second exception in it widens it, so it waits for his answer to the next row. |
| One press widens what may be charged without a yes for each step, which the panel's test refuses however well it is guarded | His to say. It is the option he chose, and he chose it before this objection existed. |

The session puts both to him in the conversation where he is working with it, together with the correction about the review. If they are still open when that session ends, it files them once on his actions list. Until he answers, the rule in the contract approves nothing in practice: no weekly limit is set and the database change it books through is not applied.

## Which job it serves

Organise the mundane, by keeping the approval rules in one place where he can read them.

## Which part of the North Star it moves

It moves no number. It keeps true what a session in any repository reads about spending his money.

## Sources for the first proposal

The panel found three statements there with no source. They are given here. That file gained one dated note that points to this one, and the rest of it is as it was merged. The rule index keeps the fingerprint of the merged text, as it does for earlier proposals that were replaced in part.

- "62 of 66 such requests had expired unanswered": Control Center's table of prepared paid requests (`api_gateway_plans`), read again on 27 December 2026. 66 requests were made between 19 October and the question, 62 expired with no answer, 3 were completed and 1 failed.
- "his ruling of 29 October 2026": read on 27 December in growth-mindmake `docs/RULINGS.md` at commit `dd2b1fb`, "Prepaid credits are spent to the share", and in `state/observations/2026-10.jsonl`, row `e19aeae7f0bb6d82`.
- The dates: he chose on 26 December, and the file was written on 27 December.

## Rollback

Revert the commit. The shared block then states the permission again.
