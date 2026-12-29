param(
    [string]$Root = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'
$failures = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]

function Add-Failure([string]$Message) {
    $script:failures.Add($Message)
}

function Get-FrontmatterValue {
    param(
        [string[]]$Lines,
        [int]$ClosingIndex,
        [string]$Key
    )

    $pattern = '^' + [regex]::Escape($Key) + ':\s*(.*)$'
    for ($i = 1; $i -lt $ClosingIndex; $i++) {
        if ($Lines[$i] -match $pattern) {
            return $Matches[1].Trim().Trim('"', "'")
        }
    }
    return ''
}

$contract = Join-Path $Root 'contract\krish-operating-contract.md'
$router = Join-Path $Root 'contract\skill-routing-contract.md'
$qualityStandard = Join-Path $Root 'contract\active-skill-quality-standard.md'
$experienceQualityContract = Join-Path $Root 'contract\experience-quality-contract.md'
$experienceQualitySchema = Join-Path $Root 'contract\experience-quality-profile.schema.json'
$releaseCoherenceValidator = Join-Path $Root 'scripts\validate-release-coherence.mjs'
$fleetFreshnessReporter = Join-Path $Root 'scripts\report-fleet-freshness.mjs'
$projectDeliveryValidator = Join-Path $Root 'scripts\validate-project-delivery-state.mjs'
$releaseBuilder = Join-Path $Root 'scripts\Build-HarnessRelease.ps1'
$syncScript = Join-Path $Root 'scripts\Invoke-HarnessSync.ps1'
if (-not (Test-Path -LiteralPath $contract -PathType Leaf)) { Add-Failure 'Missing canonical operating contract.' }
else {
    $contractRaw = [IO.File]::ReadAllText($contract)
    if ($contractRaw -notmatch '(?m)^## Observation capture$') { Add-Failure 'Operating contract is missing the Observation capture boundary.' }
    if ($contractRaw -notmatch 'record_harness_observation') { Add-Failure 'Observation capture does not name the hosted MCP tool.' }
    if ($contractRaw -notmatch '`ctrl-capture`\s+alone clusters and interprets evidence') { Add-Failure 'Observation capture does not preserve the ctrl-capture ownership boundary.' }
    if ($contractRaw -notmatch 'never simulate persistence or create\s+a local shadow ledger') { Add-Failure 'Observation capture does not fail honestly without a local collector.' }
}
if (-not (Test-Path -LiteralPath $syncScript -PathType Leaf)) {
    Add-Failure 'Missing machine sync orchestrator.'
}
else {
    $syncScriptRaw = [IO.File]::ReadAllText($syncScript)
    if ($syncScriptRaw -notmatch 'unmeasured_surfaces\s*=\s*@\(\$unmeasured\s*\|\s*ForEach-Object\s*\{\s*\$_\.surface\s*\}\)') {
        Add-Failure 'Machine sync does not record unmeasured surfaces by the surface field.'
    }
    if ($syncScriptRaw -notmatch '\$CanaryOnly\s+-or\s+\$NoPullRequest' -or $syncScriptRaw -notmatch '\$recordArguments\s*\+=\s*@\(''--out-dir''') {
        Add-Failure 'Canary-only and no-PR sync runs do not route canary reports and citation candidates to scratch.'
    }
    if ($syncScriptRaw -notmatch "'brain/usage\.jsonl'") {
        Add-Failure 'PR-enabled sync does not stage citation candidates with machine evidence.'
    }
    if ($syncScriptRaw -notmatch 'asked_by\s*=\s*\$Asker' -or $syncScriptRaw -notmatch 'Get-ReleaseApprovalAsker') {
        Add-Failure 'Machine sync does not attach registry-backed asker provenance to canary reports.'
    }
    if ($syncScriptRaw -notmatch 'mindmake-video-studio' -or $syncScriptRaw -notmatch 'videoEngineActivated') {
        Add-Failure 'Codex canaries do not distinguish Video Engine guard retrieval from authority-boundary activation.'
    }
    if ($syncScriptRaw -notmatch 'Test-CanaryOutcomePass' -or $syncScriptRaw -notmatch 'passing_attempt_count') {
        Add-Failure 'Machine canaries do not repeat an apparent semantic mismatch and retain the attempt evidence.'
    }
    if ($syncScriptRaw -notmatch 'target_guard_read') {
        Add-Failure 'Codex canaries do not distinguish an exclusion-guard read followed by the expected owner.'
    }
    if ($syncScriptRaw -notmatch "'claude'\s*\{\s*@\('synced',\s*'\.trash'\)\s*\}") {
        Add-Failure 'Machine sync does not classify Claude skills/synced and skills/.trash as client-owned namespaces.'
    }
    if ($syncScriptRaw -notmatch 'Get-RegisteredCandidateNames\s+-SurfaceId\s+\$Surface\.Id') {
        Add-Failure 'Machine sync does not accept directories registered as provisional candidates for their surface.'
    }
    if ($syncScriptRaw -notmatch '\$message\s*=\s*Get-EvidenceCommitMessage' -or $syncScriptRaw -notmatch "'-m',\s*\`$message\.body") {
        Add-Failure 'Machine sync evidence commits do not carry the self-tested closeout line.'
    }
    if ($syncScriptRaw -notmatch 'state\\reconciliations' -or $syncScriptRaw -notmatch "'-ReconciliationRecordPath'") {
        Add-Failure 'Machine sync does not automatically consume release-bound surface reconciliation records.'
    }
}
if (-not (Test-Path -LiteralPath $router -PathType Leaf)) { Add-Failure 'Missing deterministic skill routing contract.' }
if (-not (Test-Path -LiteralPath $qualityStandard -PathType Leaf)) { Add-Failure 'Missing active skill quality standard.' }
if (-not (Test-Path -LiteralPath $experienceQualityContract -PathType Leaf)) { Add-Failure 'Missing cross-project experience quality contract.' }
else {
    $experienceQualityRaw = [IO.File]::ReadAllText($experienceQualityContract)
    foreach ($requiredPhrase in @('Human-review readiness gate', 'Continuity guardians', 'Blind specialist panel', 'iPhone Safari with VoiceOver', 'Android Chrome with TalkBack', 'Scores and consensus cannot override it')) {
        if ($experienceQualityRaw -notmatch [regex]::Escape($requiredPhrase)) { Add-Failure "Experience quality contract is missing: $requiredPhrase" }
    }
}
if (-not (Test-Path -LiteralPath $experienceQualitySchema -PathType Leaf)) { Add-Failure 'Missing experience quality profile schema.' }
else {
    try { $null = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($experienceQualitySchema)) }
    catch { Add-Failure "Experience quality profile schema is not valid JSON: $($_.Exception.Message)" }
}
if (-not (Test-Path -LiteralPath $releaseCoherenceValidator -PathType Leaf)) { Add-Failure 'Missing release coherence validator.' }
if (-not (Test-Path -LiteralPath $fleetFreshnessReporter -PathType Leaf)) { Add-Failure 'Missing fleet freshness reporter.' }
if (-not (Test-Path -LiteralPath $projectDeliveryValidator -PathType Leaf)) { Add-Failure 'Missing project delivery-state validator.' }
if (-not (Test-Path -LiteralPath $releaseBuilder -PathType Leaf)) {
    Add-Failure 'Missing deterministic release builder.'
}
else {
    $releaseBuilderRaw = [IO.File]::ReadAllText($releaseBuilder)
    if ($releaseBuilderRaw -notmatch 'status\s+--porcelain\s+--untracked-files=all') { Add-Failure 'Release builder does not enforce or record clean-tree state.' }
    if ($releaseBuilderRaw -notmatch 'Get-DirectoryArtifactSha256') { Add-Failure 'Release builder does not hash the complete source skill artifact.' }
    if ($releaseBuilderRaw -notmatch 'source_manifest_sha256') { Add-Failure 'Release builder does not distinguish manifest hash from full source-skill hash.' }
    if ($releaseBuilderRaw -notmatch 'FilesAtArchiveRoot') { Add-Failure 'Release builder does not produce a root-level portable cloud package.' }
    if ($releaseBuilderRaw -notmatch 'perplexity_artifact_sha256') { Add-Failure 'Release builder does not record the Perplexity transport hash.' }
    if ($releaseBuilderRaw -notmatch 'ReleaseId\s+-notmatch') { Add-Failure 'Release builder does not constrain release identifiers.' }
    if ($releaseBuilderRaw -notmatch 'sha256-path-nul-file-sha256-ordinal-v1') { Add-Failure 'Release builder does not version the runtime-independent artifact hash.' }
    if ($releaseBuilderRaw -notmatch 'StringComparer]::Ordinal') { Add-Failure 'Release builder does not use explicit ordinal collation.' }
}

