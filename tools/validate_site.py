#!/usr/bin/env python3
"""Lightweight static-site checks for the Altekamel GitHub Pages project."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
errors = []
html_files = sorted(ROOT.glob("*.html"))
if not html_files:
    errors.append("No HTML pages found.")

for page in html_files:
    text = page.read_text(encoding="utf-8")
    for target in re.findall(r'(?:href|src)="([^"]+)"', text):
        if target.startswith(("https://", "http://", "mailto:", "tel:", "#", "data:")):
            continue
        local = target.split("#", 1)[0].split("?", 1)[0]
        if local and not (ROOT / local).exists():
            errors.append(f"{page.name}: missing local asset/link: {local}")
    if 'dir="rtl"' not in text or 'lang="ar"' not in text:
        errors.append(f"{page.name}: Arabic RTL document metadata missing.")
    if "style.css" in text and "theme.css" not in text:
        errors.append(f"{page.name}: premium theme stylesheet is not loaded.")

if errors:
    print("\n".join(f"ERROR: {item}" for item in errors))
    sys.exit(1)

print(f"OK: checked {len(html_files)} HTML pages and their local references.")
