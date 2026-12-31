// 今日やること：LINK≡ のホームで、アプリの一覧から横へめくると出る。今日、今週、いま、期間限定の4つの組
// ここでは何も保存しない。どの札も、もとの記録（オークション、レイド、銀行、依頼など）をその場で読んで作る
// 足し方：TODAY に1行足す。g: 組（TGROUP の id）、c: 絵の色、i: 絵、f: 中身を返す関数（出さないときは null）
//   中身 { st, t: 見出し, s: 説明, r: もらえる額など, n: [いま, ぜんぶ], go: 押したときの行き先 }
//   st: 'do' まだやっていない（数に入る）、'done' 済み、'info' 知らせるだけ、'lock' まだ開いていない
//   go: ['app', アプリ, 引数]、['site', 施設の id]、または関数。1ページに4枚。こえた分は、同じ組の次のページへ回る
const TPER = 4;
const TGROUP = [
  { id: 'day', name: '今日', end: () => (Clock.day() + 1) * DAY - JST, note: '0時に入れ替わり' }, { id: 'week', name: '今週', end: () => Market.monday(Market.week() + 1), note: '月曜0時に入れ替わり' },
  { id: 'now', name: 'いま', note: '受け取れる物と、次の目標' }, { id: 'lim', name: '期間限定', note: 'いま出やすい物' },
];
const TICO = { torii: '<path d="M6 11q18 5 36 0M10 20h28M15 13v27M33 13v27M24 13v7"/>',
  gavel: '<path d="M18 8l14 14M12 14l14 14M15 11l-3 3M29 25l-3 3M32 22l-3 3M24 20l18 18-4 4-18-18"/><path d="M6 42h20" class="a"/>', raid: '<path d="M8 22C8 10 16 6 24 6s16 4 16 16c0 6-3 9-6 11v8H14v-8c-3-2-6-5-6-11z"/><circle cx="17" cy="23" r="3.500" class="a"/><circle cx="31" cy="23" r="3.500" class="a"/><path d="M21 41v-5M27 41v-5" class="a"/>',
  mark: '<path d="M24 5l16 6v12c0 10-7 16-16 20C15 39 8 33 8 23V11z"/><path d="M16 24l6 6 11-12" class="a"/>', time: '<circle cx="24" cy="27" r="16"/><path d="M19 5h10M24 5v6"/><path d="M24 18v9l6 4" class="a"/>',
  bike: '<circle cx="11" cy="32" r="7"/><circle cx="37" cy="32" r="7"/><path d="M11 32l8-13h12l6 13M28 13h6"/><path d="M19 19l6 11h-7" class="a"/>', tower: '<path d="M14 43V16l10-11 10 11v27zM8 43h32"/><path d="M20 22h8M20 29h8M21 43v-7h6v7" class="a"/>',
  exam: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="9" class="a"/><path d="M24 3v9M24 36v9M3 24h9M36 24h9"/>', crown: '<path d="M7 14l9 9 8-14 8 14 9-9-4 24H11z"/><path d="M12 42h24" class="a"/>', gem: '<path d="M14 8h20l9 11-19 22L5 19z"/><path d="M5 19h38M18 19l6 22 6-22" class="a"/>',
};
const TODAY = [
  // ---- 今日 ----
  { g: 'day', i: 'gem', c: ['#ff7ac8', '#a0286a'], f() { return Login.done ? null : { st: 'do', t: 'ログインボーナス', s: `ガチャチケットが1枚もらえる。通算${Login.s.n}日`, go: () => Login.show() }; } }, // 受け取ったら消える
  { g: 'day', i: 'torii', c: ['#ff5a4a', '#a81218'], f() { if (!NY.on) return null; const n = NY.todo(), s = NY.s; return { st: n ? 'do' : 'done', t: '黄昏の正月', s: n ? [s.fu[NY.now.d] ? '' : '大抽選会', s.om[NY.now.d] ? '' : 'おみくじ', s.pray.length ? '' : '初詣', n > (s.om[NY.now.d] ? 0 : 1) + (s.fu[NY.now.d] ? 0 : 1) + (s.pray.length ? 0 : 1) ? 'お年玉' : ''].filter(Boolean).join('、') : '今日の分は受け取り済み', r: n ? `残り${n}つ` : '', go: () => NYUI.open() }; } }, // 1月1日〜10日だけ
  { g: 'day', i: 'gavel', c: ['#ffc84a', '#8a3a1c'], f() {
    if (!Auc.can()) return { st: 'lock', t: '闇オークション', s: `一点物が毎日${AUC.n}品。金持ちと競り合う`, r: `Lv.${AUC.lv}から`, go: ['site', 'auction'] };
    const L = Auc.today(), s = Auc.s, rest = L.filter(k => s.r[k] === undefined && !LOT[k].own()), won = L.filter(k => s.r[k] === 1).length; if (!L.length) return null;
    return { st: rest.length ? 'do' : 'done', t: '闇オークション', s: s.cur ? `「${LOT[s.cur.id].name}」の競りが途中です` : rest.length ? rest.map(k => LOT[k].name).join('、') : won ? `今日は${won}品を落札` : '今日の競りはすべて終わり', n: [L.length - rest.length, L.length], r: rest.length ? `残り${rest.length}品` : '', go: ['site', 'auction'] };
  } },
  { g: 'day', i: 'request', c: ['#ff4f7a', '#a01c6a'], f() {
    const lv = Life.level(), n = Object.values(Worn.s.n).reduce((a, b) => a + b, 0), L = [...DIRE.map(q => ({ q, p: q.pay })), ...BOOK.map(q => ({ q, one: !Book.n(q.id), p: Book.rank(q).reward * (Book.n(q.id) ? 1 : 1.5) }))].filter(o => o.q.req <= lv && !Worn.s.n[o.q.id]).sort((a, b) => b.p - a.p), o = L[0];
    if (!o) return { st: 'done', t: '満額でもらえる依頼', s: '今日の分はすべて達成。0時に満額へ戻る', go: ['app', 'request', 'book'] };
    return { st: n ? 'done' : 'do', t: '満額でもらえる依頼', s: `${n ? `今日は${n}回達成。次は` : 'いちばん高いのは'}「${o.q.title}」${o.one ? '（初回）' : ''}`, r: yen(o.p), go: () => Today.job(o.q) };
  } },
  { g: 'day', i: 'atm', c: ['#ffcf5a', '#a86a14'], f() {
    const s = Bank.s; if (!s.on) return { st: 'info', t: '銀行の利息', s: '口座を作って預けると、毎日利息がつく', go: ['app', 'atm'] };
    const got = s.log.findLast(q => q.k === 'int' && Math.floor((q.a + Clock.off + JST) / DAY) === Clock.day()), n = Bank.interest(), cap = BRANK[Bank.rank].cap * (Bank.bonus?.rate || 1), more = Math.ceil(cap / (RATE * (Bank.bonus?.rate || 1))) - s.bal;
    return { st: got ? 'done' : 'info', t: got ? `利息 ${yen(got.n)}` : '銀行の利息', s: (got ? '受け取りずみ。' : '') + (more > 0 ? `あと ${yen(more)} 預けると上限` : 'いまのランクの上限いっぱい'), r: `次は ${yen(n)}`, go: ['app', 'atm'] };
  } },
  { g: 'day', i: 'schedule', c: ['#c08aff', '#5a48d0'], f() {
    const d = Life.s.day, m = Life.s.min, l = Cal.lim(d), done = Link.s.ev.ldone === d, on = !done && m >= l.from && m < l.to, j = Roam.list.find(j => j.ev === d), to = l.to === 1440 ? '24:00' : Cal.hm(l.to);
    return { st: done ? 'done' : on ? 'do' : 'info', t: '街の限定依頼', s: done ? '今日の分は達成。街で1日たつと次が出る' : on ? `「${l.title}」賞金3割増し。街の時計で ${to} まで` : m < l.from ? `「${l.title}」街の時計で ${Cal.hm(l.from)} から ${to}` : '今日は終わり。街で1日たつと次が出る', r: on && j ? yen(Worn.pay(j)) : '', go: on ? ['app', 'request', JOBS[l.kind].tab] : ['app', 'schedule'] };
  } },
  // ---- 今週 ----
  { g: 'week', i: 'raid', c: ['#ff5a4a', '#5a1030'], f() { const u = Raid.week(), done = Raid.s.g === u.w; return { st: done ? 'done' : 'do', t: `3人レイド「${u.T.name}」`, s: done ? `初討伐の賞金は受け取りずみ。2回目からは ${yen(RAIDGOLD.again)}` : `週の初討伐だけ高い。異変「${u.m.name}」`, r: done ? '' : yen(RAIDGOLD.first), go: ['app', 'request', 'raid'] }; } },
  { g: 'week', i: 'mark', c: ['#ffb43a', '#a04a14'], f() { const r = Raid.rest(), n = RAIDPAY.first - r; return { st: r ? 'do' : 'done', t: '討伐印を3つずつ', s: Raid.hunter ? '討伐者の特典中：店がさらに10%引き、利息2倍' : `週の最初の${RAIDPAY.first}回だけ。倒すと店の割引と利息も増える`, n: [n, RAIDPAY.first], r: `いま${Raid.s.m}個`, go: ['app', 'request', 'raid'] }; } },
  { g: 'week', i: 'time', c: ['#48dcf0', '#1c4ab0'], f() { const u = Raid.week(), s = Raid.s, b = s.best[u.r.id], done = s.r[u.r.id] === u.w; return b ? { st: done ? 'done' : 'info', t: 'レイドの自己ベスト更新', s: done ? '今週のおまけは受け取りずみ' : `いまの記録 ${Raid.time(b)}。縮めると週に1回おまけ`, r: done ? '' : yen(RAIDGOLD.best), go: ['app', 'request', 'raid'] } : null; } },
  { g: 'week', i: 'bike', c: ['#9a6bff', '#3a1a90'], f() { if (Bike.has(RAIDBIKE)) return null; const n = RAIDS.filter(q => Raid.s.won[q.id]).length; return { st: 'info', t: 'レイド専用バイク', s: `「${ITEM[RAIDBIKE].name}」。3体すべて倒すともらえる`, n: [n, RAIDS.length], go: ['app', 'request', 'raid'] }; } },
  // ---- いま ----
  { g: 'now', i: 'request', c: ['#30d8b0', '#147a9a'], f() { const L = Hunter.s.due; return L.length ? { st: 'do', t: '依頼の報酬を受け取る', s: `${L.length}件が報告待ち。賞金稼ぎ事務所へ`, r: yen(L.reduce((a, d) => a + d.n, 0)), go: ['site', 'office'] } : null; } },
  { g: 'now', i: 'crown', c: ['#ffd84a', '#b0541a'], f() { const q = Hof.left(), ok = Life.level() >= HOF.lv; return q || ok ? { st: q ? 'do' : 'info', t: q ? '永久強化を受け取る' : '殿堂入りできます', s: q ? `まだ選んでいない強化が${q}つあります` : `評判を Lv.1 に戻して、★と永久強化をもらう`, go: () => { Link.launch('profile'); Today.after('profile', () => Hof.show(true)); } } : null; } },
  { g: 'now', i: 'gem', c: ['#ff7ac8', '#7a2ac0'], f() { const n = Math.floor(Hunter.s.frag / FRAG.cost); return n ? { st: 'do', t: '欠片で★5と交換', s: `${Hunter.s.frag.toLocaleString()}個あります。好きな★5を選べます`, r: `${n}つ分`, go: ['app', 'recruit', 'frag'] } : null; } },
  { g: 'now', i: 'bike', c: ['#5ae0c8', '#1a5a8a'], f() { return Hunter.s.bfrag >= BIKEPULL.swap && Bike.all().some(k => k.star === 6 && !Bike.has(k.id)) ? { st: 'do', t: 'バイクの欠片で★6と交換', s: `${Hunter.s.bfrag.toLocaleString()}個あります`, r: '1台分', go: ['app', 'recruit', 'bike'] } : null; } },
  { g: 'now', i: 'tower', c: ['#6a8aff', '#3a2a9a'], f() { let k = 1; while (k <= 10 && Tower.s.won[k * 10]) k++; const b = Tower.s.best; return { st: 'info', t: '無限の塔', s: k > 10 ? `最高 ${b}階。階ごとの賞金は97階まで上がる` : `${b ? `最高 ${b}階。` : ''}${k * 10}階に初めて着くと賞金`, r: k > 10 ? '' : yen(TOWERK.prize(k)), go: ['site', 'office'] }; } },
  { g: 'now', i: 'exam', c: ['#ff8a4a', '#8a2a1a'], f() { if (!Atelier.can()) return null; const K = Object.values(EXAMS), n = K.filter(x => Atelier.passed(x.kind)).length, r = Atelier.rest(); return n < K.length ? { st: 'info', t: '鉄火の認定試験', s: r ? `あと${r}回受けられる。1回 ${yen(TEKKA.fee)}` : Atelier.wait(), n: [n, K.length], go: ['site', 'gunshop'] } : null; } },
  // ---- 期間限定 ----
  ...[['day', '日替わり', 'recruit', ['#4ab4ff', '#2a3aa0'], u => u.five], ['pick', '週替わり', 'recruit', ['#b06aff', '#d0388a'], u => u.five], ['lim', '限定装備', 'gem', ['#ff9a4a', '#a02a4a'], u => u.five], ['bike', 'バイク週替わり', 'bike', ['#5ae0c8', '#1a5a8a'], u => u.up], ['skup', 'スキン週替わり', 'profile', ['#ff7ac8', '#7a2ac0'], u => u.up], ['sklim', '期間限定スキン', 'profile', ['#ffd84a', '#c04a6a'], u => u.up]].map(([k, name, i, c, of]) => ({ g: 'lim', i, c, f() {
    const u = Market.up(k), L = of(u).map(q => ITEM[q]), top = L.filter(q => q.star === Math.max(...L.map(q => q.star))), has = q => q.slot === 'bike' ? Bike.has(q.id) : q.slot === 'skin' ? Skin.has(q.id) : !!Hunter.s.owned[q.id]; return { st: 'info', t: name, s: `★${top[0].star} ${top.map(q => q.name).join('、')}${top.every(has) ? '（所持）' : ''}`, r: Market.left(u.end), go: ['app', 'recruit', k] };
  } })),
];

