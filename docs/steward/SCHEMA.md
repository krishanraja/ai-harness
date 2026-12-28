# Docs steward: the uniform layer

Status: Current
Owner: Krish Raja
Last verified: 2026-10-28 against `scripts/steward/validate.mjs`, `scripts/steward/audit-now.mjs` and `scripts/closeout/check.mjs`

The steward adds exactly two files to every repo in `fleet.json`. Everything
else in a repo keeps its own structure, voice, naming, stamp form and archive
location. The two files are a router and a log, not a second copy of the
repo's documentation. A fact copied into them goes stale silently, so they
point at the repo's own docs instead of restating them.

## 1. `NOW.md` at the repo root

The first and only file an agent has to read to know what the tool is, where
it is right now, what is new, why Mindmake's buyer should care, and where the
detail and the history live. Validated by `scripts/steward/validate.mjs`.

### Frontmatter (all keys required, this order is conventional not enforced)

```yaml
---
repo: krishanraja/<name>
product: <the name as it is sold or spoken>
as_of: YYYY-MM-DD
head: <short sha of the last non-steward commit this file was reconciled against>
lifecycle: live | beta | building | dormant | archived
production_url: <https url, or none>
state_doc: <repo-relative path of the repo's own deepest current-state doc>
history_log: docs/history/LOG.md
truth_files: [<machine-readable files that must move with the prose>]
authority_order: [<the repo's own precedence list, copied from its docs, never invented>]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
never_publish: [<optional: what a writer must never reveal about this repo, beyond the registry default>]
---
```

`never_publish` is optional and read by the Content Engine's build-signal
ingest (`api/_buildSignals.ts`, `withNeverPublish`), which merges it into the
repo's never-reveal note. Put client names, private prices, machine names,
sheet ids, family names and credential names here. The registry in
`api/_buildSignals.ts` carries a default per repo; the repo knows better.

Rules the validator enforces:

- `head` is an ancestor of `HEAD`, and every commit after it is automation
  (`docs(steward)`, `docs(harness)`, `docs(canon)`, `docs(closeout)`,
  `chore(heartbeat)`, `chore(brain)`, `chore(audit)`), or no product commit
  landed after the last commit that touched NOW.md (a session closed out its
  own work, directly or through the closeout fold). That is what makes
  `as_of` trustworthy. Readers outside the repository use the same rule.
- At most one `- North Star check (YYYY-MM-DD): holds.` or
  `...: recalibration proposed. <why>` line, under "What is next and what is
  waiting on Krish".
- The steward never changes `docs/NORTH_STAR.md`.
- `as_of` is not older than the date of the `head` commit.
- `lifecycle` is one of the five words above.
- `state_doc`, `history_log` and every `truth_files` entry exist. Entries in
  `authority_order` that look like paths must exist too; prose entries such
  as "production readback" are allowed.
- Under 200 lines: 199 at most, as `wc -l` counts them. No em dash anywhere in
  the file.
- A warning, never a failure: the North Star state line uses a level name
  retired on 2026-12-25 (`contract/north-star-metric.md`, Urgency).

### Body (seven H2 sections, this order, these exact headings)

```markdown
# <Product>: where it is right now

## What it is
One paragraph. The first sentence must stand on its own as the sales line.

## Who it is for and why it matters for Mindmake
The ICP link. For a Mindmake product: the buyer and the pain, as the room_face
ICP in control-center/docs/ICP.md describes them. For anything else: what this
repo proves about Krish and Mindmake to that buyer, and which story or lead
angle it supports. Write it so a content agent can quote it.

## Where it is right now (as of YYYY-MM-DD)
Lifecycle. What is live and verified. What is built but not live. What is
broken, blocked, or waiting. Every claim points at code, a migration, a
readback, or a truth file.

## What changed recently
Dated bullets, newest first, rolling 30 days. On each run the steward rolls
anything older into docs/history/LOG.md. Each bullet carries the why, not
just the what: the decision, the failure, the wrong assumption, the number
where one exists, and a pointer (PR, commit, file). These bullets are what
the Content Engine's Built with AI and Money of AI lenses read
(docs/CONTENT-ENGINE-BUILD-SIGNALS.md), so a bullet that only lists files
or features is a bullet a writer cannot use.

## What is next and what is waiting on Krish
Open decisions and the single next action, as one `- Next` line. Exactly one
North Star check line, written by the session that last changed the repository
(contract, "Session closeout"), usually through its closeout note, which the
fold places here as `- Next (YYYY-MM-DD): ...` and the check line:
- North Star check (YYYY-MM-DD): holds.
- North Star check (YYYY-MM-DD): recalibration proposed. <one sentence: what
  changed and the ambition it suggests; Krish decides>

## Read next
The repo's own docs in its own authority order, one line each on what that
document settles. Link, do not summarise.

## Do not trust
Every superseded or contradictory document still in the tree, with the date
it was superseded and where the replacement lives. The section is always
present; "Nothing at the moment." is a valid body.
```

Voice: plain English, specific, no motivational filler, no buzzwords, no
em dashes. Product nouns stay. British spelling.

