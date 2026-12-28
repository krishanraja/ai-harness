# The new merging terms go out until the judge panel has read them, 2026-12-28

Status: ruled, and over. The terms are in force again as `docs/proposals/2026-12-28-merging-terms-return.md` gives them, since a pull request that the judge panel read brought them back. Krish decided this on 28 December 2026, after the session that made the mistake had told him about it.

## What happened

At 16:21 UTC on 28 December 2026 two commits reached this repository's main code with no pull request: 80423099, which brought the terms in `docs/proposals/2026-12-28-everything-merges-itself.md`, and 397e2b66, which rewrote two generated files. A session had tested its change on a copy and had run every step of the workflows there. One of those steps, in `.github/workflows/repository-administration.yml`, pushes to main. The judge panel reads only pull requests, so it had not read the change.

## Krish's words

The session told him what had happened and asked: "May I take the new merging rules out of `ai-harness` with one pull request, then put them back with a second one that the judge panel reads?"

Krish, 28 December 2026: "yes, take it out and put it back through the panel".

## What changes

- `contract/krish-operating-contract.md`, Authority: everything that gave a program or a session a new term goes out. That is the paragraph from "The same merger covers every other repository Krish owns" up to the sentence on the label `keep`, and the words that pointed to it. internal-auditor's running code looks for the first of those sentences, so its wider reach stops when this is on main.
- `brain/rules.yaml`: the rule gets a new row that cites this file. The wording that was in force for part of 28 December is closed and kept.
- `scripts/test-merge-text.mjs` no longer asks for the terms, and fails while the first sentence stands in the contract.
- The two generated files hold their last real readings again.
- `docs/proposals/2026-12-28-everything-merges-itself.md` says at its top that it is not in force.

## What stays, and why

The same push corrected older sentences in the shared rules, the skills, the routing contract, the weekly summary and some comments. They had said that a finished pull request waits for a person to merge it, which Krish's ruling of 7 December ("I want ALL PRs in ALL sessions to merge automatically", then "across ALL repos") had already made untrue. The first version of this pull request put those older sentences back. The judge panel read it and objected, because the rule book would then have contradicted itself. So they stay. None of them lets a program do anything new.

The contract also keeps one corrected phrase: a pull request elsewhere "merges itself once it meets every condition", where it used to say "waits for Krish's merge unless it meets every condition". The conditions are the same.

## What the judge panel said, and the answers

The panel named four things in this version.

- The proposal that goes out still read as current. That was right, and its first line now says that it is not in force.
- The shared rules still say that no session asks him to merge a finished pull request, and the contract no longer does. That is so until the next pull request merges. His rulings of 7 and 28 December say it, so the sentence is true either way.
- The contract no longer tells a session to put the label `keep` on a pull request whose merge would publish, send or spend. It did not before 16:21 UTC either. That such a merge is his decision still stands in the shared rules.
- The changed test and the two generated files are in this pull request. The panel is shown only some folders, and those are not among them. The workflow step that pushes to main is repaired in pull request 484, so that it can only run on GitHub's own machines.

## What it means until the next pull request

internal-auditor's merger works in fleet repositories only. A pull request that conflicts gets no repair ticket. The session note check holds a pull request that brings an approved copy of a shared file. Krish's ruling of 28 December stands: "i want EVERYTHING to merge PRs automatically always". This takes out one way of carrying it out, for as long as the panel needs to read it.

## Rollback

The next pull request is the rollback. It brings the same terms again, with the corrections that independent readers asked for.
