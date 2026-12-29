# Docs steward runbook

Status: Current
Owner: Krish Raja
Last verified: 2026-10-28 against `.github/workflows/docs-steward.yml` and `scripts/steward/`

This is the authoritative, versioned procedure. The GitHub Actions workflow
points here and adds nothing of its own. It moved here, with the schema, the
fleet manifest, the scripts and the reusable workflow, from
`krishanraja/control-center` on 2026-10-15, when that repository went private:
a public repository cannot call a private repository's reusable workflow, and
most of the fleet is public. Change this file to change what the
steward does. It runs in an unattended session: nobody is watching, nothing
can be asked, and a run that waits for an answer is a run that is lost.

## Why it exists

Krish writes heavily to GitHub during build sessions and reconciles docs by
hand afterwards, when he remembers. Between those moments the repos carry
two or three documents that each claim to be current and disagree, dated
files from months ago with no warning label, and machine-readable truth files
that lag the prose. An AI agent doing lead generation or content marketing
for Mindmake reads one of those and quotes the wrong product. The steward's
job is to make every repo in `fleet.json` answer, without ambiguity: what is
this, where is it right now, what is new, why does Mindmake's buyer care,
where is the detail, where is the history.

## The contract

1. **The repo's own rules outrank this runbook** on structure, naming,
   voice, stamp form and archive location. Read the `rules_files` listed in
   this repo's `fleet.json` entry before touching anything. This runbook only
   adds `NOW.md`, `docs/history/LOG.md`, and the guards below.
2. **Additive, never destructive.** Nothing is deleted. A document that is
   wrong, duplicated or superseded moves to `docs/history/` with its banner
   and a LOG entry (`SCHEMA.md` section 3). Krish's detail survives; only
   its claim to be current is removed.
3. **Ground truth is the code.** When a doc and the code disagree, the code
   wins, unless the doc describes intent the code has not caught up to, in
   which case the doc keeps the claim and NOW.md marks it as built-but-not-
   live or planned. Never invent a feature, metric, price, customer, date or
   outcome. What cannot be verified is marked unverified, not removed.
4. **Do not touch source.** Only files matching the repo's `write_allowlist`.
5. **Silence is correct.** A run with nothing to do writes one ledger line
   and stops. No commit, no report beyond the summary.
6. **No em dashes** in anything the steward writes. Hyphens, commas, full
   stops.

## The procedure

Budget: 25 minutes of wall clock per repo. Over budget is a finding to report,
not a reason to keep going.

### Step 1: orient

- Read this repo's entry in `.steward/docs/steward/fleet.json`.
- Read every file in `rules_files`, then `README.md`, then `state_doc`, then
  the existing `NOW.md` if there is one.
- Read `.steward/digest.md`. It was produced by `scripts/steward/digest.mjs`
  from the last head recorded in `NOW.md` (or from the fleet's `bootstrap_head`
  on a first run). It lists every commit since then, which files moved,
  which docs were touched and which were not, stamps that are older than
  the last code change to the area they cover, files that claim to be current,
  and duplicate-name candidates.

### Step 2: decide whether there is work

There is work if any of these is true: the digest lists at least one commit
since `head` that touched something outside the steward's own files; the
validator failed on the way in (`.steward/validation-before.log`);
`.steward/now-audit.md` lists a finding; the workflow folded a closeout note
(`.steward/fold.log`, and `NOW.md` differs from `HEAD`), or the digest lists one
waiting in a repository with no fold script;
`NOW.md` has "What changed recently" bullets older than 30 days; the digest
lists a stale stamp, an unlabelled duplicate, or two files claiming current.

If none is true, append a "no change" line to the job summary and stop.

If the only change is new commits with no documentation consequence (a
refactor, a test, a dependency bump), update `head`, `as_of` and the date in
the "Where it is right now (as of YYYY-MM-DD)" heading in NOW.md, and commit
that alone. The heading and `as_of` always carry the same date; the validator
fails a run that moves only one of them. That commit is the proof an agent relies on that the
file is current at that sha.

