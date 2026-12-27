/** Accessible, plain text by default. Pipes receive the same facts as a TTY. */
export const exitFor = { passed: 0, failed: 1, invalid: 2, incomplete: 3 }

export function describeCorrectionGap(reason) {
  return reason?.split(/[;.]\s+/).filter(Boolean).map((part) => {
    const text = part.replace('AI-conversation corrections unread: the session miner last processed ', 'Last conversation processed on ')
      .replace('AI-conversation corrections unread: the session miner never delivered', 'No conversation history received')
      .replace('local session miner did not confirm both sources', 'The local miner could not confirm both sources')
    return text[0].toUpperCase() + text.slice(1).replace(/\.$/, '') + '.'
  }).join(' ') || null
}

export function describeRoute(row) {
  if (row.route === 'manual-required') return 'MANUAL required'
  if (row.route === 'partial') return 'PARTIAL  ' + [row.gaps && `${row.gaps} gap${row.gaps === 1 ? '' : 's'}`, row.void && `${row.void} void`].filter(Boolean).join(', ')
  if (row.route === 'failed') return `FAILED  ${row.failures.length} finding${row.failures.length === 1 ? '' : 's'}`
  return row.route.toUpperCase()
}

export function describeInstall({ install, release }, snapshot = false) {
  if (install.status === 'verified') return `${install.skills} match Git`
  if (install.status === 'unverified') return snapshot ? `${install.skills} recorded` : 'Git unavailable'
  if (install.status === 'stale') return release ? release + (snapshot && install.deployed ? `, installed ${install.deployed}` : '') : 'Older release'
  if (install.status === 'reported') return 'Clock only'
  return 'INVALID'
}

/** What the status page says when a client has no evidence for the latest release. */
export function installNote({ install, release }) {
  if (install.status !== 'stale') return 'Awaiting current release'
  if (!release) return 'No install recorded.'
  const waiting = install.behind ? 'A newer release is waiting.' : 'The approved release is an older one.'
  return install.deployed ? `Installed. ${waiting}` : waiting
}

export function nextStep(evidence) {
  if (evidence.issues.length) return 'Keep the originals. Compare the named receipts with the approved release before retrying.'
  const failed = evidence.clients.find((c) => c.route === 'failed')
  if (failed?.details.find((d) => d.failed)?.id === 'verification-trigger-005') {
    return `Keep the report. In fresh ${failed.name} tasks, recheck verification-trigger-005 with positive 001 and negative 013.`
  }
  if (failed) return `Review the failure on ${failed.name}. Repeat it with its controls in separate fresh tasks.`
  if (evidence.clients.some((c) => c.install.status === 'invalid')) return 'Compare the installation with the approved manifest before testing.'
  const pending = evidence.clients.find((c) => ['stale', 'reported'].includes(c.install.status))
  if (pending) {
    const why = pending.install.status === 'reported' ? 'Only the job clock confirms this release.' : 'The last install belongs to another release.'
    return `${why} Check the ${pending.name} installation receipt against ${evidence.release} before interpreting new client results.`
  }
  if (evidence.clients.some((c) => c.route === 'manual-required')) return 'Collect a separate manual client report. Record missing access as unmeasured.'
  if (evidence.status === 'incomplete') return 'Check stale or missing receipts before claiming coverage.'
  return 'Inspect the checked routes and the remaining coverage in the operator guide.'
}

export function wrap(text, width) {
  const lines = []
  let line = ''
  for (const word of text.trim().split(/\s+/)) {
    if (line && line.length + word.length + 1 > width) { lines.push(line); line = '' }
    line += (line ? ' ' : '') + word
    while (line.length > width) { lines.push(line.slice(0, width)); line = line.slice(width) }
  }
  return [...lines, line].join('\n')
}