$adapterPaths = @(
    (Join-Path $Root 'adapters\claude\CLAUDE.md'),
    (Join-Path $Root 'adapters\cursor\krish-core.mdc'),
    (Join-Path $Root 'adapters\codex\AGENTS.md')
)

foreach ($adapter in $adapterPaths) {
    if (-not (Test-Path -LiteralPath $adapter -PathType Leaf)) {
        Add-Failure "Missing adapter: $adapter"
        continue
    }
    $adapterRaw = [IO.File]::ReadAllText($adapter)
    if ($adapterRaw -notmatch 'krish-operating-contract\.md') { Add-Failure "Adapter does not load the operating contract: $adapter" }
    if ($adapterRaw -notmatch 'skill-routing-contract\.md') { Add-Failure "Adapter does not load the routing contract: $adapter" }
    if ($adapterRaw -notmatch 'krish-principles') { Add-Failure "Adapter does not make krish-principles always-on: $adapter" }
    if ($adapterRaw -notmatch 'strategy-brief') { Add-Failure "Adapter does not require pre-execution strategy: $adapter" }
    if ($adapterRaw -notmatch 'verification-loop') { Add-Failure "Adapter does not require post-execution verification: $adapter" }
    if ($adapterRaw -notmatch 'record_harness_observation') { Add-Failure "Adapter does not route hosted observation capture: $adapter" }
}

# claude.ai and Perplexity have no filesystem, so they cannot import the
# contracts. The claude.ai account holds a fixed pointer in its instructions
# field (Ruling, Krish, 2026-10-29: skills stay current with zero
# intervention): it names the always-on core and tells every conversation to
# load the full routing live through Control Center's get_skill. The routing
# itself, adapters/cloud/account-routing.md, names every production skill,
# because a skill that is neither described nor named cannot be routed to.
$cloudAdapter = Join-Path (Join-Path (Join-Path $Root 'adapters') 'cloud') 'account-instructions.md'
$cloudRouting = Join-Path (Join-Path (Join-Path $Root 'adapters') 'cloud') 'account-routing.md'
if (-not (Test-Path -LiteralPath $cloudAdapter -PathType Leaf)) {
    Add-Failure 'Missing cloud account adapter: adapters/cloud/account-instructions.md'
}
else {
    $cloudRaw = [IO.File]::ReadAllText($cloudAdapter)
    foreach ($required in @('krish-principles', 'strategy-brief', 'verification-loop', 'take-the-brief')) {
        if ($cloudRaw -notmatch [regex]::Escape($required)) { Add-Failure "Cloud account adapter does not route $required." }
    }
    if ($cloudRaw -match '(?i)[A-Z]:\\|@C:|\.md`|contract/') { Add-Failure 'Cloud account adapter references a file path, which a cloud account cannot load.' }
    if ($cloudRaw.Length -gt 3000) { Add-Failure "Cloud account adapter is $($cloudRaw.Length) characters; keep it at or under 3000 so it fits an account instructions field." }
    if ($cloudRaw -notmatch 'get_skill' -or $cloudRaw -notmatch '"routing"') { Add-Failure 'Cloud account adapter does not load the routing live through get_skill.' }
}
if (-not (Test-Path -LiteralPath $cloudRouting -PathType Leaf)) {
    Add-Failure 'Missing served cloud routing: adapters/cloud/account-routing.md'
}
else {
    $routingRaw = [IO.File]::ReadAllText($cloudRouting)
    if ($routingRaw -match '(?i)[A-Z]:\\|@C:|\.md`|contract/') { Add-Failure 'Cloud routing references a file path, which a cloud account cannot load.' }
    $registryRaw = [IO.File]::ReadAllText((Join-Path (Join-Path $Root 'state') 'skill-registry.yaml'))
    $activeBlock = [regex]::Match($registryRaw, '(?m)^production_active:\r?\n((?:  - .+\r?\n)+)')
    if (-not $activeBlock.Success) { Add-Failure 'Cannot read production_active from state/skill-registry.yaml.' }
    else {
        foreach ($activeLine in ($activeBlock.Groups[1].Value -split '\r?\n' | Where-Object { $_.Trim() })) {
            $activeName = $activeLine.Trim().Substring(2).Trim()
            if ($routingRaw -notmatch ('(?<![a-z-])' + [regex]::Escape($activeName) + '(?![a-z-])')) {
                Add-Failure "Cloud routing does not name production skill $activeName."
            }
        }
    }
}

# Perplexity imposes a stricter 1,500-character account-instructions limit.
# Its dedicated transport must retain the complete active skill-name routing
# floor and the core execution gates without referring to local files.
$perplexityCloudAdapter = Join-Path (Join-Path (Join-Path $Root 'adapters') 'cloud') 'perplexity-account-instructions.md'
if (-not (Test-Path -LiteralPath $perplexityCloudAdapter -PathType Leaf)) {
    Add-Failure 'Missing Perplexity cloud account adapter: adapters/cloud/perplexity-account-instructions.md'
}
else {
    $perplexityCloudRaw = [IO.File]::ReadAllText($perplexityCloudAdapter)
    foreach ($required in @('krish-principles', 'strategy-brief', 'verification-loop', 'take-the-brief')) {
        if ($perplexityCloudRaw -notmatch [regex]::Escape($required)) { Add-Failure "Perplexity cloud account adapter does not route $required." }
    }
    if ($perplexityCloudRaw -match '(?i)[A-Z]:\\|@C:|\.md`|contract/') { Add-Failure 'Perplexity cloud account adapter references a file path, which the account cannot load.' }
    if ($perplexityCloudRaw.Length -gt 1500) { Add-Failure "Perplexity cloud account adapter is $($perplexityCloudRaw.Length) characters; keep it at or under 1500." }
    $registryRaw = [IO.File]::ReadAllText((Join-Path (Join-Path $Root 'state') 'skill-registry.yaml'))
    $activeBlock = [regex]::Match($registryRaw, '(?m)^production_active:\r?\n((?:  - .+\r?\n)+)')
    if (-not $activeBlock.Success) { Add-Failure 'Cannot read production_active from state/skill-registry.yaml.' }
    else {
        foreach ($activeLine in ($activeBlock.Groups[1].Value -split '\r?\n' | Where-Object { $_.Trim() })) {
            $activeName = $activeLine.Trim().Substring(2).Trim()
            if ($perplexityCloudRaw -notmatch ('(?<![a-z-])' + [regex]::Escape($activeName) + '(?![a-z-])')) {
                Add-Failure "Perplexity cloud account adapter does not name production skill $activeName."
            }
        }
    }
}

$skillsRoot = Join-Path $Root 'skills'
$rootItem = Get-Item -LiteralPath $Root
$manifests = @(Get-ChildItem -LiteralPath $skillsRoot -Recurse -File -Force -Filter 'SKILL.md')
if ($manifests.Count -eq 0) { Add-Failure 'No skill manifests found.' }
# Candidates get the same package checks as admitted skills but live outside
# skills/, because Build-HarnessRelease.ps1 packages everything under skills/.
$candidatesRoot = Join-Path $Root 'candidates'
$candidateManifests = @(if (Test-Path -LiteralPath $candidatesRoot -PathType Container) {
    Get-ChildItem -LiteralPath $candidatesRoot -Directory | ForEach-Object {
        $candidateManifest = Join-Path $_.FullName 'SKILL.md'
        if (Test-Path -LiteralPath $candidateManifest -PathType Leaf) { Get-Item -LiteralPath $candidateManifest }
    }
})

$secretPatterns = [ordered]@{
    GitHubToken = '(?i)\bgh(?:p|o|u|s|r)_[A-Za-z0-9]{20,}\b'
    VercelToken = '(?i)\bvcp_[A-Za-z0-9_-]{20,}\b'
    SupabaseToken = '(?i)\bsbp_[A-Za-z0-9_-]{20,}\b'
    GenericSecretKey = '(?i)\bsk_(?:user_)?[A-Za-z0-9_-]{20,}\b'
    Jwt = '(?i)\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b'
}

