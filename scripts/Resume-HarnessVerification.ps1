#Requires -Version 7
# Run in the foreground. Preserve the interrupted job's evidence in a local
# stash before fast-forwarding the scheduled checkout. Never reset a tree.
[CmdletBinding()]
param([Parameter(Mandatory)][ValidatePattern('^[0-9]{8}T[0-9]{6}Z$')][string]$RunId, [switch]$RetryFailedClaude)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
function Invoke-CheckedGit {
    $output = & git @args
    if ($LASTEXITCODE -ne 0) { throw "git $($args[0]) failed. Stopping." }
    return $output
}
if ($env:COMPUTERNAME -ne 'LORIMER') { throw 'Run this on LORIMER.' }
$task = Get-ScheduledTask -TaskName 'Mindmake AI Harness Sync'
if ($task.State -ne 'Ready') { throw 'Scheduled sync is not idle.' }
$source = Join-Path $HOME ".scratch/ai-harness/machine-sync/$RunId-lorimer"
if (Test-Path -LiteralPath "$source/run.json") { throw 'Run already has a final report.' }
$submitted = Join-Path $source 'canary-submission-claude-code-user.json'
function Test-SavedSubmission([string]$Instrument) {
    $refusal = 'Interrupted evidence is incomplete, conflicting or for another run. Preserve the source directory. No verification started.'
    try {
        $before = (Get-FileHash -LiteralPath $submitted -Algorithm SHA256).Hash
        $report = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($submitted))
        $checked = @(& node $Instrument --verify-interrupted $submitted --run-id $RunId 2>&1)
        $code = $LASTEXITCODE
        if ($code -notin @(0,1) -or $report.release -cnotmatch '^v[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]+$' -or
            $report.manifest_sha256 -cnotmatch '^[A-F0-9]{64}$' -or $report.run_id -cne $RunId -or
            (Get-FileHash -LiteralPath $submitted -Algorithm SHA256).Hash -cne $before -or
            ($checked -join "`n") -notmatch "(?m)^CANARY_VERIFIED $before $($report.manifest_sha256) (failed|partial|passed)\s*$" -or
            ($code -eq 1) -ne ($Matches[1] -eq 'failed')) { throw $refusal }
        $manifest = Join-Path $source "harness-$($report.release)/release-$($report.release).json"
        if ((Get-FileHash -LiteralPath $manifest -Algorithm SHA256).Hash -cne $report.manifest_sha256) { throw $refusal }
        return $report.release
    }
    catch { throw $refusal }
}
# Validate before moving local evidence, and again against the updated tree.
Push-Location -LiteralPath $task.Actions[0].WorkingDirectory
try {
    if ((Invoke-CheckedGit branch --show-current) -cne 'main') { throw 'Expected the main branch. Nothing moved.' }
    if ((Invoke-CheckedGit remote get-url origin) -notmatch '^(https://github\.com/|git@github\.com:)krishanraja/ai-harness(\.git)?$') { throw 'Unexpected harness remote.' }
    if (Invoke-CheckedGit status --porcelain -- scripts) { throw 'Local harness scripts changed. Nothing moved.' }
    $release = Test-SavedSubmission (Join-Path (Get-Location) 'scripts/canaries.mjs')
    Invoke-CheckedGit fetch origin main
    Invoke-CheckedGit merge-base --is-ancestor HEAD origin/main
    $scriptPath = 'scripts/Invoke-HarnessSync.ps1'
    if ((Invoke-CheckedGit rev-parse "origin/main:$scriptPath") -cne '85023c237eefad8db370cf391aa99bdec4b3e5e4') {
        throw 'The sync script changed since recovery was tested. No files moved.'
    }
    $current = @(Invoke-CheckedGit show origin/main:state/skill-registry.yaml)
    $pin = $current | Select-String '^latest_approved_release:' -Context 0,12
    if (-not $pin -or ($pin.Context.PostContext -join "`n") -notmatch ("(?m)^  release_id: " + [regex]::Escape($release) + "\s*$")) {
        throw 'Approved release changed. Nothing moved.'
    }
    if ((Get-ScheduledTask -TaskName 'Mindmake AI Harness Sync').State -ne 'Ready') { throw 'Scheduled task changed state. Nothing moved.' }
    $allowed = @("state/canaries/$release-claude-code-user.json", 'brain/usage.jsonl')
    foreach ($id in 'claude-code-user','codex-current','cursor-primary') { $allowed += "state/deployments/$release-$id.json" }
    $paths = @(foreach ($line in @(Invoke-CheckedGit status --porcelain=v1 --untracked-files=all)) {
        if ($line.Substring(0,3) -cnotin @('?? ',' M ') -or $line.Substring(3) -cnotin $allowed) {
            throw 'Unrelated or staged changes found. Nothing moved.'
        }
        $line.Substring(3)
    })
    if ($paths.Count) {
        Invoke-CheckedGit stash push --include-untracked -m "Interrupted verification $RunId" -- @paths
        Write-Host "Local evidence backup $(Invoke-CheckedGit rev-parse refs/stash)"
    }
    if (Invoke-CheckedGit status --porcelain=v1 --untracked-files=all) { throw 'Checkout still has changes.' }
    Invoke-CheckedGit merge --ff-only origin/main
    if ((Test-SavedSubmission (Join-Path (Get-Location) 'scripts/canaries.mjs')) -cne $release) {
        throw 'Release changed during recovery. Keep the local evidence backup.'
    }
    $forward = @('-NoProfile','-File',$scriptPath,'-ResumeVerificationFrom',$RunId)
    if ($RetryFailedClaude) { $forward += '-RetryFailedClaude' }
    & pwsh @forward
    $result = $LASTEXITCODE
    if ($result -ne 0) { throw "Verification exited with code $result. Keep the local evidence backup." }
    Write-Host 'Recovery returned successfully. Check the machine report for manual or partial results.'
}
finally { Pop-Location }
