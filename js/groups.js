// グループチャット：フレンドを招待して作る、8人までの会話。LINK≡ の MESSAGES の「フレンド」に、フレンドと並べて出す
// グループの合鍵（k）を持つ人どうしが直接つながる。つながったときに会話の記録を見くらべ、足りない分を渡しあう。
// 書いた人が閉じていても、先に受けとっただれかから届く。だれかが閉じている間の分は、通知サーバー（push.js）にも預ける
const GRMAX = 6, GMMAX = 8, GLOG = 100, GNAME = 14, GRV = 15; // 入れるグループの数、1グループの人数、残す会話の数、名前の長さ、グループを知っている通信の版
const grNum = v => Number.isFinite(v) ? Math.max(0, v) : 0, grA = v => Array.isArray(v) ? v : [];
const Groups = {
  L: new Map(), byes: new Map(), mem: null, sure: null, pick: new Set(), col: 4, // L: つないでいるグループ、mem: メンバーの画面を開いているグループ、pick と col: 新しく作るときの相手と色
  get s() { return Pals.s; }, get me() { return this.s.code; },

  // ---- 保存。相手から届いた中身も、必ずここの読み方を通す ----
  load(s, o) {
    for (const g of grA(o.gr).slice(0, GRMAX)) { const q = this.base(g); if (!q || s.gr.some(p => p.id === q.id)) continue; q.j = grNum(g.j); for (const m of q.m) m.card = Dev.keep(grA(g.m).find(p => p?.c === m.c)?.card); q.log = grA(g.log).slice(-GLOG).map(m => this.msg(m)).filter(Boolean); q.inv = grA(g.inv).slice(0, GMMAX).filter(v => v && Pals.okCode(v.c) && Pals.okId(v.n, 16)).map(v => ({ c: v.c, n: v.n, d: v.d ? 1 : 0, p: v.p ? 1 : 0 })); s.gr.push(q); }
    for (const e of grA(o.gi).slice(-8)) { const q = this.offer(e, e?.c); if (q) { q.no = e.no ? 1 : 0; s.gi.push(q); } }
    for (const q of grA(o.gl).slice(-6)) if (q && Pals.okId(q.k, 32)) s.gl.push({ k: q.k, t: grNum(q.t) });
  },
  base(g) { const n = Card.text(g?.n, GNAME); return n && Pals.okId(g.id, 16) && Pals.okId(g.k, 32) ? { id: g.id, k: g.k, n, co: CARDCOL[g.co] ? g.co : 4, nt: grNum(g.nt), m: grA(g.m).slice(0, 40).map(q => this.who(q)).filter(Boolean) } : null; },
  who(q) { return q && Pals.okCode(q.c) ? { c: q.c, t: grNum(q.t), x: q.x ? 1 : 0, card: Card.read(q.card) } : null; },
  offer(e, c) { const q = this.base(e); return q && Pals.okCode(c) && Pals.okId(e.iv, 16) ? { ...q, c, iv: e.iv, no: 0 } : null; },
  msg(m) { if (!m || !Pals.okId(m.i, 8, 20) || !Pals.okCode(m.c)) return null; const t = Card.text(m.t, 200), r = /^\d{6}$/.test(m.r) ? m.r : undefined; return t ? { i: m.i, c: m.c, n: Card.text(m.n, Card.MAX) || Card.NAME, t, a: grNum(m.a), r, y: m.y ? 1 : undefined, g: grA(m.g).filter(c => Pals.okCode(c)).slice(0, 40), p: grA(m.p).filter(c => Pals.okCode(c)).slice(0, 40) /* 通知サーバーに預けた相手 */ } : null; },

  // ---- 探す ----
  at(cur) { return this.s.gr.find(g => 'g:' + g.id === cur); }, inv(cur) { return this.s.gi.find(e => !e.no && 'i:' + e.id === cur); },
  has(cur) { return cur === 'gnew' ? !!this.s.on : !!(this.at(cur) || this.inv(cur)); },
  list(g) { return g.m.filter(q => !q.x); }, size(g) { return this.list(g).length + 1; },
  on(g, c) { return [...this.L.get(g.id)?.u.values() || []].some(p => p.c === c); }, online(g) { return this.list(g).filter(q => this.on(g, q.c)).length; },
  card(g, c) { return c === this.me ? Card.mine() : Pals.of(c) ? Pals.card(Pals.of(c)) : g.m.find(q => q.c === c)?.card; },
  // その人と一緒に入っているグループの名前
  shared(c) { return this.s.gr.filter(g => this.list(g).some(q => q.c === c)).map(g => `「${g.n}」`).join(''); },
  talking(g) { return Pals.showing('g:' + g.id) && this.mem !== g.id; },

  // ---- つなぐ ----
  start() { this.s.gr.forEach((g, i) => this.link(g, 6000 + i * 1500)); for (const q of this.s.gl) this.bye(q); },
  stop() { for (const l of [...this.L.values(), ...this.byes.values()]) l.seat.leave(); this.L.clear(); this.byes.clear(); },
  link(g, wait) {
    if (this.L.has(g.id)) return; const l = { u: new Map(), got: new Map() }; this.L.set(g.id, l); l.seat = new Seat('g:' + g.k, { wait, reset: () => { l.u.clear(); Pals.draw(); }, set: r => {
      for (const k of ['hi', 'sy', 'msg', 'ack', 'bye']) l[k] = r.makeAction(k); const live = f => (d, { userId }) => { if (this.L.get(g.id) === l && !this.flood(l, userId)) f(d, userId); };
      r.onUserJoin(({ userId }) => netSend(l.hi, this.pres(g, 1), userId)); r.onUserLeave(({ userId }) => { if (l.u.delete(userId)) Pals.draw(); });
      l.hi.onMessage(live((d, u) => this.hello(g, l, d, u))); l.sy.onMessage(live((d, u) => this.take(g, l, u, grA(d)))); l.msg.onMessage(live((d, u) => { if (!l.u.has(u) || l.u.get(u).c === d?.c) this.take(g, l, u, [d], grA(d?.s)); }));
      l.ack.onMessage(live((d, u) => { const c = l.u.get(u)?.c; if (c) this.got(g, c, grA(d)); })); l.bye.onMessage(live((d, u) => { l.u.delete(u); if (this.join(g, { c: d?.[0], t: d?.[1], x: 1 })) Hunter.save(); Pals.draw(); }));
    } });
  },
  flood(l, u) { const now = Date.now(), L = (l.got.get(u) || []).filter(t => now - t < 10000); if (L.length > 60) return true; L.push(now); l.got.set(u, L); return false; },
  // 自分のこと。つながった直後は、グループの名前、メンバー、持っている会話の一覧も添える
  pres(g, all) { return Dev.seal({ v: NETV, c: this.me, j: g.j, card: Card.mine(), room: Coop.open ? Coop.code : null, s: all ? { g: { n: g.n, co: g.co, nt: g.nt }, m: this.pack(g), h: g.log.filter(m => !m.y).map(m => m.i) } : undefined }, this.L.get(g.id)?.seat); },
  pack(g) { return [...g.m, { c: this.me, t: g.j, x: 0, card: Card.mine() }]; },
  tell(g, all) { const l = this.L.get(g.id); if (l?.u.size) netSend(l.hi, this.pres(g, all)); }, tellAll() { for (const g of this.s.gr) this.tell(g); },
  hello(g, l, d, u) {
    if (!d || !Pals.okCode(d.c)) return; l.u.set(u, { c: d.c, room: /^\d{6}$/.test(d.room) ? d.room : null }); let ch = this.join(g, { c: d.c, t: d.j, card: d.card }, 1); const s = d.s, e = g.m.find(q => q.c === d.c); if (e) e.card = Dev.card(d.card, u, 'g:' + g.k, c => { if (e.card === c) { Hunter.save(); Pals.draw(); } });
    if (s && typeof s === 'object') { ch = this.name(g, s.g) || ch; for (const q of grA(s.m).slice(0, 41)) ch = this.join(g, q) || ch; const h = grA(s.h).slice(0, GLOG), H = new Set(h); this.got(g, d.c, h); this.give(g, l, u, g.log.filter(m => !H.has(m.i))); } if (ch) Hunter.save(); if (d.q) netSend(l.hi, this.pres(g, 1), u); Pals.draw();
  },
  // 最初の合図が届かなかった人がいれば、もう一度送る
  beat() { for (const g of this.s.gr) { const l = this.L.get(g.id); if (l?.hi && l.seat.peers().length > l.u.size) netSend(l.hi, { ...this.pres(g, 1), q: 1 }); } },
  // 足りない会話を渡す。その人が入る前の会話は渡さない
  give(g, l, u, L) { const c = l.u.get(u)?.c, t = c === this.me ? g.j : g.m.find(q => q.c === c)?.t; if (t === undefined) return; L = L.filter(m => !m.y && (m.a >= t || m.c === c)).map(m => ({ i: m.i, c: m.c, n: m.n, t: m.t, a: m.a, r: m.r })); if (L.length) netSend(l.sy, L, u); },
  got(g, c, ids) { const H = new Set(ids.slice(0, GLOG)); let ch = false; if (c === this.me) return; for (const m of g.log) if (m.c === this.me && H.has(m.i) && !m.g.includes(c)) { m.g.push(c); ch = true; } if (ch) { Hunter.save(); Pals.draw(); } },
  // 入った、抜けたの記録。それぞれの人の時計で新しいほうを残す。live: 本人とつながっている
  join(g, d, live) {
    const q = this.who(d); if (!q || q.c === this.me) return false; const e = g.m.find(p => p.c === q.c); if (e) { const x = e.x; if (live) { q.t = Math.max(q.t, x ? e.t + 1 : e.t); e.card = q.card; } else if (q.t <= e.t) return false; e.t = q.t; e.x = q.x; if (x === q.x) return !!live; } else { if (g.m.length >= 40 || (!q.x && this.size(g) >= GMMAX * 2)) return false; g.m.push(q); if (q.x) return true; }
    if (!q.x) g.inv = g.inv.filter(v => v.c !== q.c); this.line(g, `${(e || q).card.n}が${q.x ? '退出' : '参加'}しました`); return true;
  },
  line(g, t) { this.put(g, [{ i: Net.id(12), c: this.me, n: Card.NAME, t, a: Date.now(), y: 1, g: [] }]); },
  name(g, d) { const n = Card.text(d?.n, GNAME); if (!n || !(grNum(d.nt) > g.nt)) return false; g.n = n; g.co = CARDCOL[d.co] ? d.co : g.co; g.nt = d.nt; return true; },

  // ---- 会話 ----
  put(g, L) { g.log.push(...L); g.log.sort((a, b) => a.a - b.a); if (g.log.length > GLOG) g.log.splice(0, g.log.length - GLOG); Hunter.save(); },
  send(g, t, r) { const m = this.msg({ i: Net.id(12), c: this.me, n: Card.mine().n, t, a: Date.now(), r }), l = this.L.get(g.id); if (!m) return; this.put(g, [m]); Push.soon(); if (l?.u.size) netSend(l.msg, { ...m, g: undefined, p: undefined, s: [...l.u.values()].map(p => p.c) }); Pals.draw(); $('mlog').scrollTop = 1e6; },
  // 受けとる。s: 書いた人から直接届いた人の一覧。ここにいない人へは、こちらから回す
  take(g, l, u, D, s) {
    const now = Date.now(), have = new Set(g.log.map(m => m.i)), all = D.slice(0, GLOG).map(d => this.msg({ ...d, y: 0, g: [], p: [], a: Math.min(now, grNum(d?.a) || now) })).filter(Boolean); if (!all.length) return; netSend(l.ack, all.map(m => m.i), u); let L = all.filter(m => !have.has(m.i) && have.add(m.i)); if (!L.length) return; this.put(g, L); L = L.filter(m => g.log.includes(m)); if (!L.length) return;
    const from = l.u.get(u)?.c; for (const [v, p] of l.u) if (v !== u && p.c !== from && !s?.includes(p.c)) this.give(g, l, v, L.filter(m => m.c !== p.c));
    const N = L.filter(m => m.c !== this.me), m = N.at(-1), seen = this.talking(g), k = 'fr_g:' + g.id; if (m) { const q = Link.note('messages', g.n, N.length > 1 ? `新しいメッセージが${N.length}件あります` : m.r ? `${m.n}に、いっしょに遊ぼうと誘われました` : `${m.n}：${m.t.slice(0, 40)}`, { k, go: k, one: 1, quiet: seen }); if (seen) { Link.read(p => p.id === q.id); Sound.play('lkNote', { vol: .2 }); } } Hunter.save(); Pals.draw();
  },
  play(g) { const on = this.online(g); if (!Pals.room()) return; if (on || !g.log.some(m => m.c === this.me && !m.g.length && m.r === Coop.code)) this.send(g, 'いっしょに遊ぼう！', Coop.code); Link.say(on ? `誘いを送りました。先に来た${Coop.MAX - Coop.size}人が入れます。` : 'いまはだれともつながっていません。つながった人から順に、誘いが届きます。'); },

  // ---- 作る、招待する、抜ける ----
  make() {
    const s = this.s, n = Card.text($('gname')?.value, GNAME) || Card.text(Card.mine().n + 'のグループ', GNAME); if (s.gr.length >= GRMAX) return Link.say(`グループは${GRMAX}つまでです。`); const now = Date.now(), g = { id: Net.id(16), k: Net.id(32), n, co: this.col, nt: now, j: now, m: [], log: [], inv: [] };
    s.gr.push(g); this.line(g, 'グループを作りました'); this.link(g); for (const c of this.pick) this.invite(g, c, 1); this.pick.clear(); this.to(g); Link.say(g.inv.length ? `「${n}」を作り、${g.inv.length}人を招待しました。` : `「${n}」を作りました。「メンバー」から招待できます。`);
  },
  to(g, mem) { document.activeElement?.blur?.(); Hunter.save(); Pals.cur = 'g:' + g.id; this.mem = mem ? g.id : null; Pals.draw(); $('mlog').scrollTop = mem ? 0 : 1e6; },
  // フレンドの部屋を通して届ける。相手が閉じていれば、次につながったときに届く
  invite(g, c, quiet) {
    const f = Pals.of(c); if (!f || g.inv.some(v => v.c === c) || this.list(g).some(q => q.c === c)) return; if (this.size(g) + g.inv.length >= GMMAX) return quiet ? undefined : Link.say(`1つのグループは${GMMAX}人までです。`); const l = Pals.L.get(c), old = l?.user && !(l.v >= GRV); g.inv.push({ c, n: Net.id(16), d: 0, a: Date.now() }); Hunter.save(); Push.soon(); if (l) this.deliver(f, l);
    if (!quiet) Link.say(old ? '相手のゲームが古い版です。相手が読み込み直すと届きます。' : l?.user ? '招待を送りました。' : '招待しました。相手がゲームを開くと届きます。'); Pals.draw();
  },
  deliver(f, l) { if (l.user && l.v >= GRV) for (const g of this.s.gr) for (const v of g.inv) if (v.c === f.c) netSend(l.gi, { id: g.id, k: g.k, n: g.n, co: g.co, nt: g.nt, m: this.pack(g), iv: v.n }, l.user); },
  async cancel(g, c) {
    const v = g.inv.find(v => v.c === c), l = Pals.L.get(c), f = Pals.of(c); if (!v) return; if (v.p && !v.d && !l?.user && f && !await Push.recall(f.k, c, v.n)) v.d = 1; // 預けた招待は、サーバーに残っているときだけ取り戻せる
    if (v.d && !l?.user) return Link.say('もう相手に届いているので、相手がゲームを開いているときに取り消せます。'); if (l?.user && l.v >= GRV) netSend(l.gi, { id: g.id, iv: v.n, off: 1 }, l.user); g.inv = g.inv.filter(q => q !== v); Hunter.save(); Pals.draw(); },
  // 招待が届いた。返事は 0: 断った、1: 入った、2: 届いた
  invited(f, l, d) {
    if (!d || typeof d !== 'object') return; const s = this.s, say = ok => netSend(l.ga, { id: d.id, iv: d.iv, ok }, l.user), e = s.gi.find(e => e.id === d.id); if (d.off) { if (e && e.iv === d.iv && e.c === f.c) this.drop(e); return Pals.draw(); }
    const q = this.offer(d, f.c); if (!q) return; if (s.gr.some(g => g.id === q.id)) return say(1); if (e?.iv === q.iv) { if (e.no) return say(0); Object.assign(e, q); say(2); } else { s.gi = s.gi.filter(p => p !== e); if (s.gi.length >= 8) { const i = s.gi.findIndex(p => p.no); if (i < 0) return; s.gi.splice(i, 1); } s.gi.push(q); say(2); const k = 'fr_i:' + q.id; Link.note('messages', `グループ「${q.n}」`, `${Pals.card(f).n}から招待が届きました`, { k, go: k, one: 1 }); } Hunter.save(); Pals.draw();
  },
  answered(f, d) { const g = this.s.gr.find(g => g.id === d?.id), v = g?.inv.find(v => v.c === f.c && v.n === d.iv); if (!v) return; if (d.ok === 2) v.d = 1; else { g.inv = g.inv.filter(q => q !== v); if (!d.ok) this.line(g, `${Pals.card(f).n}は招待を断りました`); } Hunter.save(); Pals.draw(); },
  drop(e) { this.s.gi = this.s.gi.filter(q => q !== e); Link.read(q => q.k === 'fr_i:' + e.id); Hunter.save(); },
  reply(e, ok) { const l = Pals.L.get(e.c); if (l?.user) netSend(l.ga, { id: e.id, iv: e.iv, ok }, l.user); },
  accept(e) {
    const s = this.s; if (s.gr.length >= GRMAX) return Link.say(`グループは${GRMAX}つまでです。どれかを抜けると入れます。`); const old = e.m.find(q => q.c === this.me), gone = s.gl.find(q => q.k === e.k), g = { id: e.id, k: e.k, n: e.n, co: e.co, nt: e.nt, j: Math.max(Date.now(), (old?.t || 0) + 1, (gone?.t || 0) + 1), m: e.m.filter(q => q.c !== this.me), log: [], inv: [] };
    s.gl = s.gl.filter(q => q !== gone); this.byes.get(e.k)?.seat.leave(); this.byes.delete(e.k); s.gr.push(g); this.drop(e); this.reply(e, 1); this.line(g, 'グループに参加しました'); this.link(g); this.to(g);
  },
  refuse(e) { e.no = 1; Link.read(q => q.k === 'fr_i:' + e.id); this.reply(e, 0); Hunter.save(); Pals.cur = null; Pals.draw(); },
  // 抜ける。だれもいなければ、次にだれかと会えたときに伝える
  quit(g) {
    const s = this.s, l = this.L.get(g.id), q = { k: g.k, t: Math.max(Date.now(), g.j + 1) }; for (const v of g.inv) { const p = Pals.L.get(v.c); if (p?.user && p.v >= GRV) netSend(p.gi, { id: g.id, iv: v.n, off: 1 }, p.user); } this.L.delete(g.id); s.gr = s.gr.filter(p => p !== g); Link.read(p => p.k === 'fr_g:' + g.id); this.mem = null; Pals.cur = null;
    if (l?.u.size) { netSend(l.bye, [this.me, q.t]); setTimeout(() => l.seat.leave(), 1500); } else { l?.seat.leave(); if (g.m.some(p => !p.x)) { s.gl = [...s.gl, q].slice(-6); this.bye(q); } } Hunter.save(); Pals.draw(); Link.say(`「${g.n}」を抜けました。`);
  },
  bye(q) { if (this.byes.has(q.k)) return; const l = {}; this.byes.set(q.k, l); l.seat = new Seat('g:' + q.k, { set: r => { const b = r.makeAction('bye'); r.onUserJoin(({ userId }) => { netSend(b, [this.me, q.t], userId); setTimeout(() => { if (this.byes.get(q.k) !== l) return; l.seat.leave(); this.byes.delete(q.k); this.s.gl = this.s.gl.filter(p => p !== q); Hunter.save(); }, 3000); }); } }); },
  // フレンドを外したら、その人への返事待ちの招待も消す
  unfriend(c) { for (const g of this.s.gr) g.inv = g.inv.filter(v => v.c !== c); },
  rename(g, n, co) { n = Card.text(n, GNAME); if (!n) return Link.say('名前を入れてください。'); if (n === g.n && co === g.co) return; g.n = n; g.co = co; g.nt = Math.max(Date.now(), g.nt + 1); Hunter.save(); this.tell(g, 1); Pals.draw(); },

  // ---- 画面 ----
  icon(g) { return `<span class="cic gic" style="--c:${CARDCOL[g.co]}">${[...g.n][0]}</span>`; },
  // 左の一覧に並べる行。届いた招待は、いつも上に出す
  rows() {
    const cur = Pals.cur, B = (k, g, t, on) => { const n = Link.unread('messages', 'fr_' + k); return `<button data-f="${k}" aria-pressed="${k === cur}" class="${on ? 'on' : ''}">${this.icon(g)}<span><b>${g.n}</b><small>${t}</small></span>${n ? `<em class="num">${n}</em>` : ''}</button>`; };
    return [...this.s.gi.filter(e => !e.no).map(e => ({ on: 2, a: e.nt, h: B('i:' + e.id, e, 'グループに招待されています') })), ...this.s.gr.map(g => { const m = g.log.at(-1), on = this.online(g) > 0; return { on: +on, a: m?.a || g.j, h: B('g:' + g.id, g, `${this.size(g)}人　${m ? (m.y ? '' : (m.c === this.me ? 'あなた' : m.n) + '：') + m.t : ''}`, on) }; })];
  },
  draw(cur) { if (cur === 'gnew') return this.drawNew(); const e = this.inv(cur), g = this.at(cur); if (e) return this.drawInv(e); this.mem === g.id ? this.drawMem(g) : this.drawTalk(g); },
  head(g, t, b = '') { $('mhead').style.setProperty('--c', CARDCOL[g.co]); $('mhead').innerHTML = `${this.icon(g)}<span><b>${g.n}</b><small>${t}</small></span>${b}`; },
  // 名前を書いている途中で欄が消えないように、枠は一度だけ作り、中身だけ替える
  frame(k, h) { const E = $('mlog'); if (E.querySelector('[data-gk]')?.dataset.gk === k) return; E.innerHTML = `<div class="padd" data-gk="${k}">${h}</div>`; E.scrollTop = 0; },
  cols(co) { return CARDCOL.map((c, i) => `<button data-gc="${i}" aria-label="色 ${i + 1}" aria-pressed="${i === co}" style="--c:${c}"></button>`).join(''); },
  field(v, b) { return `<div class="pin"><input id="gname" type="text" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="${GNAME}" enterkeyhint="done" placeholder="グループの名前（${GNAME}文字まで）" aria-label="グループの名前" value="${v}">${b}</div><div class="ccs" id="gcol"></div>`; },
  drawNew() {
    $('mhead').style.setProperty('--c', '#48dcf0'); $('mhead').innerHTML = `<span><b>グループを作る</b><small>あなたを入れて${GMMAX}人まで</small></span>`; Pals.foot('gnew', '<button data-ga="make" class="go">作って招待する</button>'); this.frame('gnew', this.field('', '') + '<h4>招待するフレンド</h4><div class="glist" id="gfr"></div>'); $('gcol').innerHTML = this.cols(this.col); for (const c of this.pick) if (!Pals.of(c)) this.pick.delete(c);
    $('gfr').innerHTML = this.s.fr.map(f => { const on = this.pick.has(f.c); return `<button class="prq" data-gp="${f.c}" aria-pressed="${on}">${Card.view(Pals.card(f))}<em class="gck">${on ? '✓' : ''}</em></button>`; }).join('') || '<p>フレンドがまだいません。先に「フレンドを追加」で登録すると、招待できます。グループだけ先に作ることもできます。</p>';
  },
  drawInv(e) {
    const f = Pals.of(e.c), M = e.m.filter(q => !q.x && q.c !== this.me), on = Pals.online(e.c); this.head(e, `${f ? Pals.card(f).n : 'フレンド'}からの招待`); Pals.foot('i:' + e.id, '<button data-ga="yes" class="go">参加する</button><button data-ga="no">断る</button>');
    this.frame('i:' + e.id, '<div id="giv"></div>'); $('giv').innerHTML = `<h4>いまのメンバー　${M.length}人</h4><div class="glist">${M.map(q => `<div class="prq">${Card.view(this.card(e, q.c) || q.card)}</div>`).join('')}</div><p>参加すると、メンバー全員と会話でき、フレンドの申請も送りあえます。メンバーの端末には、あなたのフレンドコードと IP アドレス（回線の番号）が伝わります。${on ? '' : '招待した人が閉じていても、参加できます。'}</p>`;
  },
  drawMem(g) {
    const M = this.list(g), L = this.s.fr.filter(f => !M.some(q => q.c === f.c) && !g.inv.some(v => v.c === f.c)), s = this.s, sure = this.sure === g.id; this.head(g, `${this.size(g)}人のメンバー`, '<button data-ga="talk">会話へ戻る</button>'); Pals.foot('gm:' + g.id, `<p>グループは${GMMAX}人までです。だれでも招待と名前の変更ができます。</p>`);
    this.frame('gm:' + g.id, `<h4>メンバー</h4><div class="glist" id="gml"></div><h4>フレンドを招待</h4><div class="glist" id="gfr"></div><h4>名前と色</h4>${this.field(g.n, '<button data-ga="name">変更する</button>')}<button data-ga="quit" id="gquit"></button>`);
    const st = q => Pals.of(q.c) ? '<em class="pon">フレンド</em>' : Pals.asks.some(a => a.c === q.c) ? `<button class="go" data-gf="${q.c}">申請を承認</button>` : s.pend.some(p => p.c === q.c) ? '<em class="pon">申請中</em>' : `<button class="go" data-gf="${q.c}">フレンド申請</button>`;
    $('gml').innerHTML = `<div class="prq on">${Card.view(Card.mine())}<em class="pon">あなた</em></div>` + M.map(q => `<div class="prq ${this.on(g, q.c) ? 'on' : ''}">${Card.view(this.card(g, q.c))}${st(q)}</div>`).join('');
    $('gfr').innerHTML = g.inv.map(v => `<div class="prq">${Card.view(Pals.card(Pals.of(v.c) || {}))}<em class="pon">${v.d ? '返事待ち' : '相手が開くと届きます'}</em><button data-gx="${v.c}">取り消す</button></div>`).join('') + L.map(f => `<div class="prq ${Pals.online(f.c) ? 'on' : ''}">${Card.view(Pals.card(f))}<button class="go" data-gi="${f.c}">招待する</button></div>`).join('') || '<p>招待できるフレンドはいません。</p>';
    $('gcol').innerHTML = this.cols(g.co); if (document.activeElement?.id !== 'gname') $('gname').value = g.n; $('gquit').textContent = sure ? '本当に抜ける（この端末の会話も消えます）' : 'グループを抜ける';
  },
  drawTalk(g) {
    const on = this.online(g), E = $('mlog'), k = 'g:' + g.id, end = E.scrollHeight - E.scrollTop - E.clientHeight < 60 || Pals.lc !== k; Pals.lc = k; let d = '', w = ''; this.head(g, `${this.size(g)}人　${on ? `ほかに${on}人がオンライン` : Pals.off(this.L.get(g.id)?.seat).replace(/^(?=オフ)/, 'ほかの人は').replace(/^(?=探)/, 'ほかの人を')}`, (on ? '' : '<button data-pa="re">つなぎ直す</button>') + '<button data-ga="mem">メンバーと招待</button>');
    E.innerHTML = g.log.map(m => { const q = Pals.day(m.a), me = m.c === this.me, h = q !== d ? `<p class="dy">${q}</p>` : ''; if (h) w = ''; d = q; if (m.y) { w = ''; return `${h}<p class="dy">${m.t}</p>`; } const c = this.card(g, m.c), who = me || w === m.c ? '' : `<b class="who" style="--c:${CARDCOL[c?.c] || '#fff'}">${c?.n || m.n}</b>`; w = m.c; const live = m.r && [...this.L.get(g.id)?.u.values() || []].some(p => p.c === m.c && p.room === m.r);
      return `${h}<div class="ms1 ${me ? 'me' : ''}">${who}${m.t}${m.r && !me ? `<button data-pj="${m.r}" ${live ? '' : 'disabled'}>${Coop.code === m.r ? '参加しています' : live ? '参加する' : 'この誘いは終わりました'}</button>` : ''}<time class="num">${me ? (m.g.length ? `${m.g.length}人に届きました　` : m.p.length ? '預けました　' : 'だれかが開くと届きます　') : ''}${Pals.time(m.a)}</time></div>`; }).join(''); if (end) E.scrollTop = 1e6; Pals.talkFoot(k, on);
  },
  click(d) {
    if (d.ga !== 'quit') this.sure = null; const g = this.at(Pals.cur), e = this.inv(Pals.cur); if (d.gp) { this.pick.has(d.gp) ? this.pick.delete(d.gp) : 1 + this.pick.size >= GMMAX ? Link.say(`1つのグループは${GMMAX}人までです。`) : this.pick.add(d.gp); Pals.draw(); return true; } if (d.gc) { if (g) this.rename(g, g.n, +d.gc); else { this.col = +d.gc; Pals.draw(); } return true; }
    if (g && d.gf) { Pals.ask(d.gf); Pals.draw(); return true; } if (g && d.gi) { this.invite(g, d.gi); return true; } if (g && d.gx) { this.cancel(g, d.gx); return true; } if (!d.ga) return false;
    ({ make: () => this.make(), yes: () => e && this.accept(e), no: () => e && this.refuse(e), mem: () => g && this.to(g, 1), talk: () => g && this.to(g), name: () => g && this.enter(), quit: () => { if (!g) return; if (this.sure === g.id) return this.quit(g); this.sure = g.id; Pals.draw(); } })[d.ga]?.(); return true;
  },
  // 名前の欄で確定したとき
  enter() { const g = this.at(Pals.cur), i = $('gname'), v = i.value; i.blur(); if (g) { this.rename(g, v, g.co); i.value = g.n; } },
};
