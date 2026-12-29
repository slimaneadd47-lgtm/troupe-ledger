/**
 * دفتر الفرقة — الخادم (Supabase Edge Function)
 * منقول من Google Apps Script مع الحفاظ على أسماء الدوال وأشكال الاستجابات.
 * نقطة الدخول: POST {fn, args:[...]}
 */
import postgres from "npm:postgres@3.4.4";

const sql: any = postgres(Deno.env.get("SUPABASE_DB_URL")!, { max: 4, prepare: false, idle_timeout: 20, connect_timeout: 15 });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};

const DATA_COLS = ['members','events','att','soirees','expenses','bank','grantpay','archive','pools','meetings','repertoire','gear','tasks','watpl','hosts','hreq','mmsg','camps','trips','mctx','ann'];
const SECOF: any = {ann:'ann',camps:'camp',trips:'trips',mctx:'mc',soirees:'soirees',expenses:'expenses',grantpay:'grant',pools:'grant',meetings:'meetings',tasks:'meetings',repertoire:'repertoire',gear:'gear',watpl:'members',hosts:'forms',hreq:'forms',mmsg:'members',bank:'bank',events:'attendance',att:'attendance',members:'members',archive:'archive'};
const SOSUB = ['so_requests','so_planning','so_appointments','so_execution'];
const SECS = SOSUB.concat(['expenses','grant','bank','attendance','camp','trips','ann','mc','analytics','members','meetings','repertoire','gear','forms','archive']);
const TOKEN_TTL = 2592000; // 30 يومًا (تبقى الجلسة حتى الخروج أو انتهاء المدة)
const TZ = 'Africa/Algiers';
const TRAIN_KINDS = ['rehearsal', 'camp'];

function permLvl(p: any, s: string): number {
  p = p || {};
  if (s === 'soirees') { let m = 0; SOSUB.forEach((k) => { m = Math.max(m, permLvl(p, k)); }); return m; }
  if (SOSUB.indexOf(s) >= 0 && p[s] === undefined) return Number(p.soirees || 0);
  if ((s === 'camp' || s === 'trips') && p[s] === undefined) return Number(p.attendance || 0);
  if (s === 'ann' && p.ann === undefined) return Number(p.members || 0);
  if (s === 'mc' && p.mc === undefined) return permLvl(p, 'soirees');
  return Number(p[s] || 0);
}

/* ---------- أدوات عامة ---------- */
class Ctx {
  ip = ''; q: any; snap: Record<string, Map<string, string>> = {}; meta: Record<string, string> | null = null;
  constructor(q: any) { this.q = q; }
}
const enc = (s: string) => new TextEncoder().encode(s);
const hex = (b: Uint8Array) => Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('');
const uid20 = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const JB = (x: any) => JSON.stringify(x); // يُمرَّر كنص ثم ::text::jsonb لتفادي الترميز المزدوج
function canon(v: any): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
}
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;
function algParts(d: Date) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const o: any = {}; f.formatToParts(d).forEach((p) => { o[p.type] = p.value; });
  return { y: o.year, m: o.month, d: o.day, H: Number(o.hour), M: o.minute, date: `${o.year}-${o.month}-${o.day}` };
}
const todayAlg = () => algParts(new Date()).date;
function isoAdd(s: string, n: number) { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const byName = (x: any, y: any) => String(x.name).localeCompare(String(y.name), 'ar');

/* ---------- التخزين ---------- */
async function loadMeta(c: Ctx) {
  if (c.meta) return c.meta;
  const rows = await c.q`select key, val from meta`; const m: any = {};
  rows.forEach((r: any) => { m[r.key] = r.val; }); c.meta = m; return m;
}
async function setMeta(c: Ctx, k: string, v: string) {
  await c.q`insert into meta(key,val) values (${k}, ${v}) on conflict (key) do update set val = excluded.val`;
  if (c.meta) c.meta[k] = v;
}
async function secretGet(c: Ctx, k: string): Promise<string> {
  const r = await c.q`select val from app_secrets where key = ${k}`; return r.length ? r[0].val : '';
}
async function secretSet(c: Ctx, k: string, v: string) {
  await c.q`insert into app_secrets(key,val) values (${k}, ${v}) on conflict (key) do update set val = excluded.val`;
}
/* حفظ الرموز الجديدة مشفّرة (AES-GCM) ليراها المدير فقط. المفتاح في app_secrets ولا يغادر الخادم. */
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (t: string) => Uint8Array.from(atob(t), (x) => x.charCodeAt(0));
async function codeKey(c: Ctx) {
  let k = (Deno.env.get('CODE_KEY') || '').trim() || await secretGet(c, 'CODE_KEY');
  if (!k) { k = hex(crypto.getRandomValues(new Uint8Array(32))); await secretSet(c, 'CODE_KEY', k); }
  if (!/^[0-9a-f]{64}$/i.test(k)) { k = await sha256hex('ck|' + k); }
  return await crypto.subtle.importKey('raw', Uint8Array.from(k.match(/../g)!.map((h) => parseInt(h, 16))), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function codeKeep(c: Ctx, uid: string, code: string) {
  try {
    const key = await codeKey(c), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc(code)));
    await secretSet(c, 'CODE:' + uid, b64(iv) + '.' + b64(ct));
  } catch (_e) { /* لا يمنع الحفظ */ }
}
async function codesAll(c: Ctx): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  try {
    const rows = await c.q`select key, val from app_secrets where key like 'CODE:%'`; if (!rows.length) return out;
    const key = await codeKey(c);
    for (const r of rows) { try { const [i, t] = String(r.val).split('.'); out[String(r.key).slice(5)] = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(i) }, key, unb64(t))); } catch (_e) { /* */ } }
  } catch (_e) { /* */ }
  return out;
}
async function readCol(c: Ctx, name: string): Promise<any[]> {
  const rows = await c.q`select id, data from docs where collection = ${name} order by seq`;
  const snap = new Map<string, string>(); const out: any[] = [];
  for (const r of rows) { snap.set(r.id, canon(r.data)); out.push({ ...r.data, id: r.id }); }
  c.snap[name] = snap; return out;
}
async function saveCol(c: Ctx, name: string, list: any[]) {
  const snap = c.snap[name] || new Map<string, string>(); const seen = new Set<string>(); const up: any[] = []; const ns = new Map<string, string>();
  for (const o of list) {
    const { id, ...rest } = o; const k = String(id); seen.add(k); const cj = canon(rest); ns.set(k, cj);
    if (snap.get(k) !== cj) up.push({ id: k, data: rest });
  }
  const del = Array.from(snap.keys()).filter((k) => !seen.has(k));
  if (up.length) await c.q`insert into docs(collection,id,data) select ${name}::text, x.id, x.data from jsonb_to_recordset(${JB(up)}::text::jsonb) as x(id text, data jsonb) on conflict (collection,id) do update set data = excluded.data, updated_at = now()`;
  if (del.length) await c.q`delete from docs where collection = ${name} and id in (select jsonb_array_elements_text(${JB(del)}::text::jsonb))`;
  c.snap[name] = ns;
  await setMeta(c, 'W_' + name, String(Date.now()) + Math.floor(Math.random() * 1e4));
}
async function ver(c: Ctx) { const m = await loadMeta(c); return Number(m.VER || 1); }
async function bump(c: Ctx) { const v = (await ver(c)) + 1; await setMeta(c, 'VER', String(v)); return v; }
async function chatVer(c: Ctx) { const m = await loadMeta(c); return Number(m.CV || 1); }
async function chatBump(c: Ctx) { const v = (await chatVer(c)) + 1; await setMeta(c, 'CV', String(v)); return v; }
const stamp = (c: Ctx, name: string) => (c.meta && c.meta['W_' + name]) || '0';
async function getSettings(c: Ctx) { const r = await c.q`select data from docs where collection='settings' and id='main'`; return r.length ? r[0].data : {}; }
async function withLock<T>(fn: (c: Ctx) => Promise<T>): Promise<T> {
  return await sql.begin(async (tx: any) => {
    await tx`select pg_advisory_xact_lock(424242)`;
    const c = new Ctx(tx); await loadMeta(c); return await fn(c);
  });
}

