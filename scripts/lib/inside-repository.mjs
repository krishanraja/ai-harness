// Where a script that handles private findings may read and write. Used by the
// weekly session sample and the check on ruling lines. It loads nothing else.
import { existsSync, lstatSync, realpathSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

/**
 * Whether a path, once every link is followed, sits inside a git checkout or
 * under `root`. A path that does not exist yet is judged by its nearest folder
 * that does.
 */
export function insideRepository(path, root) {
  let at = resolve(path)
  // A link to a file that is not there yet would be created wherever it points, so it is refused outright.
  if (!existsSync(at) && lstatSync(at, { throwIfNoEntry: false })) return true
  while (!existsSync(at)) at = dirname(at)
  at = realpathSync(at)
  const home = realpathSync(root)
  for (;; at = dirname(at)) {
    if (at === home || existsSync(join(at, '.git'))) return true
    if (dirname(at) === at) return false
  }
}
