// 弾薬：銃の種類ごとに持ち歩き、撃った分は店かスマホ（LINK≡）で買って補給する。余分に買った弾は弾箱としてかばんに入り、予備が切れると自動で開く。弾薬パックは、開くと自分と近くの仲間の全員に効く
// 値段、持てる数、拾える量はここで変える。each: 1発の値段（G）、box: 弾箱1つの発数、s: マス目に出す短い名前
const AMMO = {
  rifle: { name: 'アサルトの弾', each: .6, box: 60, s: 'アサルト' }, smg: { name: 'サブマシンガンの弾', each: .45, box: 75, s: 'SMG' }, shotgun: { name: 'ショットガンの弾', each: 2.9, box: 12, s: '散弾' }, pistol: { name: 'ピストルの弾', each: .55, box: 30, s: 'ピストル' },
  sniper: { name: 'スナイパーの弾', each: 4.3, box: 10, s: '狙撃' }, lmg: { name: '機関銃の弾', each: .55, box: 90, s: '機関銃' }, launcher: { name: 'ランチャーの榴弾', each: 16, box: 4, s: '榴弾' }, throw: { name: '投げナイフ', each: 40, u: '本' },
};
// carry: 銃の予備弾数のうち、持ち歩ける割合。pack: パック1つで戻る割合。reach: パックが届く距離。hold: 持てるパックの数。low: 残りが少ないとみなす割合。stack: 1マスに重なる数。bag、chest: かばんと弾薬箱のマスの数
const AMMOT = { carry: .75, pack: .35, price: 150, hold: 5, reach: 7, low: .3, stack: 5, bag: 9, chest: 27 };
const AITEM = [...Object.keys(AMMO).filter(k => k !== 'throw'), 'pack']; /* 投げナイフは拾えるので、箱にはしない */ // かばんと弾薬箱に入る品。並び順は保存と通信に使うので、足すときは後ろへ
Ico.pack = '<path d="M34 24v-8q0-6 6-6h20q6 0 6 6v8" stroke-width="6"/><path d="M12 26h76v60H12z" fill="#4e6a52"/><path d="M12 26h76v16H12z" fill="#6f8a5a"/><path d="M42 36h16v14H42z" fill="#ffb020"/><path d="M30 78V64q4-8 8 0v14zM46 78V64q4-8 8 0v14zM62 78V64q4-8 8 0v14z" fill="#ffd76a"/>';
Ico.shell = '<path d="M18 86V42q8-26 16 0v44zM42 86V34q8-28 16 0v52zM66 86V42q8-26 16 0v44z" fill="#ffd76a"/><path d="M18 74h16M42 74h16M66 74h16" stroke-width="5"/><path d="M18 46h16M42 40h16M66 46h16" stroke="#c0602c" stroke-width="6"/>';
// 弾箱の絵。種類の色と、銃の形で見分ける
for (const k in AMMO) Ico['b_' + k] = `<path d="M8 40h84v48H8z" fill="#4a4436"/><path d="M4 26h92v18H4z" fill="${KLOOK[k][0]}"/><path d="M40 36h20v16H40z" fill="#ffd76a"/><path d="M8 56h84v28H8z" fill="#fff6f0" stroke="none"/><path d="M8 40h84v48H8z"/><g transform="translate(14 57) scale(1.5 1.35)" stroke="none" fill="#1a1024"><path d="${KLOOK[k][1]}"/></g>`;
const aName = k => k === 'pack' ? '弾薬パック' : `${AMMO[k].name.replace('の榴弾', 'の弾')}箱`, aIcon = k => Ico.svg(Ico[k === 'pack' ? 'pack' : 'b_' + k]);
// 数を、1マスに重なる数ずつに分けて並べる
const aCells = o => AITEM.flatMap(k => Array.from({ length: Math.ceil((o[k] || 0) / AMMOT.stack) }, (_, i) => [k, Math.min(AMMOT.stack, o[k] - i * AMMOT.stack)]));
const aRoom = (o, k, max) => { const n = o[k] || 0, used = aCells(o).length; return (max - used) * AMMOT.stack + (AMMOT.stack - n % AMMOT.stack) % AMMOT.stack; }; // あといくつ入るか
const Ammo = {
  k: null, k0: {}, free: false, dryT: 0, saidT: 0, lowWas: -1, lowT: 0, // k: 弾倉に入っていない弾（種類ごと）。k0: 射撃場と「終わらない夜」で使う、減らない側の弾
  get s() { return Hunter.s.ammo; },
  // b: かばんの中身。前の版では、パックの数だけを n に持っていた
  read(o) { const n = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 9999) : 0, r = { k: null, b: Object.fromEntries(AITEM.map(k => [k, 0])) }; r.b.pack = o ? Math.min(n(o.b ? o.b.pack : o.n), AMMOT.hold) : 1; if (o?.b) for (const k of AITEM) if (k !== 'pack') r.b[k] = Math.min(n(o.b[k]), aRoom(r.b, k, AMMOT.bag)); if (o?.k && typeof o.k === 'object') { r.k = {}; for (const q in AMMO) r.k[q] = n(o.k[q]); } return r; },
  guns(kind) { return Object.values(G.gun.w).filter(w => !kind || w.kind === kind); },
  kinds() { return [...new Set(this.guns().map(w => w.kind))]; },
  // 予備の弾を持てる数。同じ種類の銃を2丁持つと、その分だけ増える
  cap(kind) { const L = this.guns(kind); return L.length ? Math.round(L.reduce((n, w) => n + w.res, 0) / (this.free ? AMMOT.carry : 1)) : Math.round(WDEF[kind].res * AMMOT.carry); },
  get bag() { return this.s.b; },
  // かばんにあといくつ入るか
  room(k) { const n = aRoom(this.bag, k, AMMOT.bag); return k === 'pack' ? Math.min(n, AMMOT.hold - this.bag.pack) : n; },
  // かばんの弾箱に入っている発数
  extra(kind) { return this.free ? 0 : (this.bag[kind] || 0) * (AMMO[kind].box || 0); },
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
  get low() { const q = G.gun.cur?.kind; return !this.free && !!this.k && !!q && this.rate(q) < AMMOT.low && !this.bag[q]; },
  // 撃てる弾が1発でもあるか
  any() { return this.kinds().some(q => this.all(q) + this.extra(q)); },
  add(k) { for (const q of this.kinds()) if (this.pool[q] < this.cap(q)) this.pool[q] = Math.min(this.cap(q), this.pool[q] + Math.ceil(this.cap(q) * k)); },
  // 休んだときと倒れたときは、弾倉1つ分までしか戻らない。撃てなくて詰むことだけを防ぐ
  floor() { if (this.free) return; for (const w of this.guns()) { const n = w.mag - w.ammo - w.left; if (n > 0) w.left += n; } this.deal(); },

  // ---- 店 ----
  cost(kind, n) { return Math.ceil(n * AMMO[kind].each); },
  // 1種類を満タンまで。お金が足りないときは、買える分だけ
  ware(kind) { const m = this.need(kind), can = Math.floor(Hunter.s.money / AMMO[kind].each), n = m && can ? Math.min(m, can) : m, on = this.guns(kind).length; return { mail: 1, name: AMMO[kind].name, tag: on ? '' : 'いま持っていない銃', text: (t => t.replace(/発/g, AMMO[kind].u || '発'))(m ? n < m ? `買える分だけ、${n}発。満タンまでは${m}発。` : `満タンまで${m}発。` : `${this.all(kind)}発を持っている。`), price: this.cost(kind, n), ic: 'shell', can: () => !this.need(kind) && 'もう満タン', buy: () => { this.k[kind] += n; this.deal(kind); } }; },
  full(name, text, k = 1) { const L = this.kinds().map(q => [q, this.need(q)]).filter(q => q[1]), n = L.reduce((n, q) => n + q[1], 0); return { mail: 1, name, text: n ? `${text}　あと${n}発。` : text, price: Math.ceil(L.reduce((n, q) => n + this.cost(...q), 0) * k), ic: 'ammo', can: () => !this.kinds().some(q => this.need(q)) && 'もう満タン', buy: () => { for (const [q, n] of L) { this.k[q] += n; this.deal(q); } } }; },
  packs() { return { mail: 1, name: '弾薬パック', tag: `手持ち ${this.bag.pack}/${AMMOT.hold}`, text: `戦いの途中で開くと、自分と${AMMOT.reach}m以内の仲間全員の弾が${AMMOT.pack * 100}%戻る。`, price: AMMOT.price, ic: 'pack', can: () => this.bag.pack >= AMMOT.hold ? 'これ以上持てない' : !this.room('pack') && 'かばんがいっぱい', buy: () => { this.bag.pack++; } }; },
  // 満タンのあとも余分に買える弾。かばんに入り、予備が切れると自動で開く
  crate(k) { return { mail: 1, name: aName(k), tag: `かばんに ${this.bag[k]}`, text: `${AMMO[k].box}発入り。満タンでも余分に買える。予備の弾が切れると自動で開く。`, price: this.cost(k, AMMO[k].box), ic: 'b_' + k, can: () => !this.room(k) && 'かばんがいっぱい', buy: () => { this.bag[k]++; } }; },
  // 武器店とスマホの棚。持っている銃の分を先に、続けて手もとにあるほかの銃の分
  shelf() { const on = this.kinds(), own = Object.keys(AMMO).filter(q => !on.includes(q) && Object.keys(Hunter.s.owned).some(i => ITEM[i]?.slot === q)); return [this.full('弾をまとめて補充', 'いま持っている銃の弾を、すべて満タンにする。'), this.packs(), ...on.filter(q => AMMO[q].box).map(q => this.crate(q)), ...on.map(q => this.ware(q)), ...own.map(q => AMMO[q].box ? this.crate(q) : this.ware(q))]; },

  // ---- 弾薬パックを開く。仲間の分も同じだけ戻る ----
  pals() { return Coop.here.filter(m => !Coop.place && m.info.hp > 0 && !m.info.safe && m.P.p.distanceTo(G.player.p) < AMMOT.reach); },
  spot() { if (this.free || G.safe || !this.bag.pack || G.rider || G.player.hp <= 0) return null; const m = this.pals().find(m => m.low); return this.low || m ? { id: 'ammo' + this.bag.pack + (m?.no ?? ''), act: 'ammo', label: `${m && !this.low ? `${m.card.n}に弾を分ける` : '弾薬パックを開く'}　あと${this.bag.pack}つ` } : null; },
  open() {
    if (!this.spot()) return; const L = this.pals(), P = G.player.p; this.bag.pack--; this.add(AMMOT.pack); for (const m of L) Coop.to(m, 'am', ['op']); this.show(P); Hunter.save(); Life.stat('ammoopen'); G.feed(L.length ? `弾薬パックを開いた　${L.map(m => m.card.n).join('、')}にも補給` : '弾薬パックを開いた');
  },
  show(p) { Sound.play('magin', { vol: .8 }); Sound.play('bolt', { vol: .5, delay: .12 }); FX.pops.add(new V3(p.x, p.y + .12, p.z), POP.puffring, AMMOT.reach, .6, [2.4, 1.6, .5], { ring: 1, flat: 1 }); },
  heard(d, m) {
    if (!Array.isArray(d)) return; if (d[0] === 'lo') { m.low = !!d[1]; return; } const now = performance.now(); if (d[0] !== 'op' || now < (m.opT || 0) || !m.near || Coop.place || this.free || G.player.hp <= 0 || m.P.p.distanceTo(G.player.p) > AMMOT.reach + 6) return;
    m.opT = now + 1500; this.add(AMMOT.pack); this.show(m.P.p); G.feed(`${m.card.n}が弾を分けてくれた`); Hunter.save();
  },

  // ---- 1フレーム ----
  tick(dt) {
    if (!this.k || G.state !== 'play') return; if (!Roam.on) Roam.show(this.spot()); const now = performance.now(), low = this.low;
    if (Coop.on && (low !== this.lowWas || now > this.lowT)) { this.lowT = now + 4000; Coop.cast('am', ['lo', low ? 1 : 0]); } if (low && low !== this.lowWas && G.time > this.saidT && this.lowWas !== -1) { this.saidT = G.time + 40; G.feed(this.bag.pack ? '弾が残り少ない。弾薬パックを開ける' : '弾が残り少ない。スマホか店で補給を'); } this.lowWas = low;
    // いまの銃の予備が切れたら、かばんの弾箱を開ける
    const c = G.gun.cur?.kind; if (!this.free && c && !this.pool[c] && this.bag[c]) { this.bag[c]--; this.k[c] += AMMO[c].box; Sound.play('magin', { vol: .6 }); G.feed(`${aName(c)}を開けた　あと${this.bag[c]}箱`); Hunter.save(); }
    // どの銃も撃てなくなったら、しばらくして足もとの弾を弾倉1つ分だけ拾う
    if (this.free || G.safe || G.player.hp <= 0 || this.any()) { this.dryT = 0; return; } if ((this.dryT += dt) > 10) { this.dryT = 0; const w = G.gun.cur; w.left += w.mag; Sound.play('magin', { vol: .7 }); G.feed('落ちていた弾を拾った'); }
  },
  // 仕事を受けたときの声かけ
  warn() { if (this.low) G.feed(this.bag.pack ? '弾が残り少ない' : '弾が残り少ない。先にスマホか店で補給を'); },
};
for (const [k, f] of [['supply', () => Ammo.full('弾をまとめて補充', 'いま持っている銃の弾を、すべて満タンにする。')], ['parts', () => Ammo.full('拾った弾薬箱', '車の荷台から出てきた弾。全部の銃の弾を満タンにする。', .85)], ['pack', () => Ammo.packs()]]) Object.defineProperty(WARE, k, { get: f });
Roam.DO.ammo = () => Ammo.open(); Roam.ACT.ammo = 'M4 9h16v11H4zM8 9V6h8v3M9 17v-4M12 17v-4M15 17v-4';
COGET.am = 'ammoIn'; Pal.prototype.ammoIn = function (d) { Ammo.heard(d, this); };

