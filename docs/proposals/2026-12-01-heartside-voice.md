# Heartside's own voice, 2026-12-01

Status: proposed, waiting on Krish. Nothing here is applied.

## The ask

Krish, 2026-12-01: "write proposals for both gaps - Heartside should have its own voice."

The gap came from a fresh session planning a Heartside page rewrite. It found that no skill owns how Heartside sounds: `krish-voice` covers only words in Krish's own name, and `ad-copywriter` covers only captions on Heartside's social accounts. It fell back on krish-voice's kill list, which is the wrong voice for a shop where the dog talks.

## What exists today (read 2026-12-01)

Heartside already has a voice in practice. It has no single home and no owner:

- **The dog speaks.** Every gift comes with a note in the dog's own voice, in a tone the buyer picks, from sentimental to Roast ("the dog teases the person it loves, with affection ... never cruel"). heartside `docs/SELLING.md`, with example notes from `llms.txt`.
- **Buddy hosts.** The chat and the journey are hosted by Buddy (Biscuit, the old host, is retired). heartside `README.md`; the copy lint's `biscuit-host` rule.
- **Hooks.** Four landing lines by `?hook=`: "Your dog loves you too.", "Your dog has reviewed your performance.", "Your dog has been keeping a file on you.", "This year, the dog's buying." heartside `docs/SELLING.md`.
- **A copy lint.** heartside `tools/preview/copy-lint.mjs` checks every word a shopper can see: no exclamation marks, no em dashes, US spelling, retired names, prices and taglines.
- **Captions.** growth-heartside `AGENTS.md` rules 3 to 5 (facts from the live store, heartside's words, banned lines) and its humour profile. These are what `ad-copywriter` reads (`skills/ad-copywriter/references/fields.md`, Heartside).
- **Approved taste.** `get_approved_taste` for heartside, voice lane: no rules yet.

So the words are split across two repositories, a lint and a caption skill. The shop pages, the product pages, the dog notes, Buddy's chat and any email to a customer have no voice owner at all.

## The proposal

1. **One home for the voice: heartside `docs/VOICE.md`.** A venture's facts live in its own repository. It says who speaks (the dog, in its note; Buddy, as host; Heartside itself on the shop pages), the tone range and what each tone may and may not do, the words Heartside uses and the ones it never uses, and examples Krish approved. growth-heartside's rules 3 to 5 point to it instead of carrying their own copy, so there is one home.
2. **Built from Krish's own grading, not guessed.** `ctrl-intake` runs one short session: Krish grades about a dozen real Heartside lines (notes, hooks, product page lines, Buddy messages) as keep, change or kill. Only rules he grades go into `docs/VOICE.md`. Each approved rule also goes to his taste ledger under the heartside venture, so `get_approved_taste` returns it to every session.
3. **One writer for words in a venture's own voice.** `ad-copywriter` widens from "captions on a venture's own social accounts" to "every word in a venture's own voice": captions, shop and product pages, notes, chat lines and customer email. Its rule stays the same: it reads the venture's own voice file and claims rules, and runs the venture's own lint (heartside's `copy-lint.mjs`). `krish-voice` keeps everything in Krish's own name. The routing contract's captions row becomes "Words in a venture's own voice", with the venture's lint as validator.
4. **humour-engine reads the Roast tone.** A Roast note or a hook meant to be funny is read by humour-engine before it ships, through its existing Control Center route. It judges and never writes.

## Why this route

- **Rejected: a new `heartside-voice` skill.** It fails the missing-skill test. Make Your Mind Up has the same need (its account voice lives in growth-makeyourmindup's `docs/ACCOUNT-VOICE.md`). One skill per venture means five skills with the same workflow.
- **Rejected: stretching `krish-voice`.** It is Krish's own voice. A shop where the dog talks would bend his rules or be bent by them.
- **Chosen: widen the one writer that already speaks in a venture's voice.** `ad-copywriter` already reads each venture's own rules and lint. This widens its scope and adds no doctrine.

## What Krish decides

1. Yes or no to `docs/VOICE.md` in heartside as the one home.
2. Fifteen minutes to grade about a dozen lines, when he chooses. Until then the file holds only what is already ruled: the dog speaks, Roast is never cruel, no exclamation marks or em dashes, and Buddy hosts.
3. Yes or no to widening `ad-copywriter`. This is a skill change: it goes through harness-maintainer, the judge panel and a release.

## North Star

Heartside's number is $0 against this week's $3,178 target (U4 to U5, read 2026-12-01). Its buy pages are where the voice meets the buyer. Corrections Krish gives twice in a week (the harness's number) include "that doesn't sound like Heartside".

## Rollback

Each step is a file or a skill scope. Reverting it returns sessions to today's split.