const Today = {
  pg: 0, P: [], x: 0, D: null, cut: 0, want: null,
  // ---- 中身。1つの札で失敗しても、ほかの札とホームは出す ----
  read() { const o = {}; for (const q of TODAY) { let c = null; try { c = q.f(); } catch (e) { console.warn('今日やること', e); } if (c) (o[q.g] ||= []).push({ ...c, i: q.i, c: q.c }); } return o; },
  build() {
    const o = this.read(), at = this.P[this.pg - 1], P = this.P = []; for (const g of TGROUP) { const L = o[g.id] || [], n = Math.ceil(L.length / TPER); for (let k = 0; k < n; k++) P.push({ g, k, n, L: L.slice(k * TPER, k * TPER + TPER), rest: L.filter(c => c.st === 'do').length }); }
    if (at) { const i = P.findIndex(p => p.g === at.g && p.k === at.k); this.pg = i >= 0 ? i + 1 : Math.min(this.pg, P.length); } // 枚数が変わっても、見ていたページのまま
  },
  card(c, p, i) {
    const tag = { do: '', done: '済', info: '', lock: '' }[c.st]; return `<button class="td t-${c.st}" data-td="${p}.${i}" style="--a:${c.c[0]};--b:${c.c[1]}"><span class="ic"><svg viewBox="0 0 48 48" aria-hidden="true">${TICO[c.i] || LICO[c.i]}</svg></span><span class="tx"><b>${c.t}</b><small>${c.s}</small></span>${c.r || c.n || tag ? `<span class="tf">${c.n ? `<i class="pp" role="img" aria-label="${c.n[1]}のうち${c.n[0]}">${Array.from({ length: c.n[1] }, (_, k) => `<u class="${k < c.n[0] ? 'on' : ''}"></u>`).join('')}</i>` : ''}${c.r ? `<b class="num">${c.r}</b>` : ''}${tag ? `<em>${tag}</em>` : ''}</span>` : ''}</button>`;
  },
  draw() {
    if (!this.el || G.state !== 'home') return; this.build(); const put = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
    put(this.pages, this.P.map((p, n) => `<section class="tdp" aria-label="${p.g.name}"><header><b>${p.g.name}</b><span>${p.g.note}${p.g.end ? `　<i class="num">${Market.left(p.g.end())}</i>` : ''}</span>${p.n > 1 ? `<em class="num">${p.k + 1}/${p.n}</em>` : ''}</header><div>${p.L.map((c, i) => this.card(c, n, i)).join('')}</div></section>`).join(''));
    const cur = this.P[this.pg - 1]?.g; put(this.tabs, [{ id: '', name: 'アプリ' }, ...TGROUP.filter(g => this.P.some(p => p.g === g))].map(g => { const p = this.P.find(p => p.g === g), on = g === cur || (!g.id && !this.pg); return `<button data-tg="${g.id}" aria-pressed="${on}"><span>${g.name}${p?.rest ? `<em class="num">${p.rest}</em>` : ''}</span></button>`; }).join('')); this.move();
  },
  // ---- めくる ----
  move(dx = 0, now) { const w = this.el.clientWidth; this.x = -this.pg * w + dx; this.track.classList.toggle('nt', !!now || !G.opt.fxs); this.track.style.transform = `translateX(calc(${-this.pg * 100}% + ${dx.toFixed(1)}px))`; [$('lkapps'), ...this.pages.children].forEach((e, i) => { e.inert = i !== this.pg; }); },
  to(n) { n = clamp(n, 0, this.P.length); if (n === this.pg) return this.move(); this.pg = n; Sound.ui('uiTab'); this.draw(); },
  down(e) { if (this.D || (e.pointerType === 'mouse' && e.button) || Link.busy || Link.view) return; const p = G.pt(e); this.D = { id: e.pointerId, x: p.x, y: p.y, t: e.timeStamp, t0: e.timeStamp, lx: p.x, v: 0, on: false }; },
  drag(e) {
    const d = this.D; if (!d || d.id !== e.pointerId) return; const p = G.pt(e), dx = p.x - d.x, dy = p.y - d.y;
    if (!d.on) { if (Math.hypot(dx, dy) < 9) return; if (Math.abs(dy) > Math.abs(dx) * 1.2) { this.D = null; return; } d.on = true; d.x += Math.sign(dx) * 9; try { this.el.setPointerCapture(e.pointerId); } catch (x) {} }
    const dt = Math.max(1, e.timeStamp - d.t); d.v = lerp(d.v, (p.x - d.lx) / dt, .5); d.lx = p.x; d.t = e.timeStamp; let m = p.x - d.x; if ((m > 0 && !this.pg) || (m < 0 && this.pg === this.P.length)) m *= .25; d.m = m; this.move(m, true);
  },
  // 指を離したとき。4分の1より多く動かすか、はじくように払うと、となりのページへ
  up(e) {
    const d = this.D; if (!d || d.id !== e.pointerId) return; this.D = null; if (!d.on) return; this.cut = performance.now() + 350; const m = d.m || 0, v = e.timeStamp - d.t > 90 ? 0 : d.v, go = e.type === 'pointercancel' ? 0 : Math.abs(m) > this.el.clientWidth * .25 || (Math.abs(v) > .18 && v * m > 0) || (e.timeStamp - d.t0 < 250 && Math.abs(m) > 30) ? /* 短く払ったときは、離した合図が遅れてもめくる */ -Math.sign(m) : 0; void this.track.offsetWidth; this.to(this.pg + go);
  },
  // ---- 行き先 ----
  press(c) {
    const g = c?.go; if (!g || Link.busy) return; if (typeof g === 'function') return g(); if (g[0] === 'app') return Link.launch(g[1], g[2]); if (Link.deny()) return; const p = Home.sites().find(p => p.id === g[1]); if (!p) return Link.say('この場所は、地図に載っていません。');
    if (Guide.can(p) && !Roam.job && !Heat.on && G.safe) return Guide.go(p); Roam.pin = { x: p.x, z: p.z, name: p.name }; Link.launch('map', p.d); // すぐ案内できないとき（別の街、仕事の途中など）は、地図に目印だけつける
  },
  // すすめた依頼書が見えるところで、依頼の画面を開く
  job(q) { if (Link.locked('request')) return; const B = Object.hasOwn(BOOKID, q.id); if (B) Book.band = BANDS.findIndex(b => q.req <= b[2]); else Book.hband = 0; this.want = q; Link.launch('request', B ? 'book' : 'dire'); },
  find() { const q = this.want; this.want = null; if (!q || G.state !== 'missions') return; const P = $('posters'), t = [...P.querySelectorAll('.poster')].find(p => p.querySelector('h3')?.textContent === q.title); if (t) { P.scrollLeft = t.offsetLeft - (P.clientWidth - t.offsetWidth) / 2; Home.tell(t); setTimeout(() => G.state === 'missions' && t.isConnected && Home.tell(t), 260); /* スクロールのあとに、真ん中に近い別の依頼書へ移らないように */ } },
  after(s, f, n = 0) { if (G.state === s) f(); else if (n < 20) setTimeout(() => this.after(s, f, n + 1), 50); },
  init() {
    const a = $('lkapps'), el = this.el = document.createElement('div'), t = this.track = document.createElement('div'), p = this.pages = document.createElement('div'), b = this.tabs = document.createElement('nav'); el.id = 'lkpg'; t.id = 'lktr'; p.id = 'lktd'; b.id = 'lktabs'; b.setAttribute('aria-label', 'ページ'); a.before(el); el.append(t); t.append(a, p); el.after(b);
    el.addEventListener('pointerdown', e => this.down(e)); addEventListener('pointermove', e => this.drag(e)); addEventListener('pointerup', e => this.up(e)); addEventListener('pointercancel', e => this.up(e)); el.addEventListener('click', e => { if (performance.now() < this.cut) { this.cut = 0; e.stopPropagation(); e.preventDefault(); } }, true);
    p.addEventListener('click', e => { const q = e.target.closest('[data-td]'); if (!q) return; e.stopPropagation(); const [n, i] = q.dataset.td.split('.'); this.press(this.P[n]?.L[i]); });
    b.onclick = e => { const q = e.target.closest('[data-tg]'); if (!q) return; e.stopPropagation(); const g = q.dataset.tg; this.to(g ? this.P.findIndex(p => p.g.id === g) + 1 : 0); };
    addEventListener('keydown', e => { if (G.state !== 'home' || Link.busy || Link.view || !$('how').hidden || e.target.matches?.('input') || !/^Arrow(Left|Right)$/.test(e.code)) return; e.preventDefault(); this.to(this.pg + (e.code === 'ArrowRight' ? 1 : -1)); });
    setInterval(() => { if (G.state === 'home' && !document.hidden && !this.D && !Link.busy) this.draw(); }, 15000); // 残り時間と、日付の変わり目
  },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Link, 'draw', g => { g(); Today.draw(); }); wrap(Link, 'init', g => { Today.init(); g(); }); wrap(Home, 'missions', (g, ...a) => { g(...a); if (Today.want) Today.find(); });
  // 街から開いたときは、いつもアプリの一覧から。アプリから戻ったときは、見ていたページへ
  wrap(Link, 'went', (g, was, s) => { if (s === 'home' && !Link.is(was)) { Today.pg = 0; Today.D = null; } g(was, s); });
  wrap(Link, 'back', g => { if (G.state === 'home' && !Link.busy && !Link.view && $('how').hidden && Today.pg) return Today.to(0); g(); });
}
