# Engineering mission review

Control Center owns priority and execution. This offline adapter takes the JSON array from its `engineeringBrief` projection or the corresponding execution results. It preserves queue order. It never opens the evidence, launches a model, sends observations, changes the release or runs the miner.

```sh
node scripts/engineering-missions.mjs /path/to/missions.json
# Or pipe the JSON array to stdin
node scripts/engineering-missions.mjs - < /path/to/missions.json
```

## Input and output

Each item has a stable `id` within a registered `repo`, plus `objective`, `problem`, `action`, `acceptance`, `metric`, a numeric or null `baseline`, Boolean `blocked`, `status`, an array of evidence references and a string or null `learning`. Use opaque identifiers and short, redacted learning statements. Keep the output private. Extra execution metadata is ignored. Invalid or duplicate records fail the whole input with a zero-based index. Pass `ui: false` for work without a rendered surface.

```json
[
  {
    "id": "journey-001",
    "repo": "heartside",
    "objective": "Make checkout reachable",
    "problem": "An anonymous visitor reaches the password page",
    "action": "Check public routes without purchasing",
    "acceptance": "Visitor reaches checkout with a test cart",
    "metric": "Net sales",
    "baseline": null,
    "blocked": true,
    "status": "blocked",
    "evidence": [],
    "learning": null
  }
]
```

Each item's ordered `steps` reference the role map. Planned work starts with the brief, running work with the builder, failed work with reproduction, blocked work with investigation and cancelled work has no steps. Use separate builder and reviewer contexts. Reviewers need the original brief, the exact revision and evidence. A missing baseline calls for a source check. A private baseline may stay withheld.

Only a verified engineering result with evidence and a short, safe learning statement can yield a candidate. The episode stores hashes of up to eight evidence references. Keep the source record so the reviewer can resolve them. A candidate has no admission rights. Even a matching hypothesis from two repositories only queues it for cross-repository review. Inspect independent evidence, rerun the original and neighbouring checks on both revisions and test a held-out case through the existing harness maintenance process. Keep commercial impact unmeasured until the venture supplies an observed result. Discard the local report to undo a review.

## Correction coverage

The weekly sync includes both the miner and its wrapper in the version stamp. A change makes the next scheduled sync eligible. The wrapper continues to the second source while the first awaits a receipt. A blocked source outranks a pending receipt. Exit codes are 0 for success, 1 for blocked, and 3 for degraded. Raw error text never enters the public heartbeat.

Inspect `session-miner-lorimer` in `state/heartbeats.json`. A pending receipt requires ledger confirmation. A validation failure requires local review of the rejected interpretation. For extractor failures check local availability and the existing approved route. For receipt failures verify the durable ledger and local GitHub authorisation before retrying. Preserve the pending batch and cursor. Do not reset either to force progress.

Run `node scripts/north-star.mjs` after the next heartbeat. A recent cloud checkpoint alone cannot clear a blocked local run. A successful local heartbeat is also insufficient without recent lesson or checkpoint evidence and the weekly taste reading. These are coverage checks. They cannot establish that every conversation was read.

## Offline regression checks

```sh
node scripts/test-engineering-missions.mjs
node scripts/test-session-wrapper.mjs
node scripts/test-machine-heartbeat.mjs
node scripts/test-north-star.mjs
node scripts/test-session-miner.mjs
node scripts/test-miner-checkpoints.mjs
```

The wrapper test uses PowerShell 7 with isolated fixture scripts and a local mock heartbeat command. The other checks run under Node. No transcripts or account access are required.
