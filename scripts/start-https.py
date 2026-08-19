#!/usr/bin/env python3
"""HTTPS static server for Project Orbit (fallback when Caddy TLS fails)."""

from __future__ import annotations

import http.server
import os
import socket
import socketserver
import ssl
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = 8765


def ensure_certs() -> None:
    cert = ROOT / "certs" / "cert.pem"
    if cert.exists():
        return
    subprocess.check_call([sys.executable, str(ROOT / "scripts" / "gen_cert.py")])


def lan_ip() -> str:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def main() -> None:
    os.chdir(ROOT)
    ensure_certs()
    cert = ROOT / "certs" / "cert.pem"
    key = ROOT / "certs" / "key.pem"
    ip = lan_ip()

    handler = http.server.SimpleHTTPRequestHandler
    httpd = socketserver.ThreadingTCPServer(("0.0.0.0", PORT), handler)
    httpd.allow_reuse_address = True
    httpd.daemon_threads = True

    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    ctx.load_cert_chain(certfile=cert, keyfile=key)
    httpd.socket = ctx.wrap_socket(httpd.socket, server_side=True)

    print(f"[orbit] Python HTTPS on 0.0.0.0:{PORT}")
    print(f"[orbit] Local: https://127.0.0.1:{PORT}/")
    print(f"[orbit] LAN:   https://{ip}:{PORT}/")
    print("[orbit] First visit: trust self-signed cert (Advanced -> Continue)")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[orbit] stopped")


if __name__ == "__main__":
    main()
