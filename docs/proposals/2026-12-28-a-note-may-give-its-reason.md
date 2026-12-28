# The contract says what the check on session notes accepts, 2026-12-28

Status: proposed in this change.

## The ask

Every session that changes a repository leaves a short note about its work. A job files the note into `NOW.md` after the pull request has merged. From 25 November to 23 December, notes that job refused turned the main code of seven projects red nine times. The private project internal-auditor recorded one refused note for each time, and its ticket 133 links to the nine runs. Five of those nine notes gave a reason after "holds" on the line about the North Star, and three were refused only for a title.

This pull request repairs the check, `scripts/closeout/check.mjs`. On 28 December a session asked Krish: "May I send the session note check, the version whose fingerprint begins 1d3277ca, to the 13 projects, and let the growth projects for Mindmake and Legibility use it too?" He answered "Yes". That answer is about the check. This session wrote the sentence below afterwards, because the judge panel found that the contract still described only the old form. It describes the check he approved. It adds no skill, agent, store or subsystem, and it gives no permission. Krish was not asked about this sentence.

## What changes

One sentence is added to the first rule under "Session closeout" in `contract/krish-operating-contract.md`:

> Every copy of the check takes that form; newer ones also take a `# ` title first and a reason after `holds.` (ai-harness `docs/steward/SCHEMA.md`).

In the sentence after it, "folds it" becomes "folds the note" and "conflict over `NOW.md`" becomes "conflict there", with the same meaning. The rule still tells every session to write the same plain lines, and it asks nothing new. This wording replaces the one of 28 October 2026, which `brain/rules.yaml` keeps as a closed row. `docs/proposals/2026-10-28-prs-merge-themselves.md` still says why every session writes a note.

**Where the fact lives.** `docs/steward/SCHEMA.md`, under "Closeout notes", is the one home of the exact form: what may be added, what is refused, and that the plain form is the one to use where a project has an older copy of the check. The contract only points to it. This pull request extends that section too. The judge panel is not shown that file.

**Why it does not simply say that a reason is allowed.** At least nine projects run an older copy of the check that the publisher does not reach, three of the seven above among them. A reason there would still be refused.

No approval rule changes.

## Which part of the North Star it moves

It is aimed at how often the same mistake comes back. It has not moved the number.

## What it costs

146 characters in the contract, which every session reads. No model is called and nothing is spent.

## Rollback

Take the sentence out again. The plain form passes both the old check and the new one.
