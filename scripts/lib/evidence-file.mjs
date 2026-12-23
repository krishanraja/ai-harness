/** A killed writer leaves a separate pending file. A retry must never replace
 * the source it inspected if that source changed, or discard pending bytes. */
import { constants, lstatSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

export function readEvidenceFile(file) {
  const info = lstatSync(file, { throwIfNoEntry: false })
  if (!info) return null
  if (!info.isFile() || info.nlink !== 1) throw new Error('Expected one regular evidence file.')
  return readFileSync(file)
}

export function replaceEvidenceFile(file, original, text) {
  const pending = `${file}.pending`
  try {
    // The Node permission model disables fsync even for allowed paths.
    // Request synchronous exclusive creation where the OS supports it.
    const sync = process.permission && constants.O_SYNC
    const flag = sync ? constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | sync : 'wx'
    writeFileSync(pending, text, { flag, mode: 0o600, flush: !sync })
    const current = readEvidenceFile(file)
    if (original === null ? current !== null : !current?.equals(original)) throw new Error()
    renameSync(pending, file)
  } catch {
    throw new Error('Update stopped. Compare the source with any .pending file and preserve both before retrying.')
  }
}
