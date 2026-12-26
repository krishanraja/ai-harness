[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$ManifestPath,

    [Parameter(Mandatory = $true)]
    [string]$TargetSkillsDirectory,

    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[a-z0-9][a-z0-9-]*$')]
    [string]$SurfaceId,

    [string]$ArtifactsDirectory,
    [string]$BackupRoot,
    [string]$ExpectedDeploymentRecordPath,
    [string]$ReconciliationRecordPath,
    [string[]]$Skills = @(),
    [switch]$Apply
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$script:ArtifactHashAlgorithm = 'sha256-path-nul-file-sha256-ordinal-v1'
$script:inputHashes = @{}

function Read-InstallEvidence {
    param([string]$Path, [string]$Label)

    # A replaced manifest or withdrawn ruling invalidates the plan. Do not
    # echo JSON parser diagnostics which can include private file contents.
    if ((Get-Item -LiteralPath $Path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "$Label is a link. Preserve the original and supply a regular file."
    }
    $script:inputHashes[$Path] = (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash
    try {
        $json = [IO.File]::ReadAllText($Path)
        $settings = [Newtonsoft.Json.Linq.JsonLoadSettings]::new()
        $settings.DuplicatePropertyNameHandling = 'Error'
        $null = [Newtonsoft.Json.Linq.JObject]::Parse($json, $settings)
        $options = @{}
        if ((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')) { $options.DateKind = 'String' }
        return ConvertFrom-Json -InputObject $json @options
    }
    catch { throw "$Label is unreadable. Preserve it and supply a complete JSON record." }
}

# PowerShell coerces the right operand to the left operand's type. In
# particular, true compares equal to any nonempty string. Check JSON types
# before comparing any identity, verdict, receipt or approval.
function Assert-EvidenceFields {
    param($Value, [string]$Label, [string[]]$Required, [string[]]$Optional = @(), [int]$Schema = 0)

    if ($Value -isnot [pscustomobject]) { throw "$Label must be a JSON object." }
    if ($Schema -and (($Value.schema_version -isnot [int] -and $Value.schema_version -isnot [long]) -or
        $Value.schema_version -ne $Schema -or $Value.skills -isnot [array] -or -not $Value.skills.Count)) {
        throw "$Label has an invalid schema or skill list."
    }
    foreach ($key in ($Required + $Optional)) {
        if ($key -in $Optional -and -not $Value.PSObject.Properties[$key]) { continue }
        if ($Value.$key -isnot [string] -or [string]::IsNullOrWhiteSpace($Value.$key)) {
            throw "$Label requires nonempty text in $key."
        }
    }
}

function Test-EvidenceTime {
    param($Value)
    # Older ConvertFrom-Json versions turn a Z timestamp into a UTC DateTime.
    if ($Value -is [DateTime]) { return $Value.Kind -eq [DateTimeKind]::Utc -and $Value -le [DateTime]::UtcNow }
    $stamp = [DateTimeOffset]::MinValue
    return $Value -is [string] -and
        $Value -cmatch '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]{1,7})?(?:Z|\+00:00)\z' -and
        [DateTimeOffset]::TryParse($Value, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$stamp) -and
        $stamp -le [DateTimeOffset]::UtcNow
}

function Assert-InstallEvidenceUnchanged {
    foreach ($path in $script:inputHashes.Keys) {
        if ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $script:inputHashes[$path]) {
            throw 'Installation evidence changed. Recheck the manifest, baseline and reconciliation, then plan again.'
        }
    }
}

function Assert-InstallDirectories {
    param([string[]]$Paths)
    # A regular leaf below a linked ancestor would still redirect writes.
    $checked = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    foreach ($path in $Paths) {
        $parents = [Collections.Generic.Stack[string]]::new()
        for ($dir = [IO.DirectoryInfo]::new($path); $dir -and $checked.Add($dir.FullName); $dir = $dir.Parent) {
            $parents.Push($dir.FullName)
        }
        foreach ($part in $parents) {
            if (-not (Test-Path -LiteralPath $part)) { continue }
            $location = Get-Item -LiteralPath $part -Force
            if (-not $location.PSIsContainer -or ($location.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                throw 'A skills or backup location is a file or link. Preserve it and verify the intended directories before retrying.'
            }
        }
    }
}

function Get-OrdinalSortedStrings {
    param([string[]]$Values)

    $copy = [string[]]@($Values)
    [Array]::Sort($copy, [StringComparer]::Ordinal)
    return $copy
}

function Get-OrdinalSortedFiles {
    param([string]$DirectoryPath)

    $paths = [string[]]@(Get-ChildItem -LiteralPath $DirectoryPath -Recurse -Force | ForEach-Object {
        if ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'A skill contains a link. Reconcile it separately before installing.' }
        if (-not $_.PSIsContainer) { $_.FullName }
    })
    [Array]::Sort($paths, [StringComparer]::Ordinal)
    return @($paths | ForEach-Object { Get-Item -LiteralPath $_ -Force })
}

function Get-DirectoryArtifactSha256 {
    param([IO.DirectoryInfo]$Directory)

    if ($Directory.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Refusing to use a linked skill directory: $($Directory.Name)."
    }
    $records = New-Object System.Collections.Generic.List[string]
    $files = @(Get-OrdinalSortedFiles -DirectoryPath $Directory.FullName)
    foreach ($file in $files) {
        $relative = $file.FullName.Substring($Directory.FullName.Length).TrimStart('\', '/') -replace '\\', '/'
        $fileHash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
        $records.Add("$relative`0$fileHash")
    }

    $payload = [Text.Encoding]::UTF8.GetBytes(((Get-OrdinalSortedStrings -Values $records.ToArray()) -join "`n"))
    $hasher = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($hasher.ComputeHash($payload))).Replace('-', '') }
    finally { $hasher.Dispose() }
}

function Expand-VerifiedSkillArchive {
    param(
        [IO.FileInfo]$ArchiveFile,
        [string]$SkillName,
        [string]$DestinationRoot
    )

    $archive = [IO.Compression.ZipFile]::OpenRead($ArchiveFile.FullName)
    try {
        $seen = New-Object 'System.Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
        foreach ($entry in $archive.Entries) {
            if (-not $entry.Name) { continue }
            $path = $entry.FullName.Replace('\', '/').TrimStart('/')
            $parts = @($path.Split('/'))
            if ($entry.FullName.StartsWith('/') -or
                $entry.FullName.StartsWith('\') -or
                $path -match '^[A-Za-z]:' -or
                $parts -contains '.' -or $parts -contains '..' -or
                $parts -contains '' -or
                -not $path.StartsWith("$SkillName/", [StringComparison]::Ordinal)) {
                throw "Unsafe or unexpected archive path '$($entry.FullName)' in $($ArchiveFile.Name)."
            }
            if (-not $seen.Add($path)) { throw "Duplicate archive path '$path' in $($ArchiveFile.Name)." }

            $relative = $path.Substring($SkillName.Length + 1).Replace('/', [IO.Path]::DirectorySeparatorChar)
            $destination = Join-Path (Join-Path $DestinationRoot $SkillName) $relative
            $destinationFull = [IO.Path]::GetFullPath($destination)
            $skillRootFull = [IO.Path]::GetFullPath((Join-Path $DestinationRoot $SkillName)) + [IO.Path]::DirectorySeparatorChar
            if (-not $destinationFull.StartsWith($skillRootFull, [StringComparison]::OrdinalIgnoreCase)) {
                throw "Archive path escaped the staging directory: $path"
            }

            $parent = Split-Path -Parent $destinationFull
            New-Item -ItemType Directory -Force -Path $parent | Out-Null
            $input = $entry.Open()
            $output = [IO.File]::Open($destinationFull, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write, [IO.FileShare]::None)
            try { $input.CopyTo($output) }
            finally { $input.Dispose(); $output.Dispose() }
        }
    }
    finally { $archive.Dispose() }

    $skillDirectory = Get-Item -LiteralPath (Join-Path $DestinationRoot $SkillName)
    if (-not (Test-Path -LiteralPath (Join-Path $skillDirectory.FullName 'SKILL.md') -PathType Leaf)) {
        throw "$($ArchiveFile.Name) does not contain $SkillName/SKILL.md."
    }
    return $skillDirectory
}

$manifestFull = [IO.Path]::GetFullPath($ManifestPath)
if (-not (Test-Path -LiteralPath $manifestFull -PathType Leaf)) { throw "Manifest not found: $manifestFull" }
$release = Read-InstallEvidence $manifestFull 'Release manifest'
Assert-EvidenceFields $release 'Release manifest' @('validation', 'working_tree', 'release_id', 'source_commit', 'artifact_hash_algorithm') -Schema 4
if ($release.validation -cne 'passed' -or $release.working_tree -cne 'clean') {
    throw 'Only a validated release built from a clean working tree may be installed.'
}
if ($release.release_id -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]*\z' -or
    $release.source_commit -notmatch '^[A-Fa-f0-9]{40}(?:[A-Fa-f0-9]{24})?\z' -or
    ($release.PSObject.Properties['built_at_utc'] -and -not (Test-EvidenceTime $release.built_at_utc))) {
    throw 'Missing or invalid release identity or skill list. Use a complete release manifest.'
}
if ($release.artifact_hash_algorithm -ne $ArtifactHashAlgorithm) {
    throw "Unsupported or missing release artifact hash algorithm: $($release.artifact_hash_algorithm)"
}
$manifestByName = @{}
foreach ($skill in @($release.skills)) {
    Assert-EvidenceFields $skill 'Manifest skill' @(
        'name', 'artifact', 'release_id', 'source_commit', 'artifact_hash_algorithm',
        'source_manifest_sha256', 'artifact_sha256', 'source_skill_sha256'
    ) -Optional @('perplexity_artifact', 'perplexity_artifact_sha256')
    foreach ($size in @('bytes', 'perplexity_bytes')) {
        if ($skill.PSObject.Properties[$size] -and
            (($skill.$size -isnot [int] -and $skill.$size -isnot [long]) -or $skill.$size -lt 1)) {
            throw "Manifest skill requires a positive integer in $size."
        }
    }
    if ([string]$skill.name -cnotmatch '^[a-z0-9][a-z0-9-]*\z' -or $manifestByName.ContainsKey([string]$skill.name) -or
        [string]$skill.artifact -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]*\.skill\z' -or
        $skill.release_id -cne $release.release_id -or $skill.source_commit -cne $release.source_commit) {
        throw 'Unsafe, duplicate or mismatched skill identity. Use the original release manifest and artifacts together.'
    }
    $manifestByName[[string]$skill.name] = $skill
    if ($skill.artifact_hash_algorithm -ne $ArtifactHashAlgorithm) {
        throw "Skill $($skill.name) does not name the required artifact hash algorithm."
    }
}

if (-not $ArtifactsDirectory) { $ArtifactsDirectory = Split-Path -Parent $manifestFull }
$artifactsFull = [IO.Path]::GetFullPath($ArtifactsDirectory)
$targetFull = [IO.Path]::GetFullPath($TargetSkillsDirectory).TrimEnd('\', '/')
if ([IO.Path]::GetFileName($targetFull) -ne 'skills') { throw 'TargetSkillsDirectory must resolve to a directory named skills.' }
if (-not $BackupRoot) { $BackupRoot = Join-Path (Split-Path -Parent $targetFull) 'skills.harness-backups' }
$backupFull = [IO.Path]::GetFullPath($BackupRoot).TrimEnd('\', '/')
$pathComparison = if ([IO.Path]::DirectorySeparatorChar -eq '\') { [StringComparison]::OrdinalIgnoreCase } else { [StringComparison]::Ordinal }
if (($backupFull + [IO.Path]::DirectorySeparatorChar).StartsWith($targetFull + [IO.Path]::DirectorySeparatorChar, $pathComparison)) {
    throw 'BackupRoot must be outside the skills directory.'
}
$surfaceBackup = Join-Path $backupFull $SurfaceId
$installRoots = @($targetFull, $backupFull, $surfaceBackup)
Assert-InstallDirectories $installRoots

$baselineHashes = @{}
$sameRelease = $false
if ($ExpectedDeploymentRecordPath) {
    $expectedRecordFull = [IO.Path]::GetFullPath($ExpectedDeploymentRecordPath)
    if (-not (Test-Path -LiteralPath $expectedRecordFull -PathType Leaf)) {
        throw "Expected deployment record not found: $expectedRecordFull"
    }
    $expectedRecord = Read-InstallEvidence $expectedRecordFull 'Expected deployment record'
    Assert-EvidenceFields $expectedRecord 'Deployment record' @(
        'result', 'artifact_hash_algorithm', 'source_commit', 'release_id', 'surface_id', 'target'
    ) -Optional @('backup_directory', 'manifest_sha256') -Schema 1
    if ($expectedRecord.result -cne 'installed-and-hash-verified' -or
        $expectedRecord.artifact_hash_algorithm -ne $ArtifactHashAlgorithm -or
        $expectedRecord.source_commit -notmatch '^[A-Fa-f0-9]{40}(?:[A-Fa-f0-9]{24})?\z' -or
        $expectedRecord.release_id -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]*\z' -or
        ($expectedRecord.manifest_sha256 -and $expectedRecord.manifest_sha256 -notmatch '^[A-Fa-f0-9]{64}\z') -or
        ($expectedRecord.PSObject.Properties['deployed_at_utc'] -and -not (Test-EvidenceTime $expectedRecord.deployed_at_utc))) {
        throw 'Expected deployment record is incomplete or unverified. Supply the last hash-verified deployment for this surface.'
    }
    if ($expectedRecord.surface_id -cne $SurfaceId) {
        throw "Expected deployment record surface '$($expectedRecord.surface_id)' does not match '$SurfaceId'."
    }
    if (-not $targetFull.Equals([IO.Path]::GetFullPath([string]$expectedRecord.target).TrimEnd('\', '/'), $pathComparison)) {
        throw 'Expected deployment record target does not match TargetSkillsDirectory.'
    }
    $sameRelease = $expectedRecord.release_id -ceq $release.release_id
    if ($sameRelease -and ($expectedRecord.source_commit -cne $release.source_commit -or
        ($expectedRecord.manifest_sha256 -and $expectedRecord.manifest_sha256 -ne $inputHashes[$manifestFull]))) {
        throw 'Deployment and manifest disagree about the same release. Retain both and verify the source before retrying.'
    }
    foreach ($entry in @($expectedRecord.skills)) {
        Assert-EvidenceFields $entry 'Deployment skill' @('name', 'installed_sha256', 'package_sha256') -Optional @('action')
        if ($entry.name -cnotmatch '^[a-z0-9][a-z0-9-]*\z' -or $entry.installed_sha256 -notmatch '^[A-Fa-f0-9]{64}\z' -or
            $entry.package_sha256 -notmatch '^[A-Fa-f0-9]{64}\z' -or
            ($entry.action -and $entry.action -cnotin @('missing', 'exact', 'replace-known-baseline', 'replace-reconciled'))) {
            throw 'Expected deployment record contains an invalid skill hash entry.'
        }
        $priorSkill = $manifestByName[[string]$entry.name]
        if ($sameRelease -and ($priorSkill.source_skill_sha256 -ne $entry.installed_sha256 -or
            $priorSkill.artifact_sha256 -ne $entry.package_sha256)) {
            throw 'Deployment and manifest disagree about skill hashes for the same release. Retain both and verify the source before retrying.'
        }
        if ($baselineHashes.ContainsKey([string]$entry.name)) {
            throw "Expected deployment record contains duplicate skill '$($entry.name)'."
        }
        $baselineHashes[[string]$entry.name] = ([string]$entry.installed_sha256).ToUpperInvariant()
    }
}

$reconciledDrift = @{}
if ($ReconciliationRecordPath) {
    $reconciliationFull = [IO.Path]::GetFullPath($ReconciliationRecordPath)
    if (-not (Test-Path -LiteralPath $reconciliationFull -PathType Leaf)) {
        throw "Reconciliation record not found: $reconciliationFull"
    }
    $reconciliation = Read-InstallEvidence $reconciliationFull 'Reconciliation record'
    Assert-EvidenceFields $reconciliation 'Reconciliation record' @(
        'surface_id', 'target', 'candidate_release_id', 'candidate_source_commit', 'approved_by', 'rationale'
    ) -Optional @('artifact_hash_algorithm') -Schema 1
    if ($reconciliation.artifact_hash_algorithm -and $reconciliation.artifact_hash_algorithm -cne $ArtifactHashAlgorithm) {
        throw 'Reconciliation record uses a different artifact hash algorithm.'
    }
    if ($reconciliation.surface_id -cne $SurfaceId) {
        throw 'Reconciliation record schema or surface does not match this installation.'
    }
    if (-not $targetFull.Equals([IO.Path]::GetFullPath([string]$reconciliation.target).TrimEnd('\', '/'), $pathComparison)) {
        throw 'Reconciliation record target does not match TargetSkillsDirectory.'
    }
    if ($reconciliation.candidate_release_id -cne $release.release_id -or
        $reconciliation.candidate_source_commit -cne $release.source_commit) {
        throw 'Reconciliation record is not bound to this candidate release and source commit.'
    }
    if (-not (Test-EvidenceTime $reconciliation.approved_at_utc)) {
        throw 'Reconciliation requires a valid UTC approval timestamp no later than now.'
    }
    foreach ($entry in @($reconciliation.skills)) {
        Assert-EvidenceFields $entry 'Reconciliation skill' @('name', 'current_sha256', 'candidate_sha256', 'decision')
        if ($entry.name -cnotmatch '^[a-z0-9][a-z0-9-]*\z' -or
            $entry.current_sha256 -notmatch '^[A-Fa-f0-9]{64}\z' -or
            $entry.candidate_sha256 -notmatch '^[A-Fa-f0-9]{64}\z' -or
            $entry.decision -cnotin @('promote-to-canonical', 'merge-into-canonical', 'retire-local-drift', 'replace-approved')) {
            throw 'Reconciliation record contains an invalid skill decision.'
        }
        if ($reconciledDrift.ContainsKey([string]$entry.name)) {
            throw "Reconciliation record contains duplicate skill '$($entry.name)'."
        }
        $reconciledDrift[[string]$entry.name] = $entry
    }
}

$manifestSkills = @($release.skills)
if ($Skills.Count -gt 0) {
    $unknown = @($Skills | Where-Object { $_ -notin $manifestSkills.name })
    if ($unknown.Count -gt 0) { throw "Skills absent from release manifest: $($unknown -join ', ')" }
    $manifestSkills = @($manifestSkills | Where-Object name -in $Skills)
}
if ($manifestSkills.Count -eq 0) { throw 'No skills selected.' }

$sessionId = ([DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ') + '-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
$stagingRoot = Join-Path ([IO.Path]::GetTempPath()) "ai-harness-stage-$sessionId"
New-Item -ItemType Directory -Path $stagingRoot | Out-Null
$plan = New-Object System.Collections.Generic.List[object]
$deployed = New-Object System.Collections.Generic.List[object]
$committed = $false

try {
    foreach ($skill in ($manifestSkills | Sort-Object name)) {
        $archivePath = Join-Path $artifactsFull $skill.artifact
        if (-not (Test-Path -LiteralPath $archivePath -PathType Leaf)) { throw "Artifact not found: $archivePath" }
        $archiveFile = Get-Item -LiteralPath $archivePath
        if ($archiveFile.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'A release archive is a link. Use a verified package directory.' }
        $packageHash = (Get-FileHash -LiteralPath $archiveFile.FullName -Algorithm SHA256).Hash
        if ($packageHash -ne $skill.artifact_sha256) { throw "Package hash mismatch for $($skill.name)." }

        $stagedDirectory = Expand-VerifiedSkillArchive -ArchiveFile $archiveFile -SkillName $skill.name -DestinationRoot $stagingRoot
        $stagedHash = Get-DirectoryArtifactSha256 -Directory $stagedDirectory
        if ($stagedHash -ne $skill.source_skill_sha256) { throw "Extracted source hash mismatch for $($skill.name)." }
        if ((Get-FileHash -LiteralPath (Join-Path $stagedDirectory.FullName 'SKILL.md') -Algorithm SHA256).Hash -ne $skill.source_manifest_sha256) {
            throw "Extracted SKILL.md hash mismatch for $($skill.name)."
        }

        $target = Join-Path $targetFull $skill.name
        $relation = 'missing'
        $installedHash = $null
        if (Test-Path -LiteralPath $target) {
            $targetItem = Get-Item -LiteralPath $target -Force
            if (-not $targetItem.PSIsContainer) { throw "Target exists but is not a directory: $target" }
            $installedHash = Get-DirectoryArtifactSha256 -Directory $targetItem
            if ($installedHash -eq $skill.source_skill_sha256) {
                $relation = 'exact'
            }
            elseif ($baselineHashes.ContainsKey([string]$skill.name) -and
                $installedHash -eq $baselineHashes[[string]$skill.name]) {
                $relation = 'replace-known-baseline'
            }
            elseif ($reconciledDrift.ContainsKey([string]$skill.name)) {
                $decision = $reconciledDrift[[string]$skill.name]
                if ($installedHash -eq ([string]$decision.current_sha256).ToUpperInvariant() -and
                    [string]$skill.source_skill_sha256 -eq ([string]$decision.candidate_sha256).ToUpperInvariant()) {
                    $relation = 'replace-reconciled'
                }
                else {
                    $relation = 'unreconciled-drift'
                }
            }
            else {
                $relation = 'unreconciled-drift'
            }
        }

        $plan.Add([pscustomobject][ordered]@{
            name = $skill.name
            relation = $relation
            target = $target
            installed_sha256 = $installedHash
            release_sha256 = $skill.source_skill_sha256
            package_sha256 = $skill.artifact_sha256
            staged_path = $stagedDirectory.FullName
        })
    }

    foreach ($item in $plan) {
        Write-Output ("PLAN {0}: {1}" -f $item.name, $item.relation)
    }

    if (-not $Apply) {
        Write-Output "PLAN_ONLY surface=$SurfaceId release=$($release.release_id) exact=$(@($plan | Where-Object relation -eq 'exact').Count) replace_known=$(@($plan | Where-Object relation -eq 'replace-known-baseline').Count) replace_reconciled=$(@($plan | Where-Object relation -eq 'replace-reconciled').Count) unreconciled=$(@($plan | Where-Object relation -eq 'unreconciled-drift').Count) add=$(@($plan | Where-Object relation -eq 'missing').Count)"
        return
    }

    $unreconciled = @($plan | Where-Object relation -eq 'unreconciled-drift')
    if ($unreconciled.Count -gt 0) {
        throw "Refusing to overwrite unreconciled drift on surface '$SurfaceId': $($unreconciled.name -join ', '). Promote, merge, or retire each source explicitly and supply a release-bound reconciliation record."
    }

    Assert-InstallEvidenceUnchanged
    # The root may now be a link, which would redirect every write.
    Assert-InstallDirectories $installRoots
    [void][IO.Directory]::CreateDirectory($targetFull)
    $releaseBackup = Join-Path $surfaceBackup ("$($release.release_id)-$sessionId")
    $installRoots += $releaseBackup
    $changes = @($plan | Where-Object relation -ne 'exact')
    if ($changes.Count) { New-Item -ItemType Directory -Path $releaseBackup | Out-Null }

    foreach ($item in $changes) {
        Assert-InstallDirectories $installRoots
        # Move-Item can nest the staged skill inside a directory that appeared
        # since planning. Directory.Move will not overwrite or merge it.
        if ($item.relation -eq 'missing' -and (Test-Path -LiteralPath $item.target)) {
            throw "$($item.name) appeared after planning. Keep it in place and run the plan again."
        }
        $step = [pscustomobject]@{ name = $item.name; target = $item.target; backup = $null; placed = $false }
        $deployed.Add($step)
        if ($item.relation -like 'replace-*') {
            $backup = Join-Path $releaseBackup $item.name
            [IO.Directory]::Move($item.target, $backup)
            $step.backup = $backup
            # The displaced tree must still be the exact one authorised.
            if ((Get-DirectoryArtifactSha256 -Directory (Get-Item -LiteralPath $backup -Force)) -ne $item.installed_sha256) {
                throw "$($item.name) changed after planning. Review the local edit and run the plan again."
            }
        }
        [IO.Directory]::Move($item.staged_path, $item.target)
        $step.placed = $true
        $verified = Get-DirectoryArtifactSha256 -Directory (Get-Item -LiteralPath $item.target -Force)
        if ($verified -ne $item.release_sha256) { throw "Post-install hash mismatch for $($item.name)." }
        Write-Output "INSTALLED $($item.name) $verified"
    }

    # A plan is only a snapshot. Re-read even exact entries before writing
    # evidence, in case another process edited an earlier skill.
    Assert-InstallDirectories $installRoots
    foreach ($item in $plan) {
        if ((Get-DirectoryArtifactSha256 -Directory (Get-Item -LiteralPath $item.target -Force)) -ne $item.release_sha256) {
            throw "$($item.name) changed during installation. Review the local edit and run the plan again."
        }
    }
    Assert-InstallEvidenceUnchanged
    if (-not $changes.Count -and $sameRelease -and $baselineHashes.Count -eq $plan.Count -and
        @($plan | Where-Object { -not $baselineHashes.ContainsKey($_.name) }).Count -eq 0) {
        Write-Output "DEPLOYED surface=$SurfaceId release=$($release.release_id) changed=0 exact=$($plan.Count)"
        Write-Output "RECORD $expectedRecordFull"
        return
    }
    if (-not $changes.Count) { New-Item -ItemType Directory -Path $releaseBackup | Out-Null }

    $record = [ordered]@{
        schema_version = 1
        surface_id = $SurfaceId
        target = $targetFull
        release_id = $release.release_id
        source_commit = $release.source_commit
        manifest_sha256 = $inputHashes[$manifestFull]
        artifact_hash_algorithm = $ArtifactHashAlgorithm
        deployed_at_utc = [DateTime]::UtcNow.ToString('o')
        backup_directory = $releaseBackup
        result = 'installed-and-hash-verified'
        skills = @($plan | ForEach-Object {
            [ordered]@{
                name = $_.name
                action = $_.relation
                installed_sha256 = $_.release_sha256
                package_sha256 = $_.package_sha256
            }
        })
    }
    $recordPath = Join-Path $releaseBackup 'deployment-record.json'
    $record | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath "$recordPath.tmp" -Encoding utf8
    [IO.File]::Move("$recordPath.tmp", $recordPath)
    $committed = $true
    Write-Output "DEPLOYED surface=$SurfaceId release=$($release.release_id) changed=$($deployed.Count) exact=$(@($plan | Where-Object relation -eq 'exact').Count)"
    Write-Output "RECORD $recordPath"
}
catch {
    if ($Apply -and -not $committed -and $deployed.Count -gt 0) {
        $reason = $_.Exception.Message
        $quarantine = Join-Path $releaseBackup '_interrupted'
        $blocked = @()
        $rollbackItems = @($deployed.ToArray())
        [array]::Reverse($rollbackItems)
        foreach ($item in $rollbackItems) {
            try {
                # Keep every displaced byte. A late local edit may already be
                # inside the candidate, or the target may belong to someone else.
                Assert-InstallDirectories ($installRoots + $quarantine)
                if ($item.placed -and (Test-Path -LiteralPath $item.target)) {
                    [void][IO.Directory]::CreateDirectory($quarantine)
                    [IO.Directory]::Move($item.target, (Join-Path $quarantine $item.name))
                }
                if ($item.backup) { [IO.Directory]::Move($item.backup, $item.target) }
            }
            catch { $blocked += $item.name }
        }
        if ($blocked.Count) {
            throw "$reason Rollback incomplete for $($blocked -join ', '). Compare the target and $releaseBackup before retrying."
        }
        throw "$reason Rolled back. Inspect $releaseBackup for interrupted files before retrying."
    }
    throw
}
finally {
    $stagingFull = [IO.Path]::GetFullPath($stagingRoot)
    $tempFull = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
    if ($stagingFull.StartsWith($tempFull, [StringComparison]::OrdinalIgnoreCase) -and
        [IO.Path]::GetFileName($stagingFull).StartsWith('ai-harness-stage-', [StringComparison]::Ordinal)) {
        if (Test-Path -LiteralPath $stagingFull) { Remove-Item -LiteralPath $stagingFull -Recurse -Force }
    }
}
