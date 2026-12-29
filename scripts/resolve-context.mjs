#!/usr/bin/env node
// Policy and input bounds: docs/proposals/2026-12-29-context-routing.md.
// Local path for installed clients. One JSON value via stdin. No network, session
// files, transcript storage, shell arguments or discovery of private repositories.
// A plan describes reads only. Activity and observation capture belong to the caller.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { compileRoutes, privateBoundary } from './lib/context-router.ts'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const { registry } = parseYaml(read('state/fleet.yaml'))
export const workIds = new Set(['fleet', ...registry.filter(p => p.scope === 'in' && !p.personal_lane).map(p => p.name)])
const work = compileRoutes(JSON.parse(read('state/context-routes.json')), workIds)
const name = id => id.toLowerCase().replace(/^krishanraja\//, '')
const list = (a = []) => a.map(name)
const privateProjects = new Map(registry
  .filter(p => (p.scope === 'personal' || p.personal_lane))
  .flatMap(p => [p.name, ...(p.aliases || [])].map(key => [key, p.name])))
const identity = key => privateProjects.get(key) ?? key
// Match already registered roles, never a parallel list of private projects.
// A missing or ambiguous role yields no read.
const projectsFor = pattern => registry.filter(p => (p.scope === 'personal' || p.personal_lane) && pattern.test(p.role)).map(p => p.name)
const money = projectsFor(/finances/i)
const lane = id => registry.some(p => p.name === id && p.personal_lane)
const familyRole = id => /^personal-(mum|mom|mother)-health$/.test(id)

// No personal names or inventory in the shared registry. Resolve family roles
// against the user's own *already visible* repository names, on this client only.
function privatePlan(input, role, matches) {
  const mode = input.shadow ? 'shadow' : 'read_only'
  const no = status => ({ mode, status, lead: null, reads: [], contributors: [], challenger: null })
  const exclude = list(input.exclude).map(identity)
  const candidates = [...new Set(matches)].filter(id => !lane(id) && !exclude.includes(id))
  if (!candidates.length) return no('unavailable')
  if (candidates.length > 1) return no('clarify')
  const lead = candidates[0]
  if (input.required?.some(k => identity(name(k)) !== lead)) return no('clarify')
  const available = list(input.available_repositories).map(identity)
  if (input.available_repositories && !available.includes(lead)) return no('unavailable')
  return {
    ...no('local_only'), lead, intent: role, access: input.available_repositories ? 'client_reported' : 'unverified',
    reads: input.shadow ? [] : [{ repo: lead, path: 'AGENTS.md', scope: 'client_only' }],
  }
}

export function resolveContext(input) {
  const text = input.request.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  const selected = list(input.selected_repositories).map(identity)
  const prior = input.follow_up && input.previous_lead ? identity(name(input.previous_lead)) : ''
  const inventory = [...new Set([...list(input.available_repositories), ...selected, prior].filter(Boolean))]
  const stop = () => ({ mode: input.shadow ? 'shadow' : 'read_only', status: 'local_only',
    lead: null, reads: [], contributors: [], challenger: null })
  if (/\b(?:without (?:my )?(?:records|private data|personal data|repositories)|(?:dont|do not|never) (?:use|open|query|read|access|consult|involve|include)|no (?:tools|repos|records)|hypothetical|fictional|example prompt|route this prompt|translate|sample question|quote the phrase|write a story|in a novel)\b/.test(text) && privateBoundary(input)) return stop()
  const family = /\b(?:my (?:mum|mom|mother)|mum|mums|moms|mom)\b/.test(text)
  const health = /\b(?:diet|eat|eating|food|nutrition|healthcare|diagnosed|diagnosis|condition|tablets|medication|medicine|medicines|meds|prescriptions?|symptoms?|medical|health|exercise|treatment|blood|cholesterol|doctor|gp|tests?|hospital|appointment|vitamins?|weight|pain|sleep|diabetes|results|supplements?|surgery|diagnosis|ill|unwell|feeling|wellbeing)\b/.test(text)
  const writing = /\b(write|draft|explain|define|calculate|article|story|translate|post about|example|general advice|in general|fiction|fictional|test prompt|routing|quote|rewrite)\b/.test(text)
  const indirectFinance = /\b(my personal financial|my household budget|my spending|my emergency fund|my finances|how much am i (?:spending|saving|earning)|(?:am i|are we) (?:in a good position|doing (well|okay|ok)) financially|if i retired|how much (?:do|would) i need (?:to retire|for retirement)|pay off the mortgage)\b/.test(text)
  const finance = indirectFinance || /\b(my (?:money|finances|financial|funds|pension|savings|net worth|bank|investments|shares|stocks|isa|sipp|mortgage|bills|retirement|expenses|salary|pay cheque|tax return|dividends|budget|cash flow|income|outgoings|invested|assets|investment portfolio|property|debt|personal finances)|personal finances|our mortgage|our savings|compound finances|my portfolio worth|my portfolio doing|my portfolio performing|financial independence)\b/.test(text)
    || /\b(?:can|could|should|would|when can|how soon can|how long can|how long could|if) i (?:afford|retire|stop working|stopped working|pay off|live (?:off|on|without)|take .{1,22} off|quit my job|stop earning|stopped earning|invest|save enough|sell (?:some |any |my )?(?:of my )?(?:investments|shares|stocks|funds|house|property))\b/.test(text)
    || /\b(?:sell|selling|sold) (?:some |all |any |some of |all of )?(?:my )?(?:shares|stocks|investments|funds|portfolio|house|property)\b/.test(text)
    || /\b(?:my portfolio|my savings)\b.*\b(?:cash|bonds|invested|risk|exposure|assets|stocks|shares|equities|funds)\b/.test(text)
    || /\b(am i saving enough|am i on track to retire|how much do i need to retire|how much should i save|without working|without earning|how long would my money last|can i make ends meet|can i leave work|im thinking (?:of|about) selling my investments)\b/.test(text)
  const inBusiness = /\b(my company|our company|our business|my business|my startup|my team|business finances|company finances|hiring|hire|payroll|customer|clients?|our product|company runway|marketing budget|campaign budget|sales budget)\b/.test(text)
  const career = /\b(my job search|my cv|my resume|my job applications|my interviews|my cover letter|which jobs should i apply for|am i a fit for this role|roles should i apply for)\b/.test(text)
  const backup = /\b(my pc backup|my computer backup|my desktop backup|my last pc backup)\b/.test(text)
  const specific = [...new Set([...list(input.required).map(identity), ...selected, prior])]
    .filter(id => privateProjects.has(id) || familyRole(id))
  // Protected lanes already have their own explicit entry points. A selection
  // or an earlier turn must never cause a lookup or an activity report here.
  if (specific.some(lane)) return stop()
  const continuing = input.follow_up && /^(and |what about |how about |then |what if |why|tell me more|go on|continue|what next|how much|what else|would that|is that|does that)/.test(text)
  const anyPrivate = family || finance || career || backup || specific.length || privateBoundary(input)
  // Quoted examples, negative scope, third-party stories and role-only
  // references are not instructions to look up a private record.
  const hypothetical = /\b(?:if i (say|ask|said|asked)|example|hypothetical|fictional|sample|prompt|test case|routing|what repo|which repo|which repository|quote|summarise this|summarize this)\b/.test(text)
  const refused = /\b(?:dont|do not|not asking|not about|no need to|without (?:using|reading|looking|accessing)|never (?:use|read)|keep .+ out of|use .{1,42} only|only use)\b/.test(text)
  if (anyPrivate && (hypothetical || refused || input.only_required && !input.required?.length)) return stop()
  if (!anyPrivate && /\b(?:how much runway do i have|am i taking too much risk|how much do i need|how much runway have i got|i need some financial advice|how am i doing financially)\b$/.test(text)) return { ...stop(), status: 'clarify' }
  if (anyPrivate && (writing || /\b(without|exclude|skip|avoid|dont use|do not use|ignore|not from|leave out|do not look) (?:my |the )?(?:mum|mom|mother|personal|compound|health|financial|private|family|records|hunter|music|repo)/.test(text))) return stop()
  if (anyPrivate && (inBusiness || [family, finance, career, backup].filter(Boolean).length > 1))
    return { ...stop(), status: 'clarify' }
  if (family) {
    if (!health || /\b(mothers day|mums birthday|(?:mums|mothers|moms) (?:friend|neighbour|colleague|partner|sister|relative)|(?:friend|partner|wife|husband|colleague|neighbour)s? (?:mother|mum|mom)|(?:a|as a|another|someone elses|his|her|their|your) (?:mother|mum|mom)|mothers diet in a book)\b/.test(text)) return stop()
    return privatePlan(input, 'family_health', inventory.filter(familyRole))
  }
  if ((money.includes(prior) || selected.some(id => money.includes(id))) && /^(?:should i sell|what should i sell|i am thinking about selling|im thinking of selling|im thinking about selling)$/.test(text)) return { ...stop(), status: 'clarify', question: 'Which asset or business do you mean?' }
  if (finance) return privatePlan(input, 'personal_finance', money)
  if (career) return privatePlan(input, 'job_search', projectsFor(/job search/i))
  if (backup) return privatePlan(input, 'backup', projectsFor(/backup/i))
  // A fresh private signal without its own route must not reuse a previous lead.
  if (privateBoundary({ request: input.request })) return stop()
  if (continuing && specific.includes(prior) && !/\b(build|sell|work|customer|claude|codex|ai|venture|company|business|project|website)\b/.test(text)) {
    const fresh = work({ request: input.request })
    if (fresh.status === 'direct') return privatePlan(input, 'follow_up', [prior])
  }
  // A selected private repo alone cannot cause a private read, nor stick on a new topic.
  if (specific.length && !input.required?.length) {
    const fresh = work({ request: input.request, exclude: input.exclude, available_repositories: input.available_repositories, shadow: input.shadow })
    return fresh.status === 'plan' ? fresh : stop()
  }
  return work(input)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const request = JSON.parse(readFileSync(0, 'utf8'))
    if (typeof request?.request !== 'string' || !request.request.trim() || request.request.length > 1200)
      throw Error('invalid')
    console.log(JSON.stringify(resolveContext(request)))
  } catch {
    console.error('Invalid context input. Pass a short JSON request on stdin.')
    process.exitCode = 1
  }
}
