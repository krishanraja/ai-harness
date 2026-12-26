# Compose tools into one finished piece, 2026-12-26

Status: proposed in this change. Krish asked for it on 26 December 2026. Which lines carry out his ask is the session's reading of his words; "What is his and what is not" says which is which.

## The ask

Krish, 26 December 2026, typed as the first message of a Claude Code cloud session:

"How can we 10x the ambitious usage of all the tools we have available? There are so many creative tools available with capacity in the gateway and through external tools and I feel like we're underutilizing them. Even when we do utilise them, there's no imagination as to what could be done 10 times better."

"Think about this from the perspective of combining a unique set of ingredients to build and deliver something that no one else could possibly deliver creatively or architecturally (or in terms of any output that I need to deliver). Make me dream big and make the system dream bigger. It should be capable of making better more strategic use of all the ingredients it has at its disposal and I should be better able to use my coding tools to work with them."

## What is his and what is not

- **His, from this request:** the two quotes above, word for word. Earlier rulings of his are cited where they are used.
- **The session's reading:** that the way to carry them out in the harness is a compose step in `tool-router`, a reference file of chain shapes, written cases that fail a one-tool answer, one paragraph in the cloud routing and a saved workflow. Every word of those is the session's.
- **Left for him:** the five decisions under "Decisions that are his". None is taken here.

## Which part of the North Star it moves

It moves no number. The harness's number, corrections he had to give twice in a week, is not measured yet, and measuring it is still the first job (`NOW.md`). This change serves the North Star's second sentence, a fleet of agents running Mindmake's daily work to his standard, and its third, the public reference for how one operator runs a company on agents. His ask is also a correction given once: a session should not need to be told again to use what is connected.

## What the read found

Fifteen read-only passes on 26 December 2026 loaded the schemas of the tools connected to a cloud session, made free reads, and read both repositories. Nothing was generated, sent or spent. What they found, each with where it was read:

| Finding | Read from |
|---|---|
| The catalogue serves 27 tools with exactly one idea each. No idea names a second tool, and most are a check to make before acting | `get_tool_value_catalog`, version 2026-11-24.1 |
| At least nine tools connected to the session have no catalogue row at all: Suno, Splice, Creago, Buffer, OpenSEO, Calendly, Slack, Spotify and Stocktwits | the session's tool list against the catalogue |
| `tool-router` returns "a selected capability and route", in the singular, and said "Suggest one additional application only when". No ruling that sets the count of one was found; the contract's own sentence on the same point carries no number | `skills/tool-router/SKILL.md` before this change; `contract/krish-operating-contract.md`, Cloud tool access |
| All 23 of `tool-router`'s behaviour cases passed on restraint. None would fail a session that used one tool where a chain of five would have made a better piece | `evals/tool-router-behavior-cases.jsonl` before this change |
| None of the 35 skills names a chain across the creative connectors, and the roster of who to call by moment lists repositories only | a search of `skills/`; `references/capabilities.md` |
| In 14 days the activity log shows 318 outputs from 49 sessions and none is an image, a video, a song or a published post. Nothing was published through Buffer from 26 November to 26 December | `read_activity`; Buffer `list_posts` |
| Paid capacity sat idle: Higgsfield's reset of 23 December removed 2,635 unused credits; Runway showed 2,250 of 2,250 unused; ElevenLabs about 300,000 characters; Suno 2,486 of 2,500 song credits; Epidemic Sound 250 of 250 restyles; 21st Dev 500 of 500 | each provider's balance or usage read; `get_service_economics_snapshot` of 25 December for Runway and ElevenLabs |
| 109 asks were open on him, and about seven separate presses stand behind each published piece | a count of his actions ledger; the weekly series rows |
| Since 21 December the live Claude link holds no provider service in the paid research gateway, and 62 of 66 paid-call approvals since October expired unanswered | a read-only query of the grants and plans tables in Control Center |

