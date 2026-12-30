// ログインボーナス：1日1回、日本時間の0時に切り替わる。来た日だけ数えるので、休んでも続きから
// 渡す物はここで変える。g: G、f: 武器の欠片、b: バイクの欠片
const LGIN = {
  week: [{ g: 5000 }, { f: 10 }, { g: 10000 }, { b: 5 }, { g: 15000 }, { f: 20 }, { g: 50000, b: 10 }], // 7日でひと回り
  month: [[5, { f: 20 }], [10, { g: 50000 }], [15, { b: 15 }], [20, { g: 100000 }], [25, { f: 50, b: 25 }]], // その月に来た日数
};
FEATS.push(
  { id: 'lg7', g: 'town', r: 1, name: '顔なじみ', text: 'ログインボーナスを通算7日受けとる', f: () => Login.s.n, n: 7 }, { id: 'lg30', g: 'town', r: 2, name: '黄昏通い', text: 'ログインボーナスを通算30日受けとる', f: () => Login.s.n, n: 30 },
  { id: 'lg100', g: 'town', r: 3, name: '百日の足跡', text: 'ログインボーナスを通算100日受けとる', f: () => Login.s.n, n: 100 }, { id: 'lg365', g: 'town', r: 4, name: '一年分の夕焼け', text: 'ログインボーナスを通算365日受けとる', f: () => Login.s.n, n: 365 },
);
PLATE.push({ id: 'shuin', name: '朱印', f: 'lg30' });
const Login = {
  on: false, busy: false, msg: '', got: null, noted: 0, tryT: 0, from: 0, // from: この時刻から20秒のあいだは、街でも自分から開く
  ICON: {
    g: '<ellipse cx="24" cy="35" rx="15" ry="6"/><path d="M9 27v8M39 27v8"/><ellipse cx="24" cy="27" rx="15" ry="6"/><path d="M9 19v8M39 19v8"/><ellipse cx="24" cy="19" rx="15" ry="6"/><path d="M17 19h14"/>',
    f: '<path d="M25 5l12 14-7 24-13-5-6-17z"/><path d="M25 5l-3 17 8 21M22 22l-11-1M22 22l15-3"/>', b: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><path d="M24 14v20M15.300 19l17.400 10M32.700 19L15.300 29"/>',
  },
  NAME: { g: '', f: '武器の欠片', b: 'バイクの欠片' },
  // ---- 記録。d: 最後に受けとった日、n: 通算の日数、m: 数えている月、c: その月の日数 ----
  load(o) { const s = { d: 0, n: 0, m: 0, c: 0 }; if (o && typeof o === 'object') for (const k in s) if (Number.isInteger(o[k]) && o[k] > 0) s[k] = Math.min(o[k], 999999); s.c = Math.min(s.c, 31); return s; },
  get s() { return Hunter.s.login ||= this.load(); },
  date(d = Clock.day()) { const t = new Date(d * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; },
  key() { const t = this.date(); return t.y * 12 + t.m; },
  // 端末の時計を進めて何度も受けとれないように、公開元の時刻が取れるまで渡さない。時刻を取れない所（claude.ai のページ）だけは、端末の時計を使う
  strict: /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname),
  get sure() { return !this.strict || Clock.at >= 0; },
  get done() { const s = this.s, d = Clock.day(); if (this.strict && this.sure && s.d > d) s.d = d; return s.d >= d; }, // 先の日付が残っていても、正しい時刻がわかれば今日に直す
  days() { return this.s.m === this.key() ? this.s.c : 0; },
  list(r) { return Object.keys(this.NAME).filter(k => r[k]).map(k => k === 'g' ? yen(r.g) : `${this.NAME[k]}${r[k]}個`); },
  give(r) { const s = Hunter.s; if (r.g) s.money += r.g; if (r.f) s.frag = Math.min(FRAG.max, s.frag + r.f); if (r.b) s.bfrag = Math.min(BIKEPULL.max, s.bfrag + r.b); },
  // 受けとる直前に、時刻を取り直す
  async fix() { if (!this.strict) return true; for (let i = 0; Clock.busy && i < 80; i++) await new Promise(r => setTimeout(r, 100)); if (Clock.busy) return false; Clock.at = -1e9; await Clock.sync(); return this.sure; },
  async take() {
    if (this.busy || this.done) return; this.busy = true; this.msg = ''; this.draw(); const ok = await this.fix(); this.busy = false; if (!ok) { this.msg = '時刻を確認できませんでした。通信できる所で、もう一度押してください。'; Sound.play('dry', { vol: .5 }); return this.draw(); }
    if (this.done) return this.draw(); const s = this.s, w = LGIN.week[s.n % LGIN.week.length], k = this.key(); if (s.m !== k) { s.m = k; s.c = 0; } s.d = Clock.day(); s.n++; s.c++; const x = LGIN.month.find(q => q[0] === s.c); this.give(w); if (x) this.give(x[1]); Hunter.save(); this.got = { x }; Link.read(q => q.k === 'login');
    Sound.play('stamp', { vol: .9 }); Sound.play('coin', { vol: .6, delay: .28 }); if (x) Sound.play('coin', { vol: .6, rate: 1.3, delay: .5 }); Life.check(); if (Link.is(G.state)) { Home.purse(); Cal.lately(); } this.draw(); $('lgok').focus?.({ preventScroll: true });
  },

  // ---- 画面 ----
  show() { if (this.on) return; this.on = true; this.msg = ''; this.got = null; G.release(); this.e.hidden = false; this.draw(); Sound.play('swap', { vol: .3 }); if (!this.sure) Clock.sync().then(() => this.on && this.draw()); },
  close() { if (!this.on || this.busy) return; this.on = false; this.e.hidden = true; document.activeElement?.blur?.(); Sound.ui('uiBack'); G.lastT = 0; },
  pic(r) { return Object.keys(this.NAME).filter(k => r[k]).map(k => `<svg class="k${k}" viewBox="0 0 48 48" aria-hidden="true">${this.ICON[k]}</svg>`).join(''); },
  tell(r) { return Object.keys(this.NAME).filter(k => r[k]).map(k => k === 'g' ? `<b class="num">${r.g.toLocaleString()}<small>G</small></b>` : `<b class="num"><small>${this.NAME[k]}</small>${r[k]}<small>個</small></b>`).join(''); },
  draw() {
    const s = this.s, W = LGIN.week, N = W.length, done = this.done, at = done ? Math.max(0, s.n - 1) % N : s.n % N, c = this.days(), t = this.date(), M = LGIN.month, end = M[M.length - 1][0], nx = M.find(q => q[0] > c), hit = this.got?.x;
    const seal = (now) => `<span class="seal${now ? ' now' : ''}"><i>受領</i>${now ? `<b class="num">${t.m}.${t.d}</b>` : '<b>済</b>'}<i>黄昏市</i></span>`;
    const say = this.msg || (done ? this.got ? `${this.list(W[at]).join('と')} を受けとりました。${hit ? ` <b>今月${hit[0]}日目のおまけ、${this.list(hit[1]).join('と')}も受けとりました。</b>` : ''}` : '今日の分は受けとり済みです。' : '休んでも、続きの日から始まります。') + (done ? `次は0時（日本時間）から。${this.list(W[s.n % N]).join('と')} です。` : '');
    this.e.innerHTML = `<div class="lgc${this.got ? ' got' : ''}"><header><h2>ログインボーナス</h2><p>通算<b class="num">${s.n}</b>日</p></header>
      <ol>${W.map((r, i) => { const ok = i < at || (i === at && done); return `<li class="${ok ? 'ok' : ''}${i === at ? ' on' : ''}"${i === at ? ' aria-current="step"' : ''}><h3><span class="num">${i + 1}</span>日目</h3><div>${this.pic(r)}</div><p>${this.tell(r)}</p>${ok ? seal(i === at) : ''}</li>`; }).join('')}</ol>
      <section><h3>${t.m}月に来た日数<b class="num">${c}</b>日<small>${nx ? `あと${nx[0] - c}日で${this.list(nx[1]).join('と')}` : '今月のおまけは、すべて受けとりました'}</small></h3><div class="lgm"><u><i style="width:${Math.min(100, c / end * 100)}%"></i></u>${M.map(q => `<div class="${q[0] <= c ? 'ok' : ''}${hit === q ? ' new' : ''}" style="left:${q[0] / end * 100}%"><em class="num">${q[0]}</em><span>${this.tell(q[1])}</span></div>`).join('')}</div></section>
      <footer><p role="status">${say}</p>${done ? '' : '<button id="lgx">あとで</button>'}<button id="lgok" class="go" ${this.busy ? 'disabled' : ''}>${this.busy ? '確認しています' : done ? '閉じる' : '受けとる'}</button></footer></div>`;
  },

  // ---- いつ出すか。起動したときと戻ってきたとき、LINK≡ のホームでは自分から開く。街で遊んでいる途中に日が変わったら、知らせだけにする ----
  tick() {
    if (this.on || document.hidden || !Hunter.s?.how || this.done) return; const now = performance.now(); if (!this.sure) { if (now > this.tryT) { this.tryT = now + 8000; Clock.sync(); } return; }
    if (this.skip === Clock.day() || !$('opts').hidden || !$('muster').hidden || !Link.calm() || Link.cur) return; if (G.state === 'home' && !Link.view) return this.show();
    if (G.state !== 'play') return; if (now < this.from + 20000 && G.safe && !G.rider && !Race.on && !Coop.on && !document.pointerLockElement) return this.show();
    if (now > this.from + 20000 && this.noted !== Clock.day()) { this.noted = Clock.day(); Link.note('schedule', 'ログインボーナスが届いています', '今日の分を受けとれます', { k: 'login', one: 1, go: 'login' }); }
  },
  init() {
    this.e = Object.assign(document.createElement('div'), { id: 'lgin', className: 'panel', hidden: true }); this.e.setAttribute('role', 'dialog'); this.e.setAttribute('aria-label', 'ログインボーナス'); $('lkpop').before(this.e); this.from = performance.now();
    this.e.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'lgx') { this.skip = Clock.day(); return this.close(); } this.done ? this.close() : this.take(); };
    addEventListener('keydown', e => { if (!this.on) return; if (e.code !== 'Tab') e.stopImmediatePropagation(); if (e.repeat) return; if (e.code === 'Escape') { this.skip = Clock.day(); this.close(); } }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hid = performance.now(); else if (performance.now() - this.hid > 6e4) this.from = performance.now(); });
    $('slist').addEventListener('click', e => { if (e.target.closest('[data-lg]')) { Sound.ui('uiGo'); this.show(); } }); setInterval(() => { try { this.tick(); } catch (e) { console.warn(e); } }, 500);
  },
};
{ // 保存、画面を止める、予定のアプリの入口
  const f = Hunter.fresh, r = Hunter.read, h = G.held, k = Link.calm, i = Link.init, o = Cal.open, d = Cal.draw;
  Hunter.fresh = function () { return { ...f.call(this), login: Login.load() }; }; Hunter.read = function (q) { r.call(this, q); this.s.login = Login.load(q.login); };
  G.held = function () { return Login.on || h.call(this); }; Link.calm = function () { return !Login.on && k.call(this); }; Link.init = function () { i.call(this); Login.init(); };
  Cal.open = function (a) { o.call(this); if (a === 'login') Login.show(); }; Cal.draw = function () { d.call(this); if (!this.day) $('slist').insertAdjacentHTML('afterbegin', `<button data-lg class="ev${Login.done ? '' : ' now'}"><time>毎日0時から</time><b>ログインボーナス</b><small>${Login.done ? '今日の分は受けとり済み' : '今日の分を受けとれます'}　通算${Login.s.n}日</small></button>`); };
  Cal.lately = function () { if (G.state === 'schedule') this.draw(); };
}
