#!/usr/bin/env python3
"""Builds the installable site: wraps src/app.html in a full document and stamps the service worker."""
import hashlib, pathlib
root = pathlib.Path(__file__).parent
app = (root / 'src' / 'app.html').read_text(encoding='utf-8')
head_end = app.index('<style>')
head_bits, body = app[:head_end], app[head_end:]
style_end = body.index('</style>') + len('</style>')
style, body = body[:style_end], body[style_end:]
doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Carga">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
<style>:root{{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}html{{scroll-padding-top:env(safe-area-inset-top,0px);-webkit-text-size-adjust:100%}}body{{margin:0;overscroll-behavior-y:none}}img{{max-width:100%}}</style>
{head_bits.strip()}
{style}
</head>
<body>
{body.strip()}
</body>
</html>
"""
(root / 'index.html').write_text(doc, encoding='utf-8')
sw = (root / 'sw.js').read_text(encoding='utf-8')
import re
build = hashlib.sha1(doc.encode()).hexdigest()[:10]
sw = re.sub(r"const CACHE = 'carga-[^']*';", f"const CACHE = 'carga-{build}';", sw)
(root / 'sw.js').write_text(sw, encoding='utf-8')
print('built index.html', len(doc), 'bytes; cache', build)