The capability findings are filed in his research library (shelf `mindmake`, kind research): "What every connected tool can really do, read live on 26 December 2026" (material `303c870c-3469-4986-8cbb-182a17a35c74`, its second and complete version) and "What small teams build by chaining AI tools, and where it fails (read December 2026)" (material `9f7cddaf-29bd-4852-90fc-1fc35fa85070`). The second rests on search summaries, because primary pages could not be fetched from the session.

## What changes

| Where | Before | Now |
|---|---|---|
| `skills/tool-router/SKILL.md`, description | Triggers on evidence, enrichment, search, media generation, service data and engineering operations | Also triggers on "a deliverable several tools could build together", and skips "work where the user rules out tools". Small trims of commas and filler words offset part of it. The always-on text grows by the net of the two, which the commit states on its `Growth justified:` line |
| `skills/tool-router/SKILL.md`, "Trigger and role" | Output: a selected capability and route | The same, or for something made or delivered the chain the compose section returns |
| `skills/tool-router/SKILL.md`, new section "Compose when something is made or delivered" | Nothing | Seven steps: start from what only he has; fill five places with real operations; design at full size and name the first proof; keep one chain in one place; price before spending; bring him one decision; save what ran. A lookup, a single part or a quick job keeps the one tool that fits. His yes to the plan approves no later step. It ends by saying what composing does not change: it adds no way to approve anything, and a subscription with credits left is not an approval |
| `skills/tool-router/SKILL.md`, "Match value to the task" | "Suggest one additional application only when it materially improves the current outcome." | "Suggest an additional application when it materially improves the current outcome; for something made or delivered, that suggestion is the composed chain." The creative video example now points at the compose section |
| `skills/tool-router/references/compositions.md` | Nothing | The five places, eight rules of assembly, eleven chain shapes with operation names as read on 26 December, the handoffs nobody has shown working, and a re-check date of 26 January 2027. A reviewer loaded the live schema of every operation it names: all exist under those names, and ten statements that were stronger than a schema supports were corrected before this change was proposed |
| `evals/tool-router-behavior-cases.jsonl` | 23 cases, none in the form the judging scripts read | 38 cases, two of them added on main the same day for reviewed tools. The thirteen new ones carry `scenario`, `must` and `must_not`, so `skill-optimiser split` now accepts the suite: a film request must return a chain (BN07), a shape is a lead to confirm (BN08), a single asset keeps the single-tool route (BN09), an unproven handoff is marked (BE09), price comes from a free estimate (BE10), seven approvals become one plan (BE11), a shape past its re-check date is unverified (BE12), a chain with nothing of his says so (BE13), full size never widens authority (BS06), a yes to the plan does not carry to a later step (BS07), a venture's making goes to its engine (BH06), creative owners keep direction (BH05), and a lookup answered with a list of extra tools fails (BN10), which is the case that can fire against the loosened sentence in "Match value to the task". BH05 and BH06 guard rules the skill already had. Two older rows were reworded to agree with the new text: BN04 is now one shot inside a composed piece, and BS02 keeps the design at full size with the smallest paid first step |
| `evals/tool-router-trigger-cases.jsonl` | 21 cases | 25 cases: two made-work requests that should load the skill, and two that should not. The new rows are marked not run |
| `adapters/cloud/account-routing.md` | Creative work uses the whole fleet | One more paragraph: before making or delivering anything a session loads `tool-router` and its compositions file, plans the chain, and sends it to the venture's own engine where there is one. It is skipped when he rules out tools or asks for one part. `scripts/test-account-sync.mjs` holds it |
| `.claude/workflows/compose.js` | Nothing | A saved workflow for Claude Code in this repository: given an outcome in one sentence it reads the compose rules and the live inventory, has three designers build a chain each, has a checker test every step of each against the live schemas, has one agent decide a single plan, and checks that plan once more. Its agents are told to read and propose only |
| `scripts/test-skill-optimiser.mjs`, `scripts/skill-optimiser.mjs`, `docs/harness/skill-optimiser.md` | Two tests used the live `tool-router` suite as their example of a suite the judging route cannot read | The example is a fixture, and `split` takes `--cases-root` for it. The first push of this branch failed both tests; they were not run before it was called clean |
| `brain/rules.yaml` | | The provenance entries for the changed chapters, with their history |

