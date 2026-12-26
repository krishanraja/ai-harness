# Compositions: chains of tools that end in one finished piece

Use when the outcome is something a person will receive, open, watch, hear, attend or use. `tool-router`'s compose section says when and how; this file holds the chain shapes and the handoffs.

How it was read. On 26 December 2026 fifteen read-only passes loaded the schemas of the tools connected to a Claude Code cloud session and made free reads (balances, model lists, guides, price estimates). Nothing was generated, sent or published, and no chain below has been run from end to end. Every shape is a lead: confirm each operation in the live schema, and treat an operation that is no longer there as a gap. Some rules of assembly rest on something other than a tool read, and each says so: his standing rulings, the cloud environment as it was set that day, or outside reading that reached the session only as search summaries. Re-check by 26 January 2027; after that date treat the shapes as unverified until a live read confirms them.

This file grants no authority. Each step keeps the rule that already governs it: placements, stills before video, allocation is not production, the exact-plan approval for a paid gateway call, and Krish's yes for anything that sends, posts, publishes, uses his cloned voice or face, makes a page public, or spends outside an allocation he approved that week or a standing ruling that names the tool. A subscription with credits left is not an approval.

## The five places in a chain

| Place | What fills it | Where to look |
|---|---|---|
| Source | Material only he has: his recorded words and footage, his approved taste, research and evidence already on file, the fleet's own record | The venture's own state; the neighbours table in `krish-principles`; `find_research`; `get_approved_taste` |
| Makers | The generators, editors and builders that turn the source into parts | The live tool inventory and Control Center's catalogue |
| Finishing | The cut, the sound, the sizes each channel needs, the captions | Usually inside the same provider as the makers |
| Check | What runs before he sees it: the voice check on words in his name, the fact and source check, the sameness score, a look at the rendered result | `check_voice`, `divergent_score`, `verification-loop` |
| Delivery and results | How it reaches the person, and how its effect is read afterwards | A draft in his box, a tracked link, a post saved as a draft with no publishing time, a page he shares; then the read that counts opens, views or replies |

A chain with nothing in the first place is something any operator with the same subscriptions could make. Say so in the plan.

## Rules of assembly

1. **One chain, one place.** The cloud environment read that day allowed only two media hosts, so its container could not be where picture, voice and music are joined. That list is a setting he can change with one approval. Until he does, assemble inside one provider's own machine or flow (an ElevenLabs flow, Higgsfield's sandbox, HeyGen's sandbox, a Riverside edit) and move only the finished file.
2. **Words, numbers, logos and a speaking mouth are built in code or filmed.** This is his placement rule for the generators, and outside studies read as search summaries report that generated video often gets on-screen text wrong. Generated stills serve as background pictures behind type that code draws.
3. **Price before anything is spent.** Free estimates last seen: Higgsfield `estimate_image_cost`, `estimate_video_cost`, `estimate_audio_cost`, and `canvas_run` with confirm false; ElevenLabs generation calls with `estimate_only` true; HeyGen `get_video_model_costs`; Suno `audio-costs` (stems, MIDI and sounds only; a song has no free estimate and is priced as unknown). A step with no estimate and no measured unit cost is priced as unknown, never as free.
4. **Plan the drafts on the cheapest model that answers the open question.** The same clip can cost several times more on one model than on another, so read both estimates live. Keep the better model for the take he picks. Nothing is generated until its spend is approved.
5. **Sound for a piece published on his own channels comes from the licensed library**, Epidemic Sound, for Heartside, Full Time and makeyourmindup, with its recording ID saved beside the asset. His ruling of 26 October 2026 excludes paid adverts. For any other venture, a client's file or any other use, read the plan's current terms and mark the licence as not confirmed until that is done. Generated music stays in drafts and internal work until its licence has been read for that use.
6. **His real recorded material comes before any synthetic copy of him.** His cloned voice and face are placed on two uses only, Mindmake outreach and makeyourmindup shorts (Ruling, Krish, 2026-10-22), and stay a backup until they are convincing. Each use needs an entry in the krish-clone registry, words that passed `check_voice`, and his yes each time. Whether the finished piece is labelled as synthetic follows the krish-clone repository's rules.
7. **One decision.** The whole chain reaches him as one plan with its price and the first proof it proposes to make, filed once with `register_krish_action` and the evidence that will close it (`board_press`, `gmail_sent`, `pr_merged`, `buffer_scheduled`, or `tick`). A yes to the plan is not a yes to a later send, post, paid gateway call or use of his cloned voice or face: each still waits for its own yes immediately before it happens.
8. **Record the piece.** Venture, outcome, asset, the tools that made it and what each cost, on the generation's own record. An engine's session also reserves with `reserve_credit_spend` before each paid generation and settles with `settle_credit_spend` after it; a session that is not an engine has no spend ledger.

