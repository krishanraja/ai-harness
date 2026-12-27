# The one-press rule stays, and the shared block stops carrying it, 2026-12-27

Status: ruled. Krish answered on 27 December 2026, after he was told what the judge panel had found on pull request 465. This file takes a permission out of the shared block, and makes two rules in the operating contract agree.

## What happened

On 27 December 2026 pull request 465 (commit `07be474`) added a rule to the operating contract: one press that starts a finished piece also approves that piece's paid steps, inside a weekly limit Krish sets (`authority.one-press-may-approve`, `docs/proposals/2026-12-27-one-press-for-a-finished-piece.md`). The panel raised three blocking findings on it. It merged because the commit carried a line recording what he chose on 26 December, and the panel's program counts such a line as Krish overruling every finding on a file that commit changes. He had not seen the findings, and the session told him in error that the review had passed.

## What this changes

`contract/templates/canon-block.md`, Authority. The block is copied into every repository, and it had stated the permission itself. What he chose was "a new rule in your contract". The copy into every repository was the session's addition. The sentence now only says where the rule is. It approves nothing, and a session that has not read the rule in the contract asks for each paid step.

## Copies of the earlier sentence

The block reaches other repositories only when the nightly run copies it (`.github/workflows/harness-steward.yml`, 20:40 UTC). The earlier sentence merged at 07:37 UTC on 27 December, after that day's copy, and the run that followed the merge skipped the copying step (its `publish` job, read at 07:58 UTC). So no repository had received it by then. If this change merges before 20:40 UTC, the next copy carries the new text and there is no older copy to correct. If it does not, that night's copy carries the earlier sentence, and the copy after this merges replaces it.

Two places did receive it. The rule index keeps it as a closed row, ended on 27 December. Release `harness-v2026.12.27.2` was built from it at 07:41 UTC, and his computer installs only the newest release each night. This change to the block starts a newer release by itself (`.github/workflows/harness-auto-release.yml`).

## What Krish answered

The session put the three findings to him in the conversation on 27 December, told him that the review had not passed, and asked whether the rule stands now that he knows the panel objected to it. It recommended keeping the rule and said what would happen if he did not. He typed: "yes keep the one-press rule".

Ruling (Krish, 2026-12-27): the one-press rule for a finished piece's paid steps stays, knowing that the judge panel objects to it.

| Finding | Where it stands |
|---|---|
| One press widens what may be charged without a yes for each step, which the panel's test refuses however well it is guarded | He keeps the rule, knowing this. |
| The rule on preparing a chargeable operation (`cloud-tool-access-in-every-session.preparing-a-chargeable-operation`) still called a fleet model route call the one exception | Fixed here. It names both exceptions, so the two rules agree. |
| The shared block copied the permission into every repository | Fixed here, as set out above. His answer does not put it back. |

The rule still approves only what the reservation grants. On 27 December he also approved the database change it books through (`20261231660000_piece_credits`), which was applied that day. Read in Control Center's database at 09:47 UTC that day, its table of weekly limits (`piece_limits`) was empty. While a venture has no limit there, nothing is approved for it, and only his own signed-in press can write one.

## A note no longer hides what was ruled on

The rule index records a fingerprint of each proposal a rule cites, and nothing compared it with the file. The panel found that the dated note in the first proposal broke that match, so a reader could not tell a note from an edit. On 27 December 22 of the 61 recorded fingerprints did not match their files.

A later note now goes between two markers. `scripts/brain-rules.mjs --check`, which runs on every pull request, takes the note out and compares the rest with the fingerprint. The first proposal passes this way with its merged text, sha256 `50E7AF149FC8…`, and so does this one. An edit outside the markers fails. A proposal that has not merged can be recorded again with `--repin`, which refuses one that has. 19 live rules cite an earlier document that did not match on that day. They are named in the script, and that list can only get shorter.

## Which job it serves

Organise the mundane, by keeping the approval rules in one place where he can read them.

## Which part of the North Star it moves

It moves no number. It keeps true what a session in any repository reads about spending his money.

## Sources for the first proposal

The panel found three statements there with no source. They are given here. That file gained one dated note that points to this one, and the rest of it is as it was merged.

- "62 of 66 such requests had expired unanswered": Control Center's table of prepared paid requests (`api_gateway_plans`), read again on 27 December 2026. 66 requests were made between 19 October and the question, 62 expired with no answer, 3 were completed and 1 failed.
- "his ruling of 29 October 2026": read on 27 December in growth-mindmake `docs/RULINGS.md` at commit `dd2b1fb`, "Prepaid credits are spent to the share", and in `state/observations/2026-10.jsonl`, row `e19aeae7f0bb6d82`.
- The dates: he chose on 26 December, and the file was written on 27 December.

## Rollback

Revert the commit. The shared block then states the permission again.
