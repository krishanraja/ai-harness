# krish-content-marketer for every venture, 2026-12-01

Status: proposed, waiting on Krish. Nothing here is applied.

## The ask

Krish, 2026-12-01: "write proposals for both gaps". This is the second gap. A fresh session planning a Heartside page rewrite needed someone to own what the page must argue. The only owner, `krish-content-marketer`, is scoped "for Mindmake and Krish's own assets". The session used it anyway because Heartside is part of the one company, and said so. That is a stretch the skill does not allow.

## What the skill says today (read 2026-12-01)

- The description is "Conversion-strategy producer for assets whose job is to change reader behaviour ... for Mindmake and Krish's own assets; captions and ad fields on a venture's own social accounts belong to ad-copywriter."
- The body is already venture-neutral. Its buyer clarity gate (the customer, the painful moment, the bad workaround and its cost, the next step) works for a dog-gift shop as well as for an advisory offer. Only the preconditions name Mindmake: "If the task names a Mindmake offer or CTRL, load `mindmake`."
- It hands final prose to `krish-voice`, which is right for Mindmake and wrong for a venture that speaks in its own voice.

## The proposal

1. **Scope: every venture in the one company.** The description becomes "for Mindmake, its products (Heartside, Full Time, Legibility, CTRL, Pulse) and Krish's own assets". The tasks stay the same: pages, angles, launch emails, hooks, headlines, positioning, conversion diagnosis.
2. **The buyer comes from the venture, never from Mindmake.** A precondition is added: read the venture's buyer from Control Center's Buyers (`product_icp`, one row per venture; Control Center's rule is that a product with no row is blocked, never defaulted). A venture with no buyer row stops and asks for one. It never borrows Mindmake's buyer.
3. **Final words go to the voice of whoever is speaking.** Words in Krish's name go to `krish-voice`. Words in a venture's own voice go to the venture's voice owner (for Heartside, the route in docs/proposals/2026-12-01-heartside-voice.md). The routing contract's collision line ("krish-voice owns final prose voice") gains that one exception.
4. **The neighbours stay in their lanes.** The strategist builds the argument and its test for positioning, value proposition and offer. insight-desk brings new ideas. This skill structures the asset that carries them. Its existing collision lines in `contract/skill-routing-contract.md` are unchanged.

## Why this route

- **Rejected: a separate conversion skill per venture.** The method is the same and only the facts differ, so it fails the missing-skill test.
- **Rejected: leaving the scope and letting sessions stretch it.** A skill used outside its stated scope gives no reliable trigger, and the next session may refuse it.
- **Chosen: widen the scope and pin where the buyer and the voice come from.** It is the smallest change, and it guards against the real risk: Mindmake's buyer or Krish's voice leaking into a shop.

## What Krish decides

Yes or no to the wider scope. It is a skill change, so it goes through harness-maintainer, the judge panel and a release. It pairs with the Heartside voice proposal but does not depend on it: until a venture has a voice owner, its final words stop for Krish's review rather than default to `krish-voice`.

## North Star

Heartside is at U4 to U5 on net sales (read 2026-12-01), and its next move is a page rewrite. This gives that rewrite an owner within its stated scope.

## Rollback

Revert the description, the preconditions and the one collision line.
