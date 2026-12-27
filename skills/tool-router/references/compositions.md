# Compositions: chains of tools that end in one finished piece

Use when the outcome is something a person will receive, open, watch, hear, attend or use. `tool-router`'s compose section says when and how; this file holds the chain shapes and the handoffs.

How it was read. On 26 December 2026 fifteen read-only passes loaded the schemas of the tools connected to a Claude Code cloud session and made free reads (balances, model lists, guides, price estimates). Nothing was generated, sent or published during those reads. On 27 December 2026 every operation named here was found again in the live tool lists, and which of them can cost money or reach somebody was read from their schemas that day; the table "What this file said before 27 December 2026" holds each line that second reading changed. The handoffs, balances and limits are still those of 26 December. A shape that has since been run from end to end says so in a line that begins "Run on", with what was measured and what the run taught; a shape with no such line has not been run. Every shape is a lead: confirm each operation in the live schema, and treat an operation that is no longer there as a gap. Some rules of assembly rest on something other than a tool read, and each says so: his standing rulings, the cloud environment as it was set that day, or outside reading that reached the session only as search summaries. Re-check by 26 January 2027, counted from the older of the two days; after that date treat the shapes as unverified until a live read confirms them.

This file grants no authority. Each step keeps the rule that already governs it, in the operating contract's Authority section and in `tool-router`: where a tool may be used is its placement in Control Center's catalogue, and what needs Krish's yes is decided there, never here. "Waits for his yes" below marks an operation that can cost money or reach somebody; an approval the contract already records still counts, and this file neither gives one nor takes one away.

## The five places in a chain

| Place | What fills it | Where to look |
|---|---|---|
| Source | Material only he has: his recorded words and footage, his approved taste, research and evidence already on file, the fleet's own record | The venture's own state; the neighbours table in `krish-principles`; `find_research`; `get_approved_taste` |
| Makers | The generators, editors and builders that turn the source into parts | The live tool inventory and Control Center's catalogue |
| Finishing | The cut, the sound, the sizes each channel needs, the captions | Usually inside the same provider as the makers |
| Check | What runs before he sees it: the voice check on words in his name, the fact and source check, the sameness score, a look at the rendered result | `check_voice`, `verification-loop`, and `divergent_score` with the obvious answers passed in (without them, or with its judge on, it calls a paid model and waits for his yes) |
| Delivery and results | How it reaches the person, and how its effect is read afterwards | A draft in his box, a tracked link, a post saved as a draft with no publishing time, a page he shares; then the read that counts opens, views or replies |

A chain with nothing in the first place is something any operator with the same subscriptions could make. Say so in the plan.

## Rules of assembly

1. **One chain, one place.** The cloud environment read that day allowed only two media hosts, so its container could not be where picture, voice and music are joined. That list is a setting he can change with one approval. Until he does, assemble inside one provider's own machine or flow (an ElevenLabs flow, Higgsfield's sandbox, HeyGen's sandbox, a Riverside edit) and move only the finished file.
2. **Words, numbers, logos and a speaking mouth are built in code or filmed.** Control Center's catalogue places type, numbers and diagrams with the tools that build in code (its Codex and Creago rows), with generated stills behind them.
3. **Price before anything is spent.** Two kinds of price read were last seen. The first can do nothing else, so anyone may call it: Higgsfield `estimate_image_cost`, `estimate_video_cost` and `estimate_audio_cost`; HeyGen `get_video_model_costs`; Suno `audio-costs` (stems, MIDI and sounds only; a song has no free estimate and is priced as unknown). The second is a call that generates and spends unless one setting is right: Higgsfield `canvas_run`, which shows only its price with confirm false, and ElevenLabs generation calls, which do so with `estimate_only` true. With that setting the call prepares: it checks the exact input and shows the price, and it makes and spends nothing, which is all that the contract's rule `cloud-tool-access-in-every-session.preparing-a-chargeable-operation` allows before a yes. Without the setting it is the chargeable call and waits for his yes, as any other use does. Only the session that shows him the plan reads a price of the second kind; a helper of a compose run never makes that call and writes "not read" (`references/compose-run.md`, "The rules for every step"). A step with no estimate and no measured unit cost is priced as unknown, never as free.
4. **Plan the drafts on the cheapest model that answers the open question.** The same clip can cost several times more on one model than on another, so read both estimates live. Keep the better model for the take he picks. Nothing is generated until its spend is approved.
5. **Sound for a published piece comes from the licensed library, only where its placement covers that use.** Read the library's placement in Control Center's catalogue and his ruling of 26 October 2026 for which ventures and channels it covers, and save the recording ID beside the asset. For any use the placement does not name, read the plan's current terms and mark the licence as not confirmed until that is done. Generated music stays in drafts and internal work until its licence has been read for that use.
6. **His real recorded material comes before any synthetic copy of him.** His cloned voice and face may be proposed only for the uses his ruling of 22 October 2026 places them on, which the krish-clone repository holds, and they stay a backup until they are convincing. Each use follows that repository's registry and rules, the labelling of a synthetic piece included.
7. **One decision.** The whole chain reaches him as one plan with its price and the first proof it proposes to make, filed once with `register_krish_action` and the evidence that will close it (`board_press`, `gmail_sent`, `pr_merged`, `buffer_scheduled`, or `tick`). A yes to the plan carries no approval for any later step (`authority.never-publish-post-send`).
8. **Record the piece.** Venture, outcome, asset, the tools that made it and what each cost, on the generation's own record. An engine's session also reserves with `reserve_credit_spend` before each paid generation and settles with `settle_credit_spend` after it; a session that is not an engine has no spend ledger.