$hashes = @{}
foreach ($manifest in @($manifests + $candidateManifests)) {
    $relative = $manifest.FullName.Substring($rootItem.FullName.Length).TrimStart('\', '/')
    $raw = [IO.File]::ReadAllText($manifest.FullName)
    $lines = $raw -split "`r?`n"

    if ($lines.Count -gt 500) { Add-Failure "$relative exceeds 500 lines ($($lines.Count))." }
    if ($lines.Count -lt 3 -or $lines[0].Trim() -ne '---') {
        Add-Failure "$relative is missing YAML frontmatter."
        continue
    }

    $closing = -1
    for ($i = 1; $i -lt $lines.Count; $i++) {
        if ($lines[$i].Trim() -eq '---') { $closing = $i; break }
    }
    if ($closing -lt 2) {
        Add-Failure "$relative has malformed YAML frontmatter."
        continue
    }

    $name = Get-FrontmatterValue -Lines $lines -ClosingIndex $closing -Key 'name'
    $description = Get-FrontmatterValue -Lines $lines -ClosingIndex $closing -Key 'description'
    $frontmatterKeys = @($lines[1..($closing - 1)] |
        ForEach-Object { if ($_ -match '^\s*([A-Za-z0-9_-]+)\s*:') { $Matches[1] } } |
        Where-Object { $_ } |
        Sort-Object -Unique)
    $unexpectedFrontmatterKeys = @($frontmatterKeys | Where-Object { $_ -notin @('name', 'description') })
    if ($unexpectedFrontmatterKeys.Count -gt 0) {
        Add-Failure "$relative has unsupported frontmatter fields: $($unexpectedFrontmatterKeys -join ', ')."
    }
    if ($name -notmatch '^[a-z0-9-]{1,64}$') { Add-Failure "$relative has an invalid or missing name." }
    if ($description.Length -eq 0 -or $description.Length -gt 1024) { Add-Failure "$relative description length is invalid ($($description.Length))." }
    if ($manifest.Directory.Name -cne $name) { Add-Failure "$relative folder name does not match skill name '$name'." }
    if ($description -notmatch '(?i)\b(use|trigger|invoke|when|asks?|request|for)\b') { $warnings.Add("$relative description may lack trigger language.") }

    $referenceMatches = [regex]::Matches($raw, '(?i)`((?:references?|leaves)/[^`#\s]+\.(?:md|json|jsonl))(?:#[^`]*)?`')
    foreach ($match in $referenceMatches) {
        $target = Join-Path $manifest.Directory.FullName ($match.Groups[1].Value -replace '/', '\')
        if (-not (Test-Path -LiteralPath $target -PathType Leaf)) {
            Add-Failure "$relative references missing file $($match.Groups[1].Value)."
        }
    }

    $openAiMetadata = Join-Path $manifest.Directory.FullName 'agents\openai.yaml'
    if ($name -in @('proposal-engine', 'strategy-decks')) {
        if (-not (Test-Path -LiteralPath $openAiMetadata -PathType Leaf) -or
            [IO.File]::ReadAllText($openAiMetadata) -notmatch '(?m)^\s*allow_implicit_invocation:\s*true\s*$') {
            Add-Failure "$relative must allow discovery by deliverable in Codex."
        }
        if ($description -match '(?i)explicit (invocation|handoff) only|only when (explicitly )?(invoked|named)') {
            Add-Failure "$relative must also match requests without a skill name."
        }
    }
    if (Test-Path -LiteralPath $openAiMetadata -PathType Leaf) {
        $openAiRaw = [IO.File]::ReadAllText($openAiMetadata)
        if ($openAiRaw -notmatch '(?m)^\s*display_name:\s*"[^"]+"\s*$') { Add-Failure "$relative has invalid agents/openai.yaml display_name metadata." }
        if ($openAiRaw -notmatch '(?m)^\s*short_description:\s*"[^"]{25,64}"\s*$') { Add-Failure "$relative has invalid agents/openai.yaml short_description metadata." }
        if ($name -eq 'video-engine') {
            # The one documented exception, added 2026-09-08 with the trigger
            # narrowing. Every other skill's default prompt should invoke it by
            # name, but this skill's contract explicitly forbids $video-engine as
            # a trigger: krishanraja/mindmake-video-studio main, which this skill
            # names as its only authority, accepts nothing but the exact first
            # message. A default prompt saying $video-engine would tell the
            # client to send something the contract rejects. So assert the
            # opposite: it must be the exact launch phrase and must not carry the
            # dollar form.
            if ($openAiRaw -notmatch '(?m)^\s*default_prompt:\s*"Video engine"\s*$') {
                Add-Failure ($relative + ' agents/openai.yaml default_prompt must be exactly "Video engine", the only string its trigger contract accepts.')
            }
            if ($openAiRaw -match '\$video-engine') {
                Add-Failure ($relative + ' agents/openai.yaml still names $video-engine, which the trigger contract rejects.')
            }
            # This assertion demanded `false` for one day and was wrong for all
            # of it. Implicit invocation is not the collision; it is the on
            # switch. Turning it off does not narrow which message starts the
            # engine, it stops any message starting it, and on Codex it also
            # drops the skill from the discoverable catalog. SURFACE proved it
            # on 2026-09-09: the exact phrase in a fresh task started nothing
            # twice. Narrowness belongs to the description, which names the
            # exact match and every excluded form; this flag cannot tell them
            # apart. So assert the launcher can launch.
            if ($openAiRaw -notmatch '(?m)^\s*allow_implicit_invocation:\s*true\s*$') {
                Add-Failure ($relative + ' agents/openai.yaml must set allow_implicit_invocation: true. Its description declares a positive trigger, and false removes the skill from the catalog, so the exact phrase cannot fire it either.')
            }
        }
        elseif ($openAiRaw -notmatch ('(?m)^\s*default_prompt:\s*"[^"\r\n]*\$' + [regex]::Escape($name) + '\b[^"\r\n]*"\s*$')) {
            Add-Failure ($relative + ' agents/openai.yaml default_prompt does not explicitly invoke $' + $name + '.')
        }
    }

    $hash = (Get-FileHash -LiteralPath $manifest.FullName -Algorithm SHA256).Hash
    if (-not $hashes.ContainsKey($hash)) { $hashes[$hash] = New-Object System.Collections.Generic.List[string] }
    $hashes[$hash].Add($relative)
}

foreach ($entry in $hashes.GetEnumerator()) {
    if ($entry.Value.Count -gt 1) {
        Add-Failure "Exact duplicate skill manifests: $($entry.Value -join ', ')."
    }
}

$skillMarkdownFiles = @(Get-ChildItem -LiteralPath $skillsRoot -Recurse -File -Force -Filter '*.md')
foreach ($markdownFile in $skillMarkdownFiles) {
    $relative = $markdownFile.FullName.Substring($rootItem.FullName.Length).TrimStart('\', '/')
    $raw = [IO.File]::ReadAllText($markdownFile.FullName)
    if ($raw -match '(?i)`(?:\.\./|\.\.\\|[^`/\\]+[/\\]\.\.[/\\])[^`]*`' -or $raw -match '(?i)\]\((?:\.\./|\.\.\\)') {
        Add-Failure "$relative references a path outside its standalone skill package."
    }
    if ($raw -match '(?i)`(?:references?|leaves|scripts|assets)\\[^`]+`' -or $raw -match '(?i)\]\((?:references?|leaves|scripts|assets)\\') {
        Add-Failure "$relative uses a Windows-style bundled-resource path; use forward slashes."
    }
}

$packagedNodeModules = @(Get-ChildItem -LiteralPath $skillsRoot -Recurse -Directory -Force | Where-Object Name -eq 'node_modules')
foreach ($directory in $packagedNodeModules) {
    $relative = $directory.FullName.Substring($rootItem.FullName.Length).TrimStart('\', '/')
    Add-Failure "$relative is a packaged dependency directory. Skills must ship auditable source files, not node_modules trees."
}

# A script an installed skill runs must not write bytecode beside it. Every
# file in an installed skill is hashed, so the scripts/__pycache__ that
# locked-revision's verify_revision.py wrote by importing apply_revision on
# 2026-10-22 made the Codex surface refuse the next install as unknown drift.
# Tests and vendored code are out of scope: this suite runs tests with -B, and
# vendored bytes stay upstream's, loaded only after a first-party script has
# set the flag.
foreach ($skillDirectory in @(Get-ChildItem -LiteralPath $skillsRoot -Directory)) {
    $pythonFiles = @(Get-ChildItem -LiteralPath $skillDirectory.FullName -Recurse -File -Force -Filter '*.py')
    if ($pythonFiles.Count -eq 0) { continue }
    $siblingModules = @($pythonFiles | ForEach-Object BaseName | Sort-Object -Unique)
    foreach ($scriptFile in $pythonFiles) {
        $relativeInSkill = $scriptFile.FullName.Substring($skillDirectory.FullName.Length).TrimStart('\', '/')
        if ($relativeInSkill -match '(?:^|[\\/])(?:tests|vendor)[\\/]') { continue }
        $scriptLines = [IO.File]::ReadAllLines($scriptFile.FullName)
        $bytecodeOff = $false
        $loadsSiblingFirst = $false
        foreach ($line in $scriptLines) {
            if ($line -match '^\s*sys\.dont_write_bytecode\s*=\s*True\b') { $bytecodeOff = $true; break }
            if ($line -match '\.exec_module\(' -or
                ($line -match '^\s*(?:from|import)\s+([A-Za-z_]\w*)' -and $Matches[1] -cne $scriptFile.BaseName -and $Matches[1] -cin $siblingModules)) {
                $loadsSiblingFirst = $true
                break
            }
        }
        if ($loadsSiblingFirst -and -not $bytecodeOff) {
            Add-Failure "skills\$($skillDirectory.Name)\$relativeInSkill loads a sibling module before setting sys.dont_write_bytecode = True; the __pycache__ it writes makes an installed skill drift from its release."
        }
    }
}

$scanExtensions = @('.md', '.mdc', '.yaml', '.yml', '.json', '.jsonl', '.ps1', '.sql', '.js', '.cjs', '.mjs', '.ts', '.tsx', '.py', '.sh')
$scanFiles = @(Get-ChildItem -LiteralPath $Root -Recurse -File | Where-Object {
    $_.Extension.ToLowerInvariant() -in $scanExtensions -and
    $_.FullName -notmatch '[\\/](?:\.git|dist|node_modules)[\\/]'
})
# Packaged resources include tracked dotfiles. Keep the rest of the
# repository scan scoped as before, without walking hidden worktrees.
$scanFiles += @(Get-ChildItem -LiteralPath $skillsRoot -Recurse -File -Force | Where-Object { $_.Extension -in $scanExtensions })
foreach ($file in ($scanFiles | Sort-Object -Property FullName -CaseSensitive -Unique)) {
    $relative = $file.FullName.Substring($rootItem.FullName.Length).TrimStart('\', '/')
    $raw = [IO.File]::ReadAllText($file.FullName)
    foreach ($entry in $secretPatterns.GetEnumerator()) {
        if ([regex]::IsMatch($raw, $entry.Value)) {
            Add-Failure "$relative contains a high-confidence $($entry.Key) pattern."
        }
    }
}

$decisionConfig = Join-Path $Root 'state\decision-ledger-config.yaml'
$decisionStorageReference = Join-Path $Root 'skills\decision-ledger\references\supabase-storage.md'
$snapshotExporter = Join-Path $Root 'scripts\Export-DecisionLedgerSnapshot.ps1'
$snapshotFixture = Join-Path $Root 'evals\fixtures\decision-ledger-snapshot-input.json'
$snapshotExpected = Join-Path $Root 'evals\fixtures\decision-ledger-snapshot-expected.json'
$appTriggerCases = Join-Path $Root 'evals\build-apps-with-krish-trigger-cases.jsonl'
$appBehaviorCases = Join-Path $Root 'evals\build-apps-with-krish-behavior-cases.jsonl'
$maintainerTriggerCases = Join-Path $Root 'evals\harness-maintainer-trigger-cases.jsonl'
$maintainerBehaviorCases = Join-Path $Root 'evals\harness-maintainer-behavior-cases.jsonl'
$maintainerRegressionCases = Join-Path $Root 'evals\harness-maintainer-regression-cases.jsonl'
$briefTriggerCases = Join-Path $Root 'evals\take-the-brief-trigger-cases.jsonl'
$briefBehaviorCases = Join-Path $Root 'evals\take-the-brief-behavior-cases.jsonl'
$coreTriggerCases = Join-Path $Root 'evals\core-trigger-cases.jsonl'
$coreBehaviorCases = Join-Path $Root 'evals\core-behavior-cases.jsonl'
$globalChainCases = Join-Path $Root 'evals\global-chain-cases.jsonl'
$skillRoutingCases = Join-Path $Root 'evals\skill-routing-cases.jsonl'
$mindmakeTriggerCases = Join-Path $Root 'evals\mindmake-trigger-cases.jsonl'
$mindmakeBehaviorCases = Join-Path $Root 'evals\mindmake-behavior-cases.jsonl'
$contentCorpusTriggerCases = Join-Path $Root 'evals\content-corpus-trigger-cases.jsonl'
$contentCorpusBehaviorCases = Join-Path $Root 'evals\content-corpus-behavior-cases.jsonl'
$contentMarketerTriggerCases = Join-Path $Root 'evals\krish-content-marketer-trigger-cases.jsonl'
$contentMarketerBehaviorCases = Join-Path $Root 'evals\krish-content-marketer-behavior-cases.jsonl'
$designTriggerCases = Join-Path $Root 'evals\krish-design-trigger-cases.jsonl'
$designBehaviorCases = Join-Path $Root 'evals\krish-design-behavior-cases.jsonl'
$buildTriggerCases = Join-Path $Root 'evals\krish-build-trigger-cases.jsonl'
$buildBehaviorCases = Join-Path $Root 'evals\krish-build-behavior-cases.jsonl'
$researchTriggerCases = Join-Path $Root 'evals\evidence-research-trigger-cases.jsonl'
$researchBehaviorCases = Join-Path $Root 'evals\evidence-research-behavior-cases.jsonl'
$voiceTriggerCases = Join-Path $Root 'evals\krish-voice-trigger-cases.jsonl'
$voiceBehaviorCases = Join-Path $Root 'evals\krish-voice-behavior-cases.jsonl'
$uxQaTriggerCases = Join-Path $Root 'evals\ux-testing-agent-trigger-cases.jsonl'
$uxQaBehaviorCases = Join-Path $Root 'evals\ux-testing-agent-behavior-cases.jsonl'
$toolsAccessTriggerCases = Join-Path $Root 'evals\tools-access-trigger-cases.jsonl'
$toolsAccessBehaviorCases = Join-Path $Root 'evals\tools-access-behavior-cases.jsonl'
$mindmakeOsTriggerCases = Join-Path $Root 'evals\mindmake-os-trigger-cases.jsonl'
$mindmakeOsBehaviorCases = Join-Path $Root 'evals\mindmake-os-behavior-cases.jsonl'
$ctrlIntakeTriggerCases = Join-Path $Root 'evals\ctrl-intake-trigger-cases.jsonl'
$ctrlIntakeBehaviorCases = Join-Path $Root 'evals\ctrl-intake-behavior-cases.jsonl'
$ctrlCompileTriggerCases = Join-Path $Root 'evals\ctrl-compile-trigger-cases.jsonl'
$ctrlCompileBehaviorCases = Join-Path $Root 'evals\ctrl-compile-behavior-cases.jsonl'
$ctrlBuildTriggerCases = Join-Path $Root 'evals\ctrl-build-trigger-cases.jsonl'
$ctrlBuildBehaviorCases = Join-Path $Root 'evals\ctrl-build-behavior-cases.jsonl'
$ctrlCheckTriggerCases = Join-Path $Root 'evals\ctrl-check-trigger-cases.jsonl'
$ctrlCheckBehaviorCases = Join-Path $Root 'evals\ctrl-check-behavior-cases.jsonl'
$ctrlCaptureTriggerCases = Join-Path $Root 'evals\ctrl-capture-trigger-cases.jsonl'
$ctrlCaptureBehaviorCases = Join-Path $Root 'evals\ctrl-capture-behavior-cases.jsonl'
$decisionLedgerTriggerCases = Join-Path $Root 'evals\decision-ledger-trigger-cases.jsonl'
$decisionLedgerBehaviorCases = Join-Path $Root 'evals\decision-ledger-behavior-cases.jsonl'
$uxFoundationsTriggerCases = Join-Path $Root 'evals\ux-foundations-trigger-cases.jsonl'
$uxFoundationsBehaviorCases = Join-Path $Root 'evals\ux-foundations-behavior-cases.jsonl'
$apifyTriggerCases = Join-Path $Root 'evals\apify-trigger-cases.jsonl'
$apifyBehaviorCases = Join-Path $Root 'evals\apify-behavior-cases.jsonl'
$n8nOperatorTriggerCases = Join-Path $Root 'evals\n8n-operator-trigger-cases.jsonl'
$n8nOperatorBehaviorCases = Join-Path $Root 'evals\n8n-operator-behavior-cases.jsonl'
$instantlyOperatorTriggerCases = Join-Path $Root 'evals\instantly-operator-trigger-cases.jsonl'
$instantlyOperatorBehaviorCases = Join-Path $Root 'evals\instantly-operator-behavior-cases.jsonl'
$designIntelligenceTriggerCases = Join-Path $Root 'evals\design-intelligence-search-trigger-cases.jsonl'
$designIntelligenceBehaviorCases = Join-Path $Root 'evals\design-intelligence-search-behavior-cases.jsonl'
$lockedRevisionTriggerCases = Join-Path $Root 'evals\locked-revision-trigger-cases.jsonl'
$lockedRevisionBehaviorCases = Join-Path $Root 'evals\locked-revision-behavior-cases.jsonl'
$videoEngineTriggerCases = Join-Path $Root 'evals\video-engine-trigger-cases.jsonl'
$videoEngineBehaviorCases = Join-Path $Root 'evals\video-engine-behavior-cases.jsonl'
$councilTriggerCases = Join-Path $Root 'evals\council-trigger-cases.jsonl'
$councilBehaviorCases = Join-Path $Root 'evals\council-behavior-cases.jsonl'
$adCopywriterTriggerCases = Join-Path $Root 'evals\ad-copywriter-trigger-cases.jsonl'
$adCopywriterBehaviorCases = Join-Path $Root 'evals\ad-copywriter-behavior-cases.jsonl'
$ugcAvatarTriggerCases = Join-Path $Root 'evals\ugc-avatar-trigger-cases.jsonl'
$ugcAvatarBehaviorCases = Join-Path $Root 'evals\ugc-avatar-behavior-cases.jsonl'
$insightDeskTriggerCases = Join-Path $Root 'evals\insight-desk-trigger-cases.jsonl'
$insightDeskBehaviorCases = Join-Path $Root 'evals\insight-desk-behavior-cases.jsonl'
$designIntelligenceTests = Join-Path $Root 'skills\design-intelligence-search\scripts\tests'
$designIntelligenceVendorRoot = Join-Path $Root 'skills\design-intelligence-search\scripts\vendor\ui-ux-pro-max'
$designIntelligenceMetadata = Join-Path $Root 'skills\design-intelligence-search\agents\openai.yaml'
$apifyHelperTests = Join-Path $Root 'skills\apify\tests'
$lockedRevisionTests = Join-Path $Root 'skills\locked-revision\tests'
$councilTests = Join-Path $Root 'skills\council\scripts\tests'
$councilValidator = Join-Path $Root 'skills\council\scripts\validate.py'
$adCopywriterTests = Join-Path $Root 'skills\ad-copywriter\scripts\tests'
$adCopywriterValidator = Join-Path $Root 'skills\ad-copywriter\scripts\validate.py'
$ugcAvatarTests = Join-Path $Root 'skills\ugc-avatar\scripts\tests'
$ugcAvatarValidator = Join-Path $Root 'skills\ugc-avatar\scripts\validate.py'
$insightDeskTests = Join-Path $Root 'skills\insight-desk\scripts\tests'
$insightDeskValidator = Join-Path $Root 'skills\insight-desk\scripts\validate.py'

foreach ($required in @($decisionConfig, $decisionStorageReference, $snapshotExporter, $snapshotFixture, $snapshotExpected)) {
    if (-not (Test-Path -LiteralPath $required -PathType Leaf)) {
        Add-Failure "Missing decision-ledger storage artifact: $required"
    }
}

function Read-JsonLines {
    param([string]$Path)

    $records = New-Object System.Collections.Generic.List[object]
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        Add-Failure "Missing JSONL evaluation file: $Path"
        return @()
    }

    $lineNumber = 0
    foreach ($line in [IO.File]::ReadAllLines($Path)) {
        $lineNumber++
        if ([string]::IsNullOrWhiteSpace($line)) { continue }
        try {
            $records.Add(($line | ConvertFrom-Json))
        }
        catch {
            Add-Failure "Invalid JSONL at $Path line $lineNumber."
        }
    }
    return $records.ToArray()
}

function Test-EvalCategoryMinimums {
    param(
        [object[]]$Records,
        [hashtable]$Minimums,
        [string]$Label
    )

    $ids = @($Records | ForEach-Object { $_.id })
    if (@($ids | Where-Object { [string]::IsNullOrWhiteSpace($_) }).Count -gt 0) {
        Add-Failure "$Label contains a case without an id."
    }
    $duplicates = @($ids | Group-Object | Where-Object { $_.Count -gt 1 })
    if ($duplicates.Count -gt 0) {
        Add-Failure "$Label contains duplicate ids: $($duplicates.Name -join ', ')."
    }

    foreach ($category in $Minimums.Keys) {
        $count = @($Records | Where-Object { $_.category -eq $category }).Count
        if ($count -lt $Minimums[$category]) {
            Add-Failure "$Label needs at least $($Minimums[$category]) '$category' cases; found $count."
        }
    }
}

$appTriggers = @(Read-JsonLines -Path $appTriggerCases)
$appBehaviors = @(Read-JsonLines -Path $appBehaviorCases)
Test-EvalCategoryMinimums -Records $appTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'build-apps-with-krish trigger suite'
Test-EvalCategoryMinimums -Records $appBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'build-apps-with-krish behavior suite'

$maintainerTriggers = @(Read-JsonLines -Path $maintainerTriggerCases)
$maintainerBehaviors = @(Read-JsonLines -Path $maintainerBehaviorCases)
$maintainerRegressions = @(Read-JsonLines -Path $maintainerRegressionCases)
Test-EvalCategoryMinimums -Records $maintainerTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'harness-maintainer trigger suite'
Test-EvalCategoryMinimums -Records $maintainerBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'harness-maintainer behavior suite'
Test-EvalCategoryMinimums -Records $maintainerRegressions -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'harness-maintainer fresh regression suite'

$briefTriggers = @(Read-JsonLines -Path $briefTriggerCases)
$briefBehaviors = @(Read-JsonLines -Path $briefBehaviorCases)
Test-EvalCategoryMinimums -Records $briefTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'take-the-brief trigger suite'
Test-EvalCategoryMinimums -Records $briefBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'take-the-brief behavior suite'

$coreTriggers = @(Read-JsonLines -Path $coreTriggerCases)
foreach ($coreSkill in @('krish-principles', 'strategy-brief', 'verification-loop')) {
    $coreSkillTriggers = @($coreTriggers | Where-Object skill -eq $coreSkill)
    Test-EvalCategoryMinimums -Records $coreSkillTriggers -Minimums @{ positive = 12; negative = 12; adversarial_collision = 8 } -Label "$coreSkill core trigger suite"
}

$coreBehaviors = @(Read-JsonLines -Path $coreBehaviorCases)
foreach ($coreSkill in @('krish-principles', 'strategy-brief', 'verification-loop')) {
    $coreSkillBehaviors = @($coreBehaviors | Where-Object skill -eq $coreSkill)
    Test-EvalCategoryMinimums -Records $coreSkillBehaviors -Minimums @{ nominal = 10; failure_edge = 10; authority_security = 8; handoff_collision = 6 } -Label "$coreSkill core behavior suite"
}

$commercialEvalSpecs = @(
    @{
        Name = 'mindmake'
        TriggerPath = $mindmakeTriggerCases
        BehaviorPath = $mindmakeBehaviorCases
    },
    @{
        Name = 'content-corpus'
        TriggerPath = $contentCorpusTriggerCases
        BehaviorPath = $contentCorpusBehaviorCases
    },
    @{
        Name = 'krish-content-marketer'
        TriggerPath = $contentMarketerTriggerCases
        BehaviorPath = $contentMarketerBehaviorCases
    }
)
foreach ($spec in $commercialEvalSpecs) {
    $commercialTriggers = @(Read-JsonLines -Path $spec.TriggerPath)
    $commercialBehaviors = @(Read-JsonLines -Path $spec.BehaviorPath)
    Test-EvalCategoryMinimums -Records $commercialTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label "$($spec.Name) trigger suite"
    Test-EvalCategoryMinimums -Records $commercialBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label "$($spec.Name) behavior suite"
}

$designTriggers = @(Read-JsonLines -Path $designTriggerCases)
$designBehaviors = @(Read-JsonLines -Path $designBehaviorCases)
Test-EvalCategoryMinimums -Records $designTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'krish-design trigger suite'
Test-EvalCategoryMinimums -Records $designBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'krish-design behavior suite'

$buildTriggers = @(Read-JsonLines -Path $buildTriggerCases)
$buildBehaviors = @(Read-JsonLines -Path $buildBehaviorCases)
Test-EvalCategoryMinimums -Records $buildTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'krish-build trigger suite'
Test-EvalCategoryMinimums -Records $buildBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'krish-build behavior suite'

$researchTriggers = @(Read-JsonLines -Path $researchTriggerCases)
$researchBehaviors = @(Read-JsonLines -Path $researchBehaviorCases)
Test-EvalCategoryMinimums -Records $researchTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'evidence-research trigger suite'
Test-EvalCategoryMinimums -Records $researchBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'evidence-research behavior suite'

$voiceTriggers = @(Read-JsonLines -Path $voiceTriggerCases)
$voiceBehaviors = @(Read-JsonLines -Path $voiceBehaviorCases)
Test-EvalCategoryMinimums -Records $voiceTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'krish-voice trigger suite'
Test-EvalCategoryMinimums -Records $voiceBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'krish-voice behavior suite'

$uxQaTriggers = @(Read-JsonLines -Path $uxQaTriggerCases)
$uxQaBehaviors = @(Read-JsonLines -Path $uxQaBehaviorCases)
Test-EvalCategoryMinimums -Records $uxQaTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ux-testing-agent trigger suite'
Test-EvalCategoryMinimums -Records $uxQaBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ux-testing-agent behavior suite'

$toolsAccessTriggers = @(Read-JsonLines -Path $toolsAccessTriggerCases)
$toolsAccessBehaviors = @(Read-JsonLines -Path $toolsAccessBehaviorCases)
Test-EvalCategoryMinimums -Records $toolsAccessTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'tools-access trigger suite'
Test-EvalCategoryMinimums -Records $toolsAccessBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'tools-access behavior suite'

$mindmakeOsTriggers = @(Read-JsonLines -Path $mindmakeOsTriggerCases)
$mindmakeOsBehaviors = @(Read-JsonLines -Path $mindmakeOsBehaviorCases)
Test-EvalCategoryMinimums -Records $mindmakeOsTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'mindmake-os trigger suite'
Test-EvalCategoryMinimums -Records $mindmakeOsBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'mindmake-os behavior suite'

$ctrlIntakeTriggers = @(Read-JsonLines -Path $ctrlIntakeTriggerCases)
$ctrlIntakeBehaviors = @(Read-JsonLines -Path $ctrlIntakeBehaviorCases)
Test-EvalCategoryMinimums -Records $ctrlIntakeTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ctrl-intake trigger suite'
Test-EvalCategoryMinimums -Records $ctrlIntakeBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ctrl-intake behavior suite'

$ctrlCompileTriggers = @(Read-JsonLines -Path $ctrlCompileTriggerCases)
$ctrlCompileBehaviors = @(Read-JsonLines -Path $ctrlCompileBehaviorCases)
Test-EvalCategoryMinimums -Records $ctrlCompileTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ctrl-compile trigger suite'
Test-EvalCategoryMinimums -Records $ctrlCompileBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ctrl-compile behavior suite'

$ctrlBuildTriggers = @(Read-JsonLines -Path $ctrlBuildTriggerCases)
$ctrlBuildBehaviors = @(Read-JsonLines -Path $ctrlBuildBehaviorCases)
Test-EvalCategoryMinimums -Records $ctrlBuildTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ctrl-build trigger suite'
Test-EvalCategoryMinimums -Records $ctrlBuildBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ctrl-build behavior suite'

$ctrlCheckTriggers = @(Read-JsonLines -Path $ctrlCheckTriggerCases)
$ctrlCheckBehaviors = @(Read-JsonLines -Path $ctrlCheckBehaviorCases)
Test-EvalCategoryMinimums -Records $ctrlCheckTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ctrl-check trigger suite'
Test-EvalCategoryMinimums -Records $ctrlCheckBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ctrl-check behavior suite'

$ctrlCaptureTriggers = @(Read-JsonLines -Path $ctrlCaptureTriggerCases)
$ctrlCaptureBehaviors = @(Read-JsonLines -Path $ctrlCaptureBehaviorCases)
Test-EvalCategoryMinimums -Records $ctrlCaptureTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ctrl-capture trigger suite'
Test-EvalCategoryMinimums -Records $ctrlCaptureBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ctrl-capture behavior suite'

$decisionLedgerTriggers = @(Read-JsonLines -Path $decisionLedgerTriggerCases)
$decisionLedgerBehaviors = @(Read-JsonLines -Path $decisionLedgerBehaviorCases)
Test-EvalCategoryMinimums -Records $decisionLedgerTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'decision-ledger trigger suite'
Test-EvalCategoryMinimums -Records $decisionLedgerBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'decision-ledger behavior suite'

$uxFoundationsTriggers = @(Read-JsonLines -Path $uxFoundationsTriggerCases)
$uxFoundationsBehaviors = @(Read-JsonLines -Path $uxFoundationsBehaviorCases)
Test-EvalCategoryMinimums -Records $uxFoundationsTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ux-foundations trigger suite'
Test-EvalCategoryMinimums -Records $uxFoundationsBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ux-foundations behavior suite'

$apifyTriggers = @(Read-JsonLines -Path $apifyTriggerCases)
$apifyBehaviors = @(Read-JsonLines -Path $apifyBehaviorCases)
Test-EvalCategoryMinimums -Records $apifyTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'apify trigger suite'
Test-EvalCategoryMinimums -Records $apifyBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'apify behavior suite'

$councilTriggers = @(Read-JsonLines -Path $councilTriggerCases)
$councilBehaviors = @(Read-JsonLines -Path $councilBehaviorCases)
Test-EvalCategoryMinimums -Records $councilTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'council trigger suite'
Test-EvalCategoryMinimums -Records $councilBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'council behavior suite'

$adCopywriterTriggers = @(Read-JsonLines -Path $adCopywriterTriggerCases)
$adCopywriterBehaviors = @(Read-JsonLines -Path $adCopywriterBehaviorCases)
Test-EvalCategoryMinimums -Records $adCopywriterTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ad-copywriter trigger suite'
Test-EvalCategoryMinimums -Records $adCopywriterBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ad-copywriter behavior suite'

$ugcAvatarTriggers = @(Read-JsonLines -Path $ugcAvatarTriggerCases)
$ugcAvatarBehaviors = @(Read-JsonLines -Path $ugcAvatarBehaviorCases)
Test-EvalCategoryMinimums -Records $ugcAvatarTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'ugc-avatar trigger suite'
Test-EvalCategoryMinimums -Records $ugcAvatarBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'ugc-avatar behavior suite'

$insightDeskTriggers = @(Read-JsonLines -Path $insightDeskTriggerCases)
$insightDeskBehaviors = @(Read-JsonLines -Path $insightDeskBehaviorCases)
Test-EvalCategoryMinimums -Records $insightDeskTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'insight-desk trigger suite'
Test-EvalCategoryMinimums -Records $insightDeskBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'insight-desk behavior suite'

# apple-design was admitted on 2026-11-25 (Ruling, Krish, 2026-11-25:
# apple-design is admitted). Its held-out suites keep their candidate minimums.
$appleDesignTriggers = @(Read-JsonLines -Path (Join-Path $Root 'evals\apple-design-trigger-cases.jsonl'))
$appleDesignBehaviors = @(Read-JsonLines -Path (Join-Path $Root 'evals\apple-design-behavior-cases.jsonl'))
Test-EvalCategoryMinimums -Records $appleDesignTriggers -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label 'apple-design trigger suite'
Test-EvalCategoryMinimums -Records $appleDesignBehaviors -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label 'apple-design behavior suite'

$narrowOperatorSpecs = @(
    @{ Name = 'n8n-operator'; TriggerPath = $n8nOperatorTriggerCases; BehaviorPath = $n8nOperatorBehaviorCases },
    @{ Name = 'instantly-operator'; TriggerPath = $instantlyOperatorTriggerCases; BehaviorPath = $instantlyOperatorBehaviorCases },
    @{ Name = 'design-intelligence-search'; TriggerPath = $designIntelligenceTriggerCases; BehaviorPath = $designIntelligenceBehaviorCases },
    @{ Name = 'locked-revision'; TriggerPath = $lockedRevisionTriggerCases; BehaviorPath = $lockedRevisionBehaviorCases },
    @{ Name = 'video-engine'; TriggerPath = $videoEngineTriggerCases; BehaviorPath = $videoEngineBehaviorCases }
)
foreach ($spec in $narrowOperatorSpecs) {
    $operatorTriggers = @(Read-JsonLines -Path $spec.TriggerPath)
    $operatorBehaviors = @(Read-JsonLines -Path $spec.BehaviorPath)
    Test-EvalCategoryMinimums -Records $operatorTriggers -Minimums @{ positive = 5; negative = 5; adversarial_collision = 3 } -Label "$($spec.Name) trigger suite"
    Test-EvalCategoryMinimums -Records $operatorBehaviors -Minimums @{ nominal = 4; failure_edge = 5; authority_security = 4; handoff_collision = 3 } -Label "$($spec.Name) behavior suite"
}

$pythonCommand = Get-Command python -ErrorAction SilentlyContinue

if (-not (Test-Path -LiteralPath $designIntelligenceMetadata -PathType Leaf)) {
    Add-Failure 'Missing design-intelligence-search OpenAI metadata.'
}
elseif ([IO.File]::ReadAllText($designIntelligenceMetadata) -notmatch '(?m)^\s*allow_implicit_invocation:\s*true\s*$') {
    Add-Failure 'design-intelligence-search is not discoverable for its structured delegation route.'
}

if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the design-intelligence-search offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $designIntelligenceTests -PathType Container)) {
    Add-Failure "Missing design-intelligence-search test directory: $designIntelligenceTests"
}
elseif (-not (Test-Path -LiteralPath (Join-Path $designIntelligenceVendorRoot 'scripts\validate_data.py') -PathType Leaf)) {
    Add-Failure 'Missing pinned UI/UX Pro Max data validator.'
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $designIntelligenceTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $designIntelligenceTests -p 'test_*.py' 2>&1)
        $designIntelligenceTestExitCode = $LASTEXITCODE
        Push-Location $designIntelligenceVendorRoot
        try {
            $designIntelligenceVendorTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s 'scripts/tests' -p 'test_*.py' 2>&1)
            $designIntelligenceVendorTestExitCode = $LASTEXITCODE
            $designIntelligenceValidationOutput = @(& $pythonCommand.Source -B 'scripts/validate_data.py' 2>&1)
            $designIntelligenceValidationExitCode = $LASTEXITCODE
        }
        finally { Pop-Location }
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($designIntelligenceTestExitCode -ne 0) {
        Add-Failure "design-intelligence-search adapter tests failed: $($designIntelligenceTestOutput -join ' | ')"
    }
    if ($designIntelligenceVendorTestExitCode -ne 0) {
        Add-Failure "Pinned UI/UX Pro Max tests failed: $($designIntelligenceVendorTestOutput -join ' | ')"
    }
    if ($designIntelligenceValidationExitCode -ne 0) {
        Add-Failure "Pinned UI/UX Pro Max data validation failed: $($designIntelligenceValidationOutput -join ' | ')"
    }
}

if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the Apify helper offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $apifyHelperTests -PathType Container)) {
    Add-Failure "Missing Apify helper test directory: $apifyHelperTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $apifyTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $apifyHelperTests -p 'test_*.py' 2>&1)
        $apifyTestExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($apifyTestExitCode -ne 0) {
        Add-Failure "Apify helper offline tests failed: $($apifyTestOutput -join ' | ')"
    }
}

