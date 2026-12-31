"""Build the GitHub Pages demo site into docs/ from static/.

GitHub Pages serves static files only (no Python backend), so the demo
runs in demo mode: sample data for monitoring panels, full Practice Lab
and Timed Exam. Run after changing anything in static/:

    python3 tools/build_pages.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "static"
DOCS = ROOT / "docs"
DOCS.mkdir(exist_ok=True)

for name in ("styles.css", "app.js", "practice.js"):
    (DOCS / name).write_text((STATIC / name).read_text(encoding="utf-8"), encoding="utf-8")

index = (STATIC / "index.html").read_text(encoding="utf-8")
# Pages serves under /<repo>/, so asset paths must be relative.
index = index.replace('href="/styles.css"', 'href="styles.css"')
index = index.replace('src="/app.js"', 'src="app.js"')
index = index.replace('src="/practice.js"', 'src="practice.js"')
(DOCS / "index.html").write_text(index, encoding="utf-8")
(DOCS / ".nojekyll").write_text("# Serve files as-is (no Jekyll processing)\n", encoding="utf-8")
print("Built docs/:", ", ".join(sorted(p.name for p in DOCS.iterdir())))
