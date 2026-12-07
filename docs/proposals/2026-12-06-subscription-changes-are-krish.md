# Subscription changes are Krish's action, 2026-12-06

## Krish's approval

**Approved.** Decision 5 of control-center `docs/plans/tool-spend/PLAN.md` asked: "A contract line: cancelling, downgrading, freezing a card or changing a plan or limit is Krish's action; agents recommend and prepare? Recommend yes." Krish approved the memo with "Approved, go" on 2026-12-06, and on the same day said yes to finishing the Phase 0 gaps, this line among them.

## Change

One bullet in the operating contract's Authority section, after "Drafts may be created; Krish sends or publishes.":

> Cancelling, downgrading or pausing a subscription, freezing or changing a card, and changing a plan, a seat count or a spending limit at a vendor are Krish's actions. Agents recommend and prepare them (the vendor's own manage page, the figures and the reason) and never take them, even where a connected tool offers the operation.

As first merged (#364) the line ended "as HeyGen's and Higgsfield's do"; the revision of 2026-12-07 below took the names out.

## Why

- The Authority section already forbids charging money without approval, but says nothing about the reverse: a cancellation or downgrade can stop a tool a venture depends on, and a plan or limit change can start a charge.
- Connected tools now expose these operations, so a session could act where it should only recommend. Seen on 2026-12-06 in a cloud session's tool list: the HeyGen connector's `cancel_subscription` and `continue_subscription_cancellation`, and Higgsfield's `cancel_trial_auto_renewal` and `request_group_limit_increase`. Connectors change; the rule does not depend on which ones offer it.
- Control Center's money asks (tool spend, Phase 0) already work this way: each one opens the vendor's own page, and Clear only records that Krish did it himself. This line makes that the rule for every session in the fleet.

## What it does not change

It widens nothing. Spend, sends, posts and deletions still need their own approval. Recommending a cut and preparing the page and the figures stays autonomous.

## Revision, 2026-12-07

**Approved.** Krish said "Yes" on 2026-12-07 to rewording the line after the judge panel on #364 ran.

The judge panel found three things worth fixing, none blocking:

- **Venture isolation.** HeyGen and Higgsfield serve only the video and avatar work, so naming them in the shared contract put one venture's vendors in every session's doctrine. The line now says "where a connected tool offers the operation" and names none.
- **Cited or silent.** The line stated a vendor's capability with no source or date. The claim now lives only here, dated, with the tool names that were seen.
- **Stall risk.** The line never said how often it lands on Krish. It is rare by design: a change reaches him only as a money ask on his Control Center list, at most 3 shown at once, each prepared as one press that opens the vendor's own page with the figures and the reason. The Phase 0 seed holds 11 open asks in total, and most are answered by keeping the tool or recording that he already did it. It stays his alone because the cards and the vendor accounts are his.

The rule's id stays `authority.cancelling-downgrading-or-pausing`; the ledger keeps the first wording's hash under `history`.