if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the locked-revision offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $lockedRevisionTests -PathType Container)) {
    Add-Failure "Missing locked-revision test directory: $lockedRevisionTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $lockedRevisionTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $lockedRevisionTests -p 'test_*.py' 2>&1)
        $lockedRevisionTestExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($lockedRevisionTestExitCode -ne 0) {
        Add-Failure "locked-revision offline tests failed: $($lockedRevisionTestOutput -join ' | ')"
    }
}

# The council was admitted on 2026-11-15 (Ruling, Krish, 2026-11-15: admit the
# council as a production skill). Its gate ran here as a candidate's; admission
# moves the skill, not the gate, so the same tests and validator keep running.
# Without a control-center checkout beside this one the validator says the
# byte comparison was skipped; it never claims a match it did not make.
if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the council offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $councilTests -PathType Container) -or -not (Test-Path -LiteralPath $councilValidator -PathType Leaf)) {
    Add-Failure "Missing council tests or validator: $councilTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $councilTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $councilTests -p 'test_*.py' 2>&1)
        $councilTestExitCode = $LASTEXITCODE
        $councilValidationOutput = @(& $pythonCommand.Source -B $councilValidator --base auto 2>&1)
        $councilValidationExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($councilTestExitCode -ne 0) {
        Add-Failure "council offline tests failed: $($councilTestOutput -join ' | ')"
    }
    if ($councilValidationExitCode -ne 0) {
        Add-Failure "council validation failed: $($councilValidationOutput -join ' | ')"
    }
}

