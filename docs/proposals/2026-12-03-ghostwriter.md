# ghostwriter joins the fleet as the writer of Krish's first-person words, 2026-12-03

Status: applied in this change. Krish ruled on every change below in the ghostwriter build interview on 2026-12-03 and approved this wiring as follow-on pull requests, in his words: "Yes, as follow-on PRs". One question is left for him, the "Let's dive in" conflict below; nothing in this change answers it.

```
Ruling (Krish, 2026-12-03): ghostwriter, a private repository, joins the fleet registry and the canon sync as a producer, out of the repository administration publisher until he accepts it by name.
Ruling (Krish, 2026-12-03): Mindmake keynotes and webinars become Selective (deadpan, self-deprecation, analogy); sales tracks and slides stay Never; the book is genuinely funny; the Kind and Rigour rules hold everywhere.
Ruling (Krish, 2026-12-03): ghostwriter is the one primary writer of his first-person long-form and spoken words, content-engine's Scripts step calls it after one script passes every gate and he approves it, and krish-voice validates the final prose.
Ruling (Krish, 2026-12-03): "Not X, Y" is banned in every output, in either order, and krish-voice drops it as a signature move.
```

Each is in the body of the commit that changes the files it governs.

## What ghostwriter is

`krishanraja/ghostwriter` (private; it began as book-builder) is the one engine that writes in Krish's own first person. It plans, drafts, gates, critiques and revises, and it never publishes, sends, posts or spends. Read from its `AGENTS.md`, `NOW.md`, `formats/` and `src/cli.ts` at its first build on 2026-12-03:

- **Book first.** The book sub-engine lives in `book/`: about 50,000 words in 12 chapters, readable at age 12, in British English. Its first output is a publisher-grade proposal.
- **Nine output formats**, each a data file in `formats/`: `book_chapter`, `book_proposal`, `mindmake_keynote`, `mindmake_workshop`, `mindmake_sales_track`, `mindmake_webinar`, and three Make Your Mind Up formats (`mym_long_script`, `mym_short_script`, `mym_feature`) marked `primary_writer: callee_of:content-engine`. A new kind of output is a new data file, never new code.
- **Locks.** A plan lock (`plan-lock.json`) and a text lock (`lock.json`) are each bound by sha256 to the body Krish saw, and signed only by his typed approval words (`approve`, `approved`, `sign`, `signed`, `lock it`). Chapter locks live at `book/chapters/<NN>/lock.json`.
- **Its North Star**, set by Krish: book chapters he has locked, 12 of 12 by 3 June 2027, with the proposal and 2 sample chapters locked by 14 January 2027 (its `docs/NORTH_STAR.md`; `gw status` reads it).
- **An interview queue** for the orb's book pathway, `book/interview/queue.jsonl`, at most 5 open questions at once (`gw interview next|add|answer`). The orb filing into it through Control Center's one filer (control-center ADR-045) is a follow-on change in control-center.
- **Its gates** run before any critic: em dashes, "Not X, Y" in either order (`src/gates.ts`, `NOT_X_Y`), the live kill list read from this repository, British spelling, allowed names, exact quotes, cited figures, readability, length and sermon endings.

## The rulings it rests on

From the build interview on 2026-12-03. Where Krish's own words were recorded they are quoted; the rest is the session's record of his ruling, in summary.

