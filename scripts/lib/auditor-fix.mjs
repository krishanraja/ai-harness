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
 * The code that reads a fix and lets it merge. The judge job runs the copy on
 * the pull request, so a fix that changed one of these files would be read by
 * its own words. scripts/test-judge.mjs follows the imports of the two scripts
 * the job runs and fails when a file they load is missing from this list.
 */
export const JUDGING_CODE = [
  'scripts/judge.mjs', 'scripts/test-judge.mjs', 'scripts/lib/auditor-fix.mjs', 'scripts/lib/yaml.mjs', 'scripts/lib/inference-mode.mjs',
  'scripts/lib/evidence-json.mjs', 'scripts/lib/redact.mjs', 'scripts/brain-usage.mjs', 'scripts/harness-api.mjs', 'scripts/check-public-leaks.mjs',
  'scripts/merge-bot-prs.mjs', 'scripts/lib/github.mjs',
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

/** Text shaped like a secret: the public repository's own list, the release tests' list, and the families both miss. */
const SECRET_SHAPES = [
  ...FORBIDDEN.map((f) => f.pattern),
  ...Object.values(POWERSHELL_PATTERNS).map((source) => new RegExp(source, 'i')),
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\bsk-[A-Za-z0-9_-]{20,}/, /\bA(?:KIA|SIA)[A-Z0-9]{16}\b/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
]

function pathFault(path) {
  // Compared in lower case, so that a second spelling of a refused name is refused as well.
  const p = path.toLowerCase()
  const hit = NEVER.find(([start]) => p.startsWith(start.toLowerCase()))
  if (hit) return hit[1]
  if (/(?:^|\/)north_star\.md$/.test(p)) return 'only Krish changes a North Star'
  if (!/^(?:scripts|docs)\//.test(path)) return 'a fix changes only files under scripts/ and docs/'
  if (p.startsWith('docs/') && p.split('/').some((part) => /^releases?(?:[-_.]|$)/.test(part))) return 'a release record is never changed by a fix'
  if (JUDGING_CODE.some((f) => f.toLowerCase() === p)) return 'this file helps to judge or merge the fix, and a fix never changes what judges it'
  return null
}

/**
 * Every way a fix crosses its wall, as { path, why }. An empty list means it
 * crosses none. Pure. Each file is { path, removed, link, added }: `added` is
 * the text of its added lines, or null when that text could not be read, which
 * is refused because nobody can then say what it holds.
 */
export function fixWall(files) {
  const out = []
  for (const f of files) {
    const fault = pathFault(f.path)
    if (fault) out.push({ path: f.path, why: fault })
    if (f.link) out.push({ path: f.path, why: 'a link or a nested repository stands in place of a file' })
    if (f.removed) continue
    if (f.added === null) out.push({ path: f.path, why: 'its added text could not be read' })
    // The file is named and the text never is: this report is public.
    else if (SECRET_SHAPES.some((re) => re.test(f.added))) out.push({ path: f.path, why: 'it adds text shaped like a secret' })
  }
  if (!files.some((f) => !f.removed && !f.link && TEST_FILE.test(f.path))) {
    out.push({ path: 'scripts/', why: 'no test file under scripts/ is added or changed, so the recorded failure has no test' })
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
    const text = removed ? '' : addedText(git(['diff', '--text', '--unified=0', ...range, '--', `:(literal)${path}`]))
    files.push({ path, removed, link: mode === '120000' || mode === '160000', added: text.includes('\0') ? null : text })
  }
  return files
}

/** The added lines of one file's diff, after its header. */
function addedText(diff) {
  const hunks = diff.search(/^@@ /m)
  return hunks < 0 ? '' : diff.slice(hunks).split('\n').filter((l) => l.startsWith('+')).map((l) => l.slice(1)).join('\n')
}

/**
 * The same list, from what GitHub returns for a pull request. GitHub leaves
 * `patch` out when a file is binary or too large to show, and names a moved
 * file's old path in `previous_filename`.
 */
export function filesFromGitHub(listed) {
  return listed.flatMap((f) => {
    const removed = f.status === 'removed'
    const moved = f.status === 'renamed' && f.changes === 0
    const added = removed || moved ? '' : typeof f.patch === 'string' ? addedText(f.patch) : null
    return [
      { path: f.filename, removed, link: false, added },
      ...(f.status === 'renamed' && f.previous_filename ? [{ path: f.previous_filename, removed: true, link: false, added: '' }] : []),
    ]
  })
}
