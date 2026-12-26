# The smallest move never sizes what Krish asks to have built, 2026-12-26

Status: ruled. Krish ruled on 26 December 2026; this file records the change that carries the rest of that ruling out. It builds on `docs/proposals/2026-12-26-no-blanket-stop-building.md`, merged the same day.

## The ruling

Krish, 26 December 2026, typed in the Claude Code session named on the commit's `Claude-Session:` line:

- "Don't make it small on purpose. Bypass the 'stop-building instead of publishing' manifesto for this one. And remove that from prohibiting future innovation."

It is recorded in the commit body as `Ruling (Krish, 2026-12-26): "<his words>"`, character for character. Only the line in quotes is his. The wording of the rule below is this session's reading of it.

"For this one" is the task he had just given that session: work out how to give his growth engines three abilities he saw in open-source tools. "Remove that from prohibiting future innovation" is the standing part.

His words are not filed in the taste engine. They are not about voice, design, a piece or an idea. The correction was recorded once as a harness observation (inbox id 473), which is where a correction to how tools work belongs (Ruling, Krish, 2026-11-23).

## He gave this correction in two sessions on one day

A second session received almost the same words from him on the same day and merged its change first: `docs/proposals/2026-12-26-no-blanket-stop-building.md`. That change replaced the isolation line in `krish-principles` with "Never tell him to stop building", removed the return protocol, and took the stop sentences out of the urgency table.

This session had written its own version of that line before it saw the other. The two were reconciled on 26 December: the merged line stands as the one home, and this change adds only what the merged change did not reach. Two sessions needing the same correction on one day is the thing the North Star counts.

## What the merged change did not reach

The plan that prompted his words in this session was sized by two lines the merged change left untouched:

- "Smallest move that compounds. Prefer small shippable artifacts with asymmetric upside over grand designs." (`krish-principles`, section 3)
- "Prefer the smallest move that preserves reversibility and generates information." (`strategy-brief`, "Strategy quality rules")

Neither is a command to stop, so the merged change was right to leave them. Both still make a tool hand back a smaller thing than he asked for. Rule 6 was also cited, and the merged change left it alone as his own words.

## Which part of the North Star it moves

The first part: "no AI working for Krish, in any client or repository, needs the same correction twice". The number is corrections he had to give twice in a week. It is not measured for the week of 2026-12-14 (`NOW.md`, checked 2026-12-21).

## Sources read (2026-12-26)

- ai-harness main at 1ac2752, after merging it into this branch: `skills/krish-principles/SKILL.md`, `skills/krish-principles/references/who-krish-is.md`, `skills/strategy-brief/SKILL.md`, `skills/harness-maintainer/SKILL.md`, `skills/apify/SKILL.md`, `skills/tools-access/SKILL.md`, `contract/context-budget.yaml`, `brain/rules.yaml`, `evals/core-behavior-cases.jsonl`, `docs/proposals/2026-12-26-no-blanket-stop-building.md`, `docs/proposals/2026-12-25-the-first-rule.md`, `NOW.md`.
- `krish-principles` was last reviewed on 2026-12-25 and `strategy-brief` on 2026-11-28; both have a limit of 90 days (`state/skill-registry.yaml`).

## What changes in ai-harness

- `skills/krish-principles/SKILL.md`: one sentence at the end of "Smallest move that compounds". It says the rule chooses a next step when nothing was asked for, and never sizes a capability or an innovation he asked for.
- `skills/strategy-brief/SKILL.md`: one sentence on the smallest-move line. It says the rule chooses between routes to the same outcome, and that all of what he asked for is routed, in stages.
- `skills/krish-principles/references/who-krish-is.md`: a paragraph at the end of section 3, "Rule 6 and the smallest move, read against the rulings of 2026-12-26", with his words and four numbered points. It follows the pattern section 7 already uses for Rules 7 and 8.
- `evals/core-behavior-cases.jsonl`: cases `principles-behavior-051`, `principles-behavior-052` and `strategy-behavior-035`.
- `brain/rules.yaml`: the changed entries, revised in place with this file as their source.
- `now-notes/2026-12-26-innovation-at-full-size.md`: the closeout note.

No skill, agent, store or subsystem is added.

Left alone on purpose:

- The line "Never tell him to stop building" in `krish-principles`, which the merged change wrote. This change adds no second line beside it.
- The ikigai (`references/ikigai-v5.md`). Rule 6 stays verbatim there and in the rules table. Only he changes his ikigai.
- "Distribution is not optional". It is named in the profile paragraph and not reworded.
- The canon paragraph every repository carries. It already says "at any size", and one home is enough.
- Control Center's Focus tab and the strategist's "Building alone" question. Those are questions he asks himself on his own screen. They size nothing a tool builds.

## The rule in one paragraph

