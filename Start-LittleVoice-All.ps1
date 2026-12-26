$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$appRoot = Join-Path $root 'littlevoice-app'
$envFile = Join-Path $root '.env'

if (Test-Path -LiteralPath $envFile) {
  Get-Content -LiteralPath $envFile | ForEach-Object {
    if ($_ -match '^\s*#' -or $_ -notmatch '^\s*([^=]+)=(.*)$') { return }
    $name = $matches[1].Trim()
    $value = $matches[2].Trim()
    if ($value -match '^([''"]).*\1$') { $value = $value.Substring(1, $value.Length - 2) }
    if ($name -and -not (Get-Item -Path "Env:$name" -ErrorAction SilentlyContinue)) {
      [Environment]::SetEnvironmentVariable($name, $value)
    }
  }
}

$nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $nodeCommand) { throw 'Node.js 24 or newer is required.' }
$nodeVersion = (& $nodeCommand.Source --version).Trim()
if ($nodeVersion -notmatch '^v(2[4-9]|[3-9]\d)\.') {
  throw "Node.js 24 or newer is required; found $nodeVersion."
}
$npmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npmCommand) { throw 'npm.cmd was not found beside Node.js.' }

function Get-FreePort([int]$preferred) {
  $used = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty LocalPort
  if ($used -notcontains $preferred) { return $preferred }
  for ($port = $preferred + 1; $port -lt $preferred + 20; $port++) {
    if ($used -notcontains $port) { return $port }
  }
  throw "No free port is available near $preferred."
}

function Test-AiHealth([int]$port) {
  try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$port/health" -TimeoutSec 2
    return $health.ok -eq $true -and $health.service -eq 'littlevoice-ai' -and $health.version -eq 'recovery-v1' -and $health.stt.model -eq $env:STT_MODEL -and $health.storage.modelsDir -eq $env:LITTLEVOICE_AI_MODELS_DIR
  } catch {
    return $false
  }
}

function Test-LittleVoiceApi([int]$port) {
  try {
    $identity = Invoke-RestMethod -Uri "http://127.0.0.1:$port/api/runtime" -TimeoutSec 2
    return $identity.application -eq 'littlevoice' -and $identity.version -eq 'recovery-v1' -and $identity.instance -eq $env:LITTLEVOICE_RUN_ID
  } catch { return $false }
}
$env:LITTLEVOICE_RUN_ID = [guid]::NewGuid().ToString()

$storage = if ($env:LITTLEVOICE_AI_ROOT) {
  $env:LITTLEVOICE_AI_ROOT
} elseif ($env:LITTLEVOICE_STORAGE_DRIVE) {
  Join-Path ($env:LITTLEVOICE_STORAGE_DRIVE.TrimEnd(':') + ':') 'LittleVoiceAI'
} elseif (Test-Path 'D:\') {
  'D:\LittleVoiceAI'
} elseif (Test-Path 'E:\') {
  'E:\LittleVoiceAI'
} else {
  Join-Path $root '.littlevoice-ai'
}
$venv = if ($env:LITTLEVOICE_AI_VENV) { $env:LITTLEVOICE_AI_VENV } else { Join-Path $storage 'venv' }
$python = Join-Path $venv 'Scripts\python.exe'
if (-not (Test-Path -LiteralPath $python)) {
  $python = if ($env:LITTLEVOICE_AI_PYTHON) { $env:LITTLEVOICE_AI_PYTHON } else { 'python' }
}

