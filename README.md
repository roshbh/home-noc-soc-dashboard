# Home NOC / SOC Dashboard

[![Tests](https://github.com/roshbh/home-noc-soc-dashboard/actions/workflows/tests.yml/badge.svg)](https://github.com/roshbh/home-noc-soc-dashboard/actions/workflows/tests.yml)
![Python 3.10+](https://img.shields.io/badge/Python-3.10%2B-blue)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)

A live home-network **NOC/SOC-style monitoring dashboard** with a built-in
**Practice Lab** for IT certification and job-role training — Routing &
Switching, IP Addressing & Subnetting, DNS/DHCP, Security+, CCNA, NOC
Operations, and SOC Operations.

It runs entirely on your own computer with **Python 3.10+ and zero
dependencies**: no `pip install`, no account, no cloud, no telemetry.
Clone it, run one command, and it opens in your browser.

## 🌐 Live demo

**[roshbh.github.io/home-noc-soc-dashboard](https://roshbh.github.io/home-noc-soc-dashboard/)**

Try it instantly in your browser — no install. The Practice Lab and
Timed Exam work fully online. Monitoring panels show clearly-labelled
**sample data** in the demo, because a web page cannot (and should not)
see your home network: real monitoring only happens when you run the
app locally on your own computer, and that data never leaves it.

> Built as a hands-on learning project while studying for CompTIA A+ and
> CCNA, inspired by the idea of a wall-mounted home network operations
> screen. It is a study tool, not a replacement for professional
> monitoring/security platforms.

---

## Table of contents

- [What it does](#what-it-does)
- [Feature tour](#feature-tour)
  - [Live dashboard](#live-dashboard)
  - [Practice Lab](#practice-lab)
  - [Learn mode and incident drill](#learn-mode-and-incident-drill)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [How to run](#how-to-run)
  - [macOS / Linux](#macos--linux)
  - [Windows](#windows)
  - [Command-line options](#command-line-options)
  - [View it on a TV or phone](#view-it-on-a-tv-or-phone)
  - [HTTPS mode](#https-mode)
- [First-run tour](#first-run-tour)
- [Security & privacy](#security--privacy)
  - [Why Chrome says "Not secure"](#why-chrome-says-not-secure)
  - [What cloning this repo does (and does not) expose](#what-cloning-this-repo-does-and-does-not-expose)
- [Troubleshooting](#troubleshooting)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Author](#author)
- [License](#license)

---

## What it does

Two halves in one page:

| | Live Dashboard | Practice Lab |
|---|---|---|
| Purpose | Watch your real home network | Train for exams and NOC/SOC roles |
| Data | Your computer, router, ISP connection | 100% virtual scenarios |
| Network impact | Lightweight probes (ping, ARP cache read) | **None** — no network calls at all |
| Levels | — | Basic + Advanced for every track |

The Practice Lab is fully isolated from the live dashboard: it makes no
network requests, sends no packets, and changes nothing on your real
network, so you can practice incident response safely while live
monitoring keeps running.

## Feature tour

### Live dashboard

- **Internet status banner** — big ONLINE/OFFLINE indicator; the whole
  screen turns red during an outage, like a NOC wall display.
- **World latency map** — live ping latency to N. Virginia, London,
  Frankfurt, Mumbai, Singapore, and Sydney, plotted on a world map.
- **Latency history charts** — per-city lines with toggles, 15-minute /
  1-hour / 6-hour / 24-hour ranges, and latest/min/average/max stats.
  History is recorded while the dashboard is open and kept for 24 hours.
- **Connected devices** — devices seen in your computer's ARP cache with
  IP, MAC address, and vendor. Unknown devices are flagged **NEW**.
- **Device naming & trust** — give devices friendly names ("Living room
  TV"), mark them **Trusted** so they stop triggering NEW alerts. Names
  are saved locally and survive restarts.
- **Network status cards** — default gateway, DNS servers, firewall
  state, antivirus state, and active connection count.
- **Speed test** — one-click download speed test (Cloudflare).
- **Traceroute** — one-click path trace to a target, hop by hop.
- **Themes** — four color themes, remembered between visits.
- **Auto-refresh** — live panels refresh every 15 seconds; typing in a
  device-name field is never interrupted by a refresh.
- **TV-friendly layout** — large type and high contrast, readable
  across a room.

### Practice Lab

Seven tracks, each with **Basic** and **Advanced** levels (or Mixed):

| Track | Example topics |
|---|---|
| Routing & Switching | MAC tables, VLANs, STP, static vs dynamic routing, OSPF |
| IP Addressing & Subnetting | CIDR, private ranges, broadcast/network addresses, VLSM thinking |
| DNS & DHCP | DORA, leases, APIPA, record types, resolver troubleshooting |
| Security+ | MFA, phishing, ransomware response, Zero Trust, ports & protocols |
| CCNA | OSI/TCP-IP models, subnetting speed, OSPF neighbors, ACL concepts |
| NOC Operations | Triage, escalation, SLA thinking, outage communication |
| SOC Operations | Alert triage, beaconing, credential theft, containment order |

- **140 real-world scenario questions** (10 basic + 10 advanced per
  track) based on frequently-tested exam topics and real NOC/SOC
  situations, with shuffled choices, a **💡 hint** you can reveal
  before answering, an explanation after, a **🧠 memory trick** for
  your notes, streaks, accuracy tracking, and a **Review Missed** mode.
- **⏱️ Timed Exam tab** — a separate tab with real-exam rules: choose
  track, level, 10/20/30/50 questions and pace (1, 1.5 or 2 minutes
  per question); countdown timer with auto-submit, flag-for-review,
  question navigator, changeable answers, 70% pass mark, per-track
  score breakdown, best-score history, and a full review with
  explanations, hints and memory tricks. No hints during the exam
  itself — they appear in the review.
- **Unlimited Subnet Trainer** — generated problems asking for network
  address, broadcast, first/last usable host, usable host count, and
  subnet mask, with worked solutions. Basic: `/24`–`/30`.
  Advanced: `/19`–`/30`.
- **8 multi-step virtual simulations**, each a realistic incident you
  work step by step with evidence at every decision:
  1. Packet Path: PC to Server
  2. Switching: MAC Table, VLANs & STP
  3. IP Troubleshooting: The 169.254 PC
  4. DNS/DHCP Outage in a Branch Office
  5. Security+: Phishing & Ransomware Drill
  6. CCNA: OSPF Neighbor Down
  7. NOC: Site Down at 2 AM
  8. SOC: Beaconing Workstation
- Progress is stored only in your browser (`localStorage`).

### Learn mode and incident drill

- **Learn cards** explain ping/latency, DNS, common ports, IP/gateway/
  subnet, DHCP/ARP, and traceroute using your own live values as examples.
- **Incident-response drill** — outage scenarios where you decide whether
  the fault is the PC, the router, or the ISP, with evidence and feedback.

## Tech stack

| Layer | Technology | Notes |
|---|---|---|
| Backend | **Python 3.10+ standard library only** | `http.server`, `socket`, `subprocess`, `ssl`, `json` — no pip packages |
| Frontend | **Vanilla HTML, CSS, JavaScript** | No frameworks, no build step, no CDN |
| Charts | Hand-rolled SVG/canvas rendering | No chart library |
| Local storage | JSON files in `data/` + browser `localStorage` | Device names, latency history, practice progress |
| Probes | System `ping`, `arp`, `traceroute`/`tracert`, DNS lookups | Read-only; no port scanning |
| Speed test | Cloudflare speed endpoint | Only when you click the button |
| Tests | Python `unittest` (18 tests) + Node syntax checks | Run locally and in CI |
| CI | GitHub Actions | Tests on every push and pull request |

## Architecture

```mermaid
flowchart LR
    subgraph Your computer
        Browser["Browser UI<br/>static/index.html<br/>app.js · practice.js"]
        Server["Python server<br/>app.py · 127.0.0.1:8765"]
        Data[("data/ (local only)<br/>device names<br/>latency history<br/>TLS cert")]
        Browser <-->|"HTTP or HTTPS<br/>JSON API"| Server
        Server <--> Data
    end
    Server -->|"ping (latency)"| Cities["World endpoints"]
    Server -->|"ARP cache read"| LAN["Home LAN devices"]
    Server -->|"on click only"| Tools["Speed test · Traceroute"]
    Browser -.->|"Practice Lab:<br/>no network calls"| Browser
```

- `app.py` serves the static UI and a small JSON API
  (`/api/status`, `/api/latency`, `/api/latency/history`,
  `/api/devices`, `/api/devices/name`, `/api/speedtest`,
  `/api/traceroute`).
- `static/app.js` renders the live dashboard; `static/practice.js` is
  the isolated Practice Lab (a unit test enforces that it contains no
  `fetch`, `XMLHttpRequest`, `WebSocket`, or `sendBeacon`).
- Everything personal stays in `data/`, which is git-ignored.

## Project structure

```text
home-noc-soc-dashboard/
├── app.py                  # Backend: HTTP/HTTPS server, probes, JSON API
├── static/
│   ├── index.html          # Page layout
│   ├── styles.css          # Themes and layout
│   ├── app.js              # Live dashboard, Learn mode, incident drill
│   └── practice.js         # Practice Lab (isolated, no network calls)
├── tests/
│   ├── test_app.py         # ARP parsing, device naming, latency history
│   ├── test_practice.py    # Tracks, simulations, isolation guarantees
│   └── test_security.py    # Security headers, TLS data location
├── run-mac-linux.sh        # One-click launcher (macOS/Linux)
├── run-windows.bat         # One-click launcher (Windows)
├── ROADMAP.md              # Planned future features
├── CONTRIBUTING.md         # How to add features safely
├── .github/workflows/
│   └── tests.yml           # CI: tests on push / pull request
└── data/                   # Created at runtime, git-ignored, never shared
```

## Requirements

- **Python 3.10 or newer** — check with `python3 --version`
  (Windows: `python --version`). Download from
  [python.org](https://www.python.org/downloads/) if needed; on Windows,
  tick **"Add python.exe to PATH"** during installation.
- A modern browser (Chrome, Edge, Firefox, Safari).
- No other dependencies. Works on Windows, macOS, and Linux.

## How to run

### macOS / Linux

```bash
git clone https://github.com/roshbh/home-noc-soc-dashboard.git
cd home-noc-soc-dashboard
python3 app.py
```

Your browser opens **http://127.0.0.1:8765** automatically.
Keep the Terminal window open while using it; press **Ctrl+C** to stop.
(Or run `./run-mac-linux.sh`.)

### Windows

```bat
git clone https://github.com/roshbh/home-noc-soc-dashboard.git
cd home-noc-soc-dashboard
python app.py
```

Or simply double-click **`run-windows.bat`** after extracting the ZIP
from **Code → Download ZIP** on GitHub.

### Command-line options

| Option | What it does |
|---|---|
| `python3 app.py` | Default: this computer only (`127.0.0.1:8765`) |
| `python3 app.py --https` | Serve over HTTPS with a self-signed localhost certificate |
| `python3 app.py --host 0.0.0.0` | Also reachable from other devices on your trusted home network / TV |
| `python3 app.py --allow-remote-edits` | Allow device naming from other home-network devices (default: this computer only) |
| `python3 app.py --port 9000` | Use a different port |
| `python3 app.py --no-browser` | Don't auto-open a browser tab |

### View it on a TV or phone

On a **trusted home network only**:

```bash
python3 app.py --host 0.0.0.0
```

The terminal prints an address like `http://192.168.1.50:8765` — open
that on the TV/phone browser. Anyone on that network can view the
dashboard while it runs, so never do this on public/café Wi-Fi, and
**never port-forward port 8765 to the internet** (there is no login).

> At an office or school, get IT permission before running any network
> monitoring tool, even a read-only one.

### HTTPS mode

```bash
python3 app.py --https
```

Creates a self-signed localhost certificate in `data/tls/` (git-ignored;
the private key never leaves your computer) and serves
**https://127.0.0.1:8765** with TLS 1.2+. Chrome warns the certificate
is not trusted — expected for self-signed certs. Click
**Advanced → Proceed**, or on a Mac open `data/tls/cert.pem` in Keychain
Access, set **Always Trust**, and restart Chrome to remove the warning.

## First-run tour

1. **Name your devices** — in the devices panel, rename each device
   ("Router", "Living room TV", "Work laptop") and tick **Trusted**.
   New unknown devices will stand out from then on.
2. **Run the tools** — click **Speed test** and **Traceroute** once to
   see your baseline.
3. **Build history** — leave the tab open; latency charts fill in over
   15 minutes to 24 hours.
4. **Start practicing** — open the Practice Lab, pick
   **IP Addressing → Basic**, then try a Subnet Trainer problem and one
   simulation (the 169.254 PC is a great first incident).

## Security & privacy

- Binds to **`127.0.0.1` only** by default — other devices cannot reach
  it unless you explicitly pass `--host 0.0.0.0`.
- **No port scanning.** Device discovery only reads your computer's
  existing ARP cache.
- Speed test and traceroute run **only when you click**.
- Device-name edits are accepted **from this computer only** unless you
  pass `--allow-remote-edits`.
- Strict browser security headers on every response:
  Content-Security-Policy, frame denial (anti-clickjacking),
  `X-Content-Type-Options: nosniff`, no-referrer, and a permissions
  policy blocking camera/microphone/geolocation.
- **No accounts, no telemetry, no analytics.** The only outbound traffic
  is the latency probes, DNS checks, and the on-click speed
  test/traceroute.
- All personal data (device names, latency history, TLS key) lives in
  the git-ignored `data/` folder on your machine.

### Why Chrome says "Not secure"

Chrome labels every `http://` page "Not secure", including
`http://127.0.0.1:8765`. That address is your own computer (loopback):
traffic between your browser and the dashboard never leaves your
machine, never crosses Wi-Fi, and cannot be intercepted by anyone on
your network. No passwords or payment details are ever entered here.
No public certificate authority can issue a trusted certificate for
`127.0.0.1`/`localhost`, so plain HTTP on loopback is how local tools
normally run. Use `--https` (above) if you want TLS anyway.

### What cloning this repo does (and does not) expose

Cloning gives someone only this source code. It contains **no
passwords, API keys, email addresses, or real device/IP/MAC data** —
the only addresses in the code are textbook examples inside lessons
and tests. When someone runs their copy, it monitors **their own**
network on **their own** computer and sends nothing to the author or
anyone else.

## Troubleshooting

| Problem | Fix |
|---|---|
| `python3: command not found` | Install Python 3.10+ from python.org; on Windows tick "Add python.exe to PATH" and use `python` |
| `Address already in use` | The dashboard is already running, or use another port: `python3 app.py --port 9000` |
| Devices list is empty at first | Normal — the ARP cache fills as devices talk. Browse a few sites, wait ~1 minute, refresh |
| Latency shows `—` for a city | That endpoint may block ping; other cities and the status banner still work |
| Traceroute returns no hops | Many routers/ISPs block it; the dashboard says so instead of failing |
| Chrome "Not secure" / "Not private" | See [Why Chrome says "Not secure"](#why-chrome-says-not-secure); with `--https`, Advanced → Proceed |
| Firewall prompt on Windows | Allow Python on **Private** networks only if you use `--host 0.0.0.0`; localhost-only needs no rule |
| Antivirus/firewall card says "Unknown" | Detection is best-effort per OS; the rest of the dashboard is unaffected |

## Testing

```bash
python3 -m unittest discover -s tests
node --check static/app.js && node --check static/practice.js
```

18 unit tests cover ARP parsing, device naming/trust, latency-history
summaries, Practice Lab track/simulation coverage, the Practice Lab's
no-network-call isolation, and the security headers. GitHub Actions
runs them on every push and pull request.

## Deployment (GitHub Pages demo)

The demo is deployed with GitHub Pages from the `docs/` folder on the
`main` branch (Settings → Pages → Deploy from a branch → `main` /
`/docs`). `docs/` is generated from `static/` — after changing the
frontend, rebuild and commit it:

```bash
python3 tools/build_pages.py
```

On `*.github.io` the app automatically enters demo mode (sample
monitoring data, full Practice Lab / Timed Exam). You can preview demo
mode locally with `http://127.0.0.1:8765/?demo=1`.

## Roadmap

Future features are tracked in [ROADMAP.md](ROADMAP.md), including a
more questions per track (toward 25 basic + 25 advanced), CLI command practice, a
VLSM trainer, log-analysis simulations, upload-speed history, latency
and new-device alerts, and packaged Windows/macOS builds. Ideas and
issues are welcome.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: open an issue, branch
`feature/short-name`, keep the safety rules above intact (localhost by
default, no port scanning, Practice Lab stays network-free, personal
data stays in `data/`), run the tests, and open a pull request.

## Author

**Roshan Bhattarai** ([@roshbh](https://github.com/roshbh)) — IT support
trainee studying for CompTIA A+ and CCNA, building hands-on projects to
learn networking and security operations.

## License

No license has been chosen yet, so default copyright applies: you may
view and run the code for personal learning, but please ask before
redistributing or using it commercially.
