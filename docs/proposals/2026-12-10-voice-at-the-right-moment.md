# Voice at the right moment: every place that writes or speaks in Krish's name points to krish-voice, 2026-12-10

Status: ruled. Krish ruled on 10 December 2026; this file records the change that carries it out.

## The ruling

Asked where his voice and a per-channel skill for LinkedIn, X and TikTok should live (option A was ai-harness `krish-voice`, one file per channel), Krish answered on 10 December 2026: "in A but make sure that everywhere that needs to access it has the right pointer to it at the right moment. As I want to get much stricter with how I sound across all sessions, Krish clone and ghostwriter in particular need to live and breathe off of my voice."

Ruling (Krish, 2026-12-10): his voice lives in ai-harness krish-voice; every place that writes or speaks in his name points there at the right moment, krish-clone and ghostwriter above all.

His words are filed in the taste engine (report 32a23cfc-d871-4c85-9b79-edde85989f08).

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week: 12 in the week of 2026-11-30 against 0, U5 (`NOW.md`). Every one of the 12 came from the taste ledger. A voice rule that one surface reads and another never reaches is a correction he gives again on the second surface. Pointing every writer at the one home, at the moment it writes, is how a voice correction is learned once and lands everywhere.

## The five moments

1. Before planning or drafting anything in his name or on his personal channels: read `krish-voice` with Control Center `get_skill`, any reference it names for that job, and `get_approved_taste`.
2. Before Krish sees it: run `check_voice` on the right channel. A hard fail is rewritten; the score goes beside the draft.
3. When he edits or corrects: his exact typed words go to `report_to_taste_engine`.
4. Before a cloned voice of his says anything: the text has passed `check_voice`, matched by sha256.
5. Fail closed: a failed `get_skill` or `check_voice` stops the work. Never act from memory or a copy.

## The audit, read 10 December 2026

Read at ai-harness c5b9744, ghostwriter 071df83, krish-clone ff1aec9, control-center 9f592bd, content-engine 317e213 and growth-mindmake f35163a. Each cell is the state before this change.

| Surface | 1 read | 2 check | 3 corrections | 4 clone text | 5 fail closed |
|---|---|---|---|---|---|
| The canon block, in every repository | Taste clause only; no Voice clause | No | Yes (Taste clause) | No | No |
| ghostwriter: book, talks, Make Your Mind Up scripts | Yes, through `live/krish-voice.yaml`, pinned at 3a85d5e | Yes, per format | Partly: `src/memory.ts` proposes rules; the path was not explicit | Not its job | To verify in `gw gate` |
| krish-clone: synthetic voices, the reading script | No pointer at all | No: `clone script` was unchecked | Not its job | No rule | No |
| content-engine: captions on his personal X, TikTok, LinkedIn and Substack Notes; the publication's scripts | Partly: reads `voice-profile.md` live | Yes, through `voice_gate.py`, but TikTok was checked as Instagram | Yes | Partly: the clone gate judges audio, not words | Yes: an unchecked step holds |
| growth-mindmake: his emails, Jonny's in his style, comments, forms, messages; owns his personal LinkedIn, not built yet | Taste yes, through the directive | Yes for email, message, form and comment; no LinkedIn channel | Yes | Not its job | No: an unserved check holds nothing at its layer |
| growth-makeyourmindup | Makes no copy; posts content-engine's sealed words | | | | |
| control-center | Owns `check_voice` and the Gmail drafts | Yes | Yes | Not its job | Yes |
| mindmake (excluded from the canon rollout, Krish, 2026-10-06; reported, not changed) | `project-documentation/krishs-mission` (the LinkedIn plan, the founder story, the surfaces copy) is written in his name and cites `check_voice` in prose only | | | | |
| krishraja-site | His own site's copy; references `krish-voice`; not read deeper here | | | | |

## What changes in ai-harness

- `contract/templates/canon-block.md`: a **Voice:** clause after Taste, covering the five moments. Every fleet repository gets it at the next canon sync.
- `skills/krish-voice/SKILL.md`: a "Who reads this, and when" section naming its readers, their pointers and the moments.
- `contract/skill-routing-contract.md`: words a synthetic Krish voice will say are validated by `krish-voice` before generation, bound by sha256.
- `skills/krish-voice/references/kill-list.json`: a `tiktok` channel, and a note on `x`, both scored against `linkedin_post` and saying so, until X and TikTok are measured.
- `state/fleet.yaml` and the rendered `capabilities.md`: krish-clone and ghostwriter say they read `krish-voice`, through which pointer.

Nothing copies a `krish-voice` rule into another repository. The LinkedIn, X and TikTok channel files are out of scope: they come after Krish approves the mocks.

