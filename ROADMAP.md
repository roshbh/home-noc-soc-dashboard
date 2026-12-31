# Roadmap

Future features for the Home NOC / SOC Dashboard. Each item can become a
GitHub Issue, then a branch + pull request.

## Practice Lab
- [x] Timed exam mode with score report (by track and level) — shipped Dec 30, 2026
- [ ] More questions: 140 shipped Dec 30, 2026 (10+10 per track, with hints/memory tricks); aim for 25 basic + 25 advanced per track
- [ ] CLI command practice (Cisco IOS, Linux, Windows) with typed answers
- [ ] VLSM design trainer (given hosts per department, design subnets)
- [ ] Log-analysis simulations with realistic SIEM-style log lines
- [ ] Daily practice plan / streak calendar

## Live dashboard
- [ ] Upload speed test + speed history chart
- [ ] Latency alerts when a probe exceeds a threshold
- [ ] Email/phone alert when a new device joins the network
- [ ] Port-check tool for your own devices (22/80/443/3389)
- [ ] Bandwidth usage per device (where the router supports it)
- [ ] Dark/light auto theme and TV kiosk mode

## Packaging & quality
- [ ] Single-file Windows `.exe` (PyInstaller) for double-click use
- [ ] macOS app bundle
- [ ] Screenshots in README
- [ ] More unit tests (API handlers, frontend logic)

## Done
- [x] Live status, world latency map, device list with NEW alerts (v1)
- [x] Device naming + Trusted flag, latency history charts (v2)
- [x] Practice Lab: 7 tracks, basic+advanced quiz, subnet trainer,
      virtual simulations (v3)
