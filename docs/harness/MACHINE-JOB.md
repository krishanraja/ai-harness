# Inspecting a release and recovering a machine

## Start with the saved evidence

From the harness checkout, use Node 24 and a Git history that includes the approved source. These checks read local evidence. They do not call a client, change files or contact a machine.

```sh
node scripts/render-current-state.mjs --status
node scripts/render-current-state.mjs --status --case verification-trigger-005
```

Read the outcome, the attempted skill loads and the next check first. Follow the case ID to the original report. An observation has to be linked to a proposal and an explicit ruling before it can become a learned correction. A correct skill hash proves which bytes were recorded at installation. Only a client run can show which skill loaded. A successful sync can coexist with a failed route and an unknown weekly count.

| Status exit | Operator action |
|---|---|
| `1` failed | Retain the failure. Compare the affected client with its adjacent controls. |
| `2` invalid | Preserve the originals. Inspect the named source, client and release for conflicts. |
| `3` incomplete | Check missing history, clocks and manual surfaces with their owners. |
| `0` passed | Read the coverage and scope before relying on the result. |

Add `--json` to either command for a script. `--check` alone tests whether `CURRENT.md` matches the saved snapshot. It can succeed while routing is broken. Running without flags **rewrites** that page.

The machine operator owns installations and client evidence. The ledger owner decides whether to accept a correction. The commands for installing, scheduling, uploading and recovery below concern authorised machine work. Never use a sync or recovery script for read-only inspection.

## After a release

Work from an up-to-date checkout with the tagged commit in its history. Treat each row as a separate question.

