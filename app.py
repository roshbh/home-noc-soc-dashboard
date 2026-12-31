#!/usr/bin/env python3
"""
Roshan's Home NOC / SOC Dashboard
---------------------------------
A dependency-free Python + JavaScript dashboard for learning how a home
network works: live status, world latency probes, devices seen in the ARP
cache, security status, speed test, traceroute, Learn mode, and an
incident-response drill.

Run:  python app.py
Open: http://127.0.0.1:8765

Safety notes
- Binds to 127.0.0.1 (this computer only) by default.
- Use --host 0.0.0.0 only on a trusted home network, e.g. to show it on a TV.
- Device discovery only reads your computer's existing ARP cache.
  It does not port-scan your neighbours or your ISP.
- Speed test and traceroute run only when you click their buttons.
- Get IT permission before using anything like this on a work network.
"""

from __future__ import annotations

import argparse
import ipaddress
import json
import platform
import re
import shutil
import socket
import ssl
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
DATA_DIR = ROOT / "data"
KNOWN_DEVICES_FILE = DATA_DIR / "known_devices.json"
DEVICE_NAMES_FILE = DATA_DIR / "device_names.json"
LATENCY_HISTORY_FILE = DATA_DIR / "latency_history.json"
SYSTEM = platform.system().lower()  # windows / darwin / linux

# Device-name edits are accepted from this computer only, unless the user
# explicitly passes --allow-remote-edits (e.g. naming devices from a phone
# while the dashboard is shown on the home network).
ALLOW_REMOTE_EDITS = False
_HISTORY_LOCK = threading.Lock()
HISTORY_MAX_AGE_SECONDS = 24 * 60 * 60
HISTORY_MAX_POINTS = 2000

# Regional AWS endpoints make decent, stable TCP latency probes.
# x/y are percentages for placing dots on the dashboard's world map.
PROBES = [
    {"city": "N. Virginia", "host": "ec2.us-east-1.amazonaws.com", "x": 27, "y": 38},
    {"city": "London", "host": "ec2.eu-west-2.amazonaws.com", "x": 49, "y": 29},
    {"city": "Frankfurt", "host": "ec2.eu-central-1.amazonaws.com", "x": 52, "y": 31},
    {"city": "Mumbai", "host": "ec2.ap-south-1.amazonaws.com", "x": 68, "y": 48},
    {"city": "Singapore", "host": "ec2.ap-southeast-1.amazonaws.com", "x": 76, "y": 61},
    {"city": "Sydney", "host": "ec2.ap-southeast-2.amazonaws.com", "x": 88, "y": 78},
]

TRACEROUTE_TARGETS = {
    "google": "google.com",
    "cloudflare": "1.1.1.1",
    "quad9": "9.9.9.9",
}


def run(cmd: list[str], timeout: int = 8) -> str:
    """Run a read-only system command and return its text, or '' on failure."""
    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=timeout,
            errors="replace",
            creationflags=subprocess.CREATE_NO_WINDOW if SYSTEM == "windows" else 0,
        )
        return (result.stdout or "") + (result.stderr or "")
    except Exception:
        return ""


def tcp_latency_ms(host: str, port: int = 443, timeout: float = 2.5):
    """Time a TCP connection. This measures reachability + round-trip delay."""
    start = time.perf_counter()
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return round((time.perf_counter() - start) * 1000)
    except OSError:
        return None


