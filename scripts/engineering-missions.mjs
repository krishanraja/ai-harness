#!/usr/bin/env node
/**
 * Offline adapter for Control Center mission exports. A routing recommendation
 * cannot change a mission, authenticate its evidence or grant release authority.
 */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { digest, repositoryIdentity, validateEpisode } from './lib/learning-episode.mjs'
import { redact } from './lib/redact.mjs'

export const roles = {
  strategist: { skill: 'strategy-brief', deliverable: 'Rank against the current venture objective and name the smallest test.' },
  researcher: { skill: 'evidence-research', deliverable: 'Check the source, freshness, blocker and strongest contrary evidence.' },
  architect: { skill: 'krish-build', deliverable: 'Bound the change, budget, dependencies, acceptance checks and rollback.' },
  designer: { skill: 'krish-design', deliverable: 'For rendered changes compare alternatives, accessibility and error states.' },
  builder: { skill: 'krish-build', deliverable: 'Implement in isolation and record the revision and reproducible checks.' },
  qa: { skill: 'verification-loop', deliverable: 'Reproduce the original failure, rerun adjacent checks and use ux-testing-agent for rendered journeys.' },
  reviewer: { skill: 'verification-loop', deliverable: 'Independently rerun acceptance checks against the exact revision. Reject missing evidence.' },
  curator: { skill: 'harness-maintainer', deliverable: 'Stage scoped hypotheses. Require independent canaries and release review before admission.' }
}

const nonblank = value => typeof value === 'string' && value.trim().length > 0
const statuses = new Set(['planned', 'running', 'failed', 'cancelled', 'blocked', 'verified'])
const needed = ['id', 'repo', 'objective', 'problem', 'action', 'metric', 'acceptance']

function route(m) {
  if (m.status === 'cancelled') return []
  if (m.blocked || m.status === 'blocked') return ['researcher', 'strategist']
  if (m.status === 'verified') {
    if (!m.evidence.length) return ['qa', 'reviewer']
    return m.baseline === null ? ['researcher', 'curator'] : ['curator']
  }
  if (m.status === 'failed') return ['qa', 'builder', 'qa', 'reviewer']
  const steps = ['builder', 'qa', 'reviewer']
  if (m.status === 'running') return steps
  return ['strategist', 'researcher', 'architect', ...(m.ui === false ? [] : ['designer']), ...steps]
}

function evaluate(m, repository) {
  if (m.status !== 'verified' || m.blocked) return { decision: 'hold' }
  if (!m.evidence.length) return { decision: 'missing-evidence' }
  if (!nonblank(m.learning)) return { decision: 'no-lesson' }
  const lesson = m.learning.trim().replace(/\s+/gu, ' ')
  // Do not echo evidence, raw brief or unrestricted text to logs. Only propose
  // short, safe, declarative hypotheses in the harness's existing episode shape.
  if (lesson.length < 20 || lesson.length > 280 || redact(lesson) !== lesson) return { decision: 'privacy-or-length-review' }
  const evidence = [...new Set(m.evidence.map(x => 'check:' + digest(x)))].sort()
  const episode = {
    schema_version: 2, knowledge_type: 'hypothesis', repository,
    episode_id: 'episode:' + digest(JSON.stringify([repository, m.id, lesson, evidence])),
    episode: {
      outcome: lesson,
      conditions: ['Engineering checks reported by the source. Commercial effect unknown.'],
      evidence_refs: evidence.slice(0, 8)
    }
  }
  try { validateEpisode(episode) }
  catch { return { decision: 'privacy-or-length-review' } }
  return { decision: 'candidate', episode }
}

export function reviewMissions(missions) {
  if (!Array.isArray(missions)) throw new Error('array_required')
  const seen = new Set(), groups = new Map()
  const items = missions.map((m, index) => {
    const repo = typeof m?.repo === 'string' && /^(?:krishanraja\/)?[\w.-]+$/iu.test(m.repo) && repositoryIdentity(m.repo)
    if (!repo || !needed.every(k => nonblank(m[k])) || !/^[a-z0-9._:-]{1,160}$/iu.test(m.id)
      || !statuses.has(m.status) || typeof m.blocked !== 'boolean' || !(m.baseline === null || Number.isFinite(m.baseline))
      || !Array.isArray(m.evidence) || !m.evidence.every(nonblank)
      || !(m.learning === null || typeof m.learning === 'string')) throw new Error('invalid_mission_' + index)
    const key = repo + '/' + m.id
    if (seen.has(key)) throw new Error('duplicate_mission_' + index)
    seen.add(key)
    const assessment = evaluate(m, repo)
    if (assessment.decision === 'candidate') {
      const signature = digest(assessment.episode.episode.outcome.toLowerCase())
      if (!groups.has(signature)) groups.set(signature, new Set())
      groups.get(signature).add(repo)
    }
    return {
      id: m.id, repo, status: m.status, steps: route(m), baselineKnown: m.baseline !== null,
      independentReviewRequired: true, assessment
    }
  })
  const crossRepositoryReview = [...groups].filter(([, repos]) => repos.size > 1)
    .map(([signature, repos]) => ({ signature, repositories: [...repos].sort(), requiresCanary: true }))
  return { schema_version: 1, mode: 'review-only', roles, items, crossRepositoryReview }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const json = readFileSync(process.argv[2] === '-' ? 0 : process.argv[2], 'utf8')
    console.log(JSON.stringify(reviewMissions(JSON.parse(json)), null, 2))
  } catch (error) {
    const code = /^(?:duplicate|invalid)_mission_\d+$|^array_required$/u.test(error.message) ? error.message : 'unreadable_input'
    console.error('engineering-missions: ' + code)
    process.exitCode = 1
  }
}
