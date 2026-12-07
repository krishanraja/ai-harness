# Every pull request merges itself, in every repository, 2026-12-07

## Krish's approval

**Ruled.** Krish, 2026-12-07, in a cloud session: "why are all recent PRs not auto merging? I want ALL PRs in ALL sessions to merge automatically", then "across ALL repos".

## What was true when he asked

On 2026-12-07 there were 31 open pull requests across his repositories. internal-auditor's central merger (`pr-triage.yml`, hourly) ran green every hour and merged none of them, each for a reason its own rules gave:

- Red checks (13): the branch sweep copies the auditor opens in fractionl-pulse, full-time, heartside, legibility and personal-contentarchives failed `closeout`, because those pull requests carry no closeout note and no `Closeout: not needed` line. content-engine's Sunday ideas runs failed `verify`: the run wrote a `queue.json` that is not valid JSON.
- Conflicts (4): older Sunday ideas runs for a week a newer run already covers.
- No check ran (4): dothinkdo-skills, higgsfield-generator, mindmake-kits and music-watcher run no CI on a pull request, and the merger refused to merge with nothing proving the change works.
- Labelled `needs-krish` (4): fix queue pull requests in mindmake and ctrl, labelled when they were first red, and held by the label even after.
- In ai-harness: three drafts and #340, the approved taste rules, which the judge panel holds with changes requested and whose merge makes his rules public.

## Change

1. The operating contract's Authority section: the merger's terms drop the `needs-krish` hold, merge a pull request on which no check runs once its head has been quiet 30 minutes, and close an older Sunday ideas run a newer one replaces, as it already does for docs steward runs and canon syncs.
2. The canon block's standing exception now says what is true across the fleet: every pull request Krish or his bots open, in every repository, merges itself once nothing on it failed or is still running and it has no conflict, ai-harness's judge panel included there. A session reading only the canon used to learn that only ai-harness merges itself.

internal-auditor carries the code: `src/prTriage.ts` (the rules) and `src/fixes.ts` (its branch sweep pull requests say `Closeout: not needed, ...`, so they pass `closeout`).

## What it does not change

- A red check, a conflict, a draft, a `keep` label or a docs steward fallback still holds a pull request. Merging red work would turn a repository's main red.
- A fork's pull request, or one a person other than Krish or his bots opened, is never merged.
- ai-harness keeps its own merge bot and judge panel.
- Merging stays the only thing approved here. A pull request whose merge publishes, sends, posts or spends (ai-harness #340 publishes his taste rules in a public repository) is still his decision through that pull request.
