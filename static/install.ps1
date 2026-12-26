# DEPRECATED (SUNSET: 2027-01-23): migrate to irm https://docs.automatest.org/install | iex
# Chaos Engine Windows PowerShell trampoline (zero-drift -> AutomatestHQ/chaos-engine/${CHAOS_ENGINE_REF:-main}/install.ps1)
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  } catch {}
  $ceQuiet = ($env:CHAOS_ENGINE_QUIET -eq '1') -or ($env:CHAOS_ENGINE_JSON -eq '1') -or ($args -contains '-Quiet') -or ($args -contains '--quiet') -or ($args -contains '-q') -or ($args -contains '-Json') -or ($args -contains '--json')
  if (-not $ceQuiet) {
    [Console]::Error.WriteLine('Chaos Engine: install.ps1 sunsets 2027-01-23. Migrate to https://docs.automatest.org/install')
  }
  $ceRepo = if ($env:CHAOS_ENGINE_REPO) { $env:CHAOS_ENGINE_REPO } elseif ($env:CHAOS_ENGINE_REPOSITORY) { $env:CHAOS_ENGINE_REPOSITORY } else { 'AutomatestHQ/chaos-engine' }
  $ceRef = if ($env:CHAOS_ENGINE_REF) { $env:CHAOS_ENGINE_REF } else { 'main' }
  if ($ceRepo -cnotmatch '^[A-Za-z0-9_][A-Za-z0-9_.-]*/[A-Za-z0-9_][A-Za-z0-9_.-]*\z' -or $ceRepo -match '\.\.|/\.|\.(?:/|\z)') {
    throw 'Chaos Engine: invalid CHAOS_ENGINE_REPO'
  }
  if ($ceRef -cnotmatch '^[A-Za-z0-9_][A-Za-z0-9_.-]*(?:/[A-Za-z0-9_][A-Za-z0-9_.-]*)*\z' -or $ceRef -match '\.\.|/\.|\.lock(?:/|\z)|/\z|\.(?:/|\z)') {
    throw 'Chaos Engine: invalid CHAOS_ENGINE_REF'
  }
  $ceData = if ($env:LOCALAPPDATA) { Join-Path $env:LOCALAPPDATA 'chaos-engine' } else { Join-Path $HOME '.local\share\chaos-engine' }
  $ceBin = Join-Path $ceData 'bin\chaos.exe'
  if ((Test-Path $ceBin) -and ($env:CHAOS_ENGINE_NO_NATIVE -ne '1')) {
    & $ceBin install @args
    return
  }
  if ((($env:CHAOS_ENGINE_OFFLINE + '').Trim() -match '^(?i:1|true|yes|on)$') -or ($args -contains '-Offline') -or ($args -contains '--offline')) {
    throw 'Chaos Engine: offline mode requires local chaos binary'
  }
  $ceUrl = "https://raw.githubusercontent.com/$ceRepo/$ceRef/install.ps1"
  $r = Invoke-WebRequest -Uri $ceUrl -TimeoutSec 60 -UseBasicParsing -MaximumRedirection 0
  if ($r.StatusCode -ne 200) {
    throw "Chaos Engine: upstream returned HTTP $($r.StatusCode) from $ceUrl"
  }
  $s = if ($r.Content -is [string]) { $r.Content } elseif ($r.Content -is [byte[]]) { [System.Text.Encoding]::UTF8.GetString($r.Content) } else { throw "Chaos Engine: unexpected response type from $ceUrl" }
  if ([string]::IsNullOrWhiteSpace($s)) {
    throw "Chaos Engine: empty installer from $ceUrl"
  }
  if ([System.Text.Encoding]::UTF8.GetByteCount($s) -gt 2097152) {
    throw "Chaos Engine: installer exceeds 2 MiB limit from $ceUrl"
  }
  if ($s -match '^\uFEFF?\s*<\s*(?:!doctype|html|\?xml|head|body|script)\b') {
    throw "Chaos Engine: upstream returned HTML instead of installer script from $ceUrl"
  }
  $pr = $env:CHAOS_ENGINE_REPOSITORY
  $pb = $env:CHAOS_ENGINE_BRANCH
  try {
    if ($env:CHAOS_ENGINE_REPO) { $env:CHAOS_ENGINE_REPOSITORY = $ceRepo }
    if ($env:CHAOS_ENGINE_REF) { $env:CHAOS_ENGINE_BRANCH = $ceRef }
    & ([scriptblock]::Create($s)) @args
  } finally {
    $env:CHAOS_ENGINE_REPOSITORY = $pr
    $env:CHAOS_ENGINE_BRANCH = $pb
  }
} @args