1. The repository is ghostwriter, private. Its North Star is book chapters locked, which he set himself.
2. The book sells Mindmake at scale and grows Make Your Mind Up. It reads as "a book about the future of thinking" at two layers: about 50,000 words in 12 chapters, readable at age 12, in British English.
3. Web-first on makeyourmindup.ai, print later. The first book output is a publisher-grade proposal. He narrates the audio himself.
4. Humour. The book is "Genuinely funny". This amends the 10 Nov humour-by-surface table: Mindmake keynotes and webinars become Selective (deadpan, self-deprecation, analogy); Mindmake sales tracks and slides stay Never; the Kind and Rigour rules hold everywhere.
5. The book may conclude, "but more in an observational humourous way". No sermon.
6. The book is the one ruled exception to Make Your Mind Up's no-name rule: it carries his byline in its own section of makeyourmindup.ai. Make Your Mind Up editorial everywhere else still never names him.
7. Only Microsoft, Nine and Optus may be named among his past employers and data sets. Any other company or person needs his yes.
8. Facts about Krish come only from audited records (krishraja-site `FACTS.md`, mindmake `04_PROOF_RECORDS`), read live.
9. The book teaches approved Mindmake frameworks, names Mindmake lightly, carries no offers or prices, and puts the call to action at the back.
10. Script ownership: ghostwriter becomes the writer, and content-engine's make-piece Scripts step calls it. The switch-over happens only after one ghostwriter script passes every content-engine gate and Krish approves it. krish-voice becomes the validator of final prose, which needs a routing-contract change.
11. Only his first person. Talk deliverables are chosen per job.
12. "Not X, Y" is banned everywhere, in either order, and krish-voice drops it as a signature move.
13. Learning design is multimodal for everyone, never matched to learning styles.
14. The book gets its own visual identity, approved through krish-design. ghostwriter writes figure specs; content-engine or Codex render them.
15. Taste lives only in the taste ledger. Methods are in our own words.
16. Reuse: a story may appear on different surfaces, but not twice on one surface within 90 days. Free routes only; every paid call goes to his list with its quote.
17. Runtime: Claude Code skills, a TypeScript CLI and GitHub Actions on `CLAUDE_CODE_OAUTH_TOKEN`. No Claude routines. Review happens on Control Center's one list.
18. The orb's "book pathway": he picks Book on the widget, gets the next question, voice-notes his answer, taps done and gets the next one, filed through ADR-045's one filer into ghostwriter, never a second recorder.
19. The cross-repository wiring is built as follow-on pull requests: "Yes, as follow-on PRs". Creating these pull requests is approved.

## Rulings after the build (R21 to R28)

