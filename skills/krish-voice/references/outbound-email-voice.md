# Outbound email voice

Use only after `krish-content-marketer` has locked the recipient, mode, argument, evidence, sequence job, and CTA.

## Table of contents

1. Shared voice
2. Cold mode
3. A cold pitch to a named writer or creator
4. A batch of pitches
5. Named-prospect mode
6. Sender persona and signatures
7. Final smell test

## Shared voice

Write as if Krish is speaking directly to one person. Start at the point. Use contractions, specific commercial nouns and numbers, varied sentence lengths, and occasional natural fragments. Keep genuine conviction when the evidence supports it; do not polish it into corporate language.

Do not invent familiarity, recipient research, proof, urgency, customer outcomes, or first-person experience. Use the recipient's authorised language where it proves listening.

## Cold mode

Keep the first step compressed and conversational. A subject should feel like a human note, not a campaign slogan. Use one idea or piece of news of his own, one problem, one relevance/proof signal, and one low-friction question or offer. The first sentence carries his idea or news; an opener that tells the recipient their seat, their company or their work is out (Ruling, Krish, 2026-12-10: "I absolutely detest emails that start with a basic, generic observation about the person. It's so obviously AI-written."; `voice-profile.md`, Email). Avoid product lists, two questions, compliment openings, apology, and “checking in.”

Length and shape, from the evidence in `linkedin-evidence.md` (rule 14): a cold body of about 50 to 100 words (the voice check flags over 120), a subject of one to four words, one ask, and at most one question. An interest-based ask ("Worth a look?") suits a first touch; a specific time suits a live conversation.

Follow-ups must contribute something new. The final bump is shortest and emotionally unburdened.

## A cold pitch to a named writer or creator

For a first message, form or email to someone whose published work is the reason for writing (a partner, a co-host, a guest). This shape passed review in the first round on 18 November 2026; replies were not yet measured, so treat it as the current method, not proven conversion.

- Re-read their source live before drafting, every time. A draft built from a summary or an earlier read is rebuilt.
- Quote their own words verbatim, taken from the raw text of the page, and confirm they wrote that passage (`evidence-research`, multi-author pages).
- A verbatim quote still goes through the kill list, and a quote cannot be respelled. When their line carries a US spelling or another kill list hit ("organizations", "judgment"), pick another line of theirs or put the point fully in Krish's own words. Never alter a quote to pass the check.
- Every claim about Krish must be true on the day it is sent: how often he publishes, what he teaches, what he has shipped. Check the live record (the publication's latest post date, the last session he ran) before the claim goes in, and drop or reword it when it is no longer current.
- One offer and one ask. Nothing else competes with them.
- An email pitch opens "Hi <first name>," and its first sentence is his idea or news (Ruling, Krish, 2026-12-10); a message or form, where no From line shows his name, may open "Hey <first name>, Krish here.". Sign off "Krish", then "krishraja.com" on the next line.
- Confirm the route's kind from the live page before drafting (`evidence-research`, contact route). The channel decides the register, so it is fixed before the first line is written.
- Humour depends on the channel (`humour.md`). An email pitch has none (Ruling, Krish, 2026-11-10). A message or form pitch leads with his personality, enthusiasm and fun, under that file's first impression rules (Ruling, Krish, 2026-11-18).
- Never promise what a platform's own help pages do not say plainly, such as who gets notified. Check what the offer needs from them first (an account, a publication) before offering it.
- Any position Krish would argue in public is his judgement. Flag it for his approval; never pick it for him.
- A counter-position meets a specific claim the partner actually made, quoted or linked. "Take the other side" that restates their own prediction earns an "agreed", not a yes.
- Give before asking where you can, especially to a bigger partner, rather than offering a conditional swap. Write it as a promise ("we'll add you either way") unless it is already done; never state it as done before it is. Tell Krish that approving the text also approves the public recommendation it promises.
- The link is part of the message: its preview puts the landing page's title and description inside the pitch. Run the live-page copy check in `verification-loop` (code and repositories) on that page before the pitch is approved.
- Run `check_voice` with the real channel (`message`, `form` or `email`) and mode `cold`. The cold band in Cold mode above applies.
- `check_voice` counts question marks. A question quoted inside the ask (a survey question, say) counts as a second question, so write the quoted one without its question mark.

## A batch of pitches

When several pitches are drafted together and approved side by side, check the batch as well as each pitch. These come from an adversarial review of twelve cold collaboration pitches on 18 November 2026; replies were not yet measured.

- Give each pitch its own mission line, written for that partner. A shared boilerplate intro sentence is the flattest line in a cold note and uses up its energy.
- Never repeat a sentence word for word across the batch.
- Audit the structure across pitches: opening construction, ask verb, sign-off move. Independent writers converge, and a pattern repeated four or six times reads as a template. Vary it before approval.
- To check openers for cliché, score them with `divergent_score` against an explicit list of the obvious openers for that kind of pitch. It costs nothing and shows distance from the obvious; it cannot judge kindness, truth or voice fit, so those still need a reader.

## Named-prospect mode

Longer writing is allowed when context and usefulness earn it. Open on his own idea or news (the opener rule in `voice-profile.md`, Email); their world comes after it, as the reason it matters to them. Use short, descriptive inline section anchors when several distinct topics matter. Let each section move from market/company context to what Krish is seeing to one authorised outcome.

Sell a useful link by naming the time cost and what the recipient will gain. A low-pressure line can state that the asset is useful even if they never buy, but only when the asset genuinely stands alone. Layered asks are acceptable only after the note has earned them.

Length is not the failure; repeated ideas and throat-clearing are. Remove any paragraph that adds no new information.

## Sender persona and signatures

Confirm the actual sender persona before drafting. Do not infer a colleague's voice from title alone. Jonny's Mindmake emails use this shared voice; the safeguard "Draft goes out under a sender other than Krish" in `SKILL.md` holds the rule. If any other non-Krish persona lacks authorised examples, ask for the distinguishing posture or deliver a provisional version labelled as such.

For Gmail or manual drafting, omit a duplicate signature when the account auto-appends it. Verify the exact platform convention at execution time.

## Final smell test

Rewrite when the draft contains generic warm-up, a compliment opener, “I wanted to reach out,” vague “solutions/landscape,” inflated adjectives, multiple questions, repeated CTA, raw unexplained link, or a sentence Krish would not say aloud.

Check that:

- the first sentence is the point;
- one human detail or turn of phrase appears only where natural;
- the proof and recipient detail are authorised;
- the email's length matches its mode and every paragraph earns its place;
- the final CTA is specific and low-friction for the relationship;
- no send, schedule, upload, or campaign action is implied by writing approval.
