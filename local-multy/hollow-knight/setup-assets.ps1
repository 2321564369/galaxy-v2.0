param(
 [Parameter(Mandatory=$true)]
 [string]$Source
)
$ErrorActionPreference = "Stop"
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$targetPath = $PSScriptRoot
$required = @("Build\hktruffled.loader.js","Build\hktruffled.framework.js")
foreach ($item in $required) {
 if (-not (Test-Path -LiteralPath (Join-Path $sourcePath $item) -PathType Leaf)) { throw "Missing required file: $item" }
}
$dataParts = 1..45 | ForEach-Object { "Build\hktruffled.data.part$_" }
$wasmParts = 1..2 | ForEach-Object { "Build\hktruffled.wasm.part$_" }
$missing = @()
foreach ($item in ($dataParts + $wasmParts)) {
 if (-not (Test-Path -LiteralPath (Join-Path $sourcePath $item) -PathType Leaf)) { $missing += $item }
}
if ($missing.Count -gt 0) {
 Write-Host "Source build does not match the expected split files:" -ForegroundColor Yellow
 $missing | ForEach-Object { Write-Host "  $_" }
 throw "Copy cancelled; no partial asset installation was performed."
}
Write-Host "Copying Unity Build folder..." -ForegroundColor Cyan
if (Test-Path (Join-Path $targetPath "Build")) { Remove-Item (Join-Path $targetPath "Build") -Recurse -Force }
Copy-Item (Join-Path $sourcePath "Build") (Join-Path $targetPath "Build") -Recurse
$stream = Join-Path $sourcePath "StreamingAssets"
if (Test-Path -LiteralPath $stream -PathType Container) {
 if (Test-Path (Join-Path $targetPath "StreamingAssets")) { Remove-Item (Join-Path $targetPath "StreamingAssets") -Recurse -Force }
 Copy-Item $stream (Join-Path $targetPath "StreamingAssets") -Recurse
} else { Write-Warning "No StreamingAssets folder found in source." }
Get-ChildItem -LiteralPath $sourcePath -File -Filter "sharedassets*.resource" | ForEach-Object { Copy-Item $_.FullName $targetPath -Force }
Write-Host "Asset copy complete." -ForegroundColor Green
Write-Host "Next: serve this folder over HTTP/HTTPS and open index.html."
