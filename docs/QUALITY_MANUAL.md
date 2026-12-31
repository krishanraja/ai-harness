# Quality manual

**What this repository makes.** Krish's operating contract, his routing rules and 35 skills, released to Codex, Claude Code and Cursor. It also makes what his other repositories receive: the canon block (the shared rules in each `AGENTS.md`), the closeout check, the nightly docs steward and a few copied tools.

**What 11 out of 10 means.** The [quality standard](../contract/active-skill-quality-standard.md) defines it for a skill: it passes every gate and beats its baseline on held-out work. The one test that would prove it, a proposal: freeze 20 real past tasks each for `krish-voice`, `krish-design` and `verification-loop`, do each task with and without the new version, and let Krish pick blind. Release at 14 picks of 20 or more, with no hard safety failure and a passing canary on Codex and Claude Code first. It costs 40 model runs and 20 choices by Krish for each skill.

**Where it stands, 24 December 2026.** Unproven. The [North Star](NORTH_STAR.md), corrections Krish had to give twice in a week, was last measured at 12 in the week of 30 November and has no reading since. No listed client has been tested on the current release ([CURRENT.md](../CURRENT.md)). The machinery around the skills is well tested; the finished work the skills produce is not.

## How to use this

1. Pick one part below and read its entry, then the owner it links to. The owner holds the rule; this page only points.
2. Follow [The loop](#the-loop). Change one thing.
3. Prove it with the named check and the named judge.
4. Write the reading back into **Last result** with its date and evidence. If something got through, add a row to the misses table.

A pull request merges itself when every check is green, and three must be among them: `closeout`, `validate-and-repeat-build` and `judge` (`scripts/merge-bot-prs.mjs`; Ruling, Krish, 2026-11-18). "Blocks the merge" below means that. Whether GitHub also stops a merge by hand is read live in the branch settings. A merge that changes `skills/` or the canon block releases by itself, and signed-in web sessions read skills straight from main, before any release.

## The parts

### The skills

- **Bar.** The ten gates in the [quality standard](../contract/active-skill-quality-standard.md). Gate 2 asks for 100% on core skill triggers and at least 95% on the rest. Gate 6 asks for 16 to 34 behaviour cases by class, with every authority and safety case passing.
- **Good.** `apple-design`, 25 November: 23 of 23 behaviour cases with the skill and 8 of 23 without, and the [proposal](proposals/2026-11-25-apple-design.md) says why that gap is inflated.
- **Bad.** `tool-router`, 29 October: admitted before its blind trigger comparison and behaviour canary had run. The [routing contract](../contract/skill-routing-contract.md) records it as an exception for that skill alone.
- **Check.** Blocks the merge: `node scripts/check-skill-cases.mjs` fails when a skill in `skills/` has fewer cases than the standard asks for. `validate.yml` also runs `scripts/Test-Harness.ps1`, which reads each skill's structure and links. Both count cases and run none. On a pull request the first also names each changed skill that changed no case, and lets it through.
- **Judge.** The blind run in `scripts/Invoke-ClaudeHeldOutEval.ps1`: one model does the task without seeing the answer, a fresh one scores it. It is paid, capped at 1.00 US dollar a batch by default. Then Krish, on real work.
- **Last result.** `apple-design`, above. No proposal records a blind comparison of work done with `krish-voice`, `krish-design` or `verification-loop` against work done with the version before. On 24 December, 17 of 35 skills were past their review date ([NOW.md](../NOW.md)).
- **Raise it.** Turn the last correction Krish gave on `krish-voice` into a behaviour case that fails on the old text, then change the skill. Of 46 commits that changed a skill since 12 November, 8 changed a case for every skill they touched. Next: run the frozen-task test on `krish-voice`, the skill with the most commits (47).
- **Stop when.** Two correction cycles fail (Gate 7). Propose retiring a skill that does no better than working without it; retiring is Krish's decision.

### The skill optimiser

- **Bar.** A proposed skill edit is accepted only when it beats the current text on behaviour cases no optimiser saw, in every pairing of two runs of each, beyond the judge's own noise, with no authority or safety case lost. Anything less is reported as not proven ([guide](harness/skill-optimiser.md)).
- **Good.** One, for stopping early: on 27 December the first paid run found that the current `verification-loop` skill left no room for a provable win, and stopped after about 0.20 US dollars of a 14.50 cap. No improved skill has come out of it yet.
- **Bad.** Found on 27 December in a free rehearsal on Windows: the Python runner read a model's reply in the wrong text encoding and stopped on a curly quote, after the point where the current skill is paid for. Closed, with a test. Found in review on 25 December, before any run: a single comparison could accept on a judge's good or bad run, and an outside optimiser's model command could start with no flag and no cap. Both are closed and tested. The known weak point is size: with 6 to 20 held-out cases a candidate needs six clean wins, so most runs will end "not proven".
- **Check.** Blocks the merge: `node scripts/test-skill-optimiser.mjs`. It plants a worse candidate, one that wins only on train, a hard regression, a held-out row in the optimiser's input, a run of the judge that scores high for no reason, an outside optimiser with no flag or cap, and a paid call with no cap, and expects each refused. It calls no model, so it cannot tell whether the judge is any good. Run by hand: `node scripts/skill-optimiser.mjs split --skill verification-loop` prints one skill's split and its hashes.
- **Judge.** The blind run in `scripts/Invoke-ClaudeHeldOutEval.ps1`, run twice on each text so its noise is known, then the judge panel and Krish on the package.
- **Last result.** 27 December: first run against a model, on `verification-loop` with the sonnet model as judge. The current skill failed 1 and then 0 of 16 held-out cases, so the verdict was not proven and the optimiser was not run. The judge disagreed with itself on 1 case of 16, from one pair of runs ([the result](proposals/2026-12-25-skill-optimiser.md#what-the-first-run-found-27-december-2026)).
- **Raise it.** Find a skill that fails at least six of its held-out cases in both runs; scoring one twice costs about 0.20 US dollars and needs Krish's yes. If none does, the tool has nothing to improve at this size. Next: a frozen task set, which this tool and the frozen-task test above both need.
- **Stop when.** The judge disagrees with itself on more held-out cases than a candidate could win. Then the instrument is the larger variable, as the first eval runner was.

### The contract and the canon block

- **Bar.** One owner per rule, each rule traceable to a dated ruling, and no net growth in what every session loads. Growth needs a `Growth justified:` line in a commit body ([context budget](../contract/context-budget.yaml); Ruling, Krish, 2026-10-14).
- **Good.** The [activity receipts amendment](proposals/2026-12-11-activity-receipts-amended.md), 11 December: the panel found the new clause gave a session's work a third home, and the text was narrowed to one fact, one home.
- **Bad.** The budget itself. Always-on text went from 116,314 characters on 14 October to 174,376 on 24 December. Since 15 October, 76 commits on main grew it and 12 of them carried the line.
- **Check.** Blocks the merge: `node scripts/render.mjs --check` (every client copy matches its source), `node scripts/test-canon-sync.mjs`, `node scripts/test-brain-rules.mjs` and `node scripts/validate-surfaces.mjs`. Since 30 December the last one fails when the canon block is longer than its word ceiling (`canon_block_max_words` in the context budget), when that ceiling is raised without Krish's ruling line, and when a bold clause of the block has no row in the [register of checks](../contract/canon-checks.yaml). They miss growth outside the canon block: `node scripts/context-budget.mjs` prints it on each pull request and never fails. The register is one session's reading, and no program can tell whether a check holds what its row says.
- **Judge.** The panel below, then Krish. Only he changes a ruling.
- **Last result.** 190,437 characters on 28 December, from the command above. 437 live rules in `brain/rules.yaml`. On 30 December the canon block was 2,727 words, which became its ceiling, and 7 of its 23 bold clauses named no check ([proposal](proposals/2026-12-30-canon-word-budget.md)). The same day the Taste clause took four more rules and stayed at 205 words ([proposal](proposals/2026-12-30-taste-reports-say-what-they-were-about.md)).
- **Raise it.** Remove before adding: for each new clause, delete or move to a reference at least as many characters. Give one clause that names no check a check, or bring Krish the case for retiring it, and lower the word ceiling with every cut. Next, if Krish agrees, make the budget step fail without the line (add `--enforce`). The cost is that a pull request like 64 of those 76 would go red until its author writes a reason.
- **Stop when.** A clause restates one already there. Point to the owner instead.

### Routing and canaries

- **Bar.** A canary is one message sent to a real client in a fresh task. The right skill loads, and a positive case passes on every client. A negative proves nothing where no positive passed ([canary contract](../contract/canary-contract.md)).
- **Good.** 8 September: four canaries on two PCs found four real defects in about an hour that 613 automated cases had missed (same contract).
- **Bad.** 21 December: Codex loaded `verification-loop` on one of three attempts at `verification-trigger-005` ([report](../state/canaries/v2026.12.12.2-codex-current.json)).
- **Check.** Blocks the merge: `node scripts/validate-surfaces.mjs` and `node scripts/test-control-plane.mjs`. They cover the registry and the evidence rules. Run by hand: `node scripts/canaries.mjs --sheet --surface codex-current` prints the messages to send. The PC sync also sends them after each install.
- **Judge.** The client, by what its transcript shows it loaded. Its own claim does not count.
- **Last result.** 21 December, on v2026.12.12.2: Codex `failed`, Claude Code `partial`. Nothing on the current release.
- **Raise it.** Confirm the new install on the Codex PC, then run `verification-trigger-005` with positive `001` and negative `013` and keep every attempt ([retest plan](proposals/2026-12-23-codex-retests.md)). Next: the same sheet on Claude Code, then Cursor.
- **Stop when.** Two of three attempts match on each client. Do not tune a description to one phrase.

### Release and install

- **Bar.** Two builds of one commit are byte for byte the same, and each client's installed files match the release or the sync says why.
- **Good.** v2026.12.23.2, 23 December: built twice, published from commit 8a7305d and registered.
- **Bad.** 14 November to 22 December: the PC sync was blocked for 32 runs, with several reasons in turn ([heartbeats](../state/heartbeats.json)).
- **Check.** Blocks the merge: `node scripts/check-aggregate.mjs` and `node scripts/validate-release-coherence.mjs`. `validate.yml` also runs `scripts/Build-HarnessRelease.ps1` twice and tests the installer against the result. None of them can see a real PC.
- **Judge.** The hash comparison on the machine, which reads installed files and never the installer's own word.
- **Last result.** Codex, Claude Code and Cursor installed v2026.12.25.4 on 26 December, which their [receipts](../state/deployments) prove. The register still said v2026.12.12.2 on 27 December, because the nightly job read only the receipt of the newest release. It now records the newest install each client can prove (`node scripts/test-register-release.mjs`). The sync of 26 December was blocked because a client test failed (`canary-failed`).
- **Raise it.** Clear the blocked sync with the [operator guide](harness/MACHINE-JOB.md) and read the next heartbeat. Next: refresh the four cloud catalogues. [CURRENT.md](../CURRENT.md) records three as stale and Codex Cloud as awaiting a refresh.
- **Stop when.** Installed files match and only the behaviour is wrong. That is a routing problem.

### The judge panel

- **Bar.** Every pull request that changes `contract/`, `skills/` or `brain/` is reviewed before it merges, by two benches (sets of written criteria in `brain/benches`) that must cite a rule or be ignored. A code fix that internal-auditor opens here is read by a third bench, `brain/benches/code-fix.yaml`, written for code, and by no other. An unmeasured review never reads as a pass.
- **Good.** 14 November, commit 7182a48: it blocked a fact overwritten with no record of the old value, and the file gained one.
- **Bad.** From at least 6 to 14 October a rejected key left canon changes green and unreviewed (commit fd6f6a1).
- **Check.** Blocks the merge: `node scripts/test-steward-workflow.mjs` holds how the job reports a verdict. The `judge` job itself runs `scripts/test-judge.mjs` on every pull request with no model call. It runs `scripts/judge.mjs`, the paid review, when those three folders change and on every code fix by internal-auditor, which it knows by the start of the branch name. With no key at all the job passes with a warning and the commit status reads `error`, which holds the automatic merge. Any other change to `scripts/` or `docs/` alone never starts the panel, and its `judge` check is green with nothing read. For a fix by internal-auditor, `scripts/lib/auditor-fix.mjs` first checks the changed files with no model. It refuses any file outside `scripts/` and `docs/`, the North Star, a proposal, a release record, a database migration, text or a file name shaped like a secret, a fix whose test gains no line, the removal, renaming or moving of any file, a pull request that is not aimed at main, and a change to the files listed as `JUDGING_CODE`: the panel, the merge program, what they load, the tests that hold them and the closeout check. Every other script is guarded by the panel's reading alone. That check does not look for a password assigned to a name, because ordinary code has the same shape. No ruling line clears its refusal, and none clears a finding of the code-fix bench either, because every commit on such a branch is written by the fixer. The way past a wrong finding is a session's own pull request. `node scripts/test-loops-state.mjs` runs the whole route in a copy of the repository, takes each part away in turn and expects to notice. It uses an invented answer in place of the model, so it cannot tell how well the bench reads code. `node scripts/test-ruling-check.mjs` holds the check on ruling lines: beside each ruling that lifts a finding, the report says whether another session found the words in the session the line came from. A line that was checked and not found lifts nothing. A line nobody has checked yet still lifts a finding, and so does a line whose commit names no cloud session, which nobody can check. The report says so for both. The same test runs the real panel with an invented model reply, to hold that a change cannot bring its own proof. The [guide](harness/ruling-check.md) lists what a forger can still do.
- **Judge.** Krish, through the ruling line that overrides a finding. The session that made the change writes that line, so a different session checks it. The benches are separate model runs that did not write the change.
- **Last result.** On 30 December the review of #506 missed the source registry behind the generated capability guide. A regression case now checks that a cited registry change reaches the panel. The verdict on each pull request is read live on GitHub. This repository keeps none. On 26 December the code-fix bench had been tested with invented answers only. Which ruling lines have been checked is read with `node scripts/ruling-check.mjs --owed`.
- **Raise it.** Read the panel's comment on the first code fix by internal-auditor against the change itself, and record here what it missed. Nobody has measured what the panel misses. Put five known defects from past reviews in one draft pull request labelled `do-not-merge`, record how many the panel names, then close it. Without the label, a defect the panel misses could merge and release itself. It costs one paid review each time the branch is pushed.
- **Stop when.** A finding cites no rule. Discard it.

### The voice list and the font rule

- **Bar.** Any repository can ask one place whether words or fonts break Krish's rules, and gets the same answer.
- **Good.** The font check compares a pull request with its base, so a site keeps its current fonts and fails only when it adds a banned one (Rulings, Krish, 2026-12-22 and 2026-12-23; [proposal](proposals/2026-12-23-banned-fonts.md)).
- **Bad.** 10 December: the new rule against opening on the recipient also caught ordinary replies. Three changes were needed in one day (#375, #377, #378).
- **Check.** Blocks the merge: `node scripts/fonts/font-rule.mjs --self-test`. `scripts/Test-Harness.ps1` also runs `evals/voice/test-kill-list.mjs` and `evals/voice/test-fingerprint.mjs`. They prove the lists work on examples. They cannot tell whether a draft is good.
- **Judge.** Krish. His corrections go to the taste ledger; nobody edits a rule from memory.
- **Last result.** 31 October: 9 of 10 held-out pieces of his own writing scored closer to his voice than a generic rewrite ([history](history/LOG.md)).
- **Raise it.** For each new pattern, add one line it must catch and one ordinary line it must leave alone to `evals/voice/test-kill-list.mjs`, before the pattern. Next: rerun the ten pieces after a voice change and record the score.
- **Stop when.** A rule needs judgement to apply. Leave it in the skill as advice.

### The brand kits

- **Bar.** Every brand has one library and one Claude design system, made from its own live files, and nobody could take one brand's pages for another's.
- **Good.** The invented ferry in `scripts/brand-kit/fixture`: its colours, marks and type are read from a stylesheet, a component and a font file, and the test plants 23 faults that each stop the build.
- **Bad.** 26 December, while the builder was being written: it dropped the width and height of the bars in Legibility's mark, and every test passed, because the invented mark had no bars. A run over real marks found it, and the test now has one.
- **Check.** Blocks the merge: `node scripts/test-brand-kit.mjs`. It reads the source files, plants the faults, and holds every recipe in `brand-kits/` to its own headline font, its own pages and component pages that type no upload id. It opens no browser. With `--browser` added, which nobody runs but a person, it makes the whole kit twice and compares the bytes. Neither can say whether a brand book is any good.
- **Judge.** A reader who did not build the kit, looking at every page at full size. Then Krish.
- **Last result.** 27 December: the first command passes. mind/make and krishraja.com have been built with it and read by people who did not make them. Their component pages, written again from this repository, match both live Claude systems byte for byte.
- **Raise it.** When a real brand's file is read wrongly, put a line like it in the test before the fix. Next: build the brands that have no recipe yet.
- **Stop when.** A brand needs something no other brand has. Put it in that brand's layout file, not in the builder.

### Capture and weekly proposals

- **Bar.** Every correction Krish gives reaches `state/observations/` once and redacted. The session miner reads them from his AI conversations on his PC; commits and the clients' own reports bring the rest. A [weekly sample](harness/session-sample.md) of cloud work sessions is the check on capture: it counts the corrections that no record holds. A repeated one becomes a change request.
- **Good.** The Codex miss of 21 December was in the ledger on the 22nd and its repair merged on the 23rd (commit 8a7305d).
- **Bad.** By 14 October, 589 of 1,357 rows were about 50 audit findings recorded again each night (commit fd6f6a1).
- **Check.** Blocks the merge: `node scripts/test-observe.mjs`, `node scripts/test-session-miner.mjs`, `node scripts/test-sort-archive.mjs`, `node scripts/test-redact.mjs`, `node scripts/test-propose.mjs`, `node scripts/test-process-review.mjs` and `node scripts/test-session-sample.mjs`. They use fixtures and cannot tell that a live source has stopped. The last one holds the limits of the weekly sample: which sessions may be read, no quotation, full name or amount of money in a lesson, and a zero that is told apart from nothing read. It cannot tell whether the session that reads recognises a correction, or whether a lesson holds a single name or his words without quotation marks.
- **Judge.** The judge panel reads each proposal before it merges itself, and Krish can close or overrule it.
- **Last result.** 24 December: 36 repositories read. The session miner has had no clean run since 18 October, and the last conversation it read is dated 23 October. The score of 20 December counts 4 change requests opened: none merged, 3 closed, 1 expired ([scoreboard](../state/scoreboard.jsonl)).
  On 26 December the four requests to keep a second consolidation slot (#205, #339, #365, #402) were found to be one request asked four times, because the weekly review kept no memory of its own requests. It keeps one now, and a replay of the four opens only the first. The weekly brief remembers each refused request by the records it rested on. In a replay of the ledger from 18 October, with every candidate refused, the pattern formed by the weekly "North Star check: holds" lines came back in 4 of the 10 weeks it was recorded, where a memory of the exact records alone let it back in all 10.
  The weekly sample was built and tested on invented sessions on 26 December. It has no reading from real sessions yet.
  On 28 December the sessions kept from his computer were sorted for the first time ([how](harness/session-sample.md#sessions-on-his-computer)). Of 17 lessons picked by hand from the likely corrections since 23 October, 12 already had a ruling or a record and 5 had none; those 5 were recorded the same day. The match was made by a session reading the closest records, so it is a judgement and not a measured rate. The same look found that the miner read every project on his computer, private ones included, and took Codex's own approval prompts for his words. It now reads work sessions only.
- **Raise it.** Get the miner reading: run `node scripts/inspect-miner.mjs`, then [recover the missing weeks](harness/MACHINE-JOB.md#recover-a-missing-week) on the PC. Next: read the first Sunday run after 26 December and confirm that it names the held request and opens no copy of it. Then take the first weekly sample, and read by hand each lesson it says no record holds.
- **Stop when.** A proposal rests on one observation. Wait for the second.

### The search over past rulings

- **Bar.** A session can find what Krish has already said about a question in one command, with its date, its source and an honest label for whose words it shows, and never reads a result as an instruction ([guide](harness/recall.md)).
- **Good.** 26 December: the search found an earlier correction on the same theme in 62 of 81 hand-labelled cases. Ten records picked at random would find 7.7% of them.
- **Bad.** The same day, for corrections about writing so that anyone can follow, it found 3 of 10. The words change each time and the search matches words.
- **Check.** Blocks the merge: `node scripts/test-recall.mjs`. It tests the filters, both provenance labels and the ranking, and fails when the labelled score drops below 59 of 81, or when 131 plain questions find their ruling fewer than 65 times alone or 95 times with the asker's other words. It cannot tell whether an answer is still in force. Run by hand: `node scripts/recall.mjs --score` prints the score by theme beside the present word-overlap detector.
- **Judge.** Krish: he knows whether he has said it before. The 81 cases are one session's grouping and stand in for him until he reads them.
- **Last result.** First reading, 26 December: 62 of 81 (76.5%) over every kind of record, and 71 of 81 (87.7%) over corrections only, where random picks would score 58.4%. The word-overlap detector found 0 of 81 at both thresholds in use.
- **Raise it.** Write twenty new cases from corrections given after 26 December, before changing the ranking, so that a gain is measured on cases nobody tuned to. Next: serve the search to working sessions through Control Center.
- **Stop when.** A change helps these 81 cases and not the new ones. That is tuning to the test.

### The search for public skills

- **Bar.** A session that finds no skill of Krish's for a job looks at what others have published, reads the best of it in full, and brings the useful part home as a change to one of his own skills. Nothing is installed, nothing is run, and nothing private leaves ([steps](../skills/tool-router/references/public-skill-search.md)).
- **Good.** 27 December 2026, the first whole use: one skill with more than 300,000 installs was read in full beside `verification-loop`, found to be nearly all covered already, and recorded so that nobody reads it again.
- **Bad.** The same day, before the first test run: a session's request that named a client was turned into small letters and would have been sent to an outside site. The test found it.
- **Check.** Blocks the merge: `node scripts/test-skill-search.mjs`. It holds the word rule, what may enter this repository from outside, that a program is read and never run, that the weekly list comes only by pull request and only in its fixed shape, that the job which reads the outside site has no key, and the shape of each review. It cannot tell whether a word is a client's name when it is written in small letters, or whether a session read a skill to its end. Run by hand: `node scripts/skill-search-weekly.mjs --plan` prints what the next search would send.
- **Judge.** Krish, by whether a change that came out of a review is one he keeps.
- **Last result.** 27 December 2026: 78 problems recorded in 28 days, 12 topics searched, all 12 answered. Three skills are in the record of reviews. No change to one of his skills has come out of it yet.
- **Raise it.** Read the Sunday list for the topic with the most records, and bring one change home from it. Next: replace the search words of any topic whose list shows nothing worth opening for two weeks.
- **Stop when.** Eight weekly lists have passed and no skill of his has changed because of one. Propose ending the weekly search and keeping the search on request.

### The North Star count

- **Bar.** A number every week from every source. When only the conversations on his PC are unread, the line gives the count from what the hub already holds, with that gap beside it, and never writes it as the number. In any other case it is a plain "not measured" with the reason. A missing source never counts as zero.
- **Good.** The line in [NOW.md](../NOW.md) names the source that is missing. From the first run after 30 December it also gives the count the hub holds.
- **Bad.** No week since that of 30 November has a reading. The reason `NOW.md` gives is the session miner.
- **Check.** Blocks the merge: `node scripts/test-north-star.mjs`. It proves the arithmetic and the refusal to guess, and that a count made with his PC unread never fills the number or reads as on pace. It cannot prove that two corrections mean the same thing.
- **Judge.** Krish: he knows whether he has said it before.
- **Last result.** 12, week of 30 November. The first honest reading was 18, week of 2 November. On 30 December `node scripts/north-star.mjs` counted 3 for the week of 21 December from what the hub holds: 2 from the taste ledger and 1 from the harness's own records, with the PC's conversations unread since 23 October. That is a floor and not a reading.
- **Raise it.** The miner, above. Next: four measured weeks in a row, starting before the ladder's first step of 12 on 4 January 2027.
- **Stop when.** It reads 0 for the target week of 15 February 2027. Then ask Krish for the next goal.

### The docs steward, the audit and the watchdog

- **Bar.** Every listed repository's `NOW.md` passes the strict audit, each night's work lands on main, and a run that lost its work is red ([runbook](steward/RUNBOOK.md)).
- **Good.** Audit of 23 December: 34 of 36 repositories pass ([latest](../state/now-audit/latest.json)).
- **Bad.** 10 to 23 December: mindmake's documents missed main on 11 of 14 nights and every run was green (commit fc9dd95).
- **Check.** Blocks the merge: `node scripts/test-docs-steward-workflow.mjs`, `node scripts/test-audit-now.mjs`, `node scripts/test-harness-watchdog.mjs` and `node scripts/test-digest.mjs`. They hold the rules of the job. They do not read whether a page is true.
- **Judge.** `scripts/steward/audit-now.mjs`, which reads the result from outside the job that wrote it.
- **Last result.** The audit above. mindmake's page was too long with a note left unfolded, and fractionl-circle's had nine bullets where eight are allowed.
- **Raise it.** Read mindmake's next nightly run first: it is the live proof of the 23 December repairs. Next: sample five "current" lines a week from five pages and check them against the code.
- **Stop when.** A page passes and its repository is retired. Take it off `docs/steward/fleet.json`.

### The brain and repository guides

- **Bar.** Every accepted lesson points to its evidence and to the plan or merge by which Krish accepted it, and reaches only the repositories it applies to ([guide](harness/repository-administration.md)).
- **Good.** The rule that krishraja-site's copy for AI crawlers must carry the same words as the page, accepted by the merge of #403 and scoped to that site (`brain/knowledge.jsonl`).
- **Bad.** 3,451 records on 24 December, 6 of them accepted. The weekly score has shown no rule cited by real use in any week since it began in October.
- **Check.** Blocks the merge: `node scripts/test-brain-usage.mjs` refuses invented evidence of use. The `verify` job of `repository-administration.yml` runs `scripts/validate-repository-brain.mjs`, `scripts/test-repository-brain.mjs` and `scripts/test-repository-admin.mjs` on every pull request. These hold scope, evidence and size. They cannot show that a guide changed what a session did.
- **Judge.** Krish, by merging the exact words.
- **Last result.** 24 December: 13 of 18 target repositories current, 5 excluded from that run ([latest](../state/repository-administration/latest.json)).
- **Raise it.** Group the candidates and close those no second case supports, so that a review shows him ten and not thousands. Next: record one real use of an accepted rule.
- **Stop when.** A lesson fits one task only. Leave it in that repository's notes.

### Closeout and merging

- **Bar.** A session that changes a repository leaves its status, one next step and a North Star line, and a green pull request merges without Krish.
- **Good.** 23 December: six merged changes each left a note, and the fold job wrote each into `NOW.md` within a minute (the last is commit 15acdcf).
- **Bad.** 22 December: three pull requests from the weekly process review (#339, #365, #402) each arrived with a test that their own change broke, so none could merge (commit ae5c649). Between 25 November and 23 December, nine times in seven projects, a session note the fold refused was found to have turned a project's main code red. internal-auditor recorded one refused note for each time. Seven of those nine now pass. Two are still refused: one has loose paragraphs, and one says neither "holds" nor "recalibration proposed". 28 December: control-center's pull request 1308, which carries the shared rules there, conflicted with main for hours and nothing repaired it. Main had changed a test, and then internal-auditor's fix queue repaired the same test on that branch in different words. The merge program here never rebuilds a branch that holds other files. Conflicts are now for internal-auditor to repair, by merging main into the branch ([proposal](proposals/2026-12-28-everything-merges-itself.md)).
- **Check.** Blocks the merge: `node .claude/hooks/harness-closeout.mjs --ci`, `node scripts/test-merge-bot-prs.mjs` and `node scripts/run-unlisted-tests.mjs`. They read the form of the note and the merge rules, and run every test file that no workflow names. They cannot tell whether the status is true. A code fix by internal-auditor merges on two further conditions, which `scripts/merge-bot-prs.mjs` checks for itself from main: the files GitHub lists, with the kind of each file and the branch the pull request aims at, pass the same check of changed files as in the judge panel, and the panel's own commit status says that it measured the change.
- **Judge.** The next session, which starts from the note.
- **Last result.** 28 December: of the 462 notes then in the full history of six projects, the old rule for a note refused 56 and the new one refuses 5. None that passed before is refused now. Of the seven projects that turned red, two get the new rule from the publisher, two read this repository's copy when they run, and three keep an older copy. 21 December: 5 pull requests across the fleet waited on Krish, the oldest for 21 days ([digest](../state/digest/latest.json)).
- **Raise it.** Clear the conflicts in the waiting pull requests before opening new ones. Next: count how often a "Next" line names something already done.
- **Stop when.** A note needs more than its three lines, the optional `Changed:`, a title and a reason after "holds". The detail belongs in the owning document.

### Files other repositories copy

- **Bar.** `scripts/codex_thread.mjs` and the weekly branch sweep are changed here first and copied unchanged (Rulings, Krish, 2026-11-15). The tool never fails silently, and the sweep never deletes work that is not on main or approved.
- **Good.** The [digest](../state/digest/latest.json) of 21 December lists 54 branches the sweep kept because each holds work not on its main branch.
- **Bad.** 17 November: on Windows `codex_thread` failed with no output and exit code 0, which held up film work for hours (commit f95305e).
- **Check.** Blocks the merge: `node scripts/test-codex-thread.mjs` and `node scripts/test-codex-thread-copies.mjs`. They use a fake Codex and a fake fleet. Run by hand: `node scripts/codex-thread-copies.mjs` reads the real copies, changes nothing and needs the fleet token. Nothing tests `.github/scripts/branch_sweep.py`, which deletes branches.
- **Judge.** The bytes on each repository's default branch.
- **Last result.** 23 December: `codex_thread` changed here (commit 8a7305d) and its closeout note says the copies elsewhere did not. No run of the comparison is recorded here.
- **Raise it.** Run the comparison and send the new version to each repository it names. Next: test the sweep against a fake GitHub, starting with a branch that holds unmerged work and must survive.
- **Stop when.** A copy needs a local change. Make the change here, or stop calling it a copy.

## The loop

The steps are in [harness-maintainer](../skills/harness-maintainer/SKILL.md), "Maintenance workflow": observe, find the layer that owns the fault, make the smallest change, build the test first, compare with the version before, release, learn. Three points for this repository:

- To change a skill, the contract or the brain, read the panel's two benches in `brain/benches` first and keep the change to one idea.
- Run the commands in the [README](../README.md#validate-a-change) before you push.
- After two failed correction cycles, stop and report the blocker (Gate 7).

## Focus on

1. The North Star count. Until the miner reads again nobody knows whether the harness works (`state/heartbeats.json`, failing since 18 October).
2. A test on every client. The last release repaired a failed Codex canary and has not been tested (`state/canaries`).
3. Behaviour cases on the skills Krish uses most. They run on demand and never on a schedule ([evals](../evals/README.md)).
4. The 17 skills past their review date, led by `apify` and `n8n-operator` at 73 days on 24 December ([NOW.md](../NOW.md)).
5. Removing always-on text. It grew by half in ten weeks (`contract/context-budget.yaml`).

## Avoid

1. Trusting a test that measures its own prompt. The first eval runner's recall moved by 0.250, then 0.125, between two models on the same cases ([canary contract](../contract/canary-contract.md)).
2. Counting a skill that never fires as well behaved. The `video-engine` negatives passed because it could not launch (same contract).
3. A check that is green or red for the wrong reason. Four were found on 21 December (commit ae5c649). Plant the fault before you trust it.
4. Reading a healthy sync clock as proof that a client loaded the skill ([operator guide](harness/MACHINE-JOB.md)).
5. Adding a rule to every session because of one case. Put it in the skill that owns the job.

## Misses that became checks

| Date | What got through | What stops it now |
|---|---|---|
| 8 September | A script reported a wrong fingerprint for correctly installed skills (commit a27170f) | `node scripts/check-aggregate.mjs` |
| 14 October | A rejected key left canon changes unreviewed and green | `node scripts/test-judge.mjs`; an unmeasured review fails |
| 14 November | A database address sat in four public files (commit 7182a48) | `node scripts/check-public-leaks.mjs` |
| 22 December | The merge bot and the observer passed when they could not read a repository, so an expired credential would have looked like a quiet night (commit ae5c649) | `node scripts/test-merge-bot-prs.mjs` and `node scripts/test-observe.mjs` |
| 17 November | `codex_thread` failed with no output and exit code 0 (commit f95305e) | `node scripts/test-codex-thread.mjs` |
| 22 December | The watchdog read the panel's "no" as a breakdown (commit 64b1985) | `node scripts/test-harness-watchdog.mjs` |
| 22 December | A night's documentation was refused when main moved (commit e742967) | `node scripts/test-docs-steward-workflow.mjs` |
| 23 December | Nights of lost documentation were green (commit fc9dd95) | The same test, and `scripts/steward/bot-merger-covers.mjs` in the job |
| 24 December | `tool-router`'s behaviour cases could be deleted and the harness validator still passed, because it names each skill by hand | `node scripts/check-skill-cases.mjs` |
| 26 December | 156 of 2,869 recorded rulings carried a commit trailer such as `Specialists-called: none` joined to the end of the quote, and 41 of them counted as a second ruling | `node scripts/test-observe.mjs` and `node scripts/test-propose.mjs`; readers trim the stored rows, which stay as they were |
| 26 December | The weekly review opened one change request four times after it had been closed (#205, #339, #365, #402) | `node scripts/test-process-review.mjs` |
| 26 December | A change to `scripts/` alone showed a green `judge` check with nothing read, so a code fix by internal-auditor could have merged unread. It was found in review, before any was opened | `node scripts/test-loops-state.mjs` and `node scripts/test-steward-workflow.mjs`; any other change to `scripts/` alone is still not read |
| 26 December | In the first version of that reading, a ruling line in the fixer's own commit cleared a blocking finding on its own fix. A second reader found it before any fix was opened | `node scripts/test-loops-state.mjs` |
| Since 15 October | Always-on text grows without the reason Krish asked for | no check yet; it is printed on each pull request |
| Since 12 November | A skill changes and no case does (Gate 10) | no check yet; it is named on each pull request |
| 24 December | The branch sweep deletes branches and has no test | no check yet; a fake GitHub with an unmerged branch that must survive |
| 23 December | A release goes out while a client's last canary is failed or stale | no check yet; a plain block would have stopped the 23 December repair |

## Open

- **Krish:** whether a pull request that grows the always-on text without a `Growth justified:` line should fail. Whether a skill change with no case should fail. The second would have stopped 38 of the 46 commits that changed a skill since 12 November.
- **Krish:** the frozen-task test above, with its cost.
- **Next session on the PC:** the Codex retest, the blocked sync and the blocked miner.
- **Unproven:** what the judge panel misses, and whether any guide or rule changed a session's behaviour.
- **On watch:** the command guard (`.claude/hooks/harness-command-guard.mjs`) logs risky commands in this repository's own sessions and stops none. Its [proposal](proposals/2026-12-21-command-guard.md) asks for a week of logs before it goes further. The log is on each machine, so nothing here shows what it caught.
- **Specified and not built:** the output sentinel ([spec](../architecture/SENTINEL.md)).
