#!/usr/bin/env python3
"""Buduje wersję instalowalną (PWA) z hiszpanski.html do katalogu docs/ (GitHub Pages).

Użycie:  python3 make_pwa.py
Źródłem prawdy jest hiszpanski.html (ta sama aplikacja co artifact w Claude).
"""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent
docs = root / "docs"
docs.mkdir(exist_ok=True)
src = (root / "hiszpanski.html").read_text(encoding="utf-8")
version = hashlib.sha1(src.encode("utf-8")).hexdigest()[:10]

head = """<!doctype html>
<html lang="pl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0e1116">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Español">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<style>:root{color-scheme:dark;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;background:#0e1116}</style>
</head><body>
"""
tail = """
<script>if('serviceWorker' in navigator&&!window.claude&&location.protocol!=='file:'){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}</script>
</body></html>
"""
(docs / "index.html").write_text(head + src + tail, encoding="utf-8")

manifest = {
    "name": "Español Diario",
    "short_name": "Español",
    "description": "Nauka hiszpańskiego od A1 do B2: plan, fiszki, quizy, rozmówki i teksty.",
    "lang": "pl",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "orientation": "portrait",
    "background_color": "#0e1116",
    "theme_color": "#0e1116",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
(docs / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

sw = f"""// Service worker: działanie offline. Wersja zmienia się razem z treścią aplikacji.
const V = 'es-{version}';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {{
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
// najpierw sieć (świeża wersja), a bez internetu to, co w pamięci podręcznej
self.addEventListener('fetch', e => {{
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {{ const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }})
      .catch(() => caches.match(r).then(m => m || caches.match('index.html')))
  );
}});
"""
(docs / "sw.js").write_text(sw, encoding="utf-8")
print("docs/ gotowe, wersja", version)
