#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KariScript Locket Gold — Self-Hosted DoH + HTTPS Mock Server (AGPL-3.0)
- Generates fresh private Root CA & Server Certificate per deployment (never uses leaked keys).
- RFC 8484 DoH Engine (GET/POST /dns-query): spoofs Locket/RevenueCat/Firebase A records to SERVER_IP
  and returns empty NOERROR for AAAA (28) & HTTPS/SVCB (65) to force IPv4/TCP.
- Mock HTTPS Engine: unlocks RevenueCat Gold + FilterPack, Firebase Remote Config 60s/4K,
  and Locket CloudFunctions/API (fetchUserV2, getUser, changeProfileInfo, photoboothMoment, generateFilteredImage).
- Web Portal: serves /, /Locket_DNS.mobileconfig, /ca.crt, /ca.der, /healthz.
"""
from __future__ import annotations
import argparse
import base64
import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
import ipaddress
import json
import os
from pathlib import Path
import plistlib
import shutil
import socket
from socketserver import ThreadingMixIn
import ssl
import struct
import subprocess
import threading
import urllib.parse
import uuid

BASE_DIR = Path(__file__).resolve().parent
CERTS_DIR = BASE_DIR / "certs"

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
    "us-central1-locket-4252a.cloudfunctions.net",
    "api.locketcamera.com",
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
}

ALL_MATCH_DOMAINS = sorted(TARGET_DOMAINS | SINKHOLE_DOMAINS)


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
    ca_key = certs_dir / "ca.key"
    ca_crt = certs_dir / "ca.crt"
    ca_der = certs_dir / "ca.der"
    srv_key = certs_dir / "server.key"
    srv_crt = certs_dir / "server.crt"
    ext_cfg = certs_dir / "server_ext.cnf"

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
        "DNS:us-central1-locket-4252a.cloudfunctions.net",
        "DNS:api.locketcamera.com",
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
    labels = []
    curr = offset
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
            if qtype in (28, 65):  # Strip AAAA & HTTPS/SVCB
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
    purchased = "2005-07-18T10:10:14Z"
    expires = "2099-12-31T23:59:59Z"
    tx_id = "2000001108724193"

    base_sub = {
        "auto_resume_date": None,
        "billing_issues_detected_at": None,
        "display_name": "locket_1600_1y",
        "expires_date": expires,
        "grace_period_expires_date": None,
        "is_sandbox": False,
        "management_url": "https://apps.apple.com/account/subscriptions",
        "original_purchase_date": purchased,
        "ownership_type": "PURCHASED",
        "period_type": "normal",
        "price": {"amount": 399000.0, "currency": "VND"},
        "purchase_date": purchased,
        "refunded_at": None,
        "store": "app_store",
        "store_transaction_id": tx_id,
        "unsubscribe_detected_at": None,
    }
    base_ent = {
        "expires_date": expires,
        "grace_period_expires_date": None,
        "original_purchase_date": purchased,
        "ownership_type": "PURCHASED",
        "product_identifier": "locket_1600_1y",
        "product_plan_identifier": "locket_1600_1y",
        "purchase_date": purchased,
        "store": "app_store",
        "store_transaction_id": tx_id,
    }
    locket_prods = [
        "locket_1600_1y", "locket_3600_1y", "locket_gold_yearly",
        "locket_gold_monthly", "locket_199_1m", "com.locket.gold.premium.yearly",
    ]
    filter_prods = [
        "com.locket.Locket.CustomFilters",
        "com.locket.Locket.AILooks",
        "com.locket.Locket.FilterPack_10Photos_400",
        "com.locket.Locket.FilterPack_20Photos_500",
        "com.locket.Locket.FilterPack_10Photo",
        "com.locket.Locket.FilterPack_20Photo",
    ]
    subscriptions = {
        pid: {**base_sub, "display_name": pid, "product_identifier": pid, "product_plan_identifier": pid}
        for pid in locket_prods + filter_prods
    }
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
    entitlements = {ek: dict(base_ent) for ek in ent_keys}
    return json.dumps({
        "request_date": req_date,
        "request_date_ms": req_ms,
        "subscriber": {
            "entitlements": entitlements,
            "first_seen": purchased,
            "last_seen": req_date,
            "management_url": "https://apps.apple.com/account/subscriptions",
            "non_subscriptions": {},
            "original_app_user_id": uid,
            "original_application_version": "1.0",
            "original_purchase_date": purchased,
            "other_purchases": {},
            "request_date": req_date,
            "request_date_ms": req_ms,
            "subscriptions": subscriptions,
            "subscriber_attributes": {
                "locket_gold_badge": {"value": "true", "updated_at_ms": req_ms},
                "locket_gold_badge_small": {"value": "true", "updated_at_ms": req_ms},
                "locket_gold_badge_text": {"value": "LOCKET GOLD SINCE 2005", "updated_at_ms": req_ms},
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
    fb_file = BASE_DIR / "locket_full_firebase.json"
    if fb_file.exists() and fb_file.stat().st_size > 1000:
        return fb_file.read_bytes()
    return json.dumps({
        "state": "UPDATE",
        "appName": "Locket",
        "templateVersion": "999999999",
        "entries": {
            "video_duration": "60.0",
            "max_duration": "60.0",
            "gold_max_duration": "60.0",
            "video_max_duration": "60.0",
            "can_upload_video": "true",
            "upload_video_duration": "60.0",
            "microphone_enabled": "true",
            "state": "UPDATE",
        },
    }).encode("utf-8")


def generate_locket_profile_bytes(
    server_ip: str = SERVER_IP,
    server_host: str = SERVER_HOST,
    certs_dir: Path = CERTS_DIR,
    username: str | None = None,
) -> bytes:
    ensure_certs(server_ip, server_host, certs_dir)
    ca_der_bytes = (certs_dir / "ca.der").read_bytes()
    doh_host = server_host or (f"{server_ip}.sslip.io" if server_ip != "127.0.0.1" else "localhost")
    top_uuid = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"kariscript.locket.{username or 'default'}")).upper()
    ca_uuid = str(uuid.uuid5(uuid.NAMESPACE_DNS, "kariscript.locket.ca")).upper()
    dns_uuid = str(uuid.uuid5(uuid.NAMESPACE_DNS, "kariscript.locket.dns")).upper()
    label = f"KariScript • Locket Gold DNS ({username})" if username else "KariScript • Locket Gold DNS"

    profile = {
        "PayloadDisplayName": label,
        "PayloadDescription": "KariScript Self-Hosted Locket Gold DoH + Root CA",
        "PayloadIdentifier": "io.github.karis-tlg.kariscript.locket-dns",
        "PayloadOrganization": "KariScript",
        "PayloadRemovalDisallowed": False,
        "PayloadType": "Configuration",
        "PayloadUUID": top_uuid,
        "PayloadVersion": 1,
        "PayloadContent": [
            {
                "PayloadType": "com.apple.security.root",
                "PayloadVersion": 1,
                "PayloadIdentifier": "io.github.karis-tlg.kariscript.locket-ca",
                "PayloadUUID": ca_uuid,
                "PayloadDisplayName": "KariScript Locket Root CA",
                "PayloadDescription": "Bật tin cậy trong Cài đặt > Giới thiệu > Cài đặt tin cậy chứng nhận",
                "PayloadCertificateFileName": "KariScript_Locket_Root_CA.der",
                "PayloadContent": ca_der_bytes,
            },
            {
                "PayloadType": "com.apple.dnsSettings.managed",
                "PayloadVersion": 1,
                "PayloadIdentifier": "io.github.karis-tlg.kariscript.locket-doh",
                "PayloadUUID": dns_uuid,
                "PayloadDisplayName": "KariScript Locket DoH",
                "DNSSettings": {
                    "DNSProtocol": "HTTPS",
                    "ServerURL": f"https://{doh_host}/dns-query",
                    "ServerAddresses": [server_ip],
                    "SupplementalMatchDomains": ALL_MATCH_DOMAINS,
                },
                "OnDemandRules": [{"Action": "Connect"}],
            },
        ],
    }
    return plistlib.dumps(profile, fmt=plistlib.FMT_XML)


class ThreadedHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True


class LocketServerHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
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
        self.send_header("Connection", "close")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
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

        if "cloudfunctions" in host_header or "locketcamera" in host_header or any(k in path for k in ("fetchUser", "getUser", "changeProfileInfo", "photobooth", "generateFilteredImage")):
            self._send_bytes(200, "application/json; charset=utf-8", json.dumps({
                "status": "success",
                "result": {
                    "status": 200, "is_vip": True, "vip": True, "gold": True,
                    "is_gold": True, "badge": "locket_gold", "badge_tier": "gold",
                    "show_badge": True, "unlocked": True, "is_locked": False,
                },
            }).encode("utf-8"))
            return

        if path.endswith(".mobileconfig") or path in ("/profile", "/download"):
            username = qs.get("username", [None])[0]
            data = generate_locket_profile_bytes(self.server_ip, self.server_host, self.certs_dir, username)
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

        html = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KariScript · Locket Gold</title>
<style>:root{{--bg:#0b1020;--panel:#151d30;--ink:#f1f5ff;--muted:#9aa8c2;--accent:#a9d8ff;--gold:#ffd166;--border:#2d3a53}}*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:radial-gradient(ellipse at 50% 0,#1b3452,var(--bg) 65%);color:var(--ink);font:15px/1.5 system-ui,-apple-system,sans-serif}}main{{width:min(460px,100%);display:flex;flex-direction:column;gap:14px}}header{{text-align:center}}.brand{{font-size:12px;font-weight:800;letter-spacing:.18em;color:var(--gold)}}h1{{font-size:28px;margin:6px 0 4px}}.sub{{margin:0;color:var(--muted);font-size:13px}}.card{{background:var(--panel);border:1px solid var(--border);border-radius:18px;padding:20px}}.label{{font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--accent);text-transform:uppercase;margin-bottom:10px}}.btn{{display:block;width:100%;text-align:center;border:0;border-radius:12px;padding:13px 14px;font:650 15px/1.2 inherit;text-decoration:none;cursor:pointer}}.btn-gold{{background:var(--gold);color:#1a1400}}.btn-blue{{background:var(--accent);color:#0b1629}}select{{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:#0b1020;color:var(--ink);font:inherit;margin-bottom:12px}}.hint{{margin:10px 0 0;color:var(--muted);font-size:12px;text-align:center}}</style></head>
<body><main><header><div class="brand">KARISCRIPT</div><h1>Locket Gold</h1><p class="sub">Server: {self.server_ip}</p></header>
<section class="card"><div class="label">1 · DNS Locket Gold</div><a class="btn btn-gold" href="/Locket_DNS.mobileconfig">Tải DNS Locket Gold</a><p class="hint">Cài hồ sơ &rarr; Bật tin cậy <b>KariScript Locket Root CA</b></p></section>
<section class="card"><div class="label">2 · Module Proxy (1-Chạm)</div><select id="s"><option value="shadowrocket">Shadowrocket</option><option value="surge">Surge</option><option value="loon">Loon</option><option value="stash">Stash</option><option value="egern">Egern</option><option value="qx">Quantumult X</option><option value="lancex">LanceX</option></select><a id="b" class="btn btn-blue" href="#">Cài 1-Chạm vào Shadowrocket</a></section></main>
<script>(function(){{var B="https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/",A={{shadowrocket:["Shadowrocket","KariScript_Locket_Shadowrocket.module",function(u){{return"shadowrocket://install?module="+encodeURIComponent(u)}}],surge:["Surge","KariScript_Locket_Surge.sgmodule",function(u){{return"surge:///install-module?url="+encodeURIComponent(u)}}],loon:["Loon","KariScript_Locket_Loon.plugin",function(u){{return"loon://import?plugin="+encodeURIComponent(u)}}],stash:["Stash","KariScript_Locket_Stash.stoverride",function(u){{return"stash://install-override?url="+encodeURIComponent(u)}}],egern:["Egern","KariScript_Locket_Egern.yaml",function(u){{return"egern:/modules/new?url="+encodeURIComponent(u)}}],qx:["Quantumult X","KariScript_Locket_QuantumultX.snippet",function(u){{return"quantumult-x:///add-resource?remote-resource="+encodeURIComponent(JSON.stringify({{rewrite_remote:[u+", tag=KariScript Locket, enabled=true"]}}))}}],lancex:["LanceX","KariScript_Locket_LanceX.module",function(u){{return"lancex://install?module="+encodeURIComponent(u)}}]}},s=document.getElementById("s"),b=document.getElementById("b");function u(){{var c=A[s.value];b.href=c[2](B+c[1]);b.textContent="Cài 1-Chạm vào "+c[0]}}s.onchange=u;u()}})();</script></body></html>"""
        self._send_bytes(200, "text/html; charset=utf-8", html.encode("utf-8"))

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(length) if length > 0 else b""
        host_header = self.headers.get("Host", "").lower()
        path = urllib.parse.urlparse(self.path).path

        if "/dns-query" in path:
            resp = process_dns_query(post_data, self.server_ip)
            self._send_bytes(200, "application/dns-message", resp)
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

        if "cloudfunctions" in host_header or "locketcamera" in host_header or any(k in path for k in ("fetchUser", "getUser", "changeProfileInfo", "photobooth", "generateFilteredImage")):
            self._send_bytes(200, "application/json; charset=utf-8", json.dumps({
                "status": "success",
                "result": {
                    "status": 200, "is_vip": True, "vip": True, "gold": True,
                    "is_gold": True, "badge": "locket_gold", "badge_tier": "gold",
                    "show_badge": True, "unlocked": True, "is_locked": False,
                    "data": {"badge": "locket_gold", "badge_tier": "gold", "is_gold": True},
                },
            }).encode("utf-8"))
            return

        self._send_bytes(200, "application/json", b'{"status":"ok"}')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ip", default=SERVER_IP)
    parser.add_argument("--host", default=SERVER_HOST)
    parser.add_argument("--http-port", type=int, default=HTTP_PORT)
    parser.add_argument("--https-port", type=int, default=HTTPS_PORT)
    args = parser.parse_args()

    LocketServerHandler.server_ip = args.ip
    LocketServerHandler.server_host = args.host
    ensure_certs(args.ip, args.host, CERTS_DIR)

    if args.http_port > 0:
        http_srv = ThreadedHTTPServer(("0.0.0.0", args.http_port), LocketServerHandler)
        threading.Thread(target=http_srv.serve_forever, daemon=True).start()
        print(f"HTTP portal listening on 0.0.0.0:{args.http_port}", flush=True)

    https_srv = ThreadedHTTPServer(("0.0.0.0", args.https_port), LocketServerHandler)
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(certfile=str(CERTS_DIR / "server.crt"), keyfile=str(CERTS_DIR / "server.key"))
    https_srv.socket = ctx.wrap_socket(https_srv.socket, server_side=True)
    print(f"HTTPS & DoH server listening on 0.0.0.0:{args.https_port} (SERVER_IP={args.ip})", flush=True)
    https_srv.serve_forever()


if __name__ == "__main__":
    main()
