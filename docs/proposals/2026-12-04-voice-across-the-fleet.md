# Voice across the fleet: where each voice layer lives, and what waits on Krish, 2026-12-04

Status: proposal. Nothing in this file changes a contract, a skill, the canon block or `state/fleet.yaml`. Only Krish makes rulings and changes doctrine, so every change to doctrine below is a question for him, listed in "Decisions only Krish can make".

Krish asked on 2026-12-04: "do all of this to its fullest and get it all done, and merge everything to main with updated documentation." This file is the doctrine-side record of that work. The build work happens in each repository that owns its layer, through that repository's own walls.

## Where this comes from

A research pass on 2026-12-04 read seven fleet repositories and ten outside voice repositories. It made no live tool calls of its own. Every figure about an outside repository is what GitHub showed on 2026-12-04. Every file and line cited for a fleet repository was read from that repository at that date and may have moved since. Where the research could not check something, this file says so.

## Which part of the North Star it moves

The harness's number is corrections Krish has to give twice in a week: 20 in the week of 2026-11-23 against a target of 0, U5 (`NOW.md`). Voice touches it in one place. The orb already files spoken taste to `taste_reports`, but the doctrine says only typed words count. Until Krish rules on that, a correction he says out loud may not count as said, and he may have to type it again. Decision 1 below settles it.

The work also moves other repositories' numbers, and those numbers are read from their own `NOW.md`:

- content-engine: finished assets, 0 against 20, U5.
- krish-clone: the blind A/B share, U4, never measured.
- full-time: returners, 0 against 24, U5, and conditional, because intake has failed on every scheduled run since 22 October.
- Control Center has no number by ruling. Voice serves its "stream of consciousness" mission.

## The verdict

1. **No new repository yet.** Each voice layer goes into the repository that already owns that job:
   - the meter and the gateway in control-center;
   - identity and the clone judge in krish-clone;
   - private on-device speech in content-watcher.
2. **A future `krishanraja/voice-engine` specialist only after a test.** A live conversation runtime (Pipecat on the worker) earns its own repository only after the Sunday interviewer test (V04 below) passes with no code. Creating it is Krish's decision.
3. **First move.** Stop clone takes that do not sound like Krish from reaching his ear: run krish-clone's free local judge over takes that already failed. In the same week, meter `/api/voice`, which records no spend today.
4. **Ignore:** whisper_streaming, vocode-core, Bolna, oxylabs/web-api-mcp and the Agora demo, for the reasons in the table below.

## The ten outside repositories

| Repository | What it is | Health and licence, 2026-12-04 | Fit | Why |
|---|---|---|---|---|
| pipecat-ai/pipecat | Python framework for live voice agents: speech to text, model, then speech, with turn-taking and interruptions. Flows handles graph conversations. | About 17.6k stars. Releases every week or two (v1.17.0 on 22 Nov). BSD-2. | Core, later | The best base for a live conversation. Smart Turn v3.2 runs on CPU. It needs a long-running host, because Vercel cannot hold WebRTC. |
| k2-fsa/sherpa-onnx | Offline speech runtime: streaming speech to text, voice activity detection, keyword spotting, diarization, alignment, speech. Builds for WASM, Android and ARM. | About 16.4k stars. v2.0.3 on 22 Nov. Apache-2.0, each model under its own licence. | Core, on device | Private speech on the phone or laptop with no per-minute cost. Pretrained keyword models are Chinese and English only. Windows on ARM speed is unverified. |
| speechbrain/speechbrain | PyTorch speech toolkit. Its real asset is the ECAPA speaker embedding. | About 12k stars. 1.1.2 on 14 Oct. Apache-2.0. | Useful, as a judge | krish-clone already uses it (`krish_clone/speaker.py`). Its speech output and streaming lag the others. |
| livekit/agents | Python framework for WebRTC and phone agents on a LiveKit server. | About 15.5k stars. Weekly releases, most with breaking changes. Apache-2.0; turn-detector weights under a separate model licence. | Fallback only | Its best turn detector is metered when self-hosted, which pulls toward LiveKit Cloud. Its test pattern is worth copying. |
| dograh-hq/dograh | Self-hosted alternative to Vapi or Retell, built on a fork of Pipecat. | About 6.3k stars. BSD-2. | Prototype only | A second copy of Pipecat with unsafe defaults: a public tunnel, open signup and telemetry on. |
| ufal/whisper_streaming | Research wrapper that streams Whisper. | About 3.7k stars, maintenance only. MIT. | Skip | Its own README calls it outdated. It needs a GPU the worker does not have. |
| vocodedev/vocode-core | A 2023 to 2024 voice-agent library. | About 3.8k stars. Last commit 15 Nov 2024. MIT. | Skip | Dormant. |
| bolna-ai/bolna | Phone-call agent orchestration. | About 840 stars. MIT core, closed hosted interface. | Skip | Built for phone calls in the Indian market, with no client for the orb. |
| oxylabs/web-api-mcp | MCP server for a paid scraping API. | About 100 stars. MIT. | Skip | It has no audio, and it overlaps Firecrawl, Apify and Control Center's web routes. |
| AgoraIO-Community/Conversational-AI-Demo (best guess, not confirmed) | Thin demo client for Agora's closed cloud engine. | 22 stars. MIT for the client only. | Skip | The engine is paid, at about $0.10 a minute, and sources disagree on the price. |