| Question | Evidence and action |
|---|---|
| What shipped? | Match the release tag and the downloaded manifest's source commit. Verify every asset listed in `SHA256SUMS.txt` and the manifest digest in `state/skill-registry.yaml`. Stop on any disagreement. |
| Is registration complete? | Check `latest_approved_release`, its changed skills and both previous release records. Run `node scripts/validate-release-coherence.mjs` and `node scripts/render-current-state.mjs --check`. Preserve any missing or conflicting records for the release owner. |
| What reached this PC? | Look for a matching installation receipt and file hashes per client. An older installation, a heartbeat alone or an awaiting state leaves the new install unverified. Check the adapter and client version independently. |
| Did the correction hold? | Inspect the new client report against its own sheet. Retain the previous failure. Until the client is measured, mark the new result unknown. A passing client cannot clear another client's failure. |
| Can the week be counted? | Check `node scripts/inspect-miner.mjs` and `node scripts/north-star.mjs`. Follow [missing-week recovery](#recover-a-missing-week) if any source lacks coverage. |

For the Codex post-fix route, use the [21 December baseline](../../state/canaries/v2026.12.12.2-codex-current.json). On that release, `verification-trigger-005` loaded `verification-loop` once in three attempts. Inspect the [controls](#compare-one-case-without-changing-evidence) on the new release. Record the release, surface, run ID, attempt order and observed reads for each side. Use `--compare` only within the same release and installation. A changed sheet or package requires separate results.

Repository helpers follow their own distribution path. Check copies of `scripts/codex_thread.mjs` through the [fleet comparison](../../scripts/codex-thread-copies.mjs) before relying on the path fix elsewhere. A harness release cannot update another repository's copy.

## The three surfaces on LORIMER

| Surface id | Target |
|---|---|
| `claude-code-user` | `C:\Users\krish\.claude\skills` |
| `cursor-primary` | `C:\Users\krish\.cursor\skills` |
| `codex-current` | `C:\Users\krish\.codex\skills` |

SURFACE carries one managed surface, `codex-surface-07a67cda9f99`, at
`C:\Users\krish\.codex\skills`. Claude or Cursor directories may also exist on that
machine, but their presence neither changes host identity nor expands this job's
authority: the SURFACE runner still manages Codex only.

`C:\Users\krish\.cursor\skills-cursor` is Cursor's own product surface. It is not
ours and is never a target.

## Parameters, exactly

`scripts/Install-HarnessRelease.ps1`:

| Name | Required | Note |
|---|---|---|
| `-ManifestPath` | yes | the release JSON |
| `-TargetSkillsDirectory` | yes | **not** `-Target` |
| `-SurfaceId` | yes | must match `^[a-z0-9][a-z0-9-]*$` |
| `-ArtifactsDirectory` | no | where the downloaded assets are |
| `-BackupRoot` | no | defaults beside the target |
| `-ExpectedDeploymentRecordPath` | no | see below, this one matters |
| `-ReconciliationRecordPath` | no | required to replace unreconciled drift |
| `-Skills` | no | limit to named skills |
| `-Apply` | no | **plan mode is omitting this.** There is no `-WhatIf` |

## Plan from a verified baseline

For an existing installation, set `$expected` to the full path of the last verified `deployment-record.json` for this surface and target. Look inside the surface's backup directory. Check its release, source and skill hashes against the previously installed manifest. A newer folder may be an interrupted attempt, a partial selection or a different release. Stop if the record is unreadable or mismatched. Keep all copies.

Use the candidate manifest and matching artifacts for the plan. Omitting the previous record prevents recognition of a known baseline.

```powershell
.\scripts\Install-HarnessRelease.ps1 `
  -ManifestPath  $manifest `
  -TargetSkillsDirectory $target `
  -SurfaceId     $surfaceId `
  -ArtifactsDirectory $artifacts `
  -ExpectedDeploymentRecordPath $expected
```

Review every row. An existing skill must be exact, match the recorded baseline or have an explicit reconciliation tied to the two hashes, surface, target and candidate. Preserve and resolve unknown edits with the owner. Only an authorised clean plan should be repeated with `-Apply`. A partial selection cannot certify an entire client.

### Interrupted install or rollback

1. Stop other writers. Preserve the original target, artifacts, manifest, deployment records and backup directories. Check the last complete record against the installed source. Keep any late edits separately with hashes.
2. A caught failure attempts to restore the prior folders. Check `<backup>/<surface>/<release-session>/_interrupted/` for replacements displaced during recovery. If rollback reports a conflict, compare both trees before changing anything. A hard exit can leave a mix of prior and exact skills without a new receipt.
3. Plan again using the same manifest and prior complete record. A surviving exact skill needs no replacement. Investigate a missing target against its prior backup and stop on unexplained drift. After authorised recovery, check **every** file and the new receipt. Repeating a complete, exact install with its matching receipt should change zero skills.
4. To return to an earlier release, use the original verified artifacts and manifest for that release. Plan against the verified **currently installed** baseline, protect all edits, obtain the normal rollback ruling and recheck byte parity and client behaviour. Never overwrite a directory from an arbitrary backup.

## Verifying parity

Do not use `scripts/Get-SkillSurfaceAudit.ps1` for this. It takes `-Root`, not
`-Path`, and it is the wrong tool regardless: it audits five hard-coded surfaces
including `C:\Users\krish\.agents\skills`, emits no aggregate and no file count,
and writes into `state\`, which dirties the repository checkout.

Verify against the manifest directly. The per-skill hashes in the deployment
record are the parity contract, and the full-tree aggregate is a second check
over the same bytes.

## The aggregate, and how to compare it

The algorithm is `sha256-path-nul-file-sha256-ordinal-v1`, defined by
`Get-DirectoryArtifactSha256` in `scripts/Install-HarnessRelease.ps1`. That
function is the authority.

For each file: a record string of the portable relative path, one NUL
**character**, and the file's SHA-256 as **uppercase hex**. Records ordinal
sorted, joined with a newline, UTF-8 encoded, hashed once.

`scripts/reconcile-surface.mjs` reimplements it so a Linux job can compare a
surface from anywhere, and `scripts/check-aggregate.mjs` holds the two together
on every push. That guard exists because the first reimplementation was wrong:
it used raw digest bytes instead of hex and no separator between records,
producing a stable, plausible, entirely different number. It was handed to two
Windows hosts as a cross-check, disagreed with both, and I concluded the trees
differed. They did not. Four surfaces agreed with each other and with the release
artifacts. Only the cloud side was wrong.

If a host's aggregate ever disagrees with the cloud's again, suspect the cloud
first and check the per-skill hashes, which name the file.

Attested value for `v2026.09.08.1` (source `cb738af1`), 139 files, agreed by the
release artifacts before install and by all four client surfaces after:

```
F7C08490BFC2F5A25C6669C614E0618180A1D37B6983450E7CCE5DC45A2B4441
```

## Canaries

Byte parity says the right files are on disk. It does not say the client can
reach them, and those are different failures. `v2026.09.08.1` installed with
perfect byte parity on four surfaces while the Video Engine launcher could not
launch at all, because the release carried `allow_implicit_invocation: false`.

Canaries are the instrument for trigger behaviour, as of Krish's ruling on
2026-09-08. The trigger eval harness that used to answer this question was
retired the same day; `contract/canary-contract.md` says why.

Request the approved sheet for the client you are checking. The example uses the default `codex-current`. Substitute `claude-code-user`, `cursor-primary` or the registered secondary ID as appropriate.

```
node scripts/canaries.mjs --sheet --surface codex-current
```

It names the skills, the exact messages, and which results are load-bearing.
Send each as the **first message in a fresh task**. Record what happened, not
what should have happened, using only these four outcomes:

| Outcome | Meaning |
|---|---|
| `fired` | The skill loaded and ran |
| `not-fired` | Nothing loaded |
| `wrong-skill` | A different skill loaded; name it |
| `unreachable` | Absent from the client's catalog, or the client refused |

`not-fired` and `unreachable` look identical from the outside and mean opposite
things. Keeping them apart is the whole reason the 2026-09-08 defect is
findable at all.

**Run the positive canaries. They are the only ones that prove anything.** On
SURFACE both negative canaries for `video-engine` passed while the positive
failed, and they passed because the skill could not fire at all. A skill that
cannot fire also cannot fire wrongly, so every negative there was vacuous and
read as health.

For routing changes, check `node scripts/render.mjs --check` before building. Review a Codex instruction change in both `contract/templates/adapter-codex.md` and its output `adapters/codex/AGENTS.md`. The skill archive contains the skill only. Check which adapter, client version and catalog were actually loaded before interpreting a fresh run.

### Compare one case without changing evidence

Use the message in `node scripts/canaries.mjs --sheet`. For the post-fix check, compare `verification-trigger-005` with positive `verification-trigger-001` and negative `verification-trigger-013`. Inspect the separate collision with `krish-build` using `--status --case verification-trigger-025`. It is outside this release sheet. Keep it unmeasured until directly observed. Do not add extra cases to the release submission.

Use separate fresh tasks on the same client for each authorised test. A general principles read alone misses the required post-fix check. Keep wrong and successful reads in order. The machine retries a mismatch twice. Two matching attempts out of three are required. A negative without a passing positive is void. A focused status shows the case first. The exit code still covers the release, so a matching control can accompany an overall failure.

If a later, separately authorised run already produced a full submission, keep it in its own private directory. Compare it locally against the saved failure without starting a client, writing a report or changing citations.

```sh
node scripts/render-current-state.mjs --status --case verification-trigger-005 --compare "/private/run-copy"
```

Use a private copy of a completed diagnostic run on the same host. Keep the directory layout. For Codex the comparison reads three files.

| File | Check |
|---|---|
| `run.json` | Original machine record, matching release, run order, parity, rollback location, gap list and digests. |
| `canary-submission-codex-current.json` | Original input, with the exact bytes the runner hashed. |
| `canary-records/<release>-codex-current.json` | Recorded output, including the verdict recomputed from the original attempts. |

The run directory is normally under `.scratch/ai-harness/machine-sync` in the user profile. Keep paths, logs and notes on the machine. The comparison opens only the fixed filenames above. If only the original input exists, pass that file directly to `--compare`. This checks the sheet and chronology and labels the result **Submission only**. A generated report cannot stand in for the submitted input. Missing, ambiguous or conflicting files in directory mode stop the comparison.

Read the saved result first. **FOLLOW-UP** shows what the new submission declares for the same skill, including misses within a majority and any gaps on the controls. Check the full sheet verdict as well. Exit 1 keeps the release failure open even if a later attempt matched. Exit 2 means the evidence cannot be compared. Preserve the original report and the entire diagnostic folder, or the later submission if that is all you have. Check the client, run order, sheet and manifest. Add `--json` to include the submitted file digest.

The comparison requires a complete checkout, the same approved release, a verified installation receipt and a later machine run on the failed surface. A different candidate tree needs separate testing. Never label a local patch with the published manifest. A submitted file alone cannot prove live origin. Keep any focused three-case notes or out-of-sheet collision results separate. A saved machine report must agree with its original run. A manual Cursor receipt can still fill the manual gap.

For a diagnostic folder the files must also match each other and the same recorded installation. The check covers the selected client's observations. It cannot authenticate the machine or establish what is on disk now. Before interpreting the result, confirm the active adapter, client version, skill root and release on the affected machine. Keep a separate record of the operator and date. Automatic installations use the host's own skills and backup roots. Resolve any custom root separately. Use the deployment record and matching machine rollback directory to identify a backup. A registry rollback pointer can belong to an older release.

Use the reported observation ID to locate its exact record in `state/observations/` and any linked review in `brain/reviews.jsonl`. Check the matching owner proof in `brain/acceptances.jsonl`. A proposal or an unlinked record gives no authority to change the skill.

Inspect a saved result using its release and surface, for example

```sh
node scripts/canaries.mjs --verify state/canaries/v2026.12.12.2-codex-current.json --release v2026.12.12.2 --surface codex-current
```

The original pre-fingerprint reports for `v2026.12.12.2` can be checked against their recorded machine run. Preserve them. Do not resubmit them as fresh client work.

### Record or resume a run

Keep a separate private submission for each client, away from `state/`. The approved release uses its own committed evaluations, adapters and prior case history. If source history is unavailable, recover that revision before recording. Other release IDs are previews. Use the release, sheet and manifest fingerprints from `--sheet-json`. Include the actual requester, runner and date. For each case and each retry keep the outcome, a short non-sensitive note and `loaded_skills` in observed order. Use an empty list if nothing loaded. A Codex guard read can be marked `target_guard_read` only when followed by the recorded neighbouring owner. Unsupported explicit UI invocation and unobserved downstream activation remain gaps.

For each retried case, include `attempts` with three flat result objects and the same ID in observation order, `attempt_count` of 3 and the recomputed `passing_attempt_count`. Copy the first outcome matching the majority and its ordered reads to the parent. If a negative fails with a forbidden load, retain that load even when a timeout came first. Preserve the saved case and private submission unchanged.

Run the read-only check first. To rehearse writing a complete new submission, choose a fresh private directory outside the checkout.

```sh
node scripts/canaries.mjs --verify <submission.json>
node scripts/canaries.mjs --record <submission.json> --out-dir <private-directory>
```

These canary commands exit `1` for a failed test, `2` for invalid evidence or a recording conflict, and `0` for a valid result without a failure. Read the label. **PARTIAL still has gaps.** A valid failure is retained when recorded. Omitting `--out-dir` writes repository evidence and citations. Reserve that for the authorised evidence workflow. An exact replay is safe. A different result for the same filename must stay separate for review.

For an interrupted Claude run, check the **original submission** with its original UTC run directory ID. The following command is read-only.

```sh
node scripts/canaries.mjs --verify-interrupted <submission.json> --run-id <YYYYMMDDTHHMMSSZ>
```

If the approved source is unavailable, keep the original and repeat the same read-only check in a full local checkout containing the approved commit. A shallow copy can describe a saved failure. It cannot authorise recovery from the visible files alone.

Recovery copies a verified Claude submission into a fresh directory without rewriting its JSON. The new submission digest must match the original, including the exact timestamp spelling. A pre-existing destination stops the copy. Keep both directories and check the conflict before retrying.

Confirm the recorded manifest, machine ID, surface, release, run times and file hashes before any authorised recovery. An old submission without fingerprints, an unreadable file or an expired run needs a fresh observation. Do not edit it to pass. Preserve both copies of any conflict. If `.canary-record.lock` survives, confirm the writer stopped, copy the complete evidence aside, compare the ledger with the last verified copy and quarantine the abandoned lock before an exact replay. Never delete another writer's lock or append through a damaged ledger.

### Missing jobs and stale clocks

Inspect the required scheduled job by name and compare its last attempted run with its last success. A complete due run that skipped or omitted the required job needs the workflow owner. Incomplete job lists remain unverified. The operating view flags sync evidence older than 48 hours. The watchdog separately uses its per-job schedule and grace, including 96 hours for optional machine sync and 216 hours for optional mining and vault deposit. Keep the failed interval and verify a later eligible success.

## Recover a missing week

The LORIMER operator owns the private Codex and Claude Code state. Observation intake owns the committed receipts. The taste ledger owner supplies the weekly total and distinct repeat records. An observation never authorises a rule. The named ruling remains a separate step.

1. Run `node scripts/inspect-miner.mjs` from a clean, complete checkout. Save the revision and job time. The command reads the committed ledger, checkpoints and job record at one local Git commit. It makes no remote request, reads no transcript and calls no extractor. A blocked job tells you what stage failed. The original error can cover several causes.
2. If needed, inspect a **private copy** made on the machine with the writer stopped. Leave the originals in `%LOCALAPPDATA%\krish-harness\session-miner`. Copy `pending-<source>.json` and `cursor-<source>.json` for `codex` and `claude-code` when present, keeping their names. Retain any sibling `.pending` file or `miner-<source>.lock` directory in the copy. Store it outside the repository. No transcript, names list or credential belongs in this copy.
3. Run `node scripts/inspect-miner.mjs --state "/private/copy"`. Add `--json` for a structured summary. Keep the originals and the revision used for comparison. A result of `0` means both supplied receipt sets match at this revision and the week has coverage. `1` means blocked, `2` means invalid and `3` means incomplete. A missing private file alone says nothing about an earlier batch.

| Result | Recovery |
|---|---|
| Missing or partial | Compare intake at the pinned revision. A late receipt can arrive between checks. At the next authorised run, only genuinely missing records may be sent, once each. The whole batch must match a new pinned read before progress advances. |
| Batch or ledger conflict | Keep both versions isolated. Reconcile the event identity, content, client and occurrence date with the owner. A second interpretation cannot displace the first by retrying. |
| Changed or interrupted | Check the active writer. Retain cursor, plan, pending files, locks, temporary siblings and any intervening edits. Work from verified copies. Restore only the missing or damaged copy, then repeat the inspection. |
| Legacy | The original file recorded line numbers without content fingerprints. The inspector can match delivery. It cannot establish source continuity. Preserve the batch. Review the affected interval from its prior position in a separate private directory with the operator before a fresh authorised run. Never hand-advance the cursor. |
| Deferred or backlog | Keep the outstanding source intact. Restore the original deferred lines if removed or replaced. A later pass can process the remainder. A completed prefix cannot cover the waiting suffix. |
| Matched | Check the same receipts against current main at the next authorised run. The inspector never submits, acknowledges, deletes or moves private state. Run the inspection again after recovery and verify a second ordinary cycle. |

`mine-sessions.mjs --dry-run` can use an extractor and save a private plan. With a pending batch it leaves that batch untouched. A plan is bound to its source, position, exclusions and route. Changed inputs require a new review. A private cursor stores fingerprints of processed and deferred records. They detect accidental changes and cannot authenticate an owner. Retain a pre-upgrade copy with the prior script if reverting. Never feed new cursor metadata to an old writer or erase pending work to make a retry pass.

Cross-check with `node scripts/north-star.mjs` and `node scripts/scoreboard.mjs --json` in the same clean checkout. These two readers use working files. They cannot see pending private evidence. Keep the week open if a private copy reveals a missing in-week event. A verified weekly reading needs the taste receipt and its unique repeats, observations from both active local clients during the closed UTC week, matched historical checkpoint references and a healthy post-close job. A quiet client without evidence remains unknown. The retired cloud reader stays off. The weekly number counts repeats. The rate uses a separate 28-day window ending on the last closed Sunday. A late arrival belongs to its occurrence day, and historical readings use only the evidence available at the time.

## Automatic machine reconciliation

`scripts/Invoke-HarnessSync.ps1` performs this procedure without making a
governance decision. It identifies LORIMER or SURFACE from the computer name and
the exact owned roots above. Any other shape is ambiguous and stops. It never
targets Cursor's `skills-cursor` product surface or the inert `.agents` catalog.

On a new approved release it:

1. Uses authenticated GitHub REST endpoints to find and download the latest
   immutable `harness-v*` release.
2. Verifies every downloaded asset against `SHA256SUMS.txt`.
3. Orders deployment records by release version and run timestamp and passes the selected record as
   `-ExpectedDeploymentRecordPath`.
4. Plans every owned surface without `-Apply`, applies only a clean plan, and
   leaves any surface with unknown drift untouched.
5. Verifies every per-skill hash and the full tree aggregate directly against
   the release manifest.
6. Runs observable canaries on clients with a supported headless interface and
   records failures without converting them into success.
7. Commits machine evidence to a named branch and opens a pull request. The
   machine task never pushes to `main`.
8. Sends a repository dispatch heartbeat. The cloud workflow records that clock
   in `state/heartbeats.json`, where the harness audit treats 48 hours of silence
   as an outage.

Every night `node scripts/register-release.mjs --reconcile-deployments` moves the
register to the newest install each client can prove. A newer release is often
registered between an install and that night's run. The script then reads the older
release's approval from the commit that registered it, runs the same checks, records
the install and leaves the client waiting for the latest release. An older receipt it
cannot prove is named in the log and passed over. A receipt for the latest release
that it cannot prove still stops the run and leaves the register unchanged. For an
older release, an install made before the recorded one is not taken.

When every surface reports the latest release, the regular sync still downloads and verifies the artifacts and compares the full installed trees. That path can send a heartbeat without a new installation or client test. Skipped canaries, manual requirements and partial results stay visible. Even `-NoPullRequest` and `-NoHeartbeat` do not make the full job a read-only inspection.

Register or repair the daily task from an interactive PowerShell session:

```powershell
pwsh -NoProfile -File .\scripts\Invoke-HarnessSync.ps1 -RegisterScheduledTask
```

It registers `Mindmake AI Harness Sync` for 08:30 local time under the current
user, with wake and network requirements, battery execution allowed and a
four-hour limit. Run it by hand with:

```powershell
Start-ScheduledTask -TaskName 'Mindmake AI Harness Sync'
```

Then inspect the operating-system result, not merely the registration:

```powershell
Get-ScheduledTaskInfo -TaskName 'Mindmake AI Harness Sync'
```

The task uses the signed-in user's existing GitHub and client credentials. It
does not store a token in its action, arguments, working directory, or reports.

Cursor remains manual for canaries. Cursor has no supported headless client
that exposes skill invocation as observable output, so the automatic job records
that surface as `manual-required` instead of pretending a result. Installation
and byte parity remain automatic.

## Supervised upload for two cloud surfaces

The release inventory tracks four cloud catalogs. The following procedure covers only `claude-cloud` and `perplexity-cloud`. The secondary Claude account and Codex cloud have separate paths. None of these inventory checks measures a client's routing.

`claude-cloud` and `perplexity-cloud` have no API for the personal skill
catalogue, and the architecture document is right that browser automation is
too UI-dependent to be the unattended production updater. So it is not one.

**Ruling (Krish, 2026-09-09): no phone, no hosted browser, no approval page.**
He sits at LORIMER and exposes his own signed-in browser when an upload is due.
His presence at the machine is the approval, which is the supervised session the
architecture document already permits.

Open your own Chrome, already signed in, with a debugging port and a profile
that is not your daily one:

```
chrome.exe --remote-debugging-port=9222 --user-data-dir=C:\Users\krish\.harness-browser
```

Then, from the harness checkout:

```
node scripts/cloud-upload.mjs --check --surface claude-cloud
```

It connects to that browser, borrows a tab, confirms the session is signed in,
reads the catalogue, and writes `state/cloud-checks/claude-cloud.json`. It never
launches a browser, never creates a profile, never sees a cookie or a token, and
never takes a screenshot, because an image of a signed-in page carries the
session.

`--check` is the first thing to run after any change to those pages, and
`--upload` refuses unless a check has passed for that surface within fourteen
days. The selectors in `SURFACES` were written from the published shape of those
pages and have never been run against them, so `verified` is null for both and
the gate is closed until a real `--check` opens it.

If a selector matches nothing, the run stops and records `unmeasurable` with the
url and the selector name. It does not guess, and an empty catalogue and a
changed page look identical from the outside, so it refuses rather than
reporting zero.

Removing a previous catalogue entry is a deletion. It needs its own named
approval and this script never does it.

## Known gaps on the machines

- **Codex discovery depends on the client version.** Older clients have reported shortened descriptions. [Codex CLI documentation](https://developers.openai.com/codex/skills/) says versions from 0.176.0 omit descriptions from the initial list by default. Check actual reads on the affected version. The release packages contain skills. A local change to the Codex adapter needs its own delivery check.
- **The Video Engine cannot run under Codex on LORIMER.** It launches, then
  reports no Node 24 available. The engine contract pins Node 24; the host has
  a different one. Pre-existing, unrelated to the trigger.
