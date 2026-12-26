/** Diagnose one owner-review chain. A match grants no authority to edit or release. */
import { envelopeSha, observationId as inboxId, toObservation } from '../import-harness-events.mjs'
import { currentName, effectiveKnowledge, observationKnowledge, seal, knowledgeHistory, policyAt } from '../repository-brain.mjs'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { evidenceJson } from './evidence-json.mjs'
import { validateReview } from '../repository-reviews.mjs'
import { digest } from './learning-episode.mjs'
import { observationId as ledgerId, rulingKey } from './observe-parse.mjs'

const invalid = reason => ({ status: 'invalid', reason })
const day = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d)
const instant = t => typeof t === 'string' && day(t.slice(0, 10)) &&
  /^.{10}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?Z$/.test(t)

// Join only the observer's exact canary identity. A different proposal, a
// similar sentence or a newer successful sync cannot resolve this failure.
export function traceClientFailure({ root, rows, release, client, caseId, asOf }) {
  try {
    const failure = client.failures.find((s) => s.startsWith(caseId + ':'))
    if (!failure) return null
    const expected = `canary:${release}:${client.surface}:${failure.slice(0, 80)}`
    const sources = rows.filter((s) => s.evidence === expected)
    if (!sources.length) return { status: 'unobserved' }
    const [row] = sources
    if (sources.length !== 1 || row.class !== 'canary' || row.source !== 'canary' ||
        row.url !== client.report || row.dated !== client.date ||
        row.quote !== `${client.surface}: ${failure.replace(/\s+/g, ' ')}`.slice(0, 400)) return invalid('source_disagreement')
    const lines = file => readFileSync(join(root, file), 'utf8').split('\n').filter(s => s.trim()).map(evidenceJson)
    const policy = policyAt(root)
    const proof = traceLearningEvidence({
      observationId: row.id, repository: 'ai-harness', observations: rows, asOf, policy,
      reviews: lines('brain/reviews.jsonl'), proofs: lines('brain/acceptances.jsonl'), knowledge: knowledgeHistory(root, policy),
    })
    return { ...proof, observationId: row.id }
  } catch { return invalid('unreadable_learning_history') }
}

// The inbox id covers episode identity. The envelope carries the content hash
// and original timestamp, which the observation ledger reduces to a day.
function checkSource(row, { asOf, repository, policy, events = [], pull }) {
  if (currentName(row.repo, policy) !== repository) return 'observation_scope'
  if (!day(row.dated) || !day(row.seen_at) || row.dated > row.seen_at) return 'observation_date'
  if (row.seen_at > asOf) return 'late_observation'
  if (!row.source || !row.class || !row.evidence || !row.quote) return 'incomplete_observation'
  if (row.source === 'harness-inbox') {
    const matches = events.filter(e => row.evidence === 'inbox:' + e.event_id || inboxId(e) === row.id)
    if (matches.length !== 1) return matches.length ? 'duplicate_envelope' : 'missing_envelope'
    const [e] = matches
    if (!instant(e.occurred_at) || e.payload_sha256 !== envelopeSha(e) ||
        seal(toObservation(e, row.seen_at, { requireInbox: false })) !== seal(row)) return 'envelope_mismatch'
    if (pull && Date.parse(e.occurred_at) > Date.parse(pull.merged_at)) return 'merge_date'
  } else if (ledgerId(row) !== row.id || (row.ruling_key && row.ruling_key !== rulingKey(row.quote, row.dated))) {
    return 'observation_mismatch'
  }
}

// validateReview hashes the proposal before filling five optional arrays.
// At most 32 original shapes could produce a given normalized record.
function reviewIdMatches(id, proposal) {
  const shapes = [proposal]
  for (const key of ['conditions', 'uncertainties', 'supersedes', 'refines', 'contradicts']) {
    if (proposal[key]?.length === 0) {
      for (const { [key]: omitted, ...rest } of [...shapes]) shapes.push(rest)
    }
  }
  return shapes.some(p => id === 'review.' + seal(p).slice(0, 20))
}

/**
 * Supply a trusted policyAt snapshot and the original ledger arrays, never model
 * instructions. asOf is the UTC day of the snapshot. Without an independent PR
 * record only local proof consistency is known. No text or stack traces escape.
 */
