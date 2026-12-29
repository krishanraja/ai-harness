Status: The weekly job that suggests rules for one repository now remembers the ones Krish turned down. It makes the same suggestion again only when the evidence behind it has doubled, which is the rule its other requests already follow. Pull requests 476 and 477 were closed without merging at his word.
Next: After the next nightly run, check that `brain/proposals.jsonl` holds a closed row for 476 and for 477 with the evidence each one rested on.
Changed: scripts/propose.mjs, scripts/repository-reviews.mjs, scripts/observe.mjs, scripts/lib/change-memory.mjs, scripts/lib/observe-parse.mjs, their tests, docs/harness/repository-administration.md

North Star check (2026-12-29): holds.
