# North Star

Status: Current
Owner: Krish Raja
Last verified: 2026-12-21

Serves: the goal "Mindmake runs from day to day without him", which is one of Krish's goals (they are kept in ai-harness `state/goals.yaml`). When every AI tool learns a correction the first time, Krish spends fewer hours repeating himself. The goal comes from this line of his Ikigai, which is his written purpose, in his own words: "A company he owns, delivered through the room."

Job: teach every AI tool that works for Krish the same rules, his written purpose and his goals, so he never has to give the same correction twice.

> By 15 February 2027, no AI working for Krish, in any client or repository, needs the same correction twice: every ruling is learned once, shipped everywhere and proven by a canary.
>
> By 15 February 2027, the harness also lets a fleet of agents run Mindmake's daily operations to his standard, so his hours go only to taste, rooms and decisions.
>
> By January 2027, it is the public reference for how one operator runs a company on AI agents: copied, cited, and the clearest proof of Mindmake's method.

Set by Krish on 18 October 2026. It is not reached yet. It is what every session in this repository works toward.

## The number

**Corrections Krish had to give twice in a week, across the fleet**: 0 by 15 February 2027, on a countdown weekly ladder. The first honest reading was 18, in the week of 2 November; the old ladder ended on 30 November unmet.

Ruling (Krish, 2026-12-21): "Sort out absolutely everything per your recommendation." Under it, the session that asked for a new date set this one: 15 February 2027, replacing 30 November 2026, which was missed. It restarts from 12, the last measured reading (week of 30 November), after a fortnight to get the session miner reading again. The target is unchanged.

```yaml north-star-metric
metric: "Corrections Krish had to give twice in a week, across the fleet"
unit: count
direction: down
target: 0
deadline: 2027-02-15
ladder_shape: countdown
source: "Ruling lines in commit bodies and harness observations, grouped by meaning"
status: active
ladder:
  - [2027-01-04, 12]
  - [2027-01-11, 8]
  - [2027-01-18, 5]
  - [2027-01-25, 3]
  - [2027-02-01, 1]
  - [2027-02-08, 0]
  - [2027-02-15, 0]
```

Urgency (U1 to U5) is worked out every week from where the number stands against that week's target, by [the harness contract](https://github.com/krishanraja/ai-harness/blob/main/contract/north-star-metric.md). Set by Krish on 23 October 2026.

## How to use it

- Read it before any work, every session.
- Before you start, say which part of it the task moves. If the task moves nothing toward it, say so first and let Krish decide.
- Prefer the work that moves it furthest, and close each session by noting what moved.
- Only Krish changes this file. Record his ruling in the commit body as `Ruling (Krish, YYYY-MM-DD): ...`.
- When it is reached, say so and ask Krish for the next one.
