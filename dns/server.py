#!/usr/bin/env python3
"""KariScript Unified DNS Server (AGPL-3.0)

Supports two modes from a single codebase:
- --mode doh    (default): Self-Hosted RFC 8484 DoH + RevenueCat/Firebase HTTPS Mock + Portal + Root CA
- --mode portal           : Lightweight static HTTP server for `dns/public/` local preview
"""
from __future__ import annotations

import argparse
import base64
import datetime
import ipaddress
import json
import os
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import threading
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from socketserver import ThreadingMixIn
from profiles import PUBLIC, RESOLVERS, build, profile_bytes  # noqa: E402
from inspector import (  # noqa: E402
    INSPECTOR_HTML,
    InspectStore,
    PillowFilterEngine,
    detect_lan_ip,
    render_inspector_module,
)

DNS_DIR = Path(__file__).resolve().parent
ROOT_DIR = DNS_DIR.parent
SCRIPTS_DIR = ROOT_DIR / "scripts"
if str(DNS_DIR) not in sys.path:
    sys.path.insert(0, str(DNS_DIR))

INSPECT_STORE = InspectStore()
FILTER_ENGINE = PillowFilterEngine()

CERTS_DIR = DNS_DIR / "certs"
RC_CONFIG_PATH = DNS_DIR / "config" / "locket_rc.json"

SERVER_IP = os.environ.get("SERVER_IP", "127.0.0.1")
SERVER_HOST = os.environ.get("SERVER_HOST", "")
UPSTREAM_DNS_LIST = [os.environ.get("UPSTREAM_DNS", "1.1.1.1"), "8.8.8.8", "9.9.9.9"]
UPSTREAM_PORT = int(os.environ.get("UPSTREAM_PORT", "53"))
HTTPS_PORT = int(os.environ.get("HTTPS_PORT", "443"))
HTTP_PORT = int(os.environ.get("HTTP_PORT", "80"))

TARGET_DOMAINS = {
    "api.revenuecat.com",
    "app.revenuecat.com",
    "revenuecat.com",
    "api.rc-backup.com",
    "rc-backup.com",
    "firebaseremoteconfig.googleapis.com",
    "firebaseremoteconfigrealtime.googleapis.com",
}

SINKHOLE_DOMAINS = {
    "sentry.io",
    "ingest.sentry.io",
    "config.app-measurement.com",
    "app-measurement.com",
    "locket.adsbynimbus.com",
    "api.adsbynimbus.com",
    "adsbynimbus.com",
    "e.crashlytics.com",
    "settings.crashlytics.com",
    "firebase-settings.crashlytics.com",
    "firebaselogging-pa.googleapis.com",
    "api2.amplitude.com",
    "appsflyersdk.com",
    "oy24bn.skadsdkless.appsflyersdk.com",
}

PORTAL_ROUTES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
}
PORTAL_ROUTES.update({
    f"/profiles/kariscript-{k}.mobileconfig": (
        f"profiles/kariscript-{k}.mobileconfig",
        "application/x-apple-aspen-config",
    )
    for k in RESOLVERS
})


def find_openssl() -> str:
    found = shutil.which("openssl")
    if found:
        return found
    for cand in (
        r"C:\Program Files\Git\usr\bin\openssl.exe",
        r"C:\Program Files\Git\mingw64\bin\openssl.exe",
    ):
        if os.path.exists(cand):
            return cand
    raise RuntimeError("openssl binary not found in PATH")


