"""End-to-end packet, TLS, DoH, and Locket API mock tests for locket-dns-server."""
import base64
import json
import plistlib
import ssl
import struct
import tempfile
import threading
import unittest
import urllib.request
from pathlib import Path

from server import (
    CERTS_DIR,
    LocketServerHandler,
    ThreadedHTTPServer,
    ensure_certs,
    process_dns_query,
)


def build_dns_query(domain: str, qtype: int) -> bytes:
    labels = b"".join(bytes([len(p)]) + p.encode() for p in domain.split(".")) + b"\x00"
    return struct.pack("!6H", 0x1234, 0x0100, 1, 0, 0, 0) + labels + struct.pack("!HH", qtype, 1)


class LocketDnsServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.certs_dir = Path(cls.tmp.name) / "certs"
        ensure_certs("127.0.0.1", "localhost", cls.certs_dir)

        class TestHandler(LocketServerHandler):
            server_ip = "127.0.0.1"
            server_host = "localhost"
            certs_dir = cls.certs_dir

        cls.srv = ThreadedHTTPServer(("127.0.0.1", 0), TestHandler)
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(certfile=str(cls.certs_dir / "server.crt"), keyfile=str(cls.certs_dir / "server.key"))
        cls.srv.socket = ctx.wrap_socket(cls.srv.socket, server_side=True)
        cls.port = cls.srv.server_address[1]
        cls.worker = threading.Thread(target=cls.srv.serve_forever, daemon=True)
        cls.worker.start()

        cls.ssl_ctx = ssl.create_default_context(cafile=str(cls.certs_dir / "ca.crt"))

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()
        cls.worker.join()
        cls.tmp.cleanup()

    def request(self, path: str, host: str, data: bytes | None = None):
        req = urllib.request.Request(
            f"https://127.0.0.1:{self.port}{path}",
            data=data,
            headers={"Host": host, "Content-Type": "application/json"},
            method="POST" if data is not None else "GET",
        )
        with urllib.request.urlopen(req, timeout=5, context=self.ssl_ctx) as r:
            return r.status, dict(r.getheaders()), r.read()

    def test_doh_spoof_and_strip_aaaa_https(self):
        # Type A (1) -> spoofed to 127.0.0.1
        q_a = build_dns_query("api.revenuecat.com", 1)
        b64 = base64.urlsafe_b64encode(q_a).decode().rstrip("=")
        status, hdrs, body = self.request(f"/dns-query?dns={b64}", "localhost")
        self.assertEqual(status, 200)
        self.assertEqual(hdrs["Content-Type"], "application/dns-message")
        tid, flags, qd, an, ns, ar = struct.unpack("!6H", body[:12])
        self.assertEqual((tid, an), (0x1234, 1))
        self.assertEqual(body[-4:], b"\x7f\x00\x00\x01")

        # Type AAAA (28) & HTTPS (65) -> stripped (an == 0, NOERROR)
        for qtype in (28, 65):
            q = build_dns_query("firebaseremoteconfig.googleapis.com", qtype)
            st, _, resp = self.request("/dns-query", "localhost", data=q)
            self.assertEqual(st, 200)
            _, rflags, _, ran, _, _ = struct.unpack("!6H", resp[:12])
            self.assertEqual(rflags & 15, 0)
            self.assertEqual(ran, 0)

        # Sinkhole sentry.io -> 0.0.0.0
        q_sink = build_dns_query("ingest.sentry.io", 1)
        resp_sink = process_dns_query(q_sink, "127.0.0.1")
        self.assertEqual(resp_sink[-4:], b"\x00\x00\x00\x00")

    def test_revenuecat_mock_endpoints(self):
        st, _, body = self.request("/v1/subscribers/uid_test", "api.revenuecat.com")
        self.assertEqual(st, 200)
        rc = json.loads(body)
        self.assertEqual(rc["subscriber"]["original_app_user_id"], "uid_test")
        self.assertEqual(rc["subscriber"]["entitlements"]["Gold"]["ownership_type"], "PURCHASED")
        self.assertEqual(rc["subscriber"]["subscriptions"]["locket_1600_1y"]["is_sandbox"], False)

        st2, _, body2 = self.request("/v1/product_entitlement_mapping", "api.revenuecat.com")
        self.assertEqual(st2, 200)
        self.assertIn("locket_1600_1y", json.loads(body2)["product_entitlement_mapping"])

    def test_firebase_and_locket_api(self):
        st, hdrs, body = self.request("/v1/projects/locket-4252a/namespaces/firebase:fetch", "firebaseremoteconfig.googleapis.com", data=b"{}")
        self.assertEqual(st, 200)
        self.assertIn("ETag", hdrs)
        fb = json.loads(body)
        self.assertEqual(fb["state"], "UPDATE")
        self.assertEqual(fb["entries"]["video_duration"], "60.0")

        st2, _, body2 = self.request("/fetchUserV2", "api.locketcamera.com", data=b"{}")
        self.assertEqual(st2, 200)
        self.assertTrue(json.loads(body2)["result"]["is_gold"])

    def test_mobileconfig_and_ca_cert(self):
        st, hdrs, body = self.request("/Locket_DNS.mobileconfig", "localhost")
        self.assertEqual(st, 200)
        self.assertEqual(hdrs["Content-Type"], "application/x-apple-aspen-config")
        pl = plistlib.loads(body)
        self.assertEqual(len(pl["PayloadContent"]), 2)
        self.assertEqual(pl["PayloadContent"][0]["PayloadType"], "com.apple.security.root")
        self.assertEqual(pl["PayloadContent"][1]["DNSSettings"]["ServerAddresses"], ["127.0.0.1"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
