# Recovery after a failed scheduled delivery

Status: The daily guide check skips the GitHub review lookup when all reviews are already recorded. The monitor keeps the failed schedule visible and reports recovery only after a later main run delivers a complete report.
Changed: Two simultaneous audits exhausted the shared request allowance on 29 December. The scheduled job failed at 04:12 UTC and a separate run succeeded at 05:49 UTC. The old monitor ignored it.
Next: Verify the next daily run and the independent monitor report together.
North Star check (2026-12-29): holds. Reliable delivery keeps accepted corrections available to the tools that need them.
