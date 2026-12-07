# The watchdog fails only on what it saw, 2026-12-07

## Krish's approval

**Approved.** Krish, 2026-12-07, in a cloud session: asked to build the internal audit's top items, he answered "yes". The audit named the red watchdog as item 2: internal-auditor scores ai-harness 6 of 10 with the critical finding "CI red on main", and that finding is the watchdog.

He activated the watchdog on 2026-10-23. Whether a route it could not observe should fail the run is still his decision; this change makes it warn by default and names the one line that makes it fail.

## What was true when he asked

Read on 2026-12-07 from the GitHub Actions API and the run's own retained report (`harness-watchdog-status-1` of run 47888889074):

- `harness-watchdog.yml` had failed every hourly run since 2026-11-14 18:17 UTC; the last green run was 17:05 that day. Each failed run printed `{"status":"unknown","central":"unknown","sources":"not-observed",...}` and then exited 1.
- No secret, token or permission was missing. The run's `GITHUB_TOKEN` read every workflow, run and file it needed: 12 of the 13 required central routes reported `healthy`.
- The thirteenth, `central-repository-administration`, reported `partial` with reason `repository-delivery-incomplete`. The administration report it reads (`state/repository-administration/latest.json`) has held the same rows since 2026-11-16: the pilot AEO-Engine's administration pull request (#63) held on a failing `verify` check (`awaiting-checks`), so 13 other repositories wait behind the pilots (`awaiting-pilots`), 1 is current and 3 are excluded.
- `sources not-observed` was not a fault. Since Krish's ruling of 2026-11-13 ("readers not required") no source route is required, so the required-sources group was empty and printed as `not-observed`.
- The script exited 1 on any status but `healthy`, so an incomplete delivery it observed and an outage it could not see read the same: red, every hour, for three weeks.

## What it moves

The North Star asks that no correction is needed twice and that Krish's hours go only to decisions. A check that is red for a reason nobody acts on teaches everyone to ignore red: the auditor marks ai-harness critical for it every day, and a real failure of a central route would look exactly like the noise. After this, red on the watchdog means a required route was seen to fail, and the held fleet delivery is named in words where someone can act on it.

## What a person will see

- A watchdog run goes red only when a required route was seen to fail, go stale, overrun or stop (`failed`, `stale`, `overlong`, `missing`, `never-started`), with one error annotation per route that names it and its reason.
- When it could not observe a route, or observed one only in part, the run stays green with a warning annotation for each such route, for example `central-repository-administration is partial (repository-delivery-incomplete); not delivered: awaiting-checks: AEO-Engine #63; awaiting-pilots: 13 repositories`, and the same lines head the step summary under **Unknown, not healthy**.
- The report's `status` is still `unknown`, never `healthy`, and Control Center's harness tile still reads it as degraded (`required_route_unverified`), because it judges the jobs in the report, not the run's colour.
- The artifact carries a new `verdict` object (`level`, `unknown_policy`, `exit_code`, `degraded`, `unobserved`) and, on the administration route, the repositories not delivered with their states.
- Required sources read `none-required` instead of `not-observed` when no source is required.

## Change

1. `scripts/harness-watchdog.mjs`: a new `watchdogVerdict` sorts each required route that is not healthy into degraded (seen to go wrong) or unobserved (could not see, or saw only part), and sets the exit code: 1 for degraded, 0 for unobserved unless the policy is `fail`. `watchdogAnnotations` writes the `::error` and `::warning` lines; `watchdogSummary` leads with the verdict. A route left unread because the main revision could not be read now names the sanitized API code (for example `github-api-http-401`). The administration route lists the repositories not delivered, by name, state and pull request number only.
2. `.github/workflows/harness-watchdog.yml`: the observation step carries `WATCHDOG_UNKNOWN: warn`. **To make unknown fail the run, Krish changes that one line to `WATCHDOG_UNKNOWN: fail`.** The last step is renamed "Fail on observed degradation" and still fails the job whenever the observer exits non-zero.
3. `scripts/test-harness-watchdog.mjs`: an observed failure, a stale run and a job that never started fail; the production shape (pilot held, fleet waiting), a 403 and a missing token warn, exit 0 and name the route and reason; the `fail` policy fails; a newline in a reason cannot forge an annotation; the workflow's default is `warn`.

## What it does not change

- What the watchdog reads, its permissions (`contents: read`, `actions: read`), its schedule at :17 and Control Center's clock. It still reads GET only and copies no body or error text.
- How each route is judged. A partial or inaccessible route is still not healthy, and the report's overall status is computed exactly as before.
- The held delivery itself. AEO-Engine #63 failing `verify` is a real fleet problem and is now named in the warning; fixing it is that repository's work, not this change's.
- A manifest the script cannot validate still fails the run: that is a defect in this repository, not a source it could not see.
- Notification delivery stays disabled.