/* ---------- الرموز السرية ---------- */
async function sha256hex(s: string) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s)))); }
async function legacyHash(code: string, salt: string, it: number) {
  let h = salt + '|' + code; for (let i = 0; i < (it || 1500); i++) h = await sha256hex(h + salt + code); return h;
}
async function pbk(code: string, salt: string) {
  const k = await crypto.subtle.importKey('raw', enc(code), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc(salt), iterations: 100000 }, k, 256)));
}
async function mkCode(code: string) { const salt = crypto.randomUUID().replace(/-/g, ''); return { salt, hash: await pbk(code, salt), it: 100000, alg: 'p2' }; }
async function verifyCode(doc: any, code: string) {
  if (!doc || !doc.salt || !doc.hash) return false;
  const h = doc.alg === 'p2' ? await pbk(code, doc.salt) : await legacyHash(code, doc.salt, doc.it);
  return h === doc.hash;
}
function safeEq(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const validCode = (c: any) => typeof c === 'string' && c.length >= 6 && c.length <= 12;
const validUser = (u: any) => typeof u === 'string' && /^[a-z0-9_.-]{3,30}$/.test(u);

/* ---------- الجلسات وحدّ المحاولات ---------- */
async function newToken(c: Ctx, obj: any) {
  const t = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
  await c.q`delete from sessions where expires_at < now()`;
  await c.q`insert into sessions(token_hash,data,expires_at) values (${await sha256hex(t)}, ${JB(obj)}::text::jsonb, now() + (${TOKEN_TTL}::int * interval '1 second'))`;
  return t;
}
/* عدّ ذرّي: كل محاولة تزيد العدّاد في جملة واحدة، فلا يتجاوز الطلبُ المتزامن الحدَّ */
async function rlHit(c: Ctx, k: string, ttl: number): Promise<number> {
  const r = await c.q`insert into rate_limits(key,n,expires_at) values (${k}, 1, now() + (${ttl}::int * interval '1 second'))
    on conflict (key) do update set
      n = case when rate_limits.expires_at <= now() then 1 else rate_limits.n + 1 end,
      expires_at = case when rate_limits.expires_at <= now() then excluded.expires_at else rate_limits.expires_at end
    returning n`;
  return Number(r[0].n);
}
async function rlGet(c: Ctx, k: string): Promise<number> { const r = await c.q`select n from rate_limits where key=${k} and expires_at > now()`; return r.length ? Number(r[0].n) : 0; }
async function rlDel(c: Ctx, k: string) { await c.q`delete from rate_limits where key=${k}`; }

const pub = (u: any) => ({ id: u.id, name: u.name, role: u.role, perms: u.perms || {}, flags: u.flags || {}, active: u.active !== false, pending: u.pending === true, mid: u.mid || '', sp: u.sp === true, un: u.un || '' });

async function auth(c: Ctx, token: any): Promise<any> {
  if (!token || typeof token !== 'string') return null;
  const r = await c.q`select data from sessions where token_hash = ${await sha256hex(token)} and expires_at > now()`;
  if (!r.length) return null;
  const t = r[0].data;
  if (t.kind === 'owner') return { kind: 'owner', user: null, admin: true, lvl: () => 2, flag: () => true };
  const ur = await c.q`select data from docs where collection='users' and id=${t.u}`;
  if (!ur.length) return null;
  const u = { ...ur[0].data, id: t.u };
  if (u.active === false) return null;
  const admin = u.role === 'admin';
  return { kind: 'user', user: u, admin, lvl: (s: string) => admin ? 2 : permLvl(u.perms, s), flag: (f: string) => admin ? true : !!(u.flags && u.flags[f]) };
}
async function officeOk(c: Ctx, a: any) {
  if (a.admin) return true;
  if (a._off !== undefined) return a._off;
  const mid = a.user && a.user.mid; let ok = false;
  if (mid) { const r = await c.q`select data from docs where collection='members' and id=${mid}`; ok = !!(r.length && r[0].data.office === true && r[0].data.active !== false); }
  a._off = ok; return ok;
}

/* ---------- الدخول ---------- */
async function annActive(c: Ctx) {
  const td = todayAlg();
  const l = (await readCol(c, 'ann')).filter((x) => x && x.title && !x.draft && (!x.start || x.start <= td) && (!x.until || x.until >= td));
  l.sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.date || '').localeCompare(String(a.date || '')) || (b.at || 0) - (a.at || 0));
  return l.slice(0, 15).map((x) => ({ id: x.id, title: String(x.title).slice(0, 120), text: String(x.text || '').slice(0, 1500), kind: x.kind || 'info', pin: x.pin ? 1 : 0, date: x.date || '', until: x.until || '', at: x.at || 0 }));
}
async function annList(c: Ctx) { return { ok: true, ann: await annActive(c) }; }
async function boot(c: Ctx) {
  const users = await readCol(c, 'users'), st = await getSettings(c), members = await readCol(c, 'members');
  const list = users.filter((u) => u.active !== false && !u.sp).map((u) => ({ id: u.id, name: u.name })).sort(byName);
  return { ann: await annActive(c), hasUsers: users.length > 0, owner: true, name: st.name || '', logo: st.logo || '', appTitle: st.appTitle || '', appSub: st.appSub || '', users: list,
    spUsers: users.filter((u) => u.active !== false && u.sp).map((u) => ({ id: u.id, name: u.name })).sort(byName),
    mlist: members.filter((m) => m.active !== false && !users.some((u) => u.mid === m.id)).map((m) => ({ id: m.id, name: m.name })).sort(byName) };
}
async function login(c: Ctx, u: any, code: any) {
  u = String(u || '').toLowerCase();
  const fk = 'f_' + u + '_' + c.ip, n = await rlHit(c, fk, 60), gk = 'F_' + u;
  if (n > 5 || (await rlGet(c, gk)) > 60) return { ok: false, msg: 'محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.' };
  const r = await c.q`select id, data from docs where collection='users' and (id = ${u} or data->>'un' = ${u}) limit 1`;
  const doc = r.length ? { ...r[0].data, id: r[0].id } : null;
  const ok = !!doc && doc.active !== false && await verifyCode(doc, String(code || ''));
  if (!ok) {
    await rlHit(c, gk, 3600);
    if (n <= 3) await auditAdd(c, { user: { id: u.slice(0, 30), name: u.slice(0, 30) } }, [{ act: 'login-fail', col: '', id: '', label: doc ? 'محاولة فاشلة على حساب موجود' : 'اسم غير موجود' }]);
    return { ok: false, msg: 'اسم المستخدم أو الرمز غير صحيح.' };
  }
  await rlDel(c, fk);
  if (doc.alg !== 'p2') { // ترقية التجزئة القديمة تلقائيًا
    await withLock(async (lc) => {
      const us = await readCol(lc, 'users'), x = us.find((y) => y.id === doc.id);
      if (x) { const h = await mkCode(String(code)); x.salt = h.salt; x.hash = h.hash; x.it = h.it; x.alg = h.alg; await saveCol(lc, 'users', us); await bump(lc); }
    });
  }
  await auditAdd(c, { user: { id: doc.id, name: doc.name } }, [{ act: 'login', col: '', id: '', label: '' }]);
  return { ok: true, token: await newToken(c, { kind: 'user', u: doc.id }), user: pub(doc) };
}
async function setup(_c0: Ctx, name: any, u: any, code: any) {
  return await withLock(async (c) => {
    if ((await readCol(c, 'users')).length) return { ok: false, msg: 'الإعداد الأول مكتمل من قبل. سجّل الدخول.' };
    u = String(u || '').toLowerCase(); name = String(name || '').trim();
    if (!name || !validUser(u)) return { ok: false, msg: 'اسم المستخدم: ٣ إلى ٣٠ حرفًا إنجليزيًا صغيرًا أو أرقامًا.' };
    if (!validCode(code)) return { ok: false, msg: 'الرمز من ٦ إلى ١٢ خانة.' };
    const perms: any = {}; SECS.forEach((s) => { perms[s] = 2; });
    const doc: any = { id: u, name, role: 'admin', perms, flags: { exp: 1, imp: 1, del: 1, arc: 1, cats: 1, gcat: 1, wa: 1 }, active: true, createdAt: Date.now() };
    Object.assign(doc, await mkCode(String(code))); await codeKeep(c, u, String(code));
    await saveCol(c, 'users', [doc]); await bump(c);
    return { ok: true, token: await newToken(c, { kind: 'user', u }), user: pub(doc) };
  });
}
async function ownerLogin(c: Ctx, key: any) {
  const n = await rlHit(c, 'ow_' + c.ip, 60);
  if (n > 5) return { ok: false, msg: 'محاولات كثيرة. انتظر دقيقة.' };
  const real = await secretGet(c, 'OWNER_KEY');
  if (!real || !safeEq(String(key || ''), real)) return { ok: false, msg: 'مفتاح المالك غير صحيح.' };
  await rlDel(c, 'ow_' + c.ip);
  await auditAdd(c, { kind: 'owner', user: null }, [{ act: 'login', col: '', id: '', label: '' }]);
  return { ok: true, token: await newToken(c, { kind: 'owner' }) };
}
async function whoami(c: Ctx, token: any) { const a = await auth(c, token); if (!a) return { ok: false }; return { ok: true, kind: a.kind, user: a.user ? pub(a.user) : null }; }
async function killSessions(c: Ctx, token: any, scope: any) {
  const a = await auth(c, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  const mine = await sha256hex(String(token));
  if (scope === 'all') {
    if (!a.admin) return { ok: false, msg: 'للمدير فقط.' };
    const r = await c.q`delete from sessions where token_hash <> ${mine} returning 1`;
    await auditAdd(c, a, [{ act: 'sessions-kill', col: '', id: '', label: 'كل الجلسات' }]);
    return { ok: true, n: r.length };
  }
  const uid = a.user ? a.user.id : '';
  const r = a.user ? await c.q`delete from sessions where token_hash <> ${mine} and data->>'u' = ${uid} returning 1` : await c.q`delete from sessions where token_hash <> ${mine} and data->>'kind' = 'owner' returning 1`;
  return { ok: true, n: r.length };
}
async function logout(c: Ctx, token: any) { if (token) await c.q`delete from sessions where token_hash = ${await sha256hex(String(token))}`; return { ok: true }; }

/* ---------- القراءة ---------- */
function allowedCols(a: any) {
  const out: any = { members: true };
  if (a.lvl('analytics') >= 1) DATA_COLS.forEach((c) => { out[c] = true; });
  DATA_COLS.forEach((c) => { if (a.lvl(SECOF[c]) >= 1) out[c] = true; });
  if (a.lvl('grant') >= 1) { out.events = true; out.att = true; }
  return out;
}
async function tok(c: Ctx, col: string, a: any, ok: any) {
  let t = stamp(c, col);
  if (col === 'users') return t + (a.admin ? 'a' : a.flag('codes') ? 'c' : 'n');
  t += ok[col] ? 'y' : 'n';
  if (col === 'members') t += a.lvl('members') >= 1 ? '1' : '0';
  if (col === 'meetings' || col === 'tasks') t += (await officeOk(c, a)) ? '1' : '0';
  return t;
}
async function pull(c: Ctx, token: any, v0: any, have: any) {
  const a = await auth(c, token); if (!a) return { auth: false };
  await loadMeta(c);
  const v = await ver(c); if (v0 && Number(v0) === v) return { same: true };
  have = (have && typeof have === 'object') ? have : {};
  const ok = allowedCols(a), data: any = {}, st: any = {};
  for (const col of DATA_COLS.concat(['users'])) st[col] = await tok(c, col, a, ok);
  for (const col of DATA_COLS) if (have[col] !== st[col]) data[col] = ok[col] ? await readCol(c, col) : [];
  if (data.members && a.lvl('members') < 1) data.members = data.members.map((m: any) => { const o: any = {}; for (const k in m) if (k !== 'tok') o[k] = m[k]; return o; });
  if (!(await officeOk(c, a))) {
    const assoc: any = {};
    if (data.meetings) data.meetings = data.meetings.filter((m: any) => { if (m.kind === 'assoc') { assoc[m.id] = 1; return true; } return false; });
    if (data.tasks) {
      if (!data.meetings) (await readCol(c, 'meetings')).forEach((m: any) => { if (m.kind === 'assoc') assoc[m.id] = 1; });
      data.tasks = data.tasks.filter((k: any) => k.mid && assoc[k.mid]);
    }
  }
  const users = await readCol(c, 'users');
  if (have.users !== st.users) data.users = a.admin ? (await (async () => { const cm = await codesAll(c); return users.map((u) => { const o: any = pub(u); o.code = cm[u.id] || ''; return o; }); })()) : (a.flag('codes') ? users.filter((u) => u.sp === true).map(pub) : []);
  const sto: any = await getSettings(c); delete sto.id;
  const mgrs = users.filter((u) => u.role !== 'admin' && u.active !== false && permLvl(u.perms, 'bank') >= 2).map((u) => u.name);
  return { ver: v, data, st, settings: sto, mgrs, me: a.user ? pub(a.user) : null };
}

/* ---------- الكتابة ---------- */
/* ---------- سجل العمليات ---------- */
const AUD_LBL = (x: any) => String((x && (x.name || x.title || x.label || x.n || x.who || x.place || x.city || x.kind)) || '').slice(0, 120);
async function auditAdd(c: Ctx, a: any, rows: any[]) {
  try {
    const uid = a && a.user ? String(a.user.id) : 'owner', nm = a && a.user ? String(a.user.name || a.user.id) : 'المالك';
    for (const r of rows.slice(0, 40)) await c.q`insert into audit(uid, name, act, col, did, label) values (${uid}, ${nm}, ${String(r.act).slice(0, 30)}, ${String(r.col || '').slice(0, 30)}, ${String(r.id || '').slice(0, 120)}, ${String(r.label || '').slice(0, 160)})`;
    if (Math.random() < 0.02) await c.q`delete from audit where ts < now() - interval '365 days'`;
  } catch (_e) { /* السجل لا يُعطّل العملية */ }
}
async function auditList(c: Ctx, token: any, before: any, uidF: any, colF: any, lim: any) {
  const a = await auth(c, token); if (!a || !a.admin) return { ok: false, msg: 'للمدير فقط.' };
  const b = Number(before) > 0 ? Number(before) : 9e15, n = Math.min(Math.max(Number(lim) || 60, 1), 200), u = String(uidF || ''), k = String(colF || '');
  const rows = await c.q`select id, ts, uid, name, act, col, did, label from audit where id < ${b} and (${u} = '' or uid = ${u}) and (${k} = '' or col = ${k}) order by id desc limit ${n}`;
  const who = await c.q`select uid, max(name) as name, count(*)::int as n from audit group by uid order by n desc limit 60`;
  return { ok: true, rows, who, more: rows.length === n };
}
async function write(c0: Ctx, token: any, ops: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  if (!ops || !ops.length || ops.length > 1500) return { ok: false, msg: 'عدد العمليات غير صالح.' };
  const taskNotes: any[] = [], annNotes: any[] = [], logs: any[] = [];
  const res: any = await withLock(async (c) => {
    const touched: any = {}, cols: any = {}, prev: any = {}, okA = allowedCols(a);
    async function get(col: string) { if (!cols[col]) { prev[col] = await tok(c, col, a, okA); cols[col] = await readCol(c, col); } return cols[col]; }
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i][0], p = String(ops[i][1] || ''), d = ops[i][2] || {}, k = p.indexOf('/');
      const col = p.slice(0, k), id = p.slice(k + 1);
      if (k < 1 || !/^[\w.\-:@+~]{1,120}$/.test(id)) return { ok: false, msg: 'مسار غير صالح.' };
      if (['set', 'update', 'delete'].indexOf(o) < 0) return { ok: false, msg: 'عملية غير صالحة.' };
      if (JSON.stringify(d).length > 400000) return { ok: false, msg: 'الحجم كبير جدًا.' };
      const isUsers = col === 'users', isSet = col === 'settings';
      let catsOnly = isSet && id === 'main' && o === 'update' && Object.keys(d || {}).length === 1 && ((d.expCats && typeof d.expCats === 'object' && a.flag('cats') && a.lvl('expenses') >= 2) || (d.gearCats && typeof d.gearCats === 'object' && a.flag('gcat') && a.lvl('gear') >= 2) || (d.hostPortal && typeof d.hostPortal === 'object' && a.lvl('forms') >= 2) || (typeof d.memSort === 'string' && a.flag('sort')) || (Array.isArray(d.tabOrder) && a.flag('tabs')));
      if (!catsOnly && isSet && id === 'main' && o === 'update' && a.flag('brand') && Object.keys(d || {}).length && Object.keys(d).every((k2) => k2 === 'appTitle' || k2 === 'appSub') && typeof (d.appTitle || '') === 'string' && typeof (d.appSub || '') === 'string') catsOnly = true;
      if (isUsers || isSet) { if (!catsOnly && (!a.admin || (isSet && id !== 'main'))) return { ok: false, msg: 'لا تملك صلاحية المدير.' }; }
      else {
        const sec = SECOF[col]; if (!sec) return { ok: false, msg: 'مجموعة غير معروفة.' };
        const need = col === 'watpl' ? a.flag('wa') : (col === 'archive' && o !== 'delete') ? (a.flag('arc') && a.lvl('archive') >= 1) : a.lvl(sec) >= 2;
        if (!need) return { ok: false, msg: 'لا تملك صلاحية التعديل في هذا القسم.' };
        if (o === 'delete' && !a.flag('del')) return { ok: false, msg: 'لا تملك صلاحية الحذف.' };
      }
      if ((col === 'meetings' || col === 'tasks') && !(await officeOk(c, a))) {
        const ex = (await get(col)).find((x: any) => x.id === id) || {}; const mm = col === 'meetings' ? (ex.kind || d.kind) : (ex.mid || d.mid); let isAssoc: boolean;
        if (col === 'meetings') isAssoc = mm === 'assoc' && (d.kind === undefined || d.kind === 'assoc'); else { const pm = (await get('meetings')).find((x: any) => x.id === mm); isAssoc = !!pm && pm.kind === 'assoc'; }
        if (!isAssoc) return { ok: false, msg: 'جلسات المكتب ومهامها لأعضاء المكتب والمدير فقط.' };
      }
      const list = await get(col); let idx = -1;
      for (let j = 0; j < list.length; j++) if (list[j].id === id) { idx = j; break; }
      if (o === 'delete') { if (idx >= 0) { logs.push({ act: 'delete', col, id, label: AUD_LBL(list[idx]) }); list.splice(idx, 1); } touched[col] = 1; continue; }
      const nd: any = {}; for (const f in d) nd[f] = d[f];
      if (isUsers) {
        delete nd.salt; delete nd.hash; delete nd.it; delete nd.plain; delete nd.alg; const code = nd.code; delete nd.code; delete nd.id;
        const willSp = (nd.sp !== undefined ? nd.sp : (idx >= 0 ? list[idx].sp : false)) === true;
        if (code !== undefined) { if (!validCode(code)) return { ok: false, msg: 'الرمز من ٦ إلى ١٢ خانة.' }; Object.assign(nd, await mkCode(code)); await codeKeep(c, id, String(code)); }
        if (o === 'set' && idx < 0 && (!validUser(id) || code === undefined)) return { ok: false, msg: 'بيانات المستخدم ناقصة.' };
        if (o === 'set' && idx >= 0 && code === undefined) { for (const f of ['salt', 'hash', 'it', 'alg', 'plain']) if (list[idx][f] !== undefined) nd[f] = list[idx][f]; }
        if (nd.role !== undefined && !/^[A-Za-z0-9_\-]{1,40}$/.test(nd.role)) return { ok: false, msg: 'منصب غير صالح.' };
      }
      const cur = idx >= 0 ? list[idx] : {};
      const out: any = o === 'set' ? nd : (() => { const m: any = {}; for (const x in cur) m[x] = (cur as any)[x]; for (const y in nd) m[y] = nd[y]; return m; })();
      out.id = id;
      if (col === 'ann' && idx < 0 && out.notify) { annNotes.push({ title: String(out.title || ''), text: String(out.text || '') }); }
      if (col === 'ann') out.notify = false;
      if (col === 'tasks' && out.owner && !out.done && (idx < 0 || (cur as any).owner !== out.owner)) taskNotes.push({ owner: String(out.owner), title: String(out.title || ''), due: String(out.due || '') });
      logs.push({ act: idx >= 0 ? 'update' : 'create', col, id, label: AUD_LBL(out) || AUD_LBL(cur) });
      if (idx >= 0) list[idx] = out; else list.push(out);
      touched[col] = 1;
    }
    if (touched.users && a.kind !== 'owner') {
      const anyAdmin = cols.users.some((u: any) => u.role === 'admin' && u.active !== false);
      if (!anyAdmin) return { ok: false, msg: 'يجب أن يبقى مدير نشط واحد على الأقل.' };
    }
    const st2: any = {};
    for (const c2 in touched) { await saveCol(c, c2, cols[c2]); st2[c2] = await tok(c, c2, a, okA); }
    return { ok: true, ver: await bump(c), st: st2, pv: prev };
  });
  if (res && res.ok && logs.length) { let L = logs; if (L.length > 30) { const g: any = {}; for (const x of L) { const kk = x.act + '|' + x.col; g[kk] = (g[kk] || 0) + 1; } L = Object.keys(g).map((kk) => ({ act: kk.split('|')[0] + '*', col: kk.split('|')[1], id: '', label: g[kk] + ' عنصر' })); } await auditAdd(c0, a, L); }
  if (res && res.ok && annNotes.length) await withTimeout(pushAnn(c0, a, annNotes[0]), 3500);
  if (res && res.ok && taskNotes.length) await withTimeout(pushTasks(c0, a, taskNotes.slice(0, 20)), 3000);
  return res;
}

