// 黄昏バレットの通知サーバー：相手がゲームを閉じている間のメッセージを預かり、iPhone などへ通知を送る
// 本文は端末の中で暗号化されてから届く。合鍵は遊ぶ人の端末にしかないので、ここからは読めない
// 通知の送信元の鍵（VAPID）は、最初に使われたときに自動で作って、保管庫の中にしまう。設定する項目はない
import { DurableObject } from 'cloudflare:workers';

const HOME = 'https://ursrn.github.io/tasogare-bullet/';
const ORIGINS = ['https://ursrn.github.io'];
const DAY = 86400000, KEEP = 30 * DAY; // 預かる日数
const MAX = { body: 65536, data: 2400, boxes: 24, send: 60, box: 60, mail: 20000, dev: 2000, per: 4 }; // 1回の大きさ、1通の長さ、受け箱の数、1回の通数、1つの箱に残す数、全体の数、端末の数、1つの箱を見る端末の数
const PUSH = /^(?:[\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^(?:[\w-]+\.)*push\.services\.mozilla\.com$|^(?:[\w-]+\.)*notify\.windows\.com$/; // 通知を渡してよい相手

const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of a) { o.set(b, i); i += b.length; } return o; };
const is = (v, re) => typeof v === 'string' && re.test(v);
const isBox = v => is(v, /^[0-9a-f]{64}$/), isId = v => is(v, /^[a-z0-9]{8,20}$/), isDev = v => is(v, /^[a-z0-9]{32}$/);
const list = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];

