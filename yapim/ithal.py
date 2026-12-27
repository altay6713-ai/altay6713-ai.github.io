#!/usr/bin/env python3
"""Bir oyunun index.html dosyasını siteye uyarlar: three.js ve yazı tiplerini sitedeki kopyalara bağlar.
Kullanım: python3 yapim/ithal.py kaynak.html <oyun-kodu>"""
import re, sys, pathlib
K = pathlib.Path(__file__).resolve().parent.parent
t = pathlib.Path(sys.argv[1]).read_text("utf-8")
t = re.sub(r'https://fonts\.googleapis\.com/[^"]+', '../../../ortak/yazi/yazi.css', t)
t = re.sub(r'https://cdn\.jsdelivr\.net/npm/three@0\.(\d+)\.\d/(?:\w+/)+([\w.]+)', lambda m: f'../../../ortak/three{m[1]}/{m[2]}', t)
t = re.sub(r'<meta name="claude:search"[^>]*>', '<meta name="robots" content="noindex">', t)
h = K/"oyunlar"/sys.argv[2]/"oyna"; (h/"index.html").write_text(t, "utf-8")
for y in re.findall(r'(?:src|href)="([^"#:]+)"', t):
    if not (h/y).exists(): print("EKSİK DOSYA:", y)
print("Dış adresler:", re.findall(r'https?://[^"\'\s)<]+', t))
