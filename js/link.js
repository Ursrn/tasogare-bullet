// LINK≡（リンク）：主人公が持ち歩く情報端末。ホーム画面、アプリの起動と切り替え、通知、ステータス表示を受けもつ
// 画面の中身は、もとからある画面（home.js、hub.js、market.js など）と linkapps.js が描く。ここではデータを持たず、呼び出すだけにする
const lkEsc = s => String(s).replace(/[<>&"]/g, '');
// アイコンの絵。48×48、線は CSS で付ける
const LICO = {
  profile: '<circle cx="24" cy="17" r="8"/><path d="M9 41q2-14 15-14t15 14"/><path d="M34 8h6v6" class="a"/>',
  request: '<path d="M12 7h24v34H12z"/><path d="M18 7V4h12v3"/><path d="M18 19h12M18 26h7" class="a"/><path d="M25 33l4 4 8-9" class="a"/>',
  map: '<path d="M5 12l12-5 14 5 12-5v29l-12 5-14-5-12 5z"/><path d="M17 7v29M31 12v29"/><circle cx="24" cy="21" r="4" class="a"/>',
  personnel: '<path d="M24 5c-9 0-13 7-13 15 0 4-3 9-5 11l8 3 10 9 10-9 8-3c-2-2-5-7-5-11 0-8-4-15-13-15z"/><path d="M17 23l5 3M31 23l-5 3" class="a"/>',
  equipment: '<path d="M4 15h27l3-4h6v8h-6l-3 3h-9l-4 14h-9l4-14H4z"/><path d="M22 22v6h5" class="a"/><path d="M8 11h10" class="a"/>',
  recruit: '<path d="M24 4l5 13 14 1-11 9 4 14-12-8-12 8 4-14L5 18l14-1z"/><circle cx="24" cy="24" r="4" class="a"/>',
  market: '<path d="M8 17h32l-3 24H11z"/><path d="M16 17v-4a8 8 0 0 1 16 0v4"/><path d="M17 26q7 8 14 0" class="a"/>',
  settings: '<circle cx="24" cy="24" r="7" class="a"/><path d="M20 5h8l1 6 5 3 6-2 4 7-5 4v4l5 4-4 7-6-2-5 3-1 6h-8l-1-6-5-3-6 2-4-7 5-4v-4l-5-4 4-7 6 2 5-3z"/>',
  messages: '<path d="M5 9h38v25H23l-10 8v-8H5z"/><path d="M14 18h20M14 25h12" class="a"/>',
  news: '<path d="M6 9h29v30H10q-4 0-4-4z"/><path d="M35 17h7v18q0 4-4 4h-5"/><path d="M12 16h17v8H12zM12 30h17" class="a"/>',
  contacts: '<path d="M10 5h28v38H10z"/><path d="M6 13h7M6 24h7M6 35h7" class="a"/><circle cx="25" cy="19" r="5"/><path d="M16 34q1-8 9-8t9 8"/>',
  database: '<path d="M8 12q0-6 16-6t16 6-16 6-16-6z"/><path d="M8 12v24q0 6 16 6t16-6V12"/><path d="M8 24q0 6 16 6t16-6" class="a"/>',
  schedule: '<path d="M6 10h36v32H6z"/><path d="M15 5v9M33 5v9M6 19h36"/><path d="M15 27h6v6h-6zM28 27h6" class="a"/>',
  guide: '<circle cx="24" cy="24" r="19"/><path d="M18 19q0-6 6-6t6 6q0 4-6 6v4M24 34v1" class="a"/>',
};
// st: その画面の状態の名前。c: アイコンの色。mid: 出撃中（街の外の依頼）は使えない
const APPS = {
  request: { name: 'REQUEST', jp: '依頼', st: 'missions', c: ['#ff4f7a', '#a01c6a'], open: a => Home.missions(a) },
  map: { name: 'MAP', jp: '地区マップ', st: 'map', c: ['#28c8e0', '#1c5ad0'], open: a => { if (a) Home.dsel = a; Home.map(); } },
  messages: { name: 'MESSAGES', jp: 'メッセージ', st: 'messages', c: ['#30d8b0', '#147a9a'], open: a => Mail.open(a) },
  equipment: { name: 'EQUIPMENT', jp: '武器と装備', st: 'gear', mid: 1, c: ['#5a78ff', '#4a2cc0'], open: a => { if (a) { Home.slot = a; Home.sel = null; } Home.gear(); } },
  profile: { name: 'PROFILE', jp: 'マイページ', st: 'profile', c: ['#38b0ff', '#3a48d8'], open: () => Home.profile() },
  personnel: { name: 'PERSONNEL', jp: 'キャラクター', st: 'personnel', c: ['#8a7aff', '#4a2a9a'], open: a => Crew.open(a) },
  recruit: { name: 'RECRUIT', jp: '調達と募集', st: 'gacha', mid: 1, c: ['#b06aff', '#d0388a'], open: a => { if (a) Market.tab = a; Home.gacha(); } },
  market: { name: 'MARKET', jp: 'ショップ', st: 'market', mid: 1, c: ['#ffb43a', '#d05a3a'], open: a => Bazaar.open(a) },
  news: { name: 'NEWS', jp: 'ニュース', st: 'news', c: ['#4ad0ff', '#2a68a8'], open: a => Press.open(a) },
  contacts: { name: 'CONTACTS', jp: '連絡先', st: 'contacts', c: ['#5ae0c8', '#2a7a7a'], open: a => Contacts.open(a) },
  database: { name: 'DATABASE', jp: '記録と図鑑', st: 'database', c: ['#6a90c8', '#2c3c78'], open: a => { if (a) { Home.dbt = a[0]; Home.prow = a[1] ?? null; } Home.database(); } },
  schedule: { name: 'SCHEDULE', jp: '予定', st: 'schedule', c: ['#c08aff', '#5a48d0'], open: a => Cal.open(a) },
  settings: { name: 'SETTINGS', jp: '設定', st: 'settings', c: ['#8a96ac', '#3e485e'], open: () => { G.go('settings'); $('opts').hidden = false; } },
  guide: { name: 'GUIDE', jp: 'あそび方', c: ['#7a8ab0', '#38406a'], pop: 1, open: () => Home.how() },
};
const DOCK = ['request', 'map', 'messages', 'equipment'], LAPP = Object.fromEntries(Object.entries(APPS).filter(([, a]) => a.st).map(([k, a]) => [a.st, k]));
const lkIcon = k => `<span class="ic" style="--a:${APPS[k].c[0]};--b:${APPS[k].c[1]}"><svg viewBox="0 0 48 48" aria-hidden="true">${LICO[k]}</svg></span>`;

const Link = {
  busy: false, solid: false, mid: false, stack: [], recent: [], mem: {}, pops: [], popT: 0, cool: 0,
  is(s) { return s === 'home' || !!LAPP[s]; },
  get app() { return LAPP[G.state] || null; },
  get s() { return Life.s.link ||= this.fresh(); },
  // どこから開いたか。roam: 街、mid: 出撃中の依頼、title: 街へ出る前
  get host() { return Roam.on ? 'roam' : this.mid ? 'mid' : 'title'; },
  // ---- 保存。Life の記録の中に link として入る。古い保存データには無いので、その場で作る ----
  fresh() { return { nt: [], msg: {}, got: {}, ask: {}, met: {}, news: [], pub: {}, ev: {}, id: 1, next: 0, chg: 0, on: 0 }; },
  load(o) {
    const s = this.fresh(); if (!o || typeof o !== 'object') return s; const n = v => Number.isFinite(+v) ? +v : 0, T = (v, l = 300) => lkEsc(v ?? '').slice(0, l), arg = v => Array.isArray(v) ? v.slice(0, 2).map(q => q == null ? null : T(q, 40)) : v == null ? undefined : T(v, 40), go = g => Array.isArray(g) && APPS[g[0]] ? [g[0], arg(g[1]), T(g[2], 20)] : undefined;
    for (const k of ['id', 'next', 'chg', 'on']) s[k] = n(o[k]) || s[k]; for (const k of ['got', 'pub', 'ev']) for (const i in o[k] || {}) s[k][T(i, 40)] = n(o[k][i]);
    for (const i in o.met || {}) if (o.met[i]) s.met[T(i, 30)] = { d: n(o.met[i].d), w: T(o.met[i].w, 40) }; for (const i in o.ask || {}) s.ask[T(i, 30)] = T(o.ask[i], 30);
    if (Array.isArray(o.nt)) s.nt = o.nt.slice(-40).filter(q => q && APPS[q.app]).map(q => ({ id: n(q.id), app: q.app, t: T(q.t, 60), s: T(q.s, 120), a: n(q.a), r: q.r ? 1 : 0, k: q.k == null ? undefined : T(q.k, 40), go: arg(q.go) }));
    for (const i in o.msg || {}) if (Array.isArray(o.msg[i])) s.msg[T(i, 30)] = o.msg[i].slice(-40).filter(Boolean).map(m => ({ a: n(m.a), t: T(m.t), me: m.me ? 1 : 0, g: go(m.g) }));
    if (Array.isArray(o.news)) s.news = o.news.slice(-40).filter(Boolean).map(q => ({ id: T(q.id, 40), a: n(q.a), c: T(q.c, 10), w: T(q.w, 20), t: T(q.t, 80), b: T(q.b, 600), p: T(q.p, 20), r: q.r ? 1 : 0 })); return s;
  },
  now() { return Life.s.day * 1440 + (Life.s.min | 0); },
  stamp(a) { const d = a / 1440 | 0, m = a % 1440; return `${d === Life.s.day ? '' : d === Life.s.day - 1 ? '昨日 ' : `${d}日目 `}${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },

  // ---- 通知。未読の数もここだけで数える。k: 同じ相手や記事をまとめて既読にする印 ----
  note(app, t, s = '', o = {}) {
    const L = this.s; if (o.one) for (const q of L.nt) if (q.app === app && q.k === o.k) q.r = 1; const q = { id: L.id++, app, t, s, a: this.now(), r: 0, k: o.k, go: o.go, tag: o.tag }; L.nt.push(q); if (L.nt.length > 40) L.nt.shift();
    if (!o.quiet) { this.pops = [...this.pops.filter(p => !(o.one && p.app === app && p.k === o.k)), q].slice(-4); } this.draw(); return q;
  },
  read(f) { let n = 0; for (const q of this.s.nt) if (!q.r && f(q)) { q.r = 1; n++; } if (n) { this.pops = this.pops.filter(q => !q.r); if (this.cur?.r) this.hidePop(); this.draw(); Hunter.save(); } },
  unread(app, k) { return this.s.nt.filter(q => !q.r && (!app || q.app === app) && (k === undefined || q.k === k)).length; },
  // バッジの数。装備の新着とデータベースの新着は、もとの記録をそのまま数える
  badge(id) { let n = this.unread(id); if (id === 'equipment') n += Home.fresh().length; if (id === 'personnel') n += Home.fresh('skin').length; if (id === 'database') n += Object.keys(Life.s.news).filter(k => INFO[k]).length; return n; },
  follow(q) { this.read(p => p.id === q.id); this.panel(null); const a = APPS[q.app]; if (!a || this.locked(q.app)) return; if (this.app === q.app) { a.open(q.go); this.draw(); } else this.launch(q.app, q.go); },
  // アプリを開いたとき。メッセージとニュースは、中身を読んだときに既読にする
  seen(id) { if (id !== 'messages' && id !== 'news') this.read(q => q.app === id); },
  // 画面の上に出る知らせ。撃ち合い、会話、演出の最中は出さずに待つ
  calm() { return (G.state === 'play' && !Roam.fight && $('bossbar').hidden && !Offer.cur && !$('dist').classList.contains('on') && !$('enter').classList.contains('on') && !$('banner').classList.contains('on') && (Roam.on || !this.mid) && Roam.on) || (this.is(G.state) && !this.busy && $('reveal').hidden && $('how').hidden); },
  tickPop() {
    const now = performance.now(); if (this.cur) { if (now > this.popT || !this.calm()) this.hidePop(); return; } if (!this.pops.length || now < this.cool || !this.calm()) return; const q = this.cur = this.pops.shift(); if (q.r) { this.cur = null; return; }
    const e = $('lkpop'); e.innerHTML = `${lkIcon(q.app)}<span><b>${q.t}</b><small>${q.s}</small></span>`; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.popT = now + (this.is(G.state) ? 2400 : 4200); Sound.play('lkNote', { vol: .4 });
  },
  hidePop() { if (!this.cur) return; this.cur = null; this.cool = performance.now() + 700; $('lkpop').hidden = true; },
  tapPop() { const q = this.cur; if (!q || this.busy) return; this.hidePop(); if (this.is(G.state)) return this.follow(q); this.read(p => p.id === q.id); const a = APPS[q.app]; if (!a) return; Sound.ui('uiGo'); Home.street = false; a.open(q.go); },

  // ---- 端末を開く、閉じる ----
  open() { if (this.busy || G.fading || !['play', 'pause', 'title'].includes(G.state)) return; if (!Roam.on && G.state !== 'title') this.mid = true; Home.home(); },
  close() {
    if (this.busy || !this.is(G.state)) return; const h = this.host; this.busy = true; this.panel(null); this.hidePop(); this.solid = false; if (h !== 'title') G.render(); Sound.play('lkOff', { vol: .5 }); const B = document.body.classList; B.remove('lk-boot', 'lk-quick'); B.add('lk-shut', 'lkbusy');
    setTimeout(() => { this.busy = false; this.closing = true; Home.street = false; Shop.via = null; if (h === 'roam') Roam.back(); else if (h === 'mid') { this.mid = false; G.play(); } else G.go('title'); this.closing = false; B.remove('lk-shut', 'lkbusy'); }, G.opt.fxs ? 250 : 30);
  },
  // 画面が替わるたびに G.go から呼ばれる。leave は替わる前、went は替わったあと
  leave(was, s) { if (was !== s && LAPP[was]) { const id = was === 'settings' ? 'opts' : was; this.mem[was] = [...$(id).querySelectorAll('[id]')].filter(e => e.scrollTop || e.scrollLeft).map(e => [e.id, e.scrollTop, e.scrollLeft]); } },
  went(was, s) {
    const on = this.is(s), B = document.body.classList; B.toggle('link', on); B.toggle('lkmid', this.mid); if (s === 'play' || s === 'title' || s === 'over') this.hidePop(); if (!on) { this.solid = false; this.stack = []; if (s === 'title') { $('hnews').textContent = Home.headline(); $('trank').textContent = `${Hunter.rank()}　評判 Lv.${Life.level()}`; } this.draw(); return; } if (was === s) return;
    this.panel(null); const a = LAPP[s], p = LAPP[was]; if (s === 'home') this.stack = []; else { if (!this.is(was)) this.stack = []; else if (p && !this.popping) this.stack = [...this.stack, p].slice(-8); this.recent = [a, ...this.recent.filter(q => q !== a)].slice(0, 8); this.seen(a); }
    if (!this.is(was)) this.boot(s === 'home'); this.draw();
  },
  boot(full) {
    const B = document.body.classList, fx = G.opt.fxs, t = !fx ? 30 : full ? 640 : 320; this.busy = true; this.solid = false; B.remove('lk-boot', 'lk-quick', 'lk-shut'); void $('lkui').offsetWidth; B.add('lkbusy'); if (fx) B.add(full ? 'lk-boot' : 'lk-quick'); Sound.play(full ? 'lkOn' : 'swap', { vol: full ? .5 : .3 });
    setTimeout(() => { this.busy = false; this.solid = this.is(G.state); B.remove('lkbusy', 'lk-boot', 'lk-quick'); }, t);
  },

  // ---- アプリの起動と移動 ----
  locked(id) { if (!this.mid || !APPS[id]?.mid) return false; this.say('依頼中は使えません。終わってから開いてください。'); Sound.play('dry', { vol: .4 }); return true; },
  // 出撃中の依頼を捨ててしまう操作を止める
  deny() { if (!this.mid) return false; this.say('いまは依頼の途中です。閉じると、続きから再開できます。'); Sound.play('dry', { vol: .4 }); return true; },
  launch(id, arg, el) {
    const a = APPS[id]; if (!a || this.busy || this.locked(id)) return; if (a.pop) return a.open(arg); if (this.app === id) { this.panel(null); if (arg !== undefined) a.open(arg); return; } this.panel(null);
    this.ghost(id, el || $('lkgrid').querySelector(`[data-app="${id}"]`), true, () => { a.open(arg); if (arg === undefined) this.recall(a.st); });
  },
  // 前に見ていた位置まで戻す
  recall(st) { for (const [id, t, l] of this.mem[st] || []) { const e = $(id); if (e) { e.scrollTop = t; e.scrollLeft = l; } } },
  // ひとつ前のアプリへ。なければ false
  pop() { const id = this.stack.pop(); if (!id) return false; const L = this.stack; this.popping = true; APPS[id].open(); this.popping = false; this.stack = L; this.recall(APPS[id].st); this.draw(); return true; },
  back() { if (this.busy) return; if (this.view) return this.panel(null); if (!$('how').hidden) { $('how').hidden = true; return; } if (G.state === 'home') return this.close(); Home.back(); },
  home() { if (this.busy) return; this.panel(null); const id = this.app; if (!id) return; this.ghost(id, null, false, () => Home.home()); },
  // アイコンから画面いっぱいへ、または画面からアイコンへ
  rect(e) { const r = e.getBoundingClientRect(); return G.rot ? [r.top, innerWidth - r.right, r.height, r.width] : [r.left, r.top, r.width, r.height]; },
  ghost(id, el, grow, f) {
    if (!G.opt.fxs) { f(); return; } const g = $('lkghost'), a = APPS[id], put = r => { g.style.left = r[0] + 'px'; g.style.top = r[1] + 'px'; g.style.width = r[2] + 'px'; g.style.height = r[3] + 'px'; }, full = [0, 0, G.W, G.H]; this.busy = true; document.body.classList.add('lkbusy'); g.style.setProperty('--a', a.c[0]); g.style.setProperty('--b', a.c[1]); g.innerHTML = `<svg viewBox="0 0 48 48">${LICO[id]}</svg>`; g.className = 'nt'; g.hidden = false;
    const done = () => { g.hidden = true; this.busy = false; document.body.classList.remove('lkbusy'); };
    if (grow) { put(el && el.offsetWidth ? this.rect(el) : [G.W / 2 - 28, G.H / 2 - 28, 56, 56]); void g.offsetWidth; g.className = 'big'; put(full); setTimeout(() => { try { f(); } finally { g.className = 'big out'; setTimeout(done, 170); } }, 190); }
    else { put(full); g.className = 'nt big'; f(); const i = $('lkgrid').querySelector(`[data-app="${id}"]`); void g.offsetWidth; g.className = 'shr'; put(i ? this.rect(i) : [G.W / 2, G.H / 2, 10, 10]); setTimeout(done, 230); }
  },
  say(t) { const e = $('lksay'); e.textContent = t; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(this.sayT); this.sayT = setTimeout(() => { e.hidden = true; }, 2600); },

  // ---- 端末の表示 ----
  // 電池は最後に休んでからの時間で減る。0にはならない
  bat() { return clamp(Math.round(100 - (this.now() - (this.s.chg || this.now() - 240)) / 18), 6, 100); },
  net() { const P = G.player.p, y = Roam.on ? cityOf(P.x) : cityOf(Roam.at.x), low = Roam.on && P.y < -2; return low ? ['地下回線', 2] : y === 1 ? ['圏外ぎみ', 1] : y === 2 ? ['KYOKKO 5G', 4] : ['TASOGARE', City.here ? 3 : 4]; },
  bars(n) { return `<i class="sig">${[1, 2, 3, 4].map(k => `<u class="${k <= n ? 'on' : ''}" style="height:${k * 25}%"></u>`).join('')}</i>`; },
  cell(n) { return `<i class="cell ${n < 20 ? 'low' : ''}"><u style="width:${n}%"></u></i>`; },
  draw() {
    const n = this.unread(), c = Life.clock(), [nm, sg] = this.net(), b = this.bat(), all = n + Home.fresh().length, dot = $('bpn'); dot.hidden = !n || !Roam.on; dot.textContent = n > 9 ? '9+' : n; if (!this.is(G.state)) return;
    $('rtime').textContent = c; $('rnet').innerHTML = this.bars(sg) + this.cell(b); const B = $('rbell').querySelector('em'); B.hidden = !n; B.textContent = n > 9 ? '9+' : n; if (G.state !== 'home') return;
    const L = Life.s, look = Life.look(), j = Roam.job, m = this.mid && G.mission, nx = Hunter.next(), due = Hunter.s.due, W = WEATHERS[Env.weather].name, hot = Roam.on && Roam.locked();
    $('lkbar').innerHTML = `<b class="lkn">LINK<i>≡</i></b><span class="car">${this.bars(sg)}${nm}</span><span class="mid"><b class="num">${c}</b>${L.day}日目</span><button id="lkbell" aria-label="通知 ${n}件">${n ? `<em>${n > 9 ? '9+' : n}</em>通知` : '通知なし'}</button><span class="bt num">${this.cell(b)}${b}%</span>`;
    $('lkclock').innerHTML = `<b class="num">${c}</b><span>${L.day}日目　${TIMES[Life.phase()].name}・${W}</span><small>${Hunter.rank()}　評判 Lv.${Life.level()}</small>`;
    const card = m ? ['依頼中', m.name, G.progress() || goalText(m), 'request'] : j ? ['受注中', j.title, Roam.goal(), 'map'] : due.length ? ['報告待ち', `${due.length}件　${yen(due.reduce((a, d) => a + d.n, 0))}`, '事務所で報酬を受け取る', 'request'] : nx ? ['次の依頼', nx.name, yen(nx.reward), 'request'] : ['依頼', `街の仕事 ${Roam.list.length}件`, '掲示板を見る', 'request'];
    $('lkjob').innerHTML = `<i>${card[0]}</i><b>${card[1]}</b><span>${card[2]}</span>`; $('lkjob').dataset.app = card[3]; $('lkjob').classList.toggle('on', !!(m || j || due.length));
    const nw = Press.top(); $('lknews').innerHTML = `<i>NEWS</i><span>${nw.t}</span>`; $('lkwarn').hidden = !hot && !m; $('lkwarn').textContent = m ? '依頼中：装備、調達、ショップは使えません' : '交戦中：移動と受注はできません';
    $('toCity').innerHTML = `<i>${{ roam: 'BACK TO STREET', mid: 'RESUME', title: 'GO OUT' }[this.host]}</i><b>${{ roam: '街へ戻る', mid: '依頼に戻る', title: '街へ出る' }[this.host]}</b>`;
    const ic = k => { const q = this.badge(k), a = APPS[k], off = this.mid && a.mid; return `<button data-app="${k}" class="app ${off ? 'off' : ''}" aria-label="${a.name} ${a.jp}${q ? ` 新着${q}件` : ''}">${lkIcon(k)}<b>${a.name}</b><small>${a.jp}</small>${q ? `<em class="num">${q > 9 ? '9+' : q}</em>` : ''}${off ? '<s></s>' : ''}</button>`; };
    $('lkapps').innerHTML = Object.keys(APPS).filter(k => !DOCK.includes(k)).map(ic).join(''); $('lkdock').innerHTML = DOCK.map(ic).join(''); Wall.put($('lkwall'), look);
  },

  // ---- 通知の一覧と、使ったアプリの一覧 ----
  panel(v) {
    this.view = v; $('lknotes').hidden = v !== 'notes'; $('lktasks').hidden = v !== 'tasks'; if (v === 'notes') {
      const L = [...this.s.nt].reverse(), n = this.unread(); $('lknotes').innerHTML = `<header><h3><i>NOTICE</i>通知</h3>${n ? '<button data-a="all">すべて既読</button>' : ''}<button data-a="x" aria-label="閉じる">閉じる</button></header><div id="ntlist">${L.map(q => `<button data-n="${q.id}" class="${q.r ? 'old' : ''}">${lkIcon(q.app)}<span><b>${q.t}</b><small>${q.s}</small></span><time class="num">${this.stamp(q.a)}</time></button>`).join('') || '<p class="none0">通知はまだありません。街で起きたことが、ここに届きます。</p>'}</div>`;
    }
    if (v === 'tasks') { const L = this.recent; $('lktasks').innerHTML = `<header><h3><i>RECENT</i>使ったアプリ</h3>${L.length ? '<button data-a="clr">すべて閉じる</button>' : ''}<button data-a="x">戻る</button></header><div id="tklist">${L.map(k => `<div class="tk ${k === this.app ? 'on' : ''}"><button data-t="${k}">${lkIcon(k)}<b>${APPS[k].name}</b><small>${k === this.app ? '表示中' : APPS[k].jp}</small></button><button data-q="${k}" aria-label="${APPS[k].name}を閉じる">×</button></div>`).join('') || '<p class="none0">まだアプリを開いていません。</p>'}</div>`; }
  },
  quit(k) { if (this.busy) return; this.recent = this.recent.filter(q => q !== k); this.stack = this.stack.filter(q => q !== k); delete this.mem[APPS[k].st]; if (k === this.app) { this.panel(null); return this.home(); } this.panel('tasks'); },
  init() {
    const app = e => { const b = e.target.closest('[data-app]'); if (b) { this.launch(b.dataset.app, undefined, b); return true; } };
    $('lkgrid').onclick = e => app(e); $('lkjob').onclick = $('lknews').onclick = e => app(e); $('lkbar').onclick = e => { if (e.target.closest('#lkbell')) this.panel('notes'); };
    $('rail').onclick = e => { const a = e.target.closest('[data-l]')?.dataset.l; if (!a || this.busy) return; if (a === 'bell') this.panel(this.view === 'notes' ? null : 'notes'); if (a === 'tasks') this.panel(this.view === 'tasks' ? null : 'tasks'); if (a === 'home') this.app ? this.home() : this.panel(null); if (a === 'back') this.back(); if (a === 'off') this.close(); };
    $('lknotes').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, b = e.target.closest('[data-n]'); if (a === 'x' || e.target === $('lknotes')) return this.panel(null); if (a === 'all') { this.read(() => true); return this.panel('notes'); } if (b) { const q = this.s.nt.find(q => q.id === +b.dataset.n); if (q) this.follow(q); } };
    $('lktasks').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, t = e.target.closest('[data-t]'), q = e.target.closest('[data-q]'); if (a === 'x' || e.target === $('lktasks')) return this.panel(null); if (a === 'clr') { const h = this.app; this.recent = []; this.stack = []; this.mem = {}; this.panel(null); return h ? this.home() : undefined; } if (t) this.launch(t.dataset.t, undefined, t); if (q) this.quit(q.dataset.q); };
    $('lkpop').addEventListener('pointerdown', e => { e.stopPropagation(); if (G.state === 'play') { e.preventDefault(); this.tapPop(); } }); $('lkpop').onclick = () => { if (this.is(G.state)) this.tapPop(); };
    $('toLink').onclick = $('plink').onclick = () => this.open(); $('toOut').onclick = () => Home.toStreet();
    addEventListener('keydown', e => { if (e.repeat || e.target.matches?.('input')) return; const c = e.code; if (G.state === 'title') { if (c === 'KeyP' || c === 'KeyL') this.open(); return; } if (!this.is(G.state) || !$('reveal').hidden || Show.on || !$('gcut').hidden) return; if (c === 'KeyP' || c === 'KeyL') this.close(); if (c === 'KeyH') this.home(); });
    setInterval(() => this.tickPop(), 200); Crew.init(); Bazaar.init(); Mail.init(); Press.init(); Contacts.init(); Cal.init(); this.wake();
  },
  // はじめて端末を使うとき。いまの保存データから、会った人とニュースを引きつぐ
  wake() {
    const s = this.s; for (const k in CAST) if (Life.s.heard['met_' + k] && !s.met[k]) s.met[k] = { d: Life.s.day, w: Contacts.placeOf(k) }; if (!s.met.minato) s.met.minato = { d: Life.s.day, w: '賞金稼ぎ事務所' }; Cal.sync(true);
    if (s.on) { if (Hunter.s.due.length && !this.unread('request', 'due')) this.due(true); return; } s.on = 1; s.chg = this.now(); s.next = this.now() + 20; Press.seed(); Mail.send('minato', ['smile|届きました？　新しい端末、「LINK≡」です。', '依頼も地図も装備も、これ一台にまとめておきました。通知は私が責任をもって鳴らします。'], { re: 'hello', quiet: 1 }); if (Hunter.s.due.length) this.due(true); Hunter.save();
  },
  due(quiet) { const L = Hunter.s.due; if (L.length) this.note('request', '報酬を受け取れます', `${L.length}件　${yen(L.reduce((a, d) => a + d.n, 0))}。事務所で報告してください`, { k: 'due', one: 1, quiet }); },

  // ---- 街で起きたことを受け取る。メッセージ、ニュース、予定へ回す ----
  tick(dt) { if ((this.tk = (this.tk || 0) - dt) > 0) return; this.tk = 2; const j = Roam.job; if (j && j.stage === 'on' && !j.intel) { j.intel = 1; Mail.intel(j); } Cal.sync(); Mail.tick(); },
  on(k, a, b) {
    if (k === 'take') Mail.brief(a); if (k === 'done') { Press.job(a); Mail.done(a); } if (k === 'fail') Mail.fail(a, b); if (k === 'due') this.due(); if (k === 'report') { this.read(q => q.app === 'request' && q.k === 'due'); Mail.paid(a, b); }
    if (k === 'phase') { Press.daily(); Mail.shops(); } if (k === 'meet') this.meet(a); if (k === 'turf') Press.turf(a); if (k === 'level') { this.note('profile', `評判が Lv.${a} に上がりました`, 'プロフィールで確認できます'); Cal.level(a); } if (k === 'feat') this.note('profile', `実績「${a.name}」を達成`, a.text); if (k === 'sleep') this.s.chg = this.now(); if (k === 'mission') Mail.sortie(a); if (k === 'cleared') { Press.mission(a); }
  },
  meet(k) { const s = this.s; if (!CAST[k] || s.met[k]) return; s.met[k] = { d: Life.s.day, w: City.here?.name || areaAt(G.player.p.x, G.player.p.z).name }; this.note('contacts', `${CAST[k].name}を連絡先に登録しました`, CAST[k].org, { go: k }); },
};

// 壁紙。極光市の夜景をもとに、時間帯で空と灯りを描き分ける
const Wall = {
  set: {
    dawn: { sky: ['#1d3c78', '#6c8fd0', '#ffd2b4'], far: '#7f94c8', mid: '#465c94', near: '#1c2c56', win: '#ffe9c0', lit: .16, glow: '#ffc89a', sea: ['#8fa8dc', '#2c4478'], orb: [.24, .6, 34, '#fff2d8'], aur: 0, star: 0 },
    noon: { sky: ['#0f58b4', '#4a9ce4', '#cdeaff'], far: '#90b8e0', mid: '#4c7cb4', near: '#1c4070', win: '#e8f6ff', lit: .1, glow: '#ffffff', sea: ['#8cc8f0', '#1c5088'], orb: [.68, .16, 30, '#ffffff'], aur: 0, star: 0 },
    dusk: { sky: ['#1c1450', '#7a2c84', '#ff8a5c'], far: '#8a4a90', mid: '#4a2870', near: '#1e123e', win: '#ffd070', lit: .4, glow: '#ff9a6a', sea: ['#c85c80', '#2a1650'], orb: [.3, .66, 42, '#ffd29a'], aur: .22, star: .25 },
    night: { sky: ['#04071c', '#0c1a4a', '#2c2c80'], far: '#1c2c68', mid: '#101c4a', near: '#060c26', win: '#8fe8ff', lit: .55, glow: '#48c8f0', sea: ['#1c2c70', '#050a20'], orb: [.76, .16, 20, '#e4ecff'], aur: .8, star: 1 },
  }, img: {},
  put(e, look) { const k = look === 'late' ? 'night' : look; if (e.dataset.k === k) return; e.dataset.k = k; const c = this.img[k] ||= this.paint(k); e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); document.body.dataset.wall = k; },
  paint(k) {
    const S = this.set[k], W = 1280, H = 620, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = seeded(77), sea = H * .8, lin = (y0, y1, a) => { const q = g.createLinearGradient(0, y0, 0, y1); a.forEach((v, i) => q.addColorStop(i / (a.length - 1), v)); return q; };
    g.fillStyle = lin(0, sea, S.sky); g.fillRect(0, 0, W, sea); g.fillStyle = '#fff'; for (let i = 0; i < 170 * S.star; i++) { g.globalAlpha = .25 + r() * .7; const s = r() < .1 ? 2.4 : 1.2; g.fillRect(r() * W, r() * sea * .7, s, s); } g.globalAlpha = 1;
    { const [x, y, R, col] = S.orb, a = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, R * 6); a.addColorStop(0, col); a.addColorStop(.16, col + '88'); a.addColorStop(1, col + '00'); g.fillStyle = a; g.fillRect(0, 0, W, sea); g.fillStyle = col; g.beginPath(); g.arc(x * W, y * H, R, 0, 7); g.fill(); }
    // 市の名前になった極光
    if (S.aur) { g.globalCompositeOperation = 'lighter'; for (const [y, col, p] of [[.2, '72,240,200', 0], [.3, '70,150,255', 2], [.14, '170,90,255', 4]]) for (let x = 0; x < W; x += 4) { const t = x / W, yy = (y + Math.sin(t * 7 + p) * .06 + Math.sin(t * 17 + p) * .015) * H, h = 90 + 60 * Math.sin(t * 23 + p * 2) + 30 * Math.sin(t * 61), a = .17 * S.aur * (.45 + .55 * Math.sin(t * 11 + p)); if (a <= 0) continue; const q = g.createLinearGradient(0, yy - h, 0, yy + 24); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(.85, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x, yy - h, 4, h + 24); } g.globalCompositeOperation = 'source-over'; }
    const row = (col, lo, hi, w0, w1, lit, base) => { let x = -10; while (x < W) { const w = w0 + r() * (w1 - w0), h = lo + r() * (hi - lo), y = base - h, t = r(); g.fillStyle = col; g.beginPath(); if (t < .3) { g.moveTo(x, base); g.lineTo(x, y + 16); g.lineTo(x + w, y); g.lineTo(x + w, base); } else if (t < .5) { g.moveTo(x, base); g.lineTo(x, y + 14); g.lineTo(x + w * .2, y); g.lineTo(x + w * .8, y); g.lineTo(x + w, y + 14); g.lineTo(x + w, base); } else g.rect(x, y, w, h); g.fill(); if (t > .8) g.fillRect(x + w / 2 - 1, y - 24, 2, 24); if (lit) { g.fillStyle = S.win; for (let b = y + 22; b < base - 6; b += 9) for (let a = x + 5; a < x + w - 6; a += 8) if (r() < lit) { g.globalAlpha = .25 + r() * .6; g.fillRect(a, b, 4, 5); } g.globalAlpha = 1; } x += w + r() * 8; } };
    row(S.far, 60, 190, 26, 64, S.lit * .35, sea); { const a = lin(sea - 200, sea, ['rgba(0,0,0,0)', S.glow + '55']); g.fillStyle = a; g.fillRect(0, sea - 200, W, 200); }
    // 極光庁の塔。冠の灯りが時間帯の色で光る
    { const x = W * .6, y = H * .1; g.fillStyle = S.mid; g.beginPath(); g.moveTo(x - 46, sea); g.lineTo(x - 26, y + 90); g.lineTo(x - 11, y + 26); g.lineTo(x, y - 34); g.lineTo(x + 11, y + 26); g.lineTo(x + 26, y + 90); g.lineTo(x + 46, sea); g.fill(); g.strokeStyle = S.win; g.lineWidth = 2; for (const s of [-1, 1]) { g.globalAlpha = .75; g.beginPath(); g.moveTo(x + s * 7, y + 26); g.lineTo(x + s * 19, y + 92); g.lineTo(x + s * 32, sea); g.stroke(); } g.globalAlpha = .5; for (let i = 0; i < 15; i++) { const b = y + 104 + i * 21, w = 21 + i * .8; g.fillStyle = S.win; g.fillRect(x - w * .6, b, w * 1.2, 2); } g.globalAlpha = 1; for (const [b, w] of [[y + 88, 44], [y + 46, 28]]) { g.strokeStyle = S.win; g.lineWidth = 3; g.beginPath(); g.ellipse(x, b, w, w * .2, 0, 0, 7); g.stroke(); } const q = g.createRadialGradient(x, y + 20, 0, x, y + 20, 130); q.addColorStop(0, S.glow + 'bb'); q.addColorStop(1, S.glow + '00'); g.fillStyle = q; g.fillRect(x - 130, y - 110, 260, 260); }
    row(S.mid, 70, 220, 40, 92, S.lit * .8, sea);
    // 高架の線路と、走る列車
    { const y = sea - 62; g.fillStyle = S.near; g.fillRect(0, y, W, 9); for (let x = 20; x < W; x += 116) g.fillRect(x, y, 13, 70); g.fillStyle = '#e8f0fa'; g.globalAlpha = .9; g.beginPath(); g.roundRect(W * .16, y - 20, 330, 19, [16, 5, 3, 3]); g.fill(); g.globalAlpha = 1; g.fillStyle = S.near; for (let i = 0; i < 17; i++) g.fillRect(W * .16 + 26 + i * 17.500, y - 16, 12, 7); g.fillStyle = '#35d0dc'; g.fillRect(W * .16 + 5, y - 6, 322, 2.500); }
    row(S.near, 16, 92, 54, 130, S.lit * .7, sea + 4);
    // 水ぎわ。街をさかさに映して、横にゆらす
    g.fillStyle = lin(sea, H, S.sea); g.fillRect(0, sea, W, H - sea); g.save(); g.beginPath(); g.rect(0, sea, W, H - sea); g.clip(); g.globalAlpha = .34; for (let y = 0; y < H - sea; y += 3) g.drawImage(c, 0, sea - y * 2.300 - 3, W, 3, Math.sin(y * .55) * (2 + y * .07), sea + y, W, 3); g.restore(); g.globalAlpha = .4; g.fillStyle = S.win; for (let i = 0; i < 60; i++) { const y = sea + 5 + r() * (H - sea); g.globalAlpha = .08 + r() * .22; g.fillRect(r() * W, y, 16 + r() * 60, 1.600); } g.globalAlpha = 1;
    return c;
  },
};
