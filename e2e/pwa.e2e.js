// Installable build: loads, works offline, keeps data, exports. Usage: NODE_PATH=$(npm root -g) node e2e/pwa.e2e.js
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const R = []; const ok = (id, c, m) => R.push([id, !!c, m]); const errors = [];
(async () => {
  const srv = http.createServer((q, s) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f.replace(/^\/carga/, '')); if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { s.writeHead(404); return s.end() } s.writeHead(200, { 'content-type': TYPES[path.extname(fp)] || 'application/octet-stream' }); s.end(fs.readFileSync(fp)) }).listen(0);
  const URL_ = `http://localhost:${srv.address().port}/carga/`;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }); const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await p.goto(URL_);
  ok('LOAD', await p.isVisible('text=Ready to lift'), 'app loads from its own address');
  const man = await p.evaluate(async () => (await (await fetch(document.querySelector('link[rel=manifest]').href)).json())); ok('MANIFEST', man.display === 'standalone' && man.icons.length === 3 && man.start_url === './', 'manifest: standalone, 3 icons');
  ok('ICON', (await p.evaluate(async () => (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).status)) === 200, 'apple-touch-icon served');
  await p.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active }, null, { timeout: 15000 }); await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller);
  ok('SW', true, 'service worker active and controlling the page');
  await p.click('[data-a=tab][data-v=center]'); await p.click('[data-a=startTpl][data-id=tpl-fb-a]'); await p.fill('#kg-0-0', '80'); await p.fill('#rp-0-0', '5'); await p.click('[data-a=toggleDone][data-e="0"][data-s="0"]');
  await ctx.setOffline(true); await p.reload();
  ok('OFFLINE', await p.isVisible('#live') && (await p.inputValue('#kg-0-0')) === '80', 'offline: app opens and the workout in progress is still there');
  await p.click('[data-a=restSkip]').catch(() => { }); await p.click('[data-a=finish]'); await p.click('[data-a=saveWorkout]'); ok('SAVE-OFFLINE', await p.isVisible('text=Progressive overload'), 'offline: workout saved');
  await p.click('[data-a=tab][data-v=more]'); ok('MORE', (await p.textContent('main')).includes('works offline') && (await p.textContent('#syncText')) === 'This device only', 'standalone wording, device-only storage');
  await p.click('[data-a=go][data-v=settings]'); const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=exportJson]')]); const data = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok('EXPORT', /^carga-backup-.*\.json$/.test(dl.suggestedFilename()) && Object.keys(data.workouts).length === 1, 'backup downloads as a file with the saved workout');
  await ctx.setOffline(false); await b.close(); srv.close();
  const pass = R.filter(r => r[1]).length; R.forEach(([i, q, m]) => console.log((q ? 'PASS' : 'FAIL') + '  ' + i.padEnd(14) + m)); console.log(`\n${pass}/${R.length} passed; page errors: ${errors.length}`); errors.forEach(e => console.log('  ERR ' + e));
})();
