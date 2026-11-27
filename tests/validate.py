#!/usr/bin/env python3
"""Strict validator for all 7 KariScript Locket proxy modules, regexes, and DNS profiles."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
MOD = ROOT / "Module"
errors = []

EXPECTED_MODULES = [
    "KariScript_Locket_Shadowrocket.module",
    "KariScript_Locket_Surge.sgmodule",
    "KariScript_Locket_LanceX.module",
    "KariScript_Locket_Loon.plugin",
    "KariScript_Locket_QuantumultX.snippet",
    "KariScript_Locket_Stash.stoverride",
    "KariScript_Locket_Egern.yaml",
]

REQUIRED_HOSTS = [
    "api.revenuecat.com",
    "api.rc-backup.com",
    "firebaseremoteconfig.googleapis.com",
    "firebaseremoteconfigrealtime.googleapis.com",
    "us-central1-locket-4252a.cloudfunctions.net",
    "api.locketcamera.com",
]

TEST_URLS = {
    "rc_req": "https://api.revenuecat.com/v1/subscribers/user_123",
    "rc_query": "https://api.revenuecat.com/v1/subscribers/user_123?app=locket",
    "rc_offerings": "https://api.revenuecat.com/v1/subscribers/user_123/offerings",
    "rc_mapping": "https://api.revenuecat.com/v1/product_entitlement_mapping",
    "rc_receipts": "https://api.revenuecat.com/v1/receipts",
    "rc_backup": "https://api.rc-backup.com/v1/subscribers/user_123",
    "fb_fetch": "https://firebaseremoteconfig.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:fetch",
    "fb_rt": "https://firebaseremoteconfigrealtime.googleapis.com/v1/projects/locket-4252a/namespaces/firebase:streamFetchInvalidations",
    "ai_req": "https://us-central1-locket-4252a.cloudfunctions.net/generateFilteredImage",
    "pb_req": "https://us-central1-locket-4252a.cloudfunctions.net/photoboothMoment",
    "prof_req": "https://api.locketcamera.com/changeProfileInfo",
    "fetch_user": "https://api.locketcamera.com/fetchUserV2",
    "user_resp": "https://api.locketcamera.com/getUser",
}

for name in EXPECTED_MODULES:
    p = MOD / name
    if not p.exists():
        errors.append(f"Missing module: {name}")
        continue
    txt = p.read_text(encoding="utf-8")
    if "K4Z3X0R" in txt or "NguyenNgocAnhTu" in txt:
        errors.append(f"{name}: contains upstream K4Z3X0R/NguyenNgocAnhTu reference")
    if "*.locketcamera.com" in txt:
        errors.append(f"{name}: wildcard *.locketcamera.com should not be MITM'd")
    if "Karis-tlg/KariScript/main/Module/js/Locket_30s.js" not in txt:
        errors.append(f"{name}: missing Locket_30s.js URL")
    if "Karis-tlg/KariScript/main/Module/js/Locket_Gold.js" not in txt:
        errors.append(f"{name}: missing Locket_Gold.js URL")
    for h in REQUIRED_HOSTS:
        if h not in txt:
            errors.append(f"{name}: missing MITM hostname {h}")

    raw_pats = []
    for line in txt.splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        for m in [
            re.search(r"pattern=([^\s,]+)", s),
            re.search(r"^http-(?:request|response)\s+(\^[^\s]+)", s),
            re.search(r"^(\^[^\s]+)\s+url\s+script-", s),
            re.search(r'^match:\s*"?(\^[^"\n]+)"?$', s),
        ]:
            if m:
                pat = m.group(1).replace(r"\\", "\\").replace(r"\/", "/")
                raw_pats.append(pat)

    compiled = []
    for pat in raw_pats:
        try:
            compiled.append(re.compile(pat))
        except re.error as e:
            errors.append(f"{name}: invalid regex '{pat}': {e}")

    for label, u in TEST_URLS.items():
        if not any(c.search(u) for c in compiled):
            errors.append(f"{name}: no script regex matched {label} ({u})")

stash_txt = (MOD / "KariScript_Locket_Stash.stoverride").read_text(encoding="utf-8")
for req_sec in ["rules:", "mitm:", "force-http-engine:", "script-providers:", "scriptings:"]:
    if req_sec not in stash_txt:
        errors.append(f"Stash override missing '{req_sec}' section")

egern_txt = (MOD / "KariScript_Locket_Egern.yaml").read_text(encoding="utf-8")
for req_sec in ["header_rewrites:", "scriptings:", "mitm:", "  hostnames:"]:
    if req_sec not in egern_txt:
        errors.append(f"Egern module missing '{req_sec}' section")

locket30s = (MOD / "js" / "Locket_30s.js").read_text(encoding="utf-8")
if "K4Z3X0R/NguyenNgocAnhTu" in locket30s or "anhtu-v315-" in locket30s:
    errors.append("Locket_30s.js still contains K4Z3X0R/NguyenNgocAnhTu or anhtu-v315-")

if errors:
    for e in errors:
        print("FAIL:", e)
    sys.exit(1)

print(f"OK: All {len(EXPECTED_MODULES)} Locket modules, {len(TEST_URLS)} endpoint regexes, Stash/Egern schemas, and scripts validated 100%.")
