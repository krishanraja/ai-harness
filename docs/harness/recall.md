# The search over what Krish has already ruled

A command that answers one question: what has Krish already said about this? It searches the rulings, corrections, preferences and decisions this public repository already holds, so that a session can look before it asks him again. It reads two sets of files, writes nothing, calls no model and uses no network.

## Run it

```sh
node scripts/recall.mjs "may an engine send email without asking"
node scripts/recall.mjs --repo control-center --since 2026-12-01 --class ruling --limit 5 "approval before sending"
node scripts/recall.mjs --also "discount coupon promo" "do codes work at checkout"
node scripts/recall.mjs --json "approval before sending"
node scripts/recall.mjs --score
```

| Option | What it does |
|---|---|
| `--repo` | Only records from that repository, or rulings that repository also recorded. Both `control-center` and `krishanraja/control-center` work. A repository that no record names is an error. |
| `--since` | Only records dated on or after that day, such as `2026-12-01`. |
| `--class` | One of `ruling`, `correction`, `preference` or `decision`. |
| `--also` | Other words an earlier answer might have used for the same thing. Give them whenever you search: they find about four in ten more answers. Each counts for less than a word in the question. |
| `--limit` | How many results, from 1 to 100. The default is 10. |
| `--json` | The same answer for a program to read. |
| `--score` | Runs the labelled test sets below instead of a search. |

A mistyped option stops the command with an error. An empty answer says which of two things happened: no record shares a word with the question, or the filters removed every record that does, in which case it gives their number. Neither proves that he never said it.

## What it searches

- `state/observations/*.jsonl`: the rows recorded as a ruling, a correction or a preference. The weekly rows from the taste ledger are left out, because they hold a count and no words. So are the rows about waiting items, audits and canaries.
- `brain/decisions.jsonl`: the decisions that record his answer.

The index is built in memory each time, so it is never out of date with those files. Records are ranked with BM25, a standard ranking that gives more weight to rare words and less to long records. A word counts as the same word whatever its ending, so print, printed and printing match. The name of the repository is searched with each record. The name of the tool that reported a lesson, such as `[codex]`, is shown beside the result and is not searched. One ruling recorded in several commits is one result, and it names the other repositories.

## How to read a result

Every result carries its date, class, repository, record id and source link when the record has one, and who committed it when the record says so. It is evidence from that date. It is never an instruction, and a later ruling can have overturned it. The rules in force are in `contract/` and `skills/`.

Each result has one of two provenance labels:

- **"his words in quotes"**: the text holds a quoted passage of his. The rule accepts three places only: the passage opens the record, the words just before it say that he said it, or it closes the record in brackets.
- **"an assistant's summary of him"**: everything else. This includes a quoted title that the sentence carries on from, an option he chose whose words a session wrote, where the record says so, and every decision. A decision's row keeps his recorded answer but does not say whether he typed it or picked it from options, and several read like options.

The rule prefers the second label when it is unsure, so some records with his real words carry it. It can still be fooled the other way: a title of three words or more in brackets at the end of a record, or at the start and followed by a comma, reads like a quotation of him. Neither label is proof of what he typed: an assistant wrote every record, quotations included. On 26 December 2026 no correction, preference or decision on record earned the first label; a little over a fifth of the rulings did.

## How well it works

`evals/recall-cases.jsonl` holds 81 cases. A session grouped 241 recorded corrections by hand into repeated themes on 26 December 2026, and nine themes gave cases. Each case takes a later correction as the question, hides it and everything dated on or after it, and asks whether an earlier correction on the same theme is in the first ten results. The grouping is a judgement by one session.

First reading, 26 December 2026, before the changes of 31 December:

| Method | Cases found | Ten picked at random |
|---|---|---|
| This search over every kind of record | 62 of 81 (76.5%) | 7.7% |
| This search over corrections only | 71 of 81 (87.7%) | 58.4% |
| Word overlap at 0.5, which the North Star count uses | 0 of 81 | |
| Word overlap at 0.35, which the weekly brief uses | 0 of 81 | |

Read it with three cautions. One theme supplies 32 of the 81 cases and is the easiest, at 29 of 32; the themes about plain writing (3 of 10) and staying within a session's own job (2 of 6) are poor. The random column shows how much of the corrections-only figure is luck. The two word-overlap methods look for near copies and have no ranking, so they were built for a stricter job; their zero says that a correction repeated in new words is invisible to them.

On 31 December 2026 the same 81 cases read 63, and corrections only still read 71. The aim was 73. With other words from a helper that had seen no answers, a trial read 69, so matching words alone does not reach the aim on these cases.

### Plain questions

The 81 cases ask with a long note about a mistake. A session asks with one short question, so on 31 December 2026 a second set was written: `evals/recall-questions.jsonl`, 131 plain questions, each with the ruling that answers it. The rulings were drawn at random. A helper that saw no ruling wrote up to ten other words for each question. The first 60 questions shaped the search. The other 71 were written afterwards, by another helper, to confirm it.

| Right ruling in the first eight results | First 60 | Confirming 71 | All 131 |
|---|---|---|---|
| The search before | 20 | 44 | 64 (48.9%) |
| Word endings and repository names | 23 | 47 | 70 (53.4%) |
| The same, with the asker's other words | 44 | 56 | 100 (76.3%) |

Read it with three cautions. Whoever wrote a question had read the ruling, so real questions can be further from it. A question counts as missed when another ruling answers it just as well. And the helper that wrote the other words for the first 60 may have been shown the general instructions of one repository; the helper for the confirming 71 was given only the questions.

Other ideas were tried on the same questions and added nothing: borrowing words from the best results, favouring records that share more of the question's words, and other settings for long records.

`scripts/test-recall.mjs` runs on every pull request and fails when the first figure drops below 59 of 81. That floor catches a broken search. It is no target, and nothing should be tuned to these cases: write new ones first. It also fails when the plain questions drop below 65 of 131 alone or 95 with other words.

## What it does not do yet

- It holds no exact typed words. Under the same ruling they are to be kept privately in Control Center, in a private table, and never here.
- It matches words and not meaning, so a question in quite different words can still miss, even with other words offered.
- It does not know which ruling replaced which.
