#!/usr/bin/env node
/** In-memory simulation. No action here records a ruling or installs a skill. */
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { envelopeSha, toObservation } from './import-harness-events.mjs'
import { digest } from './lib/learning-episode.mjs'
import { traceLearningEvidence } from './lib/learning-evidence.mjs'
import { observationId, rulingKey } from './lib/observe-parse.mjs'
import { observationKnowledge, seal } from './repository-brain.mjs'
import { validateReview } from './repository-reviews.mjs'

export function learningFixture({ statement = 'Check the repaired route before reporting the result.' } = {}) {
  const repository = 'ai-harness', asOf = '2026-12-22'
  const policy = { owner: 'fixture-owner', targets: [repository], families: [], acceptances: {} }
  const event = {
    event_id: 'fixture:correction', schema_version: 2, episode_id: 'episode:' + 'a'.repeat(16),
    repository, occurred_at: '2026-12-20T12:00:00Z', surface: 'codex', kind: 'explicit_correction',
    summary: 'The repaired route lacked a check.', evidence_ref: 'session:fixture', related_skill_or_rule: 'verification-loop',
    confidence: 'high', severity: 'medium', outcome: 'corrected', knowledge_type: 'procedure',
    episode: { requested_change: 'Test the repaired route.', evidence_refs: ['session:fixture'] },
  }
  event.payload_sha256 = envelopeSha(event)
  const row = toObservation(event, '2026-12-21', { requireInbox: false })
  const candidate = { id: 'repository:' + digest(row.id).slice(0, 16), repository, evidence: [row] }
  const review = validateReview({
    candidate_id: candidate.id, repository, type: 'procedure', statement,
    conditions: [], uncertainties: [],
    why: 'The fixture missed a check.', alternative_explanations: 'The client might have been offline.',
    if_wrong: 'The extra check would waste time.', validation: 'Replay the same route locally.',
    rollback: 'Discard the fixture patch.',
  }, [candidate], policy)
  const pull = { number: 7, merged: true, merged_at: '2026-12-22T03:00:00Z', merged_by: { login: policy.owner }, merge_commit_sha: 'd'.repeat(40) }
  const ref = 'pull-request:' + pull.number
  const record = {
    id: 'accepted.' + review.id, version: 1, status: 'accepted', scope: { kind: 'repository', repository },
    acceptance_ref: ref, type: review.type, statement, evidence_ids: [row.id], conditions: [], uncertainties: [],
    supersedes: [], refines: [], contradicts: [],
  }
  const proof = { ref, actor: 'Krish', github_login: policy.owner, merge_sha: pull.merge_commit_sha, repository,
    review_id: review.id, record_hash: seal(review), knowledge_id: record.id, knowledge_hash: seal(record) }
  policy.acceptances[ref] = { actor: proof.actor, repositories: [repository], records: { [record.id]: proof.knowledge_hash } }
  return { observationId: row.id, repository, asOf, policy, pull, events: [event], observations: [row],
    reviews: [review], proofs: [proof], knowledge: [observationKnowledge(row, policy), record] }
}

