// ログインボーナス：1日1回、日本時間の0時に切り替わる。来た日だけ数えるので、休んでも続きから
// チケットを TIX（tix.js）の並び順に1枚ずつ渡す。最後まで行くと最初に戻る
FEATS.push(
  { id: 'lg7', g: 'town', r: 1, name: '顔なじみ', text: 'ログインボーナスを通算7日受けとる', f: () => Login.s.n, n: 7 }, { id: 'lg30', g: 'town', r: 2, name: '黄昏通い', text: 'ログインボーナスを通算30日受けとる', f: () => Login.s.n, n: 30 },
  { id: 'lg100', g: 'town', r: 3, name: '百日の足跡', text: 'ログインボーナスを通算100日受けとる', f: () => Login.s.n, n: 100 }, { id: 'lg365', g: 'town', r: 4, name: '一年分の夕焼け', text: 'ログインボーナスを通算365日受けとる', f: () => Login.s.n, n: 365 },
);
PLATE.push({ id: 'shuin', name: '朱印', f: 'lg30' });
const Login = {
  on: false, busy: false, msg: '', got: null, noted: 0, tryT: 0, from: 0, // from: この時刻から20秒のあいだは、街でも自分から開く
  // ---- 記録。d: 最後に受けとった日、n: 通算の日数 ----
  load(o) { const s = { d: 0, n: 0 }; if (o && typeof o === 'object') for (const k in s) if (Number.isInteger(o[k]) && o[k] > 0) s[k] = Math.min(o[k], 999999); return s; },
  get s() { return Hunter.s.login ||= this.load(); },
  date(d = Clock.day()) { const t = new Date(d * DAY); return { m: t.getUTCMonth() + 1, d: t.getUTCDate() }; },
  // 端末の時計を進めて何度も受けとれないように、公開元の時刻が取れるまで渡さない。時刻を取れない所（claude.ai のページ）だけは、端末の時計を使う
  strict: /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname),
  get sure() { return !this.strict || Clock.at >= 0; },
  get done() { const s = this.s, d = Clock.day(); if (this.strict && this.sure && s.d > d) s.d = d; return s.d >= d; }, // 先の日付が残っていても、正しい時刻がわかれば今日に直す
  // 受けとる直前に、時刻を取り直す
  async fix() { if (!this.strict) return true; for (let i = 0; Clock.busy && i < 80; i++) await new Promise(r => setTimeout(r, 100)); if (Clock.busy) return false; Clock.at = -1e9; await Clock.sync(); return this.sure; },
  async take() {
    if (this.busy || this.done) return; this.busy = true; this.msg = ''; this.draw(); const ok = await this.fix(); this.busy = false; if (!ok) { this.msg = '時刻を確認できませんでした。通信できる所で、もう一度押してください。'; Sound.play('dry', { vol: .5 }); return this.draw(); }
    if (this.done) return this.draw(); const s = this.s, w = TIX[s.n % TIX.length]; s.d = Clock.day(); s.n++; Tix.add(w.id); Hunter.save(); this.got = w; Link.read(q => q.k === 'login');
    Sound.play('stamp', { vol: .9 }); Sound.play('coin', { vol: .6, delay: .28 }); Life.check(); if (Link.is(G.state)) { if (G.state === 'gacha') Market.draw(); Cal.lately(); } this.draw(); $('lgok').focus?.({ preventScroll: true });
  },

  // ---- 画面 ----
  show() { if (this.on) return; this.on = true; this.msg = ''; this.got = null; G.release(); this.e.hidden = false; this.draw(); Sound.play('swap', { vol: .3 }); if (!this.sure) Clock.sync().then(() => this.on && this.draw()); },
  close() { if (!this.on || this.busy) return; this.on = false; this.e.hidden = true; document.activeElement?.blur?.(); Sound.ui('uiBack'); G.lastT = 0; },
  draw() {
    const s = this.s, N = TIX.length, done = this.done, at = done ? Math.max(0, s.n - 1) % N : s.n % N, t = this.date(), nx = TIX[s.n % N];
    const seal = now => `<span class="seal${now ? ' now' : ''}"><i>受領</i>${now ? `<b class="num">${t.m}.${t.d}</b>` : '<b>済</b>'}<i>黄昏市</i></span>`, w = this.got;
    const say = this.msg || (done ? `${w ? `<b>${w.name}を1枚受けとりました。</b>` : '今日の分は受けとり済みです。'}次は0時（日本時間）から、${nx.name}です。` : '1枚で、そのガチャを1回引けます。休んでも、続きの日から始まります。');
    this.e.innerHTML = `<div class="lgc${w ? ' got' : ''}"><header><h2>ログインボーナス</h2><p>通算<b class="num">${s.n}</b>日</p></header>
      <ol>${TIX.map((q, i) => { const ok = i < at || (i === at && done); return `<li class="${ok ? 'ok' : ''}${i === at ? ' on' : ''}"${i === at ? ' aria-current="step"' : ''}><h3><span class="num">${i + 1}</span>日目</h3><div>${Tix.art(q)}</div><p>${q.name.replace('チケット', '<br>チケット')}</p>${ok ? seal(i === at) : ''}</li>`; }).join('')}</ol>
      <footer><p role="status">${say}</p>${done ? w && !Link.mid && !(Roam.on && Roam.locked()) ? '<button id="lgu">このガチャへ</button>' : '' : '<button id="lgx">あとで</button>'}<button id="lgok" class="go" ${this.busy ? 'disabled' : ''}>${this.busy ? '確認しています' : done ? '閉じる' : '受けとる'}</button></footer></div>`;
  },
  // もらったチケットのガチャを開く
  use() { const T = this.got.tabs[0]; this.close(); if (Link.locked('recruit')) return; if (G.state === 'gacha') { Market.tab = T; return Market.draw(); } if (Link.is(G.state)) return Link.launch('recruit', T); Home.street = false; APPS.recruit.open(T); },

  // ---- いつ出すか。起動したときと戻ってきたとき、LINK≡ のホームでは自分から開く。街で遊んでいる途中に日が変わったら、知らせだけにする ----
  tick() {
    if (this.on || document.hidden || !Hunter.s?.how || this.done) return; const now = performance.now(); if (!this.sure) { if (now > this.tryT) { this.tryT = now + 8000; Clock.sync(); } return; }
    if (this.skip === Clock.day() || !$('opts').hidden || !$('muster').hidden || !Link.calm() || Link.cur) return; if (G.state === 'home' && !Link.view) return this.show();
    if (G.state !== 'play') return; if (now < this.from + 20000 && G.safe && !G.rider && !Race.on && !Coop.on && !document.pointerLockElement) return this.show();
    if (now > this.from + 20000 && this.noted !== Clock.day()) { this.noted = Clock.day(); Link.note('schedule', 'ログインボーナスが届いています', '今日のガチャチケットを受けとれます', { k: 'login', one: 1, go: 'login' }); }
  },
  init() {
    this.e = Object.assign(document.createElement('div'), { id: 'lgin', className: 'panel', hidden: true }); this.e.setAttribute('role', 'dialog'); this.e.setAttribute('aria-label', 'ログインボーナス'); $('lkpop').before(this.e); this.from = performance.now();
    this.e.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'lgx') { this.skip = Clock.day(); return this.close(); } if (b.id === 'lgu') return this.use(); this.done ? this.close() : this.take(); };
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
