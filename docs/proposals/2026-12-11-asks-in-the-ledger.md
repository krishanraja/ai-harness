# Asks in the ledger: every ask for Krish is filed where he will see it, 2026-12-11

Status: ruled. Krish ruled on 11 December 2026; this file records the change that carries it out.

## The ruling

Krish, 11 December 2026: "If you think you can make any of the surfaces more intuitive in widget or control center or anywhere else, dont hesitate. the goal is that I know what to do, and when, always." Asked whether to add the observer ("the harness rule that every session files its asks in your ledger, and a weekly follow-through review in your Monday email?"), he answered: "yes, add the observer", and confirmed it in the Control Center session the same day ("Yes, build all three").

Ruling (Krish, 2026-12-11): no session leaves an ask for Krish only in its chat; it files it in his actions ledger, and a weekly review judges what slipped from evidence.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week (12 in the week of 2026-11-30 against 0, U5, `NOW.md`). An ask left in one session's chat is invisible to every other surface, so he finds out late, asks again, or corrects the same thing twice. The first guide to his actions was wrong in three places for exactly this reason (the coordinator session's brief of 11 December 2026 to the Control Center session, which built the ledger to stop it). One ledger every session writes to, with a proof of done, turns those repeats into something measured.

## What exists now (krishanraja/control-center#1124)

- The ledger `krish_actions`: what, when (his zone, the UK in brackets), its buttons, its kind (Control Center, Claude, Manual), its track (ventures or OS), who asked, and its evidence of done.
- The connector tools `register_krish_action` and `list_krish_actions` (idempotent on `client_ref`; plain words only; every action needs a link).
- It is a source of Control Center's one list, closes itself on proof in the done-check sweep, shows on Home as Your actions today, and goes in his 06:37 London email in two sections, Grow the ventures then Run the OS.
- Monday's email carries the weekly follow-through review: what closed on proof and on his tick, each miss with its likely reason and one fix (simplify, automate, move the time, or delete), one one-tap question about the biggest miss, and connector tools unused for four weeks, saying what it cannot see.

## What changes in ai-harness

- `contract/templates/canon-block.md`: an **Asks for Krish:** clause after Voice. Every fleet repository gets it at the next canon sync.
- `adapters/cloud/account-routing.md`: one line, so a claude.ai session files its asks the same way.

## Why there is no review skill

The coordinator's brief named "the rule and the weekly review skill". The review is a scheduled job over Control Center's own data, run inside its done-check sweep and written into an email; no session needs to run it by hand. By `harness-maintainer`'s missing-skill test, question 7 ("would a chapter, reference or router change be materially worse?") answers no: a skill would only copy logic that lives, and is tested, in Control Center (`src/lib/followThrough.ts`, `docs/app/everywhere/actions.md`). So the harness holds the rule and points at the review; Control Center holds the data and runs it. If a session later needs to run a review on demand, that is a router line to Control Center, not a new skill.

## Fewer asks, not just tracked ones

The clause first tells a session to do every step it can itself and ask only for the press that is his. Each weekly miss then gets one fix, and two of the four fixes take work off him: automate it (the session does every click up to his one press) or delete it. A queue that only grows would be the review's own finding.

## Which job it serves

It serves the job the canon puts first: Krish only decides. The "os" track is a section of his email, not a job; it keeps the machine's own asks below the ventures' so they never crowd them out.

## What it never does

Filing records an ask and is exempt from the approval wall on the same terms as `ack_engine_instruction`: it writes only to his own ledger, and never sends, posts, spends or approves anything. Retiring anything the review lists as unused stays his decision.
