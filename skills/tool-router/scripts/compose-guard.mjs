#!/usr/bin/env node
/**
 * The guard of the compose command's helpers (compose-reader.md beside this file).
 *
 * Claude Code runs it before every call a helper makes, with the call on standard input. It lets a fixed list of reads
 * through and refuses everything else: exit code 2 stops the call, and any fault in here stops it too. A read that is
 * missing from the list is refused as well, which costs a plan one fact and never costs money. No tool that can make,
 * change, spend or send anything is on the list, not even one that would only show its price: that price is read by
 * the session that brings Krish the plan.
 *
 * READS, the day they were last read in the live tools and the day they must be read again (the re-check date of
 * references/compositions.md, which the nightly audit watches) are written by scripts/render-compose.mjs of krishanraja/ai-harness from state/tool-operations.json. Change it there.
 *
 *   node compose-guard.mjs --list    print what a helper may call, for a coding tool that has no such guard
 */
/** By tool, the operations that only look and can do nothing else. */
export const READS = {"apify":["fetch-actor-details"],"buffer":["get_account","list_channels"],"canva":["get-design-dataset","get-export-formats","get-video-production-guide","help","list-brand-kits","search-brand-templates"],"claudeartifacts":["describe_capabilities","describe_type","guide","list_types"],"controlcenter":["check_voice","find_research","get_ai_answers","get_api_gateway_catalog","get_apify_learnings","get_approved_taste","get_drive_home","get_engine_brief","get_engine_credits","get_piece_board","get_route_gaps","get_service_economics_snapshot","get_skill","get_tool_value_catalog","get_venture_state","get_work_context","list_krish_actions","read_piece_material","read_send_link"],"elevenlabs":["account_get_usage","agents_calculate_llm_usage","agents_get_link","agents_get_test_result","agents_get_test_run_summary","agents_get_usage_limits","agents_get_widget","agents_list_llms","agents_query_workspace_conversations","creative_get_flow_node_types","creative_get_guide","creative_get_model_guide","creative_get_model_schema","creative_list_voices","voices_list_mine"],"epidemicsound":["GetAdaptationEntitlements","PollEditRecordingJob","SearchRecordings","SearchSoundEffects"],"heygen":["find_skill","get_account_info","get_image_models","get_video_model_costs","get_video_models","get_video_voice_capabilities"],"higgsfield":["apps_describe","apps_search","balance","editing_room_get_prices","editing_room_list_presets","estimate_audio_cost","estimate_image_cost","estimate_video_cost","get_preset_instructions","get_presets","list_voices","models_explore","show_plans_and_credits","show_usage_limits","workspace_credits"],"podchaser":["get_reference","get_usage"],"riverside":["editing_get_captions_presets","editing_get_editing_guide","editing_list_layouts","editing_resolve_transcript_selection","exports_get_export","platform_get_credit_balance","platform_get_recording","platform_get_transcript","platform_list_recordings","scheduling_get_event_debrief","search_recording_transcripts_exact","search_riverside"],"suno":["account-usage","audio-costs","visuals-models"]}
export const READS_SEEN = '2026-12-27'
export const READS_AGAIN_BY = '2027-01-26'

/** What a helper needs to work at all: read a file, load a tool's schema, hand back its answer. */
const OWN = new Set(['Read', 'Grep', 'Glob', 'ToolSearch', 'StructuredOutput', 'SubagentHandback'])
/** The first helper of a run asks to read this file, to prove that the guard is here. Its answer may name the file, so only the read is refused. */
const CHECK = '/compose-guard-check'

/** "mcp__claude_ai_ElevenLabs__x", "mcp__ElevenLabs__x" and "21st Dev" name a tool by its letters and digits. */
const key = (server) => server.toLowerCase().replace(/^claude_ai_/, '').replace(/[^a-z0-9]+/g, '')

/** Null when the call may go ahead, else why not. Pure. Once the list is past its date, a read on it may have started
 *  to cost money without anybody looking, so only Control Center's own reads go through until it has been read again. */
export function refusal(call, { reads = READS, today = new Date().toISOString().slice(0, 10) } = {}) {
  const name = call?.tool_name, input = call?.tool_input ?? {}
  if (typeof name !== 'string' || !name) return 'a call with no name'
  if (OWN.has(name)) return name === 'Read' && String(input.file_path).endsWith(CHECK) ? 'this is the check that the guard is running' : null
  const m = /^mcp__(.+?)__(.+)$/.exec(name)
  if (!m) return `${name} is not a read`
  if (!reads[key(m[1])]?.includes(m[2])) return `${name} is not on the list of reads a compose helper may make`
  return today > READS_AGAIN_BY && key(m[1]) !== 'controlcenter' ? `${name} was on a list that had to be read again by ${READS_AGAIN_BY}` : null
}

// Started by a word and not by comparing paths: a linked folder would make the two differ, and the guard would do nothing.
if (process.argv.includes('--list')) {
  console.log(`Last read in the live tools on ${READS_SEEN}. To be read again by ${READS_AGAIN_BY}: after that day, call only the reads of controlcenter below.`)
  for (const [tool, reads] of Object.entries(READS)) console.log(`${tool}: ${reads.join(', ')}`)
} else if (process.argv.includes('--hook')) {
  let why = 'the call could not be read'
  try {
    let text = ''
    for await (const chunk of process.stdin) text += chunk
    why = refusal(JSON.parse(text))
  } catch { /* unread is refused */ }
  if (why) {
    console.error(`refused by compose-guard: ${why}. A compose run reads and proposes only. Leave this call out, and write what you could not read as not read.`)
    process.exitCode = 2
  }
}
