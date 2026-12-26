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
function Get-StorageRoot {
  if ($env:LITTLEVOICE_AI_ROOT) { return $env:LITTLEVOICE_AI_ROOT }
  $drive = $env:LITTLEVOICE_STORAGE_DRIVE
  if (-not $drive) { foreach ($d in @('D:', 'E:', 'C:')) { if (Test-Path -LiteralPath "$d\") { $drive = $d; break } } }
  if ($drive -notmatch ':$') { $drive = "$drive`:" }
  return Join-Path $drive "LittleVoiceAI"
}
$storage = Get-StorageRoot
if (-not $env:LITTLEVOICE_AI_MODELS_DIR) { $env:LITTLEVOICE_AI_MODELS_DIR = Join-Path $storage "models" }
if (-not $env:LITTLEVOICE_AI_CACHE_DIR) { $env:LITTLEVOICE_AI_CACHE_DIR = Join-Path $storage "cache" }
if (-not $env:LITTLEVOICE_AI_MEDIA_DIR) { $env:LITTLEVOICE_AI_MEDIA_DIR = Join-Path $storage "media" }
$venv = if ($env:LITTLEVOICE_AI_VENV) { $env:LITTLEVOICE_AI_VENV } else { Join-Path $storage "venv" }
$python = Join-Path $venv "Scripts\python.exe"
if (-not (Test-Path -LiteralPath $python)) { $python = if ($env:LITTLEVOICE_AI_PYTHON) { $env:LITTLEVOICE_AI_PYTHON } else { "python" } }
New-Item -ItemType Directory -Force -Path $env:LITTLEVOICE_AI_MODELS_DIR,$env:LITTLEVOICE_AI_CACHE_DIR,$env:LITTLEVOICE_AI_MEDIA_DIR | Out-Null
& $python (Join-Path $root 'ai_service/main.py')
