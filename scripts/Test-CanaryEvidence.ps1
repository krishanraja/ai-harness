# Runs in a child scope of Invoke-HarnessSync.ps1 -SelfTest. No live client,
# installed catalog, GitHub, task scheduler or heartbeat is available here.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (-not $SelfTest) { throw 'Use Invoke-HarnessSync.ps1 -SelfTest.' }
$work = Join-Path ([IO.Path]::GetTempPath()) ("client-proof-" + [Guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path $work
$case = [pscustomobject]@{
    id = 'verification-trigger-005'
    skill = 'verification-loop'
    prompt = 'Fixture only'
    should_trigger = $true
    expected_route = $null
}
$surface = [pscustomobject]@{ Id = 'codex-current'; Client = 'codex'; SkillsRoot = '/fixture/skills' }
$catalog = '- verification-loop: fixture'
$canonical = @('verification-loop','krish-principles')
$script:checks = 0

function Assert-Fixture($Observed, $Expected, $Check) {
    if ($Observed -cne $Expected) { throw "$Check expected '$Expected', got '$Observed'." }
    $script:checks++
}

function Resolve-CodexCli { [pscustomobject]@{ FilePath = 'never'; Prefix = @() } }
function Resolve-ClaudeCli { 'never' }
function Invoke-ProcessCapture { $script:response }

function New-Event($Body) { ConvertTo-Json -InputObject $Body -Depth 10 -Compress }
function New-Read($Name, $Command = "Get-Content -Raw '/fixture/skills/$Name/SKILL.md'", $Exit = 0) {
    New-Event @{type='item.completed';item=@{type='command_execution';command=$Command;exit_code=$Exit;
        status='completed';aggregated_output="---`nname: $Name`n---`n# Fixture"}}
}
function Get-FixtureOutcome($Body, $Client = 'codex', $Exit = 0, $Timeout = $false) {
    $script:response = [pscustomobject]@{ Stdout = $Body; TimedOut = $Timeout; ExitCode = $Exit }
    if ($Client -eq 'claude') { return Invoke-ClaudeCanary $case $work }
    return Invoke-CodexCanary $case $surface $work $catalog $canonical
}

try {
    $weekly = @{type='result';is_error=$true;api_error_status=429;result='Weekly limit reached'}
    $blocked = Get-FixtureOutcome (New-Event $weekly) 'claude' 1
    Assert-Fixture $blocked.quota_exhausted $true 'Stop after a confirmed weekly limit'
    $weekly.result = 'Try later'
    Assert-Fixture (Test-ClaudeQuotaExhausted ([pscustomobject]@{TimedOut=$false;Stdout=(New-Event $weekly)})) $false 'Do not suppress ordinary rate limits'
    $weekly.result = 'out of usage credits'
    $weekly.is_error = $false
    Assert-Fixture (Test-ClaudeQuotaExhausted ([pscustomobject]@{TimedOut=$false;Stdout=(New-Event $weekly)})) $false 'Ignore the phrase in normal text'
    $turn = New-Event @{type='turn.completed'}
    $read = New-Read 'verification-loop'
    $other = New-Read 'krish-principles'
    $valid = "$read`n$turn"
    Assert-Fixture (Get-FixtureOutcome $valid).outcome fired 'Live path, header and completed turn'
    Assert-Fixture (Get-FixtureOutcome "$other`n$turn").outcome wrong-skill 'Only principles'
    Assert-Fixture (Get-FixtureOutcome $turn).outcome not-fired 'No reads'
    Assert-Fixture (Get-FixtureOutcome $read).outcome unreachable 'Missing completion'
    Assert-Fixture (Get-FixtureOutcome "$valid`n$turn").outcome unreachable 'Duplicate completion'
    Assert-Fixture (Get-FixtureOutcome "$read`n{private`n$turn").outcome unreachable 'Malformed stream'
    Assert-Fixture (Get-FixtureOutcome $valid -Timeout $true).outcome unreachable 'Codex timeout'
    Assert-Fixture (Get-FixtureOutcome $valid -Exit 1).outcome unreachable 'Codex failed exit'
    foreach ($command in @('Get-Item /fixture/skills/verification-loop/SKILL.md',
        'echo /fixture/skills/verification-loop/SKILL.md',
        'Get-Content /fixture/skills-copy/verification-loop/SKILL.md',
        'Get-Content /fixture/skills/verification-loop/SKILL.md.bak',
        'Get-Content /fixture/skills/krish-principles/SKILL.md /foreign/verification-loop/SKILL.md')) {
        $out = Get-FixtureOutcome "$(New-Read 'verification-loop' $command)`n$turn"
        Assert-Fixture ($out.outcome -eq 'fired') $false 'Mismatched command, path or header'
    }
    $surface.SkillsRoot = 'C:\Fixture User\.codex\skills'
    $windows = New-Read 'verification-loop' 'pwsh.exe -Command "Get-Content -LiteralPath ''C:\Fixture User\.codex\skills\verification-loop\SKILL.md''"'
    Assert-Fixture (Get-FixtureOutcome "$windows`n$turn").outcome fired 'Quoted Windows path'
    $surface.SkillsRoot = '/fixture/skills'
    $denied = New-Read 'verification-loop' -Exit 1
    Assert-Fixture (Get-FixtureOutcome "$denied`n$other`n$turn").outcome unreachable 'Denied target, observed other'
    $call = New-Event @{type='assistant';message=@{content=@(@{type='tool_use';name='Skill';id='one';input=@{skill='verification-loop'}})}}
    $ok = New-Event @{type='user';message=@{content=@(@{type='tool_result';tool_use_id='one';content='Launching skill';is_error=$false})}}
    $done = New-Event @{type='result';subtype='success';is_error=$false}
    $validClaude = "$call`n$ok`n$done"
    Assert-Fixture (Get-FixtureOutcome $validClaude claude).outcome fired 'Claude paired result'
    Assert-Fixture (Get-FixtureOutcome "$call`n$done" claude).outcome unreachable 'Missing tool result'
    Assert-Fixture (Get-FixtureOutcome "$call`n$ok" claude).outcome unreachable 'Missing final result'
    Assert-Fixture (Get-FixtureOutcome "$call`n$($ok.Replace('false','true'))`n$done" claude).outcome unreachable 'Claude refusal'
    Assert-Fixture (Get-FixtureOutcome "$call`n$($ok.Replace('one','two'))`n$done" claude).outcome unreachable 'Unrelated tool result'
    Assert-Fixture (Get-FixtureOutcome $validClaude claude 1).outcome unreachable 'Claude failed exit'
    Assert-Fixture (Get-FixtureOutcome $validClaude claude 0 $true).outcome unreachable 'Claude timeout'
    Assert-Fixture (Get-FixtureOutcome ($valid.Replace('"exit_code":0','"exit_code":1,"exit_code":0'))).outcome unreachable 'Duplicate exit'
    Assert-Fixture (Get-FixtureOutcome ($validClaude.Replace('Launching skill','Launching skill: krish-principles')) claude).outcome unreachable 'Different Claude owner'
    $case.should_trigger = $false
    $direct = New-Event @{type='assistant';message=@{content=@(@{type='tool_use';name='Read';id='one';input=@{file_path='/fixture/skills/verification-loop/SKILL.md'}})}}
    Assert-Fixture (Get-FixtureOutcome "$direct`n$ok`n$done" claude).outcome unreachable 'Direct read cannot prove a negative'
    Assert-Fixture (Get-FixtureOutcome "$ok`n$done" claude).outcome unreachable 'Unbound skill result'
    Assert-Fixture (Get-FixtureOutcome ($valid.Replace('item.completed','item.unknown'))).outcome unreachable 'Unknown Codex item'

    $case.expected_route = 'krish-principles'
    $guard = Get-FixtureOutcome "$read`n$other`n$turn"
    $reversed = Get-FixtureOutcome "$other`n$read`n$turn"
    Assert-Fixture $guard.target_guard_read $true 'Guard precedes owner'
    Assert-Fixture $reversed.outcome fired 'Target read after owner'
    Assert-Fixture (Test-CanaryOutcomePass $case (Get-FixtureOutcome '') $canonical) $false 'Unobserved negative'
    $retry = Resolve-RepeatedCanaryResult $case @($reversed, $guard, $guard) $canonical
    Assert-Fixture $retry.passing_attempt_count 2 'Bounded majority'
    Assert-Fixture $retry.attempts[1].target_guard_read $true 'Guard retained on attempt'
    Assert-Fixture $retry.target_guard_read $true 'Guard retained on summary'
    Assert-Fixture ($retry.loaded_skills -join ',') 'verification-loop,krish-principles' 'Read order retained'

    $breach = Resolve-RepeatedCanaryResult $case @((Get-FixtureOutcome ''), $reversed, $reversed) $canonical
    Assert-Fixture $breach.outcome fired 'A timeout cannot hide two negative failures'
    Assert-Fixture (Get-FixtureOutcome "$read`n$other`n$read`n$turn").outcome fired 'Guard read again after owner'
    Assert-Fixture (Get-FixtureOutcome ($valid.Replace('# Fixture',''))).outcome unreachable 'No skill body'
    $row = [pscustomobject]@{surface='codex-current';install='already-current'}
    Assert-Fixture (Get-CanaryRunSummary @($row)).status partial 'Skipped canaries'
    $row | Add-Member NoteProperty canaries ([pscustomobject]@{})
    Assert-Fixture (Get-CanaryRunSummary @($row)).status partial 'Missing result'
    $row.canaries | Add-Member NoteProperty status 'manual-required'
    foreach ($status in 'manual-required','partial','passed','failed','invalid') {
        $row.canaries.status = $status
        $expected = if ($status -in @('passed','failed','invalid')) { 'blocked' } else { 'partial' }
        Assert-Fixture (Get-CanaryRunSummary @($row)).status $expected "Machine $status"
    }
    $row.canaries.status = 'passed'
    $row.canaries | Add-Member NoteProperty results @($retry)
    $row.canaries | Add-Member NoteProperty report_sha256 ('a' * 64)
    $row.canaries | Add-Member NoteProperty sheet_sha256 ('b' * 64)
    Assert-Fixture (Get-CanaryRunSummary @($row)).status completed 'Machine has a measured pass'
    $row.install = 'halted-parity-mismatch'
    Assert-Fixture (Get-CanaryRunSummary @($row)).status blocked 'Install failure wins'

    # The instrument can exit 1 for a real observed failure or an unexpected
    # exception. Exercise both with an older report already on disk.
    $CanaryOnly = $true
    $NoPullRequest = $true
    $ResumeVerificationFrom = $null
    & {
        $inputPath = Join-Path $work 'original.json'
        $copyPath = Join-Path $work 'recovered.json'
        $hash = 'A' * 64
        Write-JsonFile -Path $inputPath -Value @{ release='fixture';asked_by='test';manifest_sha256=$hash }
        $original = (Get-FileHash $inputPath).Hash
        function Invoke-NativeCapture {
            [pscustomobject]@{ ExitCode=$fixtureExit;Text="CANARY_VERIFIED $original $hash $fixtureVerdict" }
        }
        foreach ($fixtureVerdict in 'failed','passed','partial') {
            $fixtureExit = [int]($fixtureVerdict -eq 'failed')
            $observed = Read-InterruptedClaudeReport $inputPath 'fixture' 'test' 'sample' -ReturnVerdict
            Assert-Fixture $observed $fixtureVerdict 'Preserve verified recovery verdict'
        }
        $null = Read-InterruptedClaudeReport $inputPath 'fixture' 'test' 'sample' -Destination $copyPath
        Assert-Fixture (Get-FileHash $copyPath).Hash $original 'Exact recovery copy'
        $fixtureExit = 1
        $refused = $false
        try { $null = Read-InterruptedClaudeReport $inputPath 'fixture' 'test' 'sample' -ReturnVerdict } catch { $refused = $true }
        Assert-Fixture $refused $true 'Reject exit and verdict mismatch'
    }
    $fixture.client = 'codex'
    $fixture.surface = 'codex-current'
    & {
        $script:calls = 0
        $ResumeVerificationFrom = $null
        function Invoke-NativeCapture {
            [pscustomobject]@{ExitCode=0;Text='{"release":"fixture","cases":[{"id":"one","prompt":"fixture"},{"id":"two","prompt":"fixture"}]}'}
        }
        function Invoke-ProcessCapture {
            $script:calls++
            [pscustomobject]@{ExitCode=1;TimedOut=$false;Stdout='{"type":"result","is_error":true,"api_error_status":429,"result":"out of usage credits"}'}
        }
        $claude = [pscustomobject]@{ Id = 'claude-code-user'; Client = 'claude' }
        $manifest = [pscustomobject]@{skills=@([pscustomobject]@{name='fixture'})}
        $private = Join-Path $work 'jobs/run'
        $blocked = Invoke-SurfaceCanaries $claude 'fixture' $private $manifest 'fixture'
        $again = Invoke-SurfaceCanaries $claude 'fixture' (Join-Path $work 'jobs/later') $manifest 'fixture'
        Assert-Fixture $again.reason 'usage-limit' 'Hold covers a new run'
        $reset = [DateTimeOffset]::UtcNow.AddHours(1).ToUnixTimeSeconds()
        $event = New-Event @{type='rate_limit_event';rate_limit_info=@{status='rejected';rateLimitType='seven_day';resetsAt=$reset}}
        $actual = Get-ClaudeRetryTime ([pscustomobject]@{Stdout=$event})
        Assert-Fixture $actual.ToUnixTimeSeconds() ($reset+300) 'Respect provider reset plus buffer'
        Assert-Fixture $script:calls 1 'No further requests after hard quota'
        Assert-Fixture $blocked.status 'failed' 'Quota cannot pass'
        Assert-Fixture $blocked.reason 'usage-limit' 'Quota surfaced'
        Assert-Fixture (Test-Path (Join-Path $private 'canary-submission-claude-code-user.json')) $false 'No synthetic report'
    }
    function New-LiveCanaryReport { $fixture }
    $recorded = Invoke-SurfaceCanaries $surface $sheet.release $work @{} $asker
    Assert-Fixture $recorded.status failed 'Valid failed receipt'
    $hash = (Get-FileHash -LiteralPath $recorded.report).Hash
    Assert-Fixture $hash.ToLowerInvariant() $recorded.report_sha256 'Recorded digest'
    $run = Join-Path $work 'crash'
    $stale = Join-Path $run "canary-records/$($sheet.release)-codex-current.json"
    Write-JsonFile $stale @{verdict='passed'}
    $before = (Get-FileHash -LiteralPath $stale).Hash
    function Invoke-NativeCapture { [pscustomobject]@{ ExitCode = 1; Text = 'fixture failure' } }
    $refused = $false
    try { $null = Invoke-SurfaceCanaries $surface $sheet.release $run @{} $asker }
    catch { $refused = $_.Exception.Message -like 'No matching recorder receipt*' }
    Assert-Fixture $refused $true 'Recorder crash'
    Assert-Fixture (Get-FileHash -LiteralPath $stale).Hash $before 'Previous evidence retained'
    $versions = @('harness-v2026.12.12.2','harness-v2026.12.12.10') | ForEach-Object {
        [pscustomobject]@{ draft = $false; prerelease = $false; immutable = $true; tag_name = $_ }
    }
    function Invoke-NativeCapture { [pscustomobject]@{ ExitCode = 0; Text = ($versions | ConvertTo-Json) } }
    Assert-Fixture (Get-LatestHarnessRelease).tag_name 'harness-v2026.12.12.10' 'Numeric latest immutable release'
    $versions[1].immutable = $false
    $refused = $false
    try { $null = Get-LatestHarnessRelease } catch { $refused = $_.Exception.Message -like 'Release manifest*' }
    Assert-Fixture $refused $true 'Mutable latest release cannot fall back to an older release'
    $entry = Join-Path $work 'conflict.json'
    [IO.File]::WriteAllText($entry, '{"release_id":"original","release_id":"other"}')
    $refused = $false
    try { $null = Read-DeploymentRecord (Get-Item $entry) } catch { $refused = $_.Exception.Message -like 'Deployment record is unreadable*' }
    Assert-Fixture $refused $true 'Duplicate deployment fields'
    Write-Output "CLIENT EVIDENCE SELF-TEST PASSED ($script:checks assertions, simulated streams and isolated recorder)."
}
finally { Remove-Item -LiteralPath $work -Recurse -Force }
