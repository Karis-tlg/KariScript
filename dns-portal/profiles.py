"""KariScript DNS-only profile generator. No certificates or traffic interception."""
from pathlib import Path
import plistlib
import uuid

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
IDENTIFIER = "io.github.karis-tlg.kariscript.dns"
RESOLVERS = {
    "standard": (
        "DNS tiêu chuẩn (Cloudflare)",
        "https://cloudflare-dns.com/dns-query",
        ["1.1.1.1", "1.0.0.1", "2606:4700:4700::1111", "2606:4700:4700::1001"],
        "DNS over HTTPS tốc độ cao qua Cloudflare 1.1.1.1; không cài CA hay proxy.",
    ),
    "adblock": (
        "DNS chặn quảng cáo (AdGuard)",
        "https://dns.adguard-dns.com/dns-query",
        ["94.140.14.14", "94.140.15.15", "2a10:50c0::ad1:ff", "2a10:50c0::ad2:ff"],
        "DNS over HTTPS qua AdGuard DNS; chặn quảng cáo, tracker & phishing toàn hệ thống.",
    ),
    "security": (
        "DNS bảo vệ & lọc mã độc (Control D)",
        "https://freedns.controld.com/p2",
        ["76.76.2.2", "76.76.10.2", "2606:1a40::2", "2606:1a40:1::2"],
        "DNS over HTTPS qua Control D (P2); chặn mã độc, lừa đảo, quảng cáo & trình theo dõi.",
    ),
}

def stable_id(name):
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, name)).upper()

def profile(kind):
    title, url, addresses, desc = RESOLVERS[kind]
    label = "KariScript — " + title
    return {
        "PayloadType": "Configuration",
        "PayloadVersion": 1,
        "PayloadIdentifier": IDENTIFIER,
        "PayloadUUID": stable_id(IDENTIFIER),
        "PayloadDisplayName": label,
        "PayloadOrganization": "KariScript",
        "PayloadDescription": desc,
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
