# His Ikigai sits above every North Star, and four products run on their own, 2026-12-25

Status: ruled. Krish ruled on 24 December 2026 and said to build it on 25 December 2026. This file records the change that carries both rulings out.

## The rulings

Ruling (Krish, 2026-12-24): "Ultimately my Ikigai should sit above the North Star of each repository. North Star should sit above vision. Visions should sit above tastes and standards and judgement, which are more tactical and detailed."

Ruling (Krish, 2026-12-24): "Ultimately I want big goals which are tied to my ikigai. The North Star of each venture should ladder into that."

Ruling (Krish, 2026-12-24): Heartside, Full Time, Legibility and Pulse "should all 4 be autonomous and opportunistic only"

Ruling (Krish, 2026-12-25): "Yes, start building it into the fleet. Get as far as you possibly can executing your recommendations autonomously from here"

He typed them in one planning session. His words are not filed in the taste engine by this change.

### What is his and what is a reading

- His: the order of Ikigai, North Star, vision, then taste, standards and judgement; big goals tied to the Ikigai, with each North Star laddering into them; and the words about the four products.
- The session's reading, which he told it to build: goals sit between the Ikigai and the North Star; the vision is a picture in words of the day the North Star is met; the `Serves:` and `Job:` lines; what "autonomous and opportunistic only" means day to day; and the three exceptions (a stranger paid, a partner asked, the number moved without him). If a reading is wrong, his correction replaces it.

## What changes in ai-harness

- `contract/north-star-metric.md`: a new short section, "What sits above the number", and one paragraph under "Urgency" for a product that runs on its own.
- `skills/krish-principles/references/who-krish-is.md`: section 7 names the four products and the rule. Its copy of the ladder, and the dated copy in section 9, are gone. The reading of Rules 7 and 8 now covers product work on the ladder or off it.
- `contract/krish-operating-contract.md` (`who-krish-is.mindmake-the-mission-and`) and `skills/krish-principles/SKILL.md` (`krish-principles.who-krish-is`): one clause each, pointing to section 7.
- `contract/templates/canon-who-krish.md`: a few words, so every synced repository says products that run on their own come last. The block keeps its line count. After the first rule's sentence, the same paragraph also gains "You still say once, plainly, when you disagree with a plan." It stands outside the ruling's attribution, because it is an older rule and not his words of 25 December. The judge panel on pull request 432 found that the short sentence said "never doubt" without the half that keeps honest disagreement, which the full rule in `who-krish-is.md` has. That finding was right, so the wording is corrected here.
- `skills/mindmake/references/commercial-canon.md`: Legibility is no longer said to be on the ladder.
- `evals/`: four new cases (`principles-behavior-043` to `045` and `mindmake-behavior-027`) and two old ones put right (`principles-behavior-040`, `principles-trigger-034`).
- `state/goals.yaml` (new): the one home of his goals. Seven for October 2031, and for each one a step at December 2027, June 2027, March 2027 and January 2027. Every step leads to the one above it. Numbers he set are marked "his number" and are copied, never lowered. Every other size is marked "proposed" and is his to set. A private goal carries its name only, because this repository is public, and no size in money is written here.
- `scripts/render-goals.mjs` (new) checks the goals and writes the two copies: `skills/krish-principles/references/goals.md` for sessions and `state/goals.json` for other repositories. `scripts/test-render-goals.mjs` breaks a small set of goals nine ways and sees each one caught. Both run in `harness-steward.yml` beside the capabilities check.
- `contract/krish-operating-contract.md`, "One system: where each fact lives": one row, for the goals.
- `contract/templates/canon-block.md`: the North Star clause also asks which of his goals the North Star serves.
- `brain/rules.yaml`: the changed rules keep their ids. Their old text hashes move to history. The ledger tracks contract bullets, canon clauses and skill chapters. It does not track the Who Krish is paragraph or a new section of a contract file, so for those this file is the record of when each began (25 December 2026) and what it replaced.

It adds no skill, agent or service. It adds one state file and the script that checks it.

## What each ruling replaces, by date

