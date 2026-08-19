#Requires -Version 5.1
$ErrorActionPreference = "Continue"
Set-Location (Join-Path $PSScriptRoot "..")

$Port = 8765

function Ensure-Certs {
    $gen = Join-Path $PWD "scripts\gen_cert.py"
    Write-Host "[orbit] Generating/updating TLS certificates ..."
    & python $gen
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[orbit] Run: pip install cryptography"
        exit 1
    }
}

function Find-Caddy {
    if (Get-Command caddy -ErrorAction SilentlyContinue) { return "caddy" }
    $local = Join-Path $PWD "tools\caddy\caddy.exe"
    if (Test-Path $local) { return $local }
    return $null
}

function Test-PortInUse {
    param([int]$P)
    $conn = Get-NetTCPConnection -LocalPort $P -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $conn) { return $null }
    $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
    return [PSCustomObject]@{
        PID  = $conn.OwningProcess
        Name = if ($proc) { $proc.ProcessName } else { "unknown" }
    }
}

function Ensure-FirewallRule {
    $name = "Project Orbit $Port"
    $existing = Get-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue
    if (-not $existing) {
        Write-Host "[orbit] Adding inbound firewall rule TCP $Port ..."
        New-NetFirewallRule -DisplayName $name -Direction Inbound -Protocol TCP -LocalPort $Port -Action Allow | Out-Null
    }
}

$caddy = Find-Caddy
if (-not $caddy) {
    Write-Host "[orbit] Caddy not found. Install one of:"
    Write-Host "  winget install CaddyServer.Caddy"
    Write-Host "  Or download: https://github.com/caddyserver/caddy/releases/latest"
    Write-Host "  Put caddy.exe at tools\caddy\caddy.exe"
    exit 1
}

Ensure-Certs

try {
    Ensure-FirewallRule
} catch {
    Write-Host "[orbit] Firewall rule needs admin. Re-run as Administrator if LAN peers cannot connect."
}

$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -ne "WellKnown"
} | Select-Object -First 1).IPAddress

if (-not $ip) { $ip = "<your-LAN-IP>" }

$busy = Test-PortInUse -P $Port
if ($busy) {
    Write-Host "[orbit] Port $Port is already in use by $($busy.Name) (PID $($busy.PID))."
    Write-Host "[orbit] Stop it first, e.g.:  taskkill /PID $($busy.PID) /F"
    Write-Host "[orbit] (Often an old: python -m http.server $Port)"
    exit 1
}

Write-Host ""
Write-Host "[orbit] Caddy: $caddy"
Write-Host "[orbit] LAN:  https://${ip}:$Port/"
Write-Host "[orbit] Local: https://127.0.0.1:$Port/"
Write-Host "[orbit] First visit: trust the self-signed cert (Advanced -> Continue)"
Write-Host ""

& $caddy run --config Caddyfile
