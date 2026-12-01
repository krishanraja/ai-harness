#!/usr/bin/env node
/**
 * The registry checker and the neighbours table must be able to fail: each case
 * breaks a fixture registry the way a careless edit would and asserts it is caught.
 *
 *   node scripts/test-render-capabilities.mjs
 */
import assert from 'node:assert/strict'
import { registryProblems, renderCapabilities, renderVentures, strictYamlProblems } from './render-capabilities.mjs'

const row = (over = {}) => ({ name: 'demo', scope: 'in', layer: 'specialist', capability: 'Does a thing.', call: 'An issue.', when: 'You need the thing.', moments: ['check'], ...over })
const fleet = (registry, repos = [{ name: 'demo' }]) => ({ registry, repos })
let n = 0
const ok = (name, fn) => { fn(); n++; console.log(`ok    ${name}`) }

ok('a clean registry passes', () => assert.deepEqual(registryProblems(fleet([row()])), { errors: [], warnings: [] }))
ok('no registry fails', () => assert.match(registryProblems({ repos: [] }).errors[0], /no registry/))
ok('a canon surface with no row fails', () => assert.match(registryProblems(fleet([row({ name: 'other' })])).errors.join(), /demo is a canon surface with no registry row/))
ok('a surface found by alias passes', () => assert.deepEqual(registryProblems(fleet([row({ name: 'real', aliases: ['demo'] })])).errors, []))
ok('a duplicate name fails', () => assert.match(registryProblems(fleet([row(), row()])).errors.join(), /twice/))
ok('an unknown scope fails', () => assert.match(registryProblems(fleet([row({ scope: 'maybe' })])).errors.join(), /scope "maybe"/))
ok('an in-scope row without a layer fails', () => assert.match(registryProblems(fleet([row({ layer: undefined })])).errors.join(), /needs a layer/))
for (const f of ['capability', 'call', 'when']) ok(`an in-scope row without ${f} fails`, () => assert.match(registryProblems(fleet([row({ [f]: '' })])).errors.join(), new RegExp(`needs ${f}`)))
ok('an excluded or dormant surface warns, never passes silently', () => {
  assert.match(registryProblems(fleet([row({ name: 'old', scope: 'excluded', aliases: ['demo'] })])).warnings[0], /resolves to old, which Krish excluded/)
  assert.match(registryProblems(fleet([row({ scope: 'dormant' })])).warnings[0], /dormant/)
})
ok('a retired surface (canon_sync false) for an excluded or dormant repository is quiet; a live one still warns', () => {
  assert.deepEqual(registryProblems(fleet([row({ scope: 'excluded' })], [{ name: 'demo', canon_sync: false }])), { errors: [], warnings: [] })
  assert.deepEqual(registryProblems(fleet([row({ scope: 'dormant' })], [{ name: 'demo', canon_sync: false }])).warnings, [])
  assert.equal(registryProblems(fleet([row({ scope: 'excluded' })], [{ name: 'demo' }])).warnings.length, 1)
})
ok('the venture map carries every name and alias with a venture, lowercased and sorted, and nothing else', () => {
  const v = JSON.parse(renderVentures([row({ name: 'Zed', venture: 'z', aliases: ['Old-Zed'] }), row({ name: 'alpha', venture: 'a' }), row({ name: 'hub' })])).ventures
  assert.deepEqual(Object.keys(v), ['alpha', 'old-zed', 'zed'])
  assert.deepEqual([v.zed, v['old-zed'], v.alpha], ['z', 'z', 'a'])
  assert.equal('hub' in v, false)
})
ok('the table lists in-scope rows by layer and names the rest as outside', () => {
  const t = renderCapabilities([row(), row({ name: 'hub-x', layer: 'hub' }), row({ name: 'mine', scope: 'personal' }), row({ name: 'p|ipe', capability: 'a | b' })])
  assert.ok(t.indexOf('## The hub') < t.indexOf('## Specialists'))
  assert.match(t, /\| demo \| Does a thing\. \| An issue\. \| You need the thing\. \|/)
  assert.match(t, /\| p\/ipe \| a \/ b \|/)
  assert.match(t, /Outside the OS[\s\S]*mine/)
  assert.doesNotMatch(t.split('## Outside the OS')[0], /\| mine \|/)
})
ok('an in-scope specialist with no moments fails, so it can never be missed at the moment it is needed', () => {
  assert.match(registryProblems(fleet([row({ moments: undefined })])).errors.join(), /needs moments/)
  assert.match(registryProblems(fleet([row({ moments: [] })])).errors.join(), /needs moments/)
})
ok('an unknown moment, or moments that are not a list, fail', () => {
  assert.match(registryProblems(fleet([row({ moments: ['someday'] })])).errors.join(), /moment "someday"/)
  assert.match(registryProblems(fleet([row({ moments: 'check' })])).errors.join(), /must be a list/)
})
ok('a product needs no moment, and an out-of-scope row is never checked for one', () => {
  assert.deepEqual(registryProblems(fleet([row({ layer: 'product', moments: undefined })])).errors, [])
  assert.deepEqual(registryProblems(fleet([row(), row({ name: 'mine', scope: 'personal', moments: undefined })])).errors, [])
})
ok('the roster lists each moment in session order with its repositories, before the layers, and leaves out empty moments and products', () => {
  const t = renderCapabilities([row({ name: 'late', moments: ['close'] }), row({ name: 'early', moments: ['plan', 'check'] }), row({ name: 'shop', layer: 'product', moments: undefined })])
  const roster = t.split('## Who to call, by moment')[1].split('\n## ')[0]
  assert.ok(t.indexOf('## Who to call, by moment') < t.indexOf('## Specialists'))
  assert.ok(roster.indexOf('(plan) | early |') < roster.indexOf('(check) | early |'))
  assert.ok(roster.indexOf('(check)') < roster.indexOf('(close) | late |'))
  assert.doesNotMatch(roster, /\(make\)|\(handoff\)|shop/)
  assert.match(roster, /add_repo/)
})
ok('an exempt row needs its reason, may not also carry moments, and is named on no line', () => {
  assert.deepEqual(registryProblems(fleet([row({ moments: undefined, moments_exempt: 'Rule 8 protects it.' })])).errors, [])
  assert.match(registryProblems(fleet([row({ moments: undefined, moments_exempt: ' ' })])).errors.join(), /must say why/)
  assert.match(registryProblems(fleet([row({ moments_exempt: 'Rule 8.' })])).errors.join(), /never both/)
  const t = renderCapabilities([row({ name: 'early', moments: ['make'] }), row({ name: 'music', moments: undefined, moments_exempt: 'Rule 8 protects music.' })])
  const roster = t.split('## Who to call, by moment')[1].split('\n## ')[0]
  assert.doesNotMatch(roster, /\| music/)
  assert.match(roster, /On no moment line: music \(Rule 8 protects music\)/)
})
ok('a plain value holding ": " or " #" fails, as a strict YAML reader would', () => {
  assert.match(strictYamlProblems('  - name: demo\n    capability: Reads (a.ts)": that intake quotes it')[0], /line 2/)
  assert.match(strictYamlProblems('    when: always #now')[0], /line 1/)
})
ok('quoted, folded and colon-free values pass the strict check', () => {
  assert.deepEqual(strictYamlProblems("  - name: demo\n    source: \"a: b\"\n    call: 'x: y'\n    when: >-\n      a: b\n    role: plain words, 12:30 is fine"), [])
})
console.log(`\n${n} registry checks passed`)
