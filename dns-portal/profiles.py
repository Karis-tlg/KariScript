"""KariScript DNS profile generator.
Supports DNS-only default mode (AdGuard DoH) and Self-Hosted Locket Gold DoH + Root CA mode (--ip / --ca).
"""
import argparse
import os
from pathlib import Path
import plistlib
import uuid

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

LOCKET_MATCH_DOMAINS = [
    "api.locketcamera.com",
    "api.rc-backup.com",
    "api.revenuecat.com",
    "app.revenuecat.com",
    "firebaselogging-pa.googleapis.com",
    "firebaseremoteconfig.googleapis.com",
    "firebaseremoteconfigrealtime.googleapis.com",
    "ingest.sentry.io",
    "rc-backup.com",
    "revenuecat.com",
    "sentry.io",
    "us-central1-locket-4252a.cloudfunctions.net",
]


def stable_id(name: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, name)).upper()


def profile(kind: str = "locket-dns", server_ip: str | None = None, server_host: str | None = None, ca_der_path: Path | None = None) -> dict:
    title, url, addresses = RESOLVERS[kind]
    label = "KariScript — " + title

    if server_ip and ca_der_path and ca_der_path.exists():
        doh_host = server_host or f"{server_ip}.sslip.io"
        return {
            "PayloadType": "Configuration",
            "PayloadVersion": 1,
            "PayloadIdentifier": IDENTIFIER,
            "PayloadUUID": stable_id(IDENTIFIER),
            "PayloadDisplayName": label,
            "PayloadOrganization": "KariScript",
            "PayloadDescription": "KariScript Locket Gold DoH + Root CA",
            "PayloadRemovalDisallowed": False,
            "PayloadContent": [
                {
                    "PayloadType": "com.apple.security.root",
                    "PayloadVersion": 1,
                    "PayloadIdentifier": IDENTIFIER + ".ca",
                    "PayloadUUID": stable_id(IDENTIFIER + ".ca"),
                    "PayloadDisplayName": "KariScript Locket Root CA",
                    "PayloadCertificateFileName": "KariScript_Locket_Root_CA.der",
                    "PayloadContent": ca_der_path.read_bytes(),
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


def build(server_ip: str | None = None, server_host: str | None = None, ca_der_path: Path | None = None):
    prof_dir = PUBLIC / "profiles"
    prof_dir.mkdir(parents=True, exist_ok=True)
    for old in prof_dir.glob("*.mobileconfig"):
        if old.name != "kariscript-locket-dns.mobileconfig":
            old.unlink()
    dest = prof_dir / "kariscript-locket-dns.mobileconfig"
    dest.write_bytes(plistlib.dumps(profile("locket-dns", server_ip, server_host, ca_der_path), fmt=plistlib.FMT_XML))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--ip", default=os.environ.get("LOCKET_DNS_IP") or None)
    parser.add_argument("--host", default=os.environ.get("LOCKET_DNS_HOST") or None)
    parser.add_argument("--ca", default=os.environ.get("LOCKET_CA_DER") or None)
    args = parser.parse_args()
    build(args.ip, args.host, Path(args.ca) if args.ca else None)
