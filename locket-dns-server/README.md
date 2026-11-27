# KariScript Locket Self-Hosted DNS + HTTPS Mock Server

Dùng khi muốn kích hoạt Locket Gold qua `.mobileconfig` (DoH + Root CA + Mock HTTPS port `443`) trên một VPS có Public IPv4 mở cổng `443` (ví dụ Oracle Cloud Free, AWS EC2, Google Cloud) hoặc trong mạng LAN/Tailscale.

> Không cần copy private key từ repo cũ — `server.py` tự sinh cặp Root CA và chứng chỉ TLS riêng ngay lần chạy đầu tiên trong `certs/` (đã gitignore).

## Chạy server

```sh
python3 locket-dns-server/server.py --ip <PUBLIC_IP_VPS> --http-port 8080 --https-port 443
```

## Kiểm thử

```sh
python3 locket-dns-server/test_dns_server.py
```