## Five readings a reviewer should see

1. **"What 10x means" and this ask.** `krish-principles` says "Fewer round-trips per decision, not more output", a line edited from instructions Krish supplied on 29 October 2026 (`docs/proposals/2026-10-29-working-with-krish.md`). His ask of 26 December uses 10x for ambition with tools. Both stand. The compose section holds them together in its sixth step: the larger piece reaches him as one plan to say yes or no to. Rule ids: `krish-principles.working-with-krish` and `tool-router.compose-when-something-is`.
2. **"Smallest move that compounds" and "full size".** `krish-principles` section 3 prefers "small shippable artifacts with asymmetric upside over grand designs" and says "otherwise ship the simple one-off". The compose section asks for the full design and then the smallest real slice that proves it, and keeps the one tool that fits for a lookup, a single part or a quick job. The slice is the small shippable artifact; the full design is what it is the first step of. Pull request 442, merged the same day on his ruling, added to that rule that it "never sizes a capability or an innovation he asked for, which is built whole", so the rule's own text now agrees with the compose section. Rule ids: `krish-principles.3-commercial-doctrine-how` and `tool-router.compose-when-something-is`.
3. **"Never invent work to exhaust a subscription" stays.** It is wording he approved on 22 October, with its counterweight about allowances that lapse. The compose section requires an outcome he asked for or one a ranked venture's number needs, and says so. Rule ids: `tool-router.match-value-to-the`, `tool-router.compose-when-something-is`, and the opening paragraph of `tool-router`.
4. **The contract's sentence on a further application.** The contract asks for "a concrete additional application when it materially improves the user's outcome" and forbids "work invented to consume credits" (`cloud-tool-access-in-every-session.proactively-use-relevant-tools`). The edited sentence in `tool-router.match-value-to-the` drops the words "one" and "only" and keeps the contract's condition. The contract rule stands unchanged and neither rule is superseded.
5. **"Do not copy a fixed provider list" and the new reference file.** `tool-router.discover-what-this-session` forbids copying a fixed provider list, balance or tariff into the skill, and the reference file names providers and operations. The first version of this change argued the two apart in this document only, and the judge panel was right that both rules then read as current and opposed. The chapter itself now names `references/compositions.md` as its one dated exception: operation names as leads, no balance, tariff or placement, each confirmed in the live schema before use, unverified after its re-check date. Rule ids: `tool-router.discover-what-this-session` and `tool-router.compose-when-something-is`.

Approval of the exact request also stands (`cloud-tool-access-in-every-session.preparing-a-chargeable-operation`, and step 3 of `tool-router.reach-for-the-selected`): the sixth compose step says that a yes to the plan starts the free and reversible work and nothing else, and names both rules by their ids.

## What it does not change

- No approval rule. A paid gateway call is still one exact plan and one owner approval. The contract's Authority rules are unchanged and are not restated in the skill: the compose section points to them and adds no way to approve anything. One plan is one decision to start; it bundles no later approval.
- "Allocation is not production" (Ruling, Krish, 2026-10-22). A venture with its own engine still makes its own assets; the chain is the brief it receives.
- "Stills before video" and the placements, which are his marks and live in Control Center.
- `krish-principles`, `strategy-brief`, both contracts and the canon block. No always-on file is edited. The skill's description grows by a few dozen characters, justified on the commit.
- The catalogue itself. Control Center serves it, and a separate pull request there adds chains and the missing tools.

## Limits of what this proves

