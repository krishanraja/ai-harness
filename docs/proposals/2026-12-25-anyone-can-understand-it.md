# Anyone can understand every sentence, 2026-12-25

Status: ruled. Krish ruled on 25 December 2026. This page records the change that carries it out.

## The ruling

Ruling (Krish, 2026-12-25): "We can't have cryptic smartass sentences. Everything needs to be able to be understood easily by anyone with no context"

He typed it in the Claude Code session named on the commit's `Claude-Session:` line. Only the line in quotes is his. The test, the examples and the new goal names are the session's reading of it.

## What was wrong

The same session had written names for his goals such as "A company at empire size, and his", "His standard, written once" and "The four stop pushing his phone". Those names appear on his screens, in his emails and in every project's North Star file. Nobody could follow them without knowing the story behind them. Jobs on his list had the same fault, for example "Give the Lane A session the new offer lines".

He had already said in the same session: "Don't make me have to hire a translator to use this system" and "A 12 year old should be able to understand everything". So he has now asked for this three times.

## Which part of the North Star it moves

"No AI working for Krish, in any client or repository, needs the same correction twice." This is a correction he had to repeat. The number that counts those is not measured yet (U4, `NOW.md`).

## What changes

- `state/goals.yaml`: all 35 goal names, and the text under each public one, are now whole, plain sentences. The ids, dates, numbers, Ikigai lines, order, and the marks "his number" and "proposed" are the same. A script compared the old and new text for every number and mark. The two copies made from this file are written again.
- `scripts/render-goals.mjs`: a goal name must be a sentence of 5 to 16 words, and the check refuses our own shorthand in a name or in the text under it. Four new tests prove it can fail.
- `skills/krish-principles/references/who-krish-is.md`: a new section, "The second rule: anyone can understand every sentence", with the test, how to pass it, and examples.
- `skills/krish-principles/SKILL.md`: one point in his instructions for how to work with him.
- `contract/templates/canon-who-krish.md`: one sentence, so the nightly sync carries the rule into every synced repository.
- `evals/core-behavior-cases.jsonl`: cases `principles-behavior-049` and `principles-behavior-050`.

## The goal names, before and after

| Before | Now |
|---|---|
| The first name leaders say | Leaders name Mindmake first when asked who helps with AI |
| Fifty thousand readers and the book out | 50,000 people read his publication, and his book is on sale |
| Twelve chapters locked, fifty calls scored | All 12 chapters of his book are finished, and 50 predictions are checked |
| Thirty pieces a week, twelve talks booked | 30 posts and videos come out each week, and 12 paid talks are booked |
| Pieces out every week | New posts, articles and videos come out every week |
| Leaders on the record, in their own words | New leaders say publicly every month that Mindmake helped them |
| A hundred leaders on the record | 100 leaders say publicly that Mindmake helped them |
| Thirty leaders on the record | 30 leaders say publicly that Mindmake helped them |
| Twelve leaders who vouch out loud | 12 leaders say publicly that Mindmake helped them |
| A new leader on the record | A new leader says publicly that Mindmake helped them |
| Leaders keep their Brain | More than 1,000 leaders keep using the AI assistant Mindmake built with them |
| A thousand leaders keep their Brain | 1,000 leaders keep using the AI assistant Mindmake built with them |
| Two hundred leaders keep their Brain | 200 leaders keep using the AI assistant Mindmake built with them |
| Forty leaders a week use their Brain | 40 leaders a week say their AI assistant changed something they did |
| A new leader in their Brain | A new leader starts using their AI assistant from Mindmake |
| The company runs without him | Mindmake runs from day to day without him |
| Ten others run Sprints without him | 10 other people each lead a full client programme without him |
| Agent jobs examined, three others run Sprints | Every kind of AI job is tested, and 3 other people lead client programmes |
| His standard, written once | No AI tool needs the same correction from him twice |
| The whole fleet points one way | Every project says which of his goals it helps |
| A company at empire size, and his | Mindmake is a hugely valuable company that he owns |
| Ready to raise, and he decides | Mindmake is ready for investors, and he decides whether to take their money |
| Three cash months in a row | Mindmake reaches its monthly money target three months in a row |
| The Mindmake cash month | Mindmake reaches its money target for one whole month |
| Notes sent every working day | Every note written for a possible client is sent or deleted that day |
| A dynasty that lasts | He owns a group of companies built to last for generations |
| Four products run themselves | His four smaller products run for 26 weeks without needing him |
| Twelve weeks, no asks from the four | His four smaller products run for 12 weeks without needing him |
| The four run on their own | His four smaller products run for 4 weeks without needing him |
| The four stop pushing his phone | His four smaller products stop sending alerts to his phone |
| The wealth goal, met on real money | He reaches his personal wealth goal |
| The wealth goal's second mark, met | He reaches the second step of his personal wealth goal |
| Wealth read weekly, the plan written | His wealth is checked every week, and the plan for it is written down |
| Every stream in one money picture | All the money he earns is shown in one place |
| The wealth goal, read as it is | He knows exactly how far he is from his wealth goal |

## Where a plainer line could have changed the meaning

- **Music and football** stay protected until Mindmake runs without him. The line says "stay protected from work until then", because a stranger would ask what they are protected from.
- **"Consents with dated quotes"** is now "permissions on record, each with a dated quote". The proof asked for is the same.
- **"No correction is given twice in a week across the fleet"** is now "no correction has to be given twice in one week, in any of his projects". It still covers every project.
- **What each smaller product is**, a few words after its name, comes from that product's own North Star file.
- **The rows whose sizes are private** say what the goal is, as they did before, and give no figure.

## Beside the rules already there

- **"Truth and freshness"** (`contract/krish-operating-contract.md`) and **"Required route evidence"** (`contract/skill-routing-contract.md`) still ask for exact sources, versions, retrieval times and skill names. Those are records, so the new rule leaves every one of them as it is. It asks only that the plain sentence comes first and the record after it.

- **"No AI-cliché rhetoric"** stays. The new point sits above it and covers more: a sentence can avoid every cliché and still make no sense to a stranger.
- **`krish-voice`** still decides how his published words sound. Those words must also pass this test.
- **His Ikigai** is still quoted exactly, never made simpler.
- **`docs/proposals/2026-12-25-plain-words-about-numbers.md`** still holds. The level codes U1 to U5 stay inside files that programs read. A person reads the words, never the code.
- The older proposal pages keep the old goal names, because they record what was true on the day.

## Other places that use the names

Each repository's `Serves:` line quotes a goal's name exactly, and internal-auditor and strategist match it word for word. The session that made this change updates those lines the same evening. Both programs next read them on Sunday 27 December 2026. Control Center keeps its own copy of the names, made by its own script, and is updated in its own pull request.

## How to undo it

Revert the commit. Then run `node scripts/render-goals.mjs --write` here and `scripts/fleet/sync-goals.mts` in Control Center.
