#Requires -Version 7
<#
.SYNOPSIS
The private weekly session miner on this machine.

.DESCRIPTION
Krish ruled on 2026-10-14 that his Claude Code and Codex session logs may be
mined privately, so the harness learns how he works and not only what he writes
down. This wrapper first deposits the week's new transcripts, whole, into the
private vault krishanraja/claude-archive (scripts/deposit-transcripts.mjs, clock
vault-deposit-lorimer), then runs scripts/mine-sessions.mjs over both and reports
a heartbeat (clock session-miner-lorimer).

There is nothing to install. The nightly harness sync (scripts/Invoke-HarnessSync.ps1)
runs this once a week on LORIMER. Where the lessons go is chosen in
contract/learning-policy.yaml (miner.submit); until a route is chosen a run reads
nothing and reports itself degraded. The miner redacts every excerpt before any
model sees it, and its cursor lives in %LOCALAPPDATA%\krish-harness\session-miner,
never in the repository. A names.txt in that folder (one name per line, never
committed) adds names to redact.

.EXAMPLE
pwsh scripts/Invoke-SessionMiner.ps1 -SelfTest
pwsh scripts/Invoke-SessionMiner.ps1 -DryRun
pwsh scripts/Invoke-SessionMiner.ps1 -Unregister
#>
param(
    [string]$RepositoryRoot = (Split-Path -Parent $PSScriptRoot),
    [switch]$Unregister,
    [switch]$DryRun,
    [switch]$SelfTest,
    [switch]$NoHeartbeat,
    [ValidateSet('legacy', 'api')]
    [string]$Extractor = 'legacy',
    [string]$SourceAccountSha256
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# The separate task an earlier version asked Krish to install by hand.
$LegacyTaskName = 'Krish Harness Session Miner'
$Repository = 'krishanraja/ai-harness'
$Clock = 'session-miner-lorimer'
$DepositClock = 'vault-deposit-lorimer'
$Node = (Get-Command node -ErrorAction Stop).Source
$Miner = Join-Path $RepositoryRoot 'scripts\mine-sessions.mjs'
$StateDir = Join-Path $env:LOCALAPPDATA 'krish-harness\session-miner'
$WorkDir = Join-Path $env:LOCALAPPDATA 'krish-harness\session-miner-work'
$NamesFile = Join-Path $StateDir 'names.txt'

if (-not (Test-Path -LiteralPath $Miner -PathType Leaf)) { throw "Miner not found: $Miner" }

if ($Unregister) {
    if (Get-ScheduledTask -TaskName $LegacyTaskName -ErrorAction SilentlyContinue) {
        Unregister-ScheduledTask -TaskName $LegacyTaskName -Confirm:$false
        Write-Output "Removed the separate task '$LegacyTaskName'; the nightly harness sync runs the miner weekly."
    }
    else {
        Write-Output "There is no separate task to remove; the nightly harness sync runs the miner weekly."
    }
    return
}

if ($SelfTest) {
    & $Node $Miner --self-test
    exit $LASTEXITCODE
}

# Only an explicitly selected legacy route discovers a Claude executable. The miner
# uses a shell for a Windows npm shim. The API route never falls back to it.
if ($Extractor -eq 'legacy' -and -not $env:HARNESS_CLAUDE_CLI) {
    $native = Get-Command claude.exe -ErrorAction SilentlyContinue | Select-Object -First 1
    $legacy = Join-Path $env:APPDATA 'npm\node_modules\@anthropic-ai\claude-code\bin\claude.exe'
    if ($native) { $env:HARNESS_CLAUDE_CLI = $native.Source }
    elseif (Test-Path -LiteralPath $legacy -PathType Leaf) { $env:HARNESS_CLAUDE_CLI = $legacy }
}

New-Item -ItemType Directory -Force -Path $StateDir, $WorkDir | Out-Null
$common = @('--state', $StateDir, '--exclude-cwd', $WorkDir, '--extractor', $Extractor)
if ($SourceAccountSha256) { $common += @('--source-account-sha256', $SourceAccountSha256) }
if (Test-Path -LiteralPath $NamesFile -PathType Leaf) { $common += @('--names', $NamesFile) }
if ($DryRun) { $common += '--dry-run' }

# Deposit first, while the transcripts are still on disk (Claude Code clears
# them after 30 days): whole files into the private vault krishanraja/claude-archive
# (contract: the claude-archive lane, I-16, 2026-11-14). A failed deposit never
# blocks the miner, and the miner never blocks the deposit; each reports its own clock.
$depositStatus = 'ok'
try {
    $depositArgs = @((Join-Path $RepositoryRoot 'scripts\deposit-transcripts.mjs'))
    if ($DryRun) { $depositArgs += '--dry-run' }
    & $Node @depositArgs
    if ($LASTEXITCODE -ne 0) { $depositStatus = 'blocked' }
}
catch {
    Write-Warning "The vault deposit failed: $($_.Exception.Message)"
    $depositStatus = 'blocked'
}

# A delayed receipt for one source must never skip the other or mask a failure.
# Only fixed words enter the public heartbeat. Never forward raw process output.
$status = 'ok'
$reason = ''
foreach ($source in @('claude-code', 'codex')) {
    $output = & $Node $Miner --source $source @common 2>&1
    $code = $LASTEXITCODE
    if ($DryRun) { $output | ForEach-Object { Write-Output "$_" } }
    if ($code -eq 0) { continue }
    $message = $output -join " "
    if ($code -eq 3) {
        if ($status -eq 'ok') {
            $status = 'degraded'
            $reason = if ($message -match 'no submission route') { 'miner-route' }
                elseif ($message -match 'Miner backlog remains') { 'miner-backlog' }
                elseif ($message -match 'Legacy cursor gap') { 'miner-legacy' }
                else { 'miner-pending' }
        }
        continue
    }
    $failure = switch -Regex ($message) {
        '::error::(Source incomplete|Miner stopped \(source\))' { 'miner-source'; break }
        '::error::Miner stopped \(conflict\)' { 'miner-conflict'; break }
        '::error::Miner stopped \(legacy\)' { 'miner-legacy'; break }
        '::error::Miner stopped \((readback|ledger)\)' { 'miner-readback'; break }
        '::error::Miner stopped \(submission\)' { 'miner-submit'; break }
        '::error::Miner stopped \((batch|cursor|changed|interrupted|state)\)' { 'miner-state'; break }
        '::error::Some episode interpretations failed validation' { 'miner-validation'; break }
        '::error::(The selected extractor|API extraction privacy)' { 'miner-extractor'; break }
        '::error::(Durable acknowledgement|Submission or durable)' { 'miner-receipts'; break }
        default { 'miner-other' }
    }
    Write-Warning "$source stopped ($failure). Check the local miner before retrying."
    if ($status -ne 'blocked') { $reason = $failure }
    $status = 'blocked'
}

if (-not $DryRun -and -not $NoHeartbeat) {
    $detail = @()
    if ($reason) { $detail = @('-f', "client_payload[reason]=$reason") }
    & gh api --method POST -H 'Accept: application/vnd.github+json' "repos/$Repository/dispatches" `
        -f 'event_type=harness-machine-heartbeat' `
        -f "client_payload[clock]=$Clock" `
        -f "client_payload[status]=$status" @detail | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Warning 'The heartbeat dispatch failed; the audit will report the clock as silent.' }
    & gh api --method POST -H 'Accept: application/vnd.github+json' "repos/$Repository/dispatches" `
        -f 'event_type=harness-machine-heartbeat' `
        -f "client_payload[clock]=$DepositClock" `
        -f "client_payload[status]=$depositStatus" | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Warning 'The vault deposit heartbeat failed; the audit will report its clock as silent.' }
}

if ($status -eq 'blocked') { exit 1 }
if ($status -eq 'degraded') { exit 3 }
exit 0