def local_ip() -> str:
    """Ask the OS which local address it would use to reach the internet."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return "unknown"
    finally:
        sock.close()


def gateway_and_dns() -> tuple[str, list[str]]:
    gateway, dns = "unknown", []
    if SYSTEM == "windows":
        out = run(["ipconfig", "/all"])
        gateways = re.findall(r"Default Gateway[.\s]*:\s*(\d+\.\d+\.\d+\.\d+)", out)
        dns = re.findall(r"DNS Servers[.\s]*:\s*(\d+\.\d+\.\d+\.\d+)", out)
        gateway = gateways[0] if gateways else gateway
    elif SYSTEM == "darwin":
        out = run(["route", "-n", "get", "default"])
        match = re.search(r"gateway:\s*(\S+)", out)
        gateway = match.group(1) if match else gateway
        dns_out = run(["scutil", "--dns"])
        dns = re.findall(r"nameserver\[\d+\]\s*:\s*(\d+\.\d+\.\d+\.\d+)", dns_out)
    else:  # linux
        out = run(["ip", "route", "show", "default"])
        match = re.search(r"default via (\d+\.\d+\.\d+\.\d+)", out)
        gateway = match.group(1) if match else gateway
        try:
            resolv = Path("/etc/resolv.conf").read_text(errors="replace")
            dns = re.findall(r"^nameserver\s+(\d+\.\d+\.\d+\.\d+)", resolv, re.M)
        except OSError:
            pass
    # De-duplicate, keep order, cap the list.
    return gateway, list(dict.fromkeys(dns))[:4]


def parse_arp(text: str) -> list[dict]:
    """Extract IP/MAC pairs from `arp -a` output on Windows/macOS/Linux."""
    devices, seen = [], set()
    pattern = re.compile(
        r"(\d{1,3}(?:\.\d{1,3}){3})\D{0,30}?"
        r"([0-9a-fA-F]{2}(?:[-:][0-9a-fA-F]{2}){5})"
    )
    for ip, mac in pattern.findall(text):
        mac = mac.replace("-", ":").lower()
        try:
            addr = ipaddress.ip_address(ip)
        except ValueError:
            continue
        if addr.is_multicast or ip.endswith(".255") or mac in seen:
            continue
        if mac in {"ff:ff:ff:ff:ff:ff", "00:00:00:00:00:00"}:
            continue
        seen.add(mac)
        devices.append({"ip": ip, "mac": mac})
    return sorted(devices, key=lambda d: tuple(int(p) for p in d["ip"].split(".")))


MAC_RE = re.compile(r"^[0-9a-f]{2}(?::[0-9a-f]{2}){5}$")


def normalize_mac(mac: str) -> str:
    """Return a lowercase colon MAC address, or '' if it is not a valid MAC."""
    mac = str(mac or "").strip().lower().replace("-", ":")
    return mac if MAC_RE.match(mac) else ""


def clean_device_name(name: str) -> str:
    """Trim a user-supplied device name to a safe, displayable label."""
    name = re.sub(r"\s+", " ", str(name or "")).strip()
    return name[:40]


def load_json_file(path: Path, default):
    try:
        return json.loads(path.read_text())
    except (OSError, json.JSONDecodeError):
        return default


def save_json_file(path: Path, payload) -> None:
    DATA_DIR.mkdir(exist_ok=True)
    path.write_text(json.dumps(payload, indent=2))


def device_names() -> dict:
    names = load_json_file(DEVICE_NAMES_FILE, {})
    return names if isinstance(names, dict) else {}


def set_device_name(mac: str, name: str, trusted: bool) -> dict:
    """Save (or clear, when name is empty) a friendly name for a device."""
    mac = normalize_mac(mac)
    if not mac:
        raise ValueError("invalid MAC address")
    name = clean_device_name(name)
    names = device_names()
    if name or trusted:
        names[mac] = {
            "name": name,
            "trusted": bool(trusted),
            "updated": datetime.now(timezone.utc).isoformat(),
        }
    else:
        names.pop(mac, None)
    save_json_file(DEVICE_NAMES_FILE, names)
    return {"mac": mac, "name": name, "trusted": bool(trusted)}


def devices_with_alerts() -> list[dict]:
    devices = parse_arp(run(["arp", "-a"]))
    DATA_DIR.mkdir(exist_ok=True)
    first_run = not KNOWN_DEVICES_FILE.exists()
    known: dict = {}
    if not first_run:
        try:
            known = json.loads(KNOWN_DEVICES_FILE.read_text())
        except (OSError, json.JSONDecodeError):
            known = {}
    now = datetime.now(timezone.utc).isoformat()
    names = device_names()
    for device in devices:
        mac = device["mac"]
        saved = names.get(mac, {})
        device["name"] = clean_device_name(saved.get("name", ""))
        device["trusted"] = bool(saved.get("trusted", False))
        # A named/trusted device is known to the owner, so never flag it NEW.
        device["is_new"] = (mac not in known) and not first_run and not device["trusted"]
        device["first_seen"] = known.get(mac, {}).get("first_seen", now)
        known[mac] = {"ip": device["ip"], "first_seen": device["first_seen"], "last_seen": now}
    try:
        KNOWN_DEVICES_FILE.write_text(json.dumps(known, indent=2))
    except OSError:
        pass
    return devices


def security_status() -> dict:
    """Best-effort firewall / antivirus status. 'Unknown' is an honest answer."""
    if SYSTEM == "windows":
        fw = run(
            ["powershell", "-NoProfile", "-Command",
             "(Get-NetFirewallProfile | Select-Object -ExpandProperty Enabled) -join ','"],
            timeout=12,
        ).strip()
        av = run(
            ["powershell", "-NoProfile", "-Command",
             "(Get-MpComputerStatus).AntivirusEnabled"],
            timeout=12,
        ).strip()
        return {
            "firewall": "On" if "True" in fw else ("Off" if "False" in fw else "Unknown"),
            "antivirus": "On" if av.lower().startswith("true") else
                         ("Off" if av.lower().startswith("false") else "Unknown"),
        }
    if SYSTEM == "darwin":
        out = run(["/usr/libexec/ApplicationFirewall/socketfilterfw", "--getglobalstate"])
        return {
            "firewall": "On" if "enabled" in out.lower() else "Unknown",
            "antivirus": "Unknown (macOS built-in protections)",
        }
    out = run(["ufw", "status"], timeout=5)
    return {
        "firewall": "On" if "status: active" in out.lower() else "Unknown",
        "antivirus": "Unknown",
    }


def connections_summary() -> dict:
    """Count established connections and show a small sample (no payloads)."""
    if SYSTEM == "windows":
        out = run(["netstat", "-ano", "-p", "tcp"], timeout=10)
    elif SYSTEM == "darwin":
        out = run(["netstat", "-an", "-p", "tcp"], timeout=10)
    else:
        out = run(["ss", "-tn", "state", "established"], timeout=10) or \
            run(["netstat", "-tn"], timeout=10)
    established = [line for line in out.splitlines()
                   if "ESTABLISHED" in line.upper() or line.strip().upper().startswith("ESTAB")]
    sample = []
    for line in established[:8]:
        ips = re.findall(r"(\d{1,3}(?:\.\d{1,3}){3})[:.](\d{1,5})", line)
        if len(ips) >= 2:
            sample.append({"local_port": ips[0][1], "remote": f"{ips[1][0]}:{ips[1][1]}"})
    return {"established": len(established), "sample": sample}


def status_payload() -> dict:
    gateway, dns = gateway_and_dns()
    internet_ms = tcp_latency_ms("1.1.1.1")
    gateway_ms = tcp_latency_ms(gateway, port=80, timeout=1.2) if gateway != "unknown" else None
    return {
        "hostname": socket.gethostname(),
        "os": f"{platform.system()} {platform.release()}",
        "local_ip": local_ip(),
        "gateway": gateway,
        "gateway_reachable": gateway_ms is not None,
        "dns": dns,
        "internet_up": internet_ms is not None,
        "internet_ms": internet_ms,
        "security": security_status(),
        "connections": connections_summary(),
        "checked_at": datetime.now().astimezone().strftime("%I:%M:%S %p"),
    }


def prune_history(points: list, now: float,
                  max_age: int = HISTORY_MAX_AGE_SECONDS,
                  max_points: int = HISTORY_MAX_POINTS) -> list:
    """Keep only recent, well-formed history points, oldest first."""
    clean = [p for p in points
             if isinstance(p, dict) and isinstance(p.get("ts"), (int, float))
             and isinstance(p.get("probes"), dict)
             and now - max_age <= p["ts"] <= now + 60]
    return sorted(clean, key=lambda p: p["ts"])[-max_points:]


def latency_summary(points: list) -> dict:
    """Per-city min / average / max / latest latency for a set of points."""
    summary = {}
    for probe in PROBES:
        city = probe["city"]
        values = [p["probes"][city] for p in points
                  if isinstance(p["probes"].get(city), (int, float))]
        if values:
            summary[city] = {
                "min": min(values),
                "avg": round(sum(values) / len(values)),
                "max": max(values),
                "latest": values[-1],
                "samples": len(values),
            }
    return summary


def record_latency(probes: list[dict]) -> None:
    """Append one latency sample to the local history file (kept 24 hours)."""
    now = time.time()
    point = {"ts": round(now), "probes": {p["city"]: p["ms"] for p in probes}}
    with _HISTORY_LOCK:
        points = load_json_file(LATENCY_HISTORY_FILE, [])
        points = prune_history(points if isinstance(points, list) else [], now)
        # Avoid duplicate samples from overlapping refreshes.
        if points and now - points[-1]["ts"] < 5:
            points[-1] = point
        else:
            points.append(point)
        try:
            save_json_file(LATENCY_HISTORY_FILE, points)
        except OSError:
            pass


def latency_history_payload(minutes: int = 60) -> dict:
    minutes = max(5, min(int(minutes or 60), 24 * 60))
    now = time.time()
    with _HISTORY_LOCK:
        points = load_json_file(LATENCY_HISTORY_FILE, [])
    points = prune_history(points if isinstance(points, list) else [], now)
    window = [p for p in points if p["ts"] >= now - minutes * 60]
    return {
        "minutes": minutes,
        "cities": [p["city"] for p in PROBES],
        "points": window,
        "summary": latency_summary(window),
    }


def latency_payload() -> dict:
    with ThreadPoolExecutor(max_workers=len(PROBES)) as pool:
        results = list(pool.map(lambda p: tcp_latency_ms(p["host"]), PROBES))
    probes = [{**probe, "ms": ms} for probe, ms in zip(PROBES, results)]
    record_latency(probes)
    return {"probes": probes}


def speed_test_payload() -> dict:
    """Download ~10 MB from Cloudflare's public speed endpoint and time it."""
    url = "https://speed.cloudflare.com/__down?bytes=10000000"
    request = urllib.request.Request(url, headers={"User-Agent": "HomeNOCDashboard/1.0"})
    downloaded, start = 0, time.perf_counter()
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            while True:
                chunk = response.read(262_144)
                if not chunk:
                    break
                downloaded += len(chunk)
                if time.perf_counter() - start > 25:
                    break
    except Exception as exc:  # reported to the UI, not hidden
        return {"ok": False, "error": str(exc)}
    seconds = max(time.perf_counter() - start, 0.001)
    return {
        "ok": True,
        "download_mbps": round(downloaded * 8 / seconds / 1_000_000, 1),
        "megabytes": round(downloaded / 1_000_000, 1),
        "seconds": round(seconds, 1),
    }


