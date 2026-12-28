#!/usr/bin/env node
/**
 * What this repository says about who merges a pull request.
 *
 * internal-auditor's merger reads three sentences of the operating contract
 * word for word before it acts, so a small edit to one would switch it off
 * without a sound. And after Krish's ruling of 28 December 2026 no live text
 * may still say that a finished pull request waits for his merge: a reader
 * would take that for a check that stands, and none does. No network.
 */

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderProposal } from './open-changes.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const read = (path) => readFileSync(join(HARNESS, path), 'utf8')
const contract = read('contract/krish-operating-contract.md')

// The sentences running code looks for: CONTRACT_MARK, EVERY_PR_MARK and EVERY_PROJECT_MARK in internal-auditor src/prTriage.ts.
for (const mark of [
  "internal-auditor's merger, on its hourly clock, merges an open pull request in a fleet repository other than ai-harness",
  'every pull request in every session across every repository merges automatically',
  'The same merger covers every other repository Krish owns, those off the map included',
]) assert.equal(contract.split(mark).length, 2, `the contract holds this once, word for word: ${mark}`)

// What that merger does where. ai-harness keeps its own merge program, and off the map nothing but the merge happens.
const terms = contract.split('\n').find((line) => line.includes('The same merger covers every other repository Krish owns'))
assert.match(terms, /ai-harness is not one of them and keeps its own judged merge program\./)
assert.match(terms, /one whose name starts `personal-` is always off the map, and any other one the registry has not placed counts as a fleet repository/)
assert.match(terms, /In a project off the map it merges on these same terms, updates a branch that is merely behind and does nothing else:/)
assert.match(terms, /In a fleet repository other than ai-harness, a pull request that conflicts gets a fix issue/)
assert.match(terms, /Outside ai-harness, the session note check does not hold a pull request/)
// The label `keep` is an older rule, so it stands after the words cited to him, and a deploy is no reason for it.
assert.match(terms, /docs\/proposals\/2026-12-28-everything-merges-itself\.md\)\. One older rule stays: a merge that would itself publish a post, send a message or spend money is still his decision\. The project's own deploy, approved below, is not such a merge\./)
assert.match(terms, /with the `keep` label\. `keep` is the one label that holds a pull request everywhere: .* also leave one labelled `do-not-merge` or `wip`, and a repository's own merge job may merge it all the same\./)
// What he approved in advance has to stay clear of the merges that rule keeps for him, because the two stand side by side.
assert.match(terms, / For each approval above, and never for a merge the older rule keeps for him, the merge and what that repository's existing workflows run /)

/** Sentences that name a merge by Krish, or a reading by a person, as the thing that stands before a change. */
const STALE = [
  /pull request (?:he|krish|a person|a named human) merges\b/i,
  /merged (?:only )?by (?:krish|a person)\b/i,
  /merging it is krish's acceptance/i,
  /the owner's merge is (?:the )?acceptance/i,
  /a person reviews every change request/i,
  /change request, awaiting krish/i,
  /only a named human merging/i,
  /this pull request requires review/i,
  /waits for (?:his|krish's) merge unless/i,
  /governs once krish approves this file and merges it/i,
  /ready for your merge|\*\*merge or close\*\*/i,
  /\blength\} waiting on krish/i,
  /listed as waiting on krish/i,
  /elsewhere a named human merges/i,
  /krish, who merges/i,
  /a change he can merge/i,
  /\ba person merges\./i,
]
const plain = (text) => text.replace(/\s*\n\s*(?:#|\*|\/\/)?\s*/g, ' ')
const staleIn = (text) => STALE.filter((re) => re.test(plain(text)))
assert.equal(staleIn("every change request opens as a draft; merging it is Krish's\n  # acceptance (Ruling").length, 1, 'a sentence broken over two comment lines is still read')
assert.equal(staleIn('approves a harness release, whether Krish merges it or it merges itself once green and judged').length, 0)

// A test may quote an old sentence. repository-reviews.mjs stands apart: its promotion worker does check who merged.
const LIVE = /\.(?:md|mjs|js|ya?ml|jsonl|json|ps1)$/
const left = (path) => /(?:^|\/)test-[^/]+$/.test(path) || path === 'scripts/repository-reviews.mjs'
const files = ['contract', 'skills', 'adapters', 'evals', 'scripts', '.github', 'docs/steward', 'config', 'brain/benches']
  .flatMap((dir) => readdirSync(join(HARNESS, dir), { recursive: true }).map((f) => `${dir}/${String(f).replaceAll('\\', '/')}`))
  .concat('README.md', 'brain/README.md', 'docs/QUALITY_MANUAL.md').filter((path) => LIVE.test(path) && !left(path))
assert.ok(files.length > 300, `${files.length} files read`)
const stale = files.flatMap((path) => staleIn(read(path)).map((re) => `${path}: ${re}`))
assert.deepEqual(stale, [], 'no live text says that a finished pull request waits for a person to merge it')

// What every session reads: it asks him for no finished merge, and a merge goes on his list only when it publishes.
const canon = read('contract/templates/canon-block.md')
assert.match(canon, /no session asks him to merge a finished one/)
for (const text of [canon, read('adapters/cloud/account-routing.md')]) assert.match(text, /something only (?:he|I) can do \([^)]*\ba merge that publishes, a job by hand\)/)
const ux = read('skills/ux-testing-agent/SKILL.md')
assert.match(ux, /merges itself on the operating contract's terms, so never ask him for that merge\./)
assert.doesNotMatch(ux, /\bcommit, merge, preview/, 'the merge is not one of the steps that skill asks about')
// The program merges from his account, so such a merge shows nothing about what he prefers.
for (const path of ['skills/ctrl-capture/SKILL.md', 'skills/ctrl-capture/leaves/weekly.md']) {
  assert.match(read(path), /what the owner merged or kept doing by hand, .*An automatic merge is no evidence of what the owner prefers,/, path)
}

// The files that hold his own choices each say what does change them: his word, before the pull request is finished.
assert.match(read('skills/mindmake/references/brand-profile.md'), /It changes only when Krish has said so,/)
assert.match(read('skills/krish-voice/references/inspiration-writers.md'), /is added here only on Krish's yes,/)
for (const skill of ['krish-voice', 'krish-design']) {
  assert.match(plain(read(`skills/${skill}/references/approved-taste.md`)), /A change to this file never approves a rule: only he does\./)
  assert.match(read(`skills/${skill}/SKILL.md`), /Only he approves one, on the board or in Control Center, and a merged pull request never does\./)
}

const change = { title: 't', candidate_id: 'c', type: 'pattern', why: 'w', evidence_ids: ['e'], alternative_explanations: 'a', if_wrong: 'i', validation: 'v', rollback: 'r' }
const proposal = renderProposal(change, { files: [], delta: 0 }, { date: '2026-12-28' })
assert.match(proposal, /It is a draft until its checks and the judge panel pass, and then it merges itself\./)

console.log(`MERGE TEXT OK: the sentences running code reads, what the merger does where, and ${files.length} files with no gate that is gone`)
