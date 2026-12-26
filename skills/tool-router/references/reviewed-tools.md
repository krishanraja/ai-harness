# Outside tools already reviewed

Read this before you evaluate, install or recommend an outside tool, plugin, skill pack or public code project. If the tool is listed, tell Krish the date and the verdict first, open the review, and do only the work that is new since then. Do not start a fresh review as if none existed.

A verdict is about the version that was read. It never proves what the tool is today, so check the current version before you say it changed or did not. A listed verdict is not permission to install, buy or run anything.

The review is the record; this list only finds it. If the two disagree, the review is right and the row is corrected. The tool's full name, the evidence and each repository's own reasons are in the review. No row says what was learned from a tool. Where the list came from, and why it is written this way, is in `docs/proposals/2026-12-26-reviewed-tools-register.md`.

| The tool, by what it does | Reviewed | Version read | Verdict | Where the review is |
|---|---|---|---|---|
| A public project that adds advertising audits, planning and launch skills to Claude Code for about twelve ad platforms | 15 November 2026, in three repositories separately | commit `fc3908e` of 17 October 2026 | Do not install it, in all three | `krishanraja/growth-heartside` `docs/audits/2026-11-15-hyperframes-and-claude-ads.md`; `krishanraja/growth-makeyourmindup` `docs/reviews/2026-11-15-hyperframes-and-claude-ads.md`; `krishanraja/growth-full-time` `docs/CLAUDE-ADS.md` |
| A public project that renders motion graphics and video from web pages | 15 November 2026, in two repositories separately | commit `490199c` of 15 November 2026 | The verdicts differ, so read the review for the repository you are in | the first two files in the row above |
| A public search engine over design examples, colours and fonts | 7 August 2026 | commit `abb7f2f`, version 2.14.1 | Only its pinned local search is used, through the `design-intelligence-search` skill; do not install the rest | this repository, `state/history/import-review-ui-ux-pro-max-2026-08-07.md` |

## Add or change a row

A row reaches this list only in a pull request, which this repository's checks and judge panel read before it merges. No session writes to it any other way. Propose the row when the review itself is finished and saved in the repository it was done for: what the tool does, the date, the version read, a verdict of one short sentence, and a path any session can open.

When a tool is read again, change its row to the newest review, and name the earlier date after it as "replaces the review of" that date. Then only one verdict for a repository is ever current, and the older review stays where it was. A tool that is not here may simply never have been reviewed.