## Chain shapes

Operation names are as the schemas gave them on 26 December 2026.

### A clip cut from his own recorded words (Riverside)

- Source: `search_riverside` returns the recording that holds the passage. `search_recording_transcripts_exact` finds an exact phrase, and looks only at the last 120 days unless it is given an earlier start date, so an empty answer from it is not proof that he never said it.
- Make and finish: `editing_create_edit_from_recording`, then the word-timed transcript and the cut, filler, pause, layout, caption and brand operations in the `editing_` family; `exports_create_export` renders, and `exports_get_export` returns a signed link that lasts about an hour.
- Deliver: the exported file, for him to watch. `social_upload_create` posts to a public social account, at once unless a time is given, and the connector cannot take a post back once it is out, so it waits for his yes on the exact clip, caption, account and time.
- Unproven: creating an edit can be refused for an account; whether another tool accepts the export link. The archive is shared with other hosts, so reuse only recordings of him alone until ownership is settled.

### A narrated piece inside one ElevenLabs flow, saved as an app

- Make: `creative_create_flow` first, so every node sits on one flow; a speech node (`creative_generate_speech`, one take, a voice id from `creative_list_voices` or `voices_list_mine`; the second list can include his cloned voice, which needs his yes each time and is never saved as the default voice in an app), image nodes for stills, the composition or editor node, and the reframe node for each channel's size.
- Check: `check_voice` on the script before the speech node; `creative_transcribe_audio` returns word timings for captions.
- Repeat: `creative_create_app` turns the tested flow into something any later session can run by id with `creative_run_app`. Every run is charged, so each one needs its price read and its own approval.
- Unproven: the credit cost of each node until `estimate_only` is read on a real flow.

### Rows of data into finished cards (Canva)

- Source: rows from a database read, a sheet or the evidence store.
- Make: `get-design-dataset` shows a design's named slots; `autofill-design` fills them into a new design; `edit-design-v2` can tag an element as a slot so a new template can be made by code.
- Finish and deliver: `resize-design` for each shape, `export-design` to PDF or PNG, then a Buffer post saved as a draft (`create_post` with `saveToDraft` true; without it Buffer adds the post to the queue and publishes it), or a file in his Drive.
- Unproven: whether Buffer's `upload_asset` accepts Canva's export link; its schema refuses a temporary host.

### Music cut to the piece (Epidemic Sound; his own channels only, never a paid advert)

- Cut to length: `SearchRecordings`, then `EditRecording` with the target length in milliseconds (five minutes at most) and a required passage pinned at an offset, so the peak lands on the reveal; `PollEditRecordingJob`, then `DownloadRecordingEdit`.
- Step back under speech: `CreateAdaptStyleDraft` can redraw a track's energy over time. The curve is drawn in the original track's own time, and finalising a restyle spends restyle credits and is his yes.
- These are two separate jobs on the same catalogue track, and neither takes the other's output: `EditRecording` refuses a restyled version. Doing both on one piece, joined with `CreateComposeDraft`, is unproven.

### Motion built in code