## The map: seven fleet repositories

| Repository | Outside fit | Voice uses | Where it plugs in | Wall |
|---|---|---|---|---|
| control-center (the one door) | sherpa-onnx for on-device keyword spotting; Pipecat later for car mode | Say a correction once (V01), meter transcription (V06), an orb that talks back (V09), meeting debriefs (V10), the fleet voice gateway (V12), car mode (V13), spoken approvals (V16) | `api/_whisper.ts` (no meter today), `src/hooks/useRecorder.ts`, `api/_sayRun.ts`, the orb's Android activity, `api/_fleetModels.ts`, `scripts/check-one-door.mts` rules 1 and 2 | One door, one recorder (ADR-045) |
| krish-clone (identity and judge) | speechbrain, already in use | Gate every clone take before Krish hears it (V02), the first blind reading, refuse any speech in his voice outside the registry (V12) | `krish_clone/evaluate.py`, `speaker.py`, `panel.py`, `config/synthetic-approvals.json` | Local-first, public repository, no media in git or the cloud |
| content-watcher (the senses) | sherpa-onnx, to benchmark diarization | The private local speech kernel, voice prints, debrief transcripts that stay on the machine (V10) | `content_watcher/read/speakers.py`, `content_watcher/transcribe.py`, `content_watcher/read/audio.py` | `transcribe` is local only and files nothing |
| content-engine (Make Your Mind Up production) | sherpa-onnx streaming for a live coach; Pipecat later for the interviewer | The clone gate loop (V02), a teleprompter coach that listens (V03), the spoken Sunday interview (V04) | `scripts/velib/clone_voice.py`, `delivery.py`, `forced_align.py`, `hear.py`, plan-week step 9 | Locks are never signed by voice |
| full-time (the pundit audio app) | speechbrain as a judge; sherpa-onnx for alignment and Ask input | A listening critic before Krish listens (V05), a morning club opener (V07), soundbites (V14), spoken Ask (V11), a match-night phone-in (V15) | `src/lib/pundit/audio-quality.ts`, `src/lib/api/narration.server.ts`, `src/lib/pundit/variant-production.server.ts`, `src/lib/api/push-fanout.server.ts` | Nothing a listener hears moves until shows publish again |
| ctrl (the leadership Brain) | None needed; its voice stack is built | Krish's walk-out debrief, mostly built, and a leader's weekly spoken confirmation after Gate 2 slice 8 (V08) | `BrainTalk.tsx`, `useBrainVoice.ts`, `personal-audio-provider.ts` | No real leader's voice until slice 8 is signed |
| ai-harness (doctrine) | None | The rulings in this file; a voice route row in the routing contract only once Krish rules | `contract/krish-operating-contract.md`, `skills/krish-voice/references/voice-profile.md`, the unclaimed second-brain line "Let his spoken words teach every surface" | Only Krish changes doctrine |

