import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRACTICE = (ROOT / "static" / "practice.js").read_text()
INDEX = (ROOT / "static" / "index.html").read_text()

TRACKS = ["routing-switching", "ip-addressing", "dns-dhcp", "security-plus",
          "ccna", "noc", "soc"]


class TestPracticeLab(unittest.TestCase):
    def test_all_tracks_have_basic_and_advanced_questions(self):
        for track in TRACKS:
            for level in ("basic", "advanced"):
                count = len(re.findall(
                    r'\{t:"%s",l:"%s"' % (track, level), PRACTICE))
                self.assertGreaterEqual(count, 5, f"{track}/{level}: {count}")

    def test_simulations_cover_tracks(self):
        for track in TRACKS:
            self.assertIn(f'track:"{track}"', PRACTICE)

    def test_practice_makes_no_network_calls(self):
        # Isolation guarantee: practice must never affect the real network
        # or the live dashboard's real-time monitoring.
        for forbidden in ("fetch(", "XMLHttpRequest", "WebSocket", "sendBeacon"):
            self.assertNotIn(forbidden, PRACTICE)

    def test_practice_lab_is_wired_into_page(self):
        self.assertIn('id="practice-lab"', INDEX)
        self.assertIn("/practice.js", INDEX)
        # Live dashboard script remains separate and untouched by practice.
        self.assertIn("/app.js", INDEX)


if __name__ == "__main__":
    unittest.main()