- Higgsfield `sandbox_exec` with the `video-editing` preset instructions (`get_preset_instructions`) renders a scripted timeline to MP4 without calling a generator; 21st Dev `create` with type video builds an editable video from blocks, and its `more` tool reaches a PNG of one frame (a small hourly budget) and the MP4 export (plan quota, cost not yet read); a Codex card is the route when the build belongs on his computer.
- Background pictures for it: `generate_image`, layer separation into transparent layers, and the vector models that return SVG.

### Free 3D scenes before paid motion (Higgsfield)

- `scene_builder_3d_create_project` and `scene_builder_3d_run_python` build, light and render a scene at no credit cost. A chosen render becomes the first frame of `scene_builder_3d_generate_video`, which is paid and waits for his pick.

### A page that runs (Claude artifacts)

- Read `describe_capabilities` first. A page can have Claude answer inside it and keep a shared database that a session refreshes with the `db_` tools. It reads the connectors of whoever has it open, under that viewer's own sign-in and consent, so it shows his live data only to him. To show anyone else his data, a session writes it into the page's database or files first.
- Sharing is his press, and so is exporting a deck as a file from the deck's own share menu. A viewer outside his organisation gets no live connector data, so a client receives an exported file or a tracked link.

### A voice agent that answers people who come to it (ElevenLabs agents)

- Knowledge: `agents_create_kb_crawl` or `agents_create_kb_text`. Agent: `agents_generate`. Before anyone meets it: `agents_create_test` and `agents_create_simulation_test`, then `agents_run_tests`. Where people find it: `agents_get_link` or `agents_get_widget`.
- Inbound only. `agents_outbound_call` and `agents_submit_batch_call` are outside his rules on contacting people. Live traffic, private text loaded as knowledge, and his cloned voice are each his yes.

### A session, a webinar or a room (Riverside)

- Before: `webinar_create_event` (its sign-up page is public at once, so it waits for his yes), question-answering sources, polls, and `scheduling_generate_event_brief` for the host.
- After: `scheduling_get_event_debrief` returns the best moments with their quotes and the recording's session id. Confirm each quote word for word in the transcript before it is used, and take the project id from `platform_get_recording` before creating the edit for the clip shape above.

### Evidence before words

- `find_research` first. Then Search Console reads that use no credits, and the gateway's free reads where the connection is granted them.
- Podchaser's spoken-word search and audience filters (`search_transcripts`, `search_podcasts`) are for growth-mindmake and growth-makeyourmindup: his rulings of 18 November 2026 reserve it for them, and another venture hands the question to the engine that owns it.
- An Apify actor is a paid run. A growth engine runs it inside its own ceiling, and any other session needs his approval first. Use one priced per event or per result with its cap set (`maxTotalChargeUsd` or `maxItems`; each is ignored on any other pricing, so read the pricing in `fetch-actor-details` and bound the work in the actor's own input).
- File what was found with `add_piece_material` (kind research) and cite it by id.

### Tracked delivery to one person

- `make_send_link` for the file, then the email on the route Control Center's send-links document names, his approval of the exact words, and `read_send_link` for the opens. The Claude Gmail connector rewrites every link it writes into a draft as a redirect that shows a warning page after about a day (tested 13 and 14 November 2026), so a draft made with it spoils the link.
- Limits: a file in his Drive of up to 25 MB, for one person who is a contact on record. A larger finished object can go only from the two content libraries the tool names, so a larger file for any other venture has no tracked route yet.

## Handoffs nobody has shown working

- A file moved from one provider to another by signed link: a Riverside export into Higgsfield (`media_import_url`), an ElevenLabs file into HeyGen, any finished cut into Buffer.
- A scheduled session writing to an artifact's database with nobody present.
- Any chain that needs Runway until its connector is reconnected, HeyGen's single-presenter tools from a cloud session, or Creago away from his own computer.

Run a handoff test with files that already exist, at zero or near zero credits, before a plan depends on one. A test that writes anywhere is a write and waits for his yes.

## When a chain has run

Add the date, what ran and what was measured to the shape above through a pull request, and move the handoff out of the unproven list once it has been seen working. Measured unit costs belong in Control Center's catalogue, their one home, not here.
