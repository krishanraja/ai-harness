#!/usr/bin/env node
/**
 * The goals checker must be able to fail: each case breaks a small set of goals
 * the way a careless edit would and asserts it is caught.
 *
 *   node scripts/test-render-goals.mjs
 */
import assert from 'node:assert/strict'
import { PRIVATE_TEXT, chainOf, goalProblems, renderJson, renderMd } from './render-goals.mjs'

const CORE = 'Purpose: "I see what is coming before it is\nobvious."'
const goal = (o) => ({ thread: 'big-one', ikigai: 'I see what is coming before it is obvious.', public: true, statement: 'It is true.', known_by: 'A count.', ...o })
const doc = (edit = (d) => d) => edit({
  version: '1', top: { line: 'I can build anything.', for_whom: 'His family.' }, horizons: [{ id: 'five years', by: '2031-10-31' }, { id: 'one month', by: '2027-01-24' }],
  goals: [
    goal({ id: 'big-one', horizon: 'five years', by: '2031-10-31', name: 'He owns a very big company', leads_to: 'ikigai' }),
    goal({ id: 'first-step', horizon: 'one month', by: '2027-01-24', name: 'He takes the first small step', leads_to: 'big-one' }),
  ],
})
let n = 0
const ok = (name, fn) => { fn(); n++; console.log(`ok    ${name}`) }
const caught = (name, want, edit) => ok(name, () => assert.match(goalProblems(doc((d) => { edit(d); return d }), CORE).join('\n'), want))

ok('a sound set passes, with an Ikigai line wrapped over two lines in the profile', () => assert.deepEqual(goalProblems(doc(), CORE), []))
caught('no line at the top', /top\.line/, (d) => { delete d.top })
caught('a goal that leads nowhere', /not a goal/, (d) => { d.goals[1].leads_to = 'gone' })
caught('a five-year goal with no step under it', /no step at one month/, (d) => { d.goals.pop() })
caught('a step dated after the goal it leads to', /not before/, (d) => { d.goals[1].by = '2032-01-01' })
caught('an Ikigai line that is not his exact words', /word for word/, (d) => { d.goals[0].ikigai = 'I see what is coming.' })
caught('a private goal that says more than its name', /name only/, (d) => { d.goals[1].public = false })
caught('a money figure', /money figure/, (d) => { d.goals[0].statement = 'Worth $5 million.' })
caught('a money size in words', /money figure/, (d) => { d.goals[0].statement = 'Worth a billion.' })
caught('one name used twice', /used twice/, (d) => { d.goals[1].name = 'He owns a very big company' })
caught('a name too short to be a sentence', /plain sentence/, (d) => { d.goals[1].name = 'Pieces out' })
caught('a name in our own shorthand', /"on the record" is our own shorthand/, (d) => { d.goals[1].name = 'Twelve new leaders are on the record' })
caught('a private name in our own shorthand', /"cash months" is our own shorthand/, (d) => { Object.assign(d.goals[1], { public: false, name: 'He has three cash months in a row', statement: PRIVATE_TEXT, known_by: PRIVATE_TEXT }) })
caught('shorthand in the text under a name', /"lock receipts" is our own shorthand/, (d) => { d.goals[0].known_by = 'The lock receipts.' })
caught('an id listed twice', /listed twice/, (d) => { d.goals[1].id = 'big-one' })
ok('the chain runs from a step up to its five-year goal', () => assert.deepEqual(chainOf(doc(), 'first-step').map((g) => g.id), ['first-step', 'big-one']))
ok('a private step shows its name and hides the rest', () => {
  const md = renderMd(doc((d) => { Object.assign(d.goals[1], { public: false, statement: PRIVATE_TEXT, known_by: PRIVATE_TEXT }); return d }))
  assert.match(md, /He takes the first small step \| Private/)
})
ok('both copies carry the line at the top', () => {
  assert.match(renderMd(doc()), /> I can build anything\./)
  assert.equal(JSON.parse(renderJson(doc())).top.line, 'I can build anything.')
})
ok('the machine copy carries every goal', () => assert.equal(JSON.parse(renderJson(doc())).goals.length, 2))
console.log(`GOALS TESTS OK: ${n} cases`)
