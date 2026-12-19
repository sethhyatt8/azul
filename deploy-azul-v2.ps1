# deploy-azul-v2.ps1 - build, stage, push polish-v2, back up + upload to gluon, verify.
# Non-interactive, Windows PowerShell 5.1, stops on errors. Coordinator runs this; do not run the upload/push parts casually.
$ErrorActionPreference = 'Stop'

function Invoke-Checked($File, $ArgsList, $What) {
    & $File @ArgsList
    if ($LASTEXITCODE -ne 0) { throw "$What failed with exit code $LASTEXITCODE" }
}

$Repo = $PSScriptRoot
Set-Location $Repo

# Safety: only ever deploy from polish-v2, never main.
$Branch = (git branch --show-current).Trim()
if ($Branch -ne 'polish-v2') { throw "Refusing to deploy from branch '$Branch' (expected polish-v2)." }

$Stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$Stage = Join-Path $env:TEMP "azul-stage-$Stamp"
$AppStage = Join-Path $Stage '_app'
New-Item -ItemType Directory -Force -Path $AppStage | Out-Null
Write-Host "Staging folder: $Stage"

# a. Build and stage _app from dist (+ hub preview image).
Invoke-Checked 'npm' @('run', 'build') 'npm run build'
Copy-Item -Path (Join-Path $Repo 'dist\*') -Destination $AppStage -Recurse -Force
$PreviewSrc = Join-Path $Repo 'screenshots\compact-1440.png'
if (-not (Test-Path $PreviewSrc)) { $PreviewSrc = Join-Path $Repo 'screenshots\desktop.png' }
Copy-Item $PreviewSrc (Join-Path $AppStage 'preview.png') -Force
# The .azul-bar preview-bar rules now live in the source CSS; fail loudly if a build ever drops them.
$Css = Get-ChildItem (Join-Path $AppStage 'assets\*.css') | Select-Object -First 1
if (-not $Css -or -not (Select-String -Path $Css.FullName -Pattern '\.azul-bar' -Quiet)) {
    throw 'Staged CSS is missing the .azul-bar rules; add them to src/App.css before deploying.'
}
Write-Host "Staged _app from dist (preview.png from $PreviewSrc). index.php/asset.php/.htaccess are left as deployed; hashed assets are discovered from _app/index.html."

# b. Push polish-v2 only.
Invoke-Checked 'git' @('push', 'origin', 'polish-v2') 'git push origin polish-v2'
Write-Host 'Pushed polish-v2 (main untouched).'

# Remote helper script (uploaded and run with bash, to avoid PowerShell quoting traps).
$RemoteDir = 'domains/tiny-darkgoldenrod-caribou-43.hostingersite.com/public_html/projects/azul'
$BackupRel = "briefing-backups/azul-before-compact-$Stamp"
$ShPath = Join-Path $Stage 'remote-azul.sh'
$Sh = @"
#!/usr/bin/env bash
set -euo pipefail
cd ~
mkdir -p briefing-backups
cp -a "$RemoteDir" "$BackupRel"
echo "BACKUP_PATH=~/$BackupRel"
mkdir -p "$RemoteDir/_app"
"@
Set-Content -Path $ShPath -Value $Sh -Encoding ascii

# c. Back up the live folder on gluon and print the path.
Invoke-Checked 'scp' @($ShPath, 'gluon:remote-azul.sh') 'scp remote script'
Invoke-Checked 'ssh' @('gluon', 'bash ~/remote-azul.sh') 'remote backup'

# d. Upload the staged _app (PHP guard files are not touched).
Invoke-Checked 'scp' @('-r', $AppStage, "gluon:$RemoteDir/") 'scp _app upload'
Invoke-Checked 'ssh' @('gluon', "find $RemoteDir/_app -type d -exec chmod 755 {} +; find $RemoteDir/_app -type f -exec chmod 644 {} +") 'remote chmod'

# e. Syntax-check the deployed PHP and confirm signed-out visitors are redirected to login.
$Php = & ssh gluon "php -l $RemoteDir/index.php; php -l $RemoteDir/asset.php"
if ($LASTEXITCODE -ne 0) { throw 'php -l failed on gluon.' }
$Php | ForEach-Object { Write-Host $_ }

$Url = 'https://tiny-darkgoldenrod-caribou-43.hostingersite.com/projects/azul/'
$CurlOut = & curl.exe -s -o NUL -w '%{http_code} %{redirect_url}' $Url
if ($LASTEXITCODE -ne 0) { throw 'curl check failed.' }
Write-Host "Signed-out check: $CurlOut"
$Parts = $CurlOut -split ' ', 2
$Ok = ($Parts[0] -eq '302') -and ($Parts.Count -gt 1) -and ($Parts[1] -like '*/login.php*')

Write-Host ''
if ($Ok) {
    Write-Host "PASS: backup at ~/$BackupRel, _app uploaded, php -l OK, signed-out $Url returns 302 to /login.php."
} else {
    Write-Host "FAIL: expected '302 .../login.php', got '$CurlOut'. Backup is at ~/$BackupRel; the previous live folder can be restored from there."
    exit 1
}
