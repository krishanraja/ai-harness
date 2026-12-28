/**
 * Which turns of a transcript the harness may learn from.
 *
 * The session miner reads every transcript on the machine, and what it learns
 * goes to a public ledger. contract/closing-the-loops.md, section 3, says what
 * a reader of his sessions may open: work only, never a private or family
 * project, never a personal project's lane, and nothing when it cannot tell.
 * This file is that rule for transcripts, where the only sign of the project is
 * the folder the session ran in.
 */

const parts = (cwd) => String(cwd || '').split(/[\\/]+/).filter(Boolean).map((p) => p.toLowerCase())

/** The registry of state/fleet.yaml (registryIndex), keyed by the bare name of a repository. */
const byBareName = (registry) => new Map([...registry].map(([full, entry]) => [full.split('/').at(-1), entry]))

const isPrivate = (e) => e.scope === 'personal' || e.personal_lane === true || [e.name, ...(e.aliases || [])].some((n) => n.toLowerCase().startsWith('personal-'))

/**
 * Why a folder may not be read, or null when it is work. The folder may be a
 * checkout, a folder inside one, or a worktree named after it with a suffix
 * (`control-center-systems-feed`). The deepest name that is known decides, and
 * a private name anywhere in the path wins over it.
 */
export function folderDropped(cwd, registry) {
  const names = byBareName(registry)
  const path = parts(cwd)
  if (!path.length) return 'none'
  const known = path.map((p) => {
    if (names.has(p)) return names.get(p)
    const stem = [...names.keys()].filter((n) => p.startsWith(`${n}-`)).sort((a, b) => b.length - a.length)[0]
    return stem ? names.get(stem) : null
  })
  // Every private repository is named personal-*, and a new one can exist before the registry lists it.
  if (path.some((p) => p.startsWith('personal-')) || known.some((e) => e && isPrivate(e))) return 'personal'
  const entry = known.filter(Boolean).at(-1)
  if (!entry) return 'unknown'
  return entry.scope === 'in' ? null : 'outside'
}

/** Prompts a tool wrote and sent as the user, so not his words. */
const MACHINE_PROMPT = /^The following is the Codex agent history\b/

/**
 * The turns of one transcript that may be read, and how many were left out and
 * why. One turn in a private folder drops the whole transcript, because nobody
 * can tell which project a later turn was about.
 */
export function workTurns(turns, registry) {
  const dropped = {}
  const drop = (why, n = 1) => { if (n) dropped[why] = (dropped[why] || 0) + n }
  const folders = new Map()
  const why = (cwd) => { if (!folders.has(cwd)) folders.set(cwd, folderDropped(cwd, registry)); return folders.get(cwd) }
  if (turns.some((t) => why(t.cwd) === 'personal')) { drop('personal', turns.length); return { turns: [], dropped } }
  const kept = turns.filter((t) => {
    const reason = why(t.cwd) || (t.role === 'user' && MACHINE_PROMPT.test(t.text) ? 'machine' : null)
    if (reason) drop(reason)
    return !reason
  })
  return { turns: kept, dropped }
}