## Where the engine lives

| Layer | Home | What it does | Why there |
|---|---|---|---|
| Gateway and ledger | control-center | Meter `/api/voice`. Later, a duration-priced transcribe and speak route with its own ceiling, and short-lived device tokens on the orb's pattern. | It owns the one recorder, the one voice route and the fleet model ledger. The $18 fleet ceiling covers chat and embed only, so voice needs its own ceiling. |
| Identity and judge | krish-clone, on Krish's home computers | `synthetic-approvals.json` is the only authority for his voice. `evaluate.voice()` and a delivery profile score takes. | Media stays local. Scoring runs where his real clips are, never in Vercel. |
| Private local speech | content-watcher, and the phone through sherpa-onnx | Transcripts, voice prints, later keyword spotting and streaming partials. | Already installed in WSL on Lorimer with his voice enrolled. |
| Live runtime, deferred | proposed `krishanraja/voice-engine`, a `role: specialist` | Pipecat with Flows, Silero, Smart Turn and SmallWebRTC on the worker; Claude through the fleet route; ElevenLabs only for voice ids krish-clone approves. | Vercel cannot hold WebRTC. Opened only after V04 passes. |

On device or cloud: his words and voice prints stay local by default. Cloud speech to text stays on gpt-4o-transcribe through the one door, now metered. Speech in his voice goes only through the registry, with his yes for each call. No telephony for now; any phone line is inbound only, says it is an AI first, and needs his ruling. Outbound AI calls are banned (`who-krish-is.md`, section 4).

Risks: the worker has 4 vCPU and 8 GB, shared with content-watcher, and concurrency was never measured. A cloud session cannot reach the worker. A live runtime is a second recorder, which needs an ADR-045 amendment.

## The surviving use cases, ranked

Each one names its walls and a one-week test. Every cost below is an estimate until the test reads the real meter.

### Quick wins

| Id | Use | North Star it serves | Walls | One-week test |
|---|---|---|---|---|
| V01 | Say a correction once | ai-harness repeats, U5 | Defects never go to taste; excerpts only, never transcripts; secrets scrubbed first; no rule approved for him | $0. Count orb `krish_words` reports, check whether taste-engine counts or drops them, and trace the 20 repeats to any spoken first version. Build a "Correct" chip only if 3 or more of the 20 trace back, or orb taste use is near zero. |
| V05 | A pundit audio critic before Krish listens | full-time returners, U5, conditional | Shadow score only; never approves a voice or adds a quarantine | $0. Stop if fewer than about 10 human-labelled takes exist. Otherwise compare speaker, pitch and pause measures against loudness range alone. |
| V06 | Meter every spoken second | None directly; it makes the spend rule possible for every voice idea | No new vendor; price stays $0 until checked against OpenAI's pricing page | $0. One meter row per `/api/voice` call, unit-tested with a mocked fetch; read the real cost per minute after a week. |
| V07 | The morning club opener | full-time returners, deferred | Web Push cannot play audio; the push must say the voice is synthetic | $0. Trim one stored approved variant and listen on his phone. Check whether the live morning push still sends with no press. |
| V08 | The CTRL voice desk | ctrl, 40 leaders a week by March 2027, U1 | No real leader's voice before slice 8; the founder opens each allowance | About $0.05. Three synthetic debriefs through the existing note; read the confirmation-lapse rate. |
| V09 step 1 | The orb speaks its receipt | Control Center's mission | Speak the place only, never his words; nothing from the life bank or the book read aloud | $0. A debug build used for 5 days; count receipt-link opens. |
| V10 | A debrief on the walk out | growth-mindmake good meetings | The orb token cannot call `markMeeting`; third-party recordings need consent | About $0.003 a debrief plus the filer's own metered cost. Answer the existing meeting ask, add one spoken line, count correct filings. |
| V14 | Pundit soundbites | full-time returners, deferred | Synthetic-voice disclosure burned in; no vendor names in clip metadata | $0. Nine clips made locally from 3 stored variants; nothing uploaded. |