def ensure_certs(server_ip: str = SERVER_IP, server_host: str = SERVER_HOST, certs_dir: Path = CERTS_DIR) -> None:
    """Generate fresh private Root CA & Server TLS cert if missing."""
    certs_dir.mkdir(parents=True, exist_ok=True)
    ca_key, ca_crt, ca_der = certs_dir / "ca.key", certs_dir / "ca.crt", certs_dir / "ca.der"
    srv_key, srv_crt, ext_cfg = certs_dir / "server.key", certs_dir / "server.crt", certs_dir / "server_ext.cnf"

    if all(p.exists() and p.stat().st_size > 0 for p in (ca_key, ca_crt, ca_der, srv_key, srv_crt)):
        return

    ossl = find_openssl()
    if not (ca_key.exists() and ca_crt.exists()):
        subprocess.run([ossl, "genrsa", "-out", str(ca_key), "2048"], check=True, capture_output=True)
        subprocess.run([
            ossl, "req", "-x509", "-new", "-nodes",
            "-key", str(ca_key), "-sha256", "-days", "3650",
            "-subj", "/C=VN/O=KariScript/OU=Locket DNS/CN=KariScript Locket Root CA",
            "-addext", "basicConstraints=critical,CA:TRUE",
            "-addext", "keyUsage=critical,digitalSignature,cRLSign,keyCertSign",
            "-out", str(ca_crt),
        ], check=True, capture_output=True)
    subprocess.run([ossl, "x509", "-in", str(ca_crt), "-outform", "der", "-out", str(ca_der)], check=True, capture_output=True)

    sans = [
        "DNS:api.revenuecat.com",
        "DNS:*.revenuecat.com",
        "DNS:revenuecat.com",
        "DNS:api.rc-backup.com",
        "DNS:*.rc-backup.com",
        "DNS:firebaseremoteconfig.googleapis.com",
        "DNS:firebaseremoteconfigrealtime.googleapis.com",
        "DNS:localhost",
        "IP:127.0.0.1",
    ]
    if server_ip:
        try:
            ipaddress.ip_address(server_ip)
            if f"IP:{server_ip}" not in sans:
                sans.append(f"IP:{server_ip}")
        except ValueError:
            pass
    if server_host:
        sans.append(f"DNS:{server_host}")
    elif server_ip and server_ip != "127.0.0.1":
        sans.append(f"DNS:{server_ip}.sslip.io")

    ext_cfg.write_text(
        "basicConstraints=CA:FALSE\n"
        "keyUsage=critical,digitalSignature,keyEncipherment\n"
        "extendedKeyUsage=serverAuth\n"
        f"subjectAltName={','.join(sans)}\n",
        encoding="utf-8",
    )
    csr = certs_dir / "server.csr"
    subprocess.run([ossl, "genrsa", "-out", str(srv_key), "2048"], check=True, capture_output=True)
    subprocess.run([
        ossl, "req", "-new", "-key", str(srv_key),
        "-subj", "/C=VN/O=KariScript/CN=api.revenuecat.com",
        "-out", str(csr),
    ], check=True, capture_output=True)
    subprocess.run([
        ossl, "x509", "-req", "-in", str(csr),
        "-CA", str(ca_crt), "-CAkey", str(ca_key), "-CAcreateserial",
        "-out", str(srv_crt), "-days", "825", "-sha256",
        "-extfile", str(ext_cfg),
    ], check=True, capture_output=True)
    for tmp in (csr, ext_cfg, certs_dir / "ca.srl"):
        if tmp.exists():
            tmp.unlink()


def parse_dns_qname(data: bytes, offset: int = 12):
    labels, curr = [], offset
    while curr < len(data):
        length = data[curr]
        if length == 0:
            curr += 1
            break
        if length & 0xC0 == 0xC0:
            curr += 2
            break
        curr += 1
        labels.append(data[curr:curr + length].decode("utf-8", errors="ignore"))
        curr += length
    return ".".join(labels).lower(), curr


def build_a_response(query: bytes, ip_str: str, ttl: int = 60) -> bytes:
    tx_id = query[:2]
    _, end_qname = parse_dns_qname(query, 12)
    question_section = query[12:end_qname + 4]
    answer_section = (
        b"\xc0\x0c\x00\x01\x00\x01"
        + struct.pack("!I", ttl)
        + b"\x00\x04"
        + socket.inet_aton(ip_str)
    )
    return tx_id + b"\x81\x80" + query[4:6] + b"\x00\x01\x00\x00\x00\x00" + question_section + answer_section