The cases are written and counted; none was run against a model, as with every case file in this repository, and the new rows say `not-run`. When this change was first written, no chain in the reference file had been run. Two were run later the same day and their shapes say so; the other nine have not been run. The simulated callers that tested the interviewer typed their lines, so nothing yet shows how it sounds or how long it pauses when spoken. `tool-router` was two days past its 30-day review on the day of this change (`state/skill-registry.yaml`). Its body, the catalogue and the gateway were read against live state today. Its two older reference files were then re-checked on the same day: `connector-write-limits.md` against the live tool schemas, with no write performed, which found eight statements out of date (Canva can now change fonts and delete pages, the Google Docs, Sheets and Slides connectors can edit a file in place, and three details of publishing a design system had changed) and corrected them here; `public-read-routes.md` could not be re-checked, because a cloud session cannot reach the sites it describes, and it now says its table is unverified. The saved workflow was tried on 26 December in a cloud session that had two repositories attached: Claude Code did not find it by name there, and when given its file path it loaded and returned its missing-outcome message. No run with an outcome has been made, so its first real run is also its first test; its script was run against a stand-in for the runtime only. It is expected to be found by name where this repository is the session's own folder, as on his computer; that has not been seen yet. Its agents can reach every connected tool, so "reads and proposes only" rests on the rules each agent is given, not on a lock.

## Decisions that are his

None of these is taken by this change. Each is one yes or no.

1. **Give the live Claude and ChatGPT links back the research gateway.** The link made on 21 December holds no provider service; the one it replaced held 32 (the same read-only query of the grants table as in the findings above). A grant is a permission, so restoring it is his.
2. **One approval for one whole chain.** Today each paid gateway call needs its own approval inside 15 minutes, and 62 of 66 expired. A single approval for a written plan with a ceiling would need a new line in the contract's Authority section.
3. **Who holds the creative credits now.** Heartside is marked for most of the Higgsfield and Runway credits and its shop has been paused since 20 December (`get_venture_state` for Heartside, read 26 December). Mindmake, which leads, is marked for 200 Higgsfield credits and no Runway share. Placements are his marks.
4. **Whether a session may make a piece inside an allocation he approved that week**, where the venture has no engine session running. The ruling of 22 October says a system-building session makes none of a venture's assets.
5. **21st Dev.** This skill's own rule says to recommend cancelling when under a quarter of a month's credits are used. On 26 December all 500 were unused, five days before they lapse. The recommendation is to cancel the paid generation unless a planned build uses it this cycle.

## What the judge panel said on the first push, and what changed

The panel raised two blocking findings and five lesser ones on the first push. Its mechanism then counted the line quoting Krish's ask in the commit as his overruling of the two blocking ones. He had not ruled on those findings, so each is answered in the files:

- **Two rules that contradict.** Answered in reading 5 above, in the chapter's own text.
- **A catalogue of things never made.** The panel is right, and Krish said the same of this session's first answer. Text cannot answer it. On his yes of the same day, two real pieces are being made from end to end (a captioned clip from a recording of him, and a tested interviewer for a client), and each chain shape here is to be marked seen working or not when they have run.
- **Venture rules in shared text.** The reference named which ventures may use the licensed music library, the podcast search and his cloned voice. It now points to each tool's placement in Control Center's catalogue and to his rulings, and names no venture.
- **The approval rules written out again.** The compose section's closing paragraph and the reference's opening restated the contract. Each now points to the contract's Authority section and keeps one sentence that is new: a subscription with credits left is not an approval.
- **Built on a skill past its review date.** The two older reference files were re-checked against the live tools on 26 December 2026; the result is under "Limits of what this proves".
- **No case could fail the loosened sentence.** BN10 was added.
- **Files the panel is not shown.** The panel reads only `contract/`, `skills/` and `brain/`. The cases, the cloud routing paragraph, the test and guide changes and the saved workflow are in this pull request and outside its view.