## Chain shapes

Operation names were read on 26 December 2026 and seen again on 27 December.

### A clip cut from his own recorded words (Riverside)

- Source: `search_riverside` returns the recording that holds the passage. `search_recording_transcripts_exact` finds an exact phrase, and looks only at the last 120 days unless it is given an earlier start date, so an empty answer from it is not proof that he never said it.
- Make and finish: `editing_create_edit_from_recording`, then the word-timed transcript and the cut, filler, pause, layout, caption and brand operations in the `editing_` family; `exports_create_export` renders, and `exports_get_export` returns a signed link that lasts about an hour.
- Deliver: the exported file, for him to watch. `social_upload_create` posts to a public social account, at once unless a time is given, and the connector cannot take a post back once it is out, so it waits for his yes on the exact clip, caption, account and time.
- Unproven: whether another tool accepts the export link. The archive is shared with other hosts, so reuse only recordings of him alone until ownership is settled.
- **Run on 26 December 2026, from the source to a file he can watch.** One recording was copied into an edit (`editing_create_edit_from_recording`, not refused for this account), cut to one passage (`editing_resolve_transcript_selection` with intent keep and a time range returns the cuts, which go to `editing_cut_time_ranges` unchanged), captioned (`editing_set_captions`) and exported (`exports_create_export`, `exports_get_export`). The result was 57.2 seconds at 1080 by 1920 with him on camera throughout. The account's credit balance was 12,000 before and after three exports, so none of these steps drew on it. Delivery to anyone but him has not been run. What the run taught:
  - `platform_list_recordings` and `platform_get_transcript` were enough to find the recording and the passage.
  - A speaker label is not proof of one speaker. Three of four recordings labelled with only his name held several voices, so read what is said.
  - A transcript does not show whether there is a picture. The first cut came out as captions over a black picture, because the second half of that recording has none, and only looking at frames of the exported file showed it. Before choosing a passage, export a few seconds sampled from across the recording at the lowest quality and look at the frames.

### A narrated piece inside one ElevenLabs flow, saved as an app

- Make: `creative_create_flow` first, so every node sits on one flow; a speech node (`creative_generate_speech`, one take, a voice id from `creative_list_voices` or `voices_list_mine`; the second list can include his cloned voice, which needs his yes each time and is never saved as the default voice in an app), image nodes for stills, the composition or editor node, and the reframe node for each channel's size.
- Check: `check_voice` on the script before the speech node; `creative_transcribe_audio` returns word timings for captions; it is charged for each run, so it waits for his yes with its price from `estimate_only`.
- Repeat: `creative_create_app` turns the tested flow into something any later session can run by id with `creative_run_app`. Every run is charged, so each one needs its price read and waits for its own yes. Creating the app with `publish_current_flow` on publishes the flow to everybody it is shared with, so leave that off, or it waits for his yes.
- Unproven: the credit cost of each node until `estimate_only` is read on a real flow.

### Rows of data into finished cards (Canva)

- Source: rows from a database read, a sheet or the evidence store.
- Make: `get-design-dataset` shows a design's named slots; `autofill-design` fills them into a new design; `edit-design-v2` can tag an element as a slot so a new template can be made by code.
- Finish and deliver: `resize-design` for each shape, `export-design` to PDF or PNG, then a Buffer post saved as a draft (`create_post` with `saveToDraft` true; without it Buffer adds the post to the queue and publishes it, which waits for his yes), or a file in his Drive.
- Unproven: whether Buffer's `upload_asset` accepts Canva's export link; its schema refuses a temporary host.

### Music cut to the piece (Epidemic Sound, within its placement)

- Cut to length: `SearchRecordings`, then `EditRecording` with the target length in milliseconds (five minutes at most) and a required passage pinned at an offset, so the peak lands on the reveal; `PollEditRecordingJob`, then `DownloadRecordingEdit`. The schema does not say whether an edit is charged, so its price is unknown and it waits for his yes until one has been measured.
- Step back under speech: `CreateAdaptStyleDraft` can redraw a track's energy over time. The curve is drawn in the original track's own time, and finalising a restyle spends restyle credits and is his yes.
- These are two separate jobs on the same catalogue track, and neither takes the other's output: the edit refuses a restyled version. Doing both on one piece, joined with `CreateComposeDraft`, is unproven.