/* ---------- بوابة صاحب السهرة ---------- */
const TOKRE = /^[A-Za-z0-9]{12,64}$/;
async function findByTok(c: Ctx, col: string, t: any) {
  if (!t || typeof t !== 'string' || !TOKRE.test(t)) return null;
  const r = await c.q`select id, data from docs where collection=${col} and data->>'tok'=${t} limit 1`;
  if (!r.length || r[0].data.active === false) return null;
  return { ...r[0].data, id: r[0].id };
}
function hostStatus(r: any, so: any[]) {
  const s = r.sid ? so.find((x) => x.id === r.sid) : null;
  if (s) { const st = s.st || 'done'; return st === 'request' ? 'قيد الدراسة' : st === 'accepted' ? (s.planned ? 'مقبولة ومؤكدة' : 'مقبولة') : st === 'rejected' ? 'مرفوضة' : st === 'cancelled' ? 'ملغاة' : 'أُقيمت'; }
  return r.st === 'rejected' ? 'مرفوضة' : (r.st === 'review' || r.st === 'converted') ? 'قيد الدراسة' : 'تم استلام الطلب';
}
const PUBTOK = 'OpenRequestForm'; // الرابط العام لطلب السهرة (يُفعَّل من إعدادات المدير)
function ytId(u: any) {
  const x = String(u || '').trim();
  const m = x.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  return m ? m[1] : (/^[\w-]{11}$/.test(x) ? x : '');
}
const httpUrl = (u: any) => { const x = String(u || '').trim(); return /^https?:\/\/[^\s<>"']{3,300}$/i.test(x) ? x : ''; };
function channelPub(st: any, stats: any = {}) {
  const ch = st && st.hostChannel; if (!ch || typeof ch !== 'object') return null;
  const vids = (Array.isArray(ch.videos) ? ch.videos : []).slice(0, 80).map((v: any) => ({ id: ytId(v && v.v), t: String((v && v.t) || '').slice(0, 140), d: String((v && v.d) || '').slice(0, 600), k: String((v && v.k) || '').slice(0, 20), a: String((v && v.a) || '').slice(0, 80), o: String((v && v.o) || '').slice(0, 120), p: /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]{20,60000}|https?:\/\/[^\s<>"']{3,300})$/.test(String((v && v.p) || '')) ? String(v.p) : '', dt: /^\d{4}-\d{2}-\d{2}$/.test(String((v && v.dt) || '')) ? v.dt : '', w: !!(v && v.w === true) })).filter((v: any) => v.id).map((v: any) => ({ ...v, pl: Number((stats[v.id] || {}).p || 0), lk: Number((stats[v.id] || {}).l || 0) }));
  const links = (Array.isArray(ch.links) ? ch.links : []).slice(0, 12).map((l: any) => { const x = String(l || ''), i = x.indexOf(':'); const lab = i > 0 && !/^https?$/i.test(x.slice(0, i).trim()) ? x.slice(0, i).trim() : '', u = httpUrl(i > 0 && lab ? x.slice(i + 1) : x); return u ? { k: lab.slice(0, 40), u } : null; }).filter(Boolean);
  const o = { name: String(ch.name || '').slice(0, 80), bio: String(ch.bio || '').slice(0, 1200), url: httpUrl(ch.url), links, videos: vids };
  return (o.name || o.bio || o.url || links.length || vids.length) ? o : null;
}
async function chStats(c: Ctx): Promise<any> { try { return JSON.parse((await secretGet(c, 'CHSTATS')) || '{}') || {}; } catch (_e) { return {}; } }
async function upcomingPub(c: Ctx) {
  const td = todayAlg();
  return (await readCol(c, 'soirees')).filter((x) => x.pub === true && (x.st || 'done') === 'accepted' && x.date >= td).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 12)
    .map((x) => ({ title: String(x.title || 'سهرة').slice(0, 100), date: x.date, time: x.time || '', kind: x.kind || '', venue: String(x.venue || '').slice(0, 80) }));
}
async function chReact(c: Ctx, vid: any, kind: any) {
  vid = String(vid || '').slice(0, 20); kind = kind === 'like' ? 'l' : kind === 'play' ? 'p' : '';
  if (!vid || !kind) return { ok: false };
  const st = await getSettings(c); const ok = ((st.hostChannel && st.hostChannel.videos) || []).some((v: any) => ytId(v && v.v) === vid);
  if (!ok) return { ok: false };
  if ((await rlHit(c, 'cr_' + kind + '_' + c.ip + '_' + vid, 3600)) > (kind === 'l' ? 2 : 6)) return { ok: true, skipped: true };
  const s = await chStats(c); s[vid] = s[vid] || { p: 0, l: 0 }; s[vid][kind] = Number(s[vid][kind] || 0) + 1;
  await secretSet(c, 'CHSTATS', JSON.stringify(s)); return { ok: true, pl: s[vid].p, lk: s[vid].l };
}
async function rsvp(c: Ctx, token: any, sid: any, ans: any) {
  const a = await auth(c, token); if (!a || !a.user || !a.user.mid) return { ok: false, msg: 'غير مصرّح.' };
  if (ans !== 'y' && ans !== 'n') return { ok: false, msg: 'جواب غير صالح.' };
  const mid = a.user.mid;
  const r: any = await withLock(async (c2) => {
    const sl = await readCol(c2, 'soirees'), x = sl.find((k) => k.id === sid);
    if (!x || !x.plan || !x.plan[mid]) return { ok: false, msg: 'السهرة غير مسندة إليك.' };
    x.rsvp = { ...(x.rsvp || {}), [mid]: ans }; x.rsvpAt = { ...(x.rsvpAt || {}), [mid]: Date.now() };
    await saveCol(c2, 'soirees', sl); await bump(c2);
    const m = (await readCol(c2, 'members')).find((k) => k.id === mid);
    return { ok: true, ans, who: (m && m.name) || a.user.name || 'عضو', title: x.title || 'سهرة' };
  });
  if (r.ok) await pushAdmins(c, ans === 'y' ? 'تأكيد حضور' : 'اعتذار عن سهرة', `${r.who}: ${ans === 'y' ? 'سيحضر' : 'يعتذر'} — ${r.title}`, `./?go=soirees&item=${sid}`);
  return r.ok ? { ok: true, ans } : r;
}
async function askRsvp(c: Ctx, token: any, sid: any) {
  const a = await auth(c, token); if (!a || !a.admin) return { ok: false, msg: 'للمدير فقط.' };
  const x = (await readCol(c, 'soirees')).find((k) => k.id === sid); if (!x || !x.plan) return { ok: false, msg: 'لا أعضاء مخطَّطون.' };
  const uids = (await readCol(c, 'users')).filter((u) => u.active !== false && u.mid && x.plan[u.mid] && !(x.rsvp && x.rsvp[u.mid])).map((u) => u.id);
  const n = await pushSend(c, uids, { t: 'هل ستحضر؟', b: `${x.title || 'سهرة'} — ${x.date}${x.time ? ' ' + x.time : ''}${x.venue ? ' · ' + x.venue : ''}. افتح فضاء الأعضاء ثم «مواعيدي» وأكّد.`, tag: 'rsvp' + sid, url: './?go=community', k: 'ev' }, { kind: 'ev', ttl: 86400 });
  return { ok: true, n, asked: uids.length };
}
async function hostBoot(c: Ctx, t: any) {
  if (t === PUBTOK) {
    const st0 = await getSettings(c);
    if (st0.hostPublic !== true) return { ok: false, msg: 'الرابط العام متوقف حاليًا. تواصل مع الفرقة للحصول على رابط.' };
    return { ok: true, org: { name: st0.name || '', logo: st0.logo || '' }, portal: st0.hostPortal || null, channel: channelPub(st0, await chStats(c)), host: { name: '' }, reqs: [], pub: true, upcoming: await upcomingPub(c) };
  }
  const h = await findByTok(c, 'hosts', t);
  if (!h) return { ok: false, msg: 'الرابط غير صالح أو موقوف. تواصل مع الفرقة للحصول على رابط جديد.' };
  const st = await getSettings(c), so = await readCol(c, 'soirees');
  const reqs = (await readCol(c, 'hreq')).filter((r) => r.hostId === h.id).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)).slice(0, 30)
    .map((r) => ({ id: r.id, hon: r.hon, occ: r.occ === 'أخرى' ? r.occx : r.occ, date: r.date, status: hostStatus(r, so), reply: r.reply || '' }));
  return { ok: true, org: { name: st.name || '', logo: st.logo || '' }, portal: st.hostPortal || null, channel: channelPub(st, await chStats(c)), host: { name: h.name || '' }, reqs, upcoming: await upcomingPub(c) };
}
async function hostSubmit(c0: Ctx, t: any, f: any) {
  const isPub = t === PUBTOK;
  let h: any;
  if (isPub) {
    const st0 = await getSettings(c0);
    if (st0.hostPublic !== true) return { ok: false, msg: 'الرابط العام متوقف حاليًا.' };
    h = { id: 'open', name: 'رابط عام' };
  } else h = await findByTok(c0, 'hosts', t);
  if (!h) return { ok: false, msg: 'الرابط غير صالح أو موقوف.' };
  f = f || {};
  const s = (x: any, n: number) => String(x == null ? '' : x).replace(CTRL, '').trim().slice(0, n);
  const k = 'hs_' + h.id, n = await rlHit(c0, k, 3600);
  if (n > (isPub ? 20 : 6)) return { ok: false, msg: 'عدد كبير من الطلبات خلال وقت قصير. حاول لاحقًا.' };
  const d: any = { name: s(f.name, 120), occ: s(f.occ, 80), occx: s(f.occx, 120), phone: s(f.phone, 30), hon: s(f.hon, 160), rel: s(f.rel, 120),
    date: s(f.date, 10), time: s(f.time, 5), venue: s(f.venue, 200), style: f.style === 'plain' ? 'plain' : 'rhythm',
    how: (Array.isArray(f.how) ? f.how : []).slice(0, 8).map((x: any) => s(x, 60)).filter(Boolean), howx: s(f.howx, 120), msg: s(f.msg, 1500) };
  if (!d.name || !d.occ || !d.hon || !d.rel || !d.venue || !d.how.length || f.agree !== true || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{8,15}$/.test(d.phone.replace(/[\s\-+]/g, '')))
    return { ok: false, msg: 'بيانات الاستمارة غير مكتملة.' };
  if (d.occ === 'أخرى' && !d.occx) return { ok: false, msg: 'اكتب المناسبة.' };
  if (isPub) {
    await withLock(async (c) => {
      const list = await readCol(c, 'hreq');
      d.id = uid20(); d.hostId = 'open'; d.hostName = 'رابط عام'; d.createdAt = Date.now(); d.st = 'new'; d.agree = true;
      list.push(d); await saveCol(c, 'hreq', list); await bump(c);
    });
    await withTimeout(pushAdmins(c0, 'طلب سهرة جديد', String(d.name || 'من الرابط العام') + (d.date ? ' — ' + d.date : ''), './?go=forms&item=' + d.id), 3000);
    return { ok: true };
  }
  let sidOut = '';
  await withLock(async (c) => {
    const list = await readCol(c, 'hreq');
    d.id = uid20(); d.hostId = h.id; d.hostName = h.name || ''; d.createdAt = Date.now(); d.st = 'new'; d.agree = true;
    const occ = (d.occ === 'أخرى' ? d.occx : d.occ) || 'سهرة', title = occ + (d.hon ? ' — ' + d.hon : ''), sid = uid20(); sidOut = sid;
    const sl = await readCol(c, 'soirees');
    sl.push({ id: sid, title, date: d.date, time: d.time || '', kind: 'local', style: d.style, venue: d.venue, hn: d.name, hp: d.phone, ha: '', amount: '',
      note: ['المحتفى به: ' + (d.hon || '—'), 'علاقة المنسق به: ' + (d.rel || '—'), d.msg ? 'ملاحظة: ' + d.msg : ''].filter(Boolean).join(' · '),
      snd: 'none', sndPrice: 0, engM: '', engExt: false, engName: '', engPhone: '', eng: '', st: 'request', plan: {}, reqId: d.id, occ, hon: d.hon || '', rel: d.rel || '' });
    await saveCol(c, 'soirees', sl);
    d.st = 'converted'; d.sid = sid; d.convAt = Date.now(); d.auto = true;
    list.push(d); await saveCol(c, 'hreq', list);
    const cl = await readCol(c, 'chat');
    cl.push({ id: uid20(), ch: 'g', from: 'sys', fn: 'الإدارة', adm: true, text: '', at: Date.now(), poll: { kind: 'soiree', ref: sid, title, date: d.date, time: d.time || '', place: d.venue, tr: false }, votes: {} });
    await saveCol(c, 'chat', cl); await bump(c); await chatBump(c);
  });
  await withTimeout(pushAdmins(c0, 'طلب سهرة جديد', String(d.name || '') + (d.date ? ' — ' + d.date : ''), './?go=soirees&item=' + sidOut), 3000);
  return { ok: true };
}

/* ---------- واتساب ---------- */
async function waCfg(c: Ctx, token: any, cfg: any) {
  const a = await auth(c, token); if (!a || !a.admin) return { ok: false, msg: 'للمدير فقط.' };
  cfg = cfg || {};
  if (cfg.off) { await c.q`delete from app_secrets where key in ('WA_PID','WA_TOK')`; return { ok: true }; }
  const pid = String(cfg.pid || '').replace(/\D/g, ''), tk = String(cfg.tok || '').trim();
  if (!pid || pid.length > 24 || tk.length < 20 || tk.length > 600) return { ok: false, msg: 'بيانات الربط غير صالحة.' };
  await secretSet(c, 'WA_PID', pid); await secretSet(c, 'WA_TOK', tk);
  return { ok: true };
}
async function waPost(pid: string, tk: string, payload: any) {
  try {
    const res = await fetch('https://graph.facebook.com/v21.0/' + pid + '/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(payload) });
    if (res.status >= 200 && res.status < 300) return { ok: true };
    let m = ''; try { m = (await res.json()).error.message; } catch (_e) { /* */ }
    return { ok: false, err: (m || ('HTTP ' + res.status)).slice(0, 160) };
  } catch (e: any) { return { ok: false, err: String(e.message || e).slice(0, 160) }; }
}
async function waSend(c: Ctx, token: any, items: any) {
  const a = await auth(c, token); if (!a || !a.flag('wa')) return { ok: false, msg: 'لا تملك صلاحية الإرسال عبر واتساب.' };
  const pid = await secretGet(c, 'WA_PID'), tk = await secretGet(c, 'WA_TOK');
  if (!pid || !tk) return { ok: false, msg: 'الإرسال المباشر غير مُعدّ.' };
  if (!items || !items.length || items.length > 40) return { ok: false, msg: 'عدد الرسائل غير صالح.' };
  const results: any[] = [];
  for (let i = 0; i < items.length; i++) {
    const to = String(items[i].to || '').replace(/\D/g, ''), text = String(items[i].text || '');
    if (to.length < 9 || to.length > 15 || !text || text.length > 4000) { results.push({ ok: false, err: 'رقم أو نص غير صالح' }); continue; }
    results.push(await waPost(pid, tk, { messaging_product: 'whatsapp', recipient_type: 'individual', to, type: 'text', text: { preview_url: false, body: text } }));
    await sleep(120);
  }
  return { ok: true, results };
}

/* ---------- التذكير التلقائي (يُستدعى كل ساعة من pg_cron) ---------- */
function waNum(p: any, cc: string) {
  let d = String(p || '').replace(/[^\d+]/g, ''); if (!d) return '';
  const plus = d.charAt(0) === '+'; d = d.replace(/\D/g, '');
  if (d.indexOf('00') === 0) d = d.slice(2);
  else if (!plus) { if (d.charAt(0) === '0') d = cc + d.slice(1); else if (d.length <= 9) d = cc + d; }
  return d.length >= 9 && d.length <= 15 ? d : '';
}
const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function remText(tpl: string, org: string, name: string, e: any) {
  const dp = String(e.date).split('-'), wd = AR_DAYS[new Date(Date.UTC(+dp[0], +dp[1] - 1, +dp[2], 12)).getUTCDay()];
  const vals: any = { 'الاسم': name, 'الفرقة': org, 'العنوان': e.title || 'حصة', 'التاريخ': wd + ' ' + dp[2] + '/' + dp[1] + '/' + dp[0], 'الساعة': e.time || 'يُحدَّد لاحقًا', 'المكان': e.place || 'المقر المعتاد' };
  return String(tpl).replace(/\{([^}]+)\}/g, (m, k) => Object.prototype.hasOwnProperty.call(vals, k) ? vals[k] : m);
}
const DEF_REM = 'السلام عليكم ورحمة الله {الاسم} \u{1F319}\n\n\u{1F399}\u{FE0F} تذكير من {الفرقة}\n\u{1F4CC} {العنوان}\n\u{1F4C5} {التاريخ}\n\u{23F0} الساعة: {الساعة}\n\u{1F4CD} المكان: {المكان}\n\n\u{2705} نرجو الحضور في الموعد.\nجزاكم الله خيرًا \u{1F932}';
async function remInstall(c: Ctx, token: any, cfg: any) {
  const a = await auth(c, token); if (!a || !a.admin) return { ok: false, msg: 'للمدير فقط.' };
  cfg = cfg || {};
  if (cfg.off) { await setMeta(c, 'REM_ON', '0'); return { ok: true }; }
  if (!(await secretGet(c, 'WA_PID')) || !(await secretGet(c, 'WA_TOK'))) return { ok: false, msg: 'اربط واتساب للأعمال أولًا (تبويب الواتساب ← الإرسال المباشر).' };
  const h = Math.max(0, Math.min(23, Math.round(Number(cfg.hour == null ? 17 : cfg.hour))));
  await setMeta(c, 'REM_HOUR', String(h)); await setMeta(c, 'REM_ON', '1'); await setMeta(c, 'REM_LAST', '');
  return { ok: true };
}
async function cronRemind(c: Ctx, key: any) {
  if (!key || key !== await secretGet(c, 'CRON_KEY')) return { ok: false, msg: 'غير مصرّح.' };
  const m = await loadMeta(c), now = algParts(new Date());
  if (m.REM_ON !== '1' || Number(m.REM_HOUR) !== now.H || m.REM_LAST === now.date) return { ok: true, skip: true };
  await setMeta(c, 'REM_LAST', now.date);
  const pid = await secretGet(c, 'WA_PID'), tk = await secretGet(c, 'WA_TOK');
  if (!pid || !tk) return { ok: true, msg: 'غير مُعدّ' };
  const st = await getSettings(c);
  const days = Math.max(0, Math.min(14, Math.round(Number(st.remDays == null || st.remDays === '' ? 2 : st.remDays))));
  const today = now.date, end = algParts(new Date(Date.now() + days * 86400000)).date;
  const cc = String(st.cc || '213').replace(/\D/g, '') || '213', org = st.name || 'الفرقة', tpl = st.remTpl || DEF_REM;
  const evs = await readCol(c, 'events'), due = evs.filter((e) => e.remind === true && !e.remSent && e.date >= today && e.date <= end);
  if (!due.length) return { ok: true, msg: 'لا حصص' };
  const mem = (await readCol(c, 'members')).filter((x) => x.active !== false && x.cat !== 'external');
  const seen: any = {}, rec: any[] = [];
  mem.forEach((x) => { const n = waNum(x.phone, cc); if (n && !seen[n]) { seen[n] = 1; rec.push({ n, name: x.fn || x.name || '' }); } });
  const res: any = {};
  for (const e of due) {
    let ok = 0, fail = 0, err = '';
    for (const r of rec) {
      let payload: any;
      if (st.remTplName) {
        const dp = String(e.date).split('-'), vals = [r.name, e.title || 'حصة', dp[2] + '/' + dp[1] + '/' + dp[0], e.time || '-', e.place || '-'].slice(0, Math.max(0, Math.min(5, Number(st.remParams == null ? 5 : st.remParams))));
        payload = { messaging_product: 'whatsapp', to: r.n, type: 'template', template: { name: st.remTplName, language: { code: st.remLang || 'ar' } } };
        if (vals.length) payload.template.components = [{ type: 'body', parameters: vals.map((t: any) => ({ type: 'text', text: String(t) })) }];
      } else payload = { messaging_product: 'whatsapp', recipient_type: 'individual', to: r.n, type: 'text', text: { preview_url: false, body: remText(tpl, org, r.name, e) } };
      const rr = await waPost(pid, tk, payload);
      if (rr.ok) ok++; else { fail++; err = (rr as any).err; }
      await sleep(150);
    }
    res[e.id] = { ok, fail, err };
  }
  await withLock(async (lc) => {
    const evs2 = await readCol(lc, 'events'); const p = algParts(new Date());
    evs2.forEach((e) => { const r = res[e.id]; if (!r) return; e.remAt = `${p.date}T${String(p.H).padStart(2, '0')}:${p.M}`; e.remOk = r.ok; e.remFail = r.fail; e.remErr = r.fail ? r.err : ''; if (r.ok > 0) e.remSent = true; });
    await saveCol(lc, 'events', evs2); await bump(lc);
  });
  return { ok: true, msg: 'تم' };
}

/* ---------- فضاء العضو ---------- */
async function campSpace(c: Ctx, mid: string, td: string) {
  const tk: any[] = [], ev: any[] = [];
  (await readCol(c, 'camps')).forEach((cp) => {
    const end = cp.end || cp.start || '';
    if (end >= td && cp.ppl && cp.ppl[mid]) ev.push({ title: 'تربص: ' + (cp.title || ''), date: (cp.start > td ? cp.start : td), time: '', place: cp.place || '', kind: 'camp' });
    if (end >= isoAdd(td, -14)) (cp.tasks || []).forEach((k: any) => {
      if (k.mid === mid && !k.done) tk.push({ title: (cp.title || 'تربص') + ' — ' + (k.title || ''), due: (k.d === '' || k.d == null || !cp.start) ? '' : isoAdd(cp.start, Number(k.d)), note: k.note || '' });
    });
  });
  (await readCol(c, 'trips')).forEach((t) => {
    const end = t.end || t.start || '';
    if (end >= td && t.st !== 'cancel' && t.ppl && t.ppl[mid] && t.ppl[mid].go) ev.push({ title: 'خرجة: ' + (t.title || ''), date: (t.start > td ? t.start : td), time: t.depTime || '', place: t.meetPlace || t.dest || '', kind: 'trip' });
  });
  return { tk, ev };
}
const cmpDue = (a: any, b: any) => String(a.due || '9').localeCompare(String(b.due || '9'));
const cmpDate = (a: any, b: any) => String(a.date).localeCompare(String(b.date)) || String(a.time || '').localeCompare(String(b.time || ''));
async function memBoot(c: Ctx, t: any) {
  const m = await findByTok(c, 'members', t);
  if (!m) return { ok: false, msg: 'الرابط غير صالح أو موقوف. اطلب رابطًا جديدًا من الإدارة.' };
  const st = await getSettings(c), td = todayAlg();
  let tasks = (await readCol(c, 'tasks')).filter((k) => k.owner === m.id && !k.done).sort(cmpDue).map((k) => ({ title: k.title || '', due: k.due || '', note: k.note || '' }));
  const so = (await readCol(c, 'soirees')).filter((x) => (x.st || 'done') === 'accepted' && x.planned && x.date >= td && x.plan && x.plan[m.id]).sort((a, b) => String(a.date).localeCompare(String(b.date))).map((x) => ({ title: x.title || 'سهرة', date: x.date, time: x.time || '', venue: x.venue || '' }));
  let evs = (await readCol(c, 'events')).filter((e) => e.date >= td).sort(cmpDate).slice(0, 10).map((e) => ({ title: e.title || '', date: e.date, time: e.time || '', place: e.place || '', kind: e.kind || '' }));
  const msgs = (await readCol(c, 'mmsg')).filter((x) => x.mid === m.id).sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)).slice(0, 20).map((x) => ({ text: x.text || '', at: x.createdAt || 0, reply: x.reply || '', repAt: x.repAt || 0 }));
  const cp = await campSpace(c, m.id, td);
  tasks = tasks.concat(cp.tk).sort(cmpDue);
  evs = evs.concat(cp.ev).sort(cmpDate).slice(0, 10);
  return { ok: true, org: { name: st.name || '', logo: st.logo || '' }, me: { name: m.name || '' }, today: td, tasks, soirees: so, events: evs, msgs };
}
async function memSend(c0: Ctx, t: any, text: any) {
  const m = await findByTok(c0, 'members', t);
  if (!m) return { ok: false, msg: 'الرابط غير صالح أو موقوف.' };
  const tx = String(text == null ? '' : text).replace(CTRL, '').trim().slice(0, 1200);
  if (!tx) return { ok: false, msg: 'اكتب رسالتك أولًا.' };
  const k = 'ms_' + m.id, n = await rlHit(c0, k, 3600);
  if (n > 8) return { ok: false, msg: 'أرسلت رسائل كثيرة خلال وقت قصير. حاول لاحقًا.' };
  await withLock(async (c) => {
    const list = await readCol(c, 'mmsg');
    list.push({ id: uid20(), mid: m.id, name: m.name || '', text: tx, createdAt: Date.now(), st: 'new' });
    await saveCol(c, 'mmsg', list); await bump(c);
  });
  return { ok: true };
}
async function mySpace(c: Ctx, token: any) {
  const a = await auth(c, token); if (!a || !a.user) return { ok: false };
  const mid = a.user.mid; if (!mid) return { ok: true, linked: false };
  const td = todayAlg();
  const mems = await readCol(c, 'members'), mname = (id: any) => { const m = mems.find((x) => x.id === id); return m ? String(m.name || '') : ''; };
  let tasks = (await readCol(c, 'tasks')).filter((k) => k.owner === mid && !k.done).sort(cmpDue).map((k) => ({ title: k.title || '', due: k.due || '', note: k.note || '' }));
  const so = (await readCol(c, 'soirees')).filter((x) => (x.st || 'done') === 'accepted' && x.planned && x.date >= td && x.plan && x.plan[mid]).sort((a, b) => String(a.date).localeCompare(String(b.date))).map((x) => ({ title: x.title || 'سهرة', date: x.date, time: x.time || '', venue: x.venue || '', id: x.id, rsvp: (x.rsvp && x.rsvp[mid]) || '',
    host: x.hn || '', snd: x.snd || '', eng: x.engM ? mname(x.engM) : String(x.engName || ''),
    team: Object.keys(x.plan || {}).filter((k) => x.plan[k]).map((k) => { const m = mems.find((y) => y.id === k); return m ? { name: String(m.name || ''), role: String(m.role || ''), me: k === mid } : null; }).filter(Boolean) }));
  let evs = (await readCol(c, 'events')).filter((e) => e.date >= td).sort(cmpDate).slice(0, 10).map((e) => ({ title: e.title || '', date: e.date, time: e.time || '', place: e.place || '' }));
  const cp = await campSpace(c, mid, td);
  tasks = tasks.concat(cp.tk).sort(cmpDue); evs = evs.concat(cp.ev).sort(cmpDate).slice(0, 10);
  return { ok: true, linked: true, today: td, tasks, soirees: so, events: evs };
}


