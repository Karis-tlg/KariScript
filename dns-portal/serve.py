"""Local preview / origin for the KariScript DNS & Locket portal."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from profiles import PUBLIC, RESOLVERS, build

ROUTES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
}
ROUTES.update({
    "/profiles/kariscript-" + k + ".mobileconfig":
    ("profiles/kariscript-" + k + ".mobileconfig", "application/x-apple-aspen-config")
    for k in RESOLVERS
})


class Handler(BaseHTTPRequestHandler):
    server_version = "KariScriptDNS"
    sys_version = ""

    def log_message(self, format, *args):
        pass

    def respond(self, head=False):
        path = urlsplit(self.path).path
        if path == "/healthz":
            body, mime = b'{"status":"ok"}', "application/json"
            status = 200
        elif path in ROUTES:
            file, mime = ROUTES[path]
            try:
                body = (PUBLIC / file).read_bytes()
                status = 200
            except OSError:
                body, mime, status = b"Unavailable", "text/plain", 503
        else:
            body, mime, status = b"Not found", "text/plain", 404
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
        )
        if status == 200 and path.endswith(".mobileconfig"):
            self.send_header("Content-Disposition", 'attachment; filename="' + path.rsplit("/", 1)[1] + '"')
        self.end_headers()
        if not head:
            self.wfile.write(body)

    def do_GET(self):
        self.respond()

    def do_HEAD(self):
        self.respond(True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    build()
    with ThreadingHTTPServer((args.bind, args.port), Handler) as server:
        print(f"Portal: http://{args.bind}:{args.port}/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
