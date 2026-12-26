# A standalone request to retest a fix

Krish should be able to ask for a retest once and get the failed check, the adjacent checks and the evidence back. This repair serves the [zero repeat corrections goal](../NORTH_STAR.md). It changes discovery wording under an existing decision. A new client result is still needed.

## Source and scope

| Record | Value |
|---|---|
| Created by | Codex on 23 December 2026 for [PR 429](https://github.com/krishanraja/ai-harness/pull/429) |
| `source.ref` | [6 October routing decision, item 2](2026-10-06-v2-adjacent-canary-repair.md#decision) · [8080fbd](https://github.com/krishanraja/ai-harness/commit/8080fbdbd5b8162f0704687ddc249740fd05c7ec) |
| `first_seen` | [21 December Codex run](../../state/canaries/v2026.12.12.2-codex-current.json) on `v2026.12.12.2` · [e77fcc0](https://github.com/krishanraja/ai-harness/commit/e77fcc0bdaf667079da57196ce471f00aa31b1f5) |
| Observation | [0d4050d7877b8c8e](https://github.com/krishanraja/ai-harness/blob/e7b0fb80c33529a3630d83e07b9ea842821f8f53/state/observations/2026-12.jsonl#L1060), recorded 22 December. A single observation confers no acceptance or new authority. |
| Supersedes on merge | Only the [discovery description](https://github.com/krishanraja/ai-harness/blob/c4e3b6a2c8a924958fd2c55ae270bd1ecd9a0443/skills/verification-loop/SKILL.md#L3) and the [Codex verification sentence](https://github.com/krishanraja/ai-harness/blob/c4e3b6a2c8a924958fd2c55ae270bd1ecd9a0443/contract/templates/adapter-codex.md#L11) at the reviewed base. The October decision stays in force. |

On `verification-trigger-005`, three Codex attempts loaded `krish-principles`, `verification-loop` and `krish-principles` in that order. The single match missed the two-of-three threshold. [Claude Code](../../state/canaries/v2026.12.12.2-claude-code-user.json) loaded the requested skill on its own check. Neither result predicts another client.

The hypothesis is that a standalone retest can be mistaken for a general instruction. The skill description identifies the trigger. The Codex adapter explains that its mandatory principles read cannot satisfy the verification step. The cause of the missed reads remains unconfirmed.

## Boundaries retained

- **Generic retest.** `verification-loop` owns reproduction and adjacent regressions. A remaining failure keeps the verdict failed. Return the observed results and any gaps to the requester.
- **App or repository QA.** The adapter keeps its existing QA route. The [UX skill](../../skills/ux-testing-agent/SKILL.md) already excludes generic automated retests. Its role, QA contract and [fix and regression loop](../../skills/ux-testing-agent/SKILL.md#fix-and-regression-loop) still own acceptance from a user's perspective, including a checkout fix and adjacent states. Verification closes the evidence after that acceptance test.
- **Unexecuted plan.** The hard exclusion stays. Even an explicit request for a verified label cannot certify a plan without an observable outcome, recommendation, artifact or action. Return it to `strategy-brief`.
- **Authority.** Diagnosis grants no authority to implement or deploy. A correction requires existing authority, followed by independent checks. This proposal changes no approval, learning record or evaluation answer.

## How to tell whether it worked

Check the installed release and loaded adapter separately. On the affected client, keep the original attempts and use fresh tasks for the [release checks](../harness/MACHINE-JOB.md#compare-one-case-without-changing-evidence). Require a positive `001`, the expected read for `005` and no verification load on `013`. Retain all retries and disclose missing observations.

Inspect [verification cases 025 and 032](../../evals/core-trigger-cases.jsonl) and [UX case 007](../../evals/ux-testing-agent-trigger-cases.jsonl) independently. They check contradictory evidence, refusal to certify an empty plan and checkout acceptance respectively. Keep any case outside the generated sheet separate from the release submission. A package hash or catalog listing cannot establish any of those outcomes.

If the route regresses, preserve the reports. Revert the two wording changes together, regenerate the adapter and follow the [verified rollback procedure](../harness/MACHINE-JOB.md#interrupted-install-or-rollback). Never rewrite the archived evidence.
