import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import app  # noqa: E402


class TestParseArp(unittest.TestCase):
    def test_windows_format(self):
        text = """
Interface: 192.168.1.50 --- 0x6
  Internet Address      Physical Address      Type
  192.168.1.1           aa-bb-cc-dd-ee-ff     dynamic
  192.168.1.87          11-22-33-44-55-66     dynamic
  192.168.1.255         ff-ff-ff-ff-ff-ff     static
  224.0.0.22            01-00-5e-00-00-16     static
"""
        devices = app.parse_arp(text)
        self.assertEqual([d["ip"] for d in devices], ["192.168.1.1", "192.168.1.87"])
        self.assertEqual(devices[0]["mac"], "aa:bb:cc:dd:ee:ff")

    def test_macos_format(self):
        text = "? (192.168.1.1) at aa:bb:cc:dd:ee:ff on en0 ifscope [ethernet]"
        devices = app.parse_arp(text)
        self.assertEqual(len(devices), 1)
        self.assertEqual(devices[0]["mac"], "aa:bb:cc:dd:ee:ff")

    def test_empty(self):
        self.assertEqual(app.parse_arp("no devices here"), [])


class TestConfig(unittest.TestCase):
    def test_probes_have_map_positions(self):
        for probe in app.PROBES:
            self.assertTrue(0 <= probe["x"] <= 100)
            self.assertTrue(0 <= probe["y"] <= 100)

    def test_traceroute_targets_are_fixed(self):
        self.assertEqual(app.TRACEROUTE_TARGETS["google"], "google.com")


class TestDeviceNaming(unittest.TestCase):
    def test_normalize_mac(self):
        self.assertEqual(app.normalize_mac("AA-BB-CC-DD-EE-FF"), "aa:bb:cc:dd:ee:ff")
        self.assertEqual(app.normalize_mac("not-a-mac"), "")
        self.assertEqual(app.normalize_mac(""), "")

    def test_clean_device_name(self):
        self.assertEqual(app.clean_device_name("  Living   room TV "), "Living room TV")
        self.assertEqual(len(app.clean_device_name("x" * 100)), 40)


class TestLatencyHistory(unittest.TestCase):
    def test_prune_history(self):
        now = 1_000_000
        points = [
            {"ts": now - 90000, "probes": {"London": 90}},   # too old
            {"ts": now - 60, "probes": {"London": 95}},
            {"ts": now, "probes": {"London": 100}},
            {"bad": "point"},
        ]
        pruned = app.prune_history(points, now)
        self.assertEqual([p["ts"] for p in pruned], [now - 60, now])

    def test_latency_summary(self):
        points = [
            {"ts": 1, "probes": {"London": 90, "Sydney": 280}},
            {"ts": 2, "probes": {"London": 110, "Sydney": None}},
        ]
        summary = app.latency_summary(points)
        self.assertEqual(summary["London"],
                         {"min": 90, "avg": 100, "max": 110, "latest": 110, "samples": 2})
        self.assertEqual(summary["Sydney"]["samples"], 1)


if __name__ == "__main__":
    unittest.main()