### Engines

| Id | Use | North Star it serves | Walls | One-week test |
|---|---|---|---|---|
| V02 | Gate the clone, then take the first blind reading | krish-clone U4, content-engine U5 | Home computer only; every regeneration needs his yes and `reserve_credit_spend`; SendLinks only on his press, for a list he named | $0. Download rounds 5 to 7 (downloads spend no credits), he labels about 16 takes in 5 minutes, score them, wire the gate only at 80% agreement or better. |
| V03 | A teleprompter that listens | content-engine U5; the recording bottleneck is inferred | Teleprompter is read only; the take log only advises; done means heard by a separate reviewer | $0. Replay 3 Inbox takes through sherpa streaming in WSL. Pass: 80% recall or better, at most 1 false alarm a minute, real-time factor under 0.5. |
| V04 | One spoken interviewer for the Sunday room and the book | content-engine U5 (a hypothesis), ghostwriter | Locks never signed by voice (R24); family stories as pointers only (R27); a live runtime needs an ADR-045 amendment | $0. This Sunday he answers step 9 by dictation into the session, timed against 105 minutes, and judges follow-ups for 3 book answers. |
| V11 | Ask your pundit, out loud | full-time, conditional | His 2026-10-26 ruling makes conversation paid and post-adoption; legal approves question retention | Step 0 is his yes on scope; then $0, a pure Ask gate tested on 20 hand-written questions, kept out of git. |
| V12 | The fleet voice layer | None directly; plumbing | `check-one-door` rule 2 amendment; the repository is his call; a voice ceiling ruling | $0. Count 30 days of calls labelled "cost unknown"; measure Pipecat with local models on the worker at 1 and 3 sessions. |

### Moonshots

| Id | Use | Walls | One-week test |
|---|---|---|---|
| V13 | Car mode and a desk puck | A new token scope is a permission change; a voiceprint on visitors is biometric processing; hardware is spend | $0. A local Pipecat pipeline over a list snapshot he saves himself, logging to a dry-run file only. |
| V15 | Call the Gaffer | A new ruling; legal and voice-rights sign-off; inbound only | Cents, quoted first: about 40 adversarial questions in a text loop with the numeric gate on every reply. |
| V16 | Voice approvals inside the walls | An Authority ruling; a new token scope; no new recordings of other people | $0. Score about 20 of his phrases against clone takes he already has and stock voices, with the meaning of each result decided first. An approved clone can say any word, so security rests on the paired device and a read-back hash. |

## Killed ideas

- **A dictionary built from corrections (the other half of V06).** `say_corrections` stores chip reclassifications, never misheard words, and content-engine's lexicon forbids his name.
- **A clone twin that takes calls (V17).** A disclosed line can never be a blind test, and a live line cannot get his yes before every ElevenLabs call. Only a stock-voice message line survives, tested locally at $0, with no North Star claim.
- **Ask the episode (V18).** It does not count toward content-engine's number, is no v5 Library asset route, and would show research text to anonymous viewers. Only a $0 text test that answers strictly from the piece survives.
- **Any build on whisper_streaming, vocode, Bolna, oxylabs or the Agora demo,** for the reasons in the table above.

## What landed, and where each part is documented

Krish's 2026-12-04 instruction ("do all of this to its fullest and get it all done, and merge everything to main with updated documentation") started the work in the repositories that own each layer. Each change went through its own repository's walls and pull request. Each repository's own document is the one home of how to use it; this list only points there.