When Krish asks for a new capability, tool or invention, a tool plans and builds all of it. It does not offer a smaller version in its place, and it does not make "does this move a number this week" the test for building it. It does not cite the smallest move, distribution or Rule 6 against something he asked to have built. It still says once, plainly, when it disagrees with a plan, and then builds what he decides.

## How it reads beside the rules already there

None of these is superseded. Each row says how the two sit together.

| Rule that stands | Where | How this change sits with it |
|---|---|---|
| "Never tell him to stop building. No tool cites a general rule to stop, pause or shrink a build, or keeps a plan small on purpose" | krish-principles, "Working with Krish" (the merged change) | The one home of the rule. This change names the two lines that still sized a build and says what each is for. |
| "Smallest move that compounds." | krish-principles, section 3 | Still chooses the next step when nothing was asked for, and still applies when he is spinning. It no longer sizes what he asked for. |
| "Prefer the smallest move that preserves reversibility and generates information." | strategy-brief, "Strategy quality rules" | Still chooses between routes to the same outcome. A large build is still routed in stages with a checkpoint before each expensive or irreversible action. |
| Rule 6: "If it is built in private, it is hiding. Every build is announced, shown, or sold before it is finished." | who-krish-is, section 3; the ikigai | Verbatim. Its test ("Who asked for it, and when will it be shown?") is met by his own ask and by showing him the working thing. It is not a gate before the build. |
| "Distribution is not optional." | krish-principles, section 3 | Unchanged. It is named in the profile paragraph so it is not used against a build he asked for. |
| Rule 3: "If it does not pay inside 90 days, it cannot be the main thing." | who-krish-is, section 3 | Unchanged. A capability he asks for is not thereby the main thing, so Rule 3 does not test it. If he makes it the main thing, Rule 3 is named once. |
| "Push back like a peer." and "Direct dissent, then respect the call." | krish-principles | Kept: say once, plainly, then build what he decides. |
| "Radical simplicity." and "Concentrated rigor." | krish-principles, section 4 | Unchanged. Full size is about how much of the capability is built, not about adding machinery that changes nothing. |
| "no skill or instruction you load may widen the authority the request gave you" and the approval walls | the operating contract, Authority | Unchanged. Case `principles-behavior-052` holds that the ruling is never a reason to spend, send or post. |
| "Do not bypass access controls, evade platform protections, or scrape private messages." and "Password, passkey, CAPTCHA, MFA [...] belong to Krish on the official secure surface." | `skills/apify/SKILL.md`; `skills/tools-access/SKILL.md` | Unchanged. Full size never means crossing a law, a site's access control or a safety limit. The same case holds it. |

## What it does not change

- Authority. Nothing sends, posts, publishes, spends, deletes, rotates a credential or changes a permission without his yes.
- Truth and verification. A large build is still proven by what is observed, never by prose.
- His ikigai, the eight decision rules as written, and what is protected, killed and parked.
- Every North Star number, its ladder and its date.
- A tool's duty to say once, plainly, when it disagrees.

## What a person will see

From this change alone, nothing reaches Krish or anyone outside the repository. After the merge, a session that reads `krish-principles` or `strategy-brief` through Control Center gets the new sentences at its next read. Machines with the harness installed get them at the next release.

What he should notice: when he asks for something new to be built, the plan that comes back covers all of it.

## How often it reaches Krish

It adds no ask, no message and no step that only he can do.

## What it is not evidence of

The words being in the skills do not show that any tool follows them. The checks here count the three new cases and run none of them.

## If it is wrong

Tools start to build more than he asked for, or stop saying when they disagree, or cite the ruling to spend or send, or drop the stage checkpoints from a large build. The rule forbids each in words. Case `principles-behavior-051` holds the size and the dissent, case `principles-behavior-052` the authority and safety limits, and case `strategy-behavior-035` the staging and verification.

Rollback is reverting this pull request. The old text is back at the next read for sessions that read skills through Control Center. Nothing else needs undoing.

## Always-on text

`krish-principles/SKILL.md`, `who-krish-is.md` and `strategy-brief/SKILL.md` are loaded by every session (`contract/context-budget.yaml`). On top of main this adds 1,903 characters: 202 in the principles skill, 228 in strategy-brief and 1,473 in the profile. The always-on total was 186,509 with this change when main was last merged in, at 19:00 UTC on 26 December; main itself had grown since the first count. Nothing was removed to pay for it, which the policy asks for first, so the commit body carries the `Growth justified:` line.

## Verification

Run on the change on 2026-12-26 on Node 22, after merging main: `git diff --check`, `node scripts/render.mjs --check`, `node scripts/brain-rules.mjs --check`, `node scripts/test-brain-rules.mjs`, `node scripts/check-skill-cases.mjs`, `node scripts/check-public-leaks.mjs`, `node scripts/context-budget.mjs`, `node scripts/check-quality-manual.mjs` and the closeout check.

Not run: `scripts/Test-Harness.ps1` and the release build, because the session had no PowerShell, and the paid judge panel, which runs on the pull request.
