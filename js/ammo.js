// 弾薬：銃の種類ごとに持ち歩き、撃った分は店で買って補給する。弾薬パックは、開くと自分と近くの仲間の全員に効く
// 値段、持てる数、拾える量はここで変える。each: 1発の値段（G）
const AMMO = {
  rifle: { name: 'アサルトの弾', each: .6 }, smg: { name: 'サブマシンガンの弾', each: .45 }, shotgun: { name: 'ショットガンの弾', each: 2.9 }, pistol: { name: 'ピストルの弾', each: .55 },
  sniper: { name: 'スナイパーの弾', each: 4.3 }, lmg: { name: '機関銃の弾', each: .55 }, launcher: { name: 'ランチャーの榴弾', each: 16 },
};
// carry: 銃の予備弾数のうち、持ち歩ける割合。pack: パック1つで戻る割合。reach: パックが届く距離。hold: 持てる数。low: 残りが少ないとみなす割合
const AMMOT = { carry: .75, pack: .35, price: 150, hold: 3, box: 30, reach: 7, low: .3 };
Ico.pack = '<path d="M34 24v-8q0-6 6-6h20q6 0 6 6v8" stroke-width="6"/><path d="M12 26h76v60H12z" fill="#4e6a52"/><path d="M12 26h76v16H12z" fill="#6f8a5a"/><path d="M42 36h16v14H42z" fill="#ffb020"/><path d="M30 78V64q4-8 8 0v14zM46 78V64q4-8 8 0v14zM62 78V64q4-8 8 0v14z" fill="#ffd76a"/>';
Ico.shell = '<path d="M18 86V42q8-26 16 0v44zM42 86V34q8-28 16 0v52zM66 86V42q8-26 16 0v44z" fill="#ffd76a"/><path d="M18 74h16M42 74h16M66 74h16" stroke-width="5"/><path d="M18 46h16M42 40h16M66 46h16" stroke="#c0602c" stroke-width="6"/>';
const Ammo = {
  k: null, k0: {}, free: false, dryT: 0, saidT: 0, lowWas: -1, lowT: 0, // k: 弾倉に入っていない弾（種類ごと）。k0: 射撃場と「終わらない夜」で使う、減らない側の弾
  get s() { return Hunter.s.ammo; },
  read(o) { const n = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 9999) : 0, r = { k: null, n: o ? Math.min(n(o.n), AMMOT.hold) : 1 }; if (o?.k && typeof o.k === 'object') { r.k = {}; for (const q in AMMO) r.k[q] = n(o.k[q]); } return r; },
  guns(kind) { return Object.values(G.gun.w).filter(w => !kind || w.kind === kind); },
  kinds() { return [...new Set(this.guns().map(w => w.kind))]; },
  // 予備の弾を持てる数。同じ種類の銃を2丁持つと、その分だけ増える
  cap(kind) { const L = this.guns(kind); return L.length ? Math.round(L.reduce((n, w) => n + w.res, 0) / (this.free ? AMMOT.carry : 1)) : Math.round(WDEF[kind].res * AMMOT.carry); },
  get pool() { return this.free ? this.k0 : this.k; },

  // ---- 銃とのやりとり。Arsenal の load と reset から呼ぶ ----
  // 持ちかえる前に、弾倉の弾を手持ちへ戻す
  back() { if (!this.free && this.k) for (const w of this.guns()) { this.k[w.kind] += w.ammo || 0; w.ammo = 0; } },
  // 新しい銃を持ったあと。初めてのときは、持っている銃の分を満タンにして始める
  ready() {
    this.free = false; if (!this.k) { const was = this.s.k; this.k = {}; for (const q in AMMO) this.k[q] = was ? was[q] : this.guns(q).length ? this.cap(q) + this.mags(q) : WDEF[q].mag * 2; }
    this.free = Range.on || G.mission?.type === 'endless'; if (this.free) for (const q of this.kinds()) this.k0[q] = this.cap(q) + this.mags(q);
  },
  bind(w) { w.ammo = 0; Object.defineProperty(w, 'left', { enumerable: true, get: () => this.pool[w.kind] || 0, set: v => { this.pool[w.kind] = Math.max(0, v); } }); return w; },
  mags(kind) { return this.guns(kind).reduce((n, w) => n + w.mag, 0); },
  deal(kind) { for (const w of this.guns(kind)) { const n = Math.min(Math.max(0, w.mag - w.ammo), w.left); w.ammo += n; w.left -= n; } },
  // 保存する前に、弾倉の弾もふくめた数を書きこむ
  sync() { if (!this.k || !Hunter.s) return; const k = { ...this.k }; if (!this.free) for (const w of this.guns()) k[w.kind] += w.ammo || 0; this.s.k = k; },

  // ---- 数 ----
  all(kind) { return this.guns(kind).reduce((n, w) => n + w.ammo, 0) + (this.pool[kind] || 0); },
  need(kind) { return Math.max(0, this.cap(kind) + this.mags(kind) - this.all(kind)); },
  rate(kind) { return this.all(kind) / (this.cap(kind) + this.mags(kind)); },
  get low() { return !this.free && !!this.k && !!G.gun.cur && this.rate(G.gun.cur.kind) < AMMOT.low; },
  add(k) { for (const q of this.kinds()) if (this.pool[q] < this.cap(q)) this.pool[q] = Math.min(this.cap(q), this.pool[q] + Math.ceil(this.cap(q) * k)); },
  // 休んだときと倒れたときは、弾倉1つ分までしか戻らない。撃てなくて詰むことだけを防ぐ
  floor() { if (this.free) return; for (const w of this.guns()) { const n = w.mag - w.ammo - w.left; if (n > 0) w.left += n; } this.deal(); },

  // ---- 店 ----
  cost(kind, n) { return Math.ceil(n * AMMO[kind].each); },
  // 1種類を満タンまで。お金が足りないときは、買える分だけ
  ware(kind) { const m = this.need(kind), can = Math.floor(Hunter.s.money / AMMO[kind].each), n = m && can ? Math.min(m, can) : m, on = this.guns(kind).length; return { name: AMMO[kind].name, tag: on ? '' : 'いま持っていない銃', text: m ? n < m ? `買える分だけ、${n}発。満タンまでは${m}発。` : `満タンまで${m}発。` : `${this.all(kind)}発を持っている。`, price: this.cost(kind, n), ic: 'shell', can: () => !this.need(kind) && 'もう満タン', buy: () => { this.k[kind] += n; this.deal(kind); } }; },
  full(name, text, k = 1) { const L = this.kinds().map(q => [q, this.need(q)]).filter(q => q[1]), n = L.reduce((n, q) => n + q[1], 0); return { name, text: n ? `${text}　あと${n}発。` : text, price: Math.ceil(L.reduce((n, q) => n + this.cost(...q), 0) * k), ic: 'ammo', can: () => !this.kinds().some(q => this.need(q)) && 'もう満タン', buy: () => { for (const [q, n] of L) { this.k[q] += n; this.deal(q); } } }; },
  packs() { return { name: '弾薬パック', tag: `手持ち ${this.s.n}/${AMMOT.hold}`, text: `戦いの途中で開くと、自分と${AMMOT.reach}m以内の仲間全員の弾が${AMMOT.pack * 100}%戻る。アジトの弾薬箱にも入れられる。`, price: AMMOT.price, ic: 'pack', can: () => this.s.n >= AMMOT.hold && 'これ以上持てない', buy: () => { this.s.n++; } }; },
  // 武器店の棚。持っている3丁の分を先に、続けて手もとにあるほかの銃の分
  shelf() { const on = this.kinds(), own = Object.keys(AMMO).filter(q => !on.includes(q) && Object.keys(Hunter.s.owned).some(i => ITEM[i]?.slot === q)); return [this.full('弾をまとめて補充', 'いま持っている銃の弾を、すべて満タンにする。'), this.packs(), ...on.map(q => this.ware(q)), ...own.map(q => this.ware(q))]; },

  // ---- 弾薬パックを開く。仲間の分も同じだけ戻る ----
  pals() { return Coop.here.filter(m => !Coop.place && m.info.hp > 0 && !m.info.safe && m.P.p.distanceTo(G.player.p) < AMMOT.reach); },
  spot() { if (this.free || G.safe || !this.s.n || G.rider || G.player.hp <= 0) return null; const m = this.pals().find(m => m.low); return this.low || m ? { id: 'ammo' + this.s.n + (m?.no ?? ''), act: 'ammo', label: `${m && !this.low ? `${m.card.n}に弾を分ける` : '弾薬パックを開く'}　あと${this.s.n}つ` } : null; },
  open() {
    if (!this.spot()) return; const L = this.pals(), P = G.player.p; this.s.n--; this.add(AMMOT.pack); for (const m of L) Coop.to(m, 'am', ['op']); this.show(P); Hunter.save(); Life.stat('ammoopen'); G.feed(L.length ? `弾薬パックを開いた　${L.map(m => m.card.n).join('、')}にも補給` : '弾薬パックを開いた');
  },
  show(p) { Sound.play('magin', { vol: .8 }); Sound.play('bolt', { vol: .5, delay: .12 }); FX.pops.add(new V3(p.x, p.y + .12, p.z), POP.puffring, AMMOT.reach, .6, [2.4, 1.6, .5], { ring: 1, flat: 1 }); },
  heard(d, m) {
    if (!Array.isArray(d)) return; if (d[0] === 'lo') { m.low = !!d[1]; return; } const now = performance.now(); if (d[0] !== 'op' || now < (m.opT || 0) || !m.near || Coop.place || this.free || G.player.hp <= 0 || m.P.p.distanceTo(G.player.p) > AMMOT.reach + 6) return;
    m.opT = now + 1500; this.add(AMMOT.pack); this.show(m.P.p); G.feed(`${m.card.n}が弾を分けてくれた`); Hunter.save();
  },

  // ---- 1フレーム ----
  tick(dt) {
    if (!this.k || G.state !== 'play') return; if (!Roam.on) Roam.show(this.spot()); const now = performance.now(), low = this.low;
    if (Coop.on && (low !== this.lowWas || now > this.lowT)) { this.lowT = now + 4000; Coop.cast('am', ['lo', low ? 1 : 0]); } if (low && low !== this.lowWas && G.time > this.saidT && this.lowWas !== -1) { this.saidT = G.time + 40; G.feed(this.s.n ? '弾が残り少ない。弾薬パックを開ける' : '弾が残り少ない。武器店か24H STOREで補給を'); } this.lowWas = low;
    // どの銃も撃てなくなったら、しばらくして足もとの弾を弾倉1つ分だけ拾う
    if (this.free || G.safe || G.player.hp <= 0 || this.kinds().some(q => this.all(q))) { this.dryT = 0; return; } if ((this.dryT += dt) > 10) { this.dryT = 0; const w = G.gun.cur; w.left += w.mag; Sound.play('magin', { vol: .7 }); G.feed('落ちていた弾を拾った'); }
  },
  // 仕事を受けたときの声かけ
  warn() { if (this.low) G.feed(this.s.n ? '弾が残り少ない' : '弾が残り少ない。先に武器店か24H STOREで補給を'); },
};
for (const [k, f] of [['supply', () => Ammo.full('弾をまとめて補充', 'いま持っている銃の弾を、すべて満タンにする。')], ['parts', () => Ammo.full('拾った弾薬箱', '車の荷台から出てきた弾。全部の銃の弾を満タンにする。', .85)], ['pack', () => Ammo.packs()]]) Object.defineProperty(WARE, k, { get: f });
Roam.DO.ammo = () => Ammo.open(); Roam.ACT.ammo = 'M4 9h16v11H4zM8 9V6h8v3M9 17v-4M12 17v-4M15 17v-4';
COGET.am = 'ammoIn'; Pal.prototype.ammoIn = function (d) { Ammo.heard(d, this); };