### Motion built in code

- Higgsfield `sandbox_exec` with the `video-editing` preset instructions (`get_preset_instructions`) renders a scripted timeline to MP4 without calling a generator; a Codex card is the route when the build belongs on his computer.
- 21st Dev `create` with type video builds an editable video from blocks at no cost; with type component it spends AI credits, and with share set to link anyone who has the link can open the result, and each of those waits for his yes.
- Its `more` tool reaches a PNG of one frame (a small hourly budget) and the MP4 export (plan quota, cost not yet read). The same tool publishes to his public profile. An export or a publish waits for his yes.
- Background pictures for it: `generate_image`, layer separation into transparent layers, and the vector models that return SVG. Each of these is paid from credits and waits for his yes.

### Free 3D scenes before paid motion (Higgsfield)

- `scene_builder_3d_create_project` and `scene_builder_3d_run_python` build, light and render a scene at no credit cost. A chosen render becomes the first frame of `scene_builder_3d_generate_video`, which is paid and waits for his pick.

### A page that runs (Claude artifacts)

- Read `describe_capabilities` first. A page can have Claude answer inside it and keep a shared database that a session refreshes with the `db_` tools. It reads the connectors of whoever has it open, under that viewer's own sign-in and consent, so it shows his live data only to him. To show anyone else his data, a session writes it into the page's database or files first.
- Sharing is his press, and so is exporting a deck as a file from the deck's own share menu. A viewer outside his organisation gets no live connector data, so a client receives an exported file or a tracked link.

### A voice agent that answers people who come to it (ElevenLabs agents)

- Knowledge: `agents_create_kb_crawl` or `agents_create_kb_text`. Agent: `agents_create` with the words written by hand, or `agents_generate`, where a model writes them; its schema does not say what that costs, so it waits for his yes. Before anyone meets it: `agents_create_test` and `agents_create_simulation_test` write the tests, and `agents_run_tests` runs them, which is charged for each simulated conversation and waits for his yes. Where people find it: `agents_get_link` or `agents_get_widget`.
- Inbound only. `agents_outbound_call` and `agents_submit_batch_call` are outside his rules on contacting people. Live traffic, private text loaded as knowledge and his cloned voice each fall under the contract's Authority rules.
- **Run on 26 December 2026, as far as the link, with no person on a call yet.** An interviewer was created with its words written by hand (`agents_create`, a stock voice from `creative_list_voices`), given an end-call tool, a guard, the answers to collect, a time limit and privacy settings (the `agents_update_` family), and tested by simulated callers (`agents_create_simulation_test`, `agents_run_tests`, `agents_get_test_run_summary`, `agents_get_test_result`). It took four rounds by the platform's own judge: none of one, then four of six, then eight of eight, then seven of seven. Twenty-two simulated conversations used 11,517 credits, read as the change in the account's balance. What the runs taught:
  - A new agent ran on a language model nobody had chosen. Set the agent's model, the guard's model and the analysis model on purpose: each one is a provider that reads the caller's words.
  - A guard judged by a small model blocked the agent's own scripted question, then blocked its own correction, and ended the call. A guard needs the exact lines it must always allow, and a test.
  - The built-in prompt-injection guard cut a call off while the agent was refusing correctly, with no retry. A custom guard set to retry kept the call going.
  - The provider's own connector would not show the balance. Control Center's gateway did (`elevenlabs.allowance`).
  - The simulated callers type. Nothing here shows how the agent sounds or how long it pauses when spoken, so the first spoken call is the test of that.
- **Found on 27 December 2026 by the first finished run of the compose command, and confirmed in the schemas that day; none of it has been done yet.**
  - `agents_get_link` returns a link that anyone who holds it can use. Before one is given to a real person, `agents_update_operations` sets what it needs: sign-in, a low daily limit, and an allowed address together with the separate switch that refuses a caller who does not say where they come from. That switch is off unless it is set. The operation changes who can open the agent, so it waits for his yes.
  - The same call holds how many days a conversation is kept and, apart from it, whether the transcript is deleted. Read both back before telling anybody how long their words are kept.
  - Changing the agent with one of the `agents_update_` calls throws away a draft that has not been published, attached tests included. Finish the settings, publish, and only then run the tests.
  - `agents_query_workspace_conversations` adds up credits and seconds for each agent, which measures one agent apart from the rest of the account.
  - The platform's own judge passing a conversation is one model's opinion. A separate reader of the transcripts found faults in runs the judge had passed: the agent speaking its reasoning aloud, numbering its questions, and asking again a question already answered. Read the transcripts, and run each case more than once before a client meets the agent.
  - Each run is one sample. A fault absent in one round came back in the next with no change that explains it.

