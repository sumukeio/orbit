@echo off
setlocal
cd /d "%~dp0.."

set "PORT=8765"
set "CADDY="

where caddy >nul 2>&1 && set "CADDY=caddy"
if not defined CADDY if exist "tools\caddy\caddy.exe" set "CADDY=tools\caddy\caddy.exe"

if not defined CADDY (
  echo [orbit] 未找到 Caddy。任选一种安装方式:
  echo   1^) winget install CaddyServer.Caddy
  echo   2^) 下载 https://github.com/caddyserver/caddy/releases
  echo      解压 caddy.exe 到 tools\caddy\caddy.exe
  exit /b 1
)

echo [orbit] HTTPS 内网发布  https://^<本机IP^>:%PORT%/
echo [orbit] 本机调试      https://127.0.0.1:%PORT%/
echo [orbit] 首次访问需在浏览器信任自签证书（高级 - 继续访问）
echo.
"%CADDY%" run --config Caddyfile
