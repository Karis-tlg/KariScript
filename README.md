<div align="center">

# KariScript

**Modular iOS Proxy Scripts, One-Tap Modules & Self-Hosted DoH Portal**

[![Version](https://img.shields.io/badge/version-v2.2.0-f5b942?style=for-the-badge)](https://github.com/Karis-tlg/KariScript)
[![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20iPadOS-111827?style=for-the-badge&logo=apple&logoColor=white)](https://karis-tlg.github.io/KariScript/)
[![CI](https://img.shields.io/github/actions/workflow/status/Karis-tlg/KariScript/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/Karis-tlg/KariScript/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-AGPL--3.0-2563eb?style=for-the-badge)](LICENSE)

[**Mở Web Portal 1-Chạm**](https://karis-tlg.github.io/KariScript/) · [**Báo Lỗi / Đề Xuất**](https://github.com/Karis-tlg/KariScript/issues)

</div>

---

## Tính Năng Nổi Bật

- **Locket Gold & Remote Config (`scripts/locket/`)**: Mở khóa entitlement `Gold`, quay & tải video `60s`, ảnh `2160p`, **325+ captions** (kèm Live Dynamic Captions theo giờ & đếm ngược lễ), Rewind quanh năm, diệt sạch quảng cáo Nimbus & tracking Sentry/Crashlytics, gỡ hoàn toàn popup phiền.
- **Tùy Chọn Module Theo Nhu Cầu**: Bật/tắt trực tiếp trên Web Portal các chế độ **Ghost Chat** (tắt *"Đã xem"*), **Stealth View** (xem ảnh ẩn danh) và **Menu Developer**.
- **Kiến Trúc Dễ Mở Rộng**: Tách riêng logic `locket.js`, `revenuecat.js` (đa app 1 dòng mapping), và bộ dữ liệu JSON gọn (`data/*.json`); tự đồng bộ ra toàn bộ 7 định dạng module chỉ với 1 lệnh.
- **Unified DNS (`dns/`)**: Hỗ trợ cả hồ sơ DoH tĩnh (GitHub Pages / Vercel / Cloudflare Pages) lẫn máy chủ DoH + Mock HTTPS tự host trên VPS (`api.locketcamera.com` luôn đi thẳng để bảo toàn feed/chat).

> [!NOTE]
> Cài nhanh không cần thao tác thủ công tại **[karis-tlg.github.io/KariScript](https://karis-tlg.github.io/KariScript/)** (hỗ trợ chọn app & bật/tắt tính năng trước khi cài 1-chạm).

---

## Module Proxy Hỗ Trợ

| Ứng dụng | Liên kết Raw mặc định |
| :--- | :--- |
| **Shadowrocket** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_Shadowrocket.module` |
| **Surge** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_Surge.sgmodule` |
| **Loon** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_Loon.plugin` |
| **Stash** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_Stash.stoverride` |
| **Egern** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_Egern.yaml` |
| **Quantumult X** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_QuantumultX.snippet` |
| **LanceX** | `https://raw.githubusercontent.com/Karis-tlg/KariScript/main/modules/KariScript_LanceX.module` |

---

## Cấu Trúc Mã Nguồn

```text
KariScript/
├── scripts/locket/          # locket.js + revenuecat.js + data/*.json + assets/
├── modules/                 # 7 module mặc định & presets/ (8 tổ hợp tính năng)
└── dns/                     # Portal tĩnh (public/), .mobileconfig (profiles.py) & VPS server
```

---

## Triển Khai DNS Server (Tùy Chọn)

<details>
<summary><b>Chạy Web Portal local hoặc Self-Hosted DoH Server trên VPS</b></summary>

```sh
# 1. Chạy Web Portal tĩnh local
python dns/server.py --mode portal --bind 0.0.0.0 --port 8765

# 2. Chạy Self-Hosted DoH + HTTPS Mock trên VPS (mở port 80/443)
python dns/server.py --mode doh --ip <PUBLIC_IP>
```

</details>

---

<div align="center">

Phát hành theo giấy phép **GNU AGPL-3.0** ([LICENSE](LICENSE)) · Duy trì bởi [**Karis-tlg**](https://github.com/Karis-tlg)

</div>