/* ---------- ملف العضو (يعدّله صاحبه فقط) ---------- */
async function myProfile(c: Ctx, token: any) {
  const a = await auth(c, token); if (!a || !a.user) return { ok: false };
  const mid = a.user.mid; if (!mid) return { ok: true, linked: false };
  const m = (await readCol(c, 'members')).find((x) => x.id === mid); if (!m) return { ok: true, linked: false };
  const p: any = { done: !!m.pdone, role: m.role || '', name: m.name || '' };
  ['ln', 'fn', 'fa', 'gf', 'sx', 'phone', 'birth', 'addr', 'mnote', 'photo'].forEach((k) => { p[k] = m[k] || ''; });
  return { ok: true, linked: true, p };
}
async function mySave(c0: Ctx, token: any, f: any) {
  const a = await auth(c0, token); if (!a || !a.user || !a.user.mid) return { ok: false, msg: 'انتهت الجلسة.' };
  f = f || {}; const me = a.user.id, mid = a.user.mid;
  if ((await rlHit(c0, 'mp_' + me, 60)) > 12) return { ok: false, msg: 'محاولات كثيرة. تمهّل قليلًا.' };
  const t = (x: any, n: number) => String(x == null ? '' : x).replace(CTRL, '').trim().slice(0, n);
  const o: any = { ln: t(f.ln, 40), fn: t(f.fn, 40), fa: t(f.fa, 40), gf: t(f.gf, 40), sx: f.sx === 'f' ? 'f' : 'm', phone: t(f.phone, 24), birth: t(f.birth, 10), addr: t(f.addr, 160), mnote: t(f.mnote, 300) };
  if (o.phone && !/^[0-9+\s().-]+$/.test(o.phone)) return { ok: false, msg: 'رقم الهاتف غير صالح.' };
  if (o.birth && !/^\d{4}-\d{2}-\d{2}$/.test(o.birth)) return { ok: false, msg: 'تاريخ الميلاد غير صالح.' };
  let ph: any; if (f.photo !== undefined) { ph = String(f.photo || ''); if (ph && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(ph) || ph.length > 60000)) return { ok: false, msg: 'الصورة غير صالحة أو كبيرة جدًا.' }; }
  return await withLock(async (c) => {
    const list = await readCol(c, 'members'), i = list.findIndex((x) => x.id === mid);
    if (i < 0) return { ok: false, msg: 'العضو غير موجود.' };
    const m = list[i]; Object.assign(m, o); m.pdone = true;
    if (o.fn || o.ln) { const lk = o.sx === 'f' ? 'بنت' : 'بن'; let r = [o.ln, o.fn].filter(Boolean).join(' '); if (o.fa) r += (r ? ' ' + lk + ' ' : '') + o.fa; if (o.gf) r += (r ? ' بن ' : '') + o.gf; m.name = r.slice(0, 80); }
    if (ph !== undefined) { if (ph) m.photo = ph; else delete m.photo; }
    await saveCol(c, 'members', list);
    const users = await readCol(c, 'users'), u = users.find((x) => x.id === me); if (u && m.name) { u.name = m.name; await saveCol(c, 'users', users); }
    await bump(c); await chatBump(c);
    return { ok: true, name: m.name || '' };
  });
}