export default {
  async fetch(req, env) {
    const url = new URL(req.url), from = req.headers.get('Origin') || '', own = ORIGINS.includes(from) || (env.DEV && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from));
    const head = { 'Cache-Control': 'no-store', Vary: 'Origin', ...(own ? { 'Access-Control-Allow-Origin': from, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST' } : {}) };
    const say = (o, status = 200) => Response.json(o, { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
    if (url.pathname === '/' && req.method === 'GET') return new Response(page(url.origin), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    if (from && !own) return say({ error: 'origin' }, 403);
    const office = () => env.POST.get(env.POST.idFromName('main'));
    try {
      if (url.pathname === '/key' && req.method === 'GET') return say({ key: await office().key() });
      const act = { '/sub': 'sub', '/off': 'off', '/test': 'test', '/send': 'send', '/pull': 'pull', '/ack': 'ack' }[url.pathname];
      if (!act || req.method !== 'POST') return say({ error: 'none' }, 404);
      if (+req.headers.get('Content-Length') > MAX.body) return say({ error: 'big' }, 413);
      const t = await req.text(); if (t.length > MAX.body) return say({ error: 'big' }, 413);
      let o; try { o = JSON.parse(t); } catch { o = null; } if (!o || typeof o !== 'object') return say({ error: 'json' }, 400);
      const r = await office().run(act, o, req.headers.get('CF-Connecting-IP') || ''); return say(r, r.error === 'busy' ? 429 : r.error ? 400 : 200);
    } catch (e) { console.error(e); return say({ error: 'server' }, 500); }
  },
};

const page = u => `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>黄昏バレット 通知サーバー</title><body style="font:17px/1.8 sans-serif;margin:40px auto;max-width:520px;padding:0 20px;background:#1a1322;color:#fff"><h1 style="font-size:24px">通知サーバーは動いています</h1><p>この下のアドレスを Claude に送ってください。</p><p style="user-select:all;-webkit-user-select:all;padding:12px;background:#3a2c4c;overflow-wrap:anywhere">${u}</p></body></html>`;

export class PostOffice extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.db = ctx.storage.sql; this.hits = new Map();
    this.db.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS dev(id TEXT PRIMARY KEY, ep TEXT NOT NULL UNIQUE, p TEXT NOT NULL, a TEXT NOT NULL, t INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS box(b TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY(b, id)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS box_id ON box(id);
      CREATE TABLE IF NOT EXISTS mail(b TEXT NOT NULL, i TEXT NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY(b, i)) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS mail_t ON mail(t);`);
  }
  get(k) { return this.db.exec('SELECT v FROM kv WHERE k = ?', k).toArray()[0]?.v; }
  set(k, v) { this.db.exec('INSERT INTO kv VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, v); }

  // ---- 送信元の鍵 ----
  vapid() {
    return this.vk ||= (async () => {
      let s = this.get('vapid'); if (!s) { const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); s = JSON.stringify({ pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey) }); this.set('vapid', s); }
      const { pub, jwk } = JSON.parse(s); return { pub, sign: await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
    })().catch(e => { this.vk = null; throw e; });
  }
  async key() { return (await this.vapid()).pub; }
  // 送信元の証明。Apple は1時間に1回より多く作り直さないよう求めているので、半日使い回す
  async pass(aud) {
    const now = Date.now(), old = this.get('jwt:' + aud); if (old) { const o = JSON.parse(old); if (o.t > now) return o.j; }
    const { pub, sign } = await this.vapid(), part = o => b64(enc.encode(JSON.stringify(o))), h = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud, exp: Math.floor(now / 1000) + 72000, sub: HOME })}`;
    const j = `vapid t=${h}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, sign, enc.encode(h)))}, k=${pub}`; this.set('jwt:' + aud, JSON.stringify({ t: now + 43200000, j })); return j;
  }

  // ---- 受けつけ ----
  // 同じ回線から1分に120回まで
  busy(ip) { const now = Date.now(); if (now - (this.hitT || 0) > 60000) { this.hits.clear(); this.hitT = now; } const n = (this.hits.get(ip) || 0) + 1; this.hits.set(ip, n); return n > 120; }
  async run(act, o, ip) { if (this.busy(ip)) return { error: 'busy' }; this.sweep(); return this['do_' + act](o); }
  // 1時間に1回、古いものを片づける
  sweep() {
    const now = Date.now(); if (now - (this.swT || 0) < 3600000) return; this.swT = now; this.db.exec('DELETE FROM mail WHERE t < ?', now - KEEP);
    this.db.exec("DELETE FROM kv WHERE k LIKE 'gone:%' AND CAST(v AS INTEGER) < ?", now - KEEP);
    for (const { id } of this.db.exec('SELECT id FROM dev WHERE t < ?', now - 180 * DAY).toArray()) this.drop(id);
  }
  drop(id) { this.db.exec('DELETE FROM box WHERE id = ?', id); this.db.exec('DELETE FROM dev WHERE id = ?', id); }

  // 端末を登録する。受け箱の一覧は毎回まるごと入れ替える
  do_sub({ id, sub, boxes }) {
    const p = sub?.keys?.p256dh, a = sub?.keys?.auth; let u; try { u = new URL(sub.endpoint); } catch { return { error: 'sub' }; }
    if (!isDev(id) || sub.endpoint.length > 1000 || !this.may(u) || !is(p, /^[\w-]{87}$/) || !is(a, /^[\w-]{22}$/)) return { error: 'sub' };
    if (this.get('gone:' + sub.endpoint)) return { error: 'gone' }; // 期限が切れた宛先。端末が新しく作り直す
    for (const q of this.db.exec('SELECT id FROM dev WHERE ep = ? AND id != ?', sub.endpoint, id).toArray()) this.drop(q.id);
    const has = this.db.exec('SELECT 1 FROM dev WHERE id = ?', id).toArray().length; if (!has && this.db.exec('SELECT COUNT(*) n FROM dev').one().n >= MAX.dev) return { error: 'full' };
    this.db.exec('INSERT INTO dev VALUES(?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET ep = excluded.ep, p = excluded.p, a = excluded.a, t = excluded.t', id, sub.endpoint, p, a, Date.now()); this.db.exec('DELETE FROM box WHERE id = ?', id);
    for (const b of new Set(list(boxes, MAX.boxes).filter(isBox))) { // 同じ箱を見る端末が多すぎるときは、古い登録から外す
      const L = this.db.exec('SELECT box.id FROM box JOIN dev ON dev.id = box.id WHERE b = ? ORDER BY dev.t DESC', b).toArray(); for (const q of L.slice(MAX.per - 1)) this.db.exec('DELETE FROM box WHERE b = ? AND id = ?', b, q.id); this.db.exec('INSERT INTO box VALUES(?, ?)', b, id);
    }
    return { ok: 1 };
  }
  may(u) { return u.protocol === 'https:' && !u.port && PUSH.test(u.hostname) || !!this.env.DEV && u.hostname === '127.0.0.1'; }
  do_off({ id }) { if (isDev(id)) this.drop(id); return { ok: 1 }; }
  async do_test({ id }) { const d = isDev(id) && this.db.exec('SELECT * FROM dev WHERE id = ?', id).toArray()[0]; return d ? { ok: 1, st: await this.push(d, { test: 1 }) } : { error: 'dev' }; }

  // 預かって、通知を送る。同じ箱へまとめて届いたときは、鳴らすのは新しい3通だけ
  async do_send({ m }) {
    const now = Date.now(), ok = [], ring = new Map(); let n = this.db.exec('SELECT COUNT(*) n FROM mail').one().n;
    for (const q of list(m, MAX.send)) {
      if (!q || !isBox(q.b) || !isId(q.i) || !is(q.d, /^[\w-]+$/) || q.d.length > MAX.data) continue; if (this.db.exec('SELECT 1 FROM mail WHERE b = ? AND i = ?', q.b, q.i).toArray().length) { ok.push([q.b, q.i]); continue; } if (n >= MAX.mail) return { error: 'full', ok };
      this.db.exec('INSERT INTO mail VALUES(?, ?, ?, ?)', q.b, q.i, q.d, now); n++; ok.push([q.b, q.i]); ring.set(q.b, [...(ring.get(q.b) || []), q].slice(-3));
    }
    const jobs = []; for (const [b, L] of ring) {
      this.db.exec('DELETE FROM mail WHERE b = ?1 AND i NOT IN (SELECT i FROM mail WHERE b = ?1 ORDER BY t DESC LIMIT ?2)', b, MAX.box);
      for (const d of this.db.exec('SELECT dev.* FROM box JOIN dev ON dev.id = box.id WHERE b = ?', b).toArray()) for (const q of L) jobs.push(this.push(d, { b, i: q.i, d: q.d }));
    }
    await Promise.all(jobs); return { ok };
  }
  do_pull({ boxes }) { const L = []; for (const b of new Set(list(boxes, MAX.boxes).filter(isBox))) L.push(...this.db.exec('SELECT b, i, d FROM mail WHERE b = ? ORDER BY t', b).toArray()); return { m: L }; }
  do_ack({ m }) { for (const q of list(m, 1500)) if (isBox(q?.[0]) && isId(q[1])) this.db.exec('DELETE FROM mail WHERE b = ? AND i = ?', q[0], q[1]); return { ok: 1 }; }

  // ---- 通知を渡す（RFC 8291 の暗号化）。届かなくなった端末は登録を消す ----
  async push(d, o) {
    try {
      const u = new URL(d.ep), r = await fetch(d.ep, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000), headers: { TTL: String(7 * 86400), Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await this.pass(u.origin) }, body: await seal(d.p, d.a, enc.encode(JSON.stringify(o))) });
      if (r.status === 404 || r.status === 410) { this.drop(d.id); this.set('gone:' + d.ep, String(Date.now())); } else if (!r.ok) console.warn('push', r.status, (await r.text()).slice(0, 200)); return r.status;
    } catch (e) { console.warn('push', e?.message); return 0; }
  }
}

async function seal(p256dh, auth, data) {
  const ua = un64(p256dh), me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const dh = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, me.privateKey, 256);
  const kdf = async (ikm, salt, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
  const ikm = await kdf(dh, un64(auth), join(enc.encode('WebPush: info\0'), ua, pub), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await kdf(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 16), iv = await kdf(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 12);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']), join(data, new Uint8Array([2])))), rs = new Uint8Array(4); new DataView(rs.buffer).setUint32(0, 4096);
  return join(salt, rs, new Uint8Array([pub.length]), pub, ct);
}
