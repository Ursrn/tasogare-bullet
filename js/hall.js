// 集会所：仲間と集まって依頼を選び、全員の準備ができたら、現場の近くへ一緒に出発する部屋。1人や2人でも使える
// 射撃場と同じく、部屋は街の上空に置き、事務所の奥の扉から暗転で移る。選んだ依頼と準備の様子は、街を貸している人の端末が持つ
const HALLTAB = [['trio', '3人で'], ['pair', '2人から'], ['dire', '高難度'], ['book', '依頼帳'], ['any', 'だれとでも']];
const Hall = {
  on: false, X: 42, Y: 240, Z: -16.3, W: 15, D: 14, H: 4.6, light: 0xffd9a8, tab: null, pick: null, ready: new Set(), cd: 0, last: '',
  DOOR: { x: 44.6, z: -9.3 },
  get boss() { return !Duo.guest; }, get no() { return Math.max(0, Coop.no); },
  // この部屋にいる人。[番号, 名札]
  men() { return [[this.no, Card.mine()], ...Coop.here.map(m => [m.no, m.card])]; },

  // ---- 事務所の奥の扉。街と同時に作る ----
  door(W, x, z1) {
    const z = z1 - .42, B = (m, a, y, b, w, h, d, c) => W.b.add(m, Box(w, h, d), xf(x + a, y, z + b), c); this.DOOR = { x, z: z1 - 1.4 }; B('wood', 0, 1.15, 0, 1.9, 2.3, .08, 0x4a2a24); for (const s of [-1, 1]) { B('wood', s * .42, 1.08, -.05, .78, 2.02, .06, 0x8a4a34); B('metal', s * .1, 1.05, -.11, .05, .4, .06, 0xf0c060); B('lit', s * .98, 1.15, -.04, .04, 2.3, .06, 0xffb84a); } B('lit', 0, 2.34, -.04, 2, .05, .06, 0xffb84a); this.sg = { x, y: 2.72, z: z - .05 };
    City.spot('hall', x, z1 - 1.4, '集会所へ入る', 'hlin');
  },
  init() {
    const s = this.sg; if (s) Range.board(Range.text([['集会所', 58, 72], ['QUEST HALL', 112, 28]], 400, 140, '#3a1c10', '#ffe0a0'), 1.5, .52, s.x, s.y, s.z, Math.PI, G.scene, 1.3);
    $('hltabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { this.tab = b.dataset.t; Sound.ui('uiTab'); this.draw(); $('hllist').scrollTop = 0; } }; $('hlbox').onclick = e => this.click(e);
  },

  // ---- 部屋 ----
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), b = new Builder(), { X, Y, Z, W, D, H } = this, x0 = X - W / 2, x1 = X + W / 2, z0 = Z - D / 2, z1 = Z + D / 2, k = new THREE.Color(this.light).multiplyScalar(2), A = (m, x, y, z, w, h, d, c, ry = 0) => b.add(m, Box(w, h, d), xf(x, Y + y, z, 0, ry), m === 'lit' ? c : new THREE.Color(c).multiply(k)), sol = (a, y0, c, d, y1, e, s = 'wood') => World.solid(a, Y + y0, c, d, Y + y1, e, s), G3 = (m, geo, x, y, z, c) => b.add(m, geo, xf(x, Y + y, z), m === 'lit' ? c : new THREE.Color(c).multiply(k));
    sol(x0 - .4, -.4, z0 - .4, x1 + .4, 0, z1 + .4); sol(x0 - .4, H, z0 - .4, x1 + .4, H + .4, z1 + .4); sol(x0 - .4, 0, z0, x0, H, z1); sol(x1, 0, z0, x1 + .4, H, z1); sol(x0, 0, z0 - .4, x1, H, z0); sol(x0, 0, z1, x1, H, z1 + .4);
    // 床板、壁、腰板、梁
    for (let i = 0; i < 10; i++) A('wood', x0 + (i + .5) * W / 10, -.05, Z, W / 10 - .02, .1, D, i % 2 ? 0x8a5c40 : 0x7c5038); A('plaster', X, H + .1, Z, W, .2, D, 0x4a3430); for (const s of [-1, 1]) { A('plaster', X + s * (W / 2 + .1), H / 2, Z, .2, H, D, 0x9a6a50); A('wood', X + s * (W / 2 - .04), .6, Z, .08, 1.2, D, 0x4a2a20); } A('plaster', X, H / 2, z0 - .1, W, H, .2, 0x9a6a50); A('wood', X, .6, z0 + .04, W, 1.2, .08, 0x4a2a20); A('plaster', X, H / 2, z1 + .1, W, H, .2, 0x9a6a50); A('wood', X, .6, z1 - .04, W, 1.2, .08, 0x4a2a20);
    for (let i = 0; i < 4; i++) A('wood', X, H - .18, z0 + (i + .5) * D / 4, W, .3, .26, 0x3a2018); for (const s of [-1, 1]) for (const q of [-1, 1]) { A('wood', X + s * (W / 2 - .2), H / 2, Z + q * (D / 2 - .2), .4, H, .4, 0x3a2018); }
    // 奥の壁いっぱいの依頼の掲示板
    A('wood', X, 2.1, z0 + .12, 7.4, 2.7, .14, 0x5a3626); A('wood', X, 3.5, z0 + .16, 7.8, .16, .2, 0x3a2018); A('lit', X, 3.36, z0 + .24, 7.2, .04, .06, 0xffc870); for (let i = 0; i < 14; i++) { const a = X - 3.1 + (i % 7) * 1.03, y = 2.72 - (i / 7 | 0) * 1.14, c = [0xffb020, 0x35d0dc, 0xff6ab0, 0xd8304e, 0x6a4fae][i % 5], r = ((i * 37) % 9 - 4) * .012; b.add('cloth', Box(.76, .94, .02), xf(a, Y + y, z0 + .21, 0, 0, r), new THREE.Color(0xf3e6cf).multiply(k)); b.add('cloth', Box(.56, .4, .02), xf(a, Y + y + .14, z0 + .225, 0, 0, r), new THREE.Color(c).multiply(k)); for (const q of [-.2, -.3]) b.add('cloth', Box(.54, .04, .02), xf(a, Y + y + q, z0 + .225, 0, 0, r), new THREE.Color(0x6a4a3a).multiply(k)); G3('lit', new THREE.SphereGeometry(.03, 8, 6), a, y + .42, z0 + .25, 0xffe080); } sol(X - 3.8, 0, z0, X + 3.8, 3.6, z0 + .24);
    // 真ん中の丸い机。街の立体地図をのせる
    G3('wood', Cyl(1.7, 1.7, .12, 40), X, .84, Z, 0x6a3c28); G3('wood', Cyl(.34, .6, .8, 20), X, .4, Z, 0x3a2018); G3('metal', Cyl(1.72, 1.72, .05, 40), X, .87, Z, 0xc09040); G3('cloth', Cyl(1.45, 1.45, .03, 40), X, .915, Z, 0x2a2438); { const r = seeded(33); for (let i = 0; i < 46; i++) { const a = r() * 6.283, l = Math.sqrt(r()) * 1.3, h = .06 + r() * .26 * (1.5 - l * .7), w = .09 + r() * .09; A(i % 6 ? 'plaster' : 'lit', X + Math.cos(a) * l, .93 + h / 2, Z + Math.sin(a) * l, w, h, w, i % 6 ? [0x8a7aa0, 0xb08aa0, 0x6a6a90][i % 3] : 0xffb860); } } sol(X - 1.25, 0, Z - 1.25, X + 1.25, .92, Z + 1.25);
    // 左の長いすと低い机、右の受付の台、柱時計がわりの大きな星
    A('cloth', x0 + .75, .3, Z + .6, .95, .42, 3.6, 0x8a2c40); A('cloth', x0 + .34, .76, Z + .6, .26, .6, 3.6, 0x8a2c40); for (const q of [-1, 1]) A('cloth', x0 + .75, .5, Z + .6 + q * 1.78, .95, .5, .2, 0x7a2438); sol(x0, 0, Z - 1.3, x0 + 1.2, .5, Z + 2.5, 'cloth'); A('wood', x0 + 2.1, .4, Z + .6, .7, .06, 1.6, 0x5a3626); for (const q of [-1, 1]) A('wood', x0 + 2.1, .2, Z + .6 + q * .65, .5, .36, .08, 0x3a2018); sol(x0 + 1.75, 0, Z - .2, x0 + 2.45, .44, Z + 1.4);
    A('wood', x1 - 1.3, .55, Z + .4, .7, 1.1, 4.2, 0x5a3626); A('metal', x1 - 1.3, 1.13, Z + .4, .9, .06, 4.4, 0xc09040); sol(x1 - 1.75, 0, Z - 1.8, x1 - .85, 1.16, Z + 2.6); for (let i = 0; i < 3; i++) { A('wood', x1 - .2, 1.7 + i * .62, Z + .4, .3, .05, 4, 0x3a2018); for (let q = 0; q < 9; q++) G3('glass' in World.mats && q % 3 ? 'glass' : 'metal', Cyl(.06, .075, .3, 10), x1 - .2, 1.88 + i * .62, Z - 1.3 + q * .42, [0x6ad0a0, 0xd8804a, 0x6a9ae0][(q + i) % 3]); }
    for (const [x, z] of [[-2.9, -2.6], [2.9, -2.6], [-2.9, 2.9], [2.9, 2.9]]) { G3('metal', Cyl(.012, .012, 1, 5), X + x, H - .7, Z + z, 0x1a181f); G3('metal', new THREE.ConeGeometry(.34, .26, 18, 1, true), X + x, H - 1.2, Z + z, 0xc09040); G3('lit', new THREE.SphereGeometry(.12, 12, 8), X + x, H - 1.3, Z + z, 0xffd890); }
    // 出口
    A('wood', X, 1.15, z1 - .06, 2, 2.3, .1, 0x4a2a24); for (const s of [-1, 1]) A('wood', X + s * .46, 1.08, z1 - .12, .84, 2.04, .06, 0x8a4a34); A('lit', X, 2.36, z1 - .1, 2, .05, .08, 0x38ffd0); for (const s of [-1, 1]) { A('wood', X + s * 3.4, .44, z1 - .6, 2.2, .08, .5, 0x8a5c40); for (const q of [-.9, .9]) A('metal', X + s * 3.4 + q, .2, z1 - .6, .08, .4, .4, 0x2a2932); sol(X + s * 3.4 - 1.1, 0, z1 - .85, X + s * 3.4 + 1.1, .48, z1 - .35); }
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = q !== 'lit'; m.receiveShadow = true; g.add(m); }
    const T = (L, w, h, bg, fg) => Range.text(L, w, h, bg, fg), at = (t, w, h, x, y, z, ry, c) => { Range.board(t, w, h, x, Y + y, z, ry, g, c); }; at(T([['依 頼', 64, 92]], 420, 128, '#3a1c10', '#ffe0a0'), 1.9, .58, X, 3.86, z0 + .2, 0, 1.2); at(T([['街へ', 46, 56]], 200, 88, '#0f3a34', '#b8fff0'), .8, .35, X, 2.66, z1 - .1, Math.PI, 1.3); at(T([['集会所の心得', 46, 44, '#a03018'], ['一、来た人には、まず椅子を', 118, 30], ['一、依頼は、みんなで決める', 172, 30], ['一、待たせた人が、次に守る', 226, 30], ['一、行くときも帰るときも一緒', 280, 30]], 480, 330, '#f3e6cf', '#2a1a24'), 1.9, 1.3, X + 3.4, 2.4, z1 - .06, Math.PI, .95);
    // 窓の外の夕焼けの街。絵で見せる
    { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 512; c.height = 256; const s = q.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#5a3a86'); s.addColorStop(.55, '#ff7a5a'); s.addColorStop(1, '#ffd890'); q.fillStyle = s; q.fillRect(0, 0, 512, 256); q.fillStyle = '#fff0c0'; q.beginPath(); q.arc(360, 170, 34, 0, 7); q.fill(); const r = seeded(9); for (const [col, lo, hi] of [['#a04a72', 70, 60], ['#4a2454', 30, 90]]) for (let x = 0; x < 512;) { const w = 18 + r() * 40, h = lo + r() * hi; q.fillStyle = col; q.fillRect(x, 256 - h, w, h); if (col === '#4a2454') { q.fillStyle = '#ffd070'; for (let i = 0; i < 7; i++) if (r() < .6) q.fillRect(x + 4 + r() * (w - 10), 256 - r() * h, 4, 5); } x += w; } q.fillStyle = '#3a2018'; for (const x of [0, 168, 337, 504]) q.fillRect(x, 0, 9, 256); q.fillRect(0, 0, 512, 8); q.fillRect(0, 120, 512, 6); q.fillRect(0, 248, 512, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; at(t, 5, 2.4, x0 + .04, 2.5, Z + .6, Math.PI / 2, 1.25); }
    // 準備ができた人の印。机のまわりの3つの輪
    this.pads = VAULT.C.map((c, i) => { const a = Math.PI / 2 + i * 2.0944, m = new THREE.Mesh(new THREE.RingGeometry(.52, .64, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: .9, depthWrite: false })); m.position.set(X + Math.cos(a) * 2.7, Y + .03, Z + Math.sin(a) * 2.7); g.add(m); return m; }); G.scene.add(g);
  },

  // ---- 出入り ----
  enter() {
    if (this.on || !Roam.on || G.fading || Fz.ban()) return; if (Roam.locked() || Roam.job?.limit) { G.feed(Roam.job?.limit ? '急ぎの仕事を終えてから' : 'いまは戦いの最中だ'); return Sound.play('dry', { vol: .5 }); } Sound.play('creak', { vol: .5 });
    G.fade(() => {
      if (G.state !== 'play' || Roam.locked()) return; this.build(); Offer.hide(); Heat.reset(); Arena.clear(); Roam.fight = 0; for (const t of TURF) t.live = false; for (const e of G.enemies) { e.alive = false; e.root.visible = false; e.tip.visible = false; } const s = [0, -1, 1, 0][this.no] * 1.1; Range.out(); Roam.place({ x: this.X + s, y: this.Y, z: this.Z + this.D / 2 - 1.8, yaw: 0 }); G.player.v.set(0, 0, 0); Aim.t = null;
      this.on = true; this.g.visible = true; Range.veil(false); G.safe = true; G.input.fire = G.input.ads = false; document.body.classList.add('safe', 'halling'); const z = $('zone'); z.textContent = '集会所'; z.classList.remove('hot'); $('mark').hidden = true; if (this.boss) this.reset(); this.last = ''; Life.stat('hall'); if (!this.hi) { this.hi = 1; Radio.push('minato', Coop.on ? 'smile|みんな、おそろいですね。奥の掲示板から、依頼を選んでください。' : 'smile|集会所へようこそ。奥の掲示板で依頼を選んで、準備ができたら出発です。', 1); }
    });
  },
  leave() { if (!this.on || G.fading) return; Sound.play('creak', { vol: .5 }); G.fade(() => this.out()); },
  out() { if (!this.on) return; this.quit(); Roam.place({ x: this.DOOR.x, z: this.DOOR.z, yaw: 0 }); Roam.zone(0); },
  quit() { if (!this.on) return; this.on = false; if (this.boss) this.reset(); else { this.ready.delete(this.no); Duo.send('ak', ['hall', 'ready', 0]); } this.g.visible = false; Range.veil(true); document.body.classList.remove('halling'); $('hlh').hidden = true; Roam.armed = null; Roam.show(null); },
  reset() { this.pick = null; this.ready.clear(); this.cd = 0; },
  here() { return this.on ? this.room ||= { id: 'hall', name: '集会所', x: this.X, z: this.Z, y0: this.Y, light: this.light } : null; },

  // ---- 進行 ----
  spots() { const P = G.player.p, n = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r, { X, Z, D } = this; if (Math.abs(P.x - X) < 4 && P.z < Z - D / 2 + 2.3) return { id: 'hlmenu', act: 'hlmenu', label: '依頼を選ぶ' }; if (n(X, Z + D / 2 - .6, 1.5)) return { id: 'hlout', act: 'hlout', label: '街へ戻る' }; if (this.pick && n(X, Z, 3.6)) return this.ready.has(this.no) ? { id: 'hlno', act: 'hlready', label: '準備を取り消す' } : { id: 'hlok', act: 'hlready', label: '準備完了にする' }; return null; },
  tick(dt) {
    Enter.tick(dt); Radio.tick(dt); Link.tick(dt); Roam.show(this.spots()); Music.play('home'); G.wave = 0; const M = this.men();
    if (this.boss) { const ok = new Set(M.map(m => m[0])); for (const n of this.ready) if (!ok.has(n)) this.ready.delete(n); if (this.pick && this.go()) { const c = Math.ceil(this.cd ||= 3.4); this.cd -= dt; if (Math.ceil(this.cd) !== c || this.cd > 3.3) Duo.tSt = 0; if (this.cd <= 0) { this.cd = 0; this.depart(); } } else if (this.cd) { this.cd = 0; Duo.tSt = 0; } } else if (this.cd > 0) this.cd = Math.max(.01, this.cd - dt);
    const c = this.cd > 0 ? Math.min(3, Math.ceil(this.cd)) : 0; if (c !== this.c0) { this.c0 = c; if (c) { G.banner(String(c), '出発'); Sound.play('blip', { vol: .6 }); } } const R = M.map(m => m[0]).sort(); this.pads.forEach((p, i) => { p.visible = i < R.length; const on = this.ready.has(R[i]); p.material.color.set(on ? 0x4af0a0 : VAULT.C[i]).multiplyScalar(on ? 1.8 : 1); p.scale.setScalar(on ? 1 : 1 + Math.sin(G.time * 3 + i) * .05); });
    const h = this.pick ? `<b>${this.pick.title}</b><span>${this.pick.J.goal}</span><span>準備 <i class="num">${M.filter(m => this.ready.has(m[0])).length}/${M.length}</i></span>` : `<b>集会所</b><span>${M.length > 1 ? `${M.length}人が集まっている` : '奥の掲示板で依頼を選ぶ'}</span>`; if (h !== this.last) { this.last = h; $('hlh').innerHTML = h; if (G.state === 'hall') this.draw(); } $('hlh').hidden = false;
  },
  // 出発できるか。ここにいる全員の準備ができていて、人数も足りている
  go() { const M = this.men(); return M.length >= this.need(this.pick) && M.every(m => this.ready.has(m[0])); }, need(j) { return Pair.is(j) ? Pair.need(j) : 1; },
  goal() { return this.pick ? this.ready.has(this.no) ? 'ほかの人の準備を待つ' : '真ん中の机で準備完了にする' : Duo.guest || Coop.size > 1 ? 'みんなで依頼を選ぶ' : '依頼を選ぶ'; },
  // 依頼を選ぶ。子が選んだときは、街を貸している人に伝える
  choose(j) {
    const no = t => { this.note = t; Sound.play('dry', { vol: .5 }); this.draw(); }; if (!j) return; if (Roam.job) return no('いま受けている依頼があります。先にやめるか、終えてください。'); if (!Quest.open2(j)) return no(`評判 Lv.${j.req} になると受けられます。`); if (Hunter.packed()) return no('報告していない仕事が3件あります。先に事務所の受付へ。'); if (Coop.size < this.need(j)) return no(`この依頼は${this.need(j)}人${this.need(j) > 2 ? 'そろって' : 'から'}です。仲間を呼んでください。`);
    this.note = ''; if (!this.boss) { const o = Roam.note(j); if (o) { this.mine = j; Duo.send('ak', ['hall', 'pick', Duo.slip(o)]); this.note = '仲間に伝えました。'; this.draw(); } return; } this.set(j, Card.mine().n);
  },
  set(j, who) { this.pick = j; this.ready.clear(); this.cd = 0; Duo.tSt = 0; G.feed(`${who}が「${j.title}」を選んだ`); Sound.play('swap', { vol: .6 }); this.note = ''; this.draw(); },
  toggle(v = !this.ready.has(this.no)) { if (!this.pick) return; v ? this.ready.add(this.no) : this.ready.delete(this.no); Sound.play(v ? 'chime' : 'swap', { vol: .4 }); if (this.boss) Duo.tSt = 0; else { this.rT = performance.now(); Duo.send('ak', ['hall', 'ready', v ? 1 : 0]); } this.draw(); },
  // 全員で現場の手前へ。戦いが始まらない距離に、並んで着く
  depart() {
    const j = this.pick, T = [82, 104, 76, 130], q = Roam.spot(j.x, j.z, T[0], T[1]) || Roam.spot(j.x, j.z, T[2], T[3]); if (!q || G.fading) { this.reset(); return G.feed('道が見つからなかった。もう一度選ぼう'); } const M = Coop.here, n = this.need(j); this.ready.clear(); this.cd = 0; const at = i => { const a = World.pos(World.near(World.cell(q.x + [0, 1.5, -1.5, 0][i], q.z + [0, 1, 1, 2][i]))); return { x: a.x, z: a.z, yaw: Math.atan2(a.x - j.x, a.z - j.z) }; };
    for (const m of M) { const a = at(m.no); Duo.send('ak', ['hall', 'go', coRnd(a.x), coRnd(a.z), coRnd(a.yaw, 1000)], m); } this.ride(at(0), () => { if (Coop.size < n || Roam.job) return; j.pal = 1; Roam.list = Roam.list.filter(p => p !== this.mine); Roam.take(j); });
  },
  ride(a, f) { if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } Sound.play('train', { vol: .5 }); G.fade(() => { this.quit(); Roam.arrive(a); f?.(); }); },

  // ---- やりとり ----
  // 街を貸している人から配る
  pack() { const j = this.on && this.pick; if (!this.on) return 0; return [j ? [j.kind, j.title, j.d.id, j.reward, j.hard, coRnd(j.x), coRnd(j.z), j.nm || 0] : 0, [...this.ready], coRnd(this.cd)]; },
  read(d) {
    if (!this.on) return; if (!Array.isArray(d)) { this.reset(); if (G.state === 'hall') this.draw(); return; } const p = d[0], J = Array.isArray(p) && own(JOBS, p[0]) && JOBS[p[0]], dd = J && [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(q => q.id === p[2]); this.pick = dd ? { kind: p[0], J, d: dd, title: Card.text(p[1], 24) || J.name, nm: NM.bits(p[7]), reward: coNum(p[3], 0, 999999), hard: coNum(p[4], 1, 10), x: coNum(p[5], CITY.x0, CITY.x1), z: coNum(p[6], CITY.z0, CITY.z1) } : null;
    const me = this.ready.has(this.no), R = new Set((Array.isArray(d[1]) ? d[1] : []).filter(n => Number.isInteger(n)).slice(0, Coop.MAX)); if (performance.now() - (this.rT || 0) < 700) me ? R.add(this.no) : R.delete(this.no); this.ready = R; this.cd = coNum(d[2], 0, 4); if (this.pick && this.note?.startsWith('仲間に')) this.note = ''; if (G.state === 'hall') this.draw();
  },
  asked(d, m) {
    if (Duo.guest) { if (m !== Coop.hm) return; if (d[1] === 'go' && this.on && !G.fading) this.ride({ x: coNum(d[2], CITY.x0, CITY.x1), z: coNum(d[3], CITY.z0, CITY.z1), yaw: coNum(d[4], -7, 7) }); if (d[1] === 'no') { this.note = ['街の持ち主が集会所に来ると、選べます。', 'いまは別の依頼を受けています。', 'この依頼は選べませんでした。', '人数が足りません。'][d[2]] || ''; Sound.play('dry', { vol: .5 }); this.draw(); } return; }
    const no = k => Duo.send('ak', ['hall', 'no', k], m); if (d[1] === 'pick') { if (!this.on) return no(0); if (Roam.job) return no(1); const j = d[2] && typeof d[2] === 'object' ? Duo.job(d[2]) : 2; if (!j.kind) return no(j === 4 ? 3 : 2); j.J && this.set(j, m.card.n); } if (d[1] === 'ready' && this.on) { d[2] && this.pick ? this.ready.add(m.no) : this.ready.delete(m.no); Duo.tSt = 0; if (G.state === 'hall') this.draw(); }
  },

  // ---- 掲示板の画面 ----
  open() { this.note = ''; this.tab ||= Coop.size > 2 ? 'trio' : Coop.size > 1 ? 'pair' : 'any'; Roam.board(); Home.street = true; this.draw(); G.go('hall'); Sound.ui('uiGo'); },
  // 高難度には、街の高難度と、依頼帳の上級から極級（Lv.12〜30）を、段階に分けて並べる。まだ受けられない依頼も、必要なレベルをつけて見せる
  list() { const t = this.tab; if (t === 'book') return Book.fill(); if (t === 'dire') return Book.high(); return Roam.list.filter(j => t === 'any' ? !Pair.is(j) && j.J.tab !== 'dire' && j.kind !== 'riot' && !j.story && !j.ev : j.J.tab === t); },
  draw() {
    if (!$('hltabs') || !this.tab) return; const T = this.tab, p = this.pick, M = this.men(), all = [[this.no, Card.mine(), 1], ...Coop.L.map(m => [m.no, m.card, m.near])].sort((a, b) => a[0] - b[0]), L = this.list(), ok = this.ready.has(this.no), dots = dangerDots, wait = p && M.length < this.need(p); $('hltabs').innerHTML = HALLTAB.map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === T}">${n}</button>`).join('');
    const put = (e, h) => { if (e._h !== h) { const y = e.scrollTop; e._h = h; e.innerHTML = h; e.scrollTop = y; } }; put($('hllist'), T === 'tower' ? Tower.page() : T === 'raid' ? Raid.page() : (T === 'book' ? Book.bands() : T === 'dire' ? Book.bands(1) : '') + L.map(j => { const on = p && p.kind === j.kind && Math.hypot(p.x - j.x, p.z - j.z) < 2, few = Coop.size < this.need(j), lk = !Quest.open2(j); return `<article class="${j.J.cls} ${on ? 'on' : ''} ${lk ? 'lk' : ''}"><img src="${j.who ? Folk.portrait(j.who) : Thumb.face(j.face)}" alt=""><div><h3>${j.title}<small>${j.d.name}</small></h3><p>${j.text || j.J.text(j.d.name)}</p><footer><b class="num">${yen(j.reward * (Book.first(j) ? 1.5 : 1))}</b>${dots(j.hard)}${NM.btn(j)}<button data-h="pick" data-i="${j.bk ? j.id : Roam.list.indexOf(j)}" class="${few || lk ? '' : 'go'}" ${on ? 'disabled' : ''}>${on ? '選択中' : lk ? `Lv.${j.req} から` : few ? `${this.need(j)}人${this.need(j) > 2 ? 'で' : 'から'}` : 'これにする'}</button></footer></div></article>`; }).join('') || '<p class="none0">いまは出ていません。時間がたつと新しい依頼が届きます。</p>');
    const seat = (n, c, near) => `<li class="${this.ready.has(n) && near ? 'ok' : ''}">${Card.icon(c)}<span class="cnm"><b>${c.n}</b><small>${!near ? '集会所の外にいます' : this.ready.has(n) ? '準備完了' : p ? '準備中' : '依頼を選んでいます'}</small></span></li>`, free = Coop.MAX - all.length, off = Coop.st === 'off';
    put($('hlside'), `<ul>${all.map(q => seat(...q)).join('')}${free > 0 ? `<li class="free"><span class="cnm"><b>あと${free}人呼べます</b><small>${off ? '部屋を作ると番号が出ます' : `番号 <i class="num">${Coop.num()}</i>`}</small></span>${off ? '<button data-co="make">部屋を作る</button>' : ''}</li>` : ''}</ul>${this.note || Coop.msg ? `<p class="hln" role="status">${this.note || Coop.msg}</p>` : ''}${Roam.job ? `<div class="hlp"><small>受けている依頼</small><b>${Roam.job.title}</b><button data-h="drop">やめる</button></div>` : p ? `<div class="hlp"><small>選んだ依頼</small><b>${p.title}</b><p>${p.J.goal}　${p.kind === 'tower' ? `${p.f0}階から　階ごとに賞金` : yen(p.reward * (Book.first(BOOK.filter(t => t.title === p.title).map(t => ({ id: t.id, bk: t }))[0] || p) ? 1.5 : 1))}</p></div>${NM.side(p)}<button data-h="ready" class="${ok ? '' : 'go'}" ${wait ? 'disabled' : ''}>${wait ? `${this.need(p)}人そろうと出発できます` : ok ? '準備を取り消す' : '準備完了'}</button>` : '<div class="hlp"><p>左から依頼を1つ選びます。ここにいる全員が準備完了にすると、現場の近くへ一緒に出発します。</p></div>'}`);
  },
  click(e) { const b = e.target.closest('button'), d = b?.dataset; if (!b) return; if (Coop.click(d)) return this.draw(); if (Book.turn(d)) { $('hllist').scrollTop = 0; return this.draw(); } if (d.h === 'pick') this.choose(Book.get(d.i) || Roam.list[d.i]); if (d.h === 'drop') { Roam.quit(); this.draw(); } if (d.h === 'ready') { this.toggle(); if (this.ready.has(this.no)) Home.back(); } },
};
Object.assign(Roam.DO, { hlin: () => Hall.enter(), hlout: () => Hall.leave(), hlmenu: () => Hall.open(), hlready: () => Hall.toggle() });
Object.assign(Roam.ACT, { hlin: 'M4 20V9l8-5 8 5v11M9 20v-6h6v6', hlmenu: 'M7 4h10v16H7zM9 4V3h6v1M10 9h4M10 13h4', hlout: Roam.ACT.quit, hlready: 'M4 12l5 5L20 6' });
Enter.BELL.hall = 'bell'; Enter.HI.hall = ['奥の掲示板で依頼を選び、みんなで出発できる。'];
MSGS.push({ id: 'a24', from: 'minato', t: ['事務所の奥を片づけて、集会所にしました。', 'smile|椅子は三人ぶんあります。仲間と依頼を選んで、そのまま一緒に出発できますよ。'], g: ['map', 'central', '中央繁華街を見る'] });
