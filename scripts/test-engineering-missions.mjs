import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { reviewMissions, roles } from './engineering-missions.mjs'
import { validateEpisode } from './lib/learning-episode.mjs'

for (const { skill } of Object.values(roles)) assert.ok(existsSync(new URL('../skills/' + skill + '/SKILL.md', import.meta.url)))
const example = {
  id: 'journey:1', repo: 'krishanraja/heartside', objective: 'Sell', problem: 'Missing measurement', action: 'Inspect',
  acceptance: 'Measurement observed', blocked: false, baseline: 0, metric: 'Sales', status: 'verified',
  evidence: ['Private evidence location'], learning: 'Require a fresh receipt before reporting sales.'
}
const inspect = overrides => reviewMissions([{ ...example, ...overrides }]).items[0]
const candidate = inspect({})
assert.equal(candidate.assessment.decision, 'candidate')
validateEpisode(candidate.assessment.episode)
assert.equal(candidate.baselineKnown, true)
assert.equal(inspect({ baseline: null }).baselineKnown, false)
assert.equal(inspect({ baseline: null }).steps[0], 'researcher')
assert.equal(inspect({ status: 'planned', ui: false }).steps.includes('designer'), false)
assert.equal(inspect({ status: 'failed' }).steps.at(-1), 'reviewer')
assert.equal(inspect({ status: 'cancelled' }).steps.length, 0)
for (const status of ['blocked', 'planned', 'running', 'failed', 'cancelled']) assert.equal(inspect({status}).assessment.decision, 'hold')
assert.equal(inspect({ blocked: true }).assessment.decision, 'hold')
assert.equal(inspect({ evidence: [] }).assessment.decision, 'missing-evidence')
assert.equal(inspect({ learning: null }).assessment.decision, 'no-lesson')
assert.equal(inspect({ learning: 'Send reports to a@example.org instead.' }).assessment.decision, 'privacy-or-length-review')
assert.equal(inspect({ learning: 'Read the report at https://example.com.' }).assessment.decision, 'privacy-or-length-review')
assert.deepEqual(inspect({ evidence: [...example.evidence, ...example.evidence] }), candidate)
for (const bad of [{ id: ' ' }, { status: 'done' }, { evidence: [''] }, { baseline: '0' }, { repo: 'other/heartside' }]) assert.throws(() => inspect(bad))
assert.throws(() => reviewMissions([example, example]), /duplicate_mission/)
assert.equal(reviewMissions([example, {...example, id: 'other'}]).crossRepositoryReview.length, 0)
const data = [example, { ...example, repo: 'full-time' }]
const report = reviewMissions(data)
assert.deepEqual(report.crossRepositoryReview[0].repositories, ['full-time', 'heartside'])
const cli = input => spawnSync(process.execPath, [fileURLToPath(new URL('./engineering-missions.mjs', import.meta.url)), '-'], {input, encoding:'utf8'})
const run = cli(JSON.stringify(data))
assert.equal(run.status, 0)
assert.deepEqual(JSON.parse(run.stdout), report)
assert.ok(!run.stdout.includes('Private evidence'))
const fail = cli('private input')
assert.equal(fail.status, 1)
assert.ok(!fail.stderr.includes('private input'))
console.log('Engineering routes, evidence gates, privacy, CLI, episode and cross-repository review checks passed')
