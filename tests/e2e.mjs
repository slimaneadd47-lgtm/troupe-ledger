// اختبار تشغيل حقيقي في متصفح: تحميل التطبيق، الدخول كمالك بجلسة وهمية، التنقل بين التبويبات، الخروج ثم ظهور الرسائل
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const root = path.resolve('web'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const port = srv.address().port; let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 800 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const y = new Date().getFullYear();
await p.route('**/functions/v1/api', async (r) => { const q = JSON.parse(r.request().postData()); let o = { ok: true };
  if (q.fn === 'whoami') o = { ok: true, kind: 'owner' };
  if (q.fn === 'annList') o = { ok: true, ann: [] };
  if (q.fn === 'pull') o = { ok: true, ver: 1, data: { members: [1, 2, 3].map((i) => ({ id: 'm' + i, name: 'عضو' + i, active: true, cat: 'primary' })), soirees: [{ id: 'so1', title: 'عرس', hn: 'السيد محمد', venue: 'قاعة', date: y + '-06-10', time: '20:00', kind: 'local', st: 'accepted', plan: { m1: true } }], events: [], att: [], settings: [{ id: 'main', name: 'فرقة' }] } };
  r.fulfill({ contentType: 'application/json', body: JSON.stringify(o) }); });
await p.addInitScript(() => localStorage.setItem('troupe_auth', JSON.stringify({ kind: 'owner', token: 't' })));
await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(2500);
ok((await p.evaluate(() => document.body.innerText.length)) > 100, 'الواجهة تُرسم بعد الدخول');
const tabs = await p.$$eval('[data-act="tab"]', (e) => e.map((x) => x.dataset.id)); ok(tabs.length > 5, 'توجد تبويبات: ' + tabs.length);
for (const t of [...new Set(tabs)]) { await p.evaluate((t) => document.querySelector(`[data-act="tab"][data-id="${t}"]`).click(), t); await p.waitForTimeout(150); }
ok(errs.length === 0, 'لا أخطاء جافاسكربت أثناء التنقل بين التبويبات ' + errs.slice(0, 2).join(' | '));
await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.dataset.act === 'logout')?.click()); await p.waitForTimeout(800);
const diag = await p.$eval('#diag', (e) => e.style.display); ok(diag === 'none' || diag === '', 'لا لوحة خطأ بعد الخروج');
ok(errs.length === 0, 'لا أخطاء بعد الخروج ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