// スマホ（LINK≡ のショップ）の弾薬売り場。時間を問わず届く
SHOPS.phone = { name: '弾薬の配送', en: 'AMMO DELIVERY', who: 'ritsu', h: '24時間', hi: ['鉄火の弾、どこへでも届ける。', '寝てても箱詰めはできる。何発いる？'], ty: '送った。かばんを見て。', no: 'お金が足りない。うちは前払いだけ。', list: () => Ammo.shelf() };

// アジトの弾薬箱：仲間全員で使う。模様替えの許しがなくても、入れる、取り出すはできる
// 数は1つにまとめて持たず、各自が品ごとの「入れた数、取った数」に自分の鍵で署名して持ち寄る。離れている間にそれぞれが出し入れしても、会ったときに正しく足し合わさる
// h.x: { 鍵: { v: 版（時刻）, i: 入れた数, o: 取った数（どちらも AITEM の順）, l: 記録 [時刻, 品, 数, 名前], s: 署名 } }
const Stash = {
  all: false, q: new Map(), LOG: 20, KEEP: 60,
  me() { return Base.s.pub || '-'; }, text: (id, p, e) => JSON.stringify(['Y', id, p, e.v, e.i, e.o, e.l]), zero: () => AITEM.map(() => 0),
  read(x) {
    const r = {}, n = v => Number.isInteger(v) && v >= 0 && v < 1e6, L = v => Array.isArray(v) && v.length === AITEM.length && v.every(n), old = v => { const a = this.zero(); a[AITEM.indexOf('pack')] = v; return a; }; if (!x || typeof x !== 'object') return r;
    for (const p of Object.keys(x).slice(0, 8)) { const e = x[p]; if ((p !== '-' && !Base.okPub(p)) || !e || !Number.isInteger(e.v) || e.v < 0 || e.v > 1e14 || !Base.okSig(e.s)) continue; if (n(e.i) && n(e.o)) { r[p] = { v: e.v, i: old(e.i), o: old(e.o), l: [], s: '', old: 1 }; continue; } // 前の版は、パックの数だけだった
      if (L(e.i) && L(e.o)) r[p] = { v: e.v, i: e.i, o: e.o, l: (Array.isArray(e.l) ? e.l : []).filter(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < 1e14 && AITEM[q[1]] && Number.isInteger(q[2]) && q[2] && Math.abs(q[2]) < 1e4).slice(-this.KEEP).map(q => [q[0], q[1], q[2], Card.text(q[3], 12)]), s: e.s }; } return r;
  },
  net(h, i) { let n = 0; for (const p in h.x) n += h.x[p].i[i] - h.x[p].o[i]; return n; },
  // 箱の中身
  has(h = Base.cur) { return Object.fromEntries(AITEM.map((k, i) => [k, Math.max(0, this.net(h, i))])); }, count(h) { const o = this.has(h); return AITEM.reduce((n, k) => n + o[k], 0); },
  sum(h) { let n = 0; for (const p in h.x) n += h.x[p].v; return n; },
  mine(h) { return h.x[this.me()] ||= { v: 0, i: this.zero(), o: this.zero(), l: [], s: '' }; },
  in(h, p) { return p === h.r.o || p === this.me() || h.r.m.some(m => m[0] === p); },
  // 書きかえた自分の分に署名する。版は時刻なので、抜けて入り直しても前より新しくなる
  async sign(h) { const e = this.mine(h); delete e.old; e.v = Math.max(e.v + 1, Date.now()); e.s = await Base.seal(this.text(h.id, this.me(), e)); },
  // 前の版の自分の分を、いまの形で署名しなおす
  async fresh() { for (const h of [Base.s.own, Base.s.join]) if (h?.x[this.me()]?.old) await this.sign(h); },
  // 外れた人の分と記録は、持ち主の分に足して、箱の中身を変えない
  fold(h, p) { const e = h.x[p], a = this.mine(h); if (!e || e === a) return; AITEM.forEach((_, i) => { a.i[i] += e.i[i]; a.o[i] += e.o[i]; }); a.l = [...a.l, ...e.l].sort((q, w) => q[0] - w[0]).slice(-this.KEEP); delete h.x[p]; },
  // 届いた分のうち、仲間のもので、署名が正しく、新しいものだけを写す。quiet: 出し入れを流さない（仲間の一覧も変わったとき）
  async merge(h, x, quiet) {
    let ch = 0; const X = this.read(x); for (const p in X) { const e = X[p], w = h.x[p]; if (p === '-' || e.old || !this.in(h, p) || e.v <= (w?.v || 0) || !await Base.check(p, e.s, this.text(h.id, p, e))) continue; if (e.v <= (h.x[p]?.v || 0)) continue; if (!quiet && p !== this.me() && h === Base.cur) this.saw(h, p, w, e); h.x[p] = e; ch = 1; } if (h === Base.s.join) for (const p in h.x) if (!this.in(h, p)) { delete h.x[p]; ch = 1; }
    if (h === Base.s.own && AITEM.some((_, i) => this.net(h, i) < 0)) { const a = this.mine(h); AITEM.forEach((_, i) => { const n = this.net(h, i); if (n < 0) a.i[i] -= n; }); await this.sign(h); ch = 2; } return ch; // 離れている間に、同じ1つを2人が取り出していた。持ち主が埋める
  },
  who(h, p) { return p === this.me() ? Card.mine().n : p === h.r.o ? h.r.on : h.r.m.find(m => m[0] === p)?.[1] || '仲間'; },
  // 仲間の出し入れを、少しまとめて画面の右に流す
  saw(h, p, a, b) { const n = this.who(h, p); AITEM.forEach((k, i) => { for (const [d, s] of [['i', '入れた'], ['o', '取り出した']]) { const c = b[d][i] - (a?.[d][i] || 0); if (c > 0) { const t = `${n}|${k}|${s}`; this.q.set(t, (this.q.get(t) || 0) + c); } } }); if (!this.q.size) return; clearTimeout(this.qt); this.qt = setTimeout(() => { const L = [...this.q]; this.q.clear(); for (const [t, c] of L.slice(0, 4)) { const [n, k, s] = t.split('|'); G.feed(`弾薬箱: ${n}が${aName(k)}を${c}つ${s}`); } }, 1200); },
  // k: 品、d: 1 入れる、-1 取り出す。「まとめて」なら1マス分
  move(k, d) {
    return Base.put('x', h => {
      const e = this.mine(h), i = AITEM.indexOf(k), B = Ammo.bag, o = this.has(h), n = i < 0 ? 0 : Math.min(this.all ? AMMOT.stack : 1, d > 0 ? B[k] : o[k], d > 0 ? aRoom(o, k, AMMOT.chest) : Ammo.room(k)); if (n < 1) { Sound.play('dry', { vol: .5 }); Base.note = d > 0 ? '弾薬箱がいっぱいです。' : k === 'pack' && B.pack >= AMMOT.hold ? `弾薬パックは${AMMOT.hold}つまで持てます。` : 'かばんがいっぱいです。'; if (G.state === 'base') Base.draw(); return false; }
      e[d > 0 ? 'i' : 'o'][i] += n; B[k] -= d * n; const t = Date.now(), z = e.l[e.l.length - 1]; if (z && !z[3] && z[1] === i && z[2] * d > 0 && t - z[0] < 60000) { z[0] = t; z[2] += d * n; } else { e.l.push([t, i, d * n, '']); while (e.l.length > this.LOG && (!e.l[0][3] || e.l.length > this.KEEP)) e.l.shift(); } Base.note = ''; Hunter.save(); Sound.play(d > 0 ? 'bolt' : 'magin', { vol: .7 });
    });
  },
  // 全員の記録を、新しい順に
  log(h) { return Object.entries(h.x).flatMap(([p, e]) => e.l.map(q => ({ t: q[0], k: AITEM[q[1]], n: q[2], w: q[3] || this.who(h, p) }))).sort((a, b) => b.t - a.t).slice(0, 40); },
  html() {
    const h = Base.cur, B = Ammo.bag, grid = (o, max, d) => { const L = aCells(o); return Array.from({ length: Math.max(max, L.length) }, (_, i) => { const c = L[i]; return c ? `<button data-am="${c[0]}" data-d="${d}" aria-label="${aName(c[0])} ${c[1]}つを${d > 0 ? '入れる' : '取り出す'}">${aIcon(c[0])}<small>${c[0] === 'pack' ? 'パック' : AMMO[c[0]].s}</small><b class="num">${c[1]}</b></button>` : '<i></i>'; }).join(''); }, two = n => String(n).padStart(2, '0'), at = t => { const q = new Date(t); return `${q.getMonth() + 1}/${q.getDate()} ${q.getHours()}:${two(q.getMinutes())}`; }, L = this.log(h);
    return `<div class="amx"><div class="aml"><h4>弾薬箱<span class="ams"><button data-am="one" aria-pressed="${!this.all}">1つずつ</button><button data-am="all" aria-pressed="${this.all}">まとめて</button></span></h4><div class="amg">${grid(this.has(h), AMMOT.chest, -1)}</div><h4>かばん　<small>押すと、箱とかばんの間で動きます</small></h4><div class="amg bag">${grid(B, AMMOT.bag, 1)}</div></div>
      <div class="amr"><h4>出し入れの記録</h4><ol>${L.map(q => `<li class="${q.n > 0 ? 'in' : ''}">${aIcon(q.k)}<p><b>${q.w}</b>が${aName(q.k)}を${Math.abs(q.n)}つ${q.n > 0 ? '入れた' : '取り出した'}<small>${at(q.t)}</small></p></li>`).join('') || '<li><p>まだ記録はありません。</p></li>'}</ol></div></div><p class="bsf">弾は LINK≡ のショップか店で買えます。離れている間の出し入れは、次に同じ部屋に入ったときに合わさります。</p>`;
  },
  click(t) { if (t.am === 'one' || t.am === 'all') { this.all = t.am === 'all'; Sound.ui('uiTap'); return Base.draw(); } return this.move(t.am, +t.d); },
};
Roam.DO.bsammo = () => Base.open('ammo'); Roam.ACT.bsammo = Roam.ACT.ammo;