def traceroute_payload(key: str) -> dict:
    target = TRACEROUTE_TARGETS.get(key, "google.com")
    if SYSTEM == "windows":
        out = run(["tracert", "-d", "-h", "15", "-w", "1000", target], timeout=45)
    else:
        out = run(["traceroute", "-n", "-m", "15", "-w", "1", target], timeout=45)
    hops = []
    for line in out.splitlines():
        ips = re.findall(r"\d{1,3}(?:\.\d{1,3}){3}", line)
        times = re.findall(r"(\d+)\s*ms", line)
        if ips and (times or "*" in line):
            hops.append({"hop": len(hops) + 1, "ip": ips[-1],
                         "ms": int(times[0]) if times else None})
    return {"target": target, "hops": hops[:15],
            "note": "" if hops else "No hops returned — traceroute may be blocked by your router/ISP, which is common."}


SECURITY_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'self'; script-src 'self'; "
        "style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
        "connect-src 'self'; object-src 'none'; base-uri 'none'; "
        "frame-ancestors 'none'; form-action 'none'"
    ),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
}


def ensure_tls_cert() -> tuple[Path, Path]:
    """Create (once) a self-signed localhost certificate for --https mode.

    Stored under data/tls/ (git-ignored). The private key never leaves
    this computer. Browsers warn until you trust the certificate, because
    no public CA can issue a certificate for 127.0.0.1/localhost.
    """
    tls_dir = DATA_DIR / "tls"
    cert, key = tls_dir / "cert.pem", tls_dir / "key.pem"
    if cert.exists() and key.exists():
        return cert, key
    openssl = shutil.which("openssl")
    if not openssl:
        raise RuntimeError(
            "openssl was not found, so a local HTTPS certificate cannot be "
            "created. Install openssl, or run without --https "
            "(localhost HTTP never leaves this computer).")
    tls_dir.mkdir(parents=True, exist_ok=True)
    base = [openssl, "req", "-x509", "-newkey", "rsa:2048", "-nodes",
            "-keyout", str(key), "-out", str(cert), "-days", "825",
            "-subj", "/CN=localhost"]
    result = subprocess.run(
        base + ["-addext", "subjectAltName=IP:127.0.0.1,DNS:localhost"],
        capture_output=True, text=True)
    if result.returncode != 0:
        # Older LibreSSL (macOS) may not support -addext; use a config file.
        config = tls_dir / "openssl.cnf"
        config.write_text(
            "[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n"
            "[dn]\nCN=localhost\n[ext]\n"
            "subjectAltName=IP:127.0.0.1,DNS:localhost\n")
        result = subprocess.run(base + ["-config", str(config)],
                                capture_output=True, text=True)
        config.unlink(missing_ok=True)
    if result.returncode != 0 or not cert.exists() or not key.exists():
        raise RuntimeError("Could not create a local HTTPS certificate: "
                           + (result.stderr or "unknown openssl error").strip())
    try:
        key.chmod(0o600)
    except OSError:
        pass
    return cert, key