## Proposal, for Krish: measure X and TikTok

The fingerprint `check_voice` scores against holds two registers, `linkedin_post` and `long_form`. X and TikTok borrow `linkedin_post` until his own words there are measured. Measuring them is a proposal; nothing is spent by this change.

- X: read his own public X posts, run `evals/voice/fingerprint.mjs` over them as an `x_post` register. A scraper run is a paid call through Apify, chosen and priced by `get_apify_learnings` before the run, inside the Apify ceiling (Ruling, Krish, 2026-10-29). An export of his own archive costs nothing and is the first choice.
- TikTok: transcribe his own TikTok videos on his machine with `content-watch transcribe` (content-watcher, local, files nothing, free), then measure them as a `spoken_short` register beside the script register in `voice-profile.md`.
- Each needs his yes before any paid read, and his own posts only.

## Follow-up: TikTok keeps the checks it had

Found on readback after this change merged (ai-harness #372, 10 December 2026). Before it, content-engine checked his own TikTok captions on the `instagram` channel (`scripts/post-pack/voice_gate.py`, `MANIFEST_CHANNEL`), so two hard rules applied to them: `self_name` (a personal post never names him; Krish, 2026-10-28, quoted in the rule) and `emoji_count` (at most one emoji). The new `tiktok` channel listed neither, so moving TikTok onto its own channel (content-engine #1131) would have dropped both. The follow-up adds `tiktok` to `self_name.applies_to` and to `emoji_count.max` at 1, the instagram value it had. It adds no platform and no drafting surface: content-engine already writes his TikTok captions, under a personal voice that says never write his name (`config/channel-captions.json`, voices.personal). It only keeps the checks those words already passed.

## Result: X measured on 10 December 2026

Krish said go ahead with the paid scrape for X on 10 December 2026. One trial run of apidojo/tweet-scraper (author TheRealKrisho, posts before 24 October 2026, when content-engine's captions began posting there through Buffer; capped at 300 posts and $0.20) returned 35 of the account's 84 posts for about $0.014. Leaving out a retweet, a bare link and three Make Your Mind Up promotion posts from October 2026 leaves about 30 of his own posts, nearly all from January to May 2025. No post text is kept here or anywhere in the repository.

The fingerprint cannot measure them. `evals/voice/fingerprint.mjs` skips any piece under 60 words (`MIN_WORDS`), and a post of at most 280 characters runs to about 45 to 55 words, so none qualifies. The posts also carry habits his later rulings retired: hashtags on most posts, one post in Unicode bold, a US spelling, and link-promotion endings. Measuring them would teach the check his old habits.

So `x` stays on `linkedin_post`, the nearest measured register. A real X register needs both a short-post measure in the fingerprint (a change to `fingerprint.mjs` and its tests) and enough recent posts written in his current voice; neither exists today. TikTok still waits on transcripts of his own videos, made on his machine with `content-watch transcribe` at no cost.

## Follow-up: how he sounds in email

Krish asked on 10 December 2026, in the "Mindmake offer and paid path" session, that wherever his voice is wired up there be a specific place for how he emails people. His ruling the same day, filed in the taste engine (report e0c5e2d3): "I absolutely detest emails that start with a basic, generic observation about the person. It's so obviously AI-written."

- `voice-profile.md` gains an Email register, read by that session from 13 of his own sent emails (features only; no line, name or thread is kept), and the outreach row of its channel map points to it.
- `outbound-email-voice.md` Cold mode now asks for one idea or piece of news of his own in place of "one observation", which read literally produced the opener he rejects.
- `kill-list.json` gains `hard.recipient_opener` (a first sentence about the recipient: "You've...", "Your company...", "I hope this...") and `warn.observation_opener` ("I saw your...", "Congratulations on..."), both on `email`, `email_jonny` and `message`. The second was a warning until 2026-12-10 and is now a hard fail; the superseded and hardened rows below say why and when. A company-name opener ("Acme gets...") cannot be matched reliably by pattern and is left to the doctrine.
- Control Center applies both rules in `src/lib/voiceRules.ts` (krishanraja/control-center#1116), so `check_voice` and every Gmail draft it writes in his name or Jonny's take them. krishanraja/control-center#1117 changes that for `observation_opener`: it applies the rule as a hard fail, reading it from either tier, in place of #1116's warning; until #1117 is on Control Center's main, #1116's warning is what runs.

- Superseded on 2026-12-10, by the same ruling: Cold mode's "Use one observation, one problem, one relevance/proof signal" (`outbound-email-voice.md` before krishanraja/ai-harness#375), and with it growth-mindmake's cold signal line and catch-up openings ("I saw your comment on a public LinkedIn post about AI.", "I saw your ...", "Congratulations on the move to ..."), approved before the ruling. Each is a generic observation about the recipient, the opener he ruled out, so none is current doctrine. growth-mindmake owns their rewrite in its own repository and approval flow; `observation_opener` stays a warning only until that rewrite lands on its main, then becomes a hard fail in this kill list. (Valid until 2026-12-10, closed by the line below.)
- Hardened on 2026-12-10: Krish ruled, asked whether the rule should harden: "yes, make it a hard fail and rewrite those openers". krishanraja/ai-harness#377 moves `observation_opener` from `warn` to `hard`, and krishanraja/control-center#1117 reads it from either tier; both were held as drafts until growth-mindmake's rewrite of its openings, krishanraja/growth-mindmake#183, merged on 2026-12-10 at 12:27 UTC, and were marked ready after it. The hard pattern also catches an observation with no subject ("Came across your...", "Saw your..."), which reads the same to the recipient. (Patterns valid until 2026-12-10, narrowed by the "Narrowed on 2026-12-10" line below; the tier and channels stand.)

- Narrowed on 2026-12-10 (krishanraja/ai-harness#378), closing the patterns of #375 and #377, which were valid until then: they also matched a reply. `check_voice` in production held "You're right, Friday works better." that day, and a reply opens on his answer, not on an observation about the person, the scope of the ruling. This is this repository's reading of that scope, not a new ruling. `recipient_opener` now matches "you've", "you're", "you have" and "you are" only with a describing verb or adverb ("You've built...", "You're clearly..."); "you work" and "you build" left its list because they open instructions in replies ("You work out the dates and I'll book it"). `observation_opener` skips "your note/email/message/reply/..." and "I hear you,"; `recipient_opener` needs no such list, since it no longer matches a bare "you have" or "you are". The apostrophe in the pattern is now the character itself in place of its JSON escape, which matches the same text. `evals/voice/test-kill-list.mjs` holds seven replies clear and the describing openers caught. Control Center holds no copy of the patterns in code: it reads them from this kill list live, with a pinned snapshot used only when GitHub cannot be read. krishanraja/control-center#1118, merged on 2026-12-10 at 12:46 UTC, synced that snapshot to these narrowed patterns, so the live read and the fallback carry the same rule once this is on main.

## Follow-up: what the x and tiktok score measures

The `x` and `tiktok` notes in `kill-list.json` now add that their `linkedin_post` score compares cadence only, superseding the earlier wording above that said only that both score against `linkedin_post` (krishanraja/ai-harness#381). How much humour his own posts there carry is set by `humour.md`'s Lively row (`docs/proposals/2026-12-10-voice-files-clean.md`, R6) and judged by the humour engine, as its collision rule says; the fingerprint judges neither.

## Follow-up: the kill-list notes trimmed

On 2026-12-10 the coordinator's last review asked that each kill-list note say only what the rule catches and lets through. The long notes moved here. `recipient_opener` superseded its first patterns (krishanraja/ai-harness#375) when #378 narrowed it to leave replies alone; `observation_opener` superseded `warn.observation_opener` (#375, a warning until #377) and was narrowed by #378; `self_name` lost Threads and Instagram when they became the publication's accounts (`docs/proposals/2026-12-10-voice-files-clean.md`, M6), and keeps TikTok, whose words were checked as instagram until the tiktok channel was added. The superseded 2026-11-07 ruling on the voice system's scope left the kill list's `rulings`; the 2026-11-09 ruling that every word passes the one voice check replaced it.

The same review cut two `SKILL.md` texts. The description, the routing trigger, went from 954 to about 440 characters: what the skill owns, when to load it, what it never does, and that a draft's approval never authorises an action; the strategy-only routing line moved out, since `contract/skill-routing-contract.md` routes strategy work. The sender safeguard (`krish-voice.mandatory-scenario-safeguards`) lost its clause "this supersedes asking for a separate Jonny voice": the rule and Krish's words stay, and that history is the 2026-10-31 entry in `voice-profile.md`'s changelog. This supersedes the line in `docs/proposals/2026-12-10-voice-files-clean.md` (Follow-up after #379) that said the opener rules and `self_name` "name what they supersede again": each now names it in one short clause and points here for the rest.

## Verification

`node evals/voice/test-kill-list.mjs`, `node evals/voice/test-fingerprint.mjs`, `node scripts/render-capabilities.mjs`, `node scripts/test-canon-sync.mjs`, `node scripts/brain-rules.mjs --check` and `node scripts/render.mjs --check` run on the change.
