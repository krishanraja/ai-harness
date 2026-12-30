# A word budget for the shared rules, and a check named beside every rule, 2026-12-30

Status: proposed in this change. It is one part of a plan that Krish approved whole on 30 December 2026, in the cloud session `session_013nodCZzRAg5Cjqt219Sfb5`, which every commit of this change names. His words there are not copied here, because this repository is public. He gave no separate ruling on this part, so no ruling line is claimed for it, and no ruling line in this pull request is about it. The judge panel reads it in this pull request.

## The ask

Every repository Krish owns carries the same shared rules in its `AGENTS.md`. This repository calls them the canon block, and it writes them from `contract/templates/canon-block.md`. Every session in every repository reads them before it does anything.

They only grow. On 30 December 2026 they are 2,727 words. Each time a correction came back, a session added a sentence, and almost nothing was ever taken out. On 27 October 2026, in another session, Krish made the point that a list of things not to do in a file is not a fix. That is a summary of what he said and not his exact words. A rule that nothing checks holds only for as long as a session reads it and obeys, and a longer list is read less carefully than a shorter one.

Two things change. Neither adds a word to what a session reads.

## 1. The shared rules may not get longer

`contract/context-budget.yaml` gains one number, `canon_block_max_words: 2727`. It is the length of the shared rules on 30 December 2026, counted on the block as it is written for a repository with one rules file and the paragraph about who Krish is. A word is a run of characters between spaces or line ends.

`scripts/validate-surfaces.mjs`, which already runs on every pull request and on every push to main, now fails in two cases:

- The shared rules are longer than the number. A change that adds words there must cut as many.
- The number is higher than it is on main, and no commit in the change has a line `Ruling (Krish, YYYY-MM-DD):` that names the canon word ceiling. So a session cannot make room by raising the number. Krish can, and his line is checked against its session like every other ruling line (`scripts/ruling-check.mjs`).

A change that cuts words lowers the number to the new count, so the cut is kept. The first change made under it is in the same pull request: the Taste clause takes four more rules and stays at 205 words (`docs/proposals/2026-12-30-taste-reports-say-what-they-were-about.md`). `node scripts/context-budget.mjs --canon-words` prints the count and the number, and says when the number can come down.

The number has an entry in `brain/rules.yaml` (`canon-guards.word-ceiling`), so a change to it is recorded with its source, as a change to a rule is.

**Why the old limit was not enough.** The same script has had a limit of 60 lines on the block since the block began. The block stayed under it by growing sideways: 49 lines hold the 2,727 words. The line limit stays, because the program that compares two versions of the block counts on a short one, and it is no longer the only limit.

**What it does not cover.** The two contracts and the skills that every session also loads are outside it. The character count for those (`node scripts/context-budget.mjs`) still reports on each pull request and never fails. It read 116,314 characters on 14 October and 193,119 on 30 December.

## 2. Every rule names its check

`contract/canon-checks.yaml` is a new register with one row for each bold clause of the shared rules: `Authority`, `Taste`, `Close out` and the rest, 23 in all. Each row names what enforces the clause: a script, a test, a workflow, or a tool that refuses. Where nothing does, it says `none`. Each row also says, in a sentence or two, which part of the clause the check holds and which part it leaves to the reader.

It was filled on 30 December 2026 from this repository's main, and from Control Center's main for the four tools that refuse. The reading:

- 7 of the 23 clauses have no check at all: Precedence, Verification, Folders, Research, Who Krish is, Where the rest lives, and This repository's own rules. The last two are pointers and not rules.
- The other 16 each have a check for one part. No check holds a whole clause. For example, the Authority clause is held only where it says how a finished pull request merges itself. Nothing in this repository checks that a session asked before it sent or spent.

`scripts/validate-surfaces.mjs` fails when a bold clause has no row, when a row names a clause that is no longer there, or when a row names a file that is missing. So a clause added later arrives with its check, or with a plain `none` that a person can see. `node scripts/canon-checks.mjs --unchecked` prints the clauses with no check.

This is the list from which a rule is later given a check or retired. Nothing is retired here. Retiring a rule is Krish's decision.

The register has an entry in `brain/rules.yaml` too (`canon-guards.register-of-checks`), so a row cannot be rewritten without a recorded source. It carries the day its rows were last read against the code, `read_on`, and the validator warns once that day is more than 90 days old.

**A limit a reader should know.** The register is one session's reading. A row can name a check that holds less than the row says, and no program can tell: the date and the warning only bring a person back to read it again. The four tool refusals are in a private repository, so the test here can check only that each names a tool, and the rows say what those tools refuse and nothing more about them.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week. It serves the goal the North Star names, "Mindmake runs from day to day without him". This change does not move the number by itself. It stops the usual answer to a repeated correction, which is one more sentence, and it shows which rules rest on a session's obedience alone. Those are the rules most likely to be behind a correction that comes back.

## What it costs

Nothing in what a session loads: `node scripts/context-budget.mjs --base origin/main --head WORKTREE` reads 193,119 characters before and after. Neither new file is on that list. No model is called and nothing is spent.

A pull request that adds a sentence to the shared rules and cuts nothing will now go red. That is the point, and its author can cut a sentence elsewhere in the block or bring Krish the case for a higher number.

## What the judge panel said, and what was done

It read the first version of this pull request on 30 December 2026.

- *The number and the register were enforced with no entry in the rule list.* Repaired: both have one, as above.
- *The register's rows would read as current for ever.* Repaired in part: the reading date and the warning, as above.
- *The register told the public what a private tool does not refuse.* That sentence is out of the Taste row.
- *The ceiling makes every later addition wait for a cut or for Krish.* That is what it is for. A rule that cannot be paid for with a cut waits for his ruling line.
- *Nobody is asked to decide about the seven clauses with no check.* This change files no ask. The session that made it reports the seven to the session that holds the plan, which brings Krish what is his to decide.
- *This part was built on a plan approved whole, with none of his words on record here.* That is true, and the Status line above says where his approval is. The panel's first report showed this finding as lifted by his two rulings about taste, because the commit that carried them had also changed one sentence of this file. Those rulings are not about this part, so the commits were made again and that commit no longer touches this file. If the panel raises the finding again, it stands until Krish rules on this part.

## Checks run on the change

On 30 December 2026, on Node 22: `node scripts/validate-surfaces.mjs --fleet-json docs/steward/fleet.json`, `node scripts/test-context-budget.mjs`, `node scripts/test-canon-checks.mjs`, `node scripts/render.mjs --check`, `node scripts/brain-rules.mjs --check`, `node scripts/test-brain-rules.mjs` and `node scripts/check-quality-manual.mjs`. With the number set one lower by hand, the first of these failed and said how many words to cut.

## Rollback

Take out of `scripts/validate-surfaces.mjs` the two blocks that read the number and the register, then take `canon_block_max_words` out of `contract/context-budget.yaml`. The shared rules themselves are not changed by this part.
