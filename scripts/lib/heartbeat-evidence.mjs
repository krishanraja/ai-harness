/** A heartbeat dates a job only. Each reader supplies its own existing deadline. */
export function validUtcTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,7})?Z$/.test(value)) return false
  const ms = Date.parse(value)
  // Date.parse normalises 31 February and 24:00 into another day.
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 19) === value.slice(0, 19)
}

// PowerShell writes seven fractional digits. Date.parse alone loses the
// last four and would let a later event precede the recorded cutoff.
export function utcAfter(left, right) {
  const key = (s) => s.slice(0, 19) + s.slice(20, -1).padEnd(7, '0')
  if (!validUtcTime(left) || !validUtcTime(right)) throw new Error('Invalid UTC comparison.')
  return key(left) > key(right)
}

export function assessHeartbeat(beat, { now, maxAgeSeconds, skewSeconds = 300, requireStatus = true }) {
  const clock = now instanceof Date ? now.valueOf() : validUtcTime(now) ? Date.parse(now) : NaN
  if (![clock, maxAgeSeconds, skewSeconds].every(Number.isFinite) || maxAgeSeconds < 0 || skewSeconds < 0) {
    throw new Error('Invalid heartbeat clock or deadline.')
  }
  if (beat == null) return { status: 'missing', ageSeconds: null }
  if (!validUtcTime(beat.last_run)) return { status: 'invalid', ageSeconds: null }
  const ageSeconds = (clock - Date.parse(beat.last_run)) / 1000
  if (ageSeconds < -skewSeconds) return { status: 'future', ageSeconds }
  if (ageSeconds > maxAgeSeconds) return { status: 'stale', ageSeconds }
  if (!requireStatus && beat.status === undefined) return { status: 'ok', ageSeconds }
  const status = ['ok', 'blocked', 'degraded'].includes(beat.status) ? beat.status : 'invalid'
  return { status, ageSeconds }
}
