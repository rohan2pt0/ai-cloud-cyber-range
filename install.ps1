# SecuRAX installer for Windows 10 and 11. Doc 75 has the details.
#
#   Invoke-WebRequest https://github.com/{{REPO_SLUG}}/releases/latest/download/install.ps1 -OutFile install.ps1
#   notepad install.ps1                       # read it first: it is short
#   powershell -ExecutionPolicy Bypass -File install.ps1            # rolling channel (main)
#   powershell -ExecutionPolicy Bypass -File install.ps1 -Stable    # newest release
#
# SecuRAX runs inside WSL (Ubuntu on Windows). This script sizes WSL's memory from the PC (only when there is no .wslconfig),
# installs WSL and Ubuntu when missing (run as Administrator; one restart), creates the Ubuntu user itself,
# installs Docker Engine there (no Docker Desktop), then runs install.sh inside Ubuntu, which turns HTTPS on, starts the estate and opens the Command Center.
param([switch]$Stable, [string]$Version = "")
$ErrorActionPreference = "Stop"

# A log of this run, and a window that never closes on an error before it can be read.
$LogDir = if ($env:LOCALAPPDATA) { Join-Path $env:LOCALAPPDATA "SecuRAX" } else { Join-Path $env:TEMP "SecuRAX" }
$Log = Join-Path $LogDir "last-run.log"
try { New-Item -ItemType Directory -Force -Path $LogDir | Out-Null; "SecuRAX installer log. Started $(Get-Date -Format s)" | Set-Content -Path $Log -Encoding ascii } catch { $Log = $null }
function Note($t) { if ($Log) { try { Add-Content -Path $Log -Value $t -Encoding ascii } catch {} } }
function Stop-Here($why, $next, [int]$code = 1) {
  Write-Host ""
  Write-Host "  $why" -ForegroundColor Red
  Write-Host "  Next step:  $next" -ForegroundColor Yellow
  if ($Log) { Write-Host "  A log of this run:  $Log" }
  Note "FAILED: $why"; Note "Next step: $next"
  # started by a double-click or "Run with PowerShell": keep the window open until the person has read it
  if ([Environment]::UserInteractive -and -not [Console]::IsInputRedirected) { Read-Host "  Press Enter to close" | Out-Null }
  exit $code
}
trap { Stop-Here "The installer stopped: $($_.Exception.Message)" "copy this window's text into the chat, or run the same command again." }
$Repo = if ($env:SECURAX_REPO) { $env:SECURAX_REPO } else { "{{REPO_SLUG}}" }
if ($Repo -like "*{{*") {
  $brand = Join-Path $PSScriptRoot "brand.env"
  if (Test-Path $brand) { $Repo = ((Get-Content $brand | Where-Object { $_ -like "REPO_SLUG=*" }) -replace "^REPO_SLUG=", "") | Select-Object -First 1 }
  if (-not $Repo -or $Repo -like "*{{*") { Stop-Here "This copy of the installer does not know where SecuRAX lives (brand.env is not next to it)." "download install.ps1 from the Releases page, or run it from inside the SecuRAX folder." }
}

function Say($t) { Write-Host $t -ForegroundColor Cyan; Note $t }

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

# 1) Memory for WSL, sized from this PC (was a copy-paste step): only written when there is no .wslconfig yet
$wslcfg = Join-Path $env:USERPROFILE ".wslconfig"
if (-not (Test-Path $wslcfg)) {
  $gb   = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
  $mem  = if ($gb -ge 14) { 10 } elseif ($gb -ge 11) { 6 } else { 3 }
  $swap = if ($gb -ge 14) { 6 } else { 8 }
  "[wsl2]`nmemory=${mem}GB`nswap=${swap}GB`n" | Set-Content -Path $wslcfg -Encoding ascii
  Say "This PC has $gb GB: SecuRAX gets ${mem}GB, with ${swap}GB of swap (Windows keeps the rest)."
}

# 2) WSL and Ubuntu: installed for you when missing (one restart), then run this same command again
$env:WSL_UTF8 = "1"
$distro = $null
if (Get-Command wsl -ErrorAction SilentlyContinue) {
  # older Windows prints this list as UTF-16 whatever WSL_UTF8 says: drop the NUL characters before reading a name
  $distro = (wsl -l -q 2>$null) | ForEach-Object { ($_ -replace "`0", "").Trim() } | Where-Object { $_ -and $_ -notlike "docker-desktop*" } | Select-Object -First 1
}
# with no distribution, "wsl -l -q" prints a sentence, not a name: only trust a name that really starts
if ($distro) { wsl -d $distro -u root -e true 2>$null | Out-Null; if ($LASTEXITCODE -ne 0) { Note "Not a working distribution: $distro"; $distro = $null } }
if (-not $distro) {
  if (-not $admin) { Stop-Here "Ubuntu (WSL) is needed, and installing it needs an Administrator window." "right-click Start, choose Terminal (Admin) or PowerShell (Admin), and run this same command again." }
  Say "Installing Ubuntu (WSL)."
  # --no-launch: Ubuntu does not open its own first-run questions; the user is created below
  wsl --install -d Ubuntu --no-launch
  if ($LASTEXITCODE -ne 0) { Stop-Here "Windows could not install Ubuntu (code $LASTEXITCODE)." "restart Windows, then run this same command again." $LASTEXITCODE }
  # the Store package of Ubuntu is only registered by its first launch: do that as root, with no questions
  if (Get-Command ubuntu -ErrorAction SilentlyContinue) { ubuntu install --root | Out-Null }
  wsl -d Ubuntu -u root -e true | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Say "Restart Windows, then run this same command again. It carries on from where it stopped."
    exit 0
  }
  $distro = "Ubuntu"
}

