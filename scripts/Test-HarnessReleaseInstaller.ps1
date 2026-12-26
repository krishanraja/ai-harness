param(
    [Parameter(Mandatory = $true)]
    [string]$ManifestPath,

    [string]$InstallerPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
if (-not $InstallerPath) { $InstallerPath = Join-Path $PSScriptRoot 'Install-HarnessRelease.ps1' }
$testId = [Guid]::NewGuid().ToString('N')
$testRoot = Join-Path ([IO.Path]::GetTempPath()) "ai-harness-installer-test-$testId"
$target = Join-Path $testRoot 'skills'
$fixture = @{
    ManifestPath = $ManifestPath
    TargetSkillsDirectory = $target
    SurfaceId = 'fixture'
    Skills = @('harness-maintainer', 'take-the-brief')
}

function Assert-RefusedInstall {
    param([hashtable]$Inputs, [string]$Expected)
    try { & $InstallerPath @Inputs | Out-Null }
    catch {
        if ($_.Exception.Message -notmatch $Expected) { throw }
        return
    }
    throw "Expected the installer to stop for $Expected."
}

function Assert-InvalidField {
    param([hashtable]$Inputs, [string]$Parameter, [string]$Field, $Value, [string]$Expected = 'requires nonempty text')
    # Copy each input independently. The original approval must stay intact.
    $argsCopy = $Inputs.Clone()
    $document = Get-Content -LiteralPath $Inputs[$Parameter] -Raw | ConvertFrom-Json
    $document.$Field = $Value
    $argsCopy[$Parameter] = Join-Path $testRoot 'invalid-input.json'
    $argsCopy.Apply = $true
    if ($Parameter -eq 'ManifestPath') { $argsCopy.ArtifactsDirectory = Split-Path -Parent $ManifestPath }
    $document | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $argsCopy[$Parameter] -Encoding utf8
    Assert-RefusedInstall $argsCopy $Expected
}

try {
    $release = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
    $ctrlIntake = @($release.skills | Where-Object name -eq 'ctrl-intake')
    if ($ctrlIntake.Count -ne 1) { throw 'Release manifest must contain exactly one ctrl-intake record.' }
    $perplexityPath = Join-Path (Split-Path -Parent $ManifestPath) $ctrlIntake[0].perplexity_artifact
    if (-not (Test-Path -LiteralPath $perplexityPath -PathType Leaf)) { throw 'Perplexity transport is missing.' }
    if ((Get-FileHash -LiteralPath $perplexityPath -Algorithm SHA256).Hash -ne $ctrlIntake[0].perplexity_artifact_sha256) {
        throw 'Perplexity transport hash does not match the release manifest.'
    }
    $perplexityArchive = [IO.Compression.ZipFile]::OpenRead($perplexityPath)
    try {
        $perplexityEntries = @($perplexityArchive.Entries | Where-Object Name | ForEach-Object FullName)
        if ('SKILL.md' -notin $perplexityEntries) { throw 'Perplexity transport does not place SKILL.md at the archive root.' }
        foreach ($leaf in @('voice', 'transcripts')) {
            if ("leaves/$leaf.md" -cnotin $perplexityEntries) { throw "Perplexity transport dropped the ctrl-intake $leaf leaf." }
        }
        if (@($perplexityEntries | Where-Object { $_ -like 'ctrl-intake/*' }).Count -ne 0) {
            throw 'Perplexity transport incorrectly wraps files in a skill directory.'
        }
    }
    finally { $perplexityArchive.Dispose() }

    $plan = @(& $InstallerPath @fixture)
    if (Test-Path -LiteralPath $target) { throw 'Plan-only mode created the target directory.' }
    if (-not ($plan -match 'PLAN_ONLY .*add=2')) { throw 'Plan-only mode did not report two missing skills.' }

    [void][IO.Directory]::CreateDirectory($testRoot)
    foreach ($field in @('validation', 'working_tree')) { Assert-InvalidField $fixture ManifestPath $field $true }
    Assert-InvalidField $fixture ManifestPath schema_version '4' 'invalid schema'
    $sibling = Join-Path $testRoot 'sibling'
    $alias = Join-Path $testRoot 'linked-parent'
    [void][IO.Directory]::CreateDirectory($sibling)
    $linkType = if ([IO.Path]::DirectorySeparatorChar -eq '\') { 'Junction' } else { 'SymbolicLink' }
    New-Item -Path $alias -ItemType $linkType -Target $sibling | Out-Null
    foreach ($key in @('TargetSkillsDirectory', 'BackupRoot')) {
        $linked = $fixture.Clone()
        $linked[$key] = Join-Path $alias 'child/skills'
        $linked.Apply = $true
        Assert-RefusedInstall $linked 'location is a file or link'
    }
    if ((Test-Path -LiteralPath $target) -or @(Get-ChildItem -LiteralPath $sibling -Force).Count) {
        throw 'Refusing a linked ancestor must leave the target and sibling untouched.'
    }

    $refused = $false
    try {
        & $InstallerPath @fixture -Apply | ForEach-Object {
            if ($_ -eq 'PLAN harness-maintainer: missing') { [IO.File]::WriteAllText($target, 'late file') }
        }
    }
    catch {
        if ($_.Exception.Message -notlike '*location is a file or link*') { throw }
        $refused = $true
    }
    if (-not $refused -or [IO.File]::ReadAllText($target) -cne 'late file') { throw 'The skills root overwrote a late file.' }
    [IO.File]::Move($target, (Join-Path $testRoot 'preserved-root-file'))

    $install = @(& $InstallerPath @fixture -Apply)
    if (-not ($install -match 'DEPLOYED .*changed=2')) { throw 'Initial fixture deployment did not change two skills.' }
    $recordLine = @($install | Where-Object { $_ -like 'RECORD *' })
    if ($recordLine.Count -ne 1) { throw 'Initial fixture deployment did not return one deployment record.' }
    $deploymentRecord = $recordLine[0].Substring('RECORD '.Length)
    $backupRoot = Join-Path $testRoot 'skills.harness-backups\fixture'
    $exact = @(& $InstallerPath @fixture)
    if (-not ($exact -match 'PLAN_ONLY .*exact=2')) { throw 'Post-install plan did not report exact parity.' }

    # Partial and conflicting receipts cannot authorise replacement. Leave
    # the successful original intact and test only damaged fixture copies.
    $initialHash = (Get-FileHash -LiteralPath $deploymentRecord).Hash
    $initial = Get-Content -LiteralPath $deploymentRecord -Raw | ConvertFrom-Json
    if ($initial.manifest_sha256 -ne (Get-FileHash -LiteralPath $ManifestPath).Hash) { throw 'Receipt is not bound to the installed manifest.' }
    $invalidPath = Join-Path $testRoot 'partial.json'
    $withRecord = $fixture + @{ ExpectedDeploymentRecordPath = $deploymentRecord }
    foreach ($field in @('surface_id', 'result', 'manifest_sha256')) {
        Assert-InvalidField $withRecord ExpectedDeploymentRecordPath $field $true
    }
    foreach ($field in @('result', 'manifest_sha256', 'package_sha256')) {
        $invalidRecord = Get-Content -LiteralPath $deploymentRecord -Raw | ConvertFrom-Json
        if ($field -eq 'result') { $invalidRecord.result = 'partial' }
        elseif ($field -eq 'package_sha256') { $invalidRecord.skills[0].package_sha256 = '0' * 64 }
        else { $invalidRecord.manifest_sha256 = '0' * 64 }
        $invalidRecord | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $invalidPath -Encoding utf8
        Assert-RefusedInstall ($fixture + @{ ExpectedDeploymentRecordPath = $invalidPath; Apply = $true }) 'incomplete or unverified|Deployment and manifest disagree'
    }

    $driftFile = Join-Path $target 'harness-maintainer\DRIFT-TEST.txt'
    Set-Content -LiteralPath $driftFile -Value 'fixture drift' -Encoding utf8
    $driftPlan = @(& $InstallerPath @fixture -ExpectedDeploymentRecordPath $deploymentRecord)
    if (-not ($driftPlan -match 'PLAN_ONLY .*unreconciled=1')) { throw 'Unknown local drift was not classified as unreconciled.' }

    $refused = $false
    try {
        & $InstallerPath @fixture -ExpectedDeploymentRecordPath $deploymentRecord -Apply | Out-Null
    }
    catch {
        if ($_.Exception.Message -notlike '*Refusing to overwrite unreconciled drift*') { throw }
        $refused = $true
    }
    if (-not $refused) { throw 'Installer overwrote unknown local drift without reconciliation.' }
    if (-not (Test-Path -LiteralPath $driftFile)) { throw 'Refused installation changed the drifted live directory.' }

    $candidate = @($release.skills | Where-Object name -eq 'harness-maintainer')
    if ($candidate.Count -ne 1) { throw 'Release manifest must contain one harness-maintainer record.' }
    $hashRecords = New-Object System.Collections.Generic.List[string]
    $driftDirectory = Get-Item -LiteralPath (Join-Path $target 'harness-maintainer')
    $driftPaths = [string[]]@(Get-ChildItem -LiteralPath $driftDirectory.FullName -Recurse -File -Force | ForEach-Object FullName)
    [Array]::Sort($driftPaths, [StringComparer]::Ordinal)
    foreach ($filePath in $driftPaths) {
        $relative = $filePath.Substring($driftDirectory.FullName.Length).TrimStart('\', '/') -replace '\\', '/'
        $hashRecords.Add("$relative`0$((Get-FileHash -LiteralPath $filePath -Algorithm SHA256).Hash)")
    }
    $payload = [Text.Encoding]::UTF8.GetBytes(($hashRecords -join "`n"))
    $hasher = [Security.Cryptography.SHA256]::Create()
    try { $currentDriftHash = ([BitConverter]::ToString($hasher.ComputeHash($payload))).Replace('-', '') }
    finally { $hasher.Dispose() }

    $reconciliationPath = Join-Path $testRoot 'reconciliation.json'
    [ordered]@{
        schema_version = 1
        surface_id = 'fixture'
        target = [IO.Path]::GetFullPath($target).TrimEnd('\', '/')
        candidate_release_id = $release.release_id
        candidate_source_commit = $release.source_commit
        artifact_hash_algorithm = $release.artifact_hash_algorithm
        approved_at_utc = [DateTime]::UtcNow.ToString('o')
        approved_by = 'installer-self-test'
        rationale = 'Prove that an exact, release-bound reconciliation permits only the named fixture replacement.'
        skills = @([ordered]@{
            name = 'harness-maintainer'
            current_sha256 = $currentDriftHash
            candidate_sha256 = $candidate[0].source_skill_sha256
            decision = 'replace-approved'
        })
    } | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $reconciliationPath -Encoding utf8

    $replacementArgs = $fixture + @{
        ExpectedDeploymentRecordPath = $deploymentRecord
        ReconciliationRecordPath = $reconciliationPath
        Apply = $true
    }
    $approvalHash = (Get-FileHash -LiteralPath $reconciliationPath).Hash
    foreach ($field in @('surface_id', 'candidate_source_commit', 'candidate_release_id')) {
        Assert-InvalidField $replacementArgs ReconciliationRecordPath $field $true
    }
    foreach ($field in @('approved_by', 'rationale')) { Assert-InvalidField $replacementArgs ReconciliationRecordPath $field $false }
    foreach ($date in @('2099-01-01T00:00:00Z', '2026-02-30T00:00:00Z', '2026-01-01T00:00:00', $true)) {
        Assert-InvalidField $replacementArgs ReconciliationRecordPath approved_at_utc $date 'valid UTC approval'
    }
    if ($approvalHash -ne (Get-FileHash -LiteralPath $reconciliationPath).Hash -or -not (Test-Path -LiteralPath $driftFile)) {
        throw 'Rejecting malformed evidence changed the approval or local edit.'
    }
    # Force an interruption after the first replacement, with one new edit
    # in that candidate and another in a directory missing during planning.
    $prior = Join-Path $testRoot 'previous-skill'
    $second = Join-Path $target 'take-the-brief'
    $firstEdit = Join-Path $target 'harness-maintainer\first-edit.txt'
    $secondEdit = Join-Path $second 'second-edit.txt'
    [IO.Directory]::Move($second, $prior)
    $refused = $false
    try {
        & $InstallerPath @replacementArgs | ForEach-Object {
            if ($_ -like 'INSTALLED harness-maintainer *') {
                [IO.File]::WriteAllText($firstEdit, 'candidate edit')
                [void][IO.Directory]::CreateDirectory($second)
                [IO.File]::WriteAllText($secondEdit, 'new directory edit')
            }
        }
    }
    catch {
        if ($_.Exception.Message -notlike '*appeared after planning*Rolled back*') { throw }
        $refused = $true
    }
    if (-not $refused) { throw 'Installer ignored a new target after planning.' }
    if ((Get-Content -LiteralPath $driftFile -Raw).Trim() -cne 'fixture drift') { throw 'Rollback did not restore the original edit.' }
    if ([IO.File]::ReadAllText($secondEdit) -cne 'new directory edit') { throw 'Rollback removed the new target.' }
    $retained = @(Get-ChildItem -LiteralPath $backupRoot -Recurse -File -Filter first-edit.txt -Force)
    if ($retained.Count -ne 1 -or [IO.File]::ReadAllText($retained[0].FullName) -cne 'candidate edit') {
        throw 'Interrupted candidate edit was lost or duplicated.'
    }
    [IO.Directory]::Move($second, (Join-Path $testRoot 'preserved-late-directory'))
    [IO.Directory]::Move($prior, $second)

    # Also change a previously exact entry while its neighbour is installed.
    # Both the receipt and the transaction must fail the final readback.
    $refused = $false
    try {
        & $InstallerPath @replacementArgs | ForEach-Object {
            if ($_ -like 'INSTALLED harness-maintainer *') { [IO.File]::WriteAllText($secondEdit, 'changed after planning') }
        }
    }
    catch {
        if ($_.Exception.Message -notlike '*changed during installation*Rolled back*') { throw }
        $refused = $true
    }
    if (-not $refused -or [IO.File]::ReadAllText($secondEdit) -cne 'changed after planning') {
        throw 'Installer certified a changed exact entry or lost the edit.'
    }
    if (@(Get-ChildItem -LiteralPath $backupRoot -Recurse -File -Filter deployment-record.json).Count -ne 1) {
        throw 'Interrupted install wrote success evidence.'
    }
    [IO.File]::Move($secondEdit, (Join-Path $testRoot 'preserved-edit.txt'))

    $replacement = @(& $InstallerPath @replacementArgs)
    if (-not ($replacement -match 'DEPLOYED .*changed=1')) { throw 'Reconciled drift replacement did not change exactly one skill.' }
    if (Test-Path -LiteralPath $driftFile) { throw 'Explicitly reconciled drift was not replaced by the release.' }

    $preserved = @(Get-ChildItem -LiteralPath $backupRoot -Recurse -File -Filter 'DRIFT-TEST.txt')
    if ($preserved.Count -ne 1) { throw 'The replaced drift fixture was not preserved exactly once in backup.' }

    $final = @(& $InstallerPath @fixture)
    if (-not ($final -match 'PLAN_ONLY .*exact=2')) { throw 'Replacement did not restore exact release parity.' }

    $lastRecord = @($replacement -like 'RECORD *')[0].Substring('RECORD '.Length)
    $recordHash = (Get-FileHash -LiteralPath $lastRecord).Hash
    $replay = @(& $InstallerPath @fixture -ExpectedDeploymentRecordPath $lastRecord -Apply)
    if (-not ($replay -match 'DEPLOYED .*changed=0 exact=2') -or "RECORD $lastRecord" -cnotin $replay -or
        $initialHash -ne (Get-FileHash -LiteralPath $deploymentRecord).Hash -or
        $recordHash -ne (Get-FileHash -LiteralPath $lastRecord).Hash -or
        @(Get-ChildItem -LiteralPath $backupRoot -Recurse -File -Filter deployment-record.json).Count -ne 2) {
        throw 'Exact replay duplicated, changed or lost deployment evidence.'
    }
    Write-Output 'INSTALLER SELF-TEST PASSED: portable root package, paired leaves, plan-only, linked parent refusal, add, exact parity, typed evidence, UTC approvals, partial-record and drift refusal, release-bound reconciliation, interrupted rollback, late edits, backup preservation, exact replay.'
}
finally {
    $testFull = [IO.Path]::GetFullPath($testRoot)
    $tempFull = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
    if ($testFull.StartsWith($tempFull, [StringComparison]::OrdinalIgnoreCase) -and
        [IO.Path]::GetFileName($testFull).StartsWith('ai-harness-installer-test-', [StringComparison]::Ordinal)) {
        if (Test-Path -LiteralPath $testFull) { Remove-Item -LiteralPath $testFull -Recurse -Force }
    }
}
