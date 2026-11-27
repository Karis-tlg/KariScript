# KariScript DNS Portal

DNS-only website and Apple configuration profiles. This component is independent of other scripts in the parent project. It does not install certificates, proxy traffic, intercept TLS or modify app privileges.

## Usage

Requires Python 3.10+ (standard library only).

```sh
python3 profiles.py
python3 test_dns.py --live
python3 serve.py --bind 127.0.0.1 --port 8765
```
