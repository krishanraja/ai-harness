/**
 * The wall around a code fix that internal-auditor opens in this repository.
 *
 * Krish let internal-auditor repair code here on 26 December 2026
 * (contract/closing-the-loops.md, section 1). Such a pull request may touch
 * scripts/ and docs/ and very little else. This file decides that from the
 * list of changed files alone, with no model, and it is asked twice: by
 * scripts/judge.mjs before any model reads the change, and again by
 * scripts/merge-bot-prs.mjs, which runs from main and does not take the judge
 * job's word for it.
 */

import { FORBIDDEN } from '../check-public-leaks.mjs'
import { POWERSHELL_PATTERNS } from './redact.mjs'

/** The start of every branch internal-auditor's fix queue uses for a code fix. Its proposals use other names. */
const AUDITOR_FIX = 'auditor/fix-'
export const isAuditorFix = (ref) => String(ref || '').startsWith(AUDITOR_FIX)

/**
 * The code that reads a fix and lets it merge, the tests that hold it in place,
 * and the closeout check, which has to pass before anything merges here. The
 * judge job runs the copy on the pull request, so a fix that changed one of
 * these files would be read by its own words. scripts/test-judge.mjs follows
 * the imports from JUDGING_STARTS and fails when a file they load is missing
 * from this list. Every other script is guarded by the panel's reading alone.
 */
export const JUDGING_STARTS = [
  'scripts/judge.mjs', 'scripts/test-judge.mjs', 'scripts/merge-bot-prs.mjs', 'scripts/test-merge-bot-prs.mjs',
  'scripts/test-loops-state.mjs', 'scripts/test-steward-workflow.mjs', 'scripts/closeout/check.mjs', 'scripts/closeout/test-check.mjs',
  'scripts/test-ruling-check.mjs', 'scripts/run-unlisted-tests.mjs',
]
export const JUDGING_CODE = [
  ...JUDGING_STARTS,
  'scripts/lib/auditor-fix.mjs', 'scripts/lib/yaml.mjs', 'scripts/lib/inference-mode.mjs',
  'scripts/lib/evidence-json.mjs', 'scripts/lib/redact.mjs', 'scripts/brain-usage.mjs', 'scripts/harness-api.mjs', 'scripts/check-public-leaks.mjs',
  'scripts/lib/github.mjs', 'scripts/render.mjs', 'scripts/lib/fleet.mjs',
  'scripts/ruling-check.mjs', 'scripts/lib/ruling-check.mjs', 'scripts/lib/inside-repository.mjs', 'scripts/lib/observe-parse.mjs', 'scripts/lib/change-memory.mjs',
]

/**
 * Where a release is recorded: what was built, installed, tested on a client
 * and pinned. All of it sits outside scripts/ and docs/ today, so these names
 * give the reason; a file under docs/ named for a release is refused too.
 */
export const RELEASE_RECORDS = ['CURRENT.md', 'state/pins.yaml', 'state/deployments/', 'state/canaries/', 'state/reconciliations/', 'state/history/', 'state/repository-administration/']

/** Folders a fix never enters, each with the reason a reader is given. */
const NEVER = [
  ['contract/', 'the contracts are changed by a proposal or a session'],
  ['skills/', 'the skills are changed by a proposal or a session'],
  ['brain/', 'the brain and its judging criteria are changed by a proposal or a session'],
  ['.github', 'a workflow is changed only in a session'],
  ['docs/proposals/', 'a proposal has a lane of its own'],
  ...RELEASE_RECORDS.map((p) => [p, 'a release record is never changed by a fix']),
]

export const TEST_FILE = /^scripts\/(?:[A-Za-z0-9_-]+\/)*test-[A-Za-z0-9_-]+\.mjs$/

/**
 * Text shaped like a secret: the public repository's own list, the release
 * tests' list, and the families both miss. A password assigned to a name is
 * not looked for, because ordinary code such as `token = readToken()` has the
 * same shape; the panel reads the change for that.
 */
