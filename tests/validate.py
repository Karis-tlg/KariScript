#!/usr/bin/env python3
"""KariScript repository validator (Locket modules + DNS portal)."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
MOD = ROOT / "Module"
errors = []

modules = sorted(MOD.glob("KariScript_Locket_*"))
if len(modules) != 7:
    errors.append(f"Expected 7 Locket modules, found {len(modules)}")

for m in modules:
    txt = m.read_text(encoding="utf-8")
    if "K4Z3X0R" in txt or "NguyenNgocAnhTu" in txt:
        errors.append(f"{m.name}: still contains upstream K4Z3X0R/NguyenNgocAnhTu reference")
    if "Karis-tlg/KariScript/main/Module/js/Locket_30s.js" not in txt:
        errors.append(f"{m.name}: missing Karis-tlg Locket_30s.js URL")
    if "Karis-tlg/KariScript/main/Module/js/Locket_Gold.js" not in txt:
        errors.append(f"{m.name}: missing Karis-tlg Locket_Gold.js URL")

locket30s = (MOD / "js" / "Locket_30s.js").read_text(encoding="utf-8")
if "K4Z3X0R/NguyenNgocAnhTu" in locket30s:
    errors.append("Locket_30s.js still contains K4Z3X0R/NguyenNgocAnhTu URL")

if errors:
    for e in errors:
        print("FAIL:", e)
    sys.exit(1)

print(f"OK: {len(modules)} Locket modules and scripts validated cleanly.")
