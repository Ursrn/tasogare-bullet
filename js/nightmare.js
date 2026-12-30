// ナイトメア：一度達成した高難度（DIRE）と依頼帳（BOOK）の依頼に、縛りを重ねて挑む。重ねるほど、賞金と経験値が増える
// 縛りの組み合わせは j.nm（NMARE の並び順のビット）。賞金、人数、題名は、いつも元の依頼の表と j.nm から計算しなおす
// 縛りを足すときは NMARE の「最後」に足す（途中に入れると、保存した依頼やほかの端末と食い違う）。効き目は NM.on(id) か NM.me(id) で調べる
// w: 重さ。重さ1につき賞金 +20%、経験値 +10%
const NMARE = [
  { id: 'heal', w: 3, name: '手当てなし', text: '回復アイテムも、時間での回復も効かない' },
  { id: 'fast', w: 3, name: '倍速の敵', text: '敵の動きと撃つ速さが2倍になる' },
  { id: 'dmg', w: 2, name: '重い弾', text: '受けるダメージが1.6倍になる' },
  { id: 'hp', w: 2, name: '硬い敵', text: '敵の体力が2倍になる' },
  { id: 'mob', w: 2, name: '大群', text: '敵の数が1.5倍。一度に出る数も増える' },
  { id: 'head', w: 2, name: '急所だけ', text: '頭のほかは、与えるダメージが半分になる' },
  { id: 'solo', w: 1, name: '丸腰', text: 'グレネードも相棒も使えない' },
  { id: 'dodge', w: 1, name: '逃げ足なし', text: '回避が使えない' },
];
const NMT = { pay: .2, all: 5, duel: 2, xp: .1, dmg: 1.6, hp: 2, mob: 1.5, more: 3, head: .5, fast: 2, flee: 1.4 }; // all: 8つすべて重ねたときの賞金の倍率
const NM = {
  ALL: (1 << NMARE.length) - 1, MAX: NMARE.reduce((a, c) => a + c.w, 0),
  j: null, via: '', hp0: null, was: 0,
  // 敵の数を表で増やせない依頼。ここでは、敵が出るたびに2人に1人、おまけが付く
  EX: ['escort', 'probe', 'courier', 'defuse', 'rescue', 'guard'],

  // ---- 計算 ----
  bits(v) { return Number.isInteger(v) && v > 0 && v <= this.ALL ? v : 0; },
  has(b, id) { return !!(b >> NMARE.findIndex(c => c.id === id) & 1); },
  list(b) { return NMARE.filter((c, i) => b >> i & 1); },
  w(b) { return this.list(b).reduce((a, c) => a + c.w, 0); },
  // 決闘は1人倒せば終わるので、倍率は最大でも NMT.duel 倍
  mul(b, j) { if (j?.kind === 'duel' || BOOKID[j?.id]?.kind === 'duel') return 1 + this.w(b) / (this.MAX - this.w(this.bans({ kind: 'duel' }))) * (NMT.duel - 1); return b === this.ALL ? NMT.all : 1 + this.w(b) * NMT.pay; },
  // 元の依頼。依頼帳か高難度のもの
  of(id) { return typeof id === 'string' && (Object.hasOwn(BOOKID, id) ? { id, t: BOOKID[id], req: Book.gate(BOOKID[id]), title: BOOKID[id].title } : (q => q && { id, d: q, req: q.req, title: q.title })(DIRE.find(q => q.id === id))) || null; },
  all() { return this.ids ||= [...DIRE, ...BOOK].map(q => q.id); },
  // 一度でも達成したか
  done(id) { const q = this.of(id); return !!q && (q.t ? Book.n(id) > 0 : Life.n(q.d.boss ? 'b_' + q.d.boss.name : 'j_' + q.d.kind) > 0); },
  // 受けられるか。殿堂入りで評判を戻しても、一度達した評判（Life.peak）なら受けられる
  may(j) { return (Life.peak ? Life.peak() : Life.level()) >= (this.of(j.id)?.req || 1); },
  best(id) { return Life.n('nm_' + id); },
  // 全部の依頼の、いちばん重い記録の合計
  depth() { return this.all().reduce((a, id) => a + this.best(id), 0); },
  cleared() { return this.all().filter(id => this.best(id)).length; },
  // 決闘は一対一のままにするので、大群は付けられない
  bans(j) { return j.kind === 'duel' ? 1 << NMARE.findIndex(c => c.id === 'mob') : 0; },

  // 仕事に縛りを当てはめる。何度呼んでも同じ結果になる
  fit(j) {
    const q = this.of(j.id), b = j.nm = q ? this.bits(j.nm) & ~this.bans(j) : 0; if (!b) { delete j.nm; return j; } const mob = this.has(b, 'mob'), n = v => mob ? Math.ceil(v * NMT.mob) : v, J = q.t ? q.t.J : JOBS[q.d.kind];
    j.t0 = q.title; j.title = '悪夢・' + q.title; j.reward = Math.round((q.t ? Book.rank(q.t).reward : q.d.pay) * this.mul(b, j) / 10) * 10; j.J = { ...J, n: n(J.n), max: J.max + (mob ? NMT.more : 0) }; if (j.stage === 'go') j.left = j.J.n; if (q.t?.wv) j.bk = { ...q.t, wv: q.t.wv.map(n) }; return j;
  },
  make(j, b) { return this.fit({ ...j, nm: b }); },

  // ---- 戦いの間 ----
  get now() { const j = Roam.on && Roam.job; return j && j.nm && j.stage !== 'go' ? j : null; },
  on(id) { const j = this.now; return !!j && this.has(j.nm, id); },
  // 自分にかかる縛り。3回倒れて外れた人にはかからない
  me(id) { return this.on(id) && !Duo.out; },
  no(id) { G.feed(`悪夢の縛り「${NMARE.find(c => c.id === id).name}」`); Sound.play('dry', { vol: .4 }); },
  // 主人公が動くたびに呼ばれる
  tick() {
    const j = this.now, P = G.player, on = !!j && !Duo.out; if (on && !this.was) { if (P.hp > 0) P.hp = G.maxHp; const L = this.list(j.nm).map(c => c.name); G.later(2.4, () => { if (this.now !== j) return; if (L.length > 4) G.feed(L.slice(4).join('、')); G.feed('縛り　' + L.slice(0, 4).join('、')); }); } this.was = on;
    if (on && this.on('heal')) { if (this.hp0 > 0 && P.hp > this.hp0) P.hp = this.hp0; this.hp0 = P.hp; } else this.hp0 = null; this.hud(on ? j.nm : 0);
  },
  hud(b) {
    if (b === this.hb) return; this.hb = b; const e = $('nmh'), h = id => !!b && this.on(id), B = document.body.classList; e.hidden = !b; if (b) e.innerHTML = `<b>悪夢</b><i class="num">${this.w(b)}</i>`; B.toggle('nmheal', h('heal')); B.toggle('nmdodge', h('dodge')); B.toggle('nmsolo', h('solo'));
  },
  won(j) {
    const w = this.w(j.nm), k = 'nm_' + j.id, old = this.best(j.id), up = w > old; if (up) Life.s.stat[k] = w; Life.stat('nm'); if (w > Life.n('nmtop')) Life.s.stat.nmtop = w; Life.check(); Hunter.save();
    G.later(3.4, () => { G.banner('悪夢を越えた', up ? `重さ ${w}　この依頼の自己ベスト${old ? `（前は ${old}）` : ''}` : `重さ ${w}　自己ベストは ${old}`); Sound.play('rare', { vol: .6 }); });
  },

  // ---- 画面 ----
  // 依頼書に付けるボタン。達成した依頼にだけ出る
  btn(j, stop) { return !j.nm && this.of(j.id) && this.done(j.id) && this.may(j) ? `<button class="nmb" data-nm="${j.id}" ${stop ? 'disabled' : ''}>悪夢${this.best(j.id) ? `<small class="num">最高 ${this.best(j.id)}</small>` : '<small>縛って挑む</small>'}</button>` : ''; },
  find(id) { return Book.get(id) || Roam.list.find(j => j.id === id && !j.nm); },
  open(id) { const j = this.find(id); if (!j || !this.done(id)) return; this.j = j; this.via = G.state; const s = this.bits(Life.n('nmset')) & ~this.bans(j); this.set = s; $('nm').hidden = false; this.draw(); Sound.ui('uiGo'); $('nm').querySelector('[data-c]')?.focus({ preventScroll: true }); },
  close() { if (!this.j) return false; this.j = null; $('nm').hidden = true; return true; },
  SAY: [[1, 'ひとつだけなら、寝違えたくらいの悪夢です。'], [5, '夢見、悪くなってきましたね。枕、替えます？'], [9, 'sad|うなされる声が、無線越しに聞こえそうです。'], [13, 'sad|朝まで無線は切りません。必ず、起きてきてください。'], [16, 'angry|……これは夢じゃなくて、無茶です。わかってて行くんですよね。']],
  draw() {
    const j = this.j, b = this.set, w = this.w(b), ban = this.bans(j), L = this.list(b), q = this.of(j.id), n = b ? this.make(j, b) : null, base = q.t ? Book.rank(q.t).reward : q.d.pay, best = this.best(j.id), [f, t] = b ? Minato.split(this.SAY.filter(s => w >= s[0]).pop()[1]) : ['n', '縛りを選んでください。重ねるほど、賞金も経験値も増えます。'];
    $('nm').innerHTML = `<div id="nmp" role="dialog" aria-modal="true" aria-labelledby="nmt"><header><h2 id="nmt"><i>NIGHTMARE</i>${j.title}</h2><p>${j.J.goal}</p><button data-x="1" aria-label="閉じる">閉じる</button></header>
      <div class="ncs">${NMARE.map((c, i) => { const no = ban >> i & 1; return `<button data-c="${i}" aria-pressed="${!!(b >> i & 1)}" ${no ? 'disabled' : ''}><b>${c.name}</b><em class="num" aria-label="重さ ${c.w}">${c.w}</em><span>${no ? '一対一の決闘には付けられない' : c.text}</span></button>`; }).join('')}</div>
      <aside><div class="nw"><span>重さ</span><b class="num">${w}</b><small class="num">/ ${this.MAX}</small><i class="num">×${this.mul(b, j).toFixed(1)}</i></div><div class="nbar"><s style="width:${w / this.MAX * 100}%"></s>${best ? `<u style="left:${best / this.MAX * 100}%"></u>` : ''}</div>
      <dl><div><dt>賞金</dt><dd class="num">${yen(Worn.pay(j, n ? n.reward : base))}${Worn.tag(j)}</dd></div><div><dt>経験値</dt><dd class="num">+${Book.xp(n || j).toLocaleString()}</dd></div><div><dt>自己ベスト</dt><dd class="num">${best || 'なし'}</dd></div></dl>
      <p class="nsay"><img src="${Folk.portrait('minato', f)}" alt="ミナト">${t}</p><div class="nbt"><button data-all="1">${b === (this.ALL & ~ban) ? 'すべて外す' : 'ぜんぶ重ねる'}</button><button data-go="1" class="ngo" ${b ? '' : 'disabled'}>${this.via === 'hall' ? 'これにする' : '挑む'}</button></div></aside></div>`;
  },
  click(e) {
    const b = e.target.closest('button'), d = b?.dataset, y = $('nm').querySelector('.ncs')?.scrollTop || 0; if (!b) { if (e.target.id === 'nm') this.close(); return; } if (d.x) { Sound.ui('uiBack'); return this.close(); } const full = this.ALL & ~this.bans(this.j);
    if (d.c) { this.set ^= 1 << +d.c; Sound.ui('uiTap'); } else if (d.all) { this.set = this.set === full ? 0 : full; Sound.ui('uiTap'); } else if (d.go) { const j = this.make(this.j, this.set), hall = this.via === 'hall'; Life.s.stat.nmset = this.set; this.close(); return hall ? Hall.choose(j) : Home.accept(j); }
    this.draw(); $('nm').querySelector('.ncs').scrollTop = y; const s = d.c ? `[data-c="${d.c}"]` : '[data-all]'; $('nm').querySelector(s)?.focus({ preventScroll: true });
  },
  // 集会所で、選ばれた悪夢の縛りを全員に見せる
  side(p) { return p?.nm ? `<p class="nms"><b>縛り　重さ ${this.w(p.nm)}</b>${this.list(p.nm).map(c => c.name).join('、')}</p>` : ''; },
};
FEATG.push(['nm', '悪夢']);
FEATS.push(
  { id: 'nm1', g: 'nm', r: 1, name: '寝つけない夜', text: 'ナイトメアの依頼を1件やりとげる', k: 'nm', n: 1 }, { id: 'nm10', g: 'nm', r: 2, name: '悪夢の常連', text: 'ナイトメアの依頼を10件やりとげる', k: 'nm', n: 10 }, { id: 'nm50', g: 'nm', r: 3, name: '眠らない獣', text: 'ナイトメアの依頼を50件やりとげる', k: 'nm', n: 50 },
  { id: 'nmw8', g: 'nm', r: 2, name: '重ね着の悪夢', text: '重さ8以上のナイトメアをやりとげる', k: 'nmtop', n: 8 }, { id: 'nmw12', g: 'nm', r: 3, name: '寝汗も凍る', text: '評判 Lv.12 以上の依頼を、重さ12以上のナイトメアでやりとげる', f: () => Math.max(0, ...NM.all().filter(id => NM.of(id).req >= 12).map(id => NM.best(id))), n: 12 },
  { id: 'nmw16', g: 'nm', r: 4, name: '全部のせ', text: `評判 Lv.24 以上の依頼を、縛り${NMARE.length}つすべてでやりとげる`, f: () => Math.max(0, ...NM.all().filter(id => NM.of(id).req >= 24).map(id => NM.best(id))), n: NM.MAX },
  { id: 'nmdire', g: 'nm', r: 3, name: '黒幕の悪夢', text: `黒幕の依頼${DIRE.length}件を、すべて重さ6以上のナイトメアでやりとげる`, f: () => DIRE.filter(q => NM.best(q.id) >= 6).length, n: DIRE.length },
  { id: 'nmd', g: 'nm', r: 3, name: '夢の底', text: '依頼ごとの重さの自己ベストを、合わせて300にする', f: () => NM.depth(), n: 300 },
  { id: 'nmlast', g: 'nm', r: 4, name: '最後の頁の、その先', text: '「依頼帳、最後の頁」を、重さ12以上のナイトメアでやりとげる', f: () => NM.best('q62'), n: 12 },
  { id: 'nmall', g: 'nm', r: 4, name: '悪夢の主', text: `黒幕の高難度と、依頼帳の初級から極級まで、${NM.all().filter(id => !BOOKID[id]?.at).length}件をすべてナイトメアでやりとげる`, f: () => NM.all().filter(id => !BOOKID[id]?.at && NM.best(id)).length, n: NM.all().filter(id => !BOOKID[id]?.at).length },
);
MSGS.push({ id: 'cnm', from: 'minato', if: () => NM.all().some(id => NM.done(id)), t: ['一度達成した高難度と依頼帳の依頼に、「悪夢」のボタンを付けました。', 'sad|手当てなし、倍速の敵、大群……。縛りを重ねるほど、賞金が増えます。最大で5倍です。', 'smile|寝る前には、おすすめしません。'], g: ['request', 'book', '依頼帳を見る'] });
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  // 保存から戻すとき、友達から届いたとき、もう一度挑むときも、ここで縛りを当てはめる
  wrap(Book, 'fit', (g, j, pal) => { const q = g(j, pal); return q.nm !== undefined ? NM.fit(q) : q; });
  wrap(Book, 'xp', (g, j) => j.nm ? Math.round(g({ ...j, title: j.t0 || j.title }) * (1 + NM.w(j.nm) * NMT.xp)) : g(j));
  wrap(Book, 'dm', g => g() * (NM.me('dmg') ? NMT.dmg : 1));
  wrap(Quest, 'open2', (g, j) => j.nm ? !j.req || NM.may(j) : g(j));
  wrap(Roam, 'take', function (g, j) { g(j); if (j.nm && this.job === j) this.list = this.list.filter(q => q.id !== j.id); });
  wrap(Roam, 'done', function (g) { const j = this.job, ok = j?.nm && !Duo.out; g(); if (ok && this.job !== j) NM.won(j); });
  // 敵
  wrap(Roam, 'foe', function (g, at, r, calm, boss) {
    const e = g(at, r, calm, boss); if (!e) return e; if (NM.on('hp')) { e.hp *= NMT.hp; e.maxHp = e.hp; }
    if (!boss && !NM.ex && NM.on('mob') && NM.EX.includes(this.job.kind) && (this.job.nmx = !this.job.nmx)) { NM.ex = 1; try { const q = this.tag(this.foe(at, r, calm)); if (q && this.job.kind === 'escort') q.home = { x: at.x, z: at.z, r: 16 }; } finally { NM.ex = 0; } } return e;
  });
  wrap(Duo, 'think', function (g, e, dt, w) {
    if (this.guest || !e.job || !e.alive || e.calm || e.titan || e.mark || !NM.on('fast')) return g(e, dt, w); const k = e.flee ? NMT.flee : NMT.fast; if (dt * k <= .045) return g(e, dt * k, w); g(e, dt * k / 2, w); g(e, dt * k / 2, w); // 1回で大きく動かすと、薄い壁を抜けてしまう
  });
  // 頭のほかは半分。友達が撃った分は、撃った人の端末で半分にしてから届く
  wrap(G, 'damage', (g, e, n, dir, part, kind) => g(e, part !== 'head' && !Duo.by && e.job && !e.mark && NM.on('head') ? n * NMT.head : n, dir, part, kind));
  // 主人公
  wrap(Heal, 'use', g => { if (NM.me('heal') && G.state === 'play') return NM.no('heal'); return g(); });
  wrap(Heal, 'tick', (g, dt) => { g(dt); NM.tick(); });
  wrap(Dodge, 'use', g => { if (NM.me('dodge') && G.state === 'play') return NM.no('dodge'); return g(); });
  wrap(G, 'throwNade', function (g) { if (NM.me('solo')) { Aim.ready(false); return NM.no('solo'); } return g(); });
  wrap(Buddy, 'can', g => !NM.me('solo') && g()); wrap(Buddy, 'use', g => NM.me('solo') && G.state === 'play' ? NM.no('solo') : g());
  // 画面
  wrap(Feat, 'cls', (g, id) => g(id) + (Feat.of(id)?.g === 'nm' ? ' tgn' : ''));
  for (const o of [Home, Link]) wrap(o, 'back', g => { if (!NM.close()) return g(); Sound.ui('uiBack'); });
  wrap(G, 'go', (g, s) => { if (s !== NM.via) NM.close(); return g(s); });
  $('app').addEventListener('click', e => { const b = e.target.closest('[data-nm]'); if (b && !b.disabled) NM.open(b.dataset.nm); }); $('nm').onclick = e => NM.click(e);
}
