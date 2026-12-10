# The krish-voice files, clean and consistent

Date: 10 December 2026. Asked by Krish, relayed by the coordinator session: "Every voice file needs to be 100% clean and clear, with no contradictions or confusions." The coordinator's review read the files against ai-harness main at a4bc22f and listed ten mechanical fixes and six questions only Krish can settle.

## Which part of the North Star it moves

Every word that goes out in his name draws from these files. Two files that disagree make a drafter guess, and a guess is how a draft stops sounding like him.

## Mechanical fixes made here

- **M1, "We, not I".** The canon rule now applies only to Mindmake's website and practice copy (offers, proposals, case studies). Everything he writes or says in his own name (LinkedIn, X, email, scripts, talks) is first person, as the channel branches in `voice-profile.md` already said.
- **M2, Named-prospect mode.** "Lead with their world" contradicted the 10 December opener ruling. The email now opens on his own idea or news, and their world follows as the reason it matters to them.
- **M3, one map of voices.** The doctrine's "Gear A/B" and the profile's channel branches described the same choice twice. The branches are the one map; the doctrine keeps the two registers they carry (Mindmake's commercial register, the publication's video register) under those names, and `SKILL.md` and `formats-and-workflow.md` ask for the branch. The video register's lexicon loses "Am I off the mark?" and "Am I missing something?", rhetorical questions that scripts ban.
- **M4, email shape.** The profile allowed "bold mini-headers and bullets" in a long email; `ai-tells-and-decks.md` lists header-and-bullet with a bolded lead-in on every bullet as an AI tell. One rule now: a long email may separate distinct topics with short mini-headers, with prose under each, and a list only for items that are truly parallel.
- **M5, Instantly.** The retired route is gone from `outbound-email-voice.md`.
- **M7, stale stamps.** `SKILL.md` was last reviewed 2026-12-10; the profile is version 1.7 of 10 December with its history in its changelog; the kill list's version is 2026-12-10.
- **M8, struck-through text.** `humour.md`'s superseded workshop paragraph is gone. The table above it already states the current rule, and the history is in `docs/proposals/2026-12-03-ghostwriter.md`.
- **M9, "Not X, Y" is machine-checked.** `kill-list.json` gains `hard.not_x_y`, ghostwriter's `NOT_X_Y` patterns, on every channel, so `check_voice` fails the shape everywhere, not only in ghostwriter. Control Center applies the new key in its own pull request. `evals/voice/test-kill-list.mjs` holds the shapes caught and plain sentences clear.
- **M10, clutter.** Rule text states the current rule and one pointer to its source. The kill list's longest notes (`self_name`, the two opener rules, `book`, `tiktok`) lose their history trails, which stay in the proposals they cite and in git. The `SKILL.md` routing bullets for humour and the voice check now say what to do in a few lines. Two history trails in the doctrine and the AI-tell taxonomy ("which supersedes the site's US spelling", "it used to be kept as a signature") are gone.

## Krish's rulings

- **R1, emoji in email** (Ruling, Krish, 2026-12-10, his choice of the recommended option): at most one emoji in a reply on a thread that is already warm; none in a first or cold email. `voice-profile.md` (Email and ruling 3) and `kill-list.json` (`emoji_count.warm_max`) say so; Control Center applies `warm_max` only when the check is told the mode is warm, so an unknown mode counts as cold.
- **R2, how an email opens** (Ruling, Krish, 2026-12-10, the recommended option): a short greeting line ("Hi [first name],", or "Hi mate," with someone he knows), then the first sentence is his idea or news, with no "Krish here" in an email. `SKILL.md` (correspondence review), `voice-profile.md` (Email, Opening) and `outbound-email-voice.md` (pitch method) now say the same; a message or form, which has no From line, may still open "Hey <first name>, Krish here.".
- **R3, banter in email** (Ruling, Krish, 2026-12-10, the recommended option): email stays warm through casual words and thanks (mate, cheers, kick on, reckon) and carries no jokes. `voice-profile.md` (Email, Warmth) drops "banter" and points to `humour.md`, whose outbound email row already says Never.
- **R4, Make Your Mind Up titles** (Ruling, Krish, 2026-12-10, his words: "Either or, as long as it generates views and intrigue"): a publication title may be an open question or hold back its twist, whichever draws views and intrigue, as the approved taste rule (claim 944e12dc) says. Titles are the one exception to the canon's "cryptic headline", the doctrine's "coy mystery" and ruling 1's ban on rhetorical questions; the body still states its point plainly. `voice-doctrine.md` and `voice-profile.md` (ruling 1 and the articles branch) say so. His words went to his taste ledger as typed (report e7db9a20).
- **R5, exclamation marks and energy in writing** (Ruling, Krish, 2026-12-10, the recommended option): written posts and emails stay dry, with no exclamation mark and no caps for emphasis; a first message to a named person (a DM or form, under `humour.md`'s first impression rules) may carry one exclamation mark; on camera keeps his full energy. `voice-profile.md` (Core 6, the LinkedIn register's close, ruling 4) and `humour.md` (first impression) say so.
- **R6, humour in his own original posts on X and TikTok** (Ruling, Krish, 2026-12-10). He first chose Selective, as on LinkedIn, then revised it minutes later in his own words: "actually X and TikTok should be more humourou than Linkedin but not all the way to heartside". They take a new **Lively** row in `humour.md`: humour welcome in most posts; traits 1, 3, 5 and 6 and self-deprecation; short escalation; no precise cruelty. "Not ruled" keeps his other personal socials. His words went to his taste ledger as typed (report 09728755).
- **M6, Threads and Instagram** (Ruling, Krish, 2026-12-10): both are Make Your Mind Up's accounts. In `kill-list.json` they take voice `publication`, so the publication's canon applies (its own no-name veto included), and they leave `self_name`, which now covers his X, Substack Notes and TikTok. Content-engine's and growth-makeyourmindup's own channel maps follow in their repositories.

## Follow-up after #379

krishanraja/ai-harness#379 merged at 27461c1, with the mechanical fixes, R1 and R2. R3 to R6 and M6 landed on its branch after the merge and are carried by the follow-up pull request, with fixes for the judge panel's findings on #379: `emoji_bullets` no longer says "on LinkedIn only" beside `warm_max`; `recipient_opener`, `observation_opener` and `self_name` name what they supersede again; `not_x_y` names the ghostwriter commit its patterns were copied from (2efb85b); and every `brain/rules.yaml` entry that cites this file records its final sha256.

## Verification

`evals/voice/test-kill-list.mjs`, `evals/voice/test-fingerprint.mjs`, `scripts/brain-rules.mjs --check`, `scripts/test-canon-sync.mjs`, `scripts/test-register-release.mjs`, `git diff --check`, and a search for em dashes in the changed files.