# ad-copywriter and ugc-avatar were admitted on 2026-11-15 (Ruling, Krish,
# 2026-11-15: admit ad-copywriter, and krish-content-marketer hands
# venture-account captions to it; Ruling, Krish, 2026-11-15: AI people may be
# used anywhere, with his explicit yes before one is used and again on the
# finished asset before it goes out; no AI labels anywhere). As with the
# council, admission moves each skill, not its gate: the same tests and
# validator the candidate loop ran keep running here.
if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the ad-copywriter offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $adCopywriterTests -PathType Container) -or -not (Test-Path -LiteralPath $adCopywriterValidator -PathType Leaf)) {
    Add-Failure "Missing ad-copywriter tests or validator: $adCopywriterTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $adCopywriterTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $adCopywriterTests -p 'test_*.py' 2>&1)
        $adCopywriterTestExitCode = $LASTEXITCODE
        $adCopywriterValidationOutput = @(& $pythonCommand.Source -B $adCopywriterValidator --base auto 2>&1)
        $adCopywriterValidationExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($adCopywriterTestExitCode -ne 0) {
        Add-Failure "ad-copywriter offline tests failed: $($adCopywriterTestOutput -join ' | ')"
    }
    if ($adCopywriterValidationExitCode -ne 0) {
        Add-Failure "ad-copywriter validation failed: $($adCopywriterValidationOutput -join ' | ')"
    }
}