### Step 3: reconcile the repo's own documents

- For every doc the digest marks as touched or stale, read it against the
  code the diff changed. Update the drifted sections in the repo's own
  voice. Preserve structure and anything still accurate. Do not rewrite
  wholesale.
- Bump the repo's own stamp (`Last verified:`, `Last updated:`,
  `**Last reconciled:**`, `- **Last reviewed:**`, whichever form the file
  uses) only on files whose body was actually checked. Changing a date
  without checking the content is drift, not maintenance.
- Update every `truth_files` entry in the same commit as the prose it mirrors.
  Where the repo's own docs check pins a value inside a script (full-time's
  `asOf`), the `write_allowlist` names that script and it moves in lockstep.
- Where the repo has an index (`docs/README.md`, `DOCS.md`,
  `docs/current/README.md`), reconcile it last so it lists what now exists.

### Step 4: resolve conflicts

For every pair of documents that both claim to be current and disagree:

- If the code settles it, the document the code supports stays. The other
  moves to `docs/history/YYYY-MM-DD-<basename>` with the banner, and the LOG
  gains a `moved` line naming the replacement and the reason.
- An unlabelled duplicate of a labelled file (same basename in two places,
  a `(1)` copy, an upload with no header) moves the same way.
- If the code cannot settle it (two commercial positions, two roadmaps,
  a design intent with no implementation yet), both stay. NOW.md's
  "Do not trust" section names the conflict and the job summary reports it
  as waiting on Krish.
- A repo that already has an archive directory keeps it. The steward moves
  files into `docs/history/` only where that is the repo's archive or the
  repo has none. Where the repo's archive is elsewhere, move there instead
  and record it in the LOG with an `archived` line.

### Step 4b: fold closeout notes, then fix the audit