def build_empty_noerror_response(query: bytes) -> bytes:
    tx_id = query[:2]
    _, end_qname = parse_dns_qname(query, 12)
    question_section = query[12:end_qname + 4]
    return tx_id + b"\x81\x80" + query[4:6] + b"\x00\x00\x00\x00\x00\x00" + question_section


def forward_upstream_dns(query: bytes) -> bytes:
    for dns_server in UPSTREAM_DNS_LIST:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.settimeout(1.5)
        try:
            sock.sendto(query, (dns_server, UPSTREAM_PORT))
            resp, _ = sock.recvfrom(4096)
            return resp
        except Exception:
            continue
        finally:
            sock.close()
    return build_empty_noerror_response(query)


def process_dns_query(query_bytes: bytes, server_ip: str = SERVER_IP) -> bytes:
    if len(query_bytes) < 12:
        return b""
    try:
        qname, end_qname = parse_dns_qname(query_bytes, 12)
        if end_qname + 4 > len(query_bytes):
            return forward_upstream_dns(query_bytes)
        qtype, _ = struct.unpack("!HH", query_bytes[end_qname:end_qname + 4])

        if qname in SINKHOLE_DOMAINS or any(qname.endswith("." + d) for d in SINKHOLE_DOMAINS):
            return build_a_response(query_bytes, "0.0.0.0", ttl=3600) if qtype == 1 else build_empty_noerror_response(query_bytes)

        if qname in TARGET_DOMAINS or any(qname.endswith("." + d) for d in TARGET_DOMAINS):
            if qtype == 1:
                return build_a_response(query_bytes, server_ip, ttl=60)
            if qtype in (28, 65):
                return build_empty_noerror_response(query_bytes)

        return forward_upstream_dns(query_bytes)
    except Exception:
        return forward_upstream_dns(query_bytes)


def extract_rc_user_id(path: str, post_data: bytes = b"") -> str:
    if "/subscribers/" in path:
        uid = urllib.parse.unquote(path.split("/subscribers/", 1)[1].split("/")[0].split("?")[0]).strip()
        if uid:
            return uid
    if post_data:
        try:
            body_obj = json.loads(post_data.decode("utf-8", errors="ignore"))
            if isinstance(body_obj, dict) and body_obj.get("app_user_id"):
                return str(body_obj["app_user_id"])
        except Exception:
            pass
    return "kariscript_vip_user"


