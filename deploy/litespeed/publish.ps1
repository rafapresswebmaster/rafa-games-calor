param(
    [string]$SshAlias = 'rafa-pomodoro'
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$app = Join-Path $PSScriptRoot '../../app'
$destination = "${SshAlias}:games/calor/app"

if ($env:VITE_GA_ID -cnotmatch '^G-[A-Z0-9]+$') {
    throw 'Set VITE_GA_ID before publishing.'
}

function Invoke-Checked {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Program exited with code $LASTEXITCODE."
    }
}

Invoke-Checked npm.cmd @('--prefix', $app, 'run', 'build', '--', '--base', '/calor/app/')
$dist = Join-Path $app 'dist'
$assets = @(Get-ChildItem (Join-Path $dist 'assets') -File | Select-Object -ExpandProperty FullName)
$public = @(Get-ChildItem $dist -File | Where-Object Name -ne 'index.html' | Select-Object -ExpandProperty FullName)

Invoke-Checked ssh (@('-o', 'BatchMode=yes', $SshAlias, 'mkdir -p ~/games/calor/app/assets && chmod 755 ~/games/calor/app ~/games/calor/app/assets'))
Invoke-Checked scp (@('-o', 'BatchMode=yes') + $assets + "$destination/assets/")
Invoke-Checked scp (@('-o', 'BatchMode=yes') + $public + "$destination/")
Invoke-Checked scp @('-o', 'BatchMode=yes', (Join-Path $dist 'index.html'), "$destination/index.next.html")
Invoke-Checked scp @('-o', 'BatchMode=yes', (Join-Path $PSScriptRoot 'index.php'), "$destination/index.next.php")
Invoke-Checked scp @('-o', 'BatchMode=yes', (Join-Path $PSScriptRoot '.htaccess'), "$destination/.htaccess.next")
Invoke-Checked ssh @('-o', 'BatchMode=yes', $SshAlias, 'cd ~/games/calor/app && php -l index.next.php && chmod 644 assets/* *.png *.jpg index.next.html index.next.php .htaccess.next && mv index.next.html index.html && mv index.next.php index.php && mv .htaccess.next .htaccess')