# 3) The Ubuntu user, made for you: named after the Windows account, with no password (the account is locked for
#    passwords, so there is nothing to show or store). Root steps run from here with "wsl -u root".
$uid0 = (wsl -d $distro -e id -u)
if ("$uid0".Trim() -eq "0") {
  $name = ("$(wsl -d $distro -u root -e getent passwd 1000)" -split ":")[0]
  if (-not $name) {
    $name = ($env:USERNAME.ToLowerInvariant() -replace "[^a-z0-9]", "") -replace "^[0-9]+", ""
    if ($name.Length -gt 30) { $name = $name.Substring(0, 30) }
    if (-not $name) { $name = "securax" }
    wsl -d $distro -u root -e getent group $name | Out-Null
    if ($LASTEXITCODE -eq 0) { $name = "sx$name" }
    wsl -d $distro -u root -e useradd --create-home --shell /bin/bash --groups sudo $name
    if ($LASTEXITCODE -ne 0) { Stop-Here "The Ubuntu user $name could not be created." "run this same command again; if it stops here again, copy this window into the chat." }
  }
  wsl -d $distro -u root -e bash -c "grep -qs '^default=' /etc/wsl.conf || printf '\n[user]\ndefault=$name\n' >> /etc/wsl.conf"
  wsl --terminate $distro | Out-Null
  Say "Ubuntu user: $name (made for you)."
}
$name = "$(wsl -d $distro -e id -un)".Trim()
# a locked password means sudo cannot ask for one: install Docker as root from here instead
if ("$(wsl -d $distro -u root -e passwd -S $name)" -match "^\S+ L ") {
  # Nothing downloaded is run as root: these are the steps of 'install.sh --docker', written out here.
  # No double quotes inside these scripts: Windows PowerShell drops them on the way to wsl.
  $dockerPrep = @'
set -e
. /etc/os-release
case $ID in ubuntu|debian) ;; *) echo 'Automatic Docker install supports Ubuntu and Debian only.'; exit 1 ;; esac
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg >/dev/null
'@
  # the signing key is downloaded as the ordinary user; root trusts it only if its fingerprint is Docker's
  $dockerKey = @'
. /etc/os-release && curl -fsSL https://download.docker.com/linux/$ID/gpg -o ~/securax-docker.asc
'@
  $dockerInstall = @'
set -e
. /etc/os-release
export DEBIAN_FRONTEND=noninteractive
install -m 0755 -d /etc/apt/keyrings
k=/etc/apt/keyrings/docker.asc
install -m 0644 $(getent passwd $1 | cut -d: -f6)/securax-docker.asc $k.new
[ $(gpg --show-keys --with-colons $k.new | grep -c '^pub:') = 1 ]
gpg --show-keys --with-colons $k.new | grep -q '^fpr:::::::::9DC858229FC7DD38854AE2D88D81803C0EBFCD88:' || { echo 'The Docker signing key is not the expected one.'; exit 1; }
mv $k.new $k
echo deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$ID $VERSION_CODENAME stable > /etc/apt/sources.list.d/docker.list
apt-get update -qq
# judged by the result: without systemd the package's start-up step fails though Docker is installed
apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin >/dev/null || true
command -v docker >/dev/null && docker compose version >/dev/null
getent group docker >/dev/null || groupadd docker
usermod -aG docker $1
systemctl enable --now docker >/dev/null 2>&1 || service docker start >/dev/null 2>&1 || true
grep -qs '^systemd=true' /etc/wsl.conf || printf '[boot]\nsystemd=true\n' >> /etc/wsl.conf
'@
  Say "Installing Docker Engine inside $distro, from Docker's own signed repository (the steps of install.sh --docker, written out here)."
  $dockerPrep = $dockerPrep -replace "`r", ""
  wsl -d $distro -u root -e bash -lc $dockerPrep
  if ($LASTEXITCODE -eq 0) { wsl -d $distro -e bash -lc ($dockerKey -replace "`r", "") }
  if ($LASTEXITCODE -eq 0) { $dockerInstall = $dockerInstall -replace "`r", ""; wsl -d $distro -u root -e bash -lc $dockerInstall securax $name }
  if ($LASTEXITCODE -ne 0) { Stop-Here "Docker did not install inside $distro. The message above says why." "run this same command again: it carries on from where it stopped." $LASTEXITCODE }
  wsl --terminate $distro | Out-Null
  Say "To use sudo yourself later, set a password once:  wsl -d $distro -u root passwd $name"
}

Say "SecuRAX installer: installing inside $distro (the fast WSL disk, not C:)"
$opt = if ($Version) { "--version $Version" } elseif ($Stable) { "--stable" } else { "" }
# install.sh from main: it has no version-specific logic, and main exists before the first release is tagged
$cmd = "cd ~ && curl -fsSLO https://raw.githubusercontent.com/$Repo/main/install.sh && SECURAX_REPO=$Repo bash install.sh $opt"
wsl -d $distro -e bash -lc $cmd
if ($LASTEXITCODE -ne 0) { Stop-Here "The install inside $distro stopped (code $LASTEXITCODE). The message above says why." "fix what it names and run this same command again: it carries on from where it stopped." $LASTEXITCODE }
Say ""
Say "Done. Docker Engine runs inside $distro (no Docker Desktop needed). Daily: open Ubuntu and type  securax up"