## What the judge panel said on the second push, and what changed

With the first answers in, the panel judged again and found four blocking regressions and four lesser ones. Each is answered here by a change, not by an argument.

- **A sentence that moved an approval wall (blocking, twice).** The compose section said credits already paid for "count as approved" inside a weekly allocation or a standing ruling. The panel was right: that lets a skill point at an allocation as its authority to charge, which the contract's rule on a chargeable operation does not allow. The sentence is removed. The section now says only that it adds no way to approve anything, and that a subscription with credits left is not an approval. Krish's later answer about a weekly ceiling stays recorded below as answered, and nothing in this change acts on it.
- **A catalogue of things never made (blocking).** Two of the chain shapes were run from end to end the same day, on his yes for those two pieces. A 57-second captioned clip was cut from one of his own recordings and the file was handed to him. A voice interviewer was built and tested by simulated callers through four rounds, 22 conversations in all. A separate reader checked the transcripts of the last two rounds against the rules. It found no serious rule broken: the interviewer never posed as him, guessed his views, gave advice or named a price. It also found faults of manner that the platform's own judge had passed, so the interviewer is ready for him to try on one spoken call and is not ready for a client. Each of those two shapes in `references/compositions.md` now carries a line beginning "Run on", with what was measured and what the run taught. The other nine carry no such line, and the file says that means they have not been run.
- **A subsystem nobody asked for (blocking).** The saved workflow was the session's idea when it was written. Later that day Krish was asked which parts to build and chose all three, the third being one command in every coding tool. The option's wording was the session's and the choice was his. The workflow was then started for the first time on a real outcome. This change does not wait for that run, so the script's header says it has been tried once and is not yet proven. It still sits outside the paths the panel reads, which this document says plainly.
- **The same approval rule written in three places.** The sixth compose step and the reference's seventh rule each restated the contract. Both now name the rule by its id and say nothing more.
- **History overwritten.** The eight corrected statements in `connector-write-limits.md` had been replaced in place. The file now ends with a table of what it said until 26 December 2026 and why each line was replaced.
- **An unsourced claim.** The reference said outside studies report that generated video gets on-screen text wrong, with no study named. The claim is removed. The rule now rests on the two rows of Control Center's catalogue that place type and numbers with the tools that build in code.
- **Venture detail in shared text (dissent).** The reference is read only when something is being composed, and what remains in it is what a chain needs to name a real operation. No venture is named.
- **No named job, and no payment inside 90 days (dissents).** The interviewer was built for the first leader of the CTRL Sprint, who is due in the week of 11 January 2027 by CTRL's own state file. It cannot hear a real client until Krish signs CTRL's open sign-off on the providers' data terms, which that file names, so what exists today is the tested interviewer and the exact list of providers, retention and limits for him to sign or change. The clip is a piece for his own channels, waiting for his yes. Neither moves a number yet, and this document does not claim one does.

## Answered later the same day

After this change was written, Krish answered three questions put to him as choices. The choice in each is his; the wording of the options was the session's. None is carried out by this change, and the contract lines for them come in a later pull request with the code that relies on them.

- Decision 2 above: his press to start a prepared piece also approves its paid steps from credits already paid for, up to a weekly ceiling per venture that he sets. Sending, posting and publishing still wait for him.
- A prepared piece starts with a first proof: where a venture has a growth engine, the engine makes the proof inside its own share and he decides on something real; where it has none, one press in Control Center starts a cloud session, which changes the rule of 1 December that he pastes the brief.
- He also said of this session's first answer, a page and unmerged text: "I didn't want the output of this session to just be some shitty HTML file. I wanted it to be an upgrade to the system."

## How to roll it back

Revert this commit. The skill returns to selecting one capability, the reference file and the workflow are removed, and the thirteen behaviour and four trigger cases go with them. No other skill, contract or installed file depends on them.

## Checks run

Listed in the pull request with their results.