// アジトの弾薬箱：仲間全員で使う。模様替えの許しがなくても、入れる、取り出すはできる
// 数は1つにまとめて持たず、各自が「入れた数、取った数」に自分の鍵で署名して持ち寄る。離れている間にそれぞれが出し入れしても、会ったときに正しく足し合わさる
// h.x: { 鍵: { v: 版（時刻）, i: 入れた数, o: 取った数, s: 署名 } }
const Stash = {
  me() { return Base.s.pub || '-'; }, text: (id, p, e) => JSON.stringify(['X', id, p, e.v, e.i, e.o]),
  read(x) { const r = {}, n = v => Number.isInteger(v) && v >= 0; if (x && typeof x === 'object') for (const p of Object.keys(x).slice(0, 8)) { const e = x[p]; if ((p === '-' || Base.okPub(p)) && e && n(e.v) && e.v < 1e14 && n(e.i) && n(e.o) && e.i < 1e6 && e.o < 1e6 && Base.okSig(e.s)) r[p] = { v: e.v, i: e.i, o: e.o, s: e.s }; } return r; },
  net(h) { let n = 0; for (const p in h.x) n += h.x[p].i - h.x[p].o; return n; }, count(h = Base.cur) { return clamp(this.net(h), 0, AMMOT.box); },
  sum(h) { let n = 0; for (const p in h.x) n += h.x[p].v; return n; },
  mine(h) { return h.x[this.me()] ||= { v: 0, i: 0, o: 0, s: '' }; },
  in(h, p) { return p === h.r.o || p === this.me() || h.r.m.some(m => m[0] === p); },
  // 書きかえた自分の分に署名する。版は時刻なので、抜けて入り直しても前より新しくなる
  async sign(h) { const e = this.mine(h); e.v = Math.max(e.v + 1, Date.now()); e.s = await Base.seal(this.text(h.id, this.me(), e)); },
  // 外れた人の分は、持ち主の分に足して、箱の中の数を変えない
  fold(h, p) { const e = h.x[p], a = this.mine(h); if (!e || e === a) return; a.i += e.i; a.o += e.o; delete h.x[p]; },
  // 届いた分のうち、仲間のもので、署名が正しく、新しいものだけを写す
  async merge(h, x) {
    let ch = 0; const X = this.read(x); for (const p in X) { const e = X[p]; if (p === '-' || !this.in(h, p) || e.v <= (h.x[p]?.v || 0) || !await Base.check(p, e.s, this.text(h.id, p, e))) continue; if (e.v > (h.x[p]?.v || 0)) { h.x[p] = e; ch = 1; } } if (h === Base.s.join) for (const p in h.x) if (!this.in(h, p)) { delete h.x[p]; ch = 1; }
    if (h === Base.s.own && this.net(h) < 0) { this.mine(h).i -= this.net(h); await this.sign(h); ch = 2; } return ch; // 離れている間に、同じ1つを2人が取り出していた。持ち主が埋める
  },
  // 1: 入れる、-1: 取り出す
  move(d) {
    return Base.put('x', h => { const e = this.mine(h), n = this.count(h); if (d > 0 ? !Ammo.s.n || n >= AMMOT.box : !n || Ammo.s.n >= AMMOT.hold) { Sound.play('dry', { vol: .5 }); return false; } d > 0 ? e.i++ : e.o++; Ammo.s.n -= d; Hunter.save(); Sound.play(d > 0 ? 'bolt' : 'magin', { vol: .7 }); });
  },
  html() {
    const h = Base.cur, n = this.count(h), a = Ammo.s.n, who = p => p === this.me() ? `${Card.mine().n}（自分）` : p === h.r.o ? h.r.on : h.r.m.find(m => m[0] === p)?.[1] || '仲間', L = [...new Set([h.r.o || '-', ...h.r.m.map(m => m[0]), this.me()])].filter(p => h.x[p]?.v);
    return `<div class="amx"><div>${Ico.svg(Ico.pack)}<p>箱の中<b class="num">${n}<small>/${AMMOT.box}</small></b></p></div><div><p>手持ち<b class="num">${a}<small>/${AMMOT.hold}</small></b></p></div><div class="amb"><button data-am="1" class="go" ${!a || n >= AMMOT.box ? 'disabled' : ''}>1つ入れる</button><button data-am="-1" class="go" ${!n || a >= AMMOT.hold ? 'disabled' : ''}>1つ取り出す</button></div></div>
      <p>弾薬パックは、武器店や24H STOREで買えます。戦いの途中で弾が減ると「弾薬パックを開く」が出て、開くと近くの仲間の弾も一緒に戻ります。</p>${L.length ? `<h4>出し入れの記録</h4><ul class="bsmen">${L.map(p => `<li><b>${who(p)}</b><span>入れた ${h.x[p].i}　取り出した ${h.x[p].o}</span></li>`).join('')}</ul>` : ''}<p class="bsf">仲間は全員、入れることも取り出すこともできます。離れている間の出し入れは、次に同じ部屋に入ったときに合わさります。</p>`;
  },
};
Roam.DO.bsammo = () => Base.open('ammo'); Roam.ACT.bsammo = Roam.ACT.ammo;