/* ---------- حسابات الأعضاء ---------- */
async function register(c0: Ctx, mid: any) {
  mid = String(mid || '');
  const n = await rlHit(c0, 'rg', 600);
  if (n > 10) return { ok: false, msg: 'طلبات كثيرة خلال وقت قصير. حاول لاحقًا.' };
  const res = await withLock(async (c) => {
    const users = await readCol(c, 'users');
    if (!users.length) return { ok: false, msg: 'أنشئ حساب المدير أولًا.' };
    const m = (await readCol(c, 'members')).find((x) => x.id === mid && x.active !== false);
    if (!m) return { ok: false, msg: 'اختر اسمك من القائمة.' };
    if (users.some((x) => x.mid === mid)) return { ok: false, msg: 'لهذا العضو حساب أو طلب سابق. تواصل مع الإدارة.' };
    let id: string; do { id = 'm' + crypto.randomUUID().replace(/-/g, '').slice(0, 7).toLowerCase(); } while (users.some((x) => x.id === id));
    users.push({ id, name: String(m.name || '').slice(0, 80), role: 'member', sp: true, un: id, mid, perms: {}, flags: {}, active: false, pending: true, createdAt: Date.now() });
    await saveCol(c, 'users', users); await bump(c);
    return { ok: true };
  });
  if (!res.ok) return res;
  return { ok: true, msg: 'وصل طلبك. سيراجعه المدير ويعطيك رمز الدخول، ثم تدخل باختيار اسمك.' };
}
async function spCode(c0: Ctx, token: any, uid: any) {
  const a = await auth(c0, token); if (!a || !(a.admin || a.flag('codes'))) return { ok: false, msg: 'لا تملك صلاحية توليد الرموز.' };
  return await withLock(async (c) => {
    const users = await readCol(c, 'users'), u = users.find((x) => x.id === String(uid || ''));
    if (!u || u.sp !== true) return { ok: false, msg: 'الحساب غير موجود.' };
    const b = new Uint32Array(1); crypto.getRandomValues(b);
    const code = String(100000 + (b[0] % 900000)), h = await mkCode(code);
    Object.assign(u, h); delete u.plain; u.active = true; u.pending = false; await codeKeep(c, u.id, code);
    await saveCol(c, 'users', users); await bump(c);
    await auditAdd(c, a, [{ act: 'code-new', col: 'users', id: u.id, label: String(u.name || '') }]);
    return { ok: true, code, name: u.name };
  });
}
async function spEdit(c0: Ctx, token: any, uid: any, un: any, code: any) {
  const a = await auth(c0, token); if (!a || !(a.admin || a.flag('codes'))) return { ok: false, msg: 'لا تملك صلاحية توليد الرموز.' };
  un = String(un || '').trim().toLowerCase(); code = String(code || '');
  if (un && !validUser(un)) return { ok: false, msg: 'اسم المستخدم من ٣ إلى ٣٠ حرفًا إنجليزيًا صغيرًا أو أرقامًا.' };
  if (!validCode(code)) return { ok: false, msg: 'الرمز من ٦ إلى ١٢ خانة.' };
  return await withLock(async (c) => {
    const users = await readCol(c, 'users'), u = users.find((x) => x.id === String(uid || ''));
    if (!u || u.sp !== true) return { ok: false, msg: 'الحساب غير موجود.' };
    if (un && users.some((x) => x.id !== u.id && (x.id === un || x.un === un))) return { ok: false, msg: 'اسم المستخدم مستعمل.' };
    Object.assign(u, await mkCode(code)); delete u.plain; u.active = true; u.pending = false; if (un) u.un = un; await codeKeep(c, u.id, code);
    await saveCol(c, 'users', users); await bump(c);
    await auditAdd(c, a, [{ act: 'code-set', col: 'users', id: u.id, label: String(u.name || '') }]);
    return { ok: true, code, un: u.un || u.id, name: u.name };
  });
}
async function spReject(c0: Ctx, token: any, uid: any) {
  const a = await auth(c0, token); if (!a || !(a.admin || a.flag('codes'))) return { ok: false, msg: 'لا تملك الصلاحية.' };
  return await withLock(async (c) => {
    const users = await readCol(c, 'users'), i = users.findIndex((x) => x.id === String(uid || '') && x.sp === true && x.pending === true);
    if (i < 0) return { ok: false, msg: 'الطلب غير موجود.' };
    await auditAdd(c, a, [{ act: 'reject', col: 'users', id: users[i].id, label: String(users[i].name || '') }]);
    users.splice(i, 1); await saveCol(c, 'users', users); await bump(c); return { ok: true };
  });
}