export function traceLearningEvidence(input) {
  try {
    const { observationId, repository, workflow = null, asOf, observations, reviews, proofs, knowledge, policy, pull } = input
    if (!day(asOf) || !Array.isArray(policy.targets) || !policy.targets.includes(repository) || !/^[a-f0-9]{16}$/.test(observationId) ||
        ![observations, reviews, proofs, knowledge].every(Array.isArray)) return invalid('invalid_input')
    if (pull !== undefined && (!Number.isSafeInteger(pull?.number) || !instant(pull.merged_at) ||
        pull.merged !== true || pull.merged_by?.login !== policy.owner)) return invalid('merge_mismatch')
    const cites = r => r.evidence_ids.includes(observationId)
    const proposals = reviews.filter(cites)
    const decisions = knowledge.filter(k => k.status === 'accepted' && cites(k))
    if (proposals.length > 1 || decisions.length > 1) return invalid('ambiguous_learning')
    const [review] = proposals
    const ids = review ? review.evidence_ids : [observationId]
    if (new Set(ids).size !== ids.length) return invalid('duplicate_citation')
    const sources = []
    for (const id of ids) {
      const rows = observations.filter(o => o.id === id)
      if (!rows.length) return invalid('missing_observation')
      if (rows.length > 1) return invalid(new Set(rows.map(seal)).size > 1 ? 'conflicting_observation' : 'duplicate_observation')
      const [row] = rows
      const error = checkSource(row, input)
      if (error) return invalid(error)
      if (review) {
        const derived = observationKnowledge(row, policy)
        const stored = knowledge.filter(k => k.id === derived?.id)
        if (!derived || stored.length !== 1 || seal(stored[0]) !== seal(derived)) return invalid('source_knowledge_mismatch')
      }
      sources.push(row)
    }
    const trace = { observationHash: seal(sources[ids.indexOf(observationId)]), reason: null }
    if (!review) return decisions.length || pull ? invalid('missing_review') : { status: 'observed', ...trace }

    const { id, evidence_ids, ...proposal } = review
    if (!/^review\.[a-f0-9]{20}$/.test(id) || reviews.filter(r => r.id === id).length !== 1) return invalid('review_mismatch')
    if (currentName(review.repository, policy) !== repository || (review.workflow || null) !== workflow) return invalid('review_scope')
    const candidate = { id: 'repository:' + digest(ids.toSorted().join(',')).slice(0, 16),
      repository: review.repository, evidence: sources, allowed_workflows: workflow ? [workflow] : [] }
    if (proposal.candidate_id !== candidate.id) return invalid('candidate_mismatch')
    const validated = validateReview(proposal, [candidate], policy)
    trace.reviewHash = seal(review)
    if (!reviewIdMatches(id, proposal) || seal({ ...validated, id }) !== trace.reviewHash) return invalid('review_mismatch')
    const knowledgeId = 'accepted.' + id
    const matching = proofs.filter(p => p.review_id === id || p.knowledge_id === knowledgeId)
    if (!matching.length) return decisions.length || pull ? invalid('missing_proof') : { status: 'proposed', ...trace }
    const [proof] = matching
    if (matching.length > 1 || proofs.filter(p => p.ref === proof.ref).length > 1) return invalid('duplicate_proof')
    if (proof.actor !== 'Krish' || !policy.owner || proof.github_login !== policy.owner ||
        !/^pull-request:\d+$/.test(proof.ref) || !/^[a-f0-9]{40}$/.test(proof.merge_sha)) return invalid('invalid_owner_proof')
    if (proof.repository !== review.repository || proof.review_id !== id || proof.knowledge_id !== knowledgeId ||
        proof.record_hash !== trace.reviewHash) return invalid('review_mismatch')
    if (pull) {
      if ('pull-request:' + pull.number !== proof.ref || pull.merge_commit_sha !== proof.merge_sha) return invalid('merge_mismatch')
      const merged = pull.merged_at.slice(0, 10)
      if (merged > asOf || sources.some(s => s.seen_at > merged)) return invalid('merge_date')
    }

    const [record] = decisions
    if (!record) return invalid('missing_knowledge')
    const scope = workflow ? { kind: 'workflow', repository: review.repository, workflow } : { kind: 'repository', repository: review.repository }
    const { type, statement, conditions, uncertainties, supersedes, refines, contradicts } = review
    const projected = { id: knowledgeId, version: 1, status: 'accepted', acceptance_ref: proof.ref, scope,
      type, statement, conditions, uncertainties, supersedes, refines, contradicts, evidence_ids }
    trace.knowledgeHash = seal(record)
    if (trace.knowledgeHash !== proof.knowledge_hash || trace.knowledgeHash !== seal(projected)) return invalid('knowledge_mismatch')
    if (knowledge.filter(k => k.id === knowledgeId && k.version === record.version).length > 1) return invalid('duplicate_knowledge')
    const active = effectiveKnowledge(knowledge, { repository, workflow, families: input.families }, policy)
    if (!active.accepted.includes(record)) return invalid('inactive_knowledge')
    if (active.conflicts.some(pair => pair.includes(knowledgeId))) return invalid('conflicting_knowledge')
    return { status: 'linked', ...trace, mergeChecked: !!pull }
  } catch {
    return invalid('malformed_evidence')
  }
}
