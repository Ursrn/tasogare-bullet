// アジト：旧払暁市の旧第三倉庫を、3人までの隠れ家にする。家具を置き、バイクを飾る。地図からも直接行ける
// 部屋は集会所と同じく上空に置き、倉庫の大扉か地図から暗転で移る
// 預かるサーバーがないので、決まりごとは署名で守る。アジトは持ち主の鍵（公開鍵の要約）で見分け、仲間の一覧は持ち主の署名、
// 置きものは持ち主か「模様替えできる人」の署名があるものだけを受けとる。版の数字が大きいほうが新しい。持ち主は替えられない
const BSROLE = { e: '模様替えもできる', v: '見るだけ' }, BSMAX = 40, BSBAY = 6;
const Base = {
  KEY: 'tasogare.base', on: false, X: 120, Y: 240, Z: 60, W: 26, D: 22, H: 7, light: 0xffe0b8, tab: 'men', bay: -1, bikes: [], asks: new Map(), inv: null, busyT: new Map(), from: null,
  get can() { return !!(crypto.subtle && this.s.pub); },

  // ---- 保存。key: 自分の鍵、own: 自分のアジト、join: 入れてもらったアジト ----
  load() { try { const r = JSON.parse(localStorage.getItem(this.KEY) || '{}'), h = v => v && this.okId(v.id) ? this.read(v) : null, o = { key: r.key && typeof r.key === 'object' ? r.key : null, pub: typeof r.pub === 'string' ? r.pub : '', own: h(r.own), join: h(r.join) }; return o; } catch (e) { return { key: null, pub: '', own: null, join: null }; } },
  get s() { return this._s ||= this.load(); }, save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); } catch (e) { this.say('保存できませんでした。端末の空きを確かめてください。'); } },
  okId(v) { return typeof v === 'string' && /^[0-9a-f]{32}$/.test(v); }, okPub(v) { return typeof v === 'string' && /^[A-Za-z0-9+/=]{88}$/.test(v); }, okV(v) { return Number.isInteger(v) && v >= 0 && v < 1e9; }, okSig(v) { return typeof v === 'string' && /^[A-Za-z0-9+/=]{0,88}$/.test(v); },
  // 届いたもの、保存したものを、知っている形にそろえる。r: 仲間の一覧、l: 置きもの
  read(o) {
    const r = o.r || {}, l = o.l || {}, n = (v, m) => clamp(Number.isFinite(v) ? Math.round(v) : 0, -m, m); if (!this.okV(r.v) || !this.okV(l.v) || !this.okSig(r.s) || !this.okSig(l.s)) return null;
    return { id: o.id, r: { v: r.v, o: this.okPub(r.o) ? r.o : '', n: Card.text(r.n, 12) || '名なしのアジト', on: Card.text(r.on, 12), m: (Array.isArray(r.m) ? r.m : []).filter(m => Array.isArray(m) && this.okPub(m[0]) && own(BSROLE, m[2])).slice(0, 2).map(m => [m[0], Card.text(m[1], 12), m[2]]), s: r.s }, l: { v: l.v, by: this.okPub(l.by) ? l.by : '', p: (Array.isArray(l.p) ? l.p : []).filter(p => Array.isArray(p) && typeof p[0] === 'string' && p[0].length < 16).slice(0, BSMAX).map(p => [p[0], n(p[1], 260), n(p[2], 220), p[3] & 3, clamp(p[4] | 0, 0, 2)]), b: Array.from({ length: BSBAY }, (_, i) => { const b = Array.isArray(l.b) && l.b[i]; return Array.isArray(b) && typeof b[0] === 'string' && b[0].length < 20 ? [b[0], Card.text(b[1], 12)] : 0; }), s: l.s } };
  },
  get cur() { return this.s.join || this.s.own; }, get hid() { return this.cur?.id || ''; }, get mine() { return !this.s.join; },
  get role() { return this.mine ? 'o' : this.cur.r.m.find(m => m[0] === this.s.pub)?.[2] || 'v'; }, get edit() { return this.role !== 'v'; },
  // 自分の席の番号。0: 持ち主、1から: 仲間。置いた人の印に使う
  get seat() { return this.mine ? 0 : this.cur.r.m.findIndex(m => m[0] === this.s.pub) + 1; },

  // ---- 鍵と署名 ----
  b64: b => btoa(String.fromCharCode(...new Uint8Array(b))), raw: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), ALG: { name: 'ECDSA', namedCurve: 'P-256' }, SGN: { name: 'ECDSA', hash: 'SHA-256' },
  async hash(p) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', this.raw(p)))].slice(0, 16).map(v => v.toString(16).padStart(2, '0')).join(''); },
  async init() {
    $('bstabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { this.tab = b.dataset.t; this.bay = -1; this.sure = ''; Sound.ui('uiTab'); this.draw(); } }; $('bsbox').onclick = e => this.click(e);
    const S = this.s; try { if (!crypto.subtle) throw 0; if (!S.key || !this.okPub(S.pub)) { const k = await crypto.subtle.generateKey(this.ALG, true, ['sign', 'verify']); S.key = await crypto.subtle.exportKey('jwk', k.privateKey); S.pub = this.b64(await crypto.subtle.exportKey('raw', k.publicKey)); S.own = null; } this.sk = await crypto.subtle.importKey('jwk', S.key, this.ALG, false, ['sign']); const id = await this.hash(S.pub); if (S.own && S.own.id !== id) S.own.id = id; } catch (e) { S.pub = ''; }
    if (!S.own) { S.own = this.read({ id: S.pub ? await this.hash(S.pub) : '0'.repeat(32), r: { v: 1, o: S.pub, n: `${Card.mine().n}のアジト`.length > 12 ? '黄昏のアジト' : `${Card.mine().n}のアジト`, on: Card.mine().n, m: [], s: '' }, l: { v: 1, by: S.pub, p: [['sofa', 60, -40, 0, 0], ['low', 60, -6, 0, 0], ['drumt', 150, -40, 0, 0]], b: [], s: '' } }); await this.sign(S.own); } this.save();
  },
  rt(h) { return JSON.stringify(['R', h.id, h.r.v, h.r.o, h.r.n, h.r.on, h.r.m]); }, lt(h, l = h.l) { return JSON.stringify(['L', h.id, l.v, l.by, l.p, l.b]); },
  async seal(t) { return this.sk ? this.b64(await crypto.subtle.sign(this.SGN, this.sk, new TextEncoder().encode(t))) : ''; },
  async check(pub, sig, t) { try { const k = await crypto.subtle.importKey('raw', this.raw(pub), this.ALG, false, ['verify']); return await crypto.subtle.verify(this.SGN, k, this.raw(sig), new TextEncoder().encode(t)); } catch (e) { return false; } },
  async sign(h, w = 'rl') { if (w.includes('r')) h.r.s = await this.seal(this.rt(h)); if (w.includes('l')) { h.l.by = this.s.pub; h.l.s = await this.seal(this.lt(h)); } },
  // 直したものに署名し、保存して、いる人へ配る。続けて直しても順番に行う
  put(w, f) { return this.jobs = (this.jobs || Promise.resolve()).then(async () => { const h = this.cur; if (w.includes('r') && !this.mine) return; if (!this.edit) return; f(h); if (w.includes('r')) h.r.v++; if (w.includes('l')) h.l.v++; await this.sign(h, w); this.save(); this.give(); this.shown(); }).catch(() => {}); },

  // ---- やりとり ----
  pack(h) { return [h.id, h.r, h.l]; }, give() { const h = this.cur; for (const m of Coop.L) if (m.bh === h.id) Coop.to(m, 'bs', ['dt', ...this.pack(h)]); this.hello(); },
  hello(m) { const h = this.cur; if (!h || !this.can || !Coop.on) return; const d = ['hi', h.id, h.r.v, h.l.v, this.deco.open1 ? 1 : 0]; m ? Coop.to(m, 'bs', d) : Coop.cast('bs', d); this.hiT = performance.now() + 4000; },
  heard(d, m) {
    if (!Array.isArray(d) || !this.okId(d[1]) || !this.cur || !this.can) return; const k = d[0], id = d[1], h = this.cur;
    if (k === 'hi') { const first = !m.bh; m.bh = id; d[4] ? this.busyT.set(m, performance.now() + 9000) : this.busyT.delete(m); if (first) this.hello(m); const o = id === h.id ? h : this.s.own?.id === id ? this.s.own : null; if (o && (d[2] < o.r.v || d[3] < o.l.v) && this.okV(d[2]) && this.okV(d[3])) Coop.to(m, 'bs', ['dt', ...this.pack(o)]); return; }
    if (k === 'dt') { this.jobs = (this.jobs || Promise.resolve()).then(() => this.take(id, d[2], d[3])).catch(() => {}); return; }
    if (k === 'iv') { if (this.inv || this.s.join || id === this.s.own.id) return; const o = this.read({ id, r: d[2], l: d[3] }); if (!o) return; this.valid(o).then(ok => { if (!ok || this.inv) return; this.inv = { o, m, role: own(BSROLE, d[4]) ? d[4] : 'v' }; Sound.play('chime', { vol: .5 }); if (Link.is(G.state)) Link.say(`${m.card.n}がアジトに誘っています。街に戻ると答えられます。`); Offer.ask({ title: `${m.card.n}がアジトに誘っている`, text: `「${o.r.n}」　${BSROLE[this.inv.role]}`, no: 'やめておく', yes: '仲間になる', sec: 40, f: y => this.reply(y) }); if (G.state === 'base') this.draw(); }); return; }
    // 持ち主だけが受けとる：誘いへの返事と、抜ける知らせ
    const q = this.asks.get(m.key), O = this.s.own; if (id !== O.id) return; if (k === 'no' && q) { this.asks.delete(m.key); G.feed(`${m.card.n}は、アジトの誘いを見送った`); this.shown(); } if (k === 'ok' && q && this.okPub(d[2]) && d[2] !== this.s.pub && this.mine) { this.asks.delete(m.key); this.put('r', h => { if (h.r.m.some(p => p[0] === d[2]) || h.r.m.length > 1) return; h.r.m.push([d[2], m.card.n, q]); G.banner(`${m.card.n}が仲間になった`, `${h.r.n}　${h.r.m.length + 1}人`); Sound.play('rare', { vol: .5 }); }).then(() => Coop.to(m, 'bs', ['dt', ...this.pack(O)])); }
    if (k === 'by' && this.okPub(d[2]) && this.okSig(d[3]) && this.mine && O.r.m.some(p => p[0] === d[2])) this.check(d[2], d[3], 'by' + id).then(ok => { if (ok) { G.feed(`${m.card.n}がアジトを抜けた`); this.expel(d[2]); } });
  },
  // 署名が正しいか
  async valid(o) { const R = o.r, L = o.l; return !!R.o && await this.hash(R.o) === o.id && (L.by === R.o || R.m.some(m => m[0] === L.by && m[2] === 'e')) && await this.check(R.o, R.s, this.rt(o)) && await this.check(L.by, L.s, this.lt(o)); },
  async take(id, r, l) {
    const S = this.s, h = S.join?.id === id ? S.join : S.own?.id === id ? S.own : null, w = this.wait?.id === id ? this.wait : null; if (!h && !w) return; const o = this.read({ id, r, l }); if (!o) return; const R = o.r, me = R.m.find(m => m[0] === S.pub), ok = !!R.o && await this.hash(R.o) === id && await this.check(R.o, R.s, this.rt(o)); if (!ok) return;
    if (w) { if (!me || !await this.valid(o)) return; this.wait = null; S.join = o; this.save(); this.moved(); G.banner('アジトの仲間になった', o.r.n); Sound.play('rare', { vol: .5 }); this.hello(); return; }
    let ch = 0; if (R.v > h.r.v) { if (h === S.join && !me) { S.join = null; this.save(); this.moved(); return G.banner('アジトの仲間から外れた', '自分のアジトに戻った'); } h.r = R; ch = 1; } const L = o.l; if ((L.v > h.l.v || (L.v === h.l.v && L.s > h.l.s)) && (L.by === h.r.o || h.r.m.some(m => m[0] === L.by && m[2] === 'e')) && await this.check(L.by, L.s, this.lt(h, L))) { h.l = L; ch = 1; } if (ch) { this.save(); this.shown(); }
  },
  // 別のアジトの人になった。中にいれば、新しいほうへ入り直す
  moved() { this.sure = ''; if (this.deco.open1) this.deco.drop(); if (G.state === 'base' || G.state === 'deco') { Home.street = false; Roam.back(); } if (this.on && !G.fading) G.fade(() => { if (this.on) this.seatIn(); }); else this.later = this.on; },
  shown() { if (this.g) this.fill(); if (G.state === 'base') this.draw(); },
  reply(y) { const v = this.inv; if (!v) return; this.inv = null; Coop.to(v.m, 'bs', [y ? 'ok' : 'no', v.o.id, this.s.pub]); if (y) this.wait = { id: v.o.id }; if (G.state === 'base') this.draw(); },
  invite(m, role) { if (!this.mine || !this.can || this.cur.r.m.length > 1) return; this.asks.set(m.key, role); Coop.to(m, 'bs', ['iv', ...this.pack(this.cur), role]); this.say(`${m.card.n}を誘いました。返事を待っています。`); },
  expel(p) { const i = this.cur.r.m.findIndex(m => m[0] === p) + 1; if (!i || !this.mine) return; const n = this.cur.r.m[i - 1][1]; return this.put('rl', h => { h.r.m.splice(i - 1, 1); h.l.p = h.l.p.filter(q => q[4] !== i).map(q => [q[0], q[1], q[2], q[3], q[4] > i ? q[4] - 1 : q[4]]); h.l.b = h.l.b.map(b => b && b[1] === n ? 0 : b); }); },
  async quitTeam() { const h = this.s.join; if (!h) return; const s = await this.seal('by' + h.id); Coop.cast('bs', ['by', h.id, this.s.pub, s]); this.s.join = null; this.save(); this.moved(); G.banner('アジトを抜けた', '自分のアジトに戻った'); this.hello(); },
  say(t) { this.note = t; if (G.state === 'base') this.draw(); },
  // 模様替えをしている人
  editing() { const n = performance.now(); for (const [m, t] of this.busyT) if (t > n && Coop.L.includes(m) && m.bh === this.hid) return m; return null; },

  // ---- 部屋 ----
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), b = new Builder(), { X, Y, Z, W, D, H } = this, x0 = X - W / 2, x1 = X + W / 2, z0 = Z - D / 2, z1 = Z + D / 2, k = new THREE.Color(this.light).multiplyScalar(1.7), C = c => new THREE.Color(c).multiply(k), A = (m, x, y, z, w, h, d, c, ry = 0) => b.add(m, Box(w, h, d), xf(x, Y + y, z, 0, ry), m === 'lit' ? c : C(c)), P = (m, geo, x, y, z, c) => b.add(m, geo, xf(x, Y + y, z), m === 'lit' ? c : C(c)), sol = (a, y0, c, d, y1, e, s = 'metal') => World.solid(a, Y + y0, c, d, Y + y1, e, s);
    sol(x0 - .4, -.4, z0 - .4, x1 + .4, 0, z1 + .4, 'concrete'); sol(x0 - .4, H, z0 - .4, x1 + .4, H + .4, z1 + .4); sol(x0 - .4, 0, z0, x0, H, z1); sol(x1, 0, z0, x1 + .4, H, z1); sol(x0, 0, z0 - .4, x1, H, z0); sol(x0, 0, z1, x1, H, z1 + .4);
    // 床。左はバイクを並べる黒い床、右はくつろぐ板の間
    A('concrete', X - 9.6, -.05, Z, 6.8, .1, D, 0x3a363c); A('concrete', X + 3.4, -.05, Z, 19.2, .1, D, 0x6a625e); for (let i = 0; i < 9; i++) A('wood', X + 4.4, .012, Z - 7.6 + i * 1.5, 15, .02, 1.46, i % 2 ? 0x8a5c40 : 0x7a5038); A('lit', X - 6.15, .015, Z, .08, .02, D - .6, 0xff9a30);
    // 波板の壁、鉄骨、梁、高窓
    for (const s of [-1, 1]) { A('corr', X + s * (W / 2 + .06), H / 2, Z, .12, H, D, 0x6a5a50); A('concrete', X + s * (W / 2 - .08), .5, Z, .16, 1, D, 0x5a5250); } for (const s of [-1, 1]) { A('corr', X, H / 2, Z + s * (D / 2 + .06), W, H, .12, 0x6a5a50); A('concrete', X, .5, Z + s * (D / 2 - .08), W, 1, .16, 0x5a5250); } A('metal', X, H + .06, Z, W, .12, D, 0x2c282c);
    for (let i = 0; i < 5; i++) { const z = z0 + .3 + i * (D - .6) / 4; for (const s of [-1, 1]) A('metal', X + s * (W / 2 - .22), H / 2, z, .28, H, .28, 0x3c3438); A('metal', X, H - .5, z, W, .3, .2, 0x3c3438); for (let q = 0; q < 8; q++) b.add('metal', Box(.07, .07, 1.9), xf(x0 + 1.7 + q * 3.25, Y + H - .95, z, 0, Math.PI / 2, q % 2 ? .5 : -.5), C(0x4a4044)); A('metal', X, H - 1.4, z, W, .14, .14, 0x3c3438); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = z0 + 2.9 + i * 5.35; A('lit', X + s * (W / 2 - .02), 5, z, .05, 1.3, 3.6, s < 0 ? 0xe07a48 : 0x8a5aa8); for (const q of [-1.2, 0, 1.2]) A('metal', X + s * (W / 2 - .06), 5, z + q, .06, 1.3, .07, 0x2a2428); A('metal', X + s * (W / 2 - .06), 5, z, .06, .07, 3.6, 0x2a2428); }
    // 吊り下げの灯り
    for (const x of [-9.6, .5, 8]) for (const z of [-6, 0, 6]) { P('metal', Cyl(.015, .015, 1.7, 5), X + x, H - 1.4, Z + z, 0x1a181c); P('metal', new THREE.ConeGeometry(.52, .34, 20, 1, true), X + x, H - 2.35, Z + z, 0x2f4a48); P('lit', new THREE.SphereGeometry(.17, 12, 8), X + x, H - 2.46, Z + z, 0xffdca0); }
    // バイクを飾る所。番号と光る枠
    for (let i = 0; i < BSBAY; i++) { const p = this.spotAt(i); A('concrete', p.x, .02, p.z, 3.2, .04, 2.3, 0x24222a); for (const s of [-1, 1]) { A('lit', p.x, .045, p.z + s * 1.12, 3.2, .02, .05, 0x40d8ff); A('lit', p.x + s * 1.6, .045, p.z, .05, .02, 2.24, 0x40d8ff); } A('metal', x0 + .3, 2.05, p.z, .1, .9, 1.7, 0x2a262c); A('lit', x0 + .36, 2.55, p.z, .03, .04, 1.7, 0x40d8ff); }
    // 奥の壁：管理の机とレースの掲示板
    const zb = z0 + .7; A('metal', X - .5, .39, zb, 2.6, .74, .8, 0x35505a); A('wood', X - .5, .79, zb, 2.8, .07, .95, 0x7a4a2c); A('cloth', X - 1.2, .84, zb, .5, .03, .36, 0xf4ecd8); A('metal', X + .2, 1.08, zb - .1, .7, .44, .06, 0x1c1a22); A('lit', X + .2, 1.08, zb - .06, .62, .36, .02, 0x38c8b0); sol(X - 1.9, 0, z0, X + .9, .84, zb + .5); for (let i = 0; i < 3; i++) A('metal', X - .5, 1.9 + i * .01, z0 + .1, 2.8, 1.5, .05, 0x2a262c);
    A('wood', X + 5.5, 2.1, z0 + .14, 4.4, 2.3, .1, 0x5a3626); A('lit', X + 5.5, 3.32, z0 + .2, 4.4, .05, .06, 0xffd23c); for (let i = 0; i < 4; i++) { const x = X + 3.95 + i * 1.03; A('cloth', x, 1.75, z0 + .21, .88, 1.05, .02, 0x14121e); RACES[i] && this.track(b, RACES[i], x, Y + 1.8, z0 + .24); } for (let i = 0; i < 9; i++) A('cloth', X + 3.6 + i * .48, 1.02, z0 + .22, .24, .12, .02, i % 2 ? 0xf0ece4 : 0x1a1820);
    // 右の壁：作業台、工具、寝床
    A('metal', x1 - .7, .42, Z - 5.4, .9, .8, 3.4, 0x8a3a2a); A('wood', x1 - .7, .86, Z - 5.4, 1, .08, 3.6, 0x6a4028); sol(x1 - 1.25, 0, Z - 7.2, x1, .9, Z - 3.6); A('metal', x1 - .2, 2, Z - 5.4, .08, 1.5, 3.4, 0x2f3a40); for (let i = 0; i < 9; i++) A('metal', x1 - .27, 1.6 + (i % 3) * .42, Z - 6.7 + i * .33, .05, .3 + (i % 4) * .05, .07, [0xc8ccd4, 0xd8a83a, 0xc83a2a][i % 3]); for (const [z, c] of [[-6.4, 0xd8a83a], [-4.7, 0x2a6a7a]]) A('metal', x1 - .7, 1.02, Z + z, .5, .24, .6, c);
    A('metal', x1 - 1.25, .3, Z + 6.6, 2.1, .1, 1.25, 0x2a262c); A('cloth', x1 - 1.25, .45, Z + 6.6, 2, .22, 1.15, 0xd8ccb8); A('cloth', x1 - 1.6, .58, Z + 6.6, 1.3, .08, 1.18, 0x2f6a78); A('cloth', x1 - .55, .62, Z + 6.6, .42, .14, .8, 0xf4f0e8); for (const s of [-1, 1]) for (const q of [-1, 1]) A('metal', x1 - 1.25 + s * .95, .14, Z + 6.6 + q * .55, .08, .28, .08, 0x2a262c); sol(x1 - 2.35, 0, Z + 5.95, x1, .6, Z + 7.25, 'cloth');
    // 模様替えの箱、積んだ木箱、ドラム缶
    A('wood', x1 - .8, .36, Z + 1.4, .9, .7, 1.3, 0x8a5c34); A('metal', x1 - .8, .72, Z + 1.4, .94, .05, 1.34, 0xd8a83a); A('metal', x1 - 1.27, .4, Z + 1.4, .03, .2, .3, 0xd8a83a); sol(x1 - 1.3, 0, Z + .7, x1, .76, Z + 2.1, 'wood'); for (const [x, y, z, c] of [[x1 - 1, .5, z1 - 1, 0x7a5a3a], [x1 - 2.1, .5, z1 - .9, 0x6a4c30], [x1 - 1.4, 1.5, z1 - 1, 0x84603c]]) A('wood', x, y, z, 1, 1, 1, c, y > 1 ? .2 : 0); sol(x1 - 2.65, 0, z1 - 1.5, x1, 2, z1, 'wood');
    // 出口の大扉
    A('metal', X, 2.6, z1 - .1, 6.4, .35, .3, 0x2a262c); for (const s of [-1, 1]) { A('corr', X + s * 1.55, 1.22, z1 - .1, 3, 2.44, .1, 0x9a5434); A('metal', X + s * .14, 1.2, z1 - .18, .06, .5, .08, 0xd8b050); } A('lit', X, 2.48, z1 - .2, 6.2, .05, .06, 0x38ffd0);
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = q !== 'lit'; m.receiveShadow = true; g.add(m); }
    const at = (t, w, h, x, y, z, ry, c) => Range.board(t, w, h, x, Y + y, z, ry, g, c), T = (L, w, h, bg, fg) => Range.text(L, w, h, bg, fg); at(T([['バイクレース', 46, 58]], 420, 92, '', '#ffd23c'), 2.6, .57, X + 5.5, 2.82, z0 + .22, 0, 1.3); at(T([['外へ', 46, 56]], 200, 88, '#0f3a34', '#b8fff0'), .8, .35, X, 3.05, z1 - .1, Math.PI, 1.3); at(T([['管理', 40, 46], ['仲間・権限・名前', 90, 24]], 260, 120, '#1a2a30', '#8ff0dc'), 1.2, .55, X - .5, 2.1, z0 + .16, 0, 1.2); this.plates = Array.from({ length: BSBAY }, (_, i) => { const p = this.spotAt(i); return at(T([['', 40, 40]], 340, 180, '', '#fff'), 1.6, .85, x0 + .37, 2.05, p.z, Math.PI / 2, 1.15); });
    this.name = at(T([['', 40, 40]], 64, 64, '', '#fff'), 7.4, 1.16, X + 1, 4.7, z0 + .2, 0, 1.9); G.scene.add(g); const R = this.room; R.x0 = x0; R.x1 = x1; R.z0 = z0; R.z1 = z1; this.deco.start0();
  },
  room: { id: 'base', name: 'アジト', x: 120, z: 60, y0: 240, light: 0xffe0b8 }, here() { return this.on ? this.room : null; }, spotAt(i) { return { x: this.X - 10.2, z: this.Z - 8.6 + i * 3.25 }; },
  // 掲示板に、コースの形を光る線で描く
  track(b, c, x, y, z) { const xs = c.P.map(p => p[0]), zs = c.P.map(p => p[1]), a = Math.min(...xs), d = Math.min(...zs), w = Math.max(...xs) - a, h = Math.max(...zs) - d, k = .7 / Math.max(w, h), q = c.P.map(p => [x + (p[0] - a - w / 2) * k, y - (p[1] - d - h / 2) * k]); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; b.add('lit', Box(Math.abs(n[0] - p[0]) + .035, Math.abs(n[1] - p[1]) + .035, .02), xf((p[0] + n[0]) / 2, (p[1] + n[1]) / 2, z), new THREE.Color(c.col).getHex()); }); },
  // 名前、家具、バイクを、いまの内容に合わせる
  fill() {
    if (!this.g || !this.on) return; const h = this.cur, L = h.l; if (this.nm !== h.r.n) { this.nm = h.r.n; const t = Range.text([[h.r.n, 56, Math.min(84, 960 / [...h.r.n].length)]], 1024, 160, '', '#ff7ab8'); this.name.material.map.dispose(); this.name.material.map = t; this.name.scale.y = 1; }
    if (!this.deco.open1) this.deco.read(L.p); const max = Lite.on || G.opt.gfx < 0 ? 3 : BSBAY; L.b.forEach((q, i) => {
      const o = this.bikes[i], id = q && own(ITEM, q[0]) && ITEM[q[0]].slot === 'bike' ? q[0] : '', t = id + '/' + (q ? q[1] : ''); if (o?.t === t) return; if (o) { if (o.g) { this.g.remove(o.g); Rig.drop(o.g.rig); o.g.rig?.free?.(); } if (o.sol) World.unsolid(o.sol); } const n = this.bikes[i] = { t, id }, p = this.spotAt(i), pl = this.plates[i], K = id && ITEM[id]; pl.material.map.dispose(); pl.material.map = Range.text(K ? [[K.name, 62, Math.min(50, 310 / [...K.name].length)], [q[1], 128, 30, '#9fdcf0']] : [[`${i + 1}`, 74, 88, '#4a6a78'], ['空き', 148, 28, '#6a8a98']], 340, 180, '', '#ffffff');
      if (!id) return; n.sol = World.solid(p.x - 1.1, this.Y, p.z - .42, p.x + 1.1, this.Y + 1, p.z + .42, 'metal'); if (this.bikes.filter(b => b?.g).length >= max) return; const m = n.g = Car.make(id, CARS[id].col); m.position.set(p.x, this.Y + .04, p.z); m.rotation.y = -RAD90 - .16; this.g.add(m);
    });
  },
  empty() { this.bikes.forEach(o => { if (o?.g) { this.g.remove(o.g); Rig.drop(o.g.rig); o.g.rig?.free?.(); } if (o?.sol) World.unsolid(o.sol); }); this.bikes = []; },

  // ---- 出入り ----
  // 地図から行けない理由。行けるなら空
  no() { return !this.cur ? 'アジトの用意ができるまで待ってください' : this.on ? 'いまアジトにいます' : Link.mid ? '依頼中は移動できません' : Race.on ? 'レース中は移動できません' : Heat.on ? '追われている間は移動できません' : Roam.locked() ? '戦闘エリアの中では移動できません' : Roam.job?.limit ? '急ぎの仕事を終えてから' : ['f_ruin', 'f_seal', 'f_under'].includes(Fz.key) ? 'ここからは、決まった道で出てから' : Duo.out ? '仲間の依頼が終わってから' : ''; },
  // via: 1なら地図や仲間のところから。出るときは、来た場所へ戻る
  enter(via) {
    const no = this.no(); if (no || G.fading) { if (no) { G.feed(no); Sound.play('dry', { vol: .5 }); } return; } if (G.state !== 'play') { Home.street = false; if (Roam.on) Roam.back(); else Roam.start(true); } Sound.play(via ? 'train' : 'fclank', { vol: .5 });
    G.fade(() => { if (!Roam.on || this.no()) return; const P = G.player, q = Roam.at; this.from = !via ? null : !Coop.place && Math.abs(P.p.y) < 1 && !G.rider && !City.here && !Term.fl ? { x: P.p.x, z: P.p.z, yaw: P.yaw } : { x: q.x, z: q.z, yaw: q.yaw }; this.go(via); });
  },
  go(quiet) {
    this.build(); Offer.hide(); Heat.reset(); Arena.clear(); Roam.fight = 0; for (const t of TURF) t.live = false; for (const e of G.enemies) { e.alive = false; e.root.visible = false; if (e.tip) e.tip.visible = false; } Range.out(); Hall.out(); this.on = false; this.seatIn(); Life.stat('base');
    if (!Life.n('basehi')) { Life.stat('basehi'); G.banner(this.cur.r.n, '家具を置き、バイクを飾れる。仲間は管理の机から'); } else if (!quiet) G.banner(this.cur.r.n, '');
  },
  seatIn() { const s = [0, -1.1, 1.1, 0][Math.max(0, Coop.no)] || 0; Roam.place({ x: this.X + s, y: this.Y, z: this.Z + this.D / 2 - 2, yaw: 0 }); G.player.v.set(0, 0, 0); Aim.t = null; Folk.hide(); Traffic.clear(); this.on = true; this.nm = ''; this.g.visible = true; Range.veil(false); G.safe = true; G.input.fire = G.input.ads = false; document.body.classList.add('safe', 'basing'); const z = $('zone'); z.textContent = 'アジト'; z.classList.remove('hot'); $('mark').hidden = $('dist').hidden = true; this.fill(); this.hello(); },
  leave() { if (!this.on || G.fading) return; Sound.play('fclank', { vol: .4 }); G.fade(() => this.out()); },
  // 出る。quiet は、このあと別の場所へ移るとき
  out(quiet) { if (!this.on) return; const f = this.from; this.quit(); if (quiet) return; Roam.arrive(f || { x: DEPOT.door.x, z: DEPOT.door.z + 3, yaw: Math.PI }); Roam.zone(0); },
  quit() { if (!this.on) return; this.on = false; if (this.deco.open1) this.deco.drop(); this.empty(); this.deco.clear(); this.g.visible = false; Range.veil(true); document.body.classList.remove('basing'); Roam.armed = null; Roam.show(null); },

  // ---- 部屋の中 ----
  spots() {
    const P = G.player.p, { X, Z, W, D } = this, n = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r; if (n(X, Z + D / 2 - .8, 1.5)) return { id: 'bsout', act: 'bsout', label: this.from ? '来た場所へ戻る' : 'スラムへ出る' }; if (n(X - .5, Z - D / 2 + 1.7, 1.7)) return { id: 'bsadm', act: 'bsadm', label: 'アジトの管理' }; if (n(X + 5.5, Z - D / 2 + 1, 2.4)) return { id: 'bsrace', act: 'rcopen', label: 'バイクレース' }; if (n(X + W / 2 - 1.7, Z - 5.4, 1.9)) return { id: 'locker', act: 'gear', label: '装備を替える' }; if (n(X + W / 2 - 2.4, Z + 6.6, 1.5)) return { id: 'bed', act: 'rest', label: '休む' };
    if (n(X + W / 2 - 1.6, Z + 1.4, 1.5)) { const e = this.editing(); return e ? { id: 'bsd1', act: 'closed', label: `${e.card.n}が模様替え中` } : this.edit ? { id: 'bsdeco', act: 'bsdeco', label: '模様替えをする' } : { id: 'bsd0', act: 'closed', label: '模様替えは、許された人だけ' }; }
    for (let i = 0; i < BSBAY; i++) { const p = this.spotAt(i), q = this.bikes[i]; if (Math.abs(P.x - p.x) < 2.6 && Math.abs(P.z - p.z) < 1.5) return q?.id ? { id: 'bsb' + i + q.t, act: 'bsbike', i, label: `${ITEM[q.id].name}を見る` } : this.edit ? { id: 'bse' + i, act: 'bsbike', i, label: 'バイクを飾る' } : null; } return null;
  },
  tick(dt) { Enter.tick(dt); Radio.tick(dt); Link.tick(dt); Roam.show(this.spots()); Music.play('home'); G.wave = 0; if (this.later) { this.later = 0; this.seatIn(); } this.bikes.forEach(b => b?.g?.rig?.tick?.(dt, { on: 1 })); },
  goal() { return 'アジトでひと休み'; },

  // ---- 管理の画面 ----
  open(tab = 'men', bay = -1) { this.tab = tab; this.bay = bay; this.note = this.sure = ''; Home.street = true; G.go('base'); this.draw(); },
  draw() {
    const h = this.cur, R = h.r, me = this.s.pub, y = $('bsbox').scrollTop; $('bstabs').innerHTML = [['men', '仲間と権限'], ['bike', 'バイクの展示']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === this.tab}">${t}</button>`).join(''); const nt = this.note ? `<p class="bsn" role="status">${this.note}</p>` : '';
    if (this.tab === 'bike') {
      const i = this.bay, q = h.l.b[i], K = q && own(ITEM, q[0]) && ITEM[q[0]]; if (i < 0) { $('bsbox').innerHTML = `${nt}<div class="bsbays">${h.l.b.map((b, i) => { const k = b && own(ITEM, b[0]) && ITEM[b[0]]; return `<button data-bay="${i}"><i class="num">${i + 1}</i>${k ? `<img src="${Car.icon(k.id)}" alt=""><b>${k.name}</b><small>${b[1]}</small>` : '<b>空き</b><small>飾る</small>'}</button>`; }).join('')}</div>`; return; }
      const mineB = [ITEM[BIKES[0].id], ...BIKES.filter(k => k.star && Bike.has(k.id))]; $('bsbox').innerHTML = `${nt}<div class="bsone"><h3><i class="num">${i + 1}</i>${K ? `${K.name}<small>${q[1]}が飾った</small>` : 'まだ空いています'}</h3>${K ? `<p>${K.text || ''}</p><div class="row">${Bike.has(q[0]) ? `<button data-b="ride" class="go" ${Bike.id === q[0] ? 'disabled' : ''}>${Bike.id === q[0] ? 'いま乗っているバイク' : 'このバイクに乗りかえる'}</button>` : ''}${this.edit ? '<button data-b="take">片づける</button>' : ''}</div>` : ''}${this.edit ? `<h4>自分のバイクを飾る</h4><div class="bslist">${mineB.filter((k, n, L) => L.indexOf(k) === n).map(k => `<button data-k="${k.id}" aria-pressed="${q && q[0] === k.id && q[1] === Card.mine().n}"><img src="${Car.icon(k.id)}" alt=""><b>${k.name}</b></button>`).join('')}</div>` : '<p>飾りかえられるのは、管理者が許した人です。</p>'}<button data-b="all">ほかの場所</button></div>`; return;
    }
    const near = pub => Coop.L.find(m => m.bh === h.id && m.card.n === pub[1]), row = (n, t, on, b = '') => `<li class="${on ? 'on' : ''}"><b>${n}</b><span>${t}</span>${b}</li>`, free = this.mine ? Coop.L.filter(m => m.bh !== h.id) : [], full = R.m.length > 1;
    $('bsbox').innerHTML = `${nt}${this.inv ? `<div class="rcinv"><p><b>${this.inv.m.card.n}</b>が誘っています<small>「${this.inv.o.r.n}」　${BSROLE[this.inv.role]}</small></p><button data-b="yes" class="go">仲間になる</button><button data-b="nope">やめておく</button></div>` : ''}
      <div class="bshead"><label><small>アジトの名前</small><input id="bsname" maxlength="12" value="${R.n}" ${this.mine ? '' : 'disabled'} autocomplete="off"></label>${this.mine ? '<button data-b="name">名前を変える</button>' : ''}</div>
      <ul class="bsmen">${row(this.mine ? `${Card.mine().n}（自分）` : R.on, '管理者', this.mine || Coop.L.some(m => m.bh === h.id && m.card.n === R.on))}${R.m.map((m, i) => row(m[0] === me ? `${Card.mine().n}（自分）` : m[1], BSROLE[m[2]], m[0] === me || near(m), this.mine ? `<button data-b="role" data-i="${i}">${m[2] === 'e' ? '見るだけにする' : '模様替えを許す'}</button><button data-b="out" data-i="${i}" class="${this.sure === 'out' + i ? 'sure' : ''}">${this.sure === 'out' + i ? 'もう一度押すと外す' : '外す'}</button>` : '')).join('')}</ul>
      ${this.mine ? `<h4>仲間を誘う　<small>管理者をふくめて3人まで</small></h4>${!this.can ? '<p>この端末では、ほかの人と共有できません。ひとりでは使えます。</p>' : full ? '<p>3人そろっています。</p>' : free.length ? `<ul class="bsmen">${free.map(m => { const w = this.asks.has(m.key); return row(m.card.n, w ? '返事を待っています' : '同じ部屋にいます', true, `<button data-b="ask" data-n="${Coop.L.indexOf(m)}" class="go">${w ? 'もう一度誘う' : '誘う'}</button>`); }).join('')}</ul>` : '<p>LINK≡ の「友達と遊ぶ」で同じ部屋に入ると、ここから誘えます。</p>'}` : `<button data-b="bye" class="${this.sure === 'bye' ? 'sure' : ''}">${this.sure === 'bye' ? 'もう一度押すと抜ける' : 'このアジトを抜けて、自分のアジトへ戻る'}</button>`}
      <p class="bsf">家具とバイクを変えられるのは、管理者と「模様替えもできる」仲間だけです。管理者は、ほかの人に替えられません。変えた内容は、同じ部屋にいるときに伝わります。</p>`; $('bsbox').scrollTop = y;
  },
  click(e) {
    const t = e.target.closest('button')?.dataset; if (!t) return; if (t.bay) { this.bay = +t.bay; Sound.ui('uiTab'); return this.draw(); } const i = this.bay, n = Card.mine().n, b = t.b, R = this.cur.r;
    if (t.k && this.edit && Bike.has(t.k)) { Sound.play('bolt', { vol: .5 }); return this.put('l', h => { h.l.b = h.l.b.map((q, j) => j === i ? [t.k, n] : q && q[0] === t.k && q[1] === n ? 0 : q); }); } if (b === 'take') return this.put('l', h => { h.l.b[i] = 0; }); if (b === 'ride') { Bike.ride(this.cur.l.b[i][0]); return this.draw(); } if (b === 'all') { this.bay = -1; return this.draw(); }
    if (b === 'yes' || b === 'nope') { Offer.hide(); return this.reply(b === 'yes'); } if (b === 'name') { const v = Card.text($('bsname').value, 12); if (!v) return this.say('名前を入れてください。'); this.note = '名前を変えました。'; return this.put('r', h => { h.r.n = v; h.r.on = n; }); } if (b === 'ask') { const m = Coop.L[t.n]; return m && this.invite(m, 'e'); }
    const again = k => { if (this.sure === k) { this.sure = ''; return true; } this.sure = k; Sound.ui('uiTap'); this.draw(); }; if (b === 'role') return this.put('rl', h => { const m = h.r.m[t.i]; if (m) m[2] = m[2] === 'e' ? 'v' : 'e'; }); if (b === 'out') return again('out' + t.i) && this.expel(R.m[t.i][0]); if (b === 'bye' && again('bye')) return this.quitTeam();
  },
};
// 模様替え。セーフハウスのしくみを、広い床と、仲間と共有する置きもので使う。置けるのは自分が持っている家具で、部屋から減らない
Base.deco = {
  __proto__: Deco, sols: [], meshes: [], sel: -1, room: Base.room, Y: Base.Y, DOOR: [-1.8, 1.8, 3], title: ['HIDEOUT', '模様替え'], reach: 13, open1: false, work: [], light: new THREE.Color(Base.light).multiplyScalar(1.7),
  get s() { return { own: Hunter.s.room?.own || Deco.s.own, put: this.work }; },
  start0() { this.root = new THREE.Group(); G.scene.add(this.root); const R = this.room; this.fixed = World.boxes.filter(b => b.y1 > this.Y + .1 && b.y0 < this.Y + 2 && b.x1 > R.x0 && b.x0 < R.x1 && b.z1 > R.z0 && b.z0 < R.z1); },
  read(L) { this.work = L.filter(p => own(FURN, p[0])).map(p => ({ id: p[0], x: p[1] / 20, z: p[2] / 20, r: p[3], b: p[4] })); this.lay(); },
  clear() { for (const b of this.sols) World.unsolid(b); this.sols = []; this.meshes = []; this.root.clear(); },
  left(id) { return (this.s.own[id] || 0) - this.work.filter(p => p.id === id && p.b === Base.seat).length; },
  ok(p, i) { return p.x - this.size(p)[0] > -5.9 && Deco.ok.call(this, p, i); },
  put(id) { if (this.work.length >= BSMAX) { this.note = `置けるのは${BSMAX}個までです。`; return this.draw(); } const n = this.work.length; Deco.put.call(this, id); if (this.work.length > n) this.work[n].b = Base.seat; },
  open() { if (!Base.on || !Base.edit || Base.editing()) return; Deco._now = this; this.open1 = true; Base.hello(); Deco.open.call(this); },
  drop() { this.open1 = false; if (this.ring) this.ring.visible = false; },
  close() { this.drop(); const L = this.work.map(p => [p.id, Math.round(p.x * 20), Math.round(p.z * 20), p.r, p.b || 0]); Base.put('l', h => { h.l.p = L; }); this.lay(); const P = G.player.p; for (const b of this.sols) if (P.x > b.x0 - .35 && P.x < b.x1 + .35 && P.z > b.z0 - .35 && P.z < b.z1 + .35) { P.x = this.room.x; P.z = this.room.z1 - 2; } },
};
Duo.on.bs = (d, m) => Base.heard(d, m);
{ const f = Coop.tick; Coop.tick = function (dt) { f.call(this, dt); if (Coop.on && performance.now() > (Base.hiT || 0)) Base.hello(); }; }
Object.assign(Roam.DO, { fdepot: () => Base.enter(), bsout: () => Base.leave(), bsadm: () => Base.open('men'), bsdeco: () => Base.deco.open(), bsbike: s => Base.open('bike', s.i) });
Object.assign(Roam.ACT, { fdepot: 'M3 21V9l9-5 9 5v12M7 21v-9h10v9M7 16h10', bsout: Roam.ACT.quit, bsadm: 'M4 5h16v11H4zM9 20h6M12 16v4M8 9h5M8 12h8', bsdeco: Roam.ACT.deco, bsbike: 'M6 12a4 4 0 1 0 0 8a4 4 0 0 0 0-8M18 12a4 4 0 1 0 0 8a4 4 0 0 0 0-8M6 16l4-7h5l3 7M9 9H7M15 9l1-3h2' });
