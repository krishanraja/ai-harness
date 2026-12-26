# North Star number and urgency

Every repository Krish owns chases one number toward its North Star, on a weekly ladder, and carries an urgency rating that sets how hard its agents push (Ruling, Krish, 2026-10-23). This file is the one definition. Repositories follow it, sessions act on it, and Control Center reads it.

## Where it lives

Two parts, in two files, with two owners.

1. **The number** (Krish's, changes only with his ruling): a section `## The number` in the repository's North Star file, the file named in its `north-star` block. It holds one fenced block with the info string `yaml north-star-metric`:

   ```yaml north-star-metric
   metric: "Production agents making trusted reads this week"
   unit: agents          # USD, %, count, score
   direction: up         # up | down | milestone
   target: 1000
   deadline: 2027-03-29  # the Monday of the deadline week
   ladder_shape: front-loaded   # front-loaded | linear | countdown | milestone
   source: "Supabase legibility: usage_events by api key, trusted reads only"
   status: active        # active | paused
   ladder:               # one row per week, Monday dates, the target for that week
     - [2026-10-26, 1]
     - [2026-11-02, 3]
   ```

   A ladder that cannot be drawn until the first reading carries `ladder: pending-baseline`; the first honest reading becomes week one and Control Center draws the rest with the stated shape.

2. **Where it stands** (agents', updated whenever the number can be measured): one line, placed directly under the `## Where it is right now` heading of `NOW.md`. It opens with an HTML comment carrying the state as JSON, which machines read, followed by one sentence people read:

   ```markdown
   <!-- north-star-state {"week_of":"2026-10-26","week_target":1,"current":null,"current_as_of":null,"current_source":null,"urgency":4,"urgency_reason":"not measured yet"} --> **North Star number: U4, not measured yet.** Production agents making trusted reads: not measured yet, against 1 this week, on the way to 1,000 by 29 March 2027. Measuring it comes first.
   ```

   One line keeps every `NOW.md` inside the steward's 200-line limit. A repository with no `NOW.md` and a rule against new root files keeps this line at the end of its North Star file instead.

A number that must not be public (revenue in `krishanraja/mindmake`, client contract values, personal money) stays out of the repository: the blocks state the metric and the urgency, write `target: private` and percentages of the week's target, and the absolute figures live with the private owner named in the block.

## What sits above the number

The order, top to bottom (Ruling, Krish, 2026-12-24): his Ikigai; then his goals, which are big, dated and tied to the Ikigai; then each repository's North Star and its number; then the vision, which is the picture in words of the day that North Star is met; then judgement, taste and standards, which are the detail. A lower level never overrules a higher one.

Every North Star file says what it serves in one plain line that starts `Serves:` at the start of a line, near the top of the file and outside the number block. The line names the goal the repository helps and the Ikigai line behind it. It may be followed by one line that starts `Job:` and says what the repository is there to do. His goals have one home, `state/goals.yaml` here, which every session reads as `skills/krish-principles/references/goals.md` and every repository as `state/goals.json`. A size marked "proposed" there is not his until he rules on it. internal-auditor checks the `Serves:` line.

The record, and how this order sits beside the older rules on which file wins, is `docs/proposals/2026-12-25-ikigai-above-every-north-star.md`.

## Ladder shapes

- **front-loaded** (the default): value(week i of n) = seed x (target / seed) ^ ((i / (n - 1)) ^ 0.6). Fastest growth now, from the small base, easing to about +20% a week near the deadline.
- **linear**: for percentages, scores and small counts.
- **countdown**: down to zero, for things that should stop happening.
- **milestone**: one dated yes or no; urgency comes from the weeks left.

## Urgency

Computed each week from the current value against this week's ladder target.

| Level | When | What every session and agent in the repository does |
|---|---|---|
| U1, on pace | at or above this week's target | Steady. One proposal a week that would raise the ceiling. |
| U2, nearly there | 75% or more of this week's target | The North Star number leads every session's agenda. |
| U3, part way | 40% to 75% | Two experiments a week. The growth engine raises its volume to its repository's policy bounds (Engines, rule 2; this supersedes "doubles its draft output", in force until 2026-10-29). Control Center keeps the repository in the top three of the daily move. |
| U4, a long way to go | under 40%, or not measured, or the reading is more than 7 days old | A bold swing proposed every day. The open step that moves the number goes first in every session, and other work carries on after it. If the number is not measured, measuring it is the first job. |
| U5, needs a new route | under 40% two weeks running, or no movement for 14 days, or past the deadline off target | The open step that moves the number goes first in every session. No level pauses, drops or defers other building (Ruling, Krish, 2026-12-26; docs/proposals/2026-12-26-no-blanket-stop-building.md). Control Center pushes Krish once a day. The strategist (`krishanraja/strategist`) brings three unconventional recovery plays within 24 hours and convenes the council at once (Rulings, Krish, 2026-11-23). Once a week Krish is asked for a new plan. The target keeps its size (Ruling, Krish, 2026-12-25; "When a date passes", below). |

The name beside each level is what a line shows a person. Since 2026-12-25 the names beside U2 to U5 supersede "behind", "well behind", "far behind" and "stalled". No new line names a level the old way, and a line that still does is rewritten the next time its writer runs. A U4 with no reading is named by its cause instead: "not measured yet", or "the reading is old" when the reading is more than 7 days old (an engine's gap line keeps `not measured, U4`, Engines rule 1). The levels, when each applies, the state comment and every `urgency_reason` are unchanged (Ruling, Krish, 2026-12-25; docs/proposals/2026-12-25-plain-words-about-numbers.md, which says which words are his and which are the session's reading of them).

Until 2026-12-26 the U4 row said "Work that does not move the number is dropped or deferred" and the U5 row said "Everything else in the repository pauses unless it moves the number". Both sentences are superseded: the open step that moves the number goes first, and no level pauses, drops or defers other building (Ruling, Krish, 2026-12-26; docs/proposals/2026-12-26-no-blanket-stop-building.md). A line in any repository that still carries either sentence is rewritten the next time its writer runs.

Control Center pushes Krish about a U5 only for a repository on the mission or the priority ladder; any other repository keeps its U5 in Control Center's numbers and is never pushed (Ruling, Krish, 2026-11-14). A number never measured stays U4 past its deadline, "not measured, and its deadline has passed", and never becomes U5 by the calendar alone.

A product that is autonomous and opportunistic only (named in `skills/krish-principles/references/who-krish-is.md`, section 7) keeps its number, its level and its work in its own repository. It is off the priority ladder, so what the table above brings to Krish or to the strategist (the daily push, the place in the daily move, the three plays, the council and the weekly question) does not happen for it, or for its growth repository, unless that section's exceptions apply (Ruling, Krish, 2026-12-24; docs/proposals/2026-12-25-ikigai-above-every-north-star.md).

Milestones: U2 with more than 8 weeks left, U3 with 4 to 8, U4 with 1 to 4, U5 inside the final week or overdue. A countdown is on target only at or below the ladder value.

`status: paused` (a dormant or retired product) means no urgency and no pushes until Krish revives it.

## When a date passes

A number whose date passes unmet keeps its size, and its date moves (Ruling, Krish, 2026-12-25: "Keep it, new date"; docs/proposals/2026-12-25-his-nineteen-answers.md). His ruling is the yes for this one edit, so nobody asks him each time:

1. The target never shrinks. No tool offers him another one, and the weekly question at U5 asks about the plan alone. He can change any number himself on any day. A target that does not match what is counted is still brought to him, as that mismatch and with its reason, never as a smaller ask.
2. The deadline moves 13 weeks on, and 13 more until it is ahead of today. The ladder is redrawn in the same shape, starting the Monday after the edit.
3. The missed date stays on record: one plain line under the number block says the date, the last honest reading, or that it was never measured, and the new date.
4. The first session or scheduled job in that repository to see the passed date does it, in its own pull request, and changes nothing else in the block. The pull request names the old date and the new one.
5. A number that was never measured moves too and stays U4. Getting its first honest reading is then the first step of the new plan.
6. A number that has missed two dates goes in Krish's next monthly picture, with its last reading, so a moving date never hides it from him.

It covers `status: active` numbers. A paused number keeps its date and waits for his word. A number that sits beneath another person's work, or in a personal or family repository, is left for him.

## Every document pushes

A `README.md`, an entry file (`AGENTS.md`, `CLAUDE.md`) and `NOW.md` are written to get the repository's outcome, engine or not (Ruling, Krish, 2026-12-21; docs/proposals/2026-12-21-every-document-pushes.md). This sets how those files read when a session is already writing them. When a closeout is due, and when documentation-only or no-change work needs none, stays with the operating contract's Session closeout section, which this neither changes nor adds to.

1. **Outcome first.** The README says near the top what result the repository exists to get and links to its North Star; the entry file's `north-star` block already does this. Neither copies the target, the deadline or the reading: those stay in their one home (operating contract, One system), the first two in the North Star file and the reading in `NOW.md`.
2. **Show the gap.** The state line says how far the last dated reading is from this week's target. An old reading keeps its own date, and an unmeasured number says what would measure it.
3. **One next step that can be checked.** `Next` names one action, who can do it, and the proof that it is done, and it is the open step that moves the number most. "Continue", "monitor", "consider" and "look into" are not next steps.
4. **Every hold names its way out.** Anything blocked or waiting says what clears it and whose move that is. Most are a session's own move; only what the Authority section leaves to Krish goes to Krish, filed once by the canon's Asks for Krish clause.
5. **A missed date stays visible.** A deadline that passed is written as missed, beside the recovery step a session can take now.
6. **Say the distance, then the step.** A line about a number that is not on pace gives the distance first (point 2), in the number's own unit, or as a share where the figure is private. Then it gives the open step that moves the number most (point 3). It uses no word that grades Krish, a venture or the work: not "stalled", "far behind", "well behind", "failing" or "recovery". A new plan is "a new route to the number". A passed date is still written as missed (point 5), and no reading, date or reason is left out or softened. A number never measured is named by its cause (Urgency, the note under the table). This sets only the words a person reads: the U5 row's recovery plays and point 5's recovery step keep their names as this file's own terms, and nothing a machine reads changes (Ruling, Krish, 2026-12-25; docs/proposals/2026-12-25-plain-words-about-numbers.md).

No reading, date, owner or result is made up to sound urgent. A paused, held or retired repository says so first. A personal or family repository keeps its own form and takes from this only accuracy and one next step.

## What urgency never changes

Urgency raises intensity, never authority. Nothing sends, posts, publishes, spends, deletes, rotates a credential or changes a permission without Krish's explicit yes, at any level. A higher level means more and bolder prepared moves arriving for that yes, sooner.

## Engines

A growth engine is a repository whose job is to move one product's number. These rules apply to every engine, at every urgency level, and in every run, scheduled or interactive; only rule 2 waits for U3. They raise intensity; the paragraph above still holds and no rule here widens authority.

### What every engine does

1. **Lead with the gap.** Every report, check-in and pack opens with one line: `X of Y, U-n, short by Z`, where X is the current reading, Y this week's ladder target, n the urgency and Z the distance to Y. An unmeasured number reads `not measured, U4` and measuring it is the run's first job. Since 2026-12-26 rule 8 governs how the line starts when the reading is past its age limit: with the reading's age, then the same words. Every other line starts as it always did (Ruling, Krish, 2026-12-26; docs/proposals/2026-12-26-rule-pointers.md; the limit: docs/proposals/2026-12-26-old-reading-limit.md).
2. **Scale volume with urgency.** At U3 and above an engine raises its own volume (drafts, rows, invites, lookups, experiments) up to the bounds its repository's policy already sets, without waiting for a signed week spec (Ruling, Krish, 2026-10-29). This is volume only: the walls, the approval gate and every send, post, spend and permission rule are unchanged.
3. **Every hold files its way out.** A hold (no booking address, no email, no contact, missing evidence, a failed source) files, in the same run, the bounded lookup that would clear it, or, when only Krish can clear it, queues the ask to him. Queued asks wait their turn behind rule 4's one ask per engine and reach his list one at a time. A hold with neither a lookup filed nor an ask queued is a dead end and counts as a defect.
4. **After a no to one ask, take another path to the same goal.** A decline of a single ask or target (one person, stage, room, piece or draft) closes that proposal, not the goal: the next run tries a different route (another person, stage, format or channel). It never re-asks a person Krish Purged (Ruling, Krish, 2026-10-26 stands), and it keeps one ask per engine on his list at a time (Ruling, Krish, 2026-10-21). A Purge on a go-live, or a no on a check_in, is different: it ends that plan and its goal, and no run re-proposes the goal by any route until Krish reopens it.
5. **Check in while a plan is open.** At least every other day while a plan is open, the engine proposes a `check_in` against that plan, measured where it can be. A repository's own rule may ask for more often, never less.
6. **Learn from both sides.** Wins (bookings, replies, sales, good meetings) and declines both feed the next run's ranking. An engine that learns only from its declines learns only to shrink.
7. **Close the loop every week.** Once a week each engine shows Krish what worked and what did not, with why, as a `check_in` ("On track?"): the posts or actions that earned the most and least genuine interest, like with like, and paid results split from organic and judged by the number, never by reach. What the engine's own rules already allow it to change (a mix weight inside its bounds, a concept's rank) changes automatically from that read; anything wider is a proposal (Ruling, Krish, 2026-11-15).
8. **Forecast, and say when a reading is old.** Each objective carries a forecast beside its number, and a reading past its age limit says its age at the start of rule 1's line. How each works, what the limit is and how it is proved is in `contract/growth-loop-pieces.md`; an engine uses each once Control Center's live protocol offers it and its own tests pass. This adds to rules 1 and 7 and replaces neither (Ruling, Krish, 2026-12-26; docs/proposals/2026-12-26-growth-loop-pieces.md).

### Control Center as line manager

Control Center manages the engines; it never produces an engine's content or strategy.

- **Monitor.** It watches every engine. An engine that is stale, failing or unreadable for longer than one cadence reaches Krish's one list and Home, never only a log.
- **Push.** The directive's intensity scales with urgency: a higher level carries a larger action budget, inside the same walls.
- **Rank and sequence.** What the engines need from Krish is ordered by his weekly OS goals within the week, and the priority ladder stays the tie-break (Ruling, Krish, 2026-10-29).
- **Hold the tools, never hunt.** Where Krish has given a product's prospecting and growth to its growth engine (the products are named in `skills/krish-principles/references/who-krish-is.md`, section 8), the engine is their one owner and the product repository builds the product only. Control Center runs only the lookups that engine asks for, counted against its share of each allowance, and no other product or job spends an allowance placed on that product. A share is the most the engine may spend under the credits rules (Ruling, Krish, 2026-10-29), never new authority: every send, post and new spend keeps its own approval wall (Ruling, Krish, 2026-11-18).
- **Hold.** An engine that is not ready is `held`: no wake, no asks on his list and no growth council move for its product, while its bearer stays valid (Ruling, Krish, 2026-10-29).

## Who updates what

- Krish sets the number and the ladder; a session proposes a change in `NOW.md` with a North Star check line and never edits the number block without his ruling. His ruling on passed dates ("When a date passes") covers that one edit and no other.
- Any session that can measure the number updates the state line, with the source and the date, and recomputes urgency by this file.
- Control Center reads the number and the state line from every repository, refreshes current values from live sources where it has a reader, writes the state line back when the reading or the urgency changes, ranks the fleet by urgency inside the priority ladder, and carries each repository's week target and urgency into the strategist, the daily move and the growth engines' directives.