Sessions close out with a note in `now-notes/`, and the repository's check
workflow folds it into `NOW.md` the moment it reaches main (contract, "Session
closeout"; Ruling, Krish, 2026-10-28). A note still there means that fold did
not run, so the workflow runs it before you start
(`node .claude/hooks/harness-closeout.mjs --fold`, output in
`.steward/fold.log`): the notes are already in `NOW.md` and removed from the
working tree. Commit those removals with your work; they are the one deletion
the steward makes. A note the fold reports as malformed stays for a person and
goes in the job summary.

A repository with no fold script gets no fold, and the digest says so under
"Closeout notes waiting". Fold those by hand: write what is still true into
`NOW.md`, keep its one "Next" line on the step that matters most, then delete
the note in the same commit. Where the repository keeps folded notes in its
history (`<history>/now-notes/`), move the note there instead, with the
three-line banner on top (`SCHEMA.md` section 3): the validator refuses one
without it, and mindmake's run of 23 December 2026 lost a night's work to that.

Then fix every finding in `.steward/now-audit.md`, written before this run by
`scripts/steward/audit-now.mjs` against the limits in `config/now-audit.json`
(Ruling, Krish, 2026-10-28: regular objective audits so NOW.md never fills with
outdated content). Each rule names its fix: roll old or surplus "What changed
recently" bullets into the LOG, cut "Where it is right now" back to what is true
now, keep one "Next" line, split or shorten any paragraph over the line limit,
and correct every sentence that calls a merged or closed pull request open. Do
not loosen a limit to pass; `config/now-audit.json` changes only in a reviewed
commit. A finding you leave goes in the job summary with the reason. The
nightly fleet audit records the result, and a repository still failing after
three days reaches Krish's digest.

### Step 5: write NOW.md

Per `SCHEMA.md`. Roll every "What changed recently" bullet older than 30 days
into the LOG under its date with `rolled from NOW.md:`. Set `head` to the
last non-steward commit, and set both `as_of` and the date in the "Where it is
right now" heading to today. Write the Mindmake section for
the buyer, not for the engineer: what this proves, what story it carries,
which objection it answers.

Write each "What changed recently" bullet the way the Content Engine needs
it (`docs/CONTENT-ENGINE-BUILD-SIGNALS.md`, "What a sibling repo should
carry"): the date, what was built, and the why in the commit's own terms:
the failure, the number, the wrong assumption, the strange decision. Quote
the commit or PR body where it already says it well. Never invent a number,
a failure or a quotation the record does not contain. A bullet that is a
list of files or features is not a bullet.

Keep `never_publish` current: anything the repo's own docs mark private
(client names, prices, machine names, sheet ids, credential names) goes on
the list.

Since 2026-10-22 every session closes out its own work (contract, "Session
closeout"; enforced by `scripts/closeout/check.mjs` as Claude Code's Stop hook
and as the `closeout` job on every pull request), since 2026-10-28 with a note
the fold writes into `NOW.md`. So the steward is the backstop, not the first
writer: keep what a session wrote unless the
record contradicts it, then re-stamp `head`. Keep exactly one
`- North Star check (YYYY-MM-DD): ...` line under "What is next and what is
waiting on Krish". Carry a `recalibration proposed` line forward unchanged
until Krish rules; never write `holds` yourself, because only a session that
re-read the North Star against its work can say so. Never edit
`docs/NORTH_STAR.md`: the validator fails a steward diff that touches it.

### Step 6: guards before anything is pushed

Since 2026-11-14 the workflow runs these after you, never you (fleet
integration audit AUTO-6): your session has no node, npm or gh and no write
credential, and a separate job with no model publishes. Know them, because
your diff must pass them. A single failure sends the run to the fallback.

1. `node .steward/scripts/steward/validate.mjs . --strict --since <head-before-run> --fleet .steward/docs/steward/fleet.json --repo <name>`
2. The repo's own gate from `docs_check`, if there is one.
3. `git diff --name-status <head-before-run>` shows no `D` lines and nothing
   outside `write_allowlist` (the validator checks both; read its output).
4. No secret pattern in any changed file (the validator checks).
5. Read the diff of NOW.md and the LOG once more for em dashes, invented
   numbers, and claims with no pointer.

You cannot run the validator, so check these four yourself before you commit.
Each one refused a night of mindmake's work in December 2026.

- `wc -l NOW.md` says 199 or less. 200 is refused.
- The LOG's `## YYYY-MM-DD` headings only go back in time down the page. A new
  entry goes on top, and a bullet rolled from an earlier day goes in that day's
  place.
- The North Star check line stops at `holds.`, or reads
  `recalibration proposed. <why>`. Where a closeout note gives a reason after
  `holds.`, move the reason to the end of the status. Where its `holds` mentions
  a recalibration, leave the note for a person. Where it says neither, keep the
  line `NOW.md` already has.
- Every file you moved into history starts with the three-line banner.

If `main` moved during the run, the publish job first replays your commits onto
it and validates the result there.

Fallback (the publish job does it): the commits go to a branch
`steward/YYYY-MM-DD` with a commit whose body names the failing guard and lists
what the validator found, and a pull request titled `docs(steward): YYYY-MM-DD needs review`. The workflow's
token cannot always open the pull request, and the harness's bot merger
(`scripts/merge-bot-prs.mjs`) then opens it with that commit message. The
merger works only where the canon sync goes. In any other repository the run
fails and names the branch, because a green run would hide that nothing landed.
Nothing is ever forced onto main.

### Step 7: commit and push

One commit: `docs(steward): YYYY-MM-DD <one line on what changed>`. Body:
the drift table (file, disposition, why). Commit it on the current branch and
do not push: the publish job applies it, re-runs the validator, and pushes to
`main` with the default token, which GitHub never uses to retrigger a
workflow, so there is no loop; the caller workflows also skip any push whose
message starts with `docs(steward):`.

### Step 8: report

Write to the job summary (`$GITHUB_STEP_SUMMARY`):

- Repo, head before, head after, disposition (`no change`, `stamped`,
  `reconciled`, `fallback PR`).
- The drift table.
- Contradictions resolved, each with what won and why.
- Waiting on Krish: what could not be settled from the code.
- Trust delta: one paragraph on what an agent reading yesterday's docs would
  have got wrong.

The control-center nightly run reads every fleet repo's `NOW.md` frontmatter
and appends one line per repo to control-center's `docs/steward/LEDGER.md`.
That file is the cross-repo chronology; it stayed in control-center when the
procedure moved here.

## Repo notes

- **control-center.** `docs/MINDMAKE_OS_ARCHITECTURE.md` is the one OS
  architecture surface (ruling 2026-09-07). The architecture engine writes
  its section 20 entry every Sunday with `[skip ci]`, so the steward does
  not run on that push. The steward never edits an entry carrying an
  `<!-- engine-week:... -->` mark and never writes into section 0a, 0b or 0c;
  rulings are a person's. NOW.md links to the doc and restates nothing from
  it.
- **mindmake.** Krish's decision, 2026-09-07: the "no history file" rule in
  `project-documentation/README.md` is replaced by
  `project-documentation/history/LOG.md`. Canon files `00_NORTH_STAR.md` and
  `01_CANON.md` are never edited by the steward; a contradiction with canon
  is reported, not resolved.
- **full-time.** `scripts/check-documentation.mjs` pins `asOf`; it moves in
  lockstep with `docs/product-state.json` and is on the allowlist for that
  reason alone.
- **fractionl-circle.** The archive is `docs/_archive/`; moves go there and
  the LOG records them with `archived` lines.
- **ai-harness.** The canon repository, added to the fleet 2026-09-08 so the
  canon is not exempt from the treatment it gives everyone else. Its
  current-state doc is `state/skill-registry.yaml`, which is machine-owned:
  the steward reads it and never writes it. `contract/` is the canon and is
  edited only through the harness steward's own proposals, never here. The
  registry's `reviewed` dates are the freshness signal for NOW.md; an expired
  date is reported as waiting on Krish, never bumped, because
  "review-date expiry opens a finding; it does not silently rewrite a skill".

## Writer ownership

The docs steward, canon sync and repository-administration publisher have disjoint territories:

| | Docs steward | Harness steward |
|---|---|---|
| Lives in | `ai-harness/docs/steward/` and `ai-harness/scripts/steward/` | `ai-harness/scripts/` |
| Owns | `NOW.md`, `docs/history/LOG.md`, banners on superseded docs | the text between the `krish-canon` markers in `AGENTS.md`, and the harness canon itself |
| Writes by | committing to `main` | opening a pull request |
| Never touches | `krish-canon`, `krish-repo-admin`, `krish-repo-context` regions; `docs/HARNESS_CONTEXT.md`; `.github/workflows/harness-repository-context.yml`; `.claude/hooks/harness-closeout.mjs`; `.claude/settings.json`; `docs/NORTH_STAR.md` | `NOW.md`, `docs/history/`, or anything outside its own markers |

A session is the third writer of `NOW.md`, and the first: it closes out its own work there before it ends. The steward reconciles after it; neither ever edits `docs/NORTH_STAR.md`, which changes only with Krish's ruling in the commit.

The separate repository-administration publisher owns `krish-repo-admin` in `AGENTS.md`, the complete generated `docs/HARNESS_CONTEXT.md`, its hash/budget and closeout check workflow, the closeout hook `.claude/hooks/harness-closeout.mjs`, and that hook's single entry in `.claude/settings.json`. An approved, hash-bound initial migration may thin `CLAUDE.md` to `@AGENTS.md` and compress duplicated bootstrap explanation while preserving specific rules. Subsequent runs preserve every unmanaged byte. New meaning comes from accepted central brain records; the docs steward may report a finding but must never rewrite or archive these surfaces, even with a regenerated hash.

The canon block is inside `AGENTS.md`, which is on the docs steward's markdown
allowlist. The steward must leave it alone: it is rendered from
`krishanraja/ai-harness` and carries the sha256 of its own body, so an edit is
detected as inbound drift and turned into a proposal against the canon. Editing
it here would open a proposal against a change nobody made.

## The central API path is off

`docs-steward-central.yml` is a second way to run this steward, prepared and never
switched on: `config/docs-steward-rollout.json` has `enabled: false`, and
`config/harness-jobs.json` lists the job as not enabled. The only live steward is the
nightly `docs-steward.yml` below. The central file has no schedule, and its three runs of
2026-10-18 are failures GitHub recorded on a push, with no job started. Its list of
repositories mirrors the administration publisher's and is not a list of what it can
draft: `scripts/steward/run-central.mjs` accepts only its own `TARGETS`. Do not start it
by hand; turning it on is Krish's approval, recorded in that rollout file.

## When it runs, and what runs when

The steward has two modes, because `anthropics/claude-code-action@v1` accepts
`schedule`, `workflow_dispatch` and the pull-request family, and refuses `push`
with "Unsupported event type: push".

| Trigger | What runs | Fatal? |
|---|---|---|
| Push to `main` | The digest, then the validator **without** `--strict`. Claude does not run. | Yes. A merge that breaks the schema, a section, a truth file, or commits a secret fails at the merge. |
| Nightly schedule | Everything: digest, strict validator (informational), Claude, then the strict validator as the hard gate. | Yes, on the way out. |
| `workflow_dispatch` | Same as nightly, or validate-only with `dry_run`. | Yes, unless `dry_run`. |

The push run drops `--strict` deliberately. Strict adds the head and `as_of`
checks, and a merge always leaves `NOW.md` one commit behind by definition. That
is the nightly run's work, not a broken merge. Failing on it would make every
merge red for a reason nobody can fix at merge time, which is precisely how the
push trigger came to be ignored.

So the steward reconciles once a day, not on every merge, and the push
trigger exists to catch a broken `NOW.md` immediately rather than to write one.
Since 2026-10-22 the session that made a change updates `NOW.md` in the same
pull request, so `NOW.md` is current at merge and the nightly run re-stamps it.
Say "closed out by each session, validated on every push, reconciled nightly"
in any prose that describes this; "reconciled on every push" is wrong. The
strict validator counts `NOW.md` current when no product commit landed after
the last commit that touched it; automation commits (`docs(steward)`,
`docs(harness)`, `docs(canon)`, `docs(closeout)`, `chore(heartbeat)`,
`chore(brain)`, `chore(audit)`) never make it stale.

Shipped 2026-09-07 with `push` in the trigger list and no mode split, which
failed every push for a day. The nightly runs succeeded throughout, so the only
symptom was a red mark per merge, which is the kind of defect that survives
longest: it costs nothing except the habit of trusting the light.

## What the steward never does

- Delete a file (except closeout notes the fold removes), rewrite the LOG, or
  edit anything in `docs/history/` other than to add a banner on arrival.
- Change prices, offers, ICP definitions, or commercial claims on its own
  judgement. Those come from `krishanraja/mindmake` canon
  (`project-documentation/00_NORTH_STAR.md`, `01_CANON.md`). If a repo doc
  contradicts canon, NOW.md says so and the run reports it.
- Touch source, tests, config, lockfiles, workflows, or secrets.
- Push to any branch but `main` (normal) or `steward/YYYY-MM-DD` (fallback).
- Merge its own fallback pull request. A fallback that a later steward run
  replaced is closed by `scripts/merge-bot-prs.mjs` (Ruling, Krish, 2026-10-28).
- Run longer than its budget to finish a repo. Report and stop.
