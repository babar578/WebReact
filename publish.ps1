# Build and publish the React app to the Windows Server IIS folder.
$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$publishDir = Join-Path $projectRoot "..\..\publish\Web Publish"

Write-Host "Building WebReact..." -ForegroundColor Cyan
Push-Location $projectRoot
try {
    npm run publish
    if ($LASTEXITCODE -ne 0) { throw "Build failed with exit code $LASTEXITCODE" }
}
finally {
    Pop-Location
}

Write-Host ""
Write-Host "Published to: $((Resolve-Path $publishDir).Path)" -ForegroundColor Green
Write-Host "Point your IIS site physical path to this folder." -ForegroundColor Yellow