export function statusText(ev, columns = 80) {
  const width = Number.isInteger(columns) && columns > 0 ? Math.max(20, Math.min(columns, 96)) : 80
  const compact = width < 66
  const lines = [], p = (s = '') => lines.push(s.length > width ? wrap(s, width) : s)
  const failed = ev.clients.find((c) => c.route === 'failed')
  const detail = failed?.details.find((d) => d.failed)
  const read = (a) => a.loaded.length ? a.loaded.join(' + ') : a.outcome === 'unreachable' ? 'Unreachable' : 'No observed load'
  const focus = ev.focus
  const showAttempts = (item) => item.attempts.forEach((a, i) => p(`  ${i + 1}        ${read(a)}`))
  p(`${ev.status.toUpperCase()}   ${ev.release}${focus ? '   Overall' : ''}`)
  if (ev.issues.length) { for (const issue of ev.issues) p(`! ${issue}`) }
  if (focus) {
    p()
    p(`CASE   ${focus.id}`)
    p(`“${focus.prompt}”`)
    p(`Expect ${focus.shouldTrigger ? 'a load of' : 'no load of'} ${focus.skill}`)
    if (focus.neighbor) p(`Collision with ${focus.neighbor}`)
    if (focus.expectedOwners.length) {
      p(`Expected owner   ${focus.expectedOwners.join(' or ')}`)
      if (!focus.observableOwners.length) p('Only the exclusion can be checked here. The owner is outside the catalog.')
    }
    if (!focus.selected) p('Outside the release sheet. No client result inferred.')
    p()
    for (const row of ev.clients) {
      const found = row.details.find((d) => d.id === focus.id)
      const count = found?.attempts.length > 1 ? `   ${found.matches} of ${found.attempts.length} matched` : ''
      const result = found?.outcome.toUpperCase() || (row.route === 'invalid' ? 'INVALID' : 'UNMEASURED')
      const label = `${row.name}  ${result}`
      if (count && label.length + count.length > width) { p(label); p(count) }
      else p(label + count)
      if (found?.attempts.length > 1) showAttempts(found)
      else if (found) p(`  ${read(found.attempts[0])}`)
      const gap = row.unmeasured?.find((g) => g.id === focus.id)
      if (gap?.capability) p(`  ${gap.reason}`)
      else if (gap && focus.observableOwners.length) p('  The expected owner was not observed.')
      else if (found?.outcome === 'unmeasured' && !gap) p('  No passing positive for this skill.')
      if (row.learning) {
        const labels = {
          observed: 'Observed. No linked review or ruling.',
          unobserved: 'No linked observation.',
          proposed: 'Proposed. No owner proof.',
          linked: 'Recorded ruling. Skill release remains unproven.',
          invalid: 'Check the observation and owner record.',
        }
        p(`  ${labels[row.learning.status]}`)
        if (row.learning.observationId) p(`  Observation ${row.learning.observationId}`)
      }
    }
  }
  if (ev.comparison?.status === 'comparison-only') {
    const check = ev.comparison
    p()
    p(`FOLLOW-UP   ${check.name}   ${check.checked}`)
    p(check.receipt?.status === 'paired' ? 'Submission, recorded report and run agree.' : 'Submission only. No paired run checked.')
    p(`Submitted sheet   ${check.verdict.toUpperCase()}   ${check.cases} cases`)
    for (const item of check.details) {
      const count = item.outcome === 'unmeasured' ? '' : `   ${item.matches} of ${item.attempts.length}`
      const label = `${item.id}   ${item.outcome.toUpperCase()}`
      if (count && label.length + count.length > width) { p(label); p(count) }
      else p(label + count)
      showAttempts(item)
    }
    p('Comparison only. Live origin unconfirmed. The saved failure remains open.')
  }
  if (detail && !focus) {
    p(`${failed.surface}  /  ${failed.date}`)
    p(detail.id)
    p()
    p(`Expected   ${detail.shouldTrigger ? '' : 'Exclude '}${detail.skill}`)
    p(`Matched    ${detail.matches} of ${detail.attempts.length} attempt${detail.attempts.length === 1 ? '' : 's'}`)
    showAttempts(detail)
  }
  p()
  p('NEXT CHECK')
  if (focus && detail) p(`Release failure   ${failed.name} / ${detail.id} / ${failed.date}`)
  if (ev.comparison?.status === 'comparison-only') {
    p(ev.comparison.receipt?.status === 'paired'
      ? 'Keep the original report and the complete run folder.'
      : 'Keep the original report and the later submission.')
    p('Verify the client, installed bytes and observed reads before any ruling.')
  } else p(nextStep(ev))
  p()
  if (compact) {
    p('CLIENTS')
    for (const row of ev.clients) {
      p(row.name)
      p(`  Route    ${describeRoute(row)}`)
      p(`  Install  ${describeInstall(row)}`)
    }
  } else {
    p('CLIENT              INSTALL RECEIPT     ROUTING')
    for (const row of ev.clients) p(`${row.name.padEnd(20)}${describeInstall(row).padEnd(20)}${describeRoute(row)}`)
  }
  p(`${ev.cloud.length} cloud catalogs have inventory checks only.`)
  p()
  p('JOB CLOCKS   UTC')
  for (const beat of ev.clocks) {
    const stamp = beat.lastRun ? beat.lastRun.slice(0, 16).replace('T', ' ') : 'No valid time'
    const host = beat.clock.slice('harness-sync-'.length).toUpperCase()
    p(`${host.padEnd(10)} ${beat.status.toUpperCase().padEnd(8)} ${stamp}`)
  }
  p('Sync checks files. Routing needs a client check.')
  p()
  p(`Repeat corrections   ${ev.corrections.current ?? 'UNKNOWN'}`)
  p(`Week of ${ev.corrections.week}`)
  if (ev.corrections.current === null) {
    p(ev.corrections.reason)
    if (ev.corrections.minerReason) p(`${ev.corrections.minerReason}   node scripts/inspect-miner.mjs`)
  }
  p()
  const affected = ev.clients.find((row) => row.route === 'invalid' && row.report) || failed
  if (affected?.report) {
    const caption = affected.route === 'invalid' ? 'Check report' : 'Saved report'
    if (compact) p(caption)
    p(`${compact ? '' : caption + '   '}${affected.report}`)
  }
  if (compact) p('Guide')
  p(`${compact ? '' : 'Guide   '}docs/harness/MACHINE-JOB.md`)
  return lines.join('\n') + '\n'
}
