#!/usr/bin/env node
// harness-command-guard: a PreToolUse hook on Bash that names commands crossing
// Krish's walls before they run. Pattern borrowed from OpenHands' policy rails
// (software-agent-sdk security/defense_in_depth/policy_rails.py, MIT): judge each
// shell segment on its own, so tokens from different commands never combine.
//
// Rails:
//   fetch-to-exec        curl or wget output piped or fed into a shell or interpreter
//   raw-disk-op          dd, mkfs or a redirect onto a block device
//   catastrophic-delete  rm -r -f on /, a critical root, the home directory or the repository root
//   force-push-main      git push --force (or +ref) to main or master
//   send-endpoint        a direct call to Gmail's send or a mail API's send route (the send wall)
//
// Log-only by default (docs/proposals/2026-12-21-command-guard.md): a match is
// appended to ~/.claude/harness-command-guard.jsonl (rail and a hash, never the
// command) and named on stderr, and the command runs. HARNESS_GUARD_ENFORCE=1
// turns a match into a deny with the rail's reason. A broken guard never traps
// a session: any error allows the command.

import { createHash } from 'node:crypto'
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SHELLS = /^(?:ba|z|da|k|c|tc|fi)?sh$|^(?:python[0-9.]*|node|perl|ruby|php|pwsh|powershell)$/
const WRAPPERS = new Set(['sudo', 'env', 'command', 'builtin', 'exec', 'nohup', 'time', 'nice', 'timeout', 'setsid', 'stdbuf'])
const CRITICAL = ['/', '/etc', '/usr', '/var', '/home', '/boot', '/bin', '/sbin', '/lib', '/root', '/opt', '~', '$HOME', '${HOME}', '/*', '~/', '.', './', '*', '..']

/** Split a command line into pipelines (on ; && || newline) and each pipeline into stages (on |). */
export function segments(command) {
  const pipelines = []
  let cur = '', stages = [], quote = null
  const pushStage = () => { if (cur.trim()) stages.push(cur.trim()); cur = '' }
  const pushPipe = () => { pushStage(); if (stages.length) pipelines.push(stages); stages = [] }
  for (let i = 0; i < command.length; i++) {
    const c = command[i], n = command[i + 1]
    if (quote) { cur += c; if (c === quote) quote = null; continue }
    if (c === "'" || c === '"') { quote = c; cur += c; continue }
    if (c === '\\' && n !== undefined) { cur += c + n; i++; continue }
    if (c === ';' || c === '\n') { pushPipe(); continue }
    if ((c === '&' && n === '&') || (c === '|' && n === '|')) { pushPipe(); i++; continue }
    if (c === '|') { pushStage(); continue }
    cur += c
  }
  pushPipe()
  return pipelines
}

