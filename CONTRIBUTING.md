# Contributing / Adding Features

This is a learning project. The workflow for every new feature:

1. **Open an Issue** describing the feature (or pick one from `ROADMAP.md`).
2. **Create a branch**: `git checkout -b feature/short-name`
3. **Make the change**, keeping the safety rules below.
4. **Run the tests**:
   ```bash
   python3 -m unittest discover -s tests -v
   node --check static/app.js && node --check static/practice.js
   ```
5. **Commit** with a clear message: `Add timed exam mode to Practice Lab`
6. **Push and open a Pull Request**, then merge into `main`.

## Safety rules (do not break these)

- The dashboard binds to `127.0.0.1` by default.
- No port-scanning other people's devices; device discovery reads only the
  local ARP cache.
- Practice Lab simulations must stay virtual: no network calls from
  `static/practice.js` (a test enforces this), so practice never affects
  the real network or live monitoring.
- Speed test and traceroute run only when the user clicks.
- Personal data (`data/`) is git-ignored and must never be committed.

## Project layout

- `app.py` — Python backend (standard library only, no pip installs)
- `static/` — dashboard UI (`index.html`, `styles.css`, `app.js`)
  and Practice Lab (`practice.js`)
- `tests/` — unit tests
- `ROADMAP.md` — planned features
