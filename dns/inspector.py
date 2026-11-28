#!/usr/bin/env python3
"""KariScript Shadowrocket Live Packet Inspector & Local Pillow Filter Engine."""
from __future__ import annotations

import datetime
import io
import json
import re
import socket
import threading
import time
import urllib.parse
import urllib.request
import uuid
from collections import OrderedDict
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
ASSETS_DIR = ROOT_DIR / "scripts" / "locket" / "assets"
LOGS_DIR = Path(__file__).resolve().parent / "logs"

ALLOWED_IMAGE_HOST_SUFFIXES = (
    "firebasestorage.googleapis.com",
    "cdn.locketcamera.com",
    "storage.googleapis.com",
    "public.locketcamera.com",
)

P_CATEGORIES = [
    ("P0 · Photobook / Groups",   ("getGroupsState", "scrapbook", "photobook")),
    ("P0 · Camera / Theme / RC",  ("firebaseremoteconfig", "camera_theme", "setClientData")),
    ("P0 · Photo Reply",          ("reply", "sendChatMessage", "moment")),
    ("P1 · Filters & Frames",     ("getFilters", "generateFilteredImage", "createLook", "filter")),
    ("P1 · PhotoBooth",           ("photobooth",)),
    ("P1 · Rewind & Rollcall",    ("rollcall", "rewind", "getRollcallPosts")),
    ("P1 · Chat & Reactions",     ("reactToMoment", "markAsRead", "chat")),
    ("P2 · Views & Profile",      ("fetchUser", "getUser", "getAccount", "changeProfileInfo", "getMomentViews", "markMomentAsViewed", "getLatestMoment")),
    ("RevenueCat Billing",        ("revenuecat.com", "rc-backup.com")),
]