def get_locket_gold_json(app_user_id: str | None = None) -> bytes:
    uid = app_user_id or "kariscript_vip_user"
    now = datetime.datetime.now(datetime.timezone.utc)
    req_date = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    req_ms = int(now.timestamp() * 1000)
    purchased, expires, tx_id = "2008-10-18T10:10:14Z", "2038-10-18T10:10:14Z", "2000001108724193"

    base_sub = {
        "auto_resume_date": None, "billing_issues_detected_at": None,
        "display_name": "locket_1600_1y", "expires_date": expires,
        "grace_period_expires_date": None, "is_sandbox": False,
        "management_url": "https://apps.apple.com/account/subscriptions",
        "original_purchase_date": purchased, "ownership_type": "PURCHASED",
        "period_type": "normal", "price": {"amount": 399000.0, "currency": "VND"},
        "purchase_date": purchased, "refunded_at": None, "store": "app_store",
        "store_transaction_id": tx_id, "unsubscribe_detected_at": None,
    }
    base_ent = {
        "expires_date": expires, "grace_period_expires_date": None,
        "original_purchase_date": purchased, "ownership_type": "PURCHASED",
        "product_identifier": "locket_1600_1y", "product_plan_identifier": "locket_1600_1y",
        "purchase_date": purchased, "store": "app_store", "store_transaction_id": tx_id,
    }
    prods = (
        "locket_1600_1y", "locket_3600_1y", "locket_gold_yearly",
        "locket_gold_monthly", "locket_199_1m", "com.locket.gold.premium.yearly",
        "com.locket.Locket.CustomFilters", "com.locket.Locket.AILooks",
        "com.locket.Locket.FilterPack_10Photos_400", "com.locket.Locket.FilterPack_20Photos_500",
        "com.locket.Locket.FilterPack_10Photo", "com.locket.Locket.FilterPack_20Photo",
    )
    ent_keys = (
        "Gold", "gold", "locket_gold", "pro", "premium", "all_access",
        "custom_filters", "custom_filter", "allows_custom_filters",
        "create_look", "create_looks", "ai_looks", "ai_look", "ai_filters", "ai_filter",
        "looks", "look", "makeover", "appearance", "custom_appearance",
        "generative_filters", "generative_ai", "ai", "gen_ai", "ai_generation",
        "prompts", "prompt_filters", "avatar_generation", "ai_credits", "credits",
        "camera_filters", "camera_filter_custom", "camera_custom_filters", "custom_camera_filters",
        "holiday_effects", "holiday_filters", "holiday_moments", "view_holiday_moments",
        "can_view_holiday_effects", "camera_filter_holidays", "seasonal_effects",
        "seasonal_frames", "custom_frames", "frames", "widget_frames", "view_all_history",
        "view_history", "past_moments", "filters", "filter_pack", "effects",
        "effect_pack_10", "effect_pack_20", "filter_pack_10", "filter_pack_20",
        "yearbook", "recap", "calendar_rewind", "streak_freeze", "ghost_mode",
        "stealth_views", "music_preview",
    )
    return json.dumps({
        "request_date": req_date,
        "request_date_ms": req_ms,
        "subscriber": {
            "entitlements": {ek: dict(base_ent) for ek in ent_keys},
            "first_seen": purchased, "last_seen": req_date,
            "management_url": "https://apps.apple.com/account/subscriptions",
            "non_subscriptions": {}, "original_app_user_id": uid,
            "original_application_version": "1.0", "original_purchase_date": purchased,
            "other_purchases": {}, "request_date": req_date, "request_date_ms": req_ms,
            "subscriptions": {pid: {**base_sub, "display_name": pid, "product_identifier": pid, "product_plan_identifier": pid} for pid in prods},
            "subscriber_attributes": {
                "locket_gold_badge": {"value": "true", "updated_at_ms": req_ms},
                "locket_gold_badge_small": {"value": "true", "updated_at_ms": req_ms},
                "locket_gold_badge_text": {"value": "LOCKET GOLD SINCE 2008", "updated_at_ms": req_ms},
                "locket_gold_since": {"value": purchased, "updated_at_ms": req_ms},
                "locket_verified": {"value": "true", "updated_at_ms": req_ms},
                "verified": {"value": "true", "updated_at_ms": req_ms},
                "badge": {"value": "verified", "updated_at_ms": req_ms},
                "subscription_entitlement": {"value": "locket_gold", "updated_at_ms": req_ms},
                "is_gold": {"value": "true", "updated_at_ms": req_ms},
            },
        },
    }, indent=2).encode("utf-8")


def get_product_entitlement_mapping_json() -> bytes:
    all_ents = [
        "Gold", "gold", "locket_gold", "pro", "premium", "all_access",
        "custom_filters", "custom_filter", "allows_custom_filters",
        "create_look", "create_looks", "ai_looks", "ai_look", "ai_filters", "ai_filter",
        "looks", "look", "makeover", "appearance", "custom_appearance",
        "generative_filters", "generative_ai", "ai", "gen_ai", "ai_generation",
        "prompts", "prompt_filters", "avatar_generation", "ai_credits", "credits",
        "camera_filters", "camera_filter_custom", "camera_custom_filters", "custom_camera_filters",
        "holiday_effects", "holiday_filters", "holiday_moments", "view_holiday_moments",
        "can_view_holiday_effects", "camera_filter_holidays", "seasonal_effects",
        "seasonal_frames", "custom_frames", "frames", "widget_frames", "view_all_history",
        "view_history", "past_moments", "filters", "filter_pack", "effects",
        "effect_pack_10", "effect_pack_20", "filter_pack_10", "filter_pack_20",
        "yearbook", "recap", "calendar_rewind", "streak_freeze", "ghost_mode",
        "stealth_views", "music_preview",
    ]
    prods = [
        "locket_1600_1y", "locket_3600_1y", "locket_gold_yearly",
        "locket_gold_monthly", "locket_199_1m", "com.locket.gold.premium.yearly",
        "com.locket.Locket.CustomFilters", "com.locket.Locket.AILooks",
        "com.locket.Locket.FilterPack_10Photos_400", "com.locket.Locket.FilterPack_20Photos_500",
        "com.locket.Locket.FilterPack_10Photo", "com.locket.Locket.FilterPack_20Photo",
    ]
    return json.dumps({
        "product_entitlement_mapping": {p: {"product_identifier": p, "entitlements": all_ents} for p in prods}
    }, indent=2).encode("utf-8")


