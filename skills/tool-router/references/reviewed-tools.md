# Outside tools already reviewed

Read this before you evaluate, install or recommend an outside tool, plugin, skill pack or public code project. If the tool is listed, a review already exists: open it, and build on it.

**The tool as it is today outranks every row here.** A verdict is about the version that was read on that date, and nothing more. So look up the tool's current version first. Then tell Krish the date of the review, the version it read, the current version, and the verdict. If the tool has changed, say that the verdict is about an older version, and review what changed. This follows the operating contract's rule "Prefer live state for current operational facts" and replaces no part of it. A listed verdict is not permission to install, buy or run anything.

The review is the record; this list only finds it. If the two disagree, the review is right and the row is corrected. The tool's full name, the evidence and each repository's own reasons are in the review. No row says what was learned from a tool. Krish asked for this list on 26 December 2026; why it is written this way is in `docs/proposals/2026-12-26-reviewed-tools-register.md`.

| The tool, by what it does | Reviewed | Version read | Verdict on that version | Where the review is | Row |
|---|---|---|---|---|---|
| A public project that adds advertising audits, planning and launch skills to Claude Code for about twelve ad platforms | 15 November 2026, in three repositories separately | commit `fc3908e` of 17 October 2026 | Do not install it, in all three | `krishanraja/growth-heartside` `docs/audits/2026-11-15-hyperframes-and-claude-ads.md`; `krishanraja/growth-makeyourmindup` `docs/reviews/2026-11-15-hyperframes-and-claude-ads.md`; `krishanraja/growth-full-time` `docs/CLAUDE-ADS.md` | replaced by the review of 26 December 2026, which kept the verdict |
| The same advertising project, since renamed | 26 December 2026, by a planning session that read the code and did not run it | version 3.0.0 of 2 December 2026 | Still do not install it | this repository, `docs/proposals/2026-12-26-reviewed-tools-register.md`, "The reading of 26 December" | current |
| A public project that renders motion graphics and video from web pages | 15 November 2026, in two repositories separately | commit `490199c` of 15 November 2026 | The verdicts differ, so read the review for the repository you are in | `krishanraja/growth-heartside` `docs/audits/2026-11-15-hyperframes-and-claude-ads.md`; `krishanraja/growth-makeyourmindup` `docs/reviews/2026-11-15-hyperframes-and-claude-ads.md` | current |
| A public search engine over design examples, colours and fonts | 7 August 2026 | commit `abb7f2f`, version 2.14.1 | Only its pinned local search is used, through the `design-intelligence-search` skill; do not install the rest | this repository, `state/history/import-review-ui-ux-pro-max-2026-08-07.md` | current |
| A public skill that searches a directory of skills and installs what fits, with the command line tool it calls | 27 December 2026 | commit `cf40f6e` of 23 December 2026, version 1.12.2 | Do not install it; a session searches the same directory without it, by `references/public-skill-search.md` | this repository, `docs/proposals/2026-12-27-public-skill-search.md` (the record of the review, whole) and `state/skill-search/reviews.jsonl`; what was not read is named in both | current |

A single public skill that a session read has no row here. Its verdict is one line in `state/skill-search/reviews.jsonl` in this repository, and `scripts/skill-search.mjs` shows that verdict beside the skill's name.

## Add or change a row

A row reaches this list only in a pull request, which this repository's checks and judge panel read before it merges. No session writes to it any other way. Propose the row when the review itself is finished and saved in the repository it was done for: what the tool does, the date, the version read, a verdict of one short sentence, and a path any session can open.

When a tool is read again, add a new row and mark it "current". Keep the old row as it was and change only its last cell, to "replaced by the review of" and the new date. Nothing is deleted, and one row for a tool is current at a time. A tool that is not here may simply never have been reviewed.