/* ---------- المحادثات ---------- */
function chatSees(a: any, ch: string, grps: any[]) {
  if (a.admin) return true;
  const me = a.user && a.user.id; if (!me) return false;
  if (ch === 'g') return true;
  if (ch === 'a:' + me) return true;
  if (ch.indexOf('d:') === 0) return ch.slice(2).split('|').indexOf(me) >= 0;
  if (ch.indexOf('c:') === 0) { const id = ch.slice(2); return grps.some((g) => g.id === id && (g.members || []).indexOf(me) >= 0); }
  return false;
}
async function chatPull(c: Ctx, token: any, v0: any) {
  const a = await auth(c, token); if (!a) return { auth: false };
  await loadMeta(c);
  const v = await chatVer(c); if (v0 && Number(v0) === v) return { same: true };
  const mems = await readCol(c, 'members'), photo: any = {}; mems.forEach((m) => { if (m.photo) photo[m.id] = String(m.photo).length; });
  const users = (await readCol(c, 'users')).filter((u) => u.active !== false).map((u) => ({ id: u.id, name: u.name, admin: u.role === 'admin', lk: u.mid ? 1 : 0, pv: (u.mid && photo[u.mid]) || 0 }));
  const me = a.user ? a.user.id : 'owner', grps = await readCol(c, 'cgrp');
  const vis = grps.filter((g) => a.admin || (g.members || []).indexOf(me) >= 0).map((g) => ({ id: g.id, name: g.name, members: g.members || [], by: g.by || '', pv: g.photo ? String(g.photo).length : 0 }));
  const msgs = (await readCol(c, 'chat')).filter((m) => chatSees(a, m.ch, grps)).sort((x, y) => Number(x.at) - Number(y.at)).slice(-600).map((m) => {
    const o: any = { id: m.id, ch: m.ch, from: m.from, fn: m.fn || '', adm: m.adm === true, text: m.text || '', at: m.at };
    if (m.ed) o.ed = 1;
    if (m.img) o.img = m.img;
    if (m.poll) { o.poll = m.poll; o.votes = {}; for (const k in (m.votes || {})) { const vt = m.votes[k]; o.votes[k] = (a.admin || k === me) ? { v: vt.v, why: vt.why || '' } : { v: vt.v }; } }
    return o;
  });
  return { ok: true, ver: v, me, admin: a.admin, canGroup: !!(a.admin || a.flag('groups')), users, groups: vis, msgs };
}
async function chatAvs(c: Ctx, token: any) {
  const a = await auth(c, token); if (!a) return { ok: false };
  const ph: any = {}; (await readCol(c, 'members')).forEach((m) => { if (m.photo) ph[m.id] = m.photo; });
  const out: any = {}; (await readCol(c, 'users')).forEach((u) => { if (u.active !== false && u.mid && ph[u.mid]) out[u.id] = ph[u.mid]; });
  const gav: any = {}; (await readCol(c, 'cgrp')).forEach((g) => { if (g.photo) gav['c:' + g.id] = g.photo; });
  return { ok: true, av: out, gav };
}
async function chatSend(c0: Ctx, token: any, ch: any, text: any, img: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  ch = String(ch || ''); const t = String(text == null ? '' : text).replace(CTRL, '').trim().slice(0, 1500);
  img = img ? String(img) : '';
  if (img && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(img) || img.length > 160000)) return { ok: false, msg: 'الصورة غير صالحة أو كبيرة جدًا.' };
  if (!t && !img) return { ok: false, msg: 'اكتب رسالة.' };
  const me = a.user ? a.user.id : 'owner', name = a.user ? a.user.name : 'المدير';
  const k = 'cs_' + me, n = await rlHit(c0, k, 60);
  if (n > 40) return { ok: false, msg: 'رسائل كثيرة خلال دقيقة. تمهّل قليلًا.' };
  const users = await readCol(c0, 'users'), act = (id: string) => users.some((u) => u.id === id && u.active !== false);
  if (ch === 'g') { /* للجميع */ }
  else if (ch.indexOf('a:') === 0) { const ou = ch.slice(2); if (!act(ou)) return { ok: false, msg: 'قناة غير صالحة.' }; if (!a.admin && ou !== me) return { ok: false, msg: 'غير مسموح.' }; }
  else if (ch.indexOf('d:') === 0) { const pr = ch.slice(2).split('|'); if (pr.length !== 2 || pr[0] >= pr[1] || !act(pr[0]) || !act(pr[1])) return { ok: false, msg: 'قناة غير صالحة.' }; if (pr.indexOf(me) < 0) return { ok: false, msg: 'هذه محادثة خاصة بين عضوين؛ للمدير الاطلاع فقط.' }; }
  else if (ch.indexOf('c:') === 0) { const gl = await readCol(c0, 'cgrp'); if (!gl.some((x) => x.id === ch.slice(2))) return { ok: false, msg: 'المجموعة غير موجودة.' }; if (!chatSees(a, ch, gl)) return { ok: false, msg: 'لست عضوًا في هذه المجموعة.' }; }
  else return { ok: false, msg: 'قناة غير صالحة.' };
  await withLock(async (c) => {
    const list = await readCol(c, 'chat'), id = uid20();
    const msg: any = { id, ch, from: me, fn: name, adm: a.admin, text: t, at: Date.now() };
    if (img) { msg.img = id; let il = await readCol(c, 'cimg'); il.push({ id, data: img }); if (il.length > 250) il = il.slice(-250); await saveCol(c, 'cimg', il); }
    list.push(msg);
    await saveCol(c, 'chat', list.length > 3000 ? list.slice(-3000) : list); await chatBump(c);
  });
  await withTimeout(pushMsg(c0, ch, me, name, t, !!img), 3000);
  return { ok: true };
}
async function chatImg(c: Ctx, token: any, id: any) {
  const a = await auth(c, token); if (!a) return { ok: false };
  id = String(id || ''); const m = (await readCol(c, 'chat')).find((x) => x.id === id);
  if (!m || !m.img || !chatSees(a, m.ch, await readCol(c, 'cgrp'))) return { ok: false };
  const r = await c.q`select data from docs where collection='cimg' and id=${id}`;
  return r.length ? { ok: true, data: r[0].data.data } : { ok: false };
}
async function chatEdit(c0: Ctx, token: any, id: any, text: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  const me = a.user ? a.user.id : 'owner', tx = String(text == null ? '' : text).replace(CTRL, '').trim().slice(0, 1500);
  return await withLock(async (c) => {
    const list = await readCol(c, 'chat'), m = list.find((x) => x.id === String(id || ''));
    if (!m || m.poll || m.from !== me) return { ok: false, msg: 'يمكنك تعديل رسائلك فقط.' };
    if (!tx && !m.img) return { ok: false, msg: 'اكتب نصًا.' };
    m.text = tx; m.ed = true; await saveCol(c, 'chat', list); await chatBump(c); return { ok: true };
  });
}
async function chatDel(c0: Ctx, token: any, id: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  const me = a.user ? a.user.id : 'owner';
  return await withLock(async (c) => {
    const all = await readCol(c, 'chat'), m = all.find((x) => x.id === String(id));
    if (!m) return { ok: true };
    if (!a.admin && m.from !== me) return { ok: false, msg: 'يمكنك حذف رسائلك فقط.' };
    await saveCol(c, 'chat', all.filter((x) => x.id !== String(id)));
    const il = await readCol(c, 'cimg'), il2 = il.filter((x) => x.id !== String(id)); if (il2.length !== il.length) await saveCol(c, 'cimg', il2);
    await chatBump(c); return { ok: true };
  });
}
async function grpSave(c0: Ctx, token: any, g: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  if (!(a.admin || a.flag('groups'))) return { ok: false, msg: 'لا تملك صلاحية إدارة المجموعات.' };
  g = g || {}; const name = String(g.name || '').replace(/[\u0000-\u001F]/g, '').trim().slice(0, 60);
  if (!name) return { ok: false, msg: 'اكتب عنوان المجموعة.' };
  let gp: any; if (g.photo !== undefined) { gp = String(g.photo || ''); if (gp && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(gp) || gp.length > 60000)) return { ok: false, msg: 'صورة المجموعة غير صالحة أو كبيرة جدًا.' }; }
  const me = a.user ? a.user.id : 'owner', users = await readCol(c0, 'users');
  const act = (id: string) => users.some((u) => u.id === id && u.active !== false);
  const mem = (Array.isArray(g.members) ? g.members : []).map(String).filter((id: string, i: number, arr: string[]) => arr.indexOf(id) === i && act(id)).slice(0, 300);
  if (a.user && mem.indexOf(me) < 0) mem.push(me);
  return await withLock(async (c) => {
    const list = await readCol(c, 'cgrp'); let id = String(g.id || '');
    if (id) {
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) return { ok: false, msg: 'المجموعة غير موجودة.' };
      if (!a.admin && list[i].by !== me) return { ok: false, msg: 'يمكنك تعديل المجموعات التي أنشأتها فقط.' };
      list[i].name = name; list[i].members = mem;
      if (gp !== undefined) { if (gp) list[i].photo = gp; else delete list[i].photo; }
    } else {
      if (list.length >= 200) return { ok: false, msg: 'بلغت الحد الأقصى للمجموعات.' };
      id = 'g' + crypto.randomUUID().replace(/-/g, '').slice(0, 10); list.push({ id, name, members: mem, by: me, at: Date.now(), ...(gp ? { photo: gp } : {}) });
    }
    await saveCol(c, 'cgrp', list); await chatBump(c);
    return { ok: true, id };
  });
}
async function grpDel(c0: Ctx, token: any, id: any) {
  const a = await auth(c0, token); if (!a || !(a.admin || a.flag('groups'))) return { ok: false, msg: 'لا تملك الصلاحية.' };
  id = String(id || ''); const me = a.user ? a.user.id : 'owner';
  return await withLock(async (c) => {
    const list = await readCol(c, 'cgrp'), g = list.find((x) => x.id === id);
    if (!g) return { ok: false, msg: 'المجموعة غير موجودة.' };
    if (!a.admin && g.by !== me) return { ok: false, msg: 'يمكنك حذف المجموعات التي أنشأتها فقط.' };
    await saveCol(c, 'cgrp', list.filter((x) => x.id !== id));
    const ch = 'c:' + id, msgs = await readCol(c, 'chat'), gone: any = {}; msgs.forEach((m) => { if (m.ch === ch) gone[m.id] = 1; });
    await saveCol(c, 'chat', msgs.filter((m) => m.ch !== ch));
    const il = await readCol(c, 'cimg'); await saveCol(c, 'cimg', il.filter((x) => !gone[x.id]));
    await chatBump(c); return { ok: true };
  });
}
async function pollPost(c0: Ctx, token: any, kind: any, ref: any) {
  const a = await auth(c0, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  kind = kind === 'soiree' ? 'soiree' : 'event'; ref = String(ref || '');
  if (a.lvl(kind === 'soiree' ? 'soirees' : 'attendance') < 2) return { ok: false, msg: 'لا تملك صلاحية النشر.' };
  const doc = (await readCol(c0, kind === 'soiree' ? 'soirees' : 'events')).find((x) => x.id === ref);
  if (!doc) return { ok: false, msg: 'العنصر غير موجود.' };
  const me = a.user ? a.user.id : 'owner', name = a.user ? a.user.name : 'المدير';
  return await withLock(async (c) => {
    const list = await readCol(c, 'chat');
    if (list.some((m) => m.poll && m.poll.kind === kind && m.poll.ref === ref)) return { ok: true, dup: true };
    const poll = { kind, ref, title: doc.title || (kind === 'soiree' ? 'سهرة' : 'حصة'), date: doc.date || '', time: doc.time || '', place: doc.place || doc.venue || '', tr: kind === 'event' && TRAIN_KINDS.indexOf(doc.kind) >= 0 };
    list.push({ id: uid20(), ch: 'g', from: me, fn: name, adm: true, text: '', at: Date.now(), poll, votes: {} });
    await saveCol(c, 'chat', list); await chatBump(c); return { ok: true };
  });
}
async function pollVote(c0: Ctx, token: any, msgId: any, v: any, why: any) {
  const a = await auth(c0, token); if (!a || !a.user) return { ok: false, msg: 'انتهت الجلسة.' };
  const mid = a.user.mid; if (!mid) return { ok: false, msg: 'حسابك غير مرتبط بعضو. تواصل مع الإدارة.' };
  v = v === 'yes' ? 'yes' : v === 'no' ? 'no' : ''; if (!v) return { ok: false, msg: 'خيار غير صالح.' };
  why = String(why || '').replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, 200);
  return await withLock(async (c) => {
    const list = await readCol(c, 'chat'), m = list.find((x) => x.id === String(msgId || ''));
    if (!m || !m.poll) return { ok: false, msg: 'الاستطلاع غير موجود.' };
    const p = m.poll, td = todayAlg();
    if (p.date && p.date < td) return { ok: false, msg: 'انتهى موعد هذا الاستطلاع.' };
    if (p.tr && v === 'no' && why.length < 2) return { ok: false, msg: 'اكتب سبب الغياب.' };
    m.votes = m.votes || {}; m.votes[a.user.id] = { v, why: v === 'no' ? why : '', at: Date.now(), mid };
    if (p.kind === 'soiree') {
      const sl = await readCol(c, 'soirees'), s = sl.find((x) => x.id === p.ref);
      if (s) { s.plan = s.plan || {}; s.plan[mid] = (v === 'yes'); s.planAt = s.planAt || {}; if (v === 'yes') s.planAt[mid] = Date.now(); else delete s.planAt[mid]; await saveCol(c, 'soirees', sl); }
    } else {
      const el = await readCol(c, 'events'), e = el.find((x) => x.id === p.ref);
      if (e) {
        e.rsvp = e.rsvp || {}; e.rsvp[mid] = v; await saveCol(c, 'events', el);
        if (p.tr) {
          const al = await readCol(c, 'att'), aid = p.ref + '_' + mid, ix = al.findIndex((x) => x.id === aid);
          if (v === 'no') { if (ix < 0 || al[ix].src === 'poll') { const rec = { id: aid, eventId: p.ref, memberId: mid, status: 'absent', reason: why, src: 'poll' }; if (ix < 0) al.push(rec); else al[ix] = rec; } }
          else if (ix >= 0 && al[ix].src === 'poll') al.splice(ix, 1);
          await saveCol(c, 'att', al);
        }
      }
    }
    await saveCol(c, 'chat', list); await bump(c); await chatBump(c);
    return { ok: true };
  });
}