def get_rc_offerings_json() -> bytes:
    return json.dumps({
        "current_offering_id": "default",
        "offerings": [{
            "description": "Default Offering",
            "identifier": "default",
            "packages": [
                {"identifier": "$rc_annual", "platform_product_identifier": "locket_1600_1y"},
                {"identifier": "$rc_monthly", "platform_product_identifier": "locket_199_1m"},
            ],
        }],
    }, indent=2).encode("utf-8")


def get_firebase_config_json() -> bytes:
    if RC_CONFIG_PATH.exists() and RC_CONFIG_PATH.stat().st_size > 1000:
        return RC_CONFIG_PATH.read_bytes()
    return json.dumps({
        "state": "UPDATE",
        "appName": "Locket",
        "templateVersion": "999999999",
        "entries": {
            "video_duration": "60.0", "max_duration": "60.0",
            "gold_max_duration": "60.0", "video_max_duration": "60.0",
            "can_upload_video": "true", "upload_video_duration": "60.0",
            "microphone_enabled": "true",
        },
    }).encode("utf-8")


class ThreadedHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True


class PortalHandler(BaseHTTPRequestHandler):
    """Lightweight static handler serving `dns/public/` (CSP-hardened)."""
    server_version = "KariScriptDNS"
    sys_version = ""

    def log_message(self, format, *args):
        pass

    def _serve_static(self, head: bool = False) -> None:
        path = urllib.parse.urlsplit(self.path).path
        if path == "/healthz":
            body, mime, status = b'{"status":"ok","mode":"portal"}', "application/json", 200
        elif path in PORTAL_ROUTES:
            rel, mime = PORTAL_ROUTES[path]
            try:
                body, status = (PUBLIC / rel).read_bytes(), 200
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
            self.send_header("Content-Disposition", f'attachment; filename="{path.rsplit("/", 1)[1]}"')
        self.end_headers()
        if not head:
            self.wfile.write(body)

    def do_GET(self):
        self._serve_static(False)

    def do_HEAD(self):
        self._serve_static(True)