if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the ugc-avatar offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $ugcAvatarTests -PathType Container) -or -not (Test-Path -LiteralPath $ugcAvatarValidator -PathType Leaf)) {
    Add-Failure "Missing ugc-avatar tests or validator: $ugcAvatarTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $ugcAvatarTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $ugcAvatarTests -p 'test_*.py' 2>&1)
        $ugcAvatarTestExitCode = $LASTEXITCODE
        $ugcAvatarValidationOutput = @(& $pythonCommand.Source -B $ugcAvatarValidator --base auto 2>&1)
        $ugcAvatarValidationExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($ugcAvatarTestExitCode -ne 0) {
        Add-Failure "ugc-avatar offline tests failed: $($ugcAvatarTestOutput -join ' | ')"
    }
    if ($ugcAvatarValidationExitCode -ne 0) {
        Add-Failure "ugc-avatar validation failed: $($ugcAvatarValidationOutput -join ' | ')"
    }
}

# insight-desk was admitted on 2026-11-24 (Ruling, Krish, 2026-11-24:
# insight-desk is admitted). As with the council, admission moves the skill,
# not its gate: the same tests and validator the candidate loop ran keep
# running here.
if ($null -eq $pythonCommand) {
    Add-Failure 'Python is unavailable for the insight-desk offline regression suite.'
}
elseif (-not (Test-Path -LiteralPath $insightDeskTests -PathType Container) -or -not (Test-Path -LiteralPath $insightDeskValidator -PathType Leaf)) {
    Add-Failure "Missing insight-desk tests or validator: $insightDeskTests"
}
else {
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $insightDeskTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $insightDeskTests -p 'test_*.py' 2>&1)
        $insightDeskTestExitCode = $LASTEXITCODE
        $insightDeskValidationOutput = @(& $pythonCommand.Source -B $insightDeskValidator --base auto 2>&1)
        $insightDeskValidationExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($insightDeskTestExitCode -ne 0) {
        Add-Failure "insight-desk offline tests failed: $($insightDeskTestOutput -join ' | ')"
    }
    if ($insightDeskValidationExitCode -ne 0) {
        Add-Failure "insight-desk validation failed: $($insightDeskValidationOutput -join ' | ')"
    }
}