### A session, a webinar or a room (Riverside)

- Before: `webinar_create_event` (its sign-up page is public at once, so it waits for his yes), question-answering sources, polls, and `scheduling_generate_event_brief` for the host.
- After: `scheduling_get_event_debrief` returns the best moments with their quotes and the recording's session id. Confirm each quote word for word in the transcript before it is used, and take the project id from `platform_get_recording` before creating the edit for the clip shape above.

### Evidence before words

- `find_research` first. Then Search Console reads that use no credits, and the gateway's free reads where the connection is granted them.
- Podchaser's spoken-word search and audience filters (`search_transcripts`, `search_podcasts`) draw on Podchaser's allowance and are reserved by his rulings of 18 November 2026 for the engines its placement names. Any other session hands the question to the engine that owns it, or waits for his yes.
- An Apify actor is a paid run. A growth engine runs it inside its own ceiling, and any other session needs his approval first. Use one priced per event or per result with its cap set (`maxTotalChargeUsd` or `maxItems`; each is ignored on any other pricing, so read the pricing in `fetch-actor-details` and bound the work in the actor's own input).
- File what was found with `add_piece_material` (kind research) and cite it by id.

### Tracked delivery to one person

- `make_send_link` for the file, then the email on the route Control Center's send-links document names, which waits for his yes to the exact words, and `read_send_link` for the opens. The Claude Gmail connector rewrites every link it writes into a draft as a redirect that shows a warning page after about a day (tested 13 and 14 November 2026), so a draft made with it spoils the link.
- Limits: a file in his Drive of up to 25 MB, for one person who is a contact on record. A larger finished object can go only from the two content libraries the tool names, so a larger file for any other venture has no tracked route yet.

## Handoffs nobody has shown working

- A file moved from one provider to another by signed link: a Riverside export into Higgsfield (`media_import_url`), an ElevenLabs file into HeyGen, any finished cut into Buffer.
- A scheduled session writing to an artifact's database with nobody present.
- Any chain that needs Runway until its connector is reconnected, HeyGen's single-presenter tools from a cloud session, or Creago away from his own computer.

Run a handoff test with files that already exist, at zero or near zero credits, before a plan depends on one. A test that writes anywhere is a write and waits for his yes.

## What this file said before 27 December 2026

Each line below stood in this file from 26 to 27 December 2026, when every operation it names was classed by the most it can do. It is kept so that the earlier claim, and the day it stopped being this file's word, stay readable. Follow the text above, never this table.

| Where | Said until 27 December 2026 | Why it was replaced |
|---|---|---|
| The five places, Check | `divergent_score` checks sameness, with no condition. | Without the obvious answers passed in, or with its judge on, it calls a paid model, so it waits for his yes. |
| Rules of assembly, 3 | `canvas_run` with confirm false, and ElevenLabs generation calls with `estimate_only` true, are free estimates that any session may read. | Still free. The same calls generate and spend with the setting the other way, which the line did not say, so only the session that shows him the plan reads them, and a helper of a compose run does not. |
| A narrated piece | `creative_transcribe_audio` returns word timings, with no price. | Its schema prices each run, so it waits for his yes. |
| A narrated piece | `creative_create_app` turns a tested flow into an app, with no limit named. | With `publish_current_flow` on it publishes to everybody the flow is shared with, so it waits for his yes. |
| Rows into cards | Without `saveToDraft`, `create_post` publishes, and the line stopped there. | Publishing waits for his yes, and the line now says so. |
| Music cut to the piece | `EditRecording` cuts to length, with no price named. | Its schema does not say whether an edit is charged, so it waits for his yes until one has been measured. |
| Motion built in code | 21st Dev `create` and `more` were named with their plan limits only. | One spends AI credits for a component and can open a link to anyone, the other can publish to his public profile. Each waits for his yes. |
| Motion built in code | `generate_image` and layer separation were named with no price. | They are paid from credits, and each waits for his yes. |
| A voice agent | `agents_generate` was the way to make the agent, and `agents_run_tests` was named with no price. | A model writes the first at a cost its schema does not give, and the second is charged for each simulated conversation. Each waits for his yes. |
| Evidence before words | `search_transcripts` and `search_podcasts` were named as reserved for two engines only. | They also draw on a paid allowance, so any other session waits for his yes. |
| Tracked delivery | `make_send_link` was followed by an email with "his approval of the exact words". | The same rule, now in the words the check looks for: it waits for his yes. |

## When a chain has run

Add the date, what ran and what was measured to the shape above through a pull request, and move the handoff out of the unproven list once it has been seen working. Measured unit costs belong in Control Center's catalogue, their one home, not here.
