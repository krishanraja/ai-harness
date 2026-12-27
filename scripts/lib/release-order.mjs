/** Which of two releases came first. Release numbers sort as numbers, never as text. */
import { validUtcTime } from './heartbeat-evidence.mjs'

export function version(id) {
  if (typeof id !== 'string' || !/^v\d{4}\.\d{2}\.\d{2}\.\d+$/.test(id) ||
      !validUtcTime(id.slice(1, 11).replaceAll('.', '-') + 'T00:00:00Z')) throw new Error('Invalid release id.')
  return id.slice(1).split('.').map(BigInt)
}

/** True for an id that names a real day and build, so that it can be compared. */
export function isVersion(id) {
  try { return !!version(id) } catch { return false }
}

/** Below zero when release `a` came before release `b`. */
export function compareReleases(a, b) {
  const left = version(a), right = version(b)
  const at = left.findIndex((v, i) => v !== right[i])
  return at < 0 ? 0 : left[at] < right[at] ? -1 : 1
}
