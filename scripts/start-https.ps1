#Requires -Version 5.1
$ErrorActionPreference = "Continue"
Set-Location (Join-Path $PSScriptRoot "..")

$Port = 8765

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

$busy = Test-PortInUse -P $Port
if ($busy) {
    Write-Host "[orbit] Port $Port in use by $($busy.Name) (PID $($busy.PID))."
    Write-Host "[orbit] Stop it: taskkill /PID $($busy.PID) /F"
    exit 1
}

try {
    pip install cryptography -q 2>$null
} catch {}

python (Join-Path $PWD "scripts\start-https.py")
