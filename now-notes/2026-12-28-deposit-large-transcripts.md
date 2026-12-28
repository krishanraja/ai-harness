Status: The weekly deposit of Claude Code transcripts into the private archive now splits a transcript that is over 50 MB zipped into numbered pieces. Before this it skipped such a file every week, and Claude Code would have cleared it after 30 days.
Changed: Two transcripts, 129 MB and 196 MB, were found skipped on 2026-12-28. The archive's own `import-exports.mjs restore` command joins the pieces, because they use the names it already reads.
Next: Nothing is waiting: the weekly job on Lorimer uses this on its next run.
North Star check (2026-12-28): holds.