def detect_lan_ip() -> str:
    """Return best-effort LAN IPv4 address for mobile device testing on the same Wi-Fi."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("1.1.1.1", 80))
            ip = s.getsockname()[0]
            if ip and not ip.startswith("127."):
                return ip
    except OSError:
        pass
    return "127.0.0.1"


def classify_event(ev: dict) -> tuple[str, list[str]]:
    """Classify an intercepted packet into a P0/P1/P2 category and flag any errors/warnings."""
    url = str(ev.get("url", ""))
    status = int(ev.get("status", 0) or 0)
    body = str(ev.get("body", "") or "")
    note = str(ev.get("note", "") or "")

    category = "Other Locket API"
    low_url = url.lower()
    for label, kws in P_CATEGORIES:
        if any(k.lower() in low_url for k in kws):
            category = label
            break

    flags: list[str] = []
    if status >= 400:
        flags.append(f"HTTP_{status}")
    if re.search(r'"errors?"\s*:', body) and '"errors":[]' not in body.replace(" ", ""):
        flags.append("JSON_ERROR")
    if '"requires_gold":true' in body.replace(" ", "").lower() or '"is_locked":true' in body.replace(" ", "").lower():
        flags.append("FEATURE_LOCKED")
    if '"NO_CHANGE"' in body:
        flags.append("RC_NO_CHANGE")
    if "getFilters" in url and '"filters":[]' in body.replace(" ", ""):
        flags.append("EMPTY_FILTERS")
    if note == "local_mock":
        flags.append("MOCKED_200")
    return category, flags


class InspectStore:
    """Thread-safe packet capture store with console diagnostics and JSONL persistence."""

    def __init__(self, max_items: int = 500, persist: bool = True, print_stdout: bool = False):
        self._lock = threading.Lock()
        self._events: list[dict] = []
        self._max_items = max_items
        self._persist = persist
        self.print_stdout = print_stdout
        self._seq = 0

    def record(self, raw_ev: dict) -> dict:
        cat, flags = classify_event(raw_ev)
        ev = {
            "seq": 0,
            "ts": raw_ev.get("ts") or datetime.datetime.now().isoformat(timespec="seconds"),
            "source": str(raw_ev.get("source", "locket")),
            "phase": str(raw_ev.get("phase", "")),
            "method": str(raw_ev.get("method", "")),
            "url": str(raw_ev.get("url", "")),
            "status": int(raw_ev.get("status", 0) or 0),
            "category": cat,
            "flags": flags,
            "note": str(raw_ev.get("note", "")),
            "headers": raw_ev.get("headers") if isinstance(raw_ev.get("headers"), dict) else {},
            "body": raw_ev.get("body"),
        }
        with self._lock:
            self._seq += 1
            ev["seq"] = self._seq
            self._events.append(ev)
            if len(self._events) > self._max_items:
                self._events = self._events[-self._max_items:]

        if self._persist:
            try:
                LOGS_DIR.mkdir(parents=True, exist_ok=True)
                with (LOGS_DIR / "inspector.jsonl").open("a", encoding="utf-8") as fh:
                    fh.write(json.dumps(ev, ensure_ascii=False) + "\n")
            except OSError:
                pass

        if self.print_stdout:
            short_url = ev["url"].split("?", 1)[0].replace("https://", "")
            flag_str = f"  !! [{','.join(flags)}]" if flags else ""
            st_str = str(ev["status"]) if ev["status"] else "---"
            print(f"[{ev['seq']:04d}] {ev['phase'].upper():4s} {ev['method']:4s} {st_str:3s} [{cat}] {short_url}{flag_str}", flush=True)
            if any(f.startswith("HTTP_") or f in ("JSON_ERROR", "FEATURE_LOCKED") for f in flags) and ev["body"]:
                print(f"       BODY: {str(ev['body'])[:320]}", flush=True)

        return ev

    def summary(self) -> dict:
        with self._lock:
            evs = list(self._events)
        coverage: dict[str, int] = {name: 0 for name, _ in P_CATEGORIES}
        errors: list[dict] = []
        for e in evs:
            if e["category"] in coverage:
                coverage[e["category"]] += 1
            if any(f.startswith("HTTP_") or f in ("JSON_ERROR", "FEATURE_LOCKED", "RC_NO_CHANGE") for f in e["flags"]):
                errors.append(e)
        return {
            "total": len(evs),
            "error_count": len(errors),
            "coverage": coverage,
            "errors": list(reversed(errors[-40:])),
            "events": list(reversed(evs[-120:])),
        }

    def clear(self) -> None:
        with self._lock:
            self._events.clear()
        try:
            logf = LOGS_DIR / "inspector.jsonl"
            if logf.exists():
                logf.unlink()
        except OSError:
            pass


class PillowFilterEngine:
    """Self-hosted Pillow photo color grading & custom frame compositing engine."""

    COLOR_PRESETS: dict[str, dict] = {
        "photo_effect_co_dien":      {"sat": 0.72, "con": 1.12, "bri": 0.98, "tint": (118, 88, 56, 44)},
        "photo_effect_dem_xanh":     {"sat": 0.85, "con": 1.15, "bri": 0.92, "tint": (15, 29, 64, 58)},
        "photo_effect_film":         {"sat": 0.92, "con": 1.18, "bri": 1.00, "tint": (80, 74, 52, 26)},
        "photo_effect_matte":        {"sat": 0.78, "con": 0.86, "bri": 1.05, "tint": (120, 114, 108, 30)},
        "photo_effect_nhat":         {"sat": 0.74, "con": 0.88, "bri": 1.07, "tint": (228, 216, 204, 34)},
        "photo_effect_pastel":       {"sat": 0.90, "con": 0.94, "bri": 1.06, "tint": (236, 194, 224, 36)},
        "photo_effect_teal_va_cam":  {"sat": 1.18, "con": 1.16, "bri": 1.00, "tint": (16, 118, 114, 28)},
        "photo_effect_trang_den":    {"sat": 0.00, "con": 1.24, "bri": 1.02, "tint": None},
        "photo_effect_tuong_phan":   {"sat": 1.12, "con": 1.32, "bri": 0.99, "tint": None},
        "photo_effect_am_ap":        {"sat": 1.14, "con": 1.05, "bri": 1.04, "tint": (245, 165, 42, 36)},
        "photo_effect_mat_lanh":     {"sat": 0.95, "con": 1.04, "bri": 1.02, "tint": (56, 182, 240, 34)},
        "photo_effect_am_mat_ong":   {"sat": 1.16, "con": 1.08, "bri": 1.02, "tint": (210, 140, 30, 38)},
        "photo_effect_blue_hour":    {"sat": 1.05, "con": 1.10, "bri": 0.95, "tint": (49, 46, 129, 48)},
        "photo_effect_film_nau":     {"sat": 0.78, "con": 1.12, "bri": 0.96, "tint": (96, 58, 36, 46)},
        "photo_effect_hong_milk":    {"sat": 0.94, "con": 0.94, "bri": 1.06, "tint": (244, 152, 194, 38)},
        "photo_effect_lo_sang_film": {"sat": 1.10, "con": 1.10, "bri": 1.03, "tint": (234, 92, 32, 34)},
        "photo_effect_matcha":       {"sat": 0.92, "con": 0.98, "bri": 1.03, "tint": (96, 156, 62, 34)},
        "photo_effect_tim_y2k":      {"sat": 1.12, "con": 1.08, "bri": 1.02, "tint": (132, 68, 224, 38)},
        "photo_effect_xanh_film":    {"sat": 1.04, "con": 1.10, "bri": 1.00, "tint": (18, 128, 120, 34)},
    }

    def __init__(self, assets_dir: Path = ASSETS_DIR, max_cache: int = 64):
        self.assets_dir = assets_dir
        self._max_cache = max_cache
        self._lock = threading.Lock()
        self._cache: OrderedDict[str, bytes] = OrderedDict()

    @staticmethod
    def validate_image_url(url: str) -> None:
        parsed = urllib.parse.urlparse(url)
        host = (parsed.hostname or "").lower()
        is_local = host in ("127.0.0.1", "localhost")
        if parsed.scheme not in (("http", "https") if is_local else ("https",)):
            raise ValueError("Unsupported URL scheme")
        if not is_local and not any(host == s or host.endswith("." + s) for s in ALLOWED_IMAGE_HOST_SUFFIXES):
            raise ValueError(f"Disallowed source host: {host}")

    def _find_overlay_png(self, filter_id: str) -> Path | None:
        clean_id = re.sub(r"[^a-zA-Z0-9_-]", "", filter_id)
        if not clean_id:
            return None
        candidates = [
            self.assets_dir / "filters" / f"{clean_id}.png",
            self.assets_dir / "frames" / f"{clean_id}.png",
        ]
        if clean_id.startswith("frame_"):
            short = clean_id[len("frame_"):]
            candidates.append(self.assets_dir / "frames" / f"{short}.png")
            if short == "20_10":
                candidates.append(self.assets_dir / "frame_20_10.png")
        for cand in candidates:
            if cand.exists() and cand.is_file():
                return cand
        return None

    def process(self, image_url: str, filter_id: str) -> str:
        from PIL import Image, ImageEnhance  # Lazy import so headless CI never fails without Pillow

        self.validate_image_url(image_url)
        req = urllib.request.Request(image_url, headers={"User-Agent": "Locket/2.75.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read(15 * 1024 * 1024)

        img = Image.open(io.BytesIO(raw)).convert("RGBA")
        preset = self.COLOR_PRESETS.get(filter_id)
        if preset:
            rgb = img.convert("RGB")
            rgb = ImageEnhance.Color(rgb).enhance(preset["sat"])
            rgb = ImageEnhance.Contrast(rgb).enhance(preset["con"])
            rgb = ImageEnhance.Brightness(rgb).enhance(preset["bri"])
            img = rgb.convert("RGBA")
            if preset["tint"]:
                tint_layer = Image.new("RGBA", img.size, preset["tint"])
                img = Image.alpha_composite(img, tint_layer)

        ov_path = self._find_overlay_png(filter_id)
        if ov_path:
            ov = Image.open(ov_path).convert("RGBA").resize(img.size, Image.Resampling.LANCZOS)
            img = Image.alpha_composite(img, ov)

        buf = io.BytesIO()
        img.convert("RGB").save(buf, format="JPEG", quality=92, optimize=True)
        fid = f"{uuid.uuid4()}.jpg"
        with self._lock:
            self._cache[fid] = buf.getvalue()
            while len(self._cache) > self._max_cache:
                self._cache.popitem(last=False)
        return fid

    def get_cached(self, image_id: str) -> bytes | None:
        if not re.fullmatch(r"[0-9a-f-]{36}\.jpg", image_id):
            return None
        with self._lock:
            return self._cache.get(image_id)


def render_inspector_module(base_url: str, gate: str = "enabled", frame: bool = True, filter_server: bool = False) -> str:
    """Render a live Shadowrocket diagnostic .module catching 100% of Locket/RC traffic."""
    base = base_url.rstrip("/")
    parsed_base = urllib.parse.urlparse(base)
    lan_host = parsed_base.hostname or detect_lan_ip()
    inspect_ep = urllib.parse.quote(f"{base}/__inspect", safe="")
    locket_args = ["dev=1", f"inspect={inspect_ep}"]
    if gate == "subscriber":
        locket_args.append("gate=subscriber")
    if not frame:
        locket_args.append("frame=off")
    if filter_server:
        locket_args.append("filter_srv=" + urllib.parse.quote(f"{base}/generateFilteredImage", safe=""))
    locket_arg_str = "&".join(locket_args)
    rc_arg_str = f"inspect={inspect_ep}"

    stamp = int(time.time())
    locket_js = f"{base}/scripts/locket/locket.js?t={stamp}"
    rc_js = f"{base}/scripts/locket/revenuecat.js?t={stamp}"

    lines = [
        "#!name=KariScript • Locket Live Inspector (Shadowrocket)",
        f"#!desc=Diagnostic Catch-All Inspector + Full P0-P2 Unlock | Server: {base}",
        "#!version=2.5.3-inspect",
        "#!author=Karis-tlg",
        "#!system=ios",
        "",
        "[General]",
        "bypass-system = true",
        "private-ip-answer = true",
        "udp-policy-not-supported-behaviour = REJECT",
        f"dns-server = {lan_host}:5353, 1.1.1.1, 8.8.8.8",
        "force-http-engine-hosts = %APPEND% *.locketcamera.com:443, *.locket.com:443, *.locket.camera:443, *.cloudfunctions.net:443, *.run.app:443, *.revenuecat.com:443, *.rc-backup.com:443, firebaseremoteconfig.googleapis.com:443, firebaseremoteconfigrealtime.googleapis.com:443, firestore.googleapis.com:443, firebaseinstallations.googleapis.com:443, firebaseappcheck.googleapis.com:443, firebasestorage.googleapis.com:443, storage.googleapis.com:443",
        "",
    ]
    if filter_server:
        lines.extend([
            "[URL Rewrite]",
            rf"^https?:\/\/(api\.locketcamera\.com|[^/]*\.cloudfunctions\.net|[^/]*\.run\.app)\/(?:[^?#]*\/)?generateFilteredImage(?:\?.*)?$ {base}/generateFilteredImage 307",
            "",
        ])
    lines.extend([
        "[Rule]",
        "DOMAIN,accounts.google.com,DIRECT",
        "DOMAIN,oauth2.googleapis.com,DIRECT",
        "DOMAIN,passkeys.google.com,DIRECT",
        "DOMAIN,identitytoolkit.googleapis.com,DIRECT",
        "DOMAIN,securetoken.googleapis.com,DIRECT",
        "DOMAIN,appleid.apple.com,DIRECT",
        "AND,((DOMAIN-SUFFIX,revenuecat.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN-SUFFIX,rc-backup.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN-SUFFIX,locketcamera.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN-SUFFIX,cloudfunctions.net), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN-SUFFIX,run.app), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN,firebaseremoteconfig.googleapis.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN,firebaseremoteconfigrealtime.googleapis.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN,firestore.googleapis.com), (PROTOCOL,UDP)),REJECT",
        "AND,((DOMAIN,firebasestorage.googleapis.com), (PROTOCOL,UDP)),REJECT",
        "",
        "[Header Rewrite]",
        r"^https?:\/\/firebaseremoteconfig(?:realtime)?\.googleapis\.com\/.+ header-del If-None-Match",
        r"^https?:\/\/firebaseremoteconfig(?:realtime)?\.googleapis\.com\/.+ header-del If-Modified-Since",
        r"^https?:\/\/firebaseremoteconfig(?:realtime)?\.googleapis\.com\/.+ header-del X-Goog-If-None-Match",
        r"^https?:\/\/[^/]*\.locketcamera\.com\/.+ header-del If-None-Match",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del X-RevenueCat-ETag",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del x-revenuecat-etag",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del X-Nonce",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del x-nonce",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del X-Signature",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del x-signature",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del If-None-Match",
        r"^https?:\/\/[^/]*\.(revenuecat|rc-backup)\.com\/.+ header-del If-Modified-Since",
        "",
        "[Script]",
        f"RC_Req = type=http-request, pattern=^https?:\\/\\/[^/]*\\.(revenuecat|rc-backup)\\.com\\/.*, script-path={rc_js}, argument={rc_arg_str}, timeout=60",
        f"RC_Resp = type=http-response, pattern=^https?:\\/\\/[^/]*\\.(revenuecat|rc-backup)\\.com\\/.*, script-path={rc_js}, requires-body=1, max-size=-1, argument={rc_arg_str}, timeout=60",
        f"Locket_RCReq = type=http-request, pattern=^https?:\\/\\/firebaseremoteconfig\\.googleapis\\.com\\/v1\\/projects\\/.*, script-path={locket_js}, requires-body=1, max-size=-1, argument={locket_arg_str}, timeout=60",
        f"Locket_RC = type=http-response, pattern=^https?:\\/\\/firebaseremoteconfig\\.googleapis\\.com\\/v1\\/projects\\/.*, script-path={locket_js}, requires-body=1, max-size=-1, argument={locket_arg_str}, timeout=60",
        f"Locket_RT = type=http-response, pattern=^https?:\\/\\/firebaseremoteconfigrealtime\\.googleapis\\.com\\/.*, script-path={locket_js}, requires-body=1, max-size=-1, argument={locket_arg_str}, timeout=60",
        f"Locket_AllReq = type=http-request, pattern=^https?:\\/\\/(?!public\\.locketcamera\\.com|cdn\\.locketcamera\\.com)([^/]*locketcamera\\.com|[^/]*\\.locket\\.(?:com|camera)|[^/]*cloudfunctions\\.net|[^/]*\\.run\\.app|firestore\\.googleapis\\.com|firebaseinstallations\\.googleapis\\.com|firebaseappcheck\\.googleapis\\.com)\\/.*, script-path={locket_js}, requires-body=1, max-size=-1, argument={locket_arg_str}, timeout=60",
        f"Locket_AllRes = type=http-response, pattern=^https?:\\/\\/(?!public\\.locketcamera\\.com|cdn\\.locketcamera\\.com)([^/]*locketcamera\\.com|[^/]*\\.locket\\.(?:com|camera)|[^/]*cloudfunctions\\.net|[^/]*\\.run\\.app|firestore\\.googleapis\\.com|firebaseinstallations\\.googleapis\\.com|firebaseappcheck\\.googleapis\\.com)\\/.*, script-path={locket_js}, requires-body=1, max-size=-1, argument={locket_arg_str}, timeout=60",
        f"Locket_MediaReq = type=http-request, pattern=^https?:\\/\\/(firebasestorage\\.googleapis\\.com|storage\\.googleapis\\.com|public\\.locketcamera\\.com|cdn\\.locketcamera\\.com)\\/.*, script-path={locket_js}, argument={locket_arg_str}, timeout=60",
        f"Locket_MediaRes = type=http-response, pattern=^https?:\\/\\/(firebasestorage\\.googleapis\\.com|storage\\.googleapis\\.com|public\\.locketcamera\\.com|cdn\\.locketcamera\\.com)\\/.*, script-path={locket_js}, argument={locket_arg_str}, timeout=60",
        "",
        "[MITM]",
        "enable = true",
        "hostname = %APPEND% *.locketcamera.com, *.locket.com, *.locket.camera, *.cloudfunctions.net, *.run.app, *.revenuecat.com, *.rc-backup.com, firebaseremoteconfig.googleapis.com, firebaseremoteconfigrealtime.googleapis.com, firestore.googleapis.com, firebaseinstallations.googleapis.com, firebaseappcheck.googleapis.com, firebasestorage.googleapis.com, storage.googleapis.com",
        "",
    ])
    return "\n".join(lines)


INSPECTOR_HTML = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>KariScript · Live Shadowrocket Inspector</title>
<style>
:root{color-scheme:dark;--bg:#090d18;--card:#12192b;--ink:#ecf2ff;--muted:#8a99b8;--gold:#ffd166;--blue:#60a5fa;--red:#f87171;--green:#34d399;--border:#24314d}
*{box-sizing:border-box}
body{margin:0;padding:20px;background:var(--bg);color:var(--ink);font:14px/1.5 ui-sans-serif,system-ui,-apple-system,sans-serif}
.wrap{max-width:1120px;margin:0 auto;display:grid;gap:16px}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:16px}
h1{margin:0 0 6px;font-size:22px}
.sub{color:var(--muted);margin:0 0 12px;font-size:13px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.btn{border:0;border-radius:10px;padding:10px 14px;font:650 13px/1 inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.btn-gold{background:var(--gold);color:#1a1300}.btn-blue{background:var(--blue);color:#081226}.btn-ghost{background:#1b2640;color:var(--ink)}
.pill{padding:4px 9px;border-radius:999px;font-size:12px;font-weight:650;background:#1b2640;color:var(--muted)}
.pill.ok{background:#0d3b2e;color:var(--green)}.pill.err{background:#47181d;color:var(--red)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:10px}
.ev{border:1px solid var(--border);border-radius:10px;padding:10px 12px;margin-top:8px;background:#0c1220}
.ev.bad{border-color:#7f1d1d;background:#1d0f13}
.ev-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:ui-monospace,monospace;font-size:12px}
pre{margin:8px 0 0;padding:10px;background:#070a12;border-radius:8px;overflow:auto;max-height:220px;font-size:12px;white-space:pre-wrap;word-break:break-word}
label{display:inline-flex;align-items:center;gap:6px;font-size:13px;background:#0c1220;padding:7px 11px;border-radius:9px;border:1px solid var(--border);cursor:pointer}
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>KariScript · Live Shadowrocket Packet Inspector</h1>
    <p class="sub">Bắt 100% gói tin Locket, Firebase RC &amp; RevenueCat trực tiếp từ iPhone (đã ẩn token/email).</p>
    <div class="row" style="margin-bottom:10px">
      <label><input type="checkbox" id="chkFilterSrv"> Bật Pillow <code>/generateFilteredImage</code> trên Server</label>
      <label><input type="checkbox" id="chkNoFrame"> Tắt khung sự kiện 20-10</label>
    </div>
    <div class="row">
      <a id="installBtn" class="btn btn-gold" href="#">Cài 1-Chạm Module Inspector vào Shadowrocket</a>
      <button id="copyBtn" class="btn btn-blue" type="button">Copy URL Module</button>
      <button id="clearBtn" class="btn btn-ghost" type="button">Xoá Log</button>
      <span id="stats" class="pill">0 packets · 0 errors</span>
    </div>
    <p class="sub" style="margin-top:10px;margin-bottom:0">Module URL: <code id="modUrl"></code></p>
  </div>

  <div class="card">
    <strong>Phủ tính năng P0 → P2 đã ghi nhận</strong>
    <div id="covGrid" class="grid"></div>
  </div>

  <div class="card">
    <div class="row" style="justify-content:space-between">
      <strong>Luồng gói tin &amp; Lỗi trực tiếp</strong>
      <label><input type="checkbox" id="chkErrOnly"> Chỉ hiện Lỗi / Feature Locked</label>
    </div>
    <div id="evList"></div>
  </div>
</div>
<script>
(function(){
  var origin = window.location.origin;
  var chkFilterSrv = document.getElementById("chkFilterSrv");
  var chkNoFrame = document.getElementById("chkNoFrame");
  var chkErrOnly = document.getElementById("chkErrOnly");
  var installBtn = document.getElementById("installBtn");
  var modUrlEl = document.getElementById("modUrl");
  var copyBtn = document.getElementById("copyBtn");
  var clearBtn = document.getElementById("clearBtn");

  function buildModUrl(){
    var q = [];
    if (chkFilterSrv.checked) q.push("filter_server=1");
    if (chkNoFrame.checked) q.push("frame=off");
    return origin + "/inspector.module" + (q.length ? ("?" + q.join("&")) : "");
  }
  function syncUrls(){
    var u = buildModUrl();
    modUrlEl.textContent = u;
    installBtn.href = "shadowrocket://install?module=" + encodeURIComponent(u);
  }
  [chkFilterSrv, chkNoFrame].forEach(function(x){ x.addEventListener("change", syncUrls); });
  copyBtn.addEventListener("click", function(){
    var u = buildModUrl();
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(function(){ copyBtn.textContent = "Đã copy!"; setTimeout(function(){ copyBtn.textContent = "Copy URL Module"; }, 1200); });
  });
  clearBtn.addEventListener("click", function(){ fetch("/api/inspector/clear", { method: "POST" }).then(refresh); });

  function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]; }); }
  function refresh(){
    fetch("/api/inspector/events").then(function(r){ return r.json(); }).then(function(d){
      document.getElementById("stats").textContent = d.total + " packets · " + d.error_count + " errors";
      document.getElementById("stats").className = "pill " + (d.error_count ? "err" : "ok");
      var cg = document.getElementById("covGrid");
      cg.innerHTML = Object.keys(d.coverage).map(function(k){
        var c = d.coverage[k];
        return '<div class="pill ' + (c ? "ok" : "") + '">' + esc(k) + ': ' + c + '</div>';
      }).join("");
      var list = chkErrOnly.checked ? d.errors : d.events;
      document.getElementById("evList").innerHTML = list.slice(0, 60).map(function(e){
        var isBad = (e.flags || []).some(function(f){ return f.indexOf("HTTP_") === 0 || f === "JSON_ERROR" || f === "FEATURE_LOCKED"; });
        var flagsHtml = (e.flags || []).map(function(f){ return '<span class="pill ' + (isBad ? "err" : "ok") + '">' + esc(f) + '</span>'; }).join(" ");
        return '<div class="ev ' + (isBad ? "bad" : "") + '"><div class="ev-top"><strong>#' + e.seq + '</strong><span>' + esc(e.phase.toUpperCase()) + '</span><span>' + esc(e.method) + '</span><span>' + (e.status || "-") + '</span><span class="pill">' + esc(e.category) + '</span>' + flagsHtml + '<span>' + esc(e.url) + '</span></div>' + (e.body ? '<pre>' + esc(e.body) + '</pre>' : '') + '</div>';
      }).join("") || '<p class="sub">Chưa có gói tin nào. Cài module Inspector và mở app Locket trên iPhone.</p>';
    }).catch(function(){});
  }
  chkErrOnly.addEventListener("change", refresh);
  syncUrls();
  refresh();
  setInterval(refresh, 1500);
})();
</script>
</body>
</html>
"""
