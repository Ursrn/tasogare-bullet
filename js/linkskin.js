// LINK≡ の見た目：アイコンの絵、ホームに立つ主人公、時計の下の目盛り、アプリごとの色。開閉や中身は link.js、形は css/linkskin.css
// 絵のクラス。f: 白い面、h: うすい面、d: 地の暗い色の面、l: 暗い線、w: 白い線
Object.assign(LICO, {
  profile: '<path d="M19 3h10v8H19z" class="h"/><rect x="4" y="9" width="40" height="31" rx="5" class="f"/><circle cx="16" cy="21" r="5" class="d"/><path d="M7.500 35q1-8 8.500-8t8.500 8z" class="d"/><path d="M29 19h10M29 26h10M29 33h6" class="l"/>',
  personnel: '<path d="M24 3C12 3 8 12 8 22c0 7-3 12-5 15l11 3 10 6 10-6 11-3c-2-3-5-8-5-15C40 12 36 3 24 3z" class="f"/><path d="M24 11c-7 0-10 6-10 13 0 7 6 12 10 15 4-3 10-8 10-15 0-7-3-13-10-13z" class="d"/><path d="M16.500 22l6 3.500v3l-6-2.500zM31.500 22l-6 3.500v3l6-2.500z" class="f"/>',
  recruit: '<path d="M24 2l6.500 14 15.300 1.800-11.300 10.400 3 15.200L24 35.800l-13.500 7.600 3-15.200L2.200 17.800 17.500 16z" class="f"/><path d="M24 14l3.200 6.600 7.300.9-5.300 5 1.300 7.300L24 30.200l-6.500 3.600 1.300-7.300-5.300-5 7.300-.9z" class="d"/>',
  market: '<path d="M16 18v-5a8 8 0 0 1 16 0v5" class="w"/><path d="M7 15h34l-3 29H10z" class="f"/><path d="M7 15h34l-.7 7H7.700z" class="h"/><path d="M16.500 27q7.500 9 15 0" class="l"/>',
  news: '<path d="M33 16h11v19a5 5 0 0 1-10 0z" class="h"/><path d="M4 7h31v29q0 5 4 5H9q-5 0-5-5z" class="f"/><path d="M9 12h21v10H9z" class="d"/><path d="M10 28h19M10 34h12" class="l"/>',
  atm: '<path d="M10 7l31-3 3 24-4 1z" class="h"/><rect x="3" y="13" width="39" height="28" rx="5" class="f"/><path d="M3 19h39v7H3z" class="d"/><path d="M9 34h10" class="l"/><circle cx="33.500" cy="33.500" r="3.500" class="d"/>',
  taso: '<rect x="11" y="2" width="26" height="44" rx="6" class="f"/><path d="M16 17h16l-5-5M32 29H16l5 5" class="l"/>',
  contacts: '<path d="M4 9h9v6H4zM4 21h9v6H4zM4 33h9v6H4z" class="h"/><rect x="9" y="3" width="33" height="42" rx="5" class="f"/><circle cx="25.500" cy="18" r="6" class="d"/><path d="M14.500 36q1-10 11-10t11 10z" class="d"/>',
  database: '<path d="M7 11c0-5 8-8 17-8s17 3 17 8-8 8-17 8S7 16 7 11z" class="f"/><path d="M7 17c3 4 9 6 17 6s14-2 17-6v8c0 5-8 8-17 8S7 30 7 25z" class="h"/><path d="M7 31c3 4 9 6 17 6s14-2 17-6v6c0 5-8 8-17 8S7 42 7 37z" class="f"/><circle cx="14" cy="39" r="1.800" class="d"/>',
  settings: '<circle cx="24" cy="24" r="18" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="7.500 6.637" stroke-dashoffset="3.750" stroke-linecap="butt"/><circle cx="24" cy="24" r="16" class="f"/><circle cx="24" cy="24" r="7" class="d"/>',
  messages: '<path d="M17 4h24q5 0 5 5v16q0 5-5 5h-1V17q0-6-6-6H12V9q0-5 5-5z" class="h"/><path d="M7 14h25q5 0 5 5v14q0 5-5 5H20L10 46v-8H7q-5 0-5-5V19q0-5 5-5z" class="f"/><circle cx="11.500" cy="26" r="2.700" class="d"/><circle cx="19.500" cy="26" r="2.700" class="d"/><circle cx="27.500" cy="26" r="2.700" class="d"/>',
  guide: '<path d="M24 3a20 20 0 0 1 0 40q-3 0-6-1l-10 4 2-9A20 20 0 0 1 24 3z" class="f"/><path d="M18 19q0-6 6-6t6 5.500q0 4-6 6V27" class="l"/><circle cx="24" cy="33.500" r="2.500" class="d"/>',
  request: '<rect x="7" y="7" width="34" height="38" rx="4" class="f"/><path d="M16 3h16v8H16z" class="d"/><circle cx="24" cy="24" r="7.500" class="l"/><path d="M24 13.500v6M24 28.500v6M13.500 24h6M28.500 24h6M14 39.500h20" class="l"/>',
  map: '<path d="M3 12l13-6v31L3 43z" class="f"/><path d="M17 6l14 6v31l-14-6z" class="h"/><path d="M32 12l13-6v31l-13 6z" class="f"/><path d="M24 9a9 9 0 0 1 9 9c0 7-9 16-9 16s-9-9-9-16a9 9 0 0 1 9-9z" class="d"/><circle cx="24" cy="18" r="3.800" class="f"/>',
  equipment: '<path d="M2 13h33l1.500-3H41v3h5v10h-5l-2 4H28l-1 5h-8l-3 12H4l5-17-7-3z" class="f"/><path d="M8 17.500h20" class="l"/><path d="M21.500 27H25" class="l"/>',
});
// 予定のアイコンには、いまの日付が入る
Object.defineProperty(LICO, 'schedule', { enumerable: true, get() { const d = Life.s.day; return `<rect x="4" y="7" width="40" height="37" rx="6" class="f"/><path d="M4 17V13q0-6 6-6h28q6 0 6 6v4z" class="d"/><path d="M14 3v8M34 3v8" class="w"/><text x="24" y="39" text-anchor="middle" class="t" font-size="${d > 999 ? 18 : 24}">${d}</text>`; } });