foreach ($candidateManifest in $candidateManifests) {
    $candidateDirectory = $candidateManifest.Directory
    $candidateName = $candidateDirectory.Name
    $candidateRecord = Join-Path (Join-Path (Join-Path $Root 'state') 'candidates') "$candidateName.yaml"
    if (-not (Test-Path -LiteralPath $candidateRecord -PathType Leaf)) {
        Add-Failure "candidates/$candidateName has no state/candidates/$candidateName.yaml manifest."
    }
    elseif ([IO.File]::ReadAllText($candidateRecord) -notmatch '(?m)^release_eligible:\s*false\s*$') {
        Add-Failure "candidates/$candidateName is still under candidates/ but its manifest does not say release_eligible: false."
    }
    if (Test-Path -LiteralPath (Join-Path $skillsRoot $candidateName)) {
        Add-Failure "$candidateName exists under both candidates/ and skills/; admission moves it, never copies it."
    }

    $candidateEvals = Join-Path (Join-Path $Root 'evals') 'candidates'
    Test-EvalCategoryMinimums -Records @(Read-JsonLines -Path (Join-Path $candidateEvals "$candidateName-trigger-cases.jsonl")) -Minimums @{ positive = 8; negative = 8; adversarial_collision = 5 } -Label "$candidateName candidate trigger suite"
    Test-EvalCategoryMinimums -Records @(Read-JsonLines -Path (Join-Path $candidateEvals "$candidateName-behavior-cases.jsonl")) -Minimums @{ nominal = 6; failure_edge = 8; authority_security = 5; handoff_collision = 4 } -Label "$candidateName candidate behavior suite"

    $candidateTests = Join-Path (Join-Path $candidateDirectory.FullName 'scripts') 'tests'
    $candidateValidator = Join-Path (Join-Path $candidateDirectory.FullName 'scripts') 'validate.py'
    if (-not (Test-Path -LiteralPath $candidateTests -PathType Container) -or -not (Test-Path -LiteralPath $candidateValidator -PathType Leaf)) { continue }
    if ($null -eq $pythonCommand) {
        Add-Failure "Python is unavailable for the $candidateName candidate suite."
        continue
    }
    $priorErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $candidateTestOutput = @(& $pythonCommand.Source -B -m unittest discover -s $candidateTests -p 'test_*.py' 2>&1)
        $candidateTestExitCode = $LASTEXITCODE
        $candidateValidationOutput = @(& $pythonCommand.Source -B $candidateValidator --base auto 2>&1)
        $candidateValidationExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $priorErrorActionPreference
    }
    if ($candidateTestExitCode -ne 0) {
        Add-Failure "$candidateName candidate tests failed: $($candidateTestOutput -join ' | ')"
    }
    if ($candidateValidationExitCode -ne 0) {
        Add-Failure "$candidateName candidate data validation failed: $($candidateValidationOutput -join ' | ')"
    }
}

