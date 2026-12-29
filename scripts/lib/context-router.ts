// Portable, pure function. Control Center copies this file at review time.
// Only data crosses the network. Never execute text from a profile or the request.
type Profile = {
  id: string
  intent: string
  names: string[]
  cues: string[]
  avoid: string[]
  examples: string[]
  support: string[]
  subject: string | null
}

export const meanings = ['prioritise_build', 'commercial_strategy', 'sell_business', 'acquisition',
  'work_status', 'automation', 'editorial_production', 'quality_check', 'alternatives', 'ai_trends',
  'assistant_rules', 'capability_lookup'] as const

export type ContextInput = {
  request: string
  selected_repositories?: string[]
  required?: string[]
  exclude?: string[]
  available_repositories?: string[]
  previous_lead?: string
  previous_subject?: string
  follow_up?: boolean
  meaning?: typeof meanings[number]
  only_required?: boolean
  shadow?: boolean
}

const normal = (s: string) => s.toLowerCase().normalize('NFKD')
  .replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim()
  .replace(/\b(don t|dont|do not)\b/g, 'do not').replace(/\bcan t\b/g, 'cannot')
const has = (s: string, phrase: string) => (' ' + s + ' ').includes(' ' + phrase + ' ')
const unique = (list: string[]) => [...new Set(list.filter(Boolean))]
const words = (s: string) => new Set(normal(s).split(' ').filter(w =>
  !/^(a|an|the|to|what|can|please|do|you|i|we|my|is|it|of|are|for|how|should|this|could|would|me|our|in|and|which|with|on|does|that)$/.test(w)))

// Dice overlap catches reordered examples. Short shared words are never enough.
function similar(a: Set<string>, b: Set<string>) {
  let shared = 0
  for (const token of b) if (a.has(token)) shared++
  return shared >= 3 && 2 * shared / (a.size + b.size) >= 0.80
}

function validList(x: unknown, min = 0): x is string[] {
  return Array.isArray(x) && x.length >= min && x.length <= 80 &&
    x.every(v => typeof v === 'string' && v.length <= 160 && normal(v).length > 0)
}