const words = s => (s.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map(w => w.replace(/^["']|["']$/g, ''))

/** The executable of a stage, past wrappers, assignments and their flags. */
export function program(stage) {
  const w = words(stage)
  let i = 0
  while (i < w.length) {
    const t = w[i]
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t)) { i++; continue }
    const base = t.split('/').pop()
    if (WRAPPERS.has(base)) { i++; while (i < w.length && w[i].startsWith('-')) i++; if (base === 'timeout' && /^\d/.test(w[i] ?? '')) i++; continue }
    return { name: base, args: w.slice(i + 1) }
  }
  return { name: '', args: [] }
}

function fetchToExec(pipeline) {
  const names = pipeline.map(s => program(s).name)
  const f = names.findIndex(n => n === 'curl' || n === 'wget')
  if (f >= 0 && names.slice(f + 1).some(n => SHELLS.test(n))) return true
  // sh -c "$(curl ...)", bash <(curl ...), eval "$(wget ...)"
  return pipeline.some(s => /\b(?:sh|bash|zsh|eval|source|\.)\b[^|]*(?:\$\(|<\(|`)\s*(?:curl|wget)\b/.test(s))
}

function rawDisk(stage) {
  const p = program(stage)
  if (p.name === 'dd' && p.args.some(a => /^of=\/dev\//.test(a))) return true
  if (/^mkfs(\.|$)/.test(p.name) || p.name === 'wipefs') return true
  return /(?:^|[^<>])>{1,2}\s*\/dev\/(?:sd|nvme|hd|xvd|vd|disk|mmcblk)/.test(stage)
}

function catastrophicDelete(stage, repoRoot) {
  const p = program(stage)
  if (p.name !== 'rm') return false
  const flags = p.args.filter(a => a.startsWith('-')).join(' ')
  const recursive = /(?:^|\s)-[A-Za-z]*[rR]|--recursive/.test(flags)
  const force = /(?:^|\s)-[A-Za-z]*f|--force/.test(flags)
  if (!recursive || !force) return false
  const targets = p.args.filter(a => !a.startsWith('-'))
  return targets.some(t => {
    const clean = t.replace(/\/+$/, '') || '/'
    if (CRITICAL.includes(t) || CRITICAL.includes(clean)) return true
    if (/^\/(?:etc|usr|var|home|boot|bin|sbin|lib|root|opt)$/.test(clean)) return true
    if (clean === homedir()) return true
    return !!repoRoot && resolve(repoRoot, clean) === resolve(repoRoot)
  })
}

function forcePushMain(stage) {
  const p = program(stage)
  if (p.name !== 'git' || p.args[0] !== 'push') return false
  const rest = p.args.slice(1)
  const force = rest.some(a => /^--force(?:-with-lease|-if-includes)?(?:=|$)/.test(a) || /^-[A-Za-z]*f/.test(a))
  const refs = rest.filter(a => !a.startsWith('-'))
  const main = r => /^(?:\+)?(?:[^:]*:)?(?:refs\/heads\/)?(?:main|master)$/.test(r)
  return refs.some(r => main(r) && (force || r.startsWith('+')))
}

function sendEndpoint(stage) {
  const p = program(stage)
  if (!['curl', 'wget', 'http', 'https', 'gh'].includes(p.name)) return false
  return /gmail\.googleapis\.com\/gmail\/v1\/users\/[^\s/]+\/(?:messages|drafts)\/send|api\.resend\.com\/emails|api\.sendgrid\.com\/v3\/mail\/send|api\.mailgun\.net\/v3\/[^\s]+\/messages|api\.postmarkapp\.com\/email/.test(stage)
}

export const REASONS = {
  'fetch-to-exec': 'A downloaded script would run straight from the network.',
  'raw-disk-op': 'This writes to a raw disk device.',
  'catastrophic-delete': 'This deletes a system, home or repository root recursively and without asking.',
  'force-push-main': 'This force-pushes over main or master.',
  'send-endpoint': 'This sends email directly. Sending is Krish\'s press only.',
}

/** The rails a command crosses, in order, each once. Pure. */
export function assess(command, repoRoot = '') {
  const hits = new Set()
  for (const pipeline of segments(String(command ?? ''))) {
    if (fetchToExec(pipeline)) hits.add('fetch-to-exec')
    for (const stage of pipeline) {
      if (rawDisk(stage)) hits.add('raw-disk-op')
      if (catastrophicDelete(stage, repoRoot)) hits.add('catastrophic-delete')
      if (forcePushMain(stage)) hits.add('force-push-main')
      if (sendEndpoint(stage)) hits.add('send-endpoint')
    }
  }
  return [...hits]
}

/** The hook's answer for one PreToolUse payload. Pure apart from the clock. */
export function decide(input, env = process.env) {
  if (input?.tool_name !== 'Bash') return null
  const command = input?.tool_input?.command ?? ''
  const rails = assess(command, input?.cwd || env.CLAUDE_PROJECT_DIR || '')
  if (!rails.length) return null
  const enforce = env.HARNESS_GUARD_ENFORCE === '1'
  const reason = `harness-command-guard: ${rails.map(r => `${r} (${REASONS[r]})`).join('; ')}`
  return {
    rails,
    enforce,
    record: { at: new Date().toISOString(), rails, mode: enforce ? 'deny' : 'log', command_sha256: createHash('sha256').update(command).digest('hex'), session: input?.session_id ?? null },
    output: enforce ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } } : null,
    stderr: reason + (enforce ? '' : ' Logged only; the command runs.'),
  }
}

const main = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (main) {
  try {
    let raw = ''
    try { raw = readFileSync(0, 'utf8') } catch { /* no stdin */ }
    const d = decide(raw.trim() ? JSON.parse(raw) : {})
    if (d) {
      try {
        const log = process.env.HARNESS_GUARD_LOG || join(homedir(), '.claude', 'harness-command-guard.jsonl')
        mkdirSync(dirname(log), { recursive: true })
        appendFileSync(log, JSON.stringify(d.record) + '\n')
      } catch { /* the log is best effort */ }
      process.stderr.write(d.stderr + '\n')
      if (d.output) process.stdout.write(JSON.stringify(d.output))
    }
  } catch { /* a broken guard never traps a session */ }
  process.exit(0)
}
