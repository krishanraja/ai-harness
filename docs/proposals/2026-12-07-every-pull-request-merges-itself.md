# Every pull request merges itself, in every repository, 2026-12-07

## Krish's approval

**Ruled.** Krish, 2026-12-07, in a cloud session: "why are all recent PRs not auto merging? I want ALL PRs in ALL sessions to merge automatically", then "across ALL repos".

## What was true when he asked

Read on 2026-12-07 through GitHub's search API (`is:pr is:open user:krishanraja`) and internal-auditor's `pr-triage.yml` run logs, these 29 open pull requests were held. The merger ran green every hour and merged none of them, each for a reason its own rules gave:

- Red checks (13): the branch sweep copies the auditor opens in fractionl-pulse, full-time, heartside, legibility and personal-contentarchives failed `closeout`, because those pull requests carry no closeout note and no `Closeout: not needed` line. content-engine's Sunday ideas runs failed `verify`: the run wrote a `queue.json` that is not valid JSON.
- Conflicts (4): older Sunday ideas runs for a week a newer run already covers.
- No check ran (4): dothinkdo-skills, higgsfield-generator, mindmake-kits and music-watcher run no CI on a pull request, and the merger refused to merge with nothing proving the change works.
- Labelled `needs-krish` (4): fix queue pull requests in mindmake and ctrl, labelled when they were first red, and held by the label even after.
- In ai-harness: three drafts and #340, the approved taste rules, which the judge panel holds with changes requested and whose merge makes his rules public.

## What it moves

The harness's North Star is that a session does its work and Krish only decides. A green pull request that waits for his hand is work he has to do that a rule could do, and across the fleet it was 29 of them on one day. Each one merged is a fix or a feature that reaches the venture it was made for the same day, instead of sitting until he notices it.

## What a person will see

Krish sees no open pull request older than an hour that is green, and none waiting on him that only needed a merge. Anything that still waits is red, conflicted, a draft, labelled `keep`, or one whose merge publishes, sends, posts or spends, and the auditor's hourly run log names each with why.

## Change

1. The operating contract's Authority section: the merger's terms drop the `needs-krish` hold, merge a pull request on which no check runs once its head has been quiet 30 minutes, and close an older Sunday ideas run a newer one replaces, as it already does for docs steward runs and canon syncs.
2. The canon block's standing exception now says what is true across the fleet: every pull request Krish or his bots open, in every repository, merges itself once it is not a draft, carries no `keep` label, has no conflict and nothing on it failed or is still running, ai-harness's judge panel included there; a merge that would publish, send, post or spend stays his decision.
3. The fix queue sentence in the same Authority item says a `needs-krish` label is for his sight, and that once a fix meets the merger's terms the merger merges it, so the two sentences no longer contradict. A session reading only the canon used to learn that only ai-harness merges itself.

internal-auditor carries the code: `src/prTriage.ts` (the rules) and `src/fixes.ts` (its branch sweep pull requests say `Closeout: not needed, ...`, so they pass `closeout`).

## What it does not change

- A red check, a conflict, a draft, a `keep` label or a docs steward fallback still holds a pull request. Merging red work would turn a repository's main red. `keep` is the hold Krish applies by hand, and it stays.
  (Superseded in part on 2026-12-28: one that conflicts gets a fix issue, and the session note check alone no longer holds one that brings an exact copy of a file ai-harness approved, within the bounds in docs/proposals/2026-12-28-merging-terms-return.md. The operating contract's Authority section is current.)
- A pull request on which no check runs merges only after its head has been quiet 30 minutes. That is weaker evidence than a green check, and it is the cost Krish chose: the four repositories it covers (dothinkdo-skills, higgsfield-generator, mindmake-kits, music-watcher) run no CI at all, so the alternative was that their pull requests never merge.
- A fork's pull request, or one a person other than Krish or his bots opened, is never merged.
- ai-harness keeps its own merge bot and judge panel.
- Merging stays the only thing approved here. A pull request whose merge publishes, sends, posts or spends (ai-harness #340 publishes his taste rules in a public repository) is still his decision through that pull request.