const LinkSkin = {
  // ---- ホーム ----
  init() {
    const h = $('home'), v = document.createElement('div'); v.id = 'lkveil'; h.insertBefore(v, $('lkbar')); const e = this.hero = document.createElement('div'); e.id = 'lkhero'; e.setAttribute('aria-hidden', 'true'); $('lkside').prepend(e);
    $('lkui').insertAdjacentHTML('afterbegin', '<div id="lkedge" aria-hidden="true"></div>');
  },
  // 主人公の立ち姿。着ているスキンの絵を使う。描くのは開く動きが終わってから一度だけ（絵は Thumb が持つ）。超軽量では出さない
  stand() {
    const k = Skin.now, e = this.hero, id = k.id + '|' + (k.col || ''); if (Gfx.lite) { e.innerHTML = ''; this.who = ''; return; } if (this.who === id) return; clearTimeout(this.t);
    this.t = setTimeout(() => { if (G.state !== 'home') return; if (Link.busy || Today.D) return this.stand(); /* 開く途中や、指でめくっている間は待つ */ this.who = id; try { e.innerHTML = `<img src="${this.shot(k)}" alt="">`; } catch (x) { console.warn('立ち姿', x); } }, 420);
  },
  // 胸から上を、大きめに描く。Skin.img と同じ手順で、寄りと向きだけが違う
  shot(k) {
    const was = Skin.now, S = Thumb.stage(); if (Mdl.of(k)) { const m = Mdl.stand({}, k); m.root.rotation.y = -.42; S.add(m.root); m.update(1); return this.snap(S, m.root); } const h = Object.create(Hero); try { Skin.now = k; h.build(); } finally { Skin.now = was; } h.root.rotation.y = -.42; h.root.position.set(0, 0, 0); S.add(h.root); h.update(1); return this.snap(S, h.root);
  },
  snap(S, r) {
    try { return Thumb.shoot(560, 600, a => { const c = new THREE.PerspectiveCamera(20, a, .05, 600); c.position.set(0, 1.5, 3.9); c.lookAt(0, 1.53, 0); Post.render(G.R, S, c); }); } finally { Skin.free(r); }
  },
  home() {
    document.body.classList.toggle('lkfx', !!G.opt.fxs && !Gfx.lite); if (G.state !== 'home') return; this.stand();
    // 一日の進みと、評判の進み
    const L = Life.s, m = L.min / 14.4, l = Life.level(), a = Life.need(l), b = Life.need(l + 1), c = $('lkclock'), x = clamp((L.xp - a) / (b - a) * 100, 0, 100);
    c.insertAdjacentHTML('beforeend', `<i class="dayl" aria-hidden="true"><u style="left:${m.toFixed(1)}%"></u></i><i class="xpl" role="img" aria-label="次のレベルまで ${Math.round(x)}%"><u style="transform:scaleX(${(x / 100).toFixed(3)})"></u></i>`);
  },
  // ---- アプリの画面。開いたアプリの色と、うすい絵を後ろに敷く ----
  app(s) { const k = LAPP[s], a = APPS[k]; if (!a) return; const R = document.body.style; R.setProperty('--ap', a.c[0]); R.setProperty('--aq', a.c[1]); const id = s === 'settings' ? 'opts' : s, h = $(id)?.querySelector(':scope>header>h2'); if (h && !h.querySelector('.ic')) h.insertAdjacentHTML('afterbegin', lkIcon(k)); },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Link, 'init', g => { LinkSkin.init(); g(); }); wrap(Link, 'draw', g => { g(); LinkSkin.home(); }); wrap(Link, 'went', (g, was, s) => { LinkSkin.app(s); g(was, s); });
}
