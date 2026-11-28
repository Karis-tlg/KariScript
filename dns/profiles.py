"""KariScript unified DNS .mobileconfig profile builder.

Supports:
- Default DNS-only mode (AdGuard DoH, no Root CA) for static portal hosting.
- Self-hosted DoH + Root CA mode (--ip / --host / --ca) for VPS Locket Gold DNS.
"""
from __future__ import annotations

import argparse
import os
import plistlib
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
IDENTIFIER = "io.github.karis-tlg.kariscript.dns"

RESOLVERS = {
    "locket-dns": (
        "Locket Gold DNS",
        "https://dns.adguard-dns.com/dns-query",
        ["94.140.14.14", "94.140.15.15", "2a10:50c0::ad1:ff", "2a10:50c0::ad2:ff"],
    ),
}

# Target RevenueCat & Firebase RC + block Nimbus/Sentry/Crashlytics/Analytics.
# Keep api.locketcamera.com untouched so real login, feed, moments & chat never break.
LOCKET_MATCH_DOMAINS = [
    "adsbynimbus.com",
    "api.adsbynimbus.com",
    "api.rc-backup.com",
    "api.revenuecat.com",
    "api2.amplitude.com",
    "app-measurement.com",
    "app.revenuecat.com",
    "appsflyersdk.com",
    "config.app-measurement.com",
    "e.crashlytics.com",
    "firebase-settings.crashlytics.com",
    "firebaselogging-pa.googleapis.com",
    "firebaseremoteconfig.googleapis.com",
    "firebaseremoteconfigrealtime.googleapis.com",
    "ingest.sentry.io",
    "locket.adsbynimbus.com",
    "oy24bn.skadsdkless.appsflyersdk.com",
    "rc-backup.com",
    "revenuecat.com",
    "sentry.io",
    "settings.crashlytics.com",
]


def stable_id(name: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, name)).upper()


def profile(
    kind: str = "locket-dns",
    server_ip: str | None = None,
    server_host: str | None = None,
    ca_der_bytes: bytes | None = None,
    label_suffix: str | None = None,
) -> dict:
    title, url, addresses = RESOLVERS[kind]
    base_label = f"KariScript — {title}"
    label = f"{base_label} ({label_suffix})" if label_suffix else base_label

    if server_ip and ca_der_bytes:
        doh_host = server_host or f"{server_ip}.sslip.io"
        return {
            "PayloadType": "Configuration",
            "PayloadVersion": 1,
            "PayloadIdentifier": IDENTIFIER,
            "PayloadUUID": stable_id(IDENTIFIER),
            "PayloadDisplayName": label,
            "PayloadOrganization": "KariScript",
            "PayloadDescription": "KariScript Self-Hosted Locket Gold DoH + Root CA",
            "PayloadRemovalDisallowed": False,
            "PayloadContent": [
                {
                    "PayloadType": "com.apple.security.root",
                    "PayloadVersion": 1,
                    "PayloadIdentifier": IDENTIFIER + ".ca",
                    "PayloadUUID": stable_id(IDENTIFIER + ".ca"),
                    "PayloadDisplayName": "KariScript Locket Root CA",
                    "PayloadCertificateFileName": "KariScript_Locket_Root_CA.der",
                    "PayloadContent": ca_der_bytes,
                },
                {
                    "PayloadType": "com.apple.dnsSettings.managed",
                    "PayloadVersion": 1,
                    "PayloadIdentifier": IDENTIFIER + ".resolver",
                    "PayloadUUID": stable_id(IDENTIFIER + ".resolver"),
                    "PayloadDisplayName": label,
                    "DNSSettings": {
                        "DNSProtocol": "HTTPS",
                        "ServerURL": f"https://{doh_host}/dns-query",
                        "ServerAddresses": [server_ip],
                        "SupplementalMatchDomains": LOCKET_MATCH_DOMAINS,
                    },
                    "OnDemandRules": [{"Action": "Connect"}],
                    "ProhibitDisablement": False,
                },
            ],
        }

    return {
        "PayloadType": "Configuration",
        "PayloadVersion": 1,
        "PayloadIdentifier": IDENTIFIER,
        "PayloadUUID": stable_id(IDENTIFIER),
        "PayloadDisplayName": label,
        "PayloadOrganization": "KariScript",
        "PayloadDescription": "DNS over HTTPS (AdGuard DoH); không cài CA hoặc proxy.",
        "PayloadRemovalDisallowed": False,
        "PayloadContent": [{
            "PayloadType": "com.apple.dnsSettings.managed",
            "PayloadVersion": 1,
            "PayloadIdentifier": IDENTIFIER + ".resolver",
            "PayloadUUID": stable_id(IDENTIFIER + ".resolver"),
            "PayloadDisplayName": label,
            "DNSSettings": {"DNSProtocol": "HTTPS", "ServerURL": url, "ServerAddresses": addresses},
            "ProhibitDisablement": False,
        }],
    }


def profile_bytes(
    kind: str = "locket-dns",
    server_ip: str | None = None,
    server_host: str | None = None,
    ca_der_path: Path | None = None,
    label_suffix: str | None = None,
) -> bytes:
    ca_bytes = ca_der_path.read_bytes() if (ca_der_path and ca_der_path.exists()) else None
    return plistlib.dumps(profile(kind, server_ip, server_host, ca_bytes, label_suffix), fmt=plistlib.FMT_XML)


def build(server_ip: str | None = None, server_host: str | None = None, ca_der_path: Path | None = None) -> Path:
    prof_dir = PUBLIC / "profiles"
    prof_dir.mkdir(parents=True, exist_ok=True)
    for old in prof_dir.glob("*.mobileconfig"):
        if old.name != "kariscript-locket-dns.mobileconfig":
            old.unlink()
    dest = prof_dir / "kariscript-locket-dns.mobileconfig"
    dest.write_bytes(profile_bytes("locket-dns", server_ip, server_host, ca_der_path))
    return dest


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--ip", default=os.environ.get("LOCKET_DNS_IP") or None)
    parser.add_argument("--host", default=os.environ.get("LOCKET_DNS_HOST") or None)
    parser.add_argument("--ca", default=os.environ.get("LOCKET_CA_DER") or None)
    args = parser.parse_args()
    build(args.ip, args.host, Path(args.ca) if args.ca else None)