class InspectorHandler(BaseHTTPRequestHandler):
    """Live Shadowrocket packet collector, diagnostic dashboard & local Pillow filter server."""
    default_base_url = "http://127.0.0.1:8080"
    server_version = "KariScriptInspector"
    sys_version = ""

    def log_message(self, format, *args):
        pass

    def _base_url(self) -> str:
        host = (self.headers.get("Host") or "").strip()
        if host:
            return f"http://{host}"
        return self.default_base_url

    def _send_bytes(self, status: int, content_type: str, body: bytes, extra_headers: dict | None = None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Connection", "close")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path, qs = parsed.path, urllib.parse.parse_qs(parsed.query)

        if path == "/healthz":
            self._send_bytes(200, "application/json", b'{"status":"ok","mode":"inspector"}')
            return
        if path in ("/", "/inspector"):
            self._send_bytes(200, "text/html; charset=utf-8", INSPECTOR_HTML.encode("utf-8"))
            return
        if path == "/api/inspector/events":
            self._send_bytes(200, "application/json; charset=utf-8", json.dumps(INSPECT_STORE.summary(), ensure_ascii=False).encode("utf-8"))
            return
        if path == "/inspector.module":
            gate = "subscriber" if qs.get("gate", ["enabled"])[0] == "subscriber" else "enabled"
            frame = qs.get("frame", ["1"])[0] not in ("0", "off", "false")
            fsrv = qs.get("filter_server", ["0"])[0] in ("1", "true")
            mod_txt = render_inspector_module(self._base_url(), gate=gate, frame=frame, filter_server=fsrv)
            self._send_bytes(200, "text/plain; charset=utf-8", mod_txt.encode("utf-8"), {
                "Content-Disposition": 'inline; filename="KariScript_Inspector.module"',
            })
            return
        if path.startswith("/locket-filters/"):
            img_id = path.split("/locket-filters/", 1)[1]
            data = FILTER_ENGINE.get_cached(img_id)
            if data is None:
                self._send_bytes(404, "text/plain", b"Not found")
                return
            self._send_bytes(200, "image/jpeg", data)
            return
        if path.startswith("/scripts/"):
            rel = path[len("/scripts/"):].lstrip("/")
            cand = (SCRIPTS_DIR / rel).resolve()
            if not cand.is_relative_to(SCRIPTS_DIR.resolve()) or not cand.exists() or not cand.is_file():
                self._send_bytes(404, "text/plain", b"Not found")
                return
            mime = "application/javascript; charset=utf-8" if cand.suffix == ".js" else ("image/png" if cand.suffix == ".png" else "application/json; charset=utf-8")
            self._send_bytes(200, mime, cand.read_bytes())
            return

        self._send_bytes(404, "text/plain", b"Not found")

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(length) if length > 0 else b""
        path = urllib.parse.urlparse(self.path).path

        if path == "/__inspect":
            try:
                ev = json.loads(post_data.decode("utf-8"))
                INSPECT_STORE.record(ev if isinstance(ev, dict) else {"body": str(ev)})
                self._send_bytes(200, "application/json", b'{"ok":true}')
            except Exception as exc:
                self._send_bytes(400, "application/json", json.dumps({"error": str(exc)}).encode("utf-8"))
            return

        if path == "/api/inspector/clear":
            INSPECT_STORE.clear()
            self._send_bytes(200, "application/json", b'{"cleared":true}')
            return

        if "generateFilteredImage" in path:
            try:
                req_json = json.loads(post_data.decode("utf-8") or "{}")
                node = req_json.get("data", req_json) if isinstance(req_json, dict) else {}
                img_url = str(node.get("image_url", ""))
                fid = str(node.get("filter_id") or node.get("filterId") or node.get("filter") or "")
                INSPECT_STORE.record({"source": "pillow", "phase": "req", "method": "POST", "url": path, "status": 200, "body": json.dumps({"filter_id": fid, "has_url": bool(img_url)})})
                out_name = FILTER_ENGINE.process(img_url, fid)
                out_url = f"{self._base_url()}/locket-filters/{out_name}"
                self._send_bytes(200, "application/json; charset=utf-8", json.dumps({"result": {"data": {"output_url": out_url}, "status": 200}}).encode("utf-8"))
            except Exception as exc:
                INSPECT_STORE.record({"source": "pillow", "phase": "res", "method": "POST", "url": path, "status": 400, "body": str(exc)})
                self._send_bytes(400, "application/json; charset=utf-8", json.dumps({"error": {"message": str(exc), "status": 400}}).encode("utf-8"))
            return

        self._send_bytes(404, "application/json", b'{"error":"not_found"}')


class LocketServerHandler(BaseHTTPRequestHandler):
    """Full VPS DoH + RevenueCat/Firebase Mock HTTPS + One-Tap Portal handler."""
    server_ip = SERVER_IP
    server_host = SERVER_HOST
    certs_dir = CERTS_DIR

    def log_message(self, format, *args):
        pass

    def _send_bytes(self, status: int, content_type: str, body: bytes, extra_headers: dict | None = None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Connection", "close")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path, qs = parsed.path, urllib.parse.parse_qs(parsed.query)
        host_header = self.headers.get("Host", "").lower()

        if path == "/healthz":
            self._send_bytes(200, "application/json", b'{"status":"ok","mode":"locket-dns-mock"}')
            return

        if "/dns-query" in path:
            dns_b64 = qs.get("dns", [None])[0]
            if not dns_b64:
                self._send_bytes(400, "text/plain", b"Missing dns parameter")
                return
            dns_b64 += "=" * ((4 - len(dns_b64) % 4) % 4)
            resp = process_dns_query(base64.urlsafe_b64decode(dns_b64), self.server_ip)
            self._send_bytes(200, "application/dns-message", resp)
            return

        if "product_entitlement_mapping" in path:
            self._send_bytes(200, "application/json; charset=utf-8", get_product_entitlement_mapping_json())
            return

        if "offerings" in path:
            self._send_bytes(200, "application/json; charset=utf-8", get_rc_offerings_json())
            return

        if "/v1/subscribers" in path or "/v1/receipts" in path or "revenuecat" in host_header or "rc-backup" in host_header:
            self._send_bytes(200, "application/json; charset=utf-8", get_locket_gold_json(extract_rc_user_id(path)))
            return

        if "remoteconfig" in path or "firebaseremoteconfig" in host_header or "firebase:fetch" in path:
            payload = get_firebase_config_json()
            self._send_bytes(200, "application/json; charset=utf-8", payload, {"ETag": f'"kariscript-{len(payload)}"'})
            return

        if path.endswith(".mobileconfig") or path in ("/profile", "/download"):
            username = qs.get("username", [None])[0]
            ensure_certs(self.server_ip, self.server_host, self.certs_dir)
            data = profile_bytes("locket-dns", self.server_ip, self.server_host or None, self.certs_dir / "ca.der", username)
            self._send_bytes(200, "application/x-apple-aspen-config", data, {
                "Content-Disposition": 'attachment; filename="KariScript_Locket_DNS.mobileconfig"',
            })
            return

        if path in ("/ca.crt", "/ca.der"):
            ensure_certs(self.server_ip, self.server_host, self.certs_dir)
            data = (self.certs_dir / path.lstrip("/")).read_bytes()
            ctype = "application/x-x509-ca-cert" if path.endswith(".crt") else "application/pkix-cert"
            self._send_bytes(200, ctype, data)
            return

        # Serve the unified portal HTML with the VPS .mobileconfig download path
        html_file = PUBLIC / "index.html"
        if html_file.exists():
            html_bytes = html_file.read_text(encoding="utf-8").replace(
                "profiles/kariscript-locket-dns.mobileconfig", "/Locket_DNS.mobileconfig"
            ).encode("utf-8")
            self._send_bytes(200, "text/html; charset=utf-8", html_bytes)
            return

        self._send_bytes(200, "application/json", b'{"status":"ok"}')

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(length) if length > 0 else b""
        host_header = self.headers.get("Host", "").lower()
        path = urllib.parse.urlparse(self.path).path

        if "/dns-query" in path:
            self._send_bytes(200, "application/dns-message", process_dns_query(post_data, self.server_ip))
            return

        if "remoteconfig" in path or "firebaseremoteconfig" in host_header or "firebase:fetch" in path:
            payload = get_firebase_config_json()
            self._send_bytes(200, "application/json; charset=utf-8", payload, {"ETag": f'"kariscript-{len(payload)}"'})
            return

        if "product_entitlement_mapping" in path:
            self._send_bytes(200, "application/json; charset=utf-8", get_product_entitlement_mapping_json())
            return

        if "offerings" in path:
            self._send_bytes(200, "application/json; charset=utf-8", get_rc_offerings_json())
            return

        if "/attributes" in path:
            self._send_bytes(200, "application/json", b'{"status":"ok"}')
            return

        if "/receipts" in path or "/subscribers" in path or "revenuecat" in host_header or "rc-backup" in host_header:
            self._send_bytes(200, "application/json; charset=utf-8", get_locket_gold_json(extract_rc_user_id(path, post_data)))
            return

        self._send_bytes(200, "application/json", b'{"status":"ok"}')


def main():
    parser = argparse.ArgumentParser(description="KariScript Unified DNS & Inspector Server")
    parser.add_argument("--mode", choices=("doh", "portal", "inspector"), default="doh")
    parser.add_argument("--bind", default="127.0.0.1", help="Bind IP for --mode portal / inspector")
    parser.add_argument("--port", type=int, default=8080, help="Port for --mode portal / inspector")
    parser.add_argument("--ip", default=SERVER_IP, help="Public IPv4 for --mode doh")
    parser.add_argument("--host", default=SERVER_HOST, help="DoH hostname for --mode doh")
    parser.add_argument("--https-port", type=int, default=HTTPS_PORT)
    parser.add_argument("--http-port", type=int, default=HTTP_PORT)
    parser.add_argument("--no-http", action="store_true")
    args = parser.parse_args()

    if args.mode == "portal":
        build()
        port = 8765 if "--port" not in sys.argv else args.port
        with ThreadedHTTPServer((args.bind, port), PortalHandler) as srv:
            print(f"[KariScript Portal] http://{args.bind}:{port}/", flush=True)
            srv.serve_forever()
        return

    if args.mode == "inspector":
        bind_ip = "0.0.0.0" if "--bind" not in sys.argv else args.bind
        lan_ip = detect_lan_ip()
        base_url = f"http://{lan_ip}:{args.port}"
        INSPECT_STORE.print_stdout = True
        InspectorHandler.default_base_url = base_url

        # Lightweight UDP DNS Query Sniffer (port 5353) so zero Locket hostnames are missed
        def _udp_dns_sniffer():
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            try:
                sock.bind((bind_ip, 5353))
            except OSError as exc:
                print(f"[DNS Sniffer 5353 disabled: {exc}]", flush=True)
                return
            seen_recent: dict[str, float] = {}
            def _handle_pkt(pkt: bytes, addr):
                try:
                    qname, _ = parse_dns_qname(pkt, 12)
                    if qname:
                        now_ts = time.time()
                        if now_ts - seen_recent.get(qname, 0) > 10:
                            seen_recent[qname] = now_ts
                            INSPECT_STORE.record({"source": "dns", "phase": "req", "method": "DNS", "url": f"dns://{qname}", "status": 0, "note": "dns_query"})
                    resp = forward_upstream_dns(pkt)
                    sock.sendto(resp, addr)
                except Exception:
                    pass
            while True:
                try:
                    pkt, addr = sock.recvfrom(4096)
                    threading.Thread(target=_handle_pkt, args=(pkt, addr), daemon=True).start()
                except Exception:
                    break

        threading.Thread(target=_udp_dns_sniffer, daemon=True).start()
        with ThreadedHTTPServer((bind_ip, args.port), InspectorHandler) as srv:
            print("=" * 64, flush=True)
            print(f"[KariScript Live Shadowrocket Inspector + Pillow Filter Engine]", flush=True)
            print(f"  Dashboard : {base_url}/", flush=True)
            print(f"  Module URL: {base_url}/inspector.module", flush=True)
            print(f"  DNS Log   : {lan_ip}:5353 (UDP passthrough)", flush=True)
            print(f"  1-Tap URL : shadowrocket://install?module={urllib.parse.quote(base_url + '/inspector.module', safe='')}", flush=True)
            print("=" * 64, flush=True)
            srv.serve_forever()
        return

    ensure_certs(args.ip, args.host, CERTS_DIR)
    LocketServerHandler.server_ip = args.ip
    LocketServerHandler.server_host = args.host

    if not args.no_http and args.http_port > 0:
        http_srv = ThreadedHTTPServer(("0.0.0.0", args.http_port), LocketServerHandler)
        threading.Thread(target=http_srv.serve_forever, daemon=True).start()

    https_srv = ThreadedHTTPServer(("0.0.0.0", args.https_port), LocketServerHandler)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(certfile=str(CERTS_DIR / "server.crt"), keyfile=str(CERTS_DIR / "server.key"))
    https_srv.socket = ctx.wrap_socket(https_srv.socket, server_side=True)
    print(f"[KariScript DoH] https://{args.ip}:{args.https_port}/ (host={args.host or args.ip + '.sslip.io'})", flush=True)
    https_srv.serve_forever()


if __name__ == "__main__":
    main()