export function testLearningEvidence() {
  const input = learningFixture()
  const before = seal(input), linked = traceLearningEvidence(input)
  assert.deepEqual(linked, { status: 'linked', reason: null, mergeChecked: true, observationHash: seal(input.observations[0]),
    reviewHash: seal(input.reviews[0]), knowledgeHash: seal(input.knowledge[1]) })
  assert.equal(traceLearningEvidence({ ...input, pull: undefined }).mergeChecked, false)
  const pending = { ...input, knowledge: input.knowledge.slice(0, 1), proofs: [], pull: undefined }
  assert.equal(traceLearningEvidence(pending).status, 'proposed')
  assert.equal(traceLearningEvidence({ ...pending, reviews: [] }).status, 'observed')
  const row = { source: 'commit', class: 'ruling', repo: input.repository, evidence: 'fixture:local',
    quote: 'A commit alone cannot approve this procedure.', dated: input.asOf, seen_at: input.asOf }
  row.id = observationId(row)
  row.ruling_key = rulingKey(row.quote, row.dated)
  const raw = { ...pending, observationId: row.id, observations: [row], reviews: [], knowledge: [] }
  assert.equal(traceLearningEvidence(raw).status, 'observed')
  row.quote = 'An altered source.'
  assert.equal(traceLearningEvidence(raw).reason, 'observation_mismatch')

  function rejects(reason, change) {
    const copy = structuredClone(input)
    change(copy)
    assert.deepEqual(traceLearningEvidence(copy), { status: 'invalid', reason })
  }
  rejects('missing_observation', x => x.observations.pop())
  rejects('invalid_input', x => x.asOf = '2026-13-01')
  rejects('duplicate_observation', x => x.observations.push(x.observations[0]))
  rejects('conflicting_observation', x => x.observations.push({ ...x.observations[0], quote: 'Forged.' }))
  rejects('observation_scope', x => x.observations[0].repo = 'elsewhere')
  rejects('observation_date', x => x.observations[0].seen_at = '2026-02-29')
  rejects('observation_date', x => x.observations[0].seen_at = '2026-12-19')
  rejects('late_observation', x => x.observations[0].seen_at = '2026-12-23')
  rejects('envelope_mismatch', x => x.observations[0].payload_sha256 = '0'.repeat(64))
  rejects('envelope_mismatch', x => x.events[0].summary = 'Private fixture data must never escape.')
  rejects('missing_envelope', x => x.events.pop())
  rejects('duplicate_envelope', x => x.events.push({ ...x.events[0], event_id: 'alias' }))
  rejects('source_knowledge_mismatch', x => x.knowledge.shift())
  rejects('source_knowledge_mismatch', x => x.knowledge[0].statement = 'A second interpretation.')
  rejects('review_scope', x => x.workflow = 'other')
  rejects('candidate_mismatch', x => x.reviews[0].candidate_id = 'repository:' + 'a'.repeat(16))
  rejects('missing_review', x => x.reviews.pop())
  rejects('malformed_evidence', x => x.reviews[0].actor = 'Krish')
  rejects('review_mismatch', x => x.reviews[0].statement = 'The model says this is approved.')
  rejects('review_mismatch', x => {
    x.reviews[0].why = 'Rewriting the rationale cannot reuse the review id.'
    x.proofs[0].record_hash = seal(x.reviews[0])
  })
  rejects('review_mismatch', x => x.reviews.push({ ...x.reviews[0], evidence_ids: ['other'] }))
  rejects('ambiguous_learning', x => x.reviews.push(x.reviews[0]))
  rejects('duplicate_citation', x => x.reviews[0].evidence_ids.push(x.observationId))
  rejects('missing_proof', x => x.proofs.pop())
  rejects('duplicate_proof', x => x.proofs.push(x.proofs[0]))
  rejects('invalid_owner_proof', x => x.proofs[0].actor = 'model')
  rejects('merge_mismatch', x => x.pull.merged_at = '2026-12-21T25:61:00Z')
  rejects('merge_mismatch', x => x.pull.merged = false)
  rejects('merge_mismatch', x => delete x.pull.merged)
  rejects('merge_mismatch', x => x.pull.merged = 'true')
  rejects('merge_mismatch', x => x.pull.merged_by.login = 'robot')
  rejects('merge_mismatch', x => x.pull.merge_commit_sha = 'e'.repeat(40))
  rejects('merge_date', x => x.pull.merged_at = '2026-12-20T23:59:59Z')
  rejects('merge_date', x => x.asOf = '2026-12-21')
  rejects('missing_knowledge', x => x.knowledge.pop())
  rejects('duplicate_knowledge', x => x.knowledge.push({ ...x.knowledge[1], status: 'rejected' }))
  rejects('knowledge_mismatch', x => x.knowledge[1].statement = 'Different accepted statement.')
  rejects('knowledge_mismatch', x => {
    const k = x.knowledge[1]
    k.statement = 'Different statement even with recalculated hashes.'
    x.policy.acceptances[k.acceptance_ref].records[k.id] = x.proofs[0].knowledge_hash = seal(k)
  })
  rejects('inactive_knowledge', x => x.knowledge.push({ ...x.knowledge[1], version: 2, status: 'superseded' }))
  rejects('conflicting_knowledge', x => {
    const k = x.knowledge[1]
    const other = { ...k, id: 'fixture.conflict', evidence_ids: ['elsewhere'], contradicts: [k.id] }
    x.policy.acceptances[k.acceptance_ref].records[other.id] = seal(other)
    x.knowledge.push(other)
  })
  rejects('malformed_evidence', x => x.policy.acceptances = {})
  assert.deepEqual(traceLearningEvidence(input), linked)
  assert.equal(seal(input), before)
  console.log('LEARNING EVIDENCE OK. Synthetic source, proposal, owner proof, scope, dates, conflicts and replay checked.')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) testLearningEvidence()
