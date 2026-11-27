# KariScript — Locket Standalone & DNS Portal

Kho mã nguồn tách riêng **Locket Gold** sang `Karis-tlg/KariScript`, đi kèm **KariScript DNS Portal** cấp phát cấu hình DNS over HTTPS (`.mobileconfig`) miễn phí và an toàn cho iOS/iPadOS.

- `dns-portal/` — Trình tạo `.mobileconfig` DNS over HTTPS công cộng (Cloudflare `1.1.1.1`, AdGuard `94.140.14.14`, Control D `76.76.2.2` — **chỉ đổi DNS**, không cài Root CA, không mở khóa Locket Gold).
- `locket-dns-server/` — Máy chủ tự host DoH + Mock HTTPS (cổng `443` + Root CA tự sinh) để mở khóa Locket Gold qua `.mobileconfig` (yêu cầu chạy trên VPS có Public IPv4 mở trực tiếp cổng TCP `443`).

## 1. Cấu hình DNS over HTTPS (`.mobileconfig`)

Không cài chứng chỉ gốc (Root CA), không MITM traffic, hoạt động trực tiếp trên iOS 14+ / iPadOS 14+:

| Hồ sơ | Nhà cung cấp DoH | Endpoint | Mục đích |
| :--- | :--- | :--- | :--- |
| `kariscript-standard.mobileconfig` | Cloudflare (`1.1.1.1`) | `https://cloudflare-dns.com/dns-query` | Phân giải nhanh, riêng tư tiêu chuẩn |
| `kariscript-adblock.mobileconfig` | AdGuard DNS (`94.140.14.14`) | `https://dns.adguard-dns.com/dns-query` | Chặn quảng cáo, tracker & phishing toàn hệ thống |
| `kariscript-security.mobileconfig` | Control D P2 (`76.76.2.2`) | `https://freedns.controld.com/p2` | Chặn mã độc, phishing, quảng cáo & telemetry |

## 2. Locket Standalone Proxy Modules

Chỉ tách riêng Locket (`Locket_30s.js` + `Locket_Gold.js` + `frame_20_10.png`), không kèm script của ứng dụng khác:

- **Shadowrocket**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_Shadowrocket.module`
- **Surge**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_Surge.sgmodule`
- **Loon**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_Loon.plugin`
- **Stash**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_Stash.stoverride`
- **Egern**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_Egern.yaml`
- **Quantumult X**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_QuantumultX.snippet`
- **LanceX**: `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/Module/KariScript_Locket_LanceX.module`

## 3. Kiểm thử & Triển khai miễn phí

```sh
node tests/test_locket.js
python3 tests/validate.py
python3 dns-portal/test_dns.py --live
```

Hỗ trợ sẵn cấu hình host tĩnh miễn phí chuẩn MIME `application/x-apple-aspen-config` cho:
- **GitHub Pages**: `.github/workflows/pages.yml`
- **Cloudflare Pages**: `dns-portal/public/_headers`
- **Vercel**: `vercel.json`
- **Self-hosted Python**: `python3 dns-portal/serve.py --bind 0.0.0.0 --port 8765`

## Bản quyền & Ghi nhận

- Giấy phép: GNU AGPL-3.0 (`LICENSE`).
- Tác giả gốc Locket script: Nguyễn Ngọc Anh Tú (`z3rokaze` / `K4Z3X0R/NguyenNgocAnhTu`).
- Duy trì & tách riêng bởi: `Karis-tlg`.
