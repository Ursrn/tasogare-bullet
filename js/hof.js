// 殿堂入り：評判 Lv.30 になった人が、評判を Lv.1 に戻して★を1つもらい、小さな永久強化を1つ選ぶ。何度でもできる
// 戻すのは Life.s.xp だけ。お金、口座、武器、装備、スキン、バイク、実績、依頼の達成の記録には、ここからは絶対に触らない
// 評判を見て決めるものを足すとき：依頼と敵は Life.level()（殿堂入りで閉じる）、店や場所や話は Life.peak()（一度開いたら閉じない）
const HOF = { lv: 30, max: 5 };
// k: Hunter.mods() に足す名前（xp だけは依頼の経験値）、v: 1段の効き目
const HOFUP = {
  hp: { name: '不屈', text: '体力', v: 6 }, head: { name: '慧眼', text: 'ヘッドショットの威力', v: .02 }, reload: { name: '手慣れ', text: 'リロード時間', v: .02 },
  gold: { name: '顔役', text: 'もらえる賞金', v: .02 }, xp: { name: '語り草', text: '依頼の経験値', v: .05 },
};
const Hof = {
  on: false, pick: null, sure: false, msg: '',
  get s() { return Life.s.hof; },
  // n: ★の数、up: 選んだ強化の段、sum: 戻す前までに積んだ経験値の合計、day: 最後に殿堂入りした日
  fresh() { return { n: 0, up: {}, sum: 0, day: 0 }; },
  load(o) {
    const s = this.fresh(), n = v => Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0; if (!o || typeof o !== 'object') return s; s.n = Math.min(999, n(o.n)); s.sum = n(o.sum); s.day = n(o.day);
    let left = s.n; for (const k in HOFUP) { const q = Math.min(HOF.max, n(o.up?.[k]), left); if (q) { s.up[k] = q; left -= q; } } return s;
  },
  star(n = this.s.n) { return n ? `<span class="hst">★${n}</span>` : ''; },
  fx(k, q = this.s.up[k] || 0) { const v = HOFUP[k].v * q; return k === 'hp' ? `+${v}` : `${k === 'reload' ? '-' : '+'}${Math.round(v * 100)}%`; },
  full() { return Object.keys(HOFUP).every(k => (this.s.up[k] || 0) >= HOF.max); },
  // いま殿堂入りできない理由。できるときは空
  no() {
    if (Life.level() < HOF.lv) return `評判 Lv.${HOF.lv} になると、殿堂入りできます。いまは Lv.${Life.level()} です。`; if ((Roam.on ? Roam.job : Hunter.s.job) || Duo.out || (Link.mid && G.mission)) return '依頼の途中です。終えるか、やめてから殿堂入りしてください。'; if (Race.on) return 'レースの途中です。終えてから殿堂入りしてください。'; return '';
  },
  // 殿堂入りする。保存できなかったら、すべて元に戻す
  enter(k) {
    const L = Life.s, s = this.s, full = this.full(); if (this.no() || (!full && (!HOFUP[k] || (s.up[k] || 0) >= HOF.max))) return false;
    Life.check(); const was = { xp: L.xp, hof: JSON.stringify(s) }; s.n++; s.sum += L.xp; s.day = L.day; if (!full) s.up[k] = (s.up[k] || 0) + 1; L.xp = 0;
    if (!Hunter.save()) { L.xp = was.xp; L.hof = JSON.parse(was.hof); return false; }
    Book.band = Book.hband = null; G.loaded = ''; /* 街に戻ったときに、強化を反映する */ Life.log(`殿堂入り ★${s.n}`); Life.check(); Hunter.save(); Net.changed(); return true;
  },

  // ---- 画面（マイページ） ----
  card() {
    const n = this.s.n, ok = Life.level() >= HOF.lv; if (!n && !ok) return `<button id="hofb" class="hofb"><b>殿堂入り</b><small>Lv.${HOF.lv} で解放</small></button>`;
    return `<button id="hofb" class="hofb on ${ok ? 'go' : ''}" aria-pressed="${this.on}"><b>殿堂入り${n ? `　★${n}` : ''}</b><small>${ok ? '評判を Lv.1 に戻して、★と永久強化をもらえます' : `次は Lv.${HOF.lv}　強化を見る`}</small></button>`;
  },
  html() {
    const s = this.s, no = this.no(), full = this.full(), k = this.pick;
    const ups = Object.entries(HOFUP).map(([q, u]) => { const a = s.up[q] || 0, top = a >= HOF.max; return `<button data-hof="${q}" aria-pressed="${q === k}" ${no || top ? 'disabled' : ''}><b>${u.name}</b><i aria-label="${HOF.max}段のうち${a}段">${'◆'.repeat(a)}${'◇'.repeat(HOF.max - a)}</i><span>${u.text}</span><em class="num">${a ? this.fx(q) : '±0'}${no || top ? '' : ` → ${this.fx(q, a + 1)}`}</em></button>`; }).join('');
    return `<div class="hof"><header><b>殿堂入り</b>${this.star()}<button data-hofx>実績に戻る</button></header>
      <div class="hofk"><section><h4>Lv.1 に戻る</h4><p>評判のレベル。依頼帳と高難度の依頼、強い敵は、もう一度レベルを上げると開きます。</p></section><section class="ok"><h4>そのまま残る</h4><p>お金と口座、武器、装備、スキン、バイク、欠片、相棒、実績、依頼の達成の記録。鉄火の誂えと封鎖区域も開いたままです。</p></section></div>
      <h4>${full ? '永久強化は、すべて最大です。これからは★だけが増えます' : '永久強化を1つ選ぶ'}</h4><div class="hofu">${ups}</div>
      <p class="hofm">${this.msg || no}</p>${no ? '' : `<button class="hofg ${this.sure ? 'sure' : ''}" data-hofgo ${full || k ? '' : 'disabled'}>${this.sure ? `もう一度押すと、Lv.${Life.level()} から Lv.1 に戻ります` : full || k ? `★${s.n + 1} の殿堂入りをする` : '強化を選んでください'}</button>`}</div>`;
  },
  draw() { const y = $('feats').scrollTop; Home.profile(); $('feats').scrollTop = y; },
  show(v) { this.on = v; this.pick = null; this.sure = false; this.msg = ''; if (v) Card.edit = false; Home.profile(); $('feats').scrollTop = 0; },
  click(e) {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'cardb') { this.on = false; return; } if (b.id === 'hofb') return this.show(!this.on); const d = b.dataset; if (d.hofx !== undefined) return this.show(false);
    if (d.hof) { this.pick = d.hof; this.sure = false; Sound.ui('uiTab'); return this.draw(); } if (d.hofgo === undefined) return;
    if (!this.sure) { this.sure = true; return this.draw(); } const k = this.full() ? null : this.pick;
    if (!this.enter(k)) { this.sure = false; this.msg = this.no() || 'この端末に保存できませんでした。評判は変わっていません。'; return this.draw(); } this.pick = null; this.sure = false; this.msg = ''; this.draw(); this.fete(k);
  },
  // 殿堂入りの演出。どこを押しても閉じる
  fete(k) {
    const n = this.s.n, o = document.createElement('button'); o.id = 'hoffx'; o.className = G.opt.fxs ? 'mv' : ''; o.innerHTML = `<i aria-hidden="true"></i><small>HALL OF FAME</small><strong class="num">★${n}</strong><b>${Card.mine().n}、殿堂入り</b><p>${k ? `永久強化「${HOFUP[k].name}」　${HOFUP[k].text} ${this.fx(k)}` : '永久強化は、すべて最大'}</p><p>評判 Lv.1 から、もう一度。</p><u>タップで閉じる</u>`;
    const t = performance.now(); o.onclick = () => { if (performance.now() - t > 700) o.remove(); }; $('profile').append(o); o.focus({ preventScroll: true }); Sound.play('grand', { vol: .7 });
  },
};
FEATS.push({ id: 'hof1', g: 'job', r: 3, name: '殿堂の新顔', text: '殿堂入りする', f: () => Life.s.hof.n, n: 1 }, { id: 'hof3', g: 'job', r: 4, name: '生ける伝説', text: '殿堂入りを3回する', f: () => Life.s.hof.n, n: 3 }, { id: 'hof10', g: 'job', r: 4, name: '黄昏の殿堂', text: '殿堂入りを10回する', f: () => Life.s.hof.n, n: 10 });
{ // 今ある処理のあとに、強化と画面を足す
  const mods = Hunter.mods; Hunter.mods = function () { const m = mods.call(this), up = this.s.life.hof.up; for (const k in up) if (k in m) m[k] += HOFUP[k].v * up[k]; return m; };
  const xp = Book.xp; Book.xp = function (j) { return Math.round(xp.call(this, j) * (1 + HOFUP.xp.v * (Hof.s.up.xp || 0))); };
  const page = Home.profile; Home.profile = function () { if (G.state !== 'profile') { Hof.on = Hof.sure = false; Hof.pick = null; $('hoffx')?.remove(); } page.call(this); $('pmain').querySelector('.lv').insertAdjacentHTML('afterend', Hof.card()); if (Hof.on) $('feats').innerHTML = Hof.html(); };
  const open = Feat.open; Feat.open = function (id) { Hof.on = false; return open.call(this, id); };
  const init = Card.init; Card.init = function () { $('pbox').addEventListener('click', e => Hof.click(e), true); return init.call(this); };
}
