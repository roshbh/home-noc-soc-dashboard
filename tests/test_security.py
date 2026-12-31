import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import app  # noqa: E402


class TestSecurityHeaders(unittest.TestCase):
    def test_csp_blocks_external_and_framing(self):
        csp = app.SECURITY_HEADERS["Content-Security-Policy"]
        self.assertIn("default-src 'self'", csp)
        self.assertIn("frame-ancestors 'none'", csp)
        self.assertIn("object-src 'none'", csp)

    def test_hardening_headers_present(self):
        self.assertEqual(app.SECURITY_HEADERS["X-Content-Type-Options"], "nosniff")
        self.assertEqual(app.SECURITY_HEADERS["X-Frame-Options"], "DENY")
        self.assertEqual(app.SECURITY_HEADERS["Referrer-Policy"], "no-referrer")

    def test_tls_cert_lives_in_gitignored_data_dir(self):
        # The private key must never be committed: data/ is git-ignored.
        gitignore = (Path(app.ROOT) / ".gitignore").read_text()
        self.assertIn("data/", gitignore)


if __name__ == "__main__":
    unittest.main()