| Use | Repository and pull request | What you can do now | Where it is documented | Not yet done |
|---|---|---|---|---|
| V02, gate the clone | krish-clone #26, #27 | `clone gate --real <his clips> --takes <folder> --out <folder outside the repository>` scores each take on identity and delivery, and with `--labels` reports agreement with his ear | krish-clone `docs/GATE.md`, `README.md` | Not yet run on real takes, which live on his home computer; untrusted until his labels give 80% agreement over 10 takes or more |
| V02, the gate in production | content-engine #1107, #1109 | `ve ingest` and `ve file` refuse a take the gate marked fail, matched by the sha256 of its bytes, reading krish-clone's `gate-report.json` as the piece's `clone-gate.json` | content-engine `docs/ve/RUNBOOK.md` (S3), `docs/ve/ENGINE.md`, `docs/ve/STATUS.md` | Off for any piece with no report |
| V03, a teleprompter that listens | content-engine #1107 | `ve coach <piece> --take <id> --script <script.txt>` writes an advisory take log against the V03 pass bar | content-engine `docs/ve/RUNBOOK.md` (S3), `docs/ve/STATUS.md` | Not yet run on a real take or with sherpa-onnx installed |
| V03 and diarization, the speech benchmark | content-watcher #53, #54 | `content-watch bench-speech <file> --speakers N` compares the default speakers with the opt-in sherpa-onnx kernel; `transcribe --diarizer sherpa` stays opt-in | content-watcher `README.md` ("The second speech kernel"), `AGENTS.md`, `docs/FALLBACKS.md` | Krish picks a kernel from its numbers on his own recordings |
| V07, the push disclosure | full-time #127 | Every morning push says the voices are synthetic | full-time `docs/27-voice-tools.md` | Whether the push should send with no press stays his decision |
| V14, soundbites and the club opener | full-time #127 | Local clips cut at pauses, the disclosure burned in, $0 model and TTS spend | full-time `docs/27-voice-tools.md`, pointed to from `AGENTS.md` (#128) | Using a clip in public is a separate approval |
| V05, the audio critic | full-time #127 | Stopped by its own rule: no human-labelled takes exist | full-time `docs/27-voice-tools.md` | Needs about 10 labelled takes first |
| V06, meter every spoken second; V09 step 1, the orb speaks its receipt | control-center #1083 | Each `/api/voice` transcription writes a meter row in audio seconds; once a filing lands the phone says only where each part went, never his words | control-center `AGENTS.md`, `docs/app/everywhere/orb.md`, `say.md`, `docs/app/os/spend.md` | The real cost per minute is read after a week of rows; the phone speaks only once the Android app is rebuilt |
| V01, the reading | control-center #1083 (read only, counts only) | `taste_reports` held 788 reports on 2026-12-04, 0 from the orb; `orb_turns` held 2 in all. The orb's taste lane exists and is unused, so Decision 1 has no orb reports to count yet | control-center `docs/app/everywhere/orb.md` ("Taste said on the orb") | The trace of the 20 repeats to a spoken first version |
| The neighbours table | ai-harness, this change's sibling | `capabilities.md` names `clone gate` and `content-watch transcribe`, the two another repository can call | `docs/proposals/2026-12-04-voice-tools-in-the-registry.md` | |

V12, the first reading (2026-12-05, read only): Control Center's `meter_daily` held no voice rows at all, no `voice-route` transcription and no ElevenLabs line, because the orb had not been used since the meter went live with #1083. ElevenLabs spend is booked through `reserve_credit_spend` and `growth_credit_spends`, never `meter_daily`, so a voice ceiling would need to read both.

V01, V04, V08, V10, V11, V12, V13, V15 and V16 are not built. Each waits on a decision below, on his home computer, or on a spend he approves first.

## Decisions only Krish can make

All eight are decided: the first on 2026-12-04, the other seven on 2026-12-05, when Krish answered the recommendations with "do the things still open per your recommendation". Each change that follows cites this file and records his ruling in its commit body.