/* ---------- أدوات المالك: استيراد وتصدير ونسخ احتياطي ---------- */
async function ownerOnly(c: Ctx, key: any) {
  const n = await rlHit(c, 'ow_' + c.ip, 60);
  if (n > 5) throw new Error('محاولات كثيرة.');
  const real = await secretGet(c, 'OWNER_KEY');
  if (!real || !safeEq(String(key || ''), real)) throw new Error('مفتاح المالك غير صحيح.');
  await rlDel(c, 'ow_' + c.ip); // نجاح: تصفير العدّاد كي لا تُحجب دفعات الاستيراد المتتالية
}
async function importAll(c0: Ctx, key: any, col: any, docs: any, replace: any) {
  await ownerOnly(c0, key);
  return await importCore(c0, col, docs, replace);
}
async function restoreDocs(c0: Ctx, token: any, col: any, docs: any, replace: any) {
  const a = await auth(c0, token);
  if (!a || !(a.kind === 'owner' || (a.user && a.user.role === 'admin'))) return { ok: false, msg: 'للمدير فقط.' };
  col = String(col || ''); if (!DATA_COLS.includes(col) || col === 'users') return { ok: false, msg: 'قسم غير مسموح.' };
  if (!Array.isArray(docs) || docs.length > 400) return { ok: false, msg: 'دفعة غير صالحة.' };
  const rr = await importCore(c0, col, docs, replace === true);
  if (rr && rr.ok) await auditAdd(c0, a, [{ act: 'restore', col, id: '', label: docs.length + ' عنصر' + (replace === true ? ' (استبدال)' : '') }]);
  return rr;
}
async function importCore(c0: Ctx, col: any, docs: any, replace: any) {
  col = String(col || ''); if (!/^[a-z]{2,20}$/.test(col) || !Array.isArray(docs)) return { ok: false, msg: 'بيانات الاستيراد غير صالحة.' };
  return await withLock(async (c) => {
    if (replace === true) await c.q`delete from docs where collection = ${col}`;
    const rows: any[] = [];
    for (const d of docs) {
      if (!d || !d.id) continue; const { id, ...rest } = d;
      if (col === 'users') delete rest.plain;
      rows.push({ id: String(id), data: rest });
    }
    for (let i = 0; i < rows.length; i += 200) {
      const part = rows.slice(i, i + 200);
      await c.q`insert into docs(collection,id,data) select ${col}::text, x.id, x.data from jsonb_to_recordset(${JB(part)}::text::jsonb) as x(id text, data jsonb) on conflict (collection,id) do update set data = excluded.data, updated_at = now()`;
    }
    await setMeta(c, 'W_' + col, String(Date.now()) + Math.floor(Math.random() * 1e4));
    await bump(c); await chatBump(c);
    const cnt = await c.q`select count(*)::int as n from docs where collection = ${col}`;
    return { ok: true, imported: rows.length, total: cnt[0].n };
  });
}
async function exportAll(c: Ctx, key: any) {
  await ownerOnly(c, key);
  const rows = await c.q`select collection, id, data from docs order by collection, seq`; const out: any = {};
  rows.forEach((r: any) => { (out[r.collection] = out[r.collection] || []).push({ ...r.data, id: r.id }); });
  return { ok: true, data: out };
}
/* نسخة احتياطية يومية إلى مستودع GitHub خاص (خارج Supabase). تحتاج سرّ BACKUP_GH_TOKEN في أسرار الدالة. */
async function cronOffsite(c: Ctx, key: any) {
  if (!key || key !== await secretGet(c, 'CRON_KEY')) return { ok: false, msg: 'غير مصرّح.' };
  const tk = (Deno.env.get('BACKUP_GH_TOKEN') || '').trim(); if (!tk) return { ok: false, msg: 'BACKUP_GH_TOKEN غير مضبوط.' };
  const repo = (Deno.env.get('BACKUP_GH_REPO') || 'slimaneadd47-lgtm/troupe-backups').trim();
  const rows = await c.q`select collection, id, data from docs order by collection, seq`; const out: any = {};
  rows.forEach((r: any) => { (out[r.collection] = out[r.collection] || []).push({ ...r.data, id: r.id }); });
  const body = JSON.stringify({ at: new Date().toISOString(), data: out });
  const day = new Date().toISOString().slice(0, 10), url = `https://api.github.com/repos/${repo}/contents/backup-${day}.json`;
  const h = { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json', 'User-Agent': 'troupe-backup', 'Content-Type': 'application/json' };
  let sha: string | undefined; const g = await fetch(url, { headers: h }); if (g.ok) sha = (await g.json()).sha;
  const bytes = new TextEncoder().encode(body); let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const r = await fetch(url, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'backup ' + day, content: btoa(bin), sha }) });
  const ok = r.ok; await secretSet(c, 'OFFSITE_LAST', (ok ? 'ok ' : 'fail ' + r.status + ' ') + new Date().toISOString());
  return { ok, status: r.status };
}
async function ownerKeySet(c: Ctx, token: any, nk: any) {
  const a = await auth(c, token); if (!a || a.kind !== 'owner') return { ok: false, msg: 'للمالك فقط.' };
  nk = String(nk || ''); if (nk.length < 10 || nk.length > 80) return { ok: false, msg: 'المفتاح من ١٠ إلى ٨٠ خانة.' };
  await secretSet(c, 'OWNER_KEY', nk); return { ok: true };
}