| Older ruling or rule | What happens to it |
|---|---|
| The priority ladder of 2026-10-05: Heartside and Full Time 1, Legibility 2, CTRL and Pulse 3 | Replaced for Heartside, Full Time, Legibility and Pulse only. CTRL keeps its place under the mission |
| "portfolio rolls in to mission." (2026-10-06) | Stands. The four are still parts of the one company |
| Daily push to Krish at U5, only for the mission or the ladder (2026-11-14) | Stands as written. The four are now off the ladder, so they are not pushed |
| Three plays and a council at U5 (2026-11-23) | Does not apply to the four or their growth repositories, except on the three exceptions |
| "ikigai is the layer above the north stars" (2026-11-24, `state/fleet.yaml`) | Stands. The new ruling says the same and adds the levels below |
| Heartside delivery hold (2026-12-20, `contract/repository-administration.json`) | Stands. Running on its own does not lift it |

## How the order sits beside older rules

- **Which file wins.** The order is about aims, not files. The canon's Precedence clause (`canon.precedence`) still says when a repository's own rules win. A dated ruling still wins over the Ikigai sheet (`who-krish-is.md`, opening lines).
- **Safety and truth.** Approval, security, truth and legal rules are not taste or standards in this order. No aim overrules them.
- **Only Krish changes a North Star** (`north-star.only-krish-changes-a`). A North Star that does not fit a goal is a proposal to him, not an edit.
- **No invented dates.** `who-krish-is.md` section 6 still says no new stop date is set and no tool makes one up. The goals set none: 6 September 2027 is the end of his own twelve month commitment, and it is a review.
- **Read the live copy** (`who-krish-is.read-the-venture-list`, `truth-and-freshness.prefer-live-state-for`). Both stand. The judge panel found that a first draft told tools to follow section 7 "even where a live copy still ranks them". That line is gone. Control Center marks the four itself (control-center pull request 1226, merged 25 December 2026), so the live copy and this file say the same.

## Sources read (2026-12-25)

ai-harness at `b80b430`: the files listed above, `contract/templates/canon-block.md`, `brain/benches/technical.yaml` and `state/fleet.yaml`. control-center main: `docs/KRISH.md`, `docs/PORTFOLIO.md` and `src/lib/portfolio.ts`.

## What is not done here

- **Control Center** has the four products already (pull request 1226, merged). A second pull request there reads `state/goals.json` and shows him what each action leads to.
- **The personal judge's sheet** (`brain/benches/personal.yaml`) is not changed. A first draft widened its comment on Rules 7 and 8. The judge panel objected to a change editing the sheet that judges it, so that edit is gone.
- **Many North Star files have no `Serves:` line, or one that names no goal.** Each repository gets its own pull request. This repository's North Star is not edited here.
- **The check-ins of their growth engines** (Engines, rules 5 and 7) are not changed. Whether they should also go quiet is Krish's to say.

## Which job it serves

Organise the mundane. His hours go to the mission, and four products stop asking for them.

## Does it change the priority, and where is the money

Yes, for four products. The mission still leads, and CTRL is next. The money inside ninety days is Mindmake's: rooms and Sprints, which only he can sell. None of the four brings in regular money today, so taking their asks off his list gives those hours to the work that pays soonest (Rule 3). A stranger paying is one of the three things that bring a product back to him.

## What a person will see

From this repository alone, nothing on a screen. Sessions read the new order after the merge, and synced repositories get the new words at the next canon sync. When the Control Center and strategist changes land, Krish stops getting pushes and plays for the four, apart from the three exceptions.

## How often it reaches Krish

It adds no ask. It takes some away.

## What it does not change

- Any number, target, date, ladder row or status. The four are not paused, killed or parked.
- Authority. Running on its own gives nothing new power to send, post, publish, spend, delete or change a permission. Those still need his yes.
- Rule 8. It still guards his own hours.
- `ikigai-v5.md`.

## If it is wrong

A good chance in one of the four could go unseen, because no push names it. The three exceptions are there to catch that. Or a tool could cite the order to skip a safety rule, which the text above and case 045 forbid. To roll back, revert the pull request; the next canon sync restores every block. To bring one product back, Krish rules it and its name comes out of section 7.

## What it is not evidence of

A `Serves:` line does not mean a repository has helped a goal. Only its number shows that.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week. It is not measured (`NOW.md`, read 2026-12-25), so no movement is claimed. This writes two rulings down once, where every session reads them, so he does not have to say them again.