Later on 2026-12-03 the session asked Krish eight open questions, each with its recommended answer, and he accepted every recommendation in one reply: "yes main, do the migrations, secret added, happy with your recommendations on your questions to ensure this is as seamless and high quality and unique as possible". So these are his rulings, made by accepting answers the session drafted; the asker was the session, and the decision was his. Each question was one he had left open or that the build exposed (a conflict, a gap in a row, a signing route), never a new feature proposed for its own sake: R23 carries out his own ruling 18 (the orb's book pathway) and R24 adds his one-list press as a second way to sign, beside his typed words, which still sign. Because R24 changes what counts as his signature, he was asked about it again on its own, after the judge panel flagged that one reply had settled eight questions, and he confirmed it: "Keep R24, add the line". The operating contract's Authority section now says exactly what signs a lock. Each is cited by its number, so every row that rests on one names exactly which.

- **R21.** "Let's dive in" is banned everywhere, spoken intros included; the kill list stays as it is. This settles the conflict below.
- **R22.** Workshops get Selective humour, like keynotes and webinars: the words he speaks in a workshop, never its slides or exercise sheets. Why: a workshop is spoken in a sold room, like a keynote, and the row left the drafter with no rule for it.
- **R23.** The orb gains a fifth route, the book pathway, and his spoken answers go verbatim into ghostwriter's private corpus.
- **R24.** His Clear press on the one list signs a ghostwriter lock, bound to the sha256 he saw; typed approval words still sign.
- **R25.** A claim may rest on anything in Mindmake's public proof files; anything only in the private 04_PROOF_RECORDS needs his yes, item by item.
- **R26.** The book may name Mindmake lightly, with no offer or price, and its voice channel is excused from the publication canon's personal_name and product_in_editorial vetoes.
- **R27.** Family stories are kept as pointers only, with no family detail stored, and used only with his yes per item.
- **R28.** "Y, never X" is banned in output prose like "Not X, Y"; internal rule notes may use it.

The first change (#346) acted on rulings 1, 4, 10, 12 and 19. This one (#347) acts on R21 (recorded here; the kill list already bans the phrase), R22 (humour.md and SKILL.md), R26 (the kill list's book channel) and R28 (SKILL.md and voice-doctrine.md, beside the "Not X, Y" ban). R23, R24, R25 and R27 live in ghostwriter (its `AGENTS.md`, `src/locks.ts`, `live/mindmake-proof.yaml`, `bank/`) and control-center. Rulings 2, 3, 5 to 9, 11 and 13 to 18 live in ghostwriter's own `AGENTS.md` and formats; rulings 6 and 18 need their own follow-on changes in makeyourmindup, content-engine and control-center, each through that repository's own walls.

## Which part of the North Star it moves

The harness's number is the corrections Krish has to give twice in a week (U5, 20 in the week of 2026-11-23, read from `NOW.md`). This change closes three sources of repeat corrections:

- **"Not X, Y".** krish-principles already banned "it's not X, it's Y" as AI-cliché rhetoric, while krish-voice kept the "Not X, Y" clarifier as a signature with a budget of four a deck. A writer following krish-voice produced exactly what krish-principles and Krish reject. The ban now sits in both, with no exception.
- **Two writers for one talk.** Without a routing rule, a keynote could be drafted by krish-voice and again by ghostwriter. One primary writer, with krish-voice stacked after it as validator, keeps it to one draft.
- **The humour table.** A keynote written under the old Mindmake Never row would be corrected back to the ruling he gave on 2026-12-03. The table now says it.
- **The rulings after the build (R21 to R28).** "Let's dive in" and "Y, never X" (R21, R28) were phrases a writer could still produce and Krish would strike again; both are now banned where every writer reads. R22 settles the workshop row before a workshop is drafted to the wrong rule. R26 stops the book being vetoed for naming Krish or Mindmake, a false failure he would otherwise overrule each time. Each closes a correction before it has to be given twice.

## What changes

| File | Change |
|---|---|
| `state/fleet.yaml` | ghostwriter under `repos` (canon target `AGENTS.md`), so the canon block renders into its `AGENTS.md` by the normal sync and nobody writes it by hand; and a registry row: scope `in`, layer `producer`, moment `make`. |
| `skills/krish-principles/references/capabilities.md`, `state/ventures.json` | Regenerated with `node scripts/render-capabilities.mjs --write`; never edited by hand. `state/ventures.json` is unchanged because the row names no single venture. |
| `docs/steward/fleet.json` | Its docs steward row: state doc `docs/ARCHITECTURE.md`, history log `docs/history/LOG.md`. |
| `contract/repository-administration.json` | ghostwriter in `excluded`, with its dated record: the publisher administers nothing there until Krish accepts it by name. |
| `contract/skill-routing-contract.md` | A core route for his first-person long-form and spoken words, the outbound-writing row narrowed to correspondence, posts, comments and short copy, the krish-voice collision rule revised and a ghostwriter collision rule added (ruling 10). |
| `skills/krish-voice/SKILL.md` | Place in the harness names ghostwriter as the writer and this skill as its validator; the humour pointer carries the 2026-12-03 amendment; the kill list bans "Not X, Y" in any form or order. |
| `skills/krish-voice/references/humour.md` | The table amended beside the 10 Nov ruling, with the 2026-12-03 ruling recorded next to it, and two sections: Mindmake keynotes and webinars (selective) and Krish's book (full). |
| `skills/krish-voice/references/voice-doctrine.md` | The ban stated beside the banned language in the canon voice rules, and the `Not X, Y` clarifier retired from the signature shapes. |
| `skills/krish-voice/references/ai-tells-and-decks.md` | The signature exception and the four-a-deck budget removed; the ban holds on every slide and in every talk. |
| `skills/krish-voice/references/voice-profile.md` | Core item 2 keeps his reframing quotes as evidence and says new words never copy their shape. |
| `adapters/cloud/account-routing.md`, `scripts/test-account-sync.mjs` | The cloud routing sends his book and Mindmake talks to ghostwriter with krish-voice validating, and a test holds it there. |
| `evals/skill-routing-cases.jsonl` | Two routing cases: a book chapter goes to ghostwriter with krish-voice as validator; a LinkedIn post stays with krish-voice. |
| `brain/rules.yaml` | The changed rules and skill chapters revised against this proposal, the old hashes kept as history. |

## Which skill owns what

- **ghostwriter** writes Krish's first-person long-form and spoken words: the book, Mindmake keynotes, workshops, sales tracks and webinars, and Make Your Mind Up video scripts when content-engine's Scripts step calls it. Only his first person.
- **krish-voice** validates that prose after ghostwriter (the doctrine, the kill list and `check_voice`) and returns each failure with its location. It still writes correspondence, posts, comments and short copy in his name.
- **content-engine** keeps the Make Your Mind Up route. Its make-piece Scripts step keeps writing scripts as it does today until one ghostwriter script passes every content-engine gate and Krish approves it; then the step calls ghostwriter. Either way it keeps its gates, his Approve press and the Teleprompter send. Ghostwriter never writes to Teleprompter.
- **The argument** stays with `krish-content-marketer` (a sales track's buyer argument) and `krishanraja/strategist` (positioning and tests). Facts stay with `mindmake`, `content-corpus` and `evidence-research`. Humour readings stay with `krishanraja/humour-engine`, which never writes. Visuals stay with `krish-design`.

One primary writer, validators stacked after it: the router's rule holds unchanged.

## The ban on "Not X, Y" and the machine kill list

The ban is stated in prose in `voice-doctrine.md` (canon voice rules), in `SKILL.md`'s kill list, in `ai-tells-and-decks.md` and in `voice-profile.md`. `kill-list.json` is left alone. It could express the ban as a pattern (its `engagement_bait` rule shows patterns run with flags), but its own test, `evals/voice/test-kill-list.mjs`, shows how words and phrases are added and has no case for a new hard pattern. A pattern that guessed wrong would hold ordinary sentences in every `check_voice` call from Control Center, which reads the file live from main. Ghostwriter's gate enforces the ban in code today (`src/gates.ts`, `NOT_X_Y`, five patterns covering both orders); a pattern in the kill list, with its own test cases, is a separate change.

## Conflict for Krish: "Let's dive in"

The ghostwriter plan defaulted to allowing "Let's dive in" in spoken intros. The live kill list bans "let's dive in" as a hard phrase (`kill-list.json`, `hard.phrases`; `voice-doctrine.md`, Words and phrases to avoid). Settled by R21: the ban holds everywhere and the kill list is unchanged.

## The exact writes the judge panel does not read

The panel reads `contract/`, `skills/` and `brain/`. The data files change too, quoted here from this change's head.

`state/fleet.yaml`, the new canon surface under `repos`:

```yaml
  - name: ghostwriter
    canon_target: AGENTS.md
    entry: AGENTS.md
    rules_files: [AGENTS.md]
    note: >-
      The one writer of Krish's first-person long-form and spoken words (his book first, then
      Mindmake talks, and Make Your Mind Up scripts as content-engine's callee). A private
      repository built on 2026-12-03; its North Star, set by Krish, is docs/NORTH_STAR.md (book
      chapters he has locked). Admitted to the canon sync on the same terms as humour-engine, so the
      block renders into its AGENTS.md by the normal sync and nobody writes it by hand (Ruling, Krish,
      2026-12-03; docs/proposals/2026-12-03-ghostwriter.md). Out of the repository administration
      publisher until Krish accepts it there by name.
```

`state/fleet.yaml`, the new registry row, after content-engine:

```yaml
  - name: ghostwriter
    scope: in
    layer: producer
    moments: [make]
    role: The one writer of Krish's first-person long-form and spoken words, his book first. A private repository.
    capability: Plans, drafts, gates and revises words in Krish's own first person and humour, from his own recorded words and audited facts only. His book (chapters, the publisher-grade proposal and the interview questions that feed them), Mindmake keynotes, workshops, sales tracks and webinars, and Make Your Mind Up video scripts as content-engine's callee. A plan or text binds only to his typed approval words against the sha256 he saw. It drafts and never publishes, sends, posts or spends; krish-voice validates its final prose (Ruling, Krish, 2026-12-03; docs/proposals/2026-12-03-ghostwriter.md).
    call: Attach krishanraja/ghostwriter and follow its AGENTS.md; `npx tsx src/cli.ts` lists its commands (formats, resolve, gate, lock, status, interview). Its drafts and locks reach Krish on Control Center's one list. content-engine's make-piece Scripts step calls it for a Make Your Mind Up script only once one ghostwriter script has passed every content-engine gate and Krish has approved it; until then that step writes the scripts as it does today.
    first_seen: "2026-12-03"
    source: "ghostwriter AGENTS.md, NOW.md, formats/ and src/cli.ts at its first build, read 2026-12-03; docs/proposals/2026-12-03-ghostwriter.md"
    when: Any words in Krish's own first person that are long-form or spoken (the book, a Mindmake keynote, workshop, sales track or webinar), or a Make Your Mind Up script once content-engine's switch-over has passed. Correspondence, posts, comments and captions stay with krish-voice and ad-copywriter.
```

`docs/steward/fleet.json`, the new steward entry. Its write allowlist is narrower than the usual `**/*.md` on purpose: `book/`, `corpus/` and `method/` hold Krish's own words and locked chapters, whose locks are bound by sha256, so the steward may touch only `NOW.md`, `README.md` and `docs/`.

```json
{
  "name": "ghostwriter",
  "product": "Ghostwriter (Krish's first-person book, talks and scripts)",
  "docs_roots": ["docs"],
  "state_doc": "docs/ARCHITECTURE.md",
  "history_dir": "docs/history",
  "history_log": "docs/history/LOG.md",
  "truth_files": ["docs/NORTH_STAR.md"],
  "docs_check": null,
  "rules_files": ["AGENTS.md"],
  "write_allowlist": ["NOW.md", "README.md", "docs/**/*.md"]
}
```

`contract/repository-administration.json`: `ghostwriter` appended to `excluded`, and an `excluded_records` entry dated 2026-12-03 with the change "Joins the canon sync as a canon surface and is excluded from this publisher until Krish accepts it by name", asked for in his words "Yes, as follow-on PRs".

`adapters/cloud/account-routing.md`, after "My final prose: krish-voice.":

```
My book and my Mindmake keynotes, workshops, sales tracks and webinars: the ghostwriter repository writes them (attach krishanraja/ghostwriter and follow its AGENTS.md; it drafts only), and krish-voice validates its final prose.
```

## Not in this change

- **The canon block text.** Its Route already says one primary writer and validators after it; the routing contract carries the new rule. A canon edit would open a sync pull request in every repository for no added reach.
- **Rulings 6 and 18.** The book's byline exception belongs to makeyourmindup and content-engine's canon; the orb's book pathway to control-center's one filer (ADR-045). Each is a follow-on change in its own repository.
- **The content-engine switch-over.** content-engine's make-piece Scripts step changes only after the gate above passes; that change is content-engine's.

## The walls

Nothing widens. ghostwriter drafts and never publishes, sends, posts or spends, and only Krish's typed approval words bind a lock. Excluded from the administration publisher means no administration writes there. The canon sync opens pull requests in ghostwriter through the same route as every other fleet repository. The registry row names no private figure and carries none of Krish's private words.

## What a person will see

A session that plans the book or a Mindmake talk finds ghostwriter on the neighbours table's make line and in the cloud routing, attaches it, and writes there; krish-voice then checks the prose. A session that reaches for "Not X, Y" finds it banned in every voice file it reads, with no signature exception. The humour table says what a keynote may do.

## Rollback

Revert this change. ghostwriter keeps the canon block it has until the next release, which then reports it stale; krish-voice returns to writing talks itself; the humour table returns to the 10 Nov rows; and "Not X, Y" returns to krish-voice's signatures, against Krish's ruling, so the rollback itself would need his word.