Size and freshness are audited every night against `config/now-audit.json`
(`scripts/steward/audit-now.mjs`; Ruling, Krish, 2026-10-28): at most 16,000
characters and no line over 1,500, at most 12 "What changed recently" bullets
and 8 in "Where it is right now", `as_of` no older than 7 days, exactly one
North Star check (a warning past 7 days, since only a session may re-date it),
no unfolded closeout note, and no sentence that calls a merged or
closed pull request open. Bullets dated today or yesterday count toward none of
the size limits: the closeout fold adds them during the day and the steward
trims overnight.

### Closeout notes: `now-notes/YYYY-MM-DD-<slug>.md`

A session closes out by adding one note instead of editing `NOW.md`, so two
open pull requests never conflict over it:

```text
Status: <what is true now that this work changed>
Changed: <optional: the why, for "What changed recently">
Next: <the single next action>
North Star check (YYYY-MM-DD): holds.
```

`recalibration proposed. <why>` may stand in place of `holds.`, and the text
after `Status:`, `Changed:` or `Next:` may run on to the next line. Every copy
of the check that reads notes accepts this form.

The check of 28 December 2026 and later ones also accept `# <title>` as the
first line, which is left out, and a reason after `holds.` on the same line: the
fold puts it at the end of the status, and `NOW.md` keeps the bare line. They
keep both texts of a label used twice. They refuse a second North Star line, and
a `holds` whose title or reason mentions a recalibration: `holds` already says
none is needed, and a request for one must never be filed as nothing to decide.

An older copy, one whose `.claude/hooks/harness-closeout.mjs` never says
"title", refuses the title and the reason. Of two North Star lines, or of a
label used twice, it keeps only the last and says nothing. There, or when in
doubt, write the lines above, each once. Any other line is refused.

When the note reaches main, the `fold` job of
`.github/workflows/harness-repository-context.yml` runs
`.claude/hooks/harness-closeout.mjs --fold`: the status goes on top of "Where
it is right now", `Changed` on top of "What changed recently", the next action
and check line under "What is next and what is waiting on Krish" (replacing
every earlier top-level `- Next` item and the old check line), `as_of` moves forward, and the note
is deleted in a `docs(closeout)` commit.

## 2. `docs/history/LOG.md`

The chronological record, newest entry first. The steward adds to it; nobody
rewrites what is there. A new entry goes on top. One for an earlier day, such as
a bullet rolled from `NOW.md`, goes in that day's place, because the validator
refuses a date that sits below an older one.

```markdown
# History log

Newest first. Entries are written by the docs steward (see the steward link in
NOW.md) and by humans doing the same job by hand. Nothing in this file
describes current behaviour; NOW.md and the state doc do.

## 2026-09-07

- moved `docs/OLD-ROADMAP.md` to `docs/history/2026-09-07-OLD-ROADMAP.md`, superseded by `docs/current/release-state.md`, because it described the June phase plan as current.
- rolled from NOW.md: 2026-08-05 advisory sales reopened under the room thesis.
- reconciled at `abc1234`: three current docs disagreed on launch state; `12-roadmap.md` and `13-agent-handoff.md` re-headed to live beta.
```

Entry line forms (free text after the colon is fine, the lead words are the
convention): `moved`, `rolled from NOW.md`, `reconciled at`, `decision`,
`archived` (for an existing archive dir the LOG now indexes).

## 3. Files moved into `docs/history/`

A moved file keeps its body verbatim below a three-line banner:

```markdown
> **Historical.** Archived 2026-09-07 by the docs steward. Not current guidance.
> Replaced by: `docs/current/release-state.md`
> Reason: described the June 2026 phase plan as current.
```

Naming: `docs/history/YYYY-MM-DD-<original-basename>`. If a repo already has
an archive directory (`docs/_archive/`, `project-documentation/history/`), the
existing directory stays and the LOG gains one `archived` line per file it
now indexes. The steward never deletes a file and never creates a second
archive directory in a repo that already has one.

## 4. What the steward may write

Per repo, `fleet.json` lists a `write_allowlist`. By default that is every
`*.md` file plus the repo's `truth_files`. Anything outside the allowlist,
including source, config, workflows and lockfiles, is off limits to the
steward and fails the validator when `--since` is given.

## 5. Who reads these files

- **Lead generation and content agents** read NOW.md first. It is the only
  file they are promised is current at its `head`.
- **The Content Engine's Saturday build-signal ingest**
  (`api/discover-build-signals.ts` in control-center) reads NOW.md's "What it
  is", "Who it is for and why it matters for Mindmake" and "What changed
  recently" sections as the lens context in place of the README opening,
  merges `never_publish` into the never-reveal note, and reads
  `docs/history/LOG.md` as a build-log candidate when a commit in the week
  touched it. Named products are named; every other repo is "a side build"
  and its name never travels, whatever NOW.md says.
- **The architecture engine** (`api/architecture/weekly.ts`) writes the
  weekly section 20 entry of control-center's `docs/MINDMAKE_OS_ARCHITECTURE.md`
  on Sundays. The steward never edits an entry carrying an
  `<!-- engine-week:... -->` mark and never writes a ruling into section 0a;
  rulings are a person's.

## 6. Worked example

`control-center/NOW.md` is the reference implementation. Read it before
writing one for another repo.
