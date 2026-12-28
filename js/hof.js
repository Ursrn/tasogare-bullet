// 殿堂入り：評判 Lv.30 になった人が、評判を Lv.1 に戻して★を1つもらい、小さな永久強化を選ぶ。Lv.30 を超えていれば、10レベルごとに強化がもう1つ。何度でもできる
// 戻すのは Life.s.xp だけ。お金、口座、武器、装備、スキン、バイク、実績、依頼の達成の記録には、ここからは絶対に触らない
// 評判を見て決めるものを足すとき：依頼と敵は Life.level()（殿堂入りで閉じる）、店や場所や話は Life.peak()（一度開いたら閉じない）
const HOF = { lv: 30, max: 5, step: 10 };
// k: Hunter.mods() に足す名前（xp だけは依頼の経験値）、v: 1段の効き目
const HOFUP = {
  hp: { name: '不屈', text: '体力', v: 6 }, head: { name: '慧眼', text: 'ヘッドショットの威力', v: .02 }, reload: { name: '手慣れ', text: 'リロード時間', v: .02 },
  gold: { name: '顔役', text: 'もらえる賞金', v: .02 }, xp: { name: '語り草', text: '依頼の経験値', v: .05 },
};
const Hof = {
  on: false, pick: [], sure: false, msg: '',
  get s() { return Life.s.hof; },
  // n: ★の数、up: 選んだ強化の段、pt: これまでにもらった強化の数（up の合計より多ければ、まだ選んでいない分がある）、sum: 戻す前までに積んだ経験値の合計、day: 最後に殿堂入りした日
  fresh() { return { n: 0, up: {}, pt: 0, sum: 0, day: 0 }; },
  load(o) {
    const s = this.fresh(), n = v => Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0; if (!o || typeof o !== 'object') return s; s.n = Math.min(999, n(o.n)); s.sum = n(o.sum); s.day = n(o.day);
    // pt がないのは、超えた分の強化がなかった版のセーブ。そのときの経験値（sum）から、超えていた分も数える
    s.pt = Math.min(this.cap, !s.n ? 0 : Number.isFinite(o.pt) ? Math.max(s.n, n(o.pt)) : s.n - 1 + this.gain(Life.level(s.sum - (s.n - 1) * Life.need(HOF.lv)))); let left = s.pt; for (const k in HOFUP) { const q = Math.min(HOF.max, n(o.up?.[k]), left); if (q) { s.up[k] = q; left -= q; } } return s;
  },
  star(n = this.s.n) { return n ? `<span class="hst">★${n}</span>` : ''; },
  fx(k, q = this.s.up[k] || 0) { const v = HOFUP[k].v * q; return k === 'hp' ? `+${v}` : `${k === 'reload' ? '-' : '+'}${Math.round(v * 100)}%`; },
  // 強化の数の上限、選んだ数、まだ選んでいない数、いまのレベルで殿堂入りするともらえる数
  get cap() { return Object.keys(HOFUP).length * HOF.max; }, used() { return Object.values(this.s.up).reduce((a, b) => a + b, 0); }, full() { return this.used() >= this.cap; }, left() { return this.s.pt - this.used(); },
  gain(lv = Life.level()) { return 1 + Math.max(0, Math.floor((lv - HOF.lv) / HOF.step)); },
  // この画面で選ぶ数。殿堂入りできるときは、まだ選んでいない分も一緒に選ぶ
  quota() { return Math.min(this.cap, this.s.pt + (this.no() ? 0 : this.gain())) - this.used(); },
  // L: 選んだ強化の名前の並び。数と上限が合っていれば、強化を足した up を返す
  sum(L) { const up = { ...this.s.up }; if (!Array.isArray(L) || L.length !== this.quota()) return null; for (const k of L) { if (!Object.hasOwn(HOFUP, k) || (up[k] || 0) >= HOF.max) return null; up[k] = (up[k] || 0) + 1; } return up; },
  // いま殿堂入りできない理由。できるときは空
  no() {
    if (Life.level() < HOF.lv) return `評判 Lv.${HOF.lv} になると、殿堂入りできます。いまは Lv.${Life.level()} です。`; if ((Roam.on ? Roam.job : Hunter.s.job) || Duo.out || (Link.mid && G.mission)) return '依頼の途中です。終えるか、やめてから殿堂入りしてください。'; if (Race.on) return 'レースの途中です。終えてから殿堂入りしてください。'; return '';
  },
  // 殿堂入りする。保存できなかったら、すべて元に戻す
  enter(L) {
    const l = Life.s, up = !this.no() && this.sum(L); if (!up) return false; Life.check(); const was = { xp: l.xp, hof: l.hof }, s = was.hof;
    l.hof = { n: s.n + 1, up, pt: Math.min(this.cap, s.pt + this.gain()), sum: s.sum + l.xp, day: l.day }; l.xp = 0; if (!Hunter.save()) { l.xp = was.xp; l.hof = was.hof; return false; }
    Book.band = Book.hband = null; G.loaded = ''; /* 街に戻ったときに、強化を反映する */ Life.log(`殿堂入り ★${this.s.n}`); Life.check(); Hunter.save(); Net.changed(); return true;
  },
  // 選んでいない分だけを受け取る。評判は変わらない
  claim(L) { const l = Life.s, was = l.hof, up = this.no() && L.length && this.sum(L); if (!up) return false; l.hof = { ...was, up }; if (!Hunter.save()) { l.hof = was; return false; } G.loaded = ''; return true; },

  // ---- 画面（マイページ） ----
  card() {
    const n = this.s.n, ok = Life.level() >= HOF.lv, left = this.left(); if (!n && !ok) return `<button id="hofb" class="hofb"><b>殿堂入り</b><small>Lv.${HOF.lv} で解放</small></button>`;
    return `<button id="hofb" class="hofb on ${ok || left ? 'go' : ''}" aria-pressed="${this.on}"><b>殿堂入り${n ? `　★${n}` : ''}</b><small>${left ? `まだ選んでいない永久強化が${left}つあります` : ok ? `評判を Lv.1 に戻して、★と永久強化${this.full() ? '' : `${this.quota() || this.gain()}つ`}をもらえます` : `次は Lv.${HOF.lv}　強化を見る`}</small></button>`;
  },
  html() {
    const s = this.s, no = this.no(), full = this.full(), P = this.pick, q = this.quota(), rest = q - P.length, lv = Life.level(), add = k => P.filter(p => p === k).length;
    const ups = Object.entries(HOFUP).map(([k, u]) => { const a = s.up[k] || 0, b = a + add(k), top = b >= HOF.max; return `<button data-hof="${k}" aria-pressed="${b > a}" ${!q || (top && b === a) ? 'disabled' : ''}><b>${u.name}</b><i aria-label="${HOF.max}段のうち${b}段">${'◆'.repeat(b)}${'◇'.repeat(HOF.max - b)}</i><span>${u.text}</span><em class="num">${a ? this.fx(k) : '±0'}${b > a ? ` → ${this.fx(k, b)}` : ''}</em></button>`; }).join('');
    const go = no ? '永久強化を受け取る' : `★${s.n + 1} の殿堂入りをする`, next = !no && !full && s.pt + this.gain() < this.cap ? `いまは Lv.${lv} なので${this.gain()}つ。Lv.${HOF.lv + this.gain() * HOF.step} まで上げると${this.gain() + 1}つになります。` : '';
    return `<div class="hof"><header><b>殿堂入り</b>${this.star()}<button data-hofx>実績に戻る</button></header>
      <div class="hofk"><section><h4>Lv.1 に戻る</h4><p>評判のレベル。依頼帳と高難度の依頼、強い敵は、もう一度レベルを上げると開きます。</p></section><section class="ok"><h4>そのまま残る</h4><p>お金と口座、武器、装備、スキン、バイク、欠片、相棒、実績、依頼の達成の記録。鉄火の誂えと封鎖区域も開いたままです。</p></section></div>
      <h4>${full ? '永久強化は、すべて最大です。これからは★だけが増えます' : q ? `永久強化を${q}つ選ぶ（あと${rest}つ）` : '永久強化'}</h4>${full ? '' : `<p>Lv.${HOF.lv} で1つ、そこから${HOF.step}レベルごとにもう1つもらえます。${next}${q > 1 ? '同じものを重ねて選べます。' : ''}</p>`}<div class="hofu">${ups}</div>
      <p class="hofm">${this.msg || (no && !q ? no : '')}</p>${no && !q ? '' : `${P.length ? '<button class="hofc" data-hofc>選び直す</button>' : ''}<button class="hofg ${this.sure ? 'sure' : ''}" data-hofgo ${rest ? 'disabled' : ''}>${rest ? `強化をあと${rest}つ選んでください` : this.sure ? `もう一度押すと、Lv.${lv} から Lv.1 に戻ります` : go}</button>`}</div>`;
  },
  draw() { const y = $('feats').scrollTop; Home.profile(); $('feats').scrollTop = y; },
  show(v) { this.on = v; this.pick = []; this.sure = false; this.msg = ''; if (v) Card.edit = false; Home.profile(); $('feats').scrollTop = 0; },
  click(e) {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'cardb') { this.on = false; return; } if (b.id === 'hofb') return this.show(!this.on); const d = b.dataset; if (d.hofx !== undefined) return this.show(false);
    if (d.hof) { // 1つだけ選ぶときは押すと替わる。いくつも選ぶときは押すたびに重なる
      const k = d.hof, q = this.quota(), a = (this.s.up[k] || 0) + this.pick.filter(p => p === k).length; if (q === 1) this.pick = [k]; else if (this.pick.length < q && a < HOF.max) this.pick.push(k); else return Sound.play('dry', { vol: .5 }); this.sure = false; this.msg = ''; Sound.ui('uiTab'); return this.draw();
    }
    if (d.hofc !== undefined) { this.pick = []; this.sure = false; Sound.ui('uiTab'); return this.draw(); } if (d.hofgo === undefined) return;
    const L = this.pick, bad = t => { this.pick = []; this.sure = false; this.msg = t; this.draw(); }; if (this.no()) { if (!this.claim(L)) return bad('この端末に保存できませんでした。強化は変わっていません。'); this.pick = []; this.msg = '永久強化を受け取りました。'; Sound.play('rare', { vol: .6 }); return this.draw(); }
    if (!this.sure) { this.sure = true; return this.draw(); } if (!this.enter(L)) return bad(this.no() || 'この端末に保存できませんでした。評判は変わっていません。'); this.pick = []; this.sure = false; this.msg = ''; this.draw(); this.fete(L);
  },
  // 殿堂入りの演出。どこを押しても閉じる
  fete(L) {
    const n = this.s.n, o = document.createElement('button'); o.id = 'hoffx'; o.className = G.opt.fxs ? 'mv' : ''; o.innerHTML = `<i aria-hidden="true"></i><small>HALL OF FAME</small><strong class="num">★${n}</strong><b>${Card.mine().n}、殿堂入り</b>${[...new Set(L)].map(k => `<p>永久強化「${HOFUP[k].name}」　${HOFUP[k].text} ${this.fx(k)}</p>`).join('') || '<p>永久強化は、すべて最大</p>'}<p>評判 Lv.1 から、もう一度。</p><u>タップで閉じる</u>`;
    const t = performance.now(); o.onclick = () => { if (performance.now() - t > 700) o.remove(); }; $('profile').append(o); o.focus({ preventScroll: true }); Sound.play('grand', { vol: .7 });
  },
};
FEATS.push({ id: 'hof1', g: 'job', r: 3, name: '殿堂の新顔', text: '殿堂入りする', f: () => Life.s.hof.n, n: 1 }, { id: 'hof3', g: 'job', r: 4, name: '生ける伝説', text: '殿堂入りを3回する', f: () => Life.s.hof.n, n: 3 }, { id: 'hof10', g: 'job', r: 4, name: '黄昏の殿堂', text: '殿堂入りを10回する', f: () => Life.s.hof.n, n: 10 });
{ // 今ある処理のあとに、強化と画面を足す
  const mods = Hunter.mods; Hunter.mods = function () { const m = mods.call(this), up = this.s.life.hof.up; for (const k in up) if (k in m) m[k] += HOFUP[k].v * up[k]; return m; };
  const xp = Book.xp; Book.xp = function (j) { return Math.round(xp.call(this, j) * (1 + HOFUP.xp.v * (Hof.s.up.xp || 0))); };
  const page = Home.profile; Home.profile = function () { if (G.state !== 'profile') { Hof.on = Hof.sure = false; Hof.pick = []; Hof.msg = ''; $('hoffx')?.remove(); } page.call(this); $('pmain').querySelector('.lv').insertAdjacentHTML('afterend', Hof.card()); if (Hof.on) $('feats').innerHTML = Hof.html(); };
  const begin = Feat.begin; Feat.begin = function () { begin.call(this); const n = Hof.left(); if (n > 0) Link.note('profile', `永久強化を${n}つ選べます`, 'マイページの「殿堂入り」から選べます', { k: 'hof', one: 1 }); };
  const open = Feat.open; Feat.open = function (id) { Hof.on = false; return open.call(this, id); };
  const init = Card.init; Card.init = function () { $('pbox').addEventListener('click', e => Hof.click(e), true); return init.call(this); };
}
