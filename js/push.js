// 閉じていても届く通知：相手がゲームを閉じている間のメッセージを、通知サーバー（server/）に預ける。相手の端末には通知が出て、次に開いたときに会話へ入る
// 本文は、2人（またはグループ）の合鍵で暗号化してから預ける。サーバーにも、通知を運ぶ Apple などにも読めない。通知を出すときに、受けとった端末の中（sw.js）で元に戻す
// 送金、グループの招待、贈った称号は中身ごと預かる。フレンド申請と承認は知らせるだけで、登録は2人がそろったときに直接すませる（合鍵のもとをサーバーに置かないため）
// つながっている相手には、いままでどおり直接届く。返事がないときだけ預けるので、サーバーが止まっても会話は続けられる
const PUSHURL = 'https://tasogare-push.7mmn7r8skd.workers.dev'; // 通知サーバーのアドレス。空なら、この機能はどこにも出ない
const PWAIT = 6000, POLD = 3 * 86400000; // 届いた返事を待つ時間、さかのぼって預ける長さ
const Push = {
  me: null, seen: new Map(), wait: 0, bad: 0, nextPull: 0, box: new Map(), going: null, msg: '',
  get ok() { return !!PUSHURL && !!Pals.s.on && !!this.me; },
  // この端末で通知を出せるか。ios: ホーム画面に追加すれば出せる
  get can() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }, get ios() { return (/iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) && !(navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches); },
  get live() { return !!this.me?.on && this.can && Notification.permission === 'granted'; },

  // ---- 端末の中の置き場所。sw.js からも読むので localStorage ではなく IndexedDB に置く。端末ごとのものなので、セーブの控えには入れない ----
  db() { return this.dbp ||= new Promise((ok, ng) => { const r = indexedDB.open('tasogare-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); }); },
  async kv(k, v) { const d = await this.db(), t = d.transaction('kv', v === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), r = v === undefined ? s.get(k) : s.put(v, k); return new Promise((ok, ng) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ng(t.error); }); },
  keep() { return this.kv('me', { ...this.me }); },

  // ---- 受け箱と鍵。合鍵から作るので、知っているのは会話の相手だけ ----
  sha(t) { let v = this.box.get(t); if (!v) this.box.set(t, v = bHex(bSha(bEnc.encode(t)))); return v; },
  to(k, c) { return this.sha(`tasogare push box ${k} ${c}`); }, lock(k) { return this.sha(`tasogare push key ${k}`); },
  aes(h, use) { return crypto.subtle.importKey('raw', bBytes(h), 'AES-GCM', false, [use]); },
  async seal(k, b, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bEnc.encode(b) }, await this.aes(this.lock(k), 'encrypt'), bEnc.encode(JSON.stringify(o)))); return btoa(String.fromCharCode(...iv, ...c)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); },
  async unseal(k, b, d) { const v = Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.slice(0, 12), additionalData: bEnc.encode(b) }, await this.aes(this.lock(k), 'decrypt'), v.slice(12)))); },
  // 自分あての受け箱
  mine() { const c = Pals.s.code, M = new Map(); for (const f of Pals.s.fr) M.set(this.to(f.k, c), { k: f.k, f, go: 'fr_' + f.c }); for (const g of Pals.s.gr) M.set(this.to(g.k, c), { k: g.k, g, go: 'fr_g:' + g.id }); M.set(this.door(c), { k: this.gate(c), door: 1, go: 'fr_add' }); return M; },
  // まだ合鍵のない人から、知らせだけを受けとる箱。フレンドコードを知っている人が使える
  gate(c) { return 'door ' + c; }, door(c) { return this.to(this.gate(c), c); },

  // ---- サーバーとのやりとり ----
  async call(p, o, keep) { const r = await fetch(PUSHURL + p, { method: o ? 'POST' : 'GET', body: o && JSON.stringify(o), keepalive: !!keep, signal: keep ? undefined : AbortSignal.timeout(15000) }); if (r.status === 429 || r.status >= 500) throw new Error('通知サーバー ' + r.status); return r.json(); },
  // 失敗したら、だんだん間をあけて試す（30秒から10分）
  fail(e) { this.wait = Date.now() + Math.min(600000, 30000 * 2 ** this.bad++); console.warn('通知サーバーに届きません', e); },

  async init() {
    if (!PUSHURL || !window.indexedDB || !crypto.subtle) return; try { this.me = await this.kv('me') || { id: Net.id(32), on: 0, body: 1 }; } catch (e) { return; }
    navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.go) this.open(e.data.go); this.nextPull = 0; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(true); else { this.nextPull = 0; this.fresh = true; this.clear(); } }); addEventListener('pagehide', () => this.flush(true)); addEventListener('online', () => { this.wait = 0; });
    this.fresh = true; this.clear(); setTimeout(() => setInterval(() => this.tick(), 1000), 3000);
    try { const g = await this.kv('go'); if (g) { this.kv('go', null); if (Date.now() - g.t < 120000) this.open(g.go); } } catch (e) {}
  },
  // ゲームを開いたら、残っている通知と、アイコンの数字を消す
  async clear() { try { navigator.clearAppBadge?.()?.catch(() => {}); const r = await navigator.serviceWorker?.getRegistration(); for (const n of await r?.getNotifications?.() || []) n.close(); } catch (e) {} },
  async tick() {
    this.jump(); const now = Date.now(); if (document.hidden || this.busy || now < this.wait) return; if (!Pals.s.on) { if (this.me.sig) this.drop(); return; }
    this.busy = true; try {
      await this.sync(); if (this.due || now - (this.lastF || 0) > 15000) { this.due = false; this.lastF = now; await this.flush(); }
      if (now >= this.nextPull) { this.nextPull = now + (G.state === 'messages' ? 15000 : 60000); await this.pull(); } this.bad = 0;
    } catch (e) { this.fail(e); } finally { this.busy = false; } this.hint();
  },
  // 一度だけ、この機能があることを知らせる
  hint() { if (this.me.told || this.me.on || !Pals.s.fr.length || !(this.can || this.ios)) return; this.me.told = 1; this.keep(); Link.note('messages', '閉じていても通知が届きます', 'フレンドのメッセージの通知を設定できます', { k: 'fr_push', go: 'fr_push', one: 1 }); },

  // ---- 預ける ----
  soon() { this.due = true; },
  // まだ相手に届いていない、自分の文。now: 返事を待たずに預ける（ゲームを閉じるとき）
  list(now) {
    const t = Date.now(), n = Card.mine().n, me = Pals.s.code, L = [], old = m => t - m.a > POLD, slow = m => now || t - m.a > PWAIT; let late = false; const add = (on, m, q) => { if (on && !slow(m)) late = true; else L.push(q); };
    for (const f of Pals.s.fr) for (const m of f.log) if (m.me && !m.ok && !m.p && !old(m) && Pals.live(m)) add(Pals.online(f.c), m, { k: f.k, c: f.c, i: m.i, o: { i: m.i, t: m.t, a: m.a, r: m.r, n }, done: () => { m.p = 1; } });
    for (const g of Pals.s.gr) for (const m of g.log) if (m.c === me && !m.y && !old(m) && Pals.live(m)) for (const q of Groups.list(g)) if (m.a >= q.t && !m.g.includes(q.c) && !m.p.includes(q.c)) add(Groups.on(g, q.c), m, { k: g.k, c: q.c, i: m.i, o: { i: m.i, t: m.t, a: m.a, r: m.r, n: m.n, c: me, g: g.n }, done: () => { m.p.push(q.c); } });
    for (const o of Bank.s.out) { const f = o.p !== 2 && Pals.of(o.c); if (f) add(Pals.online(f.c), o, { k: f.k, c: f.c, i: o.i, o: { y: 'pay', i: o.i, g: o.n, m: o.t, k: o.k, a: o.a, n }, pre: () => { o.p = 1; }, done: () => { o.p = 2; } }); }
    for (const g of Pals.s.gr) for (const v of g.inv) { const f = !v.p && !v.d && Pals.of(v.c); if (f) add(Pals.online(f.c), { a: v.a || 0 }, { k: f.k, c: f.c, i: v.n, o: { y: 'gin', a: t, n, v: { id: g.id, k: g.k, n: g.n, co: g.co, nt: g.nt, iv: v.n, m: Groups.pack(g).filter(q => !q.x).map(q => ({ c: q.c, t: q.t, x: 0, card: { n: Card.read(q.card).n } })) } }, done: () => { v.p = 1; } }); }
    for (const f of Pals.s.fr) { if (f.gf && !f.gok && !f.gp && !Pals.online(f.c)) L.push({ k: f.k, c: f.c, i: this.sha('gift ' + f.k).slice(0, 12), o: { y: 'gift', gf: f.gf, a: t, n }, done: () => { f.gp = 1; } }); if (f.w) { if (Pals.online(f.c)) delete f.w; else L.push({ k: this.gate(f.c), c: f.c, i: this.sha('acc ' + f.k).slice(0, 12), o: { y: 'acc', a: t, n }, done: () => { delete f.w; } }); } }
    for (const p of Pals.s.pend) if (!p.p) { const at = this.seen.get(p.n); if (!at) this.seen.set(p.n, t); add(true, { a: at || t }, { k: this.gate(p.c), c: p.c, i: this.askId(p.n), o: { y: 'ask', a: t, n }, done: () => { p.p = 1; } }); }
    if (late) this.due = true; if (L.length > 20) this.due = true; return L.slice(0, 20);
  },
  async flush(now) {
    if (!this.ok || (now && Date.now() < this.wait)) return; const L = this.list(now); if (!L.length) return;
    const P = L.filter(q => q.pre); if (P.length) { for (const q of P) q.pre(); if (Hunter.save() === false) return; }
    try { const m = await Promise.all(L.map(async q => { q.b = this.to(q.k, q.c); return { b: q.b, i: q.i, d: await this.seal(q.k, q.b, q.o) }; })), r = await this.call('/send', { m }, now), S = new Set((r.ok || []).map(q => q.join())); for (const q of L) if (S.has(q.b + ',' + q.i)) q.done(); if (S.size) { Hunter.save(); Pals.draw(); } } catch (e) { if (!now) throw e; }
  },

  askId(n) { return this.sha('ask ' + n).slice(0, 12); },
  // 預けたものを取り戻す。true: 取り戻した、false: もうない（届いた）、null: サーバーと話せない
  async recall(k, c, i) { if (!PUSHURL) return false; const b = this.to(k, c); try { const r = await this.call('/pull', { boxes: [b] }); if (!r.m.some(q => q.i === i)) return false; await this.call('/ack', { m: [[b, i]] }); return true; } catch (e) { return null; } },
  unask(c) { const p = Pals.s.pend.find(p => p.c === c); if (this.ok && p?.p) this.recall(this.gate(c), c, this.askId(p.n)); },

  // ---- 受けとる ----
  async pull() {
    const M = this.mine(); if (!M.size) return; const r = await this.call('/pull', { boxes: [...M.keys()] }), L = []; if (!Array.isArray(r.m) || !r.m.length) return;
    for (const q of r.m) { const e = M.get(q.b); if (!e) continue; let o = null; try { o = await this.unseal(e.k, q.b, q.d); } catch (x) {} L.push({ q, e, o }); } L.sort((a, b) => (a.o?.a || 0) - (b.o?.a || 0));
    const G1 = new Map(), done = []; for (const { q, e, o } of L) {
      if (o && e.door) this.knocked(o); else if (o?.y && e.f && Pals.s.fr.includes(e.f)) { const l = Pals.L.get(e.f.c); if (!l) continue; this.given(e.f, l, o); } else if (o && e.f && Pals.s.fr.includes(e.f)) { const l = Pals.L.get(e.f.c); if (!l) continue; Pals.come(e.f, l, o); e.f.log.sort((a, b) => a.a - b.a); } else if (o && e.g && Pals.s.gr.includes(e.g)) { if (!Groups.L.has(e.g.id)) continue; G1.set(e.g, [...(G1.get(e.g) || []), o]); } done.push([q.b, q.i]);
    }
    for (const [g, D] of G1) Groups.take(g, Groups.L.get(g.id), null, D); if (Hunter.save() === false) return; Pals.draw(); if (done.length) await this.call('/ack', { m: done });
  },

  // メッセージ以外。直接届いたときと同じ受けとり方を通すので、二重に届いても1回だけ数える
  given(f, l, o) { if (o.y === 'pay') Bank.recv(f, l, { i: o.i, n: o.g, t: o.m, k: o.k }); else if (o.y === 'gin') Groups.invited(f, l, o.v); else if (o.y === 'gift') Dev.got(f, { gf: o.gf }); },
  knocked(o) { const n = Card.text(o.n, Card.MAX) || Card.NAME; if (o.y === 'ask' && !Pals.asks.some(a => a.card.n === n)) Link.note('messages', 'フレンド申請が届いています', `${n}。2人ともゲームを開いていると、承認できます`, { k: 'fr_ask', go: 'fr_add', one: 1 }); else if (o.y === 'acc') Link.note('messages', n, 'フレンド申請が承認されました。2人がそろうと登録されます', { k: 'fr_ask', go: 'fr_add', one: 1 }); },

  // ---- この端末の登録 ----
  // 受け箱の鍵を sw.js に渡し、通知の宛先をサーバーに知らせる。フレンドやグループが変わったとき、開いたときに送り直す
  async sync() {
    const M = this.mine(), B = [...M.keys()].sort(), s = B.join(); if (s !== this.sent) { const o = {}; for (const [b, e] of M) o[b] = { k: this.lock(e.k), go: e.go }; await this.kv('keys', o); this.sent = s; }
    if (!this.live) return; const reg = await this.reg(); let sub = await this.sub(reg), sig = this.sha(sub.endpoint + s); if (!this.fresh && sig === this.me.sig) return;
    let r = await this.call('/sub', { id: this.me.id, sub: sub.toJSON(), boxes: B }); if (r.error === 'gone') { await sub.unsubscribe(); sub = await this.sub(reg); sig = this.sha(sub.endpoint + s); r = await this.call('/sub', { id: this.me.id, sub: sub.toJSON(), boxes: B }); } if (!r.ok) throw new Error('登録できません ' + r.error); this.fresh = false; this.me.sig = sig; await this.keep();
  },
  async reg() { await navigator.serviceWorker.register('sw.js'); return navigator.serviceWorker.ready; },
  // 宛先を用意する。サーバーの鍵が変わっていたら作り直す
  async sub(reg) {
    this.key ||= (await this.call('/key')).key; const K = Uint8Array.from(atob(this.key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); let s = await reg.pushManager.getSubscription(); const k = s?.options?.applicationServerKey; if (k && bToHex(new Uint8Array(k)) !== bToHex(K)) { await s.unsubscribe(); s = null; }
    return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: K });
  },
  async on() {
    if (this.work) return; this.work = true; this.tell('準備しています…'); try {
      const p = await Notification.requestPermission(); if (p !== 'granted') return this.tell(p === 'denied' ? '' : '通知が許可されませんでした。もう一度押すと、選び直せます。'); this.me.on = 1; this.fresh = true; await this.keep(); await this.sync(); this.wait = this.bad = 0; this.tell('通知をオンにしました。');
    } catch (e) { console.warn(e); this.tell('通知サーバーにつながりませんでした。電波を確かめてください。自動でもう一度試します。'); } finally { this.work = false; Pals.draw(); }
  },
  async off() { this.me.on = 0; await this.drop(); this.tell('通知をオフにしました。'); },
  async drop() { this.me.sig = ''; await this.keep(); this.call('/off', { id: this.me.id }).catch(() => {}); try { const r = await navigator.serviceWorker?.getRegistration(); await (await r?.pushManager.getSubscription())?.unsubscribe(); } catch (e) {} },
  async test() { this.tell('送っています…'); try { this.fresh = true; await this.sync(); const r = await this.call('/test', { id: this.me.id }); this.tell(r.st >= 200 && r.st < 300 ? '送りました。数秒で通知が出ます。出ないときは、iPhone の設定の「通知」で「黄昏バレット」を確かめてください。' : `送れませんでした（${r.st || r.error}）。オフにしてから、もう一度オンにしてください。`); } catch (e) { this.tell('通知サーバーにつながりませんでした。少し待ってから試してください。'); } },
  tell(t) { this.msg = t; Pals.draw(); },

  // ---- 通知を押して開いたとき、その会話へ進む ----
  open(go) { if (typeof go === 'string') this.going = { go, t: Date.now() }; },
  jump() { const q = this.going; if (!q) return; if (Date.now() - q.t > 60000) { this.going = null; return; } if (!G.up || G.boot || G.fading || !$('how').hidden || Link.busy || !Link.calm()) return; this.going = null; if (!this.ok) return; if (q.go === 'taso') { if (!Link.locked('taso')) { if (!Link.is(G.state)) Home.street = false; APPS.taso.open('log'); } return; } if (!Link.is(G.state)) Home.street = false; Pals.show(q.go); },

  // ---- 画面 ----
  row() { return this.ok ? `<button data-f="push" aria-pressed="${Pals.cur === 'push'}" class="${this.live ? 'on' : ''}"><span class="cic plus">!</span><span><b>通知</b><small>${this.live ? 'オン　閉じていても届きます' : 'オフ　閉じていても届くようにする'}</small></span></button>` : ''; },
  about() { return PUSHURL ? '<p>相手がゲームを閉じている間のメッセージや送金は、暗号化して通知サーバーに最長30日預けます。読めるのは、会話の相手だけです。</p>' : ''; },
  draw() {
    $('mhead').style.setProperty('--c', '#48dcf0'); $('mhead').innerHTML = `<span><b>通知</b><small>ゲームを閉じていても、メッセージ、送金、申請、招待が届きます</small></span>`; Pals.foot('push', '<p>お金はかかりません。</p>');
    const no = this.ios ? '<p><b>いまは Safari などのタブで開いているので、通知を出せません。</b></p><p>共有ボタンから「ホーム画面に追加」を選び、ホーム画面のアイコンから開いて、もう一度ここを押してください。</p>' : !this.can ? '<p>この端末では通知を使えません。iPhone は iOS 16.4 以上が必要です。</p>' : Notification.permission === 'denied' ? '<p><b>通知が止められています。</b></p><p>iPhone の「設定」→「通知」→「黄昏バレット」で「通知を許可」をオンにして、ゲームを開き直してください。</p>' : '';
    const h = no || (this.live ? `<button class="prq" data-pu="body" aria-pressed="${!!this.me.body}"><span>通知に中身（文や金額）を出す</span><em class="gck">${this.me.body ? '✓' : ''}</em></button><button class="go" data-pu="test">ためしに自分へ送る</button><button data-pu="off">通知をオフにする</button>` : '<p>オンにすると、メッセージ、遊びの誘い、送金、フレンド申請、グループの招待が、ロック画面に出ます。次の画面で「許可」を押してください。</p><button class="go" data-pu="on">通知をオンにする</button>') + (this.live ? '' : '<p>相手にも通知を出すには、相手の端末でも同じ設定が必要です。</p>');
    $('mlog').innerHTML = `<div class="padd">${h}<p class="pst" role="status">${this.msg}</p></div>`;
  },
  click(d) { if (d.f && d.f !== 'push') this.msg = ''; if (!d.pu) return false; ({ on: () => this.on(), off: () => this.off(), test: () => this.test(), body: () => { this.me.body = this.me.body ? 0 : 1; this.keep(); Pals.draw(); } })[d.pu]?.(); return true; },
};
