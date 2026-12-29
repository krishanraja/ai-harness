# The contract says what the check on session notes accepts, 2026-12-28

Status: proposed in this change.

## The ask

Every session that changes a repository leaves a short note about its work. A job files the note into `NOW.md` after the pull request has merged. Between 25 November and 23 December, nine times in seven projects, a note that job refused was found to have turned a project's main code red. The private project internal-auditor recorded one refused note for each time, and its ticket 133 links to the nine runs. Five of those nine notes gave a reason after "holds" on the line about the North Star, and three were refused only for a title. The ninth gave neither of the two verdicts the line allows. The new check accepts seven of the nine. It still refuses the ninth, and one of the five, which also has loose paragraphs.

This pull request repairs the check, `scripts/closeout/check.mjs`. On 28 December a session asked Krish: "May I send the session note check, the version whose fingerprint begins 1d3277ca, to the 13 projects, and let the growth projects for Mindmake and Legibility use it too?" He answered "Yes". That answer is about the check. The judge panel then found that two rules in the contract still described only the old form of a note. On 28 December the session showed Krish the two changes of wording below and asked: "May I change these two rules in your operating contract, and send the workflow file that runs the check along with it to the same 13 projects?" He answered "Yes". The wording describes the check he had approved. It adds no skill, agent, store or subsystem, and it gives no permission.

## What changes

Two rules under "Session closeout" in `contract/krish-operating-contract.md` change. The first, `session-closeout.before-ending-write-one`, gains one sentence:

> Every copy of the check takes that form; newer ones also take a `# ` title first and a reason after `holds.` (ai-harness `docs/steward/SCHEMA.md`).

The third, `session-closeout.re-read-the-north`, told every session to write "exactly one check line". It now says "exactly one check line in the plain form above", so the two rules agree: a session writes the plain line, which every copy of the check takes, and a newer copy also takes a reason after it.

In the sentence after the new one, "folds it" becomes "folds the note" and "conflict over `NOW.md`" becomes "conflict there", with the same meaning. The rule still tells every session to write the same plain lines, and it asks nothing new. `brain/rules.yaml` keeps the fingerprint of each rule's earlier wording as a closed row, and the wording itself is in the git history of `contract/krish-operating-contract.md`. `docs/proposals/2026-10-28-prs-merge-themselves.md` still says why every session writes a note, and `docs/proposals/2026-10-22-session-closeout-and-one-system.md` why it carries a North Star line.

**Where the fact lives.** `docs/steward/SCHEMA.md`, under "Closeout notes", is the one home of the exact form: what may be added, what is refused, and that the plain form is the one to use where a project has an older copy of the check. The contract only points to it. This pull request extends that section too. The judge panel is not shown that file.

**Why it does not simply say that a reason is allowed.** Read on 28 December 2026, at least seven projects run an older copy of the check that the publisher does not reach. humour-engine, music-watcher, contentarchives, internal-auditor, strategist and ctrl keep the copy of 28 October in `.claude/hooks/harness-closeout.mjs`, and divergence-engine takes it from an older commit of this repository. The first three are among the seven above. A reason there would still be refused.

No approval rule changes.

## Which part of the North Star it moves

It is aimed at how often the same mistake comes back. It has not moved the number yet. internal-auditor records each time it finds a project's main code red because of a refused note, and its ticket 133 closes only when somebody who did not make the repair has confirmed it.

## What it costs

170 characters in the contract, which every session reads, as `scripts/context-budget.mjs` counts them. No model is called and nothing is spent.

## Rollback

Put the earlier wording of the two rules back. The plain form passes both the old check and the new one.
