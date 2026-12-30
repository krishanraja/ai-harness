#!/usr/bin/env node
/**
 * The context budget measures what it claims to, and the canon block's word
 * ceiling fails when it should. Fixture trees and invented text only; the live
 * repository is read, never written.
 */

import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { description, measure, delta, justified, reader, loadBudget, countWords, canonBlockWords, ceilingProblems, ceilingOnMain } from './context-budget.mjs'

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

test('a quoted description is read without its quotes', description('---\nname: x\ndescription: "Use for y."\n---\n# X') === 'Use for y.')
test('a file with no front matter has no description', description('# nothing') === '')

const root = mkdtempSync(join(tmpdir(), 'context-budget-'))
mkdirSync(join(root, 'skills/a'), { recursive: true })
writeFileSync(join(root, 'skills/a/SKILL.md'), '---\nname: a\ndescription: "12345"\n---\nbody')
writeFileSync(join(root, 'always.md'), 'x'.repeat(100))
const budget = { files: ['always.md', 'missing.md'], policy: 'net-zero' }
const before = measure(budget, reader(null, root))
test('files and descriptions are both counted, a missing file reads as zero', before.total === 105 && before.files['missing.md'] === 0)
writeFileSync(join(root, 'always.md'), 'x'.repeat(90))
const after = measure(budget, reader(null, root))
const d = delta(before, after)
test('a shrinking file shows as a negative delta', d.total === -10 && d.files['always.md'] === -10)
test('growth needs a Growth justified line', !justified('feat: add\n\nbody') && justified('feat: add\n\nGrowth justified: the only write path for chat.'))
test('the live budget names the always-on adapters and skills', loadBudget().files.includes('skills/krish-principles/SKILL.md') && loadBudget().files.includes('adapters/claude/CLAUDE.md'))

// The canon block's word ceiling. Every sentence here is invented.
test('words are counted across spaces, line ends and markup', countWords('**Rule.** One two\nthree  `four`\n\n') === 5 && countWords('') === 0)
test('a block inside its ceiling has nothing wrong', ceilingProblems({ words: 100, ceiling: 100 }).length === 0)
test('one word over the ceiling fails and says how many to cut', /cut 1 before adding/.test(ceilingProblems({ words: 101, ceiling: 100 }).join(' ')))
test('a file with no ceiling fails, never passes by default', [undefined, null, 0, -5, '100', 2.5].every((ceiling) => ceilingProblems({ words: 1, ceiling }).length === 1))
test('adding words by raising the ceiling fails', /went up from 100 to 120/.test(ceilingProblems({ words: 120, ceiling: 120, mainCeiling: 100, log: 'feat: one more rule\n\nGrowth justified: it is useful.' }).join(' ')))
test('his ruling line that names the ceiling raises it, and no other ruling line does',
  ceilingProblems({ words: 120, ceiling: 120, mainCeiling: 100, log: 'feat: x\n\nRuling (Krish, 2027-01-05): raise the canon word ceiling to 120' }).length === 0 &&
  ceilingProblems({ words: 120, ceiling: 120, mainCeiling: 100, log: 'feat: x\n\nRuling (Krish, 2027-01-05): the cover uses the wide crop' }).length === 1)
test('lowering the ceiling, or a main that has none yet, is never a problem', ceilingProblems({ words: 90, ceiling: 90, mainCeiling: 100 }).length === 0 && ceilingProblems({ words: 90, ceiling: 90, mainCeiling: null }).length === 0)
test('a place with no git history says so with nulls, never a made-up ceiling', ceilingOnMain(root).mainCeiling === null && ceilingOnMain(root).log === '')
const live = { words: canonBlockWords(), ceiling: loadBudget().canon_block_max_words }
test(`the live canon block (${live.words} words) is inside its ceiling (${live.ceiling})`, ceilingProblems({ ...live, ...ceilingOnMain() }).length === 0)
const cli = (() => { try { return execFileSync(process.execPath, [fileURLToPath(new URL('./context-budget.mjs', import.meta.url)), '--canon-words', '--json'], { encoding: 'utf8' }) } catch (e) { return e.stdout || '{}' } })()
test('the command a person runs reports the same count', JSON.parse(cli).words === live.words && JSON.parse(cli).ceiling === live.ceiling)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('CONTEXT BUDGET OK')
