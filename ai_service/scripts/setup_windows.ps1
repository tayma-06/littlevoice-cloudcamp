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
  if (-not $drive) {
    foreach ($d in @('D:', 'E:', 'C:')) { if (Test-Path -LiteralPath "$d\") { $drive = $d; break } }
  }
  if ($drive -notmatch ':$') { $drive = "$drive`:" }
  return Join-Path $drive "LittleVoiceAI"
}
$storage = Get-StorageRoot
$models = if ($env:LITTLEVOICE_AI_MODELS_DIR) { $env:LITTLEVOICE_AI_MODELS_DIR } else { Join-Path $storage "models" }
$cache = if ($env:LITTLEVOICE_AI_CACHE_DIR) { $env:LITTLEVOICE_AI_CACHE_DIR } else { Join-Path $storage "cache" }
$media = if ($env:LITTLEVOICE_AI_MEDIA_DIR) { $env:LITTLEVOICE_AI_MEDIA_DIR } else { Join-Path $storage "media" }
$venv = if ($env:LITTLEVOICE_AI_VENV) { $env:LITTLEVOICE_AI_VENV } else { Join-Path $storage "venv" }
New-Item -ItemType Directory -Force -Path $models,$cache,$media | Out-Null
$env:PIP_CACHE_DIR = Join-Path $cache "pip"
$env:HF_HOME = Join-Path $cache "huggingface"
$env:TORCH_HOME = Join-Path $cache "torch"
$env:TMP = Join-Path $cache "tmp"
$env:TEMP = $env:TMP
New-Item -ItemType Directory -Force -Path $env:PIP_CACHE_DIR,$env:TMP | Out-Null
$python = if ($env:LITTLEVOICE_AI_PYTHON) { $env:LITTLEVOICE_AI_PYTHON } else { "python" }
if (-not (Test-Path -LiteralPath $venv)) {
  & $python -m venv $venv
}
$venvPython = Join-Path $venv "Scripts\python.exe"
& $venvPython -m pip install --upgrade pip
& $venvPython -m pip install --upgrade faster-whisper "av<19" edge-tts sentence-transformers
Write-Output "LittleVoice AI environment ready."
Write-Output "Storage: $storage"
Write-Output "Models:  $models"
Write-Output "Cache:   $cache"
Write-Output "Media:   $media"
Write-Output "Venv:    $venv"
