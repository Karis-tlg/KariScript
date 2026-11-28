import argparse, base64, http.client, plistlib, ssl, struct, threading, unittest, urllib.request, ipaddress
from http.server import ThreadingHTTPServer
from profiles import PUBLIC, RESOLVERS, profile, build
from serve import Handler


class PortalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        build()
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        cls.worker = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.worker.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.worker.join()

    def fetch(self, path, method="GET"):
        conn = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=4)
        try:
            conn.request(method, path)
            r = conn.getresponse()
            return r.status, dict(r.getheaders()), r.read()
        finally:
            conn.close()

    def test_home_links_and_dropdown(self):
        code, headers, body = self.fetch("/")
        self.assertEqual(code, 200)
        self.assertIn("text/html", headers["Content-Type"])
        self.assertIn(b"profiles/kariscript-locket-dns.mobileconfig", body)
        self.assertIn(b'<select id="appSelect"', body)
        for mod in [
            b"KariScript_Locket_Shadowrocket.module",
            b"KariScript_Locket_Surge.sgmodule",
            b"KariScript_Locket_Loon.plugin",
            b"KariScript_Locket_Stash.stoverride",
            b"KariScript_Locket_Egern.yaml",
            b"KariScript_Locket_QuantumultX.snippet",
            b"KariScript_Locket_LanceX.module",
        ]:
            self.assertIn(mod, body)

    def test_profiles_and_headers(self):
        for name, (_, endpoint, addresses) in RESOLVERS.items():
            with self.subTest(name=name):
                code, headers, body = self.fetch("/profiles/kariscript-" + name + ".mobileconfig")
                self.assertEqual(code, 200)
                self.assertEqual(headers["Content-Type"], "application/x-apple-aspen-config")
                self.assertIn("attachment", headers["Content-Disposition"])
                self.assertEqual(int(headers["Content-Length"]), len(body))
                p = plistlib.loads(body)
                self.assertEqual(p, profile(name))
                self.assertFalse(p["PayloadRemovalDisallowed"])
                self.assertEqual(len(p["PayloadContent"]), 1)
                dns = p["PayloadContent"][0]
                self.assertEqual(dns["PayloadType"], "com.apple.dnsSettings.managed")
                self.assertEqual(dns["DNSSettings"], {"DNSProtocol": "HTTPS", "ServerURL": endpoint, "ServerAddresses": addresses})
                self.assertFalse(dns["ProhibitDisablement"])
                for ip in addresses:
                    ipaddress.ip_address(ip)

    def test_head(self):
        path = "/profiles/kariscript-locket-dns.mobileconfig"
        status, h, body = self.fetch(path, "HEAD")
        self.assertEqual(status, 200)
        self.assertEqual(body, b"")
        self.assertGreater(int(h["Content-Length"]), 0)

    def test_health(self):
        self.assertEqual(self.fetch("/healthz")[0], 200)

    def test_unknown_and_traversal(self):
        for path in ["/nope", "/../profiles.py", "/%2e%2e/profiles.py", "/dns-query"]:
            self.assertEqual(self.fetch(path)[0], 404)


def live_dns():
    q = struct.pack("!6H", 0, 0x0100, 1, 0, 0, 0) + b"\x07example\x03com\x00" + struct.pack("!HH", 1, 1)
    param = base64.urlsafe_b64encode(q).decode().rstrip("=")
    ctx = ssl.create_default_context()
    for kind, (_, url, _) in RESOLVERS.items():
        req = urllib.request.Request(url + "?dns=" + param, headers={"Accept": "application/dns-message", "User-Agent": "KariScript-DoH-Test/1.0"})
        with urllib.request.urlopen(req, timeout=12, context=ctx) as r:
            body = r.read(65536)
            if r.status != 200 or r.headers.get_content_type() != "application/dns-message" or len(body) < 12:
                raise RuntimeError("Unexpected DoH response: " + kind)
            tid, flags, qd, an, ns, ar = struct.unpack("!6H", body[:12])
            if tid != 0 or not flags & 0x8000 or flags & 15 or qd != 1 or an < 1:
                raise RuntimeError("Invalid DNS answer: " + kind)
            print(f"LIVE PASS {kind}: HTTPS {r.status}, DNS NOERROR, {an} answers", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--live", action="store_true")
    args = parser.parse_args()
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(PortalTests))
    if not result.wasSuccessful():
        raise SystemExit(1)
    if args.live:
        live_dns()