if (-not $env:LITTLEVOICE_AI_MODELS_DIR) { $env:LITTLEVOICE_AI_MODELS_DIR = Join-Path $storage 'models' }
if (-not $env:LITTLEVOICE_AI_CACHE_DIR) { $env:LITTLEVOICE_AI_CACHE_DIR = Join-Path $storage 'cache' }
if (-not $env:LITTLEVOICE_AI_MEDIA_DIR) { $env:LITTLEVOICE_AI_MEDIA_DIR = Join-Path $storage 'media' }
if (-not $env:STT_PROVIDER) { $env:STT_PROVIDER = 'faster-whisper' }
if (-not $env:STT_MODEL) { $env:STT_MODEL = 'small' }
if (-not $env:TTS_PROVIDER) { $env:TTS_PROVIDER = 'edge-tts' }
if (-not $env:TTS_VOICE_BN) { $env:TTS_VOICE_BN = 'bn-BD-NabanitaNeural' }
if (-not $env:TTS_VOICE_EN) { $env:TTS_VOICE_EN = 'en-US-AnaNeural' }
if (-not $env:EMBEDDING_PROVIDER) { $env:EMBEDDING_PROVIDER = 'sentence-transformers' }
if (-not $env:EMBEDDING_MODEL) { $env:EMBEDDING_MODEL = 'paraphrase-multilingual-MiniLM-L12-v2' }
if (-not $env:LITTLEVOICE_NO_PAID_APIS) { $env:LITTLEVOICE_NO_PAID_APIS = '1' }
$env:LITTLEVOICE_AI_HOST = '127.0.0.1'
$env:HF_HOME = Join-Path $env:LITTLEVOICE_AI_CACHE_DIR 'huggingface'
$env:HUGGINGFACE_HUB_CACHE = Join-Path $env:LITTLEVOICE_AI_MODELS_DIR 'huggingface'
$env:SENTENCE_TRANSFORMERS_HOME = Join-Path $env:LITTLEVOICE_AI_MODELS_DIR 'embeddings'
$env:TORCH_HOME = Join-Path $env:LITTLEVOICE_AI_CACHE_DIR 'torch'
$env:XDG_CACHE_HOME = $env:LITTLEVOICE_AI_CACHE_DIR
$env:TMP = Join-Path $env:LITTLEVOICE_AI_CACHE_DIR 'tmp'
$env:TEMP = $env:TMP
New-Item -ItemType Directory -Force -Path @(
  $env:LITTLEVOICE_AI_MODELS_DIR,
  $env:LITTLEVOICE_AI_CACHE_DIR,
  $env:LITTLEVOICE_AI_MEDIA_DIR,
  $env:TMP,
  (Join-Path $appRoot '.littlevoice')
) | Out-Null

$aiPreferredPort = if ($env:LITTLEVOICE_AI_PORT) { [int]$env:LITTLEVOICE_AI_PORT } else { 4310 }
$aiPort = $aiPreferredPort
$aiStarted = $false
$ai = $null
$app = $null

