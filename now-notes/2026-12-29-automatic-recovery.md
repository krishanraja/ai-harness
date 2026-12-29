# Automatic recovery for repository checks

Status: Reconciliation, measurement checks and the independent monitor can recover from interrupted reads. An exhausted allowance stops further requests within the pass. Blocked deliveries keep the job red and still save evidence.
Changed: The reconciler shares two retries and up to eight minutes of waiting across the fleet. A failed write is never retried by the client. The watchdog has one spare read per snapshot.
Next: Verify the scheduled job, its complete report and the independent watchdog after deployment. Any permission refusal or longer outage still needs evidence from a later run.
North Star check (2026-12-29): holds. Reliable delivery lets tools learn a correction without asking Krish to give it again.