const SECRET_SHAPES = [
  ...FORBIDDEN.map((f) => f.pattern),
  ...Object.values(POWERSHELL_PATTERNS).map((source) => new RegExp(source, 'i')),
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bsk-[A-Za-z0-9_-]{20,}/, /\bA(?:KIA|SIA)[A-Z0-9]{16}\b/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/i,
  // A password written inside an address. One the code puts in when it runs, as in ${token}, is no secret.
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:(?!\$\{)[^\s/@]+@/i,
]
const secretShaped = (text) => SECRET_SHAPES.some((re) => re.test(text))

function pathFault(path) {
  // Compared in lower case, so that a second spelling of a refused name is refused as well.
  const p = path.toLowerCase()
  const hit = NEVER.find(([start]) => p.startsWith(start.toLowerCase()))
  if (hit) return hit[1]
  if (/(?:^|\/)north_star\.md$/.test(p)) return 'only Krish changes a North Star'
  if (!/^(?:scripts|docs)\//.test(path)) return 'a fix changes only files under scripts/ and docs/'
  if (/(?:^|\/)\.env(?:\.|$)/.test(p)) return 'a file of this name holds secrets'
  if (/\.sql$|(?:^|\/)migrations?\//.test(p)) return 'a fix never adds or changes a database migration'
  if (p.startsWith('docs/') && p.split('/').some((part) => /^releases?(?:[-_.]|$)/.test(part))) return 'a release record is never changed by a fix'
  if (JUDGING_CODE.some((f) => f.toLowerCase() === p)) return 'this file helps to judge or merge the fix, and a fix never changes what judges it'
  return null
}

/**
 * Every way a fix crosses its wall, as { path, why }. An empty list means it
 * crosses none. Pure. Each file is { path, removed, link, added }: `added` is
 * the text of its added lines, or null when that text could not be read, and
 * `link` is null when nobody said what kind of file it is. Both are refused.
 * `target` is { base, main }, the branch the pull request aims at and the
 * repository's main branch. A pull request aimed at another branch would be
 * read against that branch, and could later be turned towards main with the
 * rest of its change unread.
 */
export function fixWall(files, target = {}) {
  const out = []
  if (!target.base || target.base !== target.main) out.push({ path: 'the pull request', why: "it is not shown to aim at this repository's main branch" })
  for (const f of files) {
    // This report is public, so a name shaped like a secret is not repeated, and added text never is.
    const named = secretShaped(f.path)
    const path = named ? 'a file whose name is not shown' : f.path.replace(/[`\p{Cc}]/gu, ' ')
    const refuse = (why) => out.push({ path, why })
    const fault = pathFault(f.path)
    if (fault) refuse(fault)
    if (f.link) refuse('a link or a nested repository stands in place of a file')
    if (f.removed) {
      // Taking a file away is Krish's decision (the contract's rule authority.treat-any-purge-deletion). A moved file is one taken away.
      if (!fault) refuse('a fix never removes, renames or moves a file')
      continue
    }
    if (f.link === null) refuse('whether it is a file or a link could not be read')
    if (named) refuse('its name is shaped like a secret')
    if (f.added === null) refuse('its added text could not be read')
    else if (secretShaped(f.added)) refuse('it adds text shaped like a secret')
  }
  if (!files.some((f) => !f.removed && f.link === false && TEST_FILE.test(f.path) && f.added?.trim())) {
    out.push({ path: 'scripts/', why: 'no test file under scripts/ gains a line, so the recorded failure has no test' })
  }
  return out
}

/** The changed files between two commits, for fixWall. A moved file counts at both ends, and git's own settings cannot hide a line. */
export function filesFromGit(git, base, head) {
  const range = ['--no-renames', '--no-ext-diff', '--no-textconv', base, head]
  const raw = git(['diff', '--raw', '-z', ...range]).split('\0').filter(Boolean)
  const files = []
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [, mode, , , status] = raw[i].slice(1).split(' ')
    const path = raw[i + 1]
    const removed = status === 'D'
    const text = removed ? '' : addedLines(git(['diff', '--text', '--unified=0', ...range, '--', `:(literal)${path}`])).join('\n')
    files.push({ path, removed, link: isLink(mode), added: text.includes('\0') ? null : text })
  }
  return files
}

/** Git's modes for a link and for a nested repository. */
const isLink = (mode) => mode === '120000' || mode === '160000'

/** The added lines of one file's diff, after its header. */
function addedLines(diff) {
  const hunks = diff.search(/^@@ /m)
  return hunks < 0 ? [] : diff.slice(hunks).split('\n').filter((l) => l.startsWith('+')).map((l) => l.slice(1))
}

/**
 * The same list, from what GitHub returns for a pull request. GitHub leaves
 * `patch` out when a file is binary, too large to show or only moved, so the
 * text of such a file counts as unread, and so does a patch with fewer added
 * lines than GitHub counts. It names a moved file's old path in
 * `previous_filename`. The list does not tell a link from a file, so `modes`
 * is a map from each path at the head to its git mode (Gh.fileModes).
 */
export function filesFromGitHub(listed, modes) {
  return listed.flatMap((f) => {
    const removed = f.status === 'removed'
    const lines = removed ? [] : typeof f.patch === 'string' ? addedLines(f.patch) : null
    const added = removed ? '' : lines && lines.length === f.additions ? lines.join('\n') : null
    const mode = modes?.get(f.filename)
    return [
      { path: f.filename, removed, link: removed ? false : mode ? isLink(mode) : null, added },
      ...(f.status === 'renamed' && f.previous_filename ? [{ path: f.previous_filename, removed: true, link: false, added: '' }] : []),
    ]
  })
}