1. **Spoken words as his words. Decided:** Krish, 2026-12-04, "Yes on all those three", in answer to "Should something you say on the orb count as your words for taste, the same as typed words?" A spoken excerpt he confirmed by tap on the orb counts as his words. The code already filed it so (control-center `api/_sayRun.ts`) and taste-engine already files such a report as his words (taste-engine `src/collect/sessionReports.ts`); the second-brain line now says so. The canon's Taste rule is unchanged: it tells a session to send his typed words, and a session holds only typed words. The question as first put: Does a spoken, tap-confirmed orb excerpt count as his words? The code already files orb taste as `krish_words` (`api/_sayRun.ts`), and the second brain says taste counts only his typed words, character for character (`docs/proposals/2026-11-29-the-second-brain.md`, line 60). Code and doctrine disagree. Under "Truth and freshness" that is a reconciliation finding, and only he can settle it.
2. **A voice spend ceiling. Decided:** Krish, 2026-12-05, "do the things still open per your recommendation". $10 a month for all voice (transcription in `meter_daily` plus ElevenLabs in `growth_credit_spends`), separate from the $18 fleet model ceiling, which covers chat and embed only. An email at 80%, never a hard stop that silences the orb; a failed read is unknown, never zero. It lives in control-center's money alerts (`api/_moneyAlerts.ts`, through `src/lib/ownerEmail.ts`).
3. **An ADR-045 amendment. Decided, narrowly:** Krish, 2026-12-05, "do the things still open per your recommendation". The phone's own text to speech may read the filing receipt aloud, place names only and never his words (`spokenReceipt`); that is not a second recorder or voice route, so `check-one-door` rules 1 and 2 stand. No second recorder and no live conversation runtime. Noted in control-center `docs/DECISIONS/045-two-doors-one-filer.md`.
4. **Device token scope. Decided, No:** Krish, 2026-12-05, "do the things still open per your recommendation". The orb token is not widened to `/api/act` and no new device token is made for walk-out debriefs (V10); the widget's SALES card already marks meetings.
5. **Voice approvals and the Authority wall. Decided, No:** Krish, 2026-12-05, "do the things still open per your recommendation". No spoken approval (V16). Clear stays his only yes, and the Authority wall is unchanged.
6. **A filing hook on content-watcher `transcribe`. Decided, No:** Krish, 2026-12-05, "do the things still open per your recommendation". It stays local only and files nothing (content-watcher `AGENTS.md`); private recordings stay on one machine.
7. **Full Time Ask scope. Decided, no change:** Krish, 2026-12-05, "do the things still open per your recommendation". Talking to a pundit stays after adoption, as he ruled on 2026-10-26; "Live match conversation" stays a non-goal and V15 stays a text test.
8. **Creating `krishanraja/voice-engine`. Decided, not yet:** Krish, 2026-12-05, "do the things still open per your recommendation". No repository and no registry row until the Sunday interviewer test (V04) passes; creating it then comes back to him.

Also his, under the Authority and spend rules as they already stand:

- Every ElevenLabs generation or regeneration, quoted first, with `reserve_credit_spend`.
- Any model call beyond the free tests, hardware, telephony minutes and any hosted voice fees.
- Any new processor: a carrier, Deepgram, LiveKit, Pipecat Cloud, or hosted speech to text for listener audio.
- Putting his recorded clips on the worker, sending blind-panel SendLinks to a list he names, and any third-party voice data.

**Decided, Krish, 2026-12-04** ("Yes on all those three", in answer to "Should the morning push send to every subscriber with no press from you?"): the push keeps sending with no press, carrying the synthetic-voice disclosure (full-time `docs/27-voice-tools.md`). Also decided the same day: he labels clone takes so `clone gate` can be trusted (krish-clone `docs/GATE.md`, "Labelling takes"). As first written: full-time's morning push sends to every subscriber with no press and no synthetic-voice disclosure (`src/routes/api/public/cron.daily-drop.ts`, lines 98 to 105, as read on 2026-12-04). The full-time session started today is gating it; whether the push should send at all is his.

## What this file does not change

No contract, skill, canon block or routing row. The registry rows changed only to point at what landed (docs/proposals/2026-12-04-voice-tools-in-the-registry.md). The decisions above change nothing here either: each one is carried out, or held, in the repository that owns it.