class Handler(BaseHTTPRequestHandler):
    server_version = "HomeNOC/1.0"
    sys_version = ""

    def log_message(self, *args):  # keep the terminal clean
        pass

    def end_headers(self):
        for name, value in SECURITY_HEADERS.items():
            self.send_header(name, value)
        super().end_headers()

    def send_json(self, payload: dict, status: int = 200):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if not getattr(self, "_head_only", False):
            self.wfile.write(body)

    def do_HEAD(self):  # noqa: N802 - http.server API
        self._head_only = True
        self.do_GET()

    def do_GET(self):  # noqa: N802 - http.server API
        parsed = urlparse(self.path)
        path = parsed.path
        try:
            if path == "/api/status":
                return self.send_json(status_payload())
            if path == "/api/latency":
                return self.send_json(latency_payload())
            if path == "/api/latency/history":
                raw = parse_qs(parsed.query).get("minutes", ["60"])[0]
                minutes = int(raw) if str(raw).isdigit() else 60
                return self.send_json(latency_history_payload(minutes))
            if path == "/api/devices":
                return self.send_json({"devices": devices_with_alerts()})
            if path == "/api/speedtest":
                return self.send_json(speed_test_payload())
            if path == "/api/traceroute":
                key = parse_qs(parsed.query).get("target", ["google"])[0]
                return self.send_json(traceroute_payload(key))
            if path in ("/", "/index.html"):
                return self.serve_static("index.html", "text/html; charset=utf-8")
            if path == "/styles.css":
                return self.serve_static("styles.css", "text/css; charset=utf-8")
            if path == "/app.js":
                return self.serve_static("app.js", "text/javascript; charset=utf-8")
            if path == "/practice.js":
                return self.serve_static("practice.js", "text/javascript; charset=utf-8")
            return self.send_json({"error": "not found"}, 404)
        except BrokenPipeError:
            pass
        except Exception as exc:
            self.send_json({"error": str(exc)}, 500)

    def do_POST(self):  # noqa: N802 - http.server API
        path = urlparse(self.path).path
        if path != "/api/devices/name":
            return self.send_json({"error": "not found"}, 404)
        client = self.client_address[0] if self.client_address else ""
        if not ALLOW_REMOTE_EDITS and client not in ("127.0.0.1", "::1"):
            return self.send_json(
                {"error": "Device names can only be edited from the computer "
                          "running the dashboard. Restart with "
                          "--allow-remote-edits to edit from other devices."}, 403)
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0 or length > 4096:
                return self.send_json({"error": "invalid request body"}, 400)
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            saved = set_device_name(payload.get("mac", ""),
                                    payload.get("name", ""),
                                    bool(payload.get("trusted", False)))
            return self.send_json({"ok": True, **saved})
        except ValueError as exc:
            return self.send_json({"error": str(exc)}, 400)
        except Exception as exc:
            return self.send_json({"error": str(exc)}, 500)

    def serve_static(self, name: str, content_type: str):
        file_path = STATIC / name
        if not file_path.exists():
            return self.send_json({"error": f"missing {name}"}, 404)
        body = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if not getattr(self, "_head_only", False):
            self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description="Home NOC / SOC learning dashboard")
    parser.add_argument("--host", default="127.0.0.1",
                        help="127.0.0.1 = this computer only (default). "
                             "0.0.0.0 = other devices on your trusted home network / TV.")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true", help="Do not open a browser tab")
    parser.add_argument("--allow-remote-edits", action="store_true",
                        help="Allow naming devices from other devices on your "
                             "home network (default: this computer only)")
    parser.add_argument("--https", action="store_true",
                        help="Serve over HTTPS with a self-signed localhost "
                             "certificate (created in data/tls/). Your browser "
                             "will warn until you trust that certificate.")
    args = parser.parse_args()

    global ALLOW_REMOTE_EDITS
    ALLOW_REMOTE_EDITS = args.allow_remote_edits

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    scheme = "http"
    if args.https:
        try:
            cert, key = ensure_tls_cert()
        except RuntimeError as exc:
            print(f"HTTPS setup failed: {exc}")
            return
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.minimum_version = ssl.TLSVersion.TLSv1_2
        context.load_cert_chain(certfile=str(cert), keyfile=str(key))
        server.socket = context.wrap_socket(server.socket, server_side=True)
        scheme = "https"
        print(f"HTTPS on, with a self-signed localhost certificate ({cert}).")
        print("Your browser will warn it is not trusted until you trust that "
              "certificate (see README: 'Why Chrome says Not secure').")
    url = f"{scheme}://127.0.0.1:{args.port}"
    print(f"Home NOC / SOC Dashboard running at {url}")
    if args.host == "0.0.0.0":
        print(f"On your home network / TV, try: {scheme}://{local_ip()}:{args.port}")
        print("Warning: anyone on this network can view the dashboard while it runs.")
        if args.https:
            print("Note: the certificate covers localhost/127.0.0.1 only, so "
                  "other devices will show a certificate warning.")
    print("Press Ctrl+C to stop.")
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
        server.shutdown()


if __name__ == "__main__":
    main()