try {
  if (-not (Test-AiHealth $aiPort)) {
  $aiPort = Get-FreePort $aiPreferredPort
  $env:LITTLEVOICE_AI_PORT = "$aiPort"
  $env:LITTLEVOICE_AI_URL = "http://127.0.0.1:$aiPort"

  $moduleCheck = & $python -c "import importlib.util,sys; names=('faster_whisper','sentence_transformers'); missing=[n for n in names if importlib.util.find_spec(n) is None]; print(','.join(missing)); sys.exit(bool(missing))"
  if ($LASTEXITCODE -ne 0) {
    throw "Python AI dependencies are missing ($moduleCheck). Run ai_service\scripts\setup_windows.ps1 once, then start LittleVoice again."
  }

  $logDir = Join-Path $root '.littlevoice\logs'
  New-Item -ItemType Directory -Force -Path $logDir | Out-Null
  $aiOut = Join-Path $logDir 'ai-service.out.log'
  $aiErr = Join-Path $logDir 'ai-service.err.log'
  $ai = Start-Process -FilePath $python `
    -ArgumentList ('"' + (Join-Path $root 'ai_service\main.py') + '"') `
    -WorkingDirectory $root `
    -RedirectStandardOutput $aiOut `
    -RedirectStandardError $aiErr `
    -PassThru `
    -WindowStyle Hidden
  $aiStarted = $true

  $ready = $false
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    if (Test-AiHealth $aiPort) { $ready = $true; break }
    if ($ai.HasExited) { throw "Local AI service exited. Check $aiErr." }
    Start-Sleep -Milliseconds 500
  }
  if (-not $ready) { throw "Local AI service did not become ready. Check $aiErr." }
  }

  $apiPreferredPort = if ($env:PORT) { [int]$env:PORT } else { 4173 }
  $logDir = Join-Path $root '.littlevoice\logs'
  $appReused = $false
  if ($appReused) {
    $apiPort = $apiPreferredPort
    $url = "http://127.0.0.1:$apiPort"
  } else {
    $nodeModules = Join-Path $appRoot 'node_modules'
    if (-not (Test-Path (Join-Path $nodeModules '.bin\vite.cmd'))) {
      Push-Location $appRoot
      try { & $npmCommand.Source ci; if ($LASTEXITCODE -ne 0) { throw 'npm ci failed.' } }
      finally { Pop-Location }
    }

    Push-Location $appRoot
    try { & $npmCommand.Source run build; if ($LASTEXITCODE -ne 0) { throw 'React production build failed.' } }
    finally { Pop-Location }

    $apiPort = Get-FreePort $apiPreferredPort
    $env:PORT = "$apiPort"
    $env:LITTLEVOICE_AI_PORT = "$aiPort"
    $env:LITTLEVOICE_AI_URL = "http://127.0.0.1:$aiPort"

    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
    $appOut = Join-Path $logDir 'app.out.log'
    $appErr = Join-Path $logDir 'app.err.log'
    $app = Start-Process -FilePath $nodeCommand.Source `
      -ArgumentList 'server/index.mjs' `
      -WorkingDirectory $appRoot `
      -RedirectStandardOutput $appOut `
      -RedirectStandardError $appErr `
      -PassThru `
      -WindowStyle Hidden

    $url = "http://127.0.0.1:$apiPort"
    $ready = $false
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
      try {
        if (Test-LittleVoiceApi $apiPort) { $ready = $true; break }
      } catch { }
      if ($app.HasExited) { throw "LittleVoice server exited. Check $appErr." }
      Start-Sleep -Milliseconds 500
    }
    if (-not $ready) { throw "LittleVoice server did not become ready. Check $appErr." }
  }

  $health = Invoke-RestMethod -Uri "http://127.0.0.1:$aiPort/health" -TimeoutSec 3
  $status = [ordered]@{
    sttState = $health.stt.state
    sttModel = $health.stt.model
    ok = $true
    frontend = $url
    backend = $url
    aiService = "http://127.0.0.1:$aiPort"
    aiPid = if ($ai) { $ai.Id } else { $null }
    appPid = if ($app) { $app.Id } else { $null }
    appReused = $appReused
    logs = $logDir
    storage = $storage
  }
  $status | ConvertTo-Json -Depth 4
  $status | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 (Join-Path $logDir 'run-status.json')
  try { Start-Process $url } catch { Write-Warning "Open LittleVoice at $url." }

  Write-Output ''
  Write-Output "LittleVoice and its local AI service are reachable. Whisper state: $($health.stt.state)."
  Write-Output "Frontend and API: $url"
  Write-Output "Python AI service: $($status.aiService)"
  Write-Output "Logs: $logDir"
  $startedPids = @($status.aiPid, $status.appPid) | Where-Object { $_ }
  if ($startedPids.Count) {
    Write-Output "Stop only processes started by this run: Stop-Process -Id $($startedPids -join ',')"
  } else {
    Write-Output 'Reused already-running services; no external processes were started.'
  }
} catch {
  if ($app -and (Get-Process -Id $app.Id -ErrorAction SilentlyContinue)) {
    Stop-Process -Id $app.Id
  }
  if ($aiStarted -and $ai -and (Get-Process -Id $ai.Id -ErrorAction SilentlyContinue)) {
    Stop-Process -Id $ai.Id
  }
  throw
}