/* ---------- إشعارات الدفع الذكية (Web Push) ---------- */
let _wp: any = null;
async function wpush(c: Ctx) {
  if (_wp) return _wp;
  const pub = await secretGet(c, 'VAPID_PUBLIC'), prv = await secretGet(c, 'VAPID_PRIVATE'); if (!pub || !prv) return null;
  const mod: any = await import('npm:web-push@3.6.7'); const w = mod.default || mod;
  w.setVapidDetails('mailto:talaart47@gmail.com', pub, prv); _wp = w; return w;
}
const PUSH_HOST = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
const PREF0: any = { msg: true, ev: true, req: true };
async function pushSend(c: Ctx, uids: string[], payload: any, opt: any = {}) {
  uids = Array.from(new Set(uids)).filter(Boolean); if (!uids.length) return 0;
  const w = await wpush(c); if (!w) return 0;
  const rows = await c.q`select endpoint, uid, sub, prefs from push_subs where uid in (select jsonb_array_elements_text(${JB(uids)}::text::jsonb))`;
  const body = JSON.stringify(payload); let n = 0;
  await Promise.all(rows.map(async (r: any) => {
    const pr = { ...PREF0, ...(r.prefs || {}) }; if (opt.kind && pr[opt.kind] === false) return;
    try { await w.sendNotification(r.sub, body, { TTL: opt.ttl || 3600, urgency: opt.urgency || 'normal' }); n++; }
    catch (e: any) { const sc = e && e.statusCode; if (sc === 404 || sc === 410) await c.q`delete from push_subs where endpoint = ${r.endpoint}`; }
  }));
  return n;
}
async function adminIds(c: Ctx) { return (await readCol(c, 'users')).filter((u) => u.active !== false && u.role === 'admin').map((u) => u.id).concat(['owner']); }
async function pushMsg(c: Ctx, ch: string, me: string, name: string, text: string, hasImg: boolean) {
  const users = (await readCol(c, 'users')).filter((u) => u.active !== false); let to: string[] = [], title = name;
  if (ch === 'g') { to = users.map((u) => u.id); title = 'المجموعة العامة — ' + name; }
  else if (ch.indexOf('a:') === 0) { const ou = ch.slice(2); if (me === ou) { to = await adminIds(c); } else { to = [ou]; title = 'الإدارة'; } }
  else if (ch.indexOf('d:') === 0) { to = ch.slice(2).split('|'); }
  else if (ch.indexOf('c:') === 0) { const g = (await readCol(c, 'cgrp')).find((x) => x.id === ch.slice(2)); if (!g) return; to = g.members || []; title = (g.name || 'مجموعة') + ' — ' + name; }
  to = to.filter((x) => x !== me); if (!to.length) return;
  await pushSend(c, to, { t: title, b: hasImg && !text ? '📷 صورة' : text.slice(0, 110), tag: 'ch:' + ch, url: './?go=community&ch=' + encodeURIComponent(ch), k: 'msg', silent: false }, { kind: 'msg', ttl: 86400 });
}
async function pushAnn(c: Ctx, a: any, n: any) {
  const users = (await readCol(c, 'users')).filter((u) => u.active !== false).map((u) => u.id).filter((id) => !a.user || id !== a.user.id);
  if (!users.length) return;
  await pushSend(c, users, { t: '📢 إعلان: ' + n.title, b: n.text.slice(0, 120), tag: 'ann', url: './?go=ann', k: 'ann', silent: false }, { kind: 'ev', ttl: 86400 });
}
async function pushTasks(c: Ctx, a: any, notes: any[]) {
  const users = (await readCol(c, 'users')).filter((u) => u.active !== false), by = a && a.user ? String(a.user.name || '') : '';
  for (const n of notes) {
    const to = users.filter((u) => u.mid === n.owner && (!a.user || u.id !== a.user.id)).map((u) => u.id); if (!to.length) continue;
    await pushSend(c, to, { t: 'مهمة جديدة' + (by ? ' من ' + by : ''), b: (n.title || 'مهمة') + (n.due ? ' — الموعد: ' + n.due : ''), tag: 'task', url: './?go=community', k: 'task', silent: false }, { kind: 'ev', ttl: 86400 });
  }
}
async function pushAdmins(c: Ctx, t: string, b: string, url: string) { await pushSend(c, await adminIds(c), { t, b, tag: 'req', url, k: 'req' }, { kind: 'req', ttl: 86400 }); }
const withTimeout = (p: Promise<any>, ms: number) => Promise.race([p.catch(() => 0), sleep(ms)]);
async function pushKey(c: Ctx) { const k = await secretGet(c, 'VAPID_PUBLIC'); return k ? { ok: true, key: k } : { ok: false }; }
async function pushSub(c: Ctx, token: any, sub: any, prefs: any) {
  const a = await auth(c, token); if (!a) return { ok: false, msg: 'انتهت الجلسة.' };
  const ep = String(sub && sub.endpoint || ''), k = sub && sub.keys || {};
  if (!PUSH_HOST.test(ep) || ep.length > 600 || !k.p256dh || !k.auth || String(k.p256dh).length > 200 || String(k.auth).length > 100) return { ok: false, msg: 'اشتراك غير صالح.' };
  const me = a.user ? a.user.id : 'owner'; if ((await rlHit(c, 'ps_' + me, 60)) > 10) return { ok: false, msg: 'محاولات كثيرة.' };
  const pr = { msg: !prefs || prefs.msg !== false, ev: !prefs || prefs.ev !== false, req: !prefs || prefs.req !== false };
  const cnt = await c.q`select count(*)::int as n from push_subs where uid = ${me} and endpoint <> ${ep}`;
  if (cnt[0].n >= 8) await c.q`delete from push_subs where endpoint in (select endpoint from push_subs where uid = ${me} order by created_at limit 1)`;
  const subj = { endpoint: ep, keys: { p256dh: String(k.p256dh), auth: String(k.auth) } };
  await c.q`insert into push_subs(endpoint, uid, sub, prefs) values (${ep}, ${me}, ${JB(subj)}::text::jsonb, ${JB(pr)}::text::jsonb) on conflict (endpoint) do update set uid = excluded.uid, sub = excluded.sub, prefs = excluded.prefs`;
  return { ok: true, prefs: pr };
}
async function pushUnsub(c: Ctx, token: any, endpoint: any) {
  const a = await auth(c, token); if (!a) return { ok: false }; const me = a.user ? a.user.id : 'owner';
  await c.q`delete from push_subs where endpoint = ${String(endpoint || '')} and uid = ${me}`; return { ok: true };
}
async function pushPrefs(c: Ctx, token: any, endpoint: any, prefs: any) {
  const a = await auth(c, token); if (!a) return { ok: false }; const me = a.user ? a.user.id : 'owner';
  const pr = { msg: !prefs || prefs.msg !== false, ev: !prefs || prefs.ev !== false, req: !prefs || prefs.req !== false };
  await c.q`update push_subs set prefs = ${JB(pr)}::text::jsonb where endpoint = ${String(endpoint || '')} and uid = ${me}`; return { ok: true, prefs: pr };
}
async function pushStatus(c: Ctx, token: any, endpoint: any) {
  const a = await auth(c, token); if (!a) return { ok: false }; const me = a.user ? a.user.id : 'owner';
  const r = await c.q`select prefs from push_subs where endpoint = ${String(endpoint || '')} and uid = ${me}`;
  return { ok: true, on: r.length > 0, prefs: r.length ? { ...PREF0, ...(r[0].prefs || {}) } : PREF0 };
}
async function pushTest(c: Ctx, token: any) {
  const a = await auth(c, token); if (!a) return { ok: false }; const me = a.user ? a.user.id : 'owner';
  if ((await rlHit(c, 'pt_' + me, 60)) > 4) return { ok: false, msg: 'انتظر قليلًا.' };
  const n = await pushSend(c, [me], { t: 'دفتر الفرقة', b: 'الإشعارات تعمل على هذا الجهاز ✓', tag: 'test', url: './', k: 'test' }, {});
  return n ? { ok: true, n } : { ok: false, msg: 'لم يصل الإشعار. أعد تفعيل الإشعارات على هذا الجهاز.' };
}
/* تذكير ذكي: ملخص واحد صباحًا (اليوم) ومساءً (غدًا) لكل شخص بحسب ما يخصّه فقط، ولا إزعاج ليلًا */
async function cronPush(c: Ctx, key: any) {
  if (!key || key !== await secretGet(c, 'CRON_KEY')) return { ok: false, msg: 'غير مصرّح.' };
  if (!(await wpush(c))) return { ok: true, skip: 'novapid' };
  const now = algParts(new Date()), H = now.H, td = now.date;
  const stage = H >= 7 && H < 11 ? 'am' : H >= 17 && H < 21 ? 'pm' : ''; if (!stage) return { ok: true, skip: 'quiet' };
  const day = stage === 'am' ? td : isoAdd(td, 1), word = stage === 'am' ? 'اليوم' : 'غدًا';
  const ids = (await c.q`select distinct uid from push_subs`).map((r: any) => r.uid); if (!ids.length) return { ok: true, n: 0 };
  const users = await readCol(c, 'users'), evs = (await readCol(c, 'events')).filter((e) => e.date === day), sos = (await readCol(c, 'soirees')).filter((x) => x.date === day && (x.st || 'done') === 'accepted'),
    camps = (await readCol(c, 'camps')).filter((x) => x.start === day), trips = (await readCol(c, 'trips')).filter((x) => x.start === day && x.st !== 'cancel'), tasks = (await readCol(c, 'tasks')).filter((k) => !k.done && k.due === day);
  const polls = stage === 'pm' ? (await readCol(c, 'chat')).filter((m) => m.poll && m.poll.date && m.poll.date >= td && m.poll.date <= isoAdd(td, 7)) : [];
  let sent = 0;
  for (const uid of ids) {
    const u = users.find((x) => x.id === uid), adm = uid === 'owner' || (u && u.role === 'admin'); if (uid !== 'owner' && (!u || u.active === false)) continue;
    const mid = u && u.mid, L: string[] = [], T: any = {};
    evs.forEach((e) => { T.ev = T.ev || e.id; L.push((e.title || 'حصة') + (e.time ? ' ' + e.time : '')); });
    sos.forEach((x) => { if (adm || (mid && x.plan && x.plan[mid])) { T.so = T.so || x.id; } if (adm || (mid && x.plan && x.plan[mid])) L.push('سهرة: ' + (x.title || '') + (x.time ? ' ' + x.time : '')); });
    camps.forEach((x) => { if (adm || (mid && x.ppl && x.ppl[mid])) { T.camp = T.camp || x.id; } if (adm || (mid && x.ppl && x.ppl[mid])) L.push('تربص: ' + (x.title || '')); });
    trips.forEach((x) => { if (adm || (mid && x.ppl && x.ppl[mid] && x.ppl[mid].go)) { T.trip = T.trip || x.id; } if (adm || (mid && x.ppl && x.ppl[mid] && x.ppl[mid].go)) L.push('خرجة: ' + (x.title || '') + (x.depTime ? ' ' + x.depTime : '')); });
    tasks.forEach((k) => { if (mid && k.owner === mid) L.push('مهمة: ' + (k.title || '')); });
    if (mid) polls.forEach((m) => { if (!(m.votes && m.votes[uid])) L.push('لم تصوّت بعد: ' + (m.poll.title || '') + ' (' + m.poll.date + ')'); });
    if (!L.length) continue;
    const dk = `${uid}|${td}|${stage}`, ins = await c.q`insert into push_sent(key) values (${dk}) on conflict do nothing returning key`; if (!ins.length) continue;
    sent += await pushSend(c, [uid], { t: word + ': ' + L.length + (L.length > 2 ? ' مواعيد' : L.length === 2 ? ' موعدان' : ' موعد'), b: L.slice(0, 4).join(' • ') + (L.length > 4 ? ' …' : ''), tag: 'ev:' + stage, url: T.so ? './?go=soirees&item=' + T.so : T.trip ? './?go=trips&item=' + T.trip : T.camp ? './?go=camp&item=' + T.camp : T.ev ? './?go=attendance&item=' + T.ev : './?go=home', k: 'ev' }, { kind: 'ev', ttl: 21600 });
  }
  await c.q`delete from push_sent where at < now() - interval '3 days'`;
  return { ok: true, sent };
}

const API: any = { chReact, rsvp, askRsvp, cronOffsite, killSessions, auditList, restoreDocs, annList, boot, login, setup, ownerLogin, whoami, logout, pull, write, register, spCode, spEdit, spReject, memBoot, memSend, mySpace, hostBoot, hostSubmit,
  chatPull, chatSend, chatEdit, chatDel, chatImg, chatAvs, myProfile, mySave, grpSave, grpDel, pollPost, pollVote, waCfg, waSend, remInstall, cronRemind, cronPush, pushKey, pushSub, pushUnsub, pushPrefs, pushStatus, pushTest, importAll, exportAll, ownerKeySet,
  ping: async () => ({ ok: true }) };

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const J = (o: any, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' } });
  if (req.method !== 'POST') return J({ error: 'POST فقط' }, 405);
  try {
    const body = await req.json();
    const fn = String(body.fn || '');
    if (!Object.prototype.hasOwnProperty.call(API, fn)) return J({ error: 'عملية غير معروفة' }, 400);
    const args = Array.isArray(body.args) ? body.args : [];
    const cx = new Ctx(sql); cx.ip = (req.headers.get('cf-connecting-ip') || String(req.headers.get('x-forwarded-for') || '').split(',').pop() || '').trim().slice(0, 64);
    const r = await API[fn](cx, ...args);
    return J(r === undefined ? null : r);
  } catch (e: any) {
    console.error(e);
    return J({ error: String(e && e.message || e).slice(0, 200) }, 500);
  }
});
