#!/usr/bin/env python3
"""Gagalkan build kalau ada file lokal yang dirujuk tetapi tidak ada."""
import pathlib, re, sys
root = pathlib.Path("public")
missing = []
for f in [*root.rglob("*.html"), *root.rglob("*.css")]:
    for ref in re.findall(r'(?:src|href)="([^"]+)"|url\(([^)]+)\)', f.read_text(encoding="utf-8")):
        url = (ref[0] or ref[1]).strip("'\"")
        if re.match(r"(https?:|mailto:|tel:|data:|#)", url):
            continue
        base = root if url.startswith("/") else f.parent
        if not (base / url.lstrip("/")).exists():
            missing.append(f"{f}: {url}")
print("\n".join(missing) or "OK")
sys.exit(1 if missing else 0)
