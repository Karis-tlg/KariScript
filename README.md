# KariScript — Locket & DNS Portal

Kho mã nguồn tách riêng **Locket** (từ upstream `NguyenNgocAnhTu`) sang repo `Karis-tlg/KariScript`, kèm **KariScript DNS Portal** (web cấp phát cấu hình DNS over HTTPS `.mobileconfig` cho iOS/iPadOS).

## Cấu trúc dự án

- `Module/js/Locket_30s.js` — Script mở khóa Firebase Remote Config, video 60s, AI Filter/Photobooth & badge Locket Gold.
- `Module/js/Locket_Gold.js` — Script mở khóa RevenueCat cho Locket Gold & FilterPack.
- `Module/assets/frame_20_10.png` — Tài nguyên khung sự kiện đi kèm.
- `Module/KariScript_Locket_*` — Bộ 7 module tách riêng Locket cho Shadowrocket, Surge, Loon, Quantumult X, Stash, Egern, LanceX (trỏ về `Karis-tlg/KariScript/main`).
- `dns-portal/` — Trình tạo `.mobileconfig` DNS over HTTPS (Cloudflare `1.1.1.1` / `1.1.1.2`, không cài Root CA, không MITM) và web server tải cấu hình.
- `tests/` — Bộ kiểm thử tự động cho Locket JS, module và DNS portal.

## Kiểm thử

```sh
node tests/test_locket.js
python3 tests/validate.py
cd dns-portal && python3 test_dns.py --live
```

## Chạy DNS Portal

```sh
cd dns-portal
python3 profiles.py
python3 serve.py --bind 0.0.0.0 --port 8765
```

## Bản quyền & Ghi nhận

- Giấy phép: GNU AGPL-3.0 (`LICENSE`).
- Tác giả gốc Locket script: Nguyễn Ngọc Anh Tú (`z3rokaze` / `K4Z3X0R/NguyenNgocAnhTu`).
- Duy trì & tách riêng bởi: `Karis-tlg`.
