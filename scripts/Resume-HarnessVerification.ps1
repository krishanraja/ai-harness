#Requires -Version 7
# Run in the foreground. Preserve the interrupted job's evidence in a local
# stash before fast-forwarding the scheduled checkout. Never reset a tree.
[CmdletBinding()]
param([Parameter(Mandatory)][ValidatePattern('^[0-9]{8}T[0-9]{6}Z$')][string]$RunId)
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
$inputReport = Get-Content -Raw -LiteralPath "$source/canary-submission-claude-code-user.json" | ConvertFrom-Json
$release = $inputReport.release
if ($release -cnotmatch '^v[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]+$' -or $inputReport.surface -cne 'claude-code-user') {
    throw 'Unexpected saved submission.'
}
Push-Location -LiteralPath $task.Actions[0].WorkingDirectory
try {
    if ((Invoke-CheckedGit branch --show-current) -cne 'main') { throw 'Expected the main branch. Nothing moved.' }
    if ((Invoke-CheckedGit remote get-url origin) -notmatch '^(https://github\.com/|git@github\.com:)krishanraja/ai-harness(\.git)?$') { throw 'Unexpected harness remote.' }
    Invoke-CheckedGit fetch origin main
    Invoke-CheckedGit merge-base --is-ancestor HEAD origin/main
    $scriptPath = 'scripts/Invoke-HarnessSync.ps1'
    if ((Invoke-CheckedGit rev-parse "origin/main:$scriptPath") -cne 'c6f5d6cd162afa41b345fae0a2dfdbbe775d4334') {
        throw 'The sync script changed since recovery was tested. No files moved.'
    }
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
    & pwsh -NoProfile -File $scriptPath -ResumeVerificationFrom $RunId
    $result = $LASTEXITCODE
    if ($result -ne 0) { throw "Verification exited with code $result. Keep the local evidence backup." }
    Write-Host 'Recovery returned successfully. Check the machine report for manual or partial results.'
}
finally { Pop-Location }
