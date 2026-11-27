"""KariScript DNS-only profile generator. No certificates or traffic interception."""
from pathlib import Path
import plistlib
import uuid

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
IDENTIFIER = "io.github.karis-tlg.kariscript.dns"
RESOLVERS = {
    "standard": ("DNS tiêu chuẩn", "https://cloudflare-dns.com/dns-query", ["1.1.1.1", "1.0.0.1", "2606:4700:4700::1111", "2606:4700:4700::1001"]),
    "security": ("DNS bảo vệ", "https://security.cloudflare-dns.com/dns-query", ["1.1.1.2", "1.0.0.2", "2606:4700:4700::1112", "2606:4700:4700::1002"]),
}

def stable_id(name):
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, name)).upper()

def profile(kind):
    title, url, addresses = RESOLVERS[kind]
    label = "KariScript — " + title
    return {
        "PayloadType": "Configuration",
        "PayloadVersion": 1,
        "PayloadIdentifier": IDENTIFIER,
        "PayloadUUID": stable_id(IDENTIFIER),
        "PayloadDisplayName": label,
        "PayloadOrganization": "KariScript",
        "PayloadDescription": "DNS over HTTPS trực tiếp tới Cloudflare; không cài CA, VPN hoặc proxy.",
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

def build():
    for kind in RESOLVERS:
        dest = PUBLIC / "profiles" / ("kariscript-" + kind + ".mobileconfig")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(plistlib.dumps(profile(kind), fmt=plistlib.FMT_XML))

if __name__ == "__main__":
    build()