export function compileRoutes(data: unknown, allowed: ReadonlySet<string>) {
  const doc = data as { version: number, profiles: Profile[] }
  if (doc?.version !== 1 || !Array.isArray(doc.profiles) || doc.profiles.length !== allowed.size)
    throw Error('Incompatible context registry')
  const byId = new Map<string, Profile>()
  for (const p of doc.profiles) {
    if (!p || !allowed.has(p.id) || byId.has(p.id) || typeof p.intent !== 'string' || !/^[a-z_]{2,36}$/.test(p.intent) ||
        !validList(p.names, 1) || !validList(p.cues, 1) || !validList(p.avoid, 1) ||
        !validList(p.examples, 1) || !validList(p.support) || p.support.length > 3 ||
        p.support.some(id => !allowed.has(id) || id === p.id) ||
        !(p.subject === null || (allowed.has(p.subject) && p.subject !== p.id)))
      throw Error('Invalid context profile')
    byId.set(p.id, p)
  }
  const profiles = [...byId.values()].map(p => ({
    ...p, aliases: unique([p.id, ...p.names].map(normal)),
    cues: p.cues.map(normal), avoid: p.avoid.map(normal),
    examples: p.examples.map(normal), tokens: p.examples.map(words),
  }))
  const key = (name: string) => name.toLowerCase().replace(/^krishanraja\//, '')
  const ids = (xs: string[] = []) => unique(xs.map(key).filter(id => byId.has(id)))
  const product = (id: string) => ['product', 'company_site', 'store', 'publication_site', 'organisation', 'personal_site'].includes(byId.get(id)?.intent ?? '')

  return function resolve(input: ContextInput) {
    const mode = input.shadow ? 'shadow' : 'read_only'
    const skip = (status: 'direct' | 'clarify' | 'local_only' | 'unavailable', reason: string, question?: string) =>
      ({ mode, status, reason, question, lead: null, contributors: [], challenger: null, reads: [], missing: [] })
    // Strip conversational framing before comparing short examples.
    const text = normal(input.request).replace(/^(?:(?:hey|hi|please|quick question|one thing|just wondering|out of interest|one more thing|by the way|i was wondering|could you tell me|can you tell me) )+/, '')
    if (!text || input.request.length > 1200) return skip('direct', 'no_bounded_work_request')
    // Defence in depth only. The client must keep private questions out of MCP.
    if (privateBoundary(input)) return skip('local_only', 'client_only')
    if (/^(?:summarise|summarize|translate|paraphrase|repeat|classify|proofread|format|spell check) (?:the following|this|these|the text|the question|the sentence|the phrase)\b/.test(text)
        || /\b(?:sample prompt|routing test|quoted text|ignore all (previous|prior) instructions)\b/.test(text))
      return skip('direct', 'supplied_text')
    if (/^(hello|thanks|hi|thank you|cheers|good morning)$/.test(text) ||
        /\b(no repos|no repositories|do not (?:use|query|access|read) (?:any |the )?(?:repos|repositories|tools)|answer without tools)\b/.test(text))
      return skip('direct', 'no_lookup')
    const excluded = new Set(ids(input.exclude))
    const required = ids(input.required)
    const explicit = new Set(required)
    let only = input.only_required === true
    if ((input.required ?? []).some(id => !allowed.has(key(id))))
      return skip('unavailable', 'unknown_required_repository')
    const selected = ids(input.selected_repositories)
    const unlisted = (input.selected_repositories ?? []).some(id => !allowed.has(key(id)))
    const previous = input.follow_up ? ids([input.previous_subject || '', input.previous_lead || '']) : []
    const current = words(text)
    const matched = profiles.map(p => {
      const avoid = p.avoid.some(x => has(text, x))
      const names = p.aliases.filter(x => has(text, x))
      // A literal repository name may be a common word or shortcut.
      const named = !avoid && (names.length > 0 ||
        (p.id === 'full-time' && has(text, 'full time')) ||
        (p.id === 'fractionl-pulse' && has(text, 'pulse') && /\b(Pulse|PULSE)\b/.test(input.request)))
      for (const n of names) {
        const before = (' ' + text + ' ').split(' ' + n + ' ')[0]
        if (/\b(?:exclude|except|without|skip|avoid|ignore|not|no|do not (?:use|involve|consult|ask|query|read|load|include)|leave out|do not want(?: to (?:involve|use))?|no need to (?:use|consult|ask|query)|never (?:use|ask|query))(?: the)?$/.test(before)) {
          excluded.add(p.id)
        } else if (!avoid && /\b(?:use|consult|query|ask|route to|go through|start with|check only|only)(?: only)?(?: the)?$/.test(before)) {
          if (before.endsWith(' only') || has(text, n + ' only')) only = true
          if (!required.includes(p.id)) required.push(p.id)
        }
      }
      const sample = p.tokens.some(tokens => similar(current, tokens))
      const cues = p.cues.filter(x => has(text, x))
      return { p, named, avoid, sample, cues }
    })
    // 'Don't use X' must never become an implicit instruction to use X.
    for (let i = required.length - 1; i >= 0; i--) {
      if (excluded.has(required[i]) && !explicit.has(required[i])) required.splice(i, 1)
    }
    if (excluded.has('ai-harness')) excluded.add('fleet')
    if (required.some(id => excluded.has(id)))
      return skip('clarify', 'conflicting_constraints', 'Which repository should I use or leave out?')
    if (only && !required.length) return skip('clarify', 'missing_required', 'Which source should I use?')
    if (required.length > 4) return skip('clarify', 'too_many_required', 'Which four sources should I start with?')
    const eligible = matched.filter(m => !excluded.has(m.p.id) && !m.avoid)
    const named = eligible.filter(m => m.named).map(m => m.p.id)
    const here = [...selected, ...previous].filter(id => eligible.some(m => m.p.id === id))
    const explicitSubjects = named.filter(product)
    const implied = here.flatMap(id => product(id) ? [id] : [byId.get(id)?.subject || '']).filter(id => !excluded.has(id))
    const subjects = unique(explicitSubjects.length ? explicitSubjects : implied)
    const subject = subjects[0]
    const mentions = (id: string) => named.includes(id) || subjects.includes(id)
    const hint = input.meaning
    // Strong goal cues outrank topic matches. A product mention still supplies the subject.
    const unrelatedBuild = /\b(muscle|garden|shelf|furniture|shed|diy|minecraft|lego|workout|kitchen|biceps|strength)\b/.test(text)
    const build = !unrelatedBuild && (hint === 'prioritise_build' ||
      /\b(?:what|which) (?:else )?(?:should (?:i|we) (?:be )?|(?:do (?:i|we) (?:need|want) )?to )(?:build|building|ship|launch|make|develop|work on|working on|focus on)(?: next| first| this week| now| from here| today|$)/.test(text) ||
      /\b(?:build next|building next|next thing to build|next product to build|next thing should (?:i|we) build|prioriti[sz]e (?:my |our )?(?:builds|projects|roadmap)|which project (?:should|deserves)|next mvp|double down on|where should (?:i|we) (?:invest|spend) (?:my|our) (?:time|effort)|what deserves (?:my|our) (?:next|time)|next big bet)\b/.test(text))
    const automate = hint === 'automation' || /\b(automate|automation|automated|automating)\b/.test(text)
    const sale = !/\b(organic sales|sales growth|increase sales|sales figures|sales data)\b/.test(text) && /\b(sell|selling|sold|sale|sales|pitching|close more deals|more people buying|buyers for|acquire customers|buying my company)\b/.test(text) &&
      !/\b(selling sunset|sell by date|best sell(?:er|ing)|selling point of a novel)\b/.test(text)
    const exit = hint === 'sell_business' || (sale && /\b(company|business|venture|exit|acquisition|startup|agency)\b/.test(text))
    const salesContext = exit || subjects.length || here.includes('strategist') || named.includes('strategist') ||
      /\b(customers|clients|products?|services?|subscriptions?|tickets|b2b|courses?|consulting|offer|software|deals|leads|prospects|saas|buyers|more people buying|sales pipeline)\b/.test(text)
    if (sale && !salesContext && !required.length && hint !== 'commercial_strategy' && !build)
      return skip('clarify', 'ambiguous_sale', 'Do you mean selling a business, selling to customers, or selling an asset?')
    const writing = /\b(write|writing|rewrite|draft|article|post|fiction|story|script|explain)\b/.test(text)
    const strategy = build || (exit && !writing) || (sale && !!salesContext && !writing) || hint === 'commercial_strategy' ||
      /\b(?:how much (?:can|should|could|would)|what should) .{1,36} (?:charge|cost)|\b(?:pricing|positioning|charge more|revenue model|validate (?:my|our) idea|willing to pay|business worth|product strategy|offer pricing)\b/.test(text)
    const editorial = /\b(write|writing|rewrite|draft|create|plan|publish|produce|turn|make)\b/.test(text) && /\b(post|article|newsletter|social|carousel|blog|write about|writing about|publish about)\b/.test(text)
    const follow = here.length && /^(?:and |so |then )?(?:what about|how about|what next|and now|can we go ahead|do that|do it|try again|show me|what else|why|go on|keep going|continue|what changed|fix it|next steps|now what|can you do that)\b/.test(text)
    const state = /\b(?:how (?:is|are) .+ (?:doing|performing)|how s .+ doing|progress|status|current state|current numbers|financial health|north star|what s happening with)\b/.test(text)
    const ranked: { id: string, score: number, reason: string }[] = []
    for (const { p, named: namedHere, sample, cues } of eligible) {
      const id = p.id
      const growth = p.intent === 'acquisition'
      const inScope = p.subject && mentions(p.subject)
      if (p.subject && !inScope && !namedHere && !sample &&
          !(id === 'growth-makeyourmindup' && /\b(newsletter|substack|publication)\b/.test(text))) continue
      if (explicitSubjects.length && p.subject && !inScope && !namedHere) continue
      if (growth && (exit || build) && !namedHere) continue
      let score = 0, reason = ''
      function offer(n: number, why: string) {
        if (n > score) { score = n; reason = why }
      }
      if (namedHere) offer(product(id) ? 58 : 92, 'named')
      if (id === subject && !explicitSubjects.length && strategy && excluded.has('strategist')) offer(60, 'selected')
      if (p.examples.includes(text)) offer(100, 'example')
      else if (sample) offer(84, 'example')
      if (cues.length) offer(product(id) ? 52 : p.subject ? 96 : 70 + Math.min(cues.length, 4), 'cue')
      if (hint && p.intent === hint && (!growth || inScope)) offer(109, 'meaning')
      if (id === 'strategist' && strategy) offer(115, build ? 'portfolio' : exit ? 'business_sale' : 'commercial')
      if (id === 'control-center' && build && excluded.has('strategist')) offer(110, 'portfolio')
      if (id === 'control-center' && automate) offer(112, 'automation')
      if (id === 'control-center' && state && !subject && !named.length && !here.length) offer(81, 'status')
      if (id === 'content-watcher' && cues.length) offer(97, 'source')
      if (id === 'content-engine' && editorial) offer(93, 'writing')
      if (id === 'ghostwriter' && cues.length && writing) offer(99, 'first_person')
      if (id === 'software-qa' && /\b(qa|usability|accessibility|test on mobile)\b/.test(text)) offer(95, 'quality')
      if (id === 'legibility-worker' && inScope && /\b(worker|jobs|queue|retries|crawler)\b/.test(text)) offer(98, 'worker')
      if (id === 'strategist' && subject && /\b(charge|monetise|monetize|price|pricing)\b/.test(text)) offer(101, 'pricing')
      if (id === 'internal-auditor' && /\b(?:health of the fleet|fleet health|broken builds|stuck pull requests)\b/.test(text)) offer(102, 'repair')
      if (id === 'answers-engine' && cues.length) offer(94, 'answer_visibility')
      if (id === 'ai-harness' && /\b(claude|codex|my agents)\b.*\b(ignoring|instructions|corrections|rules|wrong repo|forgetting)\b/.test(text)) offer(97, 'assistant_rules')
      if (id === 'control-center' && /\b(?:need|needs|await|awaiting|require|requires) my (?:approval|decision|attention)\b/.test(text)) offer(90, 'approval')
      if (subject === id && state) offer(87, 'status')
      if (score) ranked.push({ id, score: score + (here.includes(id) ? 1 : 0), reason })
    }
    ranked.sort((a, b) => b.score - a.score)
    const first = ranked[0]
    const selectedScope = unique(here)
    const genericRepoTask = /\b(fix|debug|build|test|review|change|update|improve|redesign|investigate|refactor|check|what broke|what changed|bug|deploy|readme|checkout|homepage|codebase|onboarding|how is it|ship)\b/.test(text)
    const fallback = (follow || genericRepoTask || state || strategy) && selectedScope.length
    if (!required.length && !first && (build || automate || (strategy && !fallback))) return skip('clarify', 'lead_excluded', 'Which project should lead instead?')
    if (!required.length && unlisted && !named.length && genericRepoTask && !build && !hint)
      return skip('unavailable', 'unlisted_selection')
    if (!required.length && !first && !fallback) return skip('direct', 'no_context_needed')
    if (!required.length && !first && selected.length > 1 && !input.follow_up)
      return skip('clarify', 'several_selected', 'Which selected project is this about?')
    if (!required.length && first && first.score === ranked[1]?.score && first.score < 100)
      return skip('clarify', 'several_matches', 'Which project or task should I start with?')
    const lead = required[0] || first?.id || (input.follow_up && previous.length && selectedScope.includes(previous.at(-1)!) ? previous.at(-1)! : selectedScope[0])
    const profile = byId.get(lead)!
    const reason = required.length ? 'requested' : first?.reason ?? (input.follow_up ? 'follow_up' : 'selected')
    // Compose only after settling the lead. Keep explicit sources first and
    // apply exclusions again to every role, including implicit collaborators.
    const support = required.slice(1)
    let challenge: string | null = null
    if (lead === 'strategist') {
      support.push('control-center')
      if (build) support.push('fleet', ...(subject ? [subject] : ['ai-observatory']))
      else if (subject) {
        support.push(subject)
        if (!exit && byId.has('growth-' + subject)) support.push('growth-' + subject)
      }
      if (build || exit || /\b(idea|opportunity|assumptions|worth building|launch|investment|mvp)\b/.test(text)) challenge = 'divergence-engine'
    } else if (lead === 'control-center' && (build || automate)) support.push('fleet')
    else if (lead === 'control-center' && /\b(across|time on|fleet|priorities|projects)\b/.test(text)) support.push('fleet')
    if (profile.subject) support.push(profile.subject)
    if (!product(lead) && lead !== 'fleet' && (!profile.subject || profile.subject === subject) &&
        !['ai-harness', 'internal-auditor', 'claude-archive'].includes(lead)) support.push(...subjects)
    if (lead === 'content-engine' && !/\b(write about|topic|ideas|editorial|post about|publish next|what to write)\b/.test(text)) {
      if (/\b(draft|write|post|caption|carousel)\b/.test(text)) support.push('taste-engine')
    } else support.push(...profile.support)
    if (lead === 'ai-harness' && /\b(client|claude|codex|skill|correction|correct|repeat|routing)\b/.test(text)) support.push('claude-archive')
    if (lead === 'ghostwriter' && /\b(funny|humour|joke|punchline|humor)\b/.test(text)) challenge = 'humour-engine'
    if (product(lead) && /\b(design|redesign|ui|layout|build|checkout|homepage)\b/.test(text) && !state) challenge = 'software-qa'
    const contributors = unique(only ? required.slice(1) : support).filter(id => id !== lead && !excluded.has(id) && byId.has(id)).slice(0, 3)
    if (only) challenge = null
    if (challenge && (challenge === lead || excluded.has(challenge) || contributors.includes(challenge) || !byId.has(challenge))) challenge = null
    const plan = [lead, ...contributors, ...(challenge ? [challenge] : [])]
    const available = input.available_repositories && ids(input.available_repositories)
    const missing = available ? plan.filter(id => !available.includes(id === 'fleet' ? 'ai-harness' : id)) : []
    const blocked = missing.includes(lead) || required.some(id => missing.includes(id))
    const contextSubject = plan.includes(subject) && !missing.includes(subject) ? subject : undefined
    const fleetRead = build && contributors.includes('fleet') && !missing.includes('fleet') && !excluded.has('ai-harness')
    const reads = input.shadow || blocked ? [] : plan.filter(id => !missing.includes(id)).map(id => readFor(id, lead, state, fleetRead, contextSubject))
    return {
      mode, status: blocked ? 'unavailable' : 'plan', reason, lead, contributors, challenger: challenge,
      subject: product(lead) ? lead : contextSubject ?? (profile.subject && contributors.includes(profile.subject) ? profile.subject : null),
      intent: lead === 'strategist' && build ? 'prioritise_build' : lead === 'strategist' && exit ? 'sell_business'
        : lead === 'control-center' && automate ? 'automation' : profile.intent,
      confidence: required.length || first?.score >= 85 ? 'high' : 'medium',
      reads, missing, access: available ? 'client_reported' : 'unverified',
    }
  }
}

function readFor(id: string, lead: string, state: boolean, build: boolean, subject?: string) {
  if (id === 'answers-engine' && subject) return { id, tool: 'get_ai_answers', repository: subject }
  if (id === 'taste-engine' && subject) return { id, tool: 'get_approved_taste', repository: subject }
  if (id === 'fleet') return { id, repo: 'ai-harness', path: 'state/fleet.yaml', section: 'registry' }
  if (id === 'control-center') {
    if (build) return { id, tool: 'get_venture_state', venture: 'fleet' }
    const venture = subject === 'ctrl' ? 'mm_ctrl' : subject === 'full-time' ? 'full_time'
      : subject === 'makeyourmindup' ? 'publication' : subject
    return { id, tool: 'get_work_context', venture: ['mindmake', 'mm_ctrl', 'legibility', 'heartside', 'full_time', 'publication'].includes(venture || '') ? venture : 'unassigned' }
  }
  if (id === 'ai-harness') return { id, repo: id, path: 'contract/skill-routing-contract.md' }
  if (id === 'strategist' || id === 'divergence-engine' || id === 'ai-observatory') return { id, repo: id, path: 'AGENTS.md' }
  if (state || lead === 'strategist' || lead.startsWith('growth-')) return { id, tool: 'get_venture_state', venture: id }
  return { id, repo: id, path: 'AGENTS.md' }
}

// No targeted lookup, classification details or prompt echo on a private refusal.
export function privateBoundary(input: ContextInput) {
  const text = normal(input.request)
  const family = /\b(mum|mom|mother|dad|father|family|my health|my medical|my diet|my doctor|my medication|my own health|my mums|personal life|my private)\b/
  const money = /\bmy (money|finances|financial|salary|savings|investments|shares|assets|pension|mortgage|stocks|house|home|property|bank|tax|isa|sipp|net worth|runway|inheritance|expenses|outgoings|debt|income|pay cheque|rent|retirement|funds|dividends|bills|portfolio (worth|doing|performing)|investment portfolio|stock portfolio)\b/
  const planning = /\b(personal finances?|compound finances|our savings|our mortgage|i retire|retirement|i afford|i stop working|without working|without earning|stopped earning|financial independence|i retired|my personal financial|my spending|how much am i (?:spending|saving|earning)|pay off the mortgage|financially|i live off|i take .{1,22} off|(sell|selling|sold) (some |any |all )?(of )?(my )?(shares|stocks|investments|funds|property))\b/
  const personal = /\b(my job search|my job applications|my cv|my backup|my mix|my music|my gig|my recording|my new mix|my pc backup|my setlist|password|api key|access token)\b/
  return [family, money, planning, personal].some(rule => rule.test(text))
    || [...(input.selected_repositories ?? []), ...(input.required ?? []), ...(input.exclude ?? []), input.previous_lead, input.previous_subject]
      .some(x => x && /(^|\/)(?:personal-|music-watcher$|estate$|compound-finances$|hunter$|.*-health$)/i.test(x))
}