$globalChains = @(Read-JsonLines -Path $globalChainCases)
$skillRoutes = @(Read-JsonLines -Path $skillRoutingCases)
Test-EvalCategoryMinimums -Records $globalChains -Minimums @{} -Label 'global chain suite'
Test-EvalCategoryMinimums -Records $skillRoutes -Minimums @{} -Label 'skill routing suite'

$adapterCheck = @(& node (Join-Path $Root 'scripts/render.mjs') --check 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure 'Client adapters differ from their templates. Review local edits before regenerating with node scripts/render.mjs.'
}
$currentStateCheck = @(& node (Join-Path $Root 'scripts\render-current-state.mjs') --check 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Generated current-state handoff is stale or inconsistent: $($currentStateCheck -join ' | ')"
}

$canaryRegressionCheck = @(& node (Join-Path $Root 'scripts\test-canaries.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Canary instrument regression suite failed: $($canaryRegressionCheck -join ' | ')"
}
foreach ($suite in 'canary-evidence','learning-evidence','compose') {
    $evidenceChecks = @(& node (Join-Path $Root "scripts/test-$suite.mjs") 2>&1)
    if ($LASTEXITCODE -ne 0) { Add-Failure "$suite regression failed. $($evidenceChecks -join ' | ')" }
}

$stageConveyorRegressionCheck = @(& node (Join-Path $Root 'scripts\test-stage-conveyor.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Stage-conveyor regression suite failed: $($stageConveyorRegressionCheck -join ' | ')"
}

$experienceQualityRegressionCheck = @(& node (Join-Path $Root 'scripts\test-experience-quality-profile.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Experience quality profile regression suite failed: $($experienceQualityRegressionCheck -join ' | ')"
}

$controlPlaneRegressionCheck = @(& node (Join-Path $Root 'scripts\test-control-plane.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Harness control-plane regression suite failed: $($controlPlaneRegressionCheck -join ' | ')"
}

$canonSyncRegressionCheck = @(& node (Join-Path $Root 'scripts\test-canon-sync.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Canon sync exclusion regression suite failed: $($canonSyncRegressionCheck -join ' | ')"
}

$releaseCoherenceCheck = @(& node $releaseCoherenceValidator 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Release registry is incoherent: $($releaseCoherenceCheck -join ' | ')"
}

$scrollBuildRegressionCheck = @(& node (Join-Path $Root 'scripts\test-scroll-build-evidence.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Scroll-build evidence regression suite failed: $($scrollBuildRegressionCheck -join ' | ')"
}

$voiceFingerprintCheck = @(& node (Join-Path $Root 'evals\voice\test-fingerprint.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Voice fingerprint regression suite failed: $($voiceFingerprintCheck -join ' | ')"
}

$voiceKillListCheck = @(& node (Join-Path $Root 'evals\voice\test-kill-list.mjs') 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "krish-voice kill-list.json is invalid or has drifted from the doctrine: $($voiceKillListCheck -join ' | ')"
}

$syncEvidenceRegressionCheck = @(& pwsh -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Root 'scripts\Invoke-HarnessSync.ps1') -SelfTest 2>&1)
if ($LASTEXITCODE -ne 0) {
    Add-Failure "Harness-sync evidence regression suite failed: $($syncEvidenceRegressionCheck -join ' | ')"
}

if (Test-Path -LiteralPath $decisionConfig -PathType Leaf) {
    $decisionConfigRaw = [IO.File]::ReadAllText($decisionConfig)
    if ($decisionConfigRaw -notmatch '(?m)^\s*type:\s*supabase-postgres\s*$') {
        Add-Failure 'Decision ledger is not configured for the selected Supabase canonical store.'
    }
    if ($decisionConfigRaw -notmatch '(?m)^\s*live_status:\s*not-applied\s*$') {
        $warnings.Add('Decision-ledger migration status changed; require live readback evidence before treating the store as available.')
    }
}

if ((Test-Path -LiteralPath $snapshotExporter -PathType Leaf) -and
    (Test-Path -LiteralPath $snapshotFixture -PathType Leaf) -and
    (Test-Path -LiteralPath $snapshotExpected -PathType Leaf)) {
    $tempSnapshot = Join-Path ([IO.Path]::GetTempPath()) ("decision-ledger-snapshot-$([guid]::NewGuid().ToString('N')).json")
    $tempUnsafeInput = Join-Path ([IO.Path]::GetTempPath()) ("decision-ledger-unsafe-$([guid]::NewGuid().ToString('N')).json")
    try {
        & $snapshotExporter -InputJsonPath $snapshotFixture -OutputPath $tempSnapshot | Out-Null
        if (-not (Test-Path -LiteralPath $tempSnapshot -PathType Leaf)) {
            Add-Failure 'Decision-ledger snapshot exporter did not write its deterministic fixture output.'
        }
        elseif ([IO.File]::ReadAllText($tempSnapshot) -ne [IO.File]::ReadAllText($snapshotExpected)) {
            Add-Failure 'Decision-ledger snapshot output differs from the reviewed deterministic fixture.'
        }

        $secondRun = @(& $snapshotExporter -InputJsonPath $snapshotFixture -OutputPath $tempSnapshot)
        if (($secondRun -join "`n") -notmatch '^UNCHANGED ') {
            Add-Failure 'Decision-ledger snapshot exporter rewrote byte-identical output.'
        }

        $unsafeParsed = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($snapshotFixture))
        $unsafeRows = @($unsafeParsed | ForEach-Object { $_ })
        $unsafeRows[0].summary = 'prefix-' + 'sk_' + 'user_' + ('A' * 24)
        [IO.File]::WriteAllText($tempUnsafeInput, ($unsafeRows | ConvertTo-Json -Depth 6), [Text.UTF8Encoding]::new($false))
        $unsafeRejected = $false
        try {
            & $snapshotExporter -InputJsonPath $tempUnsafeInput -OutputPath $tempSnapshot | Out-Null
        }
        catch {
            $unsafeRejected = $_.Exception.Message -match 'high-confidence GenericSecretKey'
        }
        if (-not $unsafeRejected) {
            Add-Failure 'Decision-ledger snapshot exporter did not reject a high-confidence secret pattern.'
        }
    }
    finally {
        if (Test-Path -LiteralPath $tempSnapshot) { Remove-Item -LiteralPath $tempSnapshot -Force }
        if (Test-Path -LiteralPath $tempUnsafeInput) { Remove-Item -LiteralPath $tempUnsafeInput -Force }
    }
}

$capturePath = Join-Path $skillsRoot 'ctrl-capture\SKILL.md'
if (Test-Path -LiteralPath $capturePath -PathType Leaf) {
    $capture = [IO.File]::ReadAllText($capturePath)
    if ($capture -notmatch '(?m)^Stage 9\.') { Add-Failure 'ctrl-capture is not identified as stage 9.' }
    if ($capture -match '(?m)^Stage 8\.') { Add-Failure 'ctrl-capture still contains the obsolete stage 8 label.' }
}

if ($warnings.Count -gt 0) {
    Write-Output 'WARNINGS'
    $warnings | Sort-Object | ForEach-Object { Write-Output "- $_" }
}

if ($failures.Count -gt 0) {
    Write-Output 'HARNESS VALIDATION FAILED'
    $failures | Sort-Object | ForEach-Object { Write-Output "- $_" }
    exit 1
}

Write-Output "HARNESS VALIDATION PASSED: $($manifests.Count) skills, $($candidateManifests.Count) unreleased candidates, $($adapterPaths.Count) adapters, no high-confidence secrets."
