$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$envFile = Join-Path $root ".env"
if (Test-Path -LiteralPath $envFile) {
  Get-Content -LiteralPath $envFile | ForEach-Object {
    if ($_ -match '^\s*#' -or $_ -notmatch '=') { return }
    $name,$value = $_ -split '=',2
    $name = $name.Trim()
    if ($name -and -not (Get-Item -Path "Env:$name" -ErrorAction SilentlyContinue)) {
      [Environment]::SetEnvironmentVariable($name, $value.Trim())
    }
  }
}
$storage = if ($env:LITTLEVOICE_AI_ROOT) { $env:LITTLEVOICE_AI_ROOT } elseif ($env:LITTLEVOICE_STORAGE_DRIVE) { Join-Path ($env:LITTLEVOICE_STORAGE_DRIVE.TrimEnd(':') + ':') 'LittleVoiceAI' } elseif (Test-Path 'D:\') { 'D:\LittleVoiceAI' } elseif (Test-Path 'E:\') { 'E:\LittleVoiceAI' } else { 'C:\LittleVoiceAI' }
$venv = if ($env:LITTLEVOICE_AI_VENV) { $env:LITTLEVOICE_AI_VENV } else { Join-Path $storage 'venv' }
$python = Join-Path $venv 'Scripts\python.exe'
if (-not (Test-Path -LiteralPath $python)) { $python = if ($env:LITTLEVOICE_AI_PYTHON) { $env:LITTLEVOICE_AI_PYTHON } else { 'python' } }
$node = if (Get-Command node -ErrorAction SilentlyContinue) { (Get-Command node).Source } else { 'node-missing' }
$aiUrl = if ($env:LITTLEVOICE_AI_URL) { $env:LITTLEVOICE_AI_URL } else { 'http://127.0.0.1:4310' }
$health = $null
try { $health = Invoke-RestMethod -Uri "$aiUrl/health" -Method Get -TimeoutSec 3 } catch { $health = @{ ok=$false; error=$_.Exception.Message } }
$report = [ordered]@{
  ok = $true
  node = $node
  python = $python
  storageRoot = $storage
  aiUrl = $aiUrl
  noPaidApis = ($env:LITTLEVOICE_NO_PAID_APIS -eq '1')
  env = [ordered]@{
    LLM_PROVIDER = $env:LLM_PROVIDER
    LLM_MODEL = $env:LLM_MODEL
    STT_PROVIDER = $env:STT_PROVIDER
    STT_MODEL = $env:STT_MODEL
    TTS_PROVIDER = $env:TTS_PROVIDER
    TTS_VOICE_BN = $env:TTS_VOICE_BN
    TTS_VOICE_EN = $env:TTS_VOICE_EN
    EMBEDDING_PROVIDER = $env:EMBEDDING_PROVIDER
    EMBEDDING_MODEL = $env:EMBEDDING_MODEL
    GEMINI_API_KEY = if ($env:GEMINI_API_KEY) { '[set]' } else { '[missing]' }
  }
  aiHealth = $health
}
$report | ConvertTo-Json -Depth 6
