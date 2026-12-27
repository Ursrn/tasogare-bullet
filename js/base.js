// アジト：旧払暁市の旧第三倉庫を、3人までの拠点にする。家具を置き、続きのガレージにバイクと車を飾る。地図からも直接行ける。出るといつも倉庫の前
// 部屋は集会所と同じく上空に置き、倉庫の大扉か地図から暗転で移る
// 預かるサーバーがないので、決まりごとは署名で守る。アジトは持ち主の鍵（公開鍵の要約）で見分け、仲間の一覧は持ち主の署名、
// 置きものは持ち主か「模様替えできる人」の署名があるものだけを受けとる。版の数字が大きいほうが新しい。持ち主は替えられない
const BSROLE = { e: '模様替えもできる', v: '見るだけ' }, BSMAX = 40, BSBAY = 6, BSCAR = 3; // バイクと車を飾れる台数
const Base = {
  KEY: 'tasogare.base', on: false, X: 120, Y: 240, Z: 60, W: 26, D: 22, H: 7, GW: 30, light: 0xd8e2ea, tab: 'men', bay: -1, bikes: [], asks: new Map(), inv: null, busyT: new Map(),
  get can() { return !!(crypto.subtle && this.s.pub); },

  // ---- 保存。key: 自分の鍵、own: 自分のアジト、join: 入れてもらったアジト ----
  big: r => Array.isArray(r?.l?.b) && r.l.b.length >= BSBAY + BSCAR,
  load() { try { const r = JSON.parse(localStorage.getItem(this.KEY) || '{}'), h = v => v && this.okId(v.id) ? this.read(v) : null, o = { key: r.key && typeof r.key === 'object' ? r.key : null, pub: typeof r.pub === 'string' ? r.pub : '', own: h(r.own), join: h(r.join) }; this.raw0 = r.own; return o; } catch (e) { return { key: null, pub: '', own: null, join: null }; } },
  get s() { return this._s ||= this.load(); }, save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); } catch (e) { this.say('保存できませんでした。端末の空きを確かめてください。'); } },
  okId(v) { return typeof v === 'string' && /^[0-9a-f]{32}$/.test(v); }, okPub(v) { return typeof v === 'string' && /^[A-Za-z0-9+/=]{88}$/.test(v); }, okV(v) { return Number.isInteger(v) && v >= 0 && v < 1e9; }, okSig(v) { return typeof v === 'string' && /^[A-Za-z0-9+/=]{0,88}$/.test(v); },
  // 届いたもの、保存したものを、知っている形にそろえる。r: 仲間の一覧、l: 置きもの
  read(o) {
    const r = o.r || {}, l = o.l || {}, n = (v, m) => clamp(Number.isFinite(v) ? Math.round(v) : 0, -m, m); if (!this.okV(r.v) || !this.okV(l.v) || !this.okSig(r.s) || !this.okSig(l.s)) return null;
    return { id: o.id, r: { v: r.v, o: this.okPub(r.o) ? r.o : '', n: Card.text(r.n, 12) || '名なしのアジト', on: Card.text(r.on, 12), m: (Array.isArray(r.m) ? r.m : []).filter(m => Array.isArray(m) && this.okPub(m[0]) && own(BSROLE, m[2])).slice(0, 2).map(m => [m[0], Card.text(m[1], 12), m[2]]), s: r.s }, l: { v: l.v, by: this.okPub(l.by) ? l.by : '', p: (Array.isArray(l.p) ? l.p : []).filter(p => Array.isArray(p) && typeof p[0] === 'string' && p[0].length < 16).slice(0, BSMAX).map(p => [p[0], n(p[1], 260), n(p[2], 220), p[3] & 3, clamp(p[4] | 0, 0, 2)]), b: Array.from({ length: BSBAY + BSCAR }, (_, i) => { const b = Array.isArray(l.b) && l.b[i]; return Array.isArray(b) && typeof b[0] === 'string' && b[0].length < 20 ? [b[0], Card.text(b[1], 12)] : 0; }), s: l.s } };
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
    const S = this.s, r0 = this.raw0; try { if (!crypto.subtle) throw 0; if (!S.key || !this.okPub(S.pub)) { const k = await crypto.subtle.generateKey(this.ALG, true, ['sign', 'verify']); S.key = await crypto.subtle.exportKey('jwk', k.privateKey); S.pub = this.b64(await crypto.subtle.exportKey('raw', k.publicKey)); S.own = null; } this.sk = await crypto.subtle.importKey('jwk', S.key, this.ALG, false, ['sign']); const id = await this.hash(S.pub); if (S.own && S.own.id !== id) S.own.id = id; } catch (e) { S.pub = ''; }
    if (!S.own) { S.own = this.read({ id: S.pub ? await this.hash(S.pub) : '0'.repeat(32), r: { v: 1, o: S.pub, n: `${Card.mine().n}のアジト`.length > 12 ? '黄昏のアジト' : `${Card.mine().n}のアジト`, on: Card.mine().n, m: [], s: '' }, l: { v: 1, by: S.pub, p: [], b: [], s: '' } }); await this.sign(S.own); } else if (!this.big(r0)) { const L = S.own.l; if (JSON.stringify(L.p) === '[["sofa",60,-40,0,0],["low",60,-6,0,0],["drumt",150,-40,0,0]]') L.p = []; L.v++; await this.sign(S.own, 'l'); } this.save(); // 車を飾れなかった版のアジトは、枠を足して署名しなおす。はじめの家具のままなら片づける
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
  // 打ちっぱなしのコンクリートの倉庫。右が拠点、左が続きのガレージで、間は開いたまま歩いて行き来できる
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), b = new Builder(), { X, Y, Z, W, D, H, GW } = this, x0 = X - W / 2, x1 = X + W / 2, z0 = Z - D / 2, z1 = Z + D / 2, gx0 = x0 - GW, GX = x0 - GW / 2, k = new THREE.Color(0xd8ecd6).multiplyScalar(2), C = c => new THREE.Color(c).multiply(k), A = (m, x, y, z, w, h, d, c, ry = 0) => b.add(m, Box(w, h, d), xf(x, Y + y, z, 0, ry), m === 'lit' ? c : C(c)), P = (m, geo, x, y, z, c, rx = 0, ry = 0, rz = 0) => b.add(m, geo, xf(x, Y + y, z, rx, ry, rz), m === 'lit' ? c : C(c)), sol = (a, y0, c, d, y1, e, s = 'concrete') => World.solid(a, Y + y0, c, d, Y + y1, e, s), OP = 3, CON = 0x8c8d8b, DK = 0x55585a, IR = 0x2b2e31;
    sol(gx0 - .4, -.4, z0 - .4, x1 + .4, 0, z1 + .4); sol(gx0 - .4, H, z0 - .4, x1 + .4, H + .4, z1 + .4); sol(gx0 - .4, 0, z0, gx0, H, z1); sol(x1, 0, z0, x1 + .4, H, z1); sol(gx0, 0, z0 - .4, x1, H, z0); sol(gx0, 0, z1, x1, H, z1 + .4); sol(x0 - .3, 0, z0, x0, H, Z - OP); sol(x0 - .3, 0, Z + OP, x0, H, z1); sol(x0 - .3, 4.4, Z - OP, x0, H, Z + OP);
    // 床と天井。床は打ち継ぎの目地と、すり減った塗り線だけ
    A('concrete', (gx0 + x1) / 2, -.05, Z, W + GW, .1, D, 0x6c6e6e); A('concrete', (gx0 + x1) / 2, H + .06, Z, W + GW, .12, D, 0x4c5c6a); for (let x = gx0 + 5; x < x1; x += 5.6) A('metal', x, .003, Z, .03, .008, D, 0x3a3c3d); for (const z of [-5.5, 0, 5.5]) A('metal', (gx0 + x1) / 2, .003, Z + z, W + GW, .008, .03, 0x3a3c3d);
    // 壁。型枠の継ぎ目と、締めた金具の丸い跡
    const hole = new THREE.CircleGeometry(.045, 6), wall = (x, z, ry, L, y0 = 0, y1 = H) => { const s = Math.sin(ry), c = Math.cos(ry), at = (u, o) => [x + c * u + s * o, z - s * u + c * o]; { const [a, e] = at(0, -.06); A('concrete', a, (y0 + y1) / 2, e, L, y1 - y0, .12, CON, ry); } const n = Math.max(1, Math.round(L / 1.86)), w = L / n; for (let i = 1; i < n; i++) { const [a, e] = at(-L / 2 + i * w, .004); A('metal', a, (y0 + y1) / 2, e, .022, y1 - y0, .012, DK, ry); } for (let y = .98; y < y1; y += .98) if (y > y0) { const [a, e] = at(0, .004); A('metal', a, y, e, L, .018, .012, DK, ry); } if (!Lite.on) for (let i = 0; i < n; i++) for (let y = .49; y < y1; y += .98) if (y > y0) for (const q of [.24, .76]) { const [a, e] = at(-L / 2 + (i + q) * w, .009); P('metal', hole, a, y, e, 0x3c3f41, 0, ry); } };
    wall((gx0 + x1) / 2, z0, 0, W + GW); wall((gx0 + x1) / 2, z1, Math.PI, W + GW); wall(x1, Z, -RAD90, D); wall(gx0, Z, RAD90, D); const sd = D / 2 - OP; for (const s of [-1, 1]) { const z = Z + s * (OP + sd / 2); wall(x0, z, RAD90, sd); wall(x0 - .3, z, -RAD90, sd); A('concrete', x0 - .15, 2.2, Z + s * (OP - .02), .3, 4.4, .04, CON); } wall(x0, Z, RAD90, OP * 2, 4.4); wall(x0 - .3, Z, -RAD90, OP * 2, 4.4); A('concrete', x0 - .15, 4.42, Z, .3, .04, OP * 2, CON);
    // 柱と梁もコンクリート。天井に太いダクト、配管、むき出しの電線
    for (let i = 0; i < 4; i++) { const z = z0 + .35 + i * (D - .7) / 3; A('concrete', X, H - .35, z, W, .7, .5, 0x66747e); A('concrete', GX - .15, H - .35, z, GW - .3, .7, .5, 0x66747e); A('concrete', x1 - .25, H / 2, z, .5, H, .6, 0x828483); A('concrete', gx0 + .25, H / 2, z, .5, H, .6, 0x828483); } P('metal', Cyl(.34, .34, W - 1, 14), X, H - 1.15, Z - 3.4, 0x70777b, 0, 0, RAD90); for (let i = 0; i < 9; i++) P('metal', Cyl(.37, .37, .08, 14), x0 + 2 + i * 2.8, H - 1.15, Z - 3.4, 0x4c5256, 0, 0, RAD90); P('metal', Cyl(.34, .34, GW - 1, 14), GX, H - 1.15, Z + 1.5, 0x70777b, 0, 0, RAD90); for (const [z, r, c] of [[-9.9, .07, 0x7a4a34], [-9.68, .05, 0x5a6264], [-9.5, .035, 0x8a8f92]]) P('metal', Cyl(r, r, W + GW - 1, 7), (gx0 + x1) / 2, H - 1, Z + z, c, 0, 0, RAD90);
    // 蛍光灯。白く冷たい光だけ
    for (const [x, z] of [[-7, -6.4], [2, -6.4], [9.4, -6.4], [-7, 4.6], [2, 4.6], [9.4, 4.6], [-19, -7], [-28, -7], [-37, -7], [-19, 5.8], [-28, 5.8], [-37, 5.8]]) { A('metal', X + x, H - 1.72, Z + z, 2.5, .1, .34, 0x3a3f43); A('lit', X + x, H - 1.79, Z + z, 2.3, .05, .16, 0xe4f2ff); for (const s of [-1, 1]) A('metal', X + x + s * 1.1, H - 1.2, Z + z, .015, 1, .015, IR); }
    // 高い所の細い明かり取り。鉄格子ごし
    for (const z of [-7.3, 0, 7.3]) for (const [x, s] of [[x1, -1], [gx0, 1]]) { A('lit', x + s * .03, 5.3, Z + z, .05, .62, 3.4, 0x5c6a74); for (let q = -4; q < 5; q++) A('metal', x + s * .07, 5.3, Z + z + q * .38, .05, .7, .04, IR); A('metal', x + s * .06, 4.94, Z + z, .16, .08, 3.6, IR); }
    // 奥の壁：指揮の机。画面3つと、鉄の机と、壁の地図
    const zb = z0 + .7; A('metal', X - .5, .4, zb, 3, .8, .85, 0x4a5358); A('metal', X - .5, .82, zb, 3.2, .05, .98, 0x2f3437); sol(X - 2.1, 0, z0, X + 1.1, .86, zb + .5, 'metal'); for (const [i, c] of [[-1, 0x2c8f86], [0, 0x3a7a96], [1, 0x2c8f86]]) { A('metal', X - .5 + i * .98, 1.24, zb - .1 + Math.abs(i) * .1, .94, .58, .06, IR, -i * .3); A('lit', X - .5 + i * .98 + i * -.01, 1.24, zb - .065 + Math.abs(i) * .1, .86, .5, .02, c, -i * .3); } A('metal', X + .4, .87, zb + .24, .5, .04, .2, 0x1c1f22); A('metal', X - .5, 2.55, z0 + .05, 3.3, 1.5, .05, 0x33393c); for (const [u, v, w, h] of [[-1.1, .3, .7, .4], [-.2, .35, .8, .3], [.8, .2, .9, .6], [-1, -.35, .9, .5], [.1, -.3, .9, .6], [1.1, -.42, .5, .3]]) A('cloth', X - .5 + u, 2.55 + v, z0 + .085, w, h, .012, 0x9aa09c); P('lit', new THREE.CircleGeometry(.07, 12), X - 1.55, 2.9, z0 + .1, 0xff3a30);
    // レースの掲示板。鉄板に、走る道の形だけを光らせる
    A('metal', X + 5.5, 2.05, z0 + .06, 4.5, 1.9, .06, 0x2b3033); for (let i = 0; i < 4; i++) { const x = X + 3.95 + i * 1.03; A('metal', x, 1.8, z0 + .1, .9, 1.05, .02, 0x17191c); RACES[i] && this.track(b, RACES[i], x, Y + 1.85, z0 + .12); }
    // 右の壁：作業台と武器の棚、折りたたみの寝台、装備の箱
    A('metal', x1 - 1, .44, Z - 5.4, .95, .86, 3.4, 0x4c5a52); A('metal', x1 - 1, .9, Z - 5.4, 1.05, .06, 3.6, 0x30363a); sol(x1 - 1.55, 0, Z - 7.2, x1, .94, Z - 3.6, 'metal'); A('metal', x1 - .12, 2.15, Z - 5.4, .06, 1.6, 3.6, 0x363d40); for (let i = 0; i < 4; i++) { const y = 1.62 + i * .36; A('metal', x1 - .2, y, Z - 5.5, .06, .09, 1.3 - i * .12, 0x17191b); A('metal', x1 - .2, y - .09, Z - 5.1, .05, .16, .09, 0x17191b); A(i % 2 ? 'metal' : 'wood', x1 - .2, y - .02, Z - 4.7, .06, .14, .4, i % 2 ? 0x25292b : 0x5a4636); A('metal', x1 - .2, y + .09, Z - 5.35, .05, .05, .3, 0x2c3033); } for (const [z, c] of [[-6.5, 0x4a5340], [-4.6, 0x3c4246]]) A('metal', x1 - 1, 1.05, Z + z, .5, .24, .7, c);
    A('metal', x1 - 1.45, .36, Z + 6.6, 2.1, .06, .95, 0x33383b); A('cloth', x1 - 1.45, .42, Z + 6.6, 2, .08, .86, 0x5a6250); A('cloth', x1 - .75, .5, Z + 6.6, .4, .1, .6, 0x6e7566); for (const s of [-1, 1]) for (const q of [-.4, .4]) A('metal', x1 - 1.45 + s * .9, .17, Z + 6.6 + q, .05, .34, .05, IR); sol(x1 - 2.55, 0, Z + 6.1, x1, .5, Z + 7.1, 'cloth');
    const box = (x, y, z, w, h, d, c) => { A('metal', x, y + h / 2, z, w, h, d, c); A('metal', x, y + h - .05, z, w + .04, .04, d + .04, 0x2c302a); for (const s of [-1, 1]) A('metal', x - w / 2 - .015, y + h * .62, z + s * d * .3, .04, .12, .08, 0x1f2220); }; box(x1 - 1.1, 0, Z + 1.4, .9, .7, 1.3, 0x4e5842); sol(x1 - 1.6, 0, Z + .7, x1, .76, Z + 2.1, 'metal'); box(x1 - 1.2, 0, z1 - 1.1, 1.2, .8, 1, 0x4e5842); box(x1 - 1.25, .8, z1 - 1.1, 1, .6, .9, 0x3f4a48); box(x1 - 2.45, 0, z1 - 1, 1, .7, .9, 0x565d48); sol(x1 - 3, 0, z1 - 1.65, x1, 1.4, z1, 'metal');
    // 壁ぎわ：鉄のロッカー、発電機、通信の棚。床を太い電線が這う
    for (let i = 0; i < 4; i++) { const z = Z + 4.4 + i * .82; A('metal', x0 + .36, 1.05, z, .6, 2.1, .78, [0x46525a, 0x46525a, 0x5a4438, 0x46525a][i]); A('metal', x0 + .67, 1.1, z - .26, .03, .16, .04, 0xb0b4b6); for (const y of [1.7, 1.78, 1.86]) A('metal', x0 + .67, y, z, .015, .025, .44, IR); } sol(x0, 0, Z + 3.95, x0 + .7, 2.1, Z + 7.3, 'metal');
    const gx = X - 6.6, rk = X - 4.4; A('metal', gx, .62, z0 + .75, 1.9, .9, .95, 0x4e5842); A('metal', gx, .09, z0 + .75, 2.1, .16, 1.1, IR); for (let i = 0; i < 7; i++) A('metal', gx - .7 + i * .14, .66, z0 + 1.24, .06, .55, .02, IR); A('lit', gx + .6, .86, z0 + 1.24, .1, .1, .02, 0x50e090); P('metal', Cyl(.07, .07, 4.8, 8), gx - .7, 3.4, z0 + .5, 0x5c4a40); sol(gx - 1.1, 0, z0, gx + 1.1, 1.1, z0 + 1.35, 'metal');
    A('metal', rk, 1.05, z0 + .5, 1.1, 2.1, .8, 0x1f2427); for (let i = 0; i < 7; i++) { A('metal', rk, .3 + i * .26, z0 + .915, .96, .2, .02, 0x3a4246); for (let k = 0; k < 3; k++) A('lit', rk - .36 + k * .1, .3 + i * .26, z0 + .93, .04, .04, .01, (i + k) % 3 ? 0x36c8b0 : 0xffa040); } sol(rk - .55, 0, z0, rk + .55, 2.1, z0 + .95, 'metal'); for (const [x, z, w, d] of [[X - 5.4, z0 + 1.5, 2.6, .05], [X - 2.7, z0 + 1.35, 3, .05], [X - 6.7, z0 + 4.4, .05, 5.8]]) A('cloth', x, .025, z, w, .05, d, 0x17181a);
    // 出口の鉄の引き戸
    A('metal', X, 2.65, z1 - .1, 5, .3, .3, IR); for (const s of [-1, 1]) { A('metal', X + s * 1.12, 1.22, z1 - .1, 2.2, 2.44, .1, 0x5e5148); for (const y of [.5, 1.22, 1.95]) A('metal', X + s * 1.12, y, z1 - .17, 2.2, .1, .05, 0x3c3430); A('metal', X + s * .14, 1.2, z1 - .2, .05, .5, .08, 0x9a9c98); } A('lit', X, 2.95, z1 - .1, .5, .12, .1, 0x40e0a0);
    // ---- ガレージ ----
    // 仕切りの開いた口。上に巻き上げたシャッター、足もとに黄色と黒の線
    for (const s of [-1, 1]) A('metal', x0 + s * .02 - .15, 2.2, Z + OP - .08, .36, 4.4, .12, IR), A('metal', x0 + s * .02 - .15, 2.2, Z - OP + .08, .36, 4.4, .12, IR); P('metal', Cyl(.3, .3, OP * 2, 14), x0 + .3, 4.72, Z, 0x5a6064, RAD90); for (let i = 0; i < 12; i++) A('metal', x0 - .15, .006, Z - OP + .25 + i * .5, .5, .012, .25, i % 2 ? 0x1c1c1c : 0xc89a18);
    for (let i = 0; i < BSBAY; i++) { const p = this.spotAt(i); for (const s of [-1, 1]) A('concrete', p.x + s * 1.85, .006, p.z, .08, .012, 4, 0xc4c6c2); A('metal', p.x, .05, p.z - 1.5, .7, .1, .16, IR); A('metal', p.x, 2.5, z0 + .05, 1.9, .95, .05, 0x23272a); A('metal', p.x, 3.12, z0 + .16, 1.5, .05, .22, IR); A('lit', p.x, 3.08, z0 + .18, 1.4, .03, .1, 0xf2f6ff); }
    for (let i = 0; i < BSCAR; i++) { const p = this.spotAt(BSBAY + i); for (const s of [-1, 1]) A('concrete', p.x + s * 2.3, .006, p.z, .1, .012, 6, 0xc4c6c2); A('concrete', p.x, .006, p.z + 3, 4.6, .012, .1, 0xc4c6c2); A('concrete', p.x, .07, p.z + 2.75, 2, .14, .2, 0xb89020); A('metal', p.x, 2.5, z1 - .05, 1.9, .95, .05, 0x23272a); A('metal', p.x, 3.12, z1 - .16, 1.5, .05, .22, IR); A('lit', p.x, 3.08, z1 - .18, 1.4, .03, .1, 0xf2f6ff); }
    // 突きあたりの大シャッター、工具の棚、積んだタイヤ、ドラム缶
    for (let i = 0; i < 14; i++) A('metal', gx0 + .08 + (i % 2) * .02, .16 + i * .3, Z, .08, .29, 6.4, 0x6a7073); A('metal', gx0 + .2, 4.5, Z, .4, .5, 6.8, IR); for (const s of [-1, 1]) A('metal', gx0 + .16, 2.2, Z + s * 3.3, .26, 4.4, .2, IR); A('lit', gx0 + .24, 4.9, Z, .1, .12, .5, 0xffa030); A('metal', gx0 + .85, .55, Z - 6.4, .7, 1.1, 1.8, 0x8a2c22); for (let i = 0; i < 4; i++) A('metal', gx0 + 1.21, .22 + i * .25, Z - 6.4, .02, .03, 1.5, 0xb0b4b6); sol(gx0, 0, Z - 7.3, gx0 + 1.2, 1.1, Z - 5.5, 'metal');
    const tyre = new THREE.TorusGeometry(.26, .12, 8, 16).rotateX(RAD90); for (const [x, z, n] of [[.9, 5, 4], [.95, 5.95, 3], [1.75, 5.4, 2]]) for (let i = 0; i < n; i++) P('cloth', tyre, gx0 + x, .13 + i * .23, Z + z, 0x1c1c1e); sol(gx0, 0, Z + 4.5, gx0 + 2.2, .9, Z + 6.4, 'cloth'); for (const [x, z, c] of [[.8, 8, 0x3f4a48], [1.5, 8.5, 0x7a4630]]) { P('metal', Cyl(.3, .3, .9, 16), gx0 + x, .45, Z + z, c); for (const y of [.02, .3, .6, .88]) P('metal', new THREE.TorusGeometry(.305, .015, 4, 16).rotateX(RAD90), gx0 + x, y, Z + z, 0x2a2c2c); } sol(gx0, 0, Z + 7.6, gx0 + 1.9, .92, Z + 8.9, 'metal');
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = q !== 'lit'; m.receiveShadow = true; g.add(m); }
    const at = (t, w, h, x, y, z, ry, c) => Range.board(t, w, h, x, Y + y, z, ry, g, c), T = (L, w, h, bg, fg) => Range.text(L, w, h, bg, fg); at(T([['バイクレース', 46, 50]], 420, 92, '', '#d8dcd8'), 2, .44, X + 5.5, 2.72, z0 + .1, 0, .95); at(T([['出口', 46, 56]], 200, 88, '', '#7af0c0'), .8, .35, X, 3.2, z1 - .02, Math.PI, 1.2); at(T([['GARAGE', 76, 100]], 460, 150, '', '#e0dfd8'), 3, .98, x0 + .02, 5.6, Z, RAD90, .8); at(T([['02', 150, 280]], 380, 300, '', '#c8c8c0'), 3, 2.4, GX + 3, 5.1, z1 - .02, Math.PI, .5);
    this.plates = Array.from({ length: BSBAY + BSCAR }, (_, i) => { const p = this.spotAt(i), c = i >= BSBAY; return at(T([['', 40, 40]], 340, 180, '', '#fff'), 1.6, .85, p.x, 2.5, c ? z1 - .09 : z0 + .09, c ? Math.PI : 0, 1); });
    this.name = at(T([['', 40, 40]], 64, 64, '', '#fff'), 7.4, 1.16, X + 1.6, 5.1, z0 + .02, 0, .85); G.scene.add(g); const R = this.room; R.x0 = x0; R.x1 = x1; R.z0 = z0; R.z1 = z1; this.deco.start0();
  },
  room: { id: 'base', name: 'アジト', x: 120, z: 60, y0: 240, light: 0xd8e2ea }, here() { return this.on ? this.room : null; }, // 飾る所。0〜5: 奥の壁ぎわのバイク、6〜8: 手前の車
  spotAt(i) { const x = this.X - this.W / 2 - 3.6; return i < BSBAY ? { x: x - i * 4, z: this.Z - 7.6 } : { x: x - 1.6 - (i - BSBAY) * 7.6, z: this.Z + 6.6 }; },
  // 飾ってある乗り物。知らない品や、場所に合わないものは空きと同じに扱う
  at(q, i) { const id = q && q[0], c = i >= BSBAY; if (!id || !own(CARS, id)) return null; if (c) return CARS[id].two ? null : { id, name: CARS[id].name, text: CARS[id].text }; return own(ITEM, id) && ITEM[id].slot === 'bike' ? { id, name: ITEM[id].name, text: ITEM[id].note || ITEM[id].text || '' } : null; },
  has(id) { return CARS[id]?.two ? Bike.has(id) : !!CARS[id] && (!CARS[id].price || !!Life.s.cars[id]); }, using(id) { return CARS[id].two ? Bike.id === id : (CARS[Life.s.car] ? Life.s.car : 'std') === id; }, all(i) { return i < BSBAY ? [BIKES[0].id, ...BIKES.filter(k => k.star && Bike.has(k.id)).map(k => k.id)] : Object.keys(CARS).filter(k => !CARS[k].two && this.has(k)); },
  // 掲示板に、コースの形を光る線で描く
  track(b, c, x, y, z) { const xs = c.P.map(p => p[0]), zs = c.P.map(p => p[1]), a = Math.min(...xs), d = Math.min(...zs), w = Math.max(...xs) - a, h = Math.max(...zs) - d, k = .7 / Math.max(w, h), q = c.P.map(p => [x + (p[0] - a - w / 2) * k, y - (p[1] - d - h / 2) * k]); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; b.add('lit', Box(Math.abs(n[0] - p[0]) + .035, Math.abs(n[1] - p[1]) + .035, .02), xf((p[0] + n[0]) / 2, (p[1] + n[1]) / 2, z), new THREE.Color(c.col).getHex()); }); },
  // 名前、家具、バイクを、いまの内容に合わせる
  fill() {
    if (!this.g || !this.on) return; const h = this.cur, L = h.l; if (this.nm !== h.r.n) { this.nm = h.r.n; const t = Range.text([[h.r.n, 56, Math.min(84, 960 / [...h.r.n].length)]], 1024, 160, '', '#d6dad6'); this.name.material.map.dispose(); this.name.material.map = t; this.name.scale.y = 1; }
    if (!this.deco.open1) this.deco.read(L.p); const lite = Lite.on || G.opt.gfx < 0; L.b.forEach((q, i) => {
      const o = this.bikes[i], K = this.at(q, i), id = K?.id || '', t = id + '/' + (q ? q[1] : ''); if (o?.t === t) return; if (o) { if (o.g) { this.g.remove(o.g); Rig.drop(o.g.rig); o.g.rig?.free?.(); } if (o.sol) World.unsolid(o.sol); } const n = this.bikes[i] = { t, id }, p = this.spotAt(i), pl = this.plates[i], c = i >= BSBAY; pl.material.map.dispose(); pl.material.map = Range.text(K ? [[K.name, 62, Math.min(50, 310 / [...K.name].length)], [q[1], 128, 30, '#a8b4b8']] : [[c ? `C${i - BSBAY + 1}` : `${i + 1}`, 74, 88, '#6a7478'], ['空き', 148, 28, '#7a8488']], 340, 180, '', '#f0f0ea');
      if (!id) return; if (lite && this.bikes.filter((b, j) => b?.g && j >= BSBAY === c).length >= (c ? 1 : 3)) return; n.sol = c ? World.solid(p.x - 1.05, this.Y, p.z - 2.5, p.x + 1.05, this.Y + 1.4, p.z + 2.5, 'metal') : World.solid(p.x - .42, this.Y, p.z - 1.1, p.x + .42, this.Y + 1, p.z + 1.1, 'metal'); const m = n.g = Car.make(id, CARS[id].col); m.position.set(p.x, this.Y, p.z); m.rotation.y = c ? 0 : Math.PI - .22; this.g.add(m);
    });
  },
  empty() { this.bikes.forEach(o => { if (o?.g) { this.g.remove(o.g); Rig.drop(o.g.rig); o.g.rig?.free?.(); } if (o?.sol) World.unsolid(o.sol); }); this.bikes = []; },

  // ---- 出入り ----
  // 地図から行けない理由。行けるなら空
  no() { return !this.cur ? 'アジトの用意ができるまで待ってください' : this.on ? 'いまアジトにいます' : Link.mid ? '依頼中は移動できません' : Race.on ? 'レース中は移動できません' : Heat.on ? '追われている間は移動できません' : Roam.locked() ? '戦闘エリアの中では移動できません' : Roam.job?.limit ? '急ぎの仕事を終えてから' : ['f_ruin', 'f_seal', 'f_under'].includes(Fz.key) ? 'ここからは、決まった道で出てから' : Duo.out ? '仲間の依頼が終わってから' : ''; },
  // via: 1なら地図や仲間のところから。どこから来ても、出るのは倉庫の前
  FRONT: { x: DEPOT.door.x, z: DEPOT.door.z + 3.4, yaw: Math.PI },
  enter(via) {
    const no = this.no(); if (no || G.fading) { if (no) { G.feed(no); Sound.play('dry', { vol: .5 }); } return; } if (G.state !== 'play') { Home.street = false; if (Roam.on) Roam.back(); else Roam.start(true); } Sound.play(via ? 'train' : 'fclank', { vol: .5 });
    G.fade(() => { if (!Roam.on || this.no()) return; this.go(via); });
  },
  go(quiet) {
    this.build(); Roam.at = { ...this.FRONT }; Offer.hide(); Heat.reset(); Arena.clear(); Roam.fight = 0; for (const t of TURF) t.live = false; for (const e of G.enemies) { e.alive = false; e.root.visible = false; if (e.tip) e.tip.visible = false; } Range.out(); Hall.out(); this.on = false; this.seatIn(); Life.stat('base');
    if (!Life.n('basehi')) { Life.stat('basehi'); G.banner(this.cur.r.n, '左はガレージ。仲間を呼ぶのは、奥の管理の机から'); } else if (!quiet) G.banner(this.cur.r.n, '');
  },
  seatIn() { const s = [0, -1.1, 1.1, 0][Math.max(0, Coop.no)] || 0; Roam.place({ x: this.X + s, y: this.Y, z: this.Z + this.D / 2 - 2, yaw: 0 }); G.player.v.set(0, 0, 0); Aim.t = null; Folk.hide(); Traffic.clear(); this.on = true; this.nm = ''; this.g.visible = true; Range.veil(false); G.safe = true; G.input.fire = G.input.ads = false; document.body.classList.add('safe', 'basing'); const z = $('zone'); z.textContent = 'アジト'; z.classList.remove('hot'); $('mark').hidden = $('dist').hidden = true; Env.shade('base', true); this.fill(); this.hello(); },
  leave() { if (!this.on || G.fading) return; Sound.play('fclank', { vol: .4 }); G.fade(() => this.out()); },
  // 出る。quiet は、このあと別の場所へ移るとき
  out(quiet) { if (!this.on) return; this.quit(); if (quiet) return; Roam.arrive({ ...this.FRONT }); Roam.zone(0); },
  // 飾ってある自分の乗り物で、倉庫の前から走り出す
  ride(id) { if (!this.on || G.fading || !this.has(id)) return; const two = !!CARS[id].two; if (two) Bike.ride(id, true); else { Life.s.car = id; Hunter.save(); } Home.street = false; Roam.back(); Sound.play('fclank', { vol: .5 }); G.fade(() => { if (!this.on) return; this.out(); const q = { x: DEPOT.door.x, z: DEPOT.door.z + 14, yaw: Math.PI }; Object.assign(G.player.p, { x: q.x, z: q.z }); Drive.two = two; const c = Drive.mesh(); Object.assign(c, { ...q, v: 0, y: 0 }); Drive.set(); c.g.visible = true; Drive.enter(); }); },
  quit() { if (!this.on) return; this.on = false; if (this.deco.open1) this.deco.drop(); this.empty(); this.deco.clear(); this.g.visible = false; Env.shade(Fz.sky(Roam.at), true); Range.veil(true); document.body.classList.remove('basing'); Roam.armed = null; Roam.show(null); },

  // ---- 部屋の中 ----
  spots() {
    const P = G.player.p, { X, Z, W, D } = this, n = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r; if (n(X, Z + D / 2 - .8, 1.5)) return { id: 'bsout', act: 'bsout', label: 'スラムへ出る' }; if (n(X - .5, Z - D / 2 + 1.7, 1.7)) return { id: 'bsadm', act: 'bsadm', label: 'アジトの管理' }; if (n(X + 5.5, Z - D / 2 + 1, 2.4)) return { id: 'bsrace', act: 'rcopen', label: 'バイクレース' }; if (n(X + W / 2 - 2, Z - 5.4, 1.9)) return { id: 'locker', act: 'gear', label: '装備を替える' }; if (n(X + W / 2 - 2.6, Z + 6.6, 1.5)) return { id: 'bed', act: 'rest', label: '休む' };
    if (n(X + W / 2 - 1.9, Z + 1.4, 1.5)) { const e = this.editing(); return e ? { id: 'bsd1', act: 'closed', label: `${e.card.n}が模様替え中` } : this.edit ? { id: 'bsdeco', act: 'bsdeco', label: '模様替えをする' } : { id: 'bsd0', act: 'closed', label: '模様替えは、許された人だけ' }; }
    for (let i = 0; i < BSBAY + BSCAR; i++) { const c = i >= BSBAY, p = this.spotAt(i), q = this.bikes[i]; if (Math.abs(P.x - p.x) < (c ? 2.6 : 1.7) && Math.abs(P.z - p.z) < (c ? 3.9 : 2.7)) return q?.id ? { id: 'bsb' + i + q.t, act: 'bsbike', i, label: `${CARS[q.id].name || ITEM[q.id].name}を見る` } : this.edit ? { id: 'bse' + i, act: 'bsbike', i, label: c ? '車を飾る' : 'バイクを飾る' } : null; } return null;
  },
  tick(dt) { Enter.tick(dt); Radio.tick(dt); Link.tick(dt); Roam.show(this.spots()); Music.play('home'); G.wave = 0; if (this.later) { this.later = 0; this.seatIn(); } const near = G.player.p.x < this.X - 4; for (const b of this.bikes) if (b?.g) { b.g.visible = near; if (near) b.g.rig?.tick?.(dt, { on: 1 }); } },
  goal() { return G.player.p.x < this.X - this.W / 2 ? 'ガレージ' : '旧第三倉庫の中'; },

  // ---- 管理の画面 ----
  open(tab = 'men', bay = -1) { this.tab = tab; this.bay = bay; this.note = this.sure = ''; Home.street = true; G.go('base'); this.draw(); },
  draw() {
    const h = this.cur, R = h.r, me = this.s.pub, y = $('bsbox').scrollTop; $('bstabs').innerHTML = [['men', '仲間と権限'], ['bike', 'ガレージ']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === this.tab}">${t}</button>`).join(''); const nt = this.note ? `<p class="bsn" role="status">${this.note}</p>` : '';
    if (this.tab === 'bike') {
      const i = this.bay, q = h.l.b[i], K = this.at(q, i), cell = (b, i) => { const k = this.at(b, i); return `<button data-bay="${i}"><i class="num">${i < BSBAY ? i + 1 : 'C' + (i - BSBAY + 1)}</i>${k ? `<img src="${Car.icon(k.id)}" alt=""><b>${k.name}</b><small>${b[1]}</small>` : '<b>空き</b><small>飾る</small>'}</button>`; }; if (i < 0) { $('bsbox').innerHTML = `${nt}<h4>バイク</h4><div class="bsbays">${h.l.b.slice(0, BSBAY).map(cell).join('')}</div><h4>車</h4><div class="bsbays">${h.l.b.slice(BSBAY).map((b, i) => cell(b, i + BSBAY)).join('')}</div>`; return; }
      const w = i < BSBAY ? 'バイク' : '車', no = i < BSBAY ? i + 1 : 'C' + (i - BSBAY + 1); $('bsbox').innerHTML = `${nt}<div class="bsone"><h3><i class="num">${no}</i>${K ? `${K.name}<small>${q[1]}が飾った</small>` : 'まだ空いています'}</h3>${K ? `<p>${K.text}</p><div class="row">${this.has(q[0]) ? `<button data-b="go" class="go">これに乗って外へ出る</button><button data-b="ride" ${this.using(q[0]) ? 'disabled' : ''}>${this.using(q[0]) ? `いま使っている${w}` : `この${w}に乗りかえる`}</button>` : ''}${this.edit ? '<button data-b="take">片づける</button>' : ''}</div>` : ''}${this.edit ? `<h4>自分の${w}を飾る</h4><div class="bslist">${this.all(i).filter((k, n, L) => L.indexOf(k) === n).map(k => `<button data-k="${k}" aria-pressed="${q && q[0] === k && q[1] === Card.mine().n}"><img src="${Car.icon(k)}" alt=""><b>${CARS[k].name || ITEM[k].name}</b></button>`).join('')}</div>` : '<p>飾りかえられるのは、管理者が許した人です。</p>'}<button data-b="all">ほかの場所</button></div>`; return;
    }
    const near = pub => Coop.L.find(m => m.bh === h.id && m.card.n === pub[1]), row = (n, t, on, b = '') => `<li class="${on ? 'on' : ''}"><b>${n}</b><span>${t}</span>${b}</li>`, free = this.mine ? Coop.L.filter(m => m.bh !== h.id) : [], full = R.m.length > 1;
    $('bsbox').innerHTML = `${nt}${this.inv ? `<div class="rcinv"><p><b>${this.inv.m.card.n}</b>が誘っています<small>「${this.inv.o.r.n}」　${BSROLE[this.inv.role]}</small></p><button data-b="yes" class="go">仲間になる</button><button data-b="nope">やめておく</button></div>` : ''}
      <div class="bshead"><label><small>アジトの名前</small><input id="bsname" maxlength="12" value="${R.n}" ${this.mine ? '' : 'disabled'} autocomplete="off"></label>${this.mine ? '<button data-b="name">名前を変える</button>' : ''}</div>
      <ul class="bsmen">${row(this.mine ? `${Card.mine().n}（自分）` : R.on, '管理者', this.mine || Coop.L.some(m => m.bh === h.id && m.card.n === R.on))}${R.m.map((m, i) => row(m[0] === me ? `${Card.mine().n}（自分）` : m[1], BSROLE[m[2]], m[0] === me || near(m), this.mine ? `<button data-b="role" data-i="${i}">${m[2] === 'e' ? '見るだけにする' : '模様替えを許す'}</button><button data-b="out" data-i="${i}" class="${this.sure === 'out' + i ? 'sure' : ''}">${this.sure === 'out' + i ? 'もう一度押すと外す' : '外す'}</button>` : '')).join('')}</ul>
      ${this.mine ? `<h4>仲間を誘う　<small>管理者をふくめて3人まで</small></h4>${!this.can ? '<p>この端末では、ほかの人と共有できません。ひとりでは使えます。</p>' : full ? '<p>3人そろっています。</p>' : free.length ? `<ul class="bsmen">${free.map(m => { const w = this.asks.has(m.key); return row(m.card.n, w ? '返事を待っています' : '同じ部屋にいます', true, `<button data-b="ask" data-n="${Coop.L.indexOf(m)}" class="go">${w ? 'もう一度誘う' : '誘う'}</button>`); }).join('')}</ul>` : '<p>LINK≡ の「友達と遊ぶ」で同じ部屋に入ると、ここから誘えます。</p>'}` : `<button data-b="bye" class="${this.sure === 'bye' ? 'sure' : ''}">${this.sure === 'bye' ? 'もう一度押すと抜ける' : 'このアジトを抜けて、自分のアジトへ戻る'}</button>`}
      <p class="bsf">家具と乗り物を変えられるのは、管理者と「模様替えもできる」仲間だけです。管理者は、ほかの人に替えられません。変えた内容は、同じ部屋にいるときに伝わります。</p>`; $('bsbox').scrollTop = y;
  },
  click(e) {
    const t = e.target.closest('button')?.dataset; if (!t) return; if (t.bay) { this.bay = +t.bay; Sound.ui('uiTab'); return this.draw(); } const i = this.bay, n = Card.mine().n, b = t.b, R = this.cur.r;
    if (t.k && this.edit && this.all(i).includes(t.k)) { Sound.play('bolt', { vol: .5 }); return this.put('l', h => { h.l.b = h.l.b.map((q, j) => j === i ? [t.k, n] : q && q[0] === t.k && q[1] === n ? 0 : q); }); } if (b === 'take') return this.put('l', h => { h.l.b[i] = 0; }); if (b === 'go') return this.ride(this.cur.l.b[i][0]); if (b === 'ride') { const id = this.cur.l.b[i][0]; if (CARS[id].two) Bike.ride(id); else if (this.has(id)) { Life.s.car = id; Hunter.save(); Sound.play('bolt', { vol: .5 }); } return this.draw(); } if (b === 'all') { this.bay = -1; return this.draw(); }
    if (b === 'yes' || b === 'nope') { Offer.hide(); return this.reply(b === 'yes'); } if (b === 'name') { const v = Card.text($('bsname').value, 12); if (!v) return this.say('名前を入れてください。'); this.note = '名前を変えました。'; return this.put('r', h => { h.r.n = v; h.r.on = n; }); } if (b === 'ask') { const m = Coop.L[t.n]; return m && this.invite(m, 'e'); }
    const again = k => { if (this.sure === k) { this.sure = ''; return true; } this.sure = k; Sound.ui('uiTap'); this.draw(); }; if (b === 'role') return this.put('rl', h => { const m = h.r.m[t.i]; if (m) m[2] = m[2] === 'e' ? 'v' : 'e'; }); if (b === 'out') return again('out' + t.i) && this.expel(R.m[t.i][0]); if (b === 'bye' && again('bye')) return this.quitTeam();
  },
};
// 模様替え。セーフハウスのしくみを、広い床と、仲間と共有する置きもので使う。置けるのは自分が持っている家具で、部屋から減らない
Base.deco = {
  __proto__: Deco, sols: [], meshes: [], sel: -1, room: Base.room, Y: Base.Y, DOOR: [-1.8, 1.8, 3], title: ['HIDEOUT', '模様替え'], reach: 13, open1: false, work: [], light: new THREE.Color(Base.light).multiplyScalar(1.55),
  get s() { return { own: Hunter.s.room?.own || Deco.s.own, put: this.work }; },
  start0() { this.root = new THREE.Group(); G.scene.add(this.root); const R = this.room; this.fixed = World.boxes.filter(b => b.y1 > this.Y + .1 && b.y0 < this.Y + 2 && b.x1 > R.x0 && b.x0 < R.x1 && b.z1 > R.z0 && b.z0 < R.z1); },
  read(L) { this.work = L.filter(p => own(FURN, p[0])).map(p => ({ id: p[0], x: p[1] / 20, z: p[2] / 20, r: p[3], b: p[4] })); this.lay(); },
  clear() { for (const b of this.sols) World.unsolid(b); this.sols = []; this.meshes = []; this.root.clear(); },
  left(id) { return (this.s.own[id] || 0) - this.work.filter(p => p.id === id && p.b === Base.seat).length; },
  ok(p, i) { const [a, c] = this.size(p); return !(p.x - a < -9.6 && Math.abs(p.z) < 3.2 + c) && Deco.ok.call(this, p, i); }, // ガレージの口の前は空けておく,
  put(id) { if (this.work.length >= BSMAX) { this.note = `置けるのは${BSMAX}個までです。`; return this.draw(); } const n = this.work.length; Deco.put.call(this, id); if (this.work.length > n) this.work[n].b = Base.seat; },
  open() { if (!Base.on || !Base.edit || Base.editing()) return; Deco._now = this; this.open1 = true; Base.hello(); Deco.open.call(this); },
  drop() { this.open1 = false; if (this.ring) this.ring.visible = false; },
  close() { this.drop(); const L = this.work.map(p => [p.id, Math.round(p.x * 20), Math.round(p.z * 20), p.r, p.b || 0]); Base.put('l', h => { h.l.p = L; }); this.lay(); const P = G.player.p; for (const b of this.sols) if (P.x > b.x0 - .35 && P.x < b.x1 + .35 && P.z > b.z0 - .35 && P.z < b.z1 + .35) { P.x = this.room.x; P.z = this.room.z1 - 2; } },
};
Duo.on.bs = (d, m) => Base.heard(d, m);
{ const f = Coop.tick; Coop.tick = function (dt) { f.call(this, dt); if (Coop.on && performance.now() > (Base.hiT || 0)) Base.hello(); }; }
Object.assign(Roam.DO, { fdepot: () => Base.enter(), bsout: () => Base.leave(), bsadm: () => Base.open('men'), bsdeco: () => Base.deco.open(), bsbike: s => Base.open('bike', s.i) });
Object.assign(Roam.ACT, { fdepot: 'M3 21V9l9-5 9 5v12M7 21v-9h10v9M7 16h10', bsout: Roam.ACT.quit, bsadm: 'M4 5h16v11H4zM9 20h6M12 16v4M8 9h5M8 12h8', bsdeco: Roam.ACT.deco, bsbike: 'M6 12a4 4 0 1 0 0 8a4 4 0 0 0 0-8M18 12a4 4 0 1 0 0 8a4 4 0 0 0 0-8M6 16l4-7h5l3 7M9 9H7M15 9l1-3h2' });
