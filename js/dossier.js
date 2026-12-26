// BLACK DOSSIER：シリーズ専用の画面（一覧、試着、着替え）と、専用ガチャの演出
// 確率と持ち物は、仕立屋の夜（Skin.pull、SKINPULL）とは別に持つ。結果は DOS.draw1 が先に決めて保存し、演出は見せるだけなので、飛ばしても閉じても中身は変わらない
// 絵はゲームの描画器ひとつで描き、2Dの画面へ写す（VA と同じ）。衣装は、いま見せている1着だけを作る
const DOSPULL = { cost: 5000, rate: { 4: .8, 5: .19, 6: .01 }, frag: SKINPULL.frag };
const DOS = {
  on: false, mode: '', id: null, busy: false, T: { 0: [.34, .37, .44], 4: [.2, .23, .3], 5: [.42, .05, .06], bd_god: [.23, .008, .034], bd_gik: [.42, .05, .012], off: [.01, .01, .012] },
  $(q) { return this.el.querySelector(q); },
  // ---- 品ぞろえと抽選 ----
  left() { return DOSSIER.filter(k => !Skin.has(k.id)); },
  odds() { return [6, 5, 4].map(n => ({ n, p: DOSPULL.rate[n], L: DOSSIER.filter(k => k.star === n) })); },
  draw1(rnd = Math.random) {
    const s = Hunter.s; if (s.money < DOSPULL.cost) return null; s.money -= DOSPULL.cost; let q = rnd(); const o = this.odds(), { L } = o.find(g => (q -= g.p) < 0) || o[2], it = L[Math.min(L.length - 1, rnd() * L.length | 0)], had = Skin.has(it.id), frag = had ? DOSPULL.frag[it.star] : 0;
    s.frag = Math.min(FRAG.max, s.frag + frag); s.skins[it.id] = 1; Hunter.save(); return { it, isNew: !had, frag };
  },
  // ---- 開く、閉じる ----
  open(back) {
    if (this.on) return; this.on = true; this.back = back; this.last = 0; Spin.stop(); Fitting.stop(); this.panel(''); this.el.hidden = false; Object.assign(this, { dim: 1, want: 1, sh: 0, seq: null, yaw: .3, vy: 0, aim: undefined, zoom: 1, tilt: 0, hold: false, tone: [0, 0, 0], wt: this.T[0], key: 1, wk: 1, pw: .9, wp: .9, blind: 0, wbl: 0, wy: 0, res: null, sure: false }); this.k = { a: 0, h: 1.25, d: 6, y: 1.06, f: 28, x: 0 }; this.c = { ...this.k }; requestAnimationFrame(n => this.loop(n));
  },
  close() {
    if (!this.on) return; this.on = this.busy = false; this.mode = ''; this.seq = null; this.cu = null; Music.duck(false); this.drop(); if (this.S) { this.S.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o !== this.wyrm) o.material.map?.dispose(); o.material.dispose(); } }); this.S = this.E = null; } const c = this.$('canvas'); c.width = c.height = 0; this.el.hidden = true; this.pts.clear(); Post.shocks = []; Thumb.back();
  },
  leave() { const b = this.back; this.close(); b?.(); },
  // 一覧を開く。初めの1着は、着ているもの、持っているもの、01 の順に選ぶ
  file(back, id) { const f = ITEM[id]?.series === 'bd' ? ITEM[id] : Skin.now.series === 'bd' ? Skin.now : DOSSIER.find(k => Skin.has(k.id)) || DOSSIER[0]; Sound.ui('uiTap'); this.open(back); this.prep(() => { this.res = null; this.view(f.id); }); },
  // 「読み込み中」を1度出してから、重い支度をする
  prep(go) { this.$('.dload').hidden = false; this.set('load'); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { if (!this.on) return; Idle.sounds(); this.sounds(); this.stage(); go(); this.$('.dload').hidden = true; }, 20))); },
  // ---- 引く ----
  pull() {
    if (this.busy || this.lock > performance.now()) return; const again = this.on, m = Hunter.s.money, fail = t => { if (again) this.tell(t); else $('pullmsg').textContent = t; };
    if (m < DOSPULL.cost) { Sound.play('dry', { vol: .6 }); return fail(`あと ${yen(DOSPULL.cost - m)} 足りません。依頼で稼ぎましょう。`); } if (!this.left().length && !this.sure) { this.sure = true; Sound.ui('uiTap'); if (!again) { $('pull1').querySelector('b').textContent = 'それでも引く'; $('pull1').classList.add('sure'); } return fail('12着そろっています。もう一度押すと、かぶりだけでも引きます。'); }
    this.sure = false; const r = this.draw1(); this.busy = true; Home.purse(); if (!again) this.open(() => { if (G.state === 'gacha') Home.gacha(); }); this.panel(''); Music.duck(true); this.want = 1; this.prep(() => { if (!G.opt.fxs) return this.finish(r); this.show(r); });
  },
  tell(t) { const e = this.$('.dtell'); e.textContent = t; e.hidden = false; clearTimeout(this.tt); this.tt = setTimeout(() => { e.hidden = true; }, 3200); },
  skip() { if (!this.seq) return; Sound.ui('uiTap'); this.finish(this.cur); },
  finish(r) { this.seq = null; this.cu = null; this.tidy(); Music.duck(false); this.busy = false; this.lock = performance.now() + 350; this.res = r; Hunter.s.seen[r.it.id] = 1; Hunter.save(); this.view(r.it.id); },
  tidy() { for (const q of ['.dcov', '.dwarn', '.dname', '.dink', '.dflash', '.dglint']) this.$(q).hidden = true; this.el.classList.remove('mono'); this.want = 0; this.wk = 1; this.wp = .9; this.wbl = 0; this.wy = 0; this.sh = 0; this.gl = 0; this.off = false; this.k = { a: 0, h: 1.25, d: 5.6, y: 1.06, f: 28, x: 0 }; },

  // ---- 舞台：黒い床、銀の細い輪、書類棚の並ぶ丸い壁 ----
  stage() {
    if (this.S) return; const S = this.S = new THREE.Scene(), RX = Math.PI / 2, B = (c, o) => Rig.basic(c, o), ad = o => B(0xffffff, { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, ...o }), M = (g, m, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(0, y, z); S.add(o); return o; };
    S.background = new THREE.Color(.004, .004, .006); this.L = new THREE.DirectionalLight(0xfff2ea, 3.2); this.L.position.set(2.6, 4.4, 4); this.Lb = new THREE.DirectionalLight(0xffffff, 2.4); this.Lb.position.set(-2.5, 3.4, -4.5); S.add(this.L, this.Lb, this.Lh = new THREE.HemisphereLight(0xb8bccc, 0x3a3038, 2));
    const wall = Tex.canvas(Lite.on ? 512 : 1024, (g, n) => { g.fillStyle = '#0a0a0d'; g.fillRect(0, 0, n, n); g.scale(n / 1024, n / 1024); const r = seeded(41); for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) { const X = x * 171 + 6, Y = y * 114 + 5, v = 11 + r() * 8 | 0; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(X, Y, 159, 104); g.strokeStyle = 'rgba(170,178,196,.17)'; g.lineWidth = 2; g.strokeRect(X + 5, Y + 5, 149, 94); g.fillStyle = 'rgba(190,196,210,.2)'; g.fillRect(X + 46, Y + 24, 66, 22); g.fillStyle = 'rgba(8,8,10,.9)'; g.fillRect(X + 51, Y + 32, 30 + r() * 24, 5); g.fillStyle = 'rgba(190,196,210,.26)'; g.fillRect(X + 60, Y + 66, 38, 6); if (r() < .12) { g.fillStyle = 'rgba(150,16,36,.5)'; g.fillRect(X + 128, Y + 14, 12, 12); } } }); wall.wrapS = THREE.RepeatWrapping; wall.repeat.set(5, 1); this.wall = M(new THREE.CylinderGeometry(6.4, 6.4, 7.6, 40, 1, true), B(0xffffff, { map: wall, side: THREE.BackSide }), 3.2);
    M(new THREE.CircleGeometry(7, 40).rotateX(-RX), B(0x08080b), -.01); this.lines = B(0x8a92a2); for (const [r, w] of [[1.12, .008], [1.2, .003], [2.1, .004]]) M(new THREE.RingGeometry(r - w, r + w, 72).rotateX(-RX), this.lines, .004); const tick = new Builder(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; tick.add('g', Box(.006, .002, i % 4 ? .04 : .1), xf(Math.sin(a) * 1.29, .005, Math.cos(a) * 1.29, 0, a, 0)); } M(tick.geometry('g'), this.lines);
    this.pool = M(new THREE.PlaneGeometry(1, 1).rotateX(-RX), ad({ map: Tex.glow(), opacity: .5 }), .008); this.halo = M(new THREE.PlaneGeometry(1, 1), ad({ map: Tex.glow(), opacity: .3 }), 1.5, -4.2); this.shade = M(new THREE.PlaneGeometry(1.5, 1.2).rotateX(-RX), B(0, { map: Tex.glow(), transparent: true, opacity: .8, depthWrite: false }), .012); this.pool.renderOrder = 1; this.shade.renderOrder = 2;
    // ブラインドの影が落ちた光（GODFATHER）と、壁に浮かぶ龍（義侠）
    const bl = Tex.canvas(256, g => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.3, 'rgba(255,255,255,.9)'); q.addColorStop(.75, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 14 + i * 27, 256, 13); } }); this.bl = M(new THREE.PlaneGeometry(4.6, 3.6), ad({ map: bl, opacity: 0 }), 2, -4); this.bl.rotation.z = -.09; this.wyrm = M(new THREE.PlaneGeometry(5.8, 5.8), ad({ opacity: 0 }), 2.35, -4.05); this.wyrm.visible = false;
    const lite = Lite.on || Gfx.lite; this.E = { glow: new Puffs(lite ? 40 : 90, Tex.glow(), true), streak: new Streaks(lite ? 30 : 70) }; for (const k in this.E) S.add(this.E[k].mesh); this.cam = new THREE.PerspectiveCamera(28, 2, .05, 40);
  },
  // 衣装を着せて置く。前の1着は手放す
  load(id) { if (this.m && this.id === id) return; this.drop(); const now = this.id = id; this.m = Model.make(ITEM[id]); this.m.mute = 0; this.S.add(this.m.root); for (let i = 0; i < 3; i++) this.m.tick(.03); if (id === 'bd_gik') { const t = Hero.capes[now]?.[2]; if (t) { this.wyrm.material.map = t; this.wyrm.material.needsUpdate = true; } } },
  drop() { const m = this.m; this.m = null; this.id = null; if (this.wyrm) { this.wyrm.material.map = null; this.wyrm.material.needsUpdate = true; this.wyrm.visible = false; } if (!m) return; m.root.removeFromParent(); m.guns = {}; m.hold.clear(); Skin.free(m.root); },
  // 専用の待機モーションを、頭から再生する
  replay() { const m = this.m; if (!m) return; m.cine = null; m.idT = 9; m.it = 0; m.I.w = 0; m.ty = 0; this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw)); this.aim = .3; },

  // ---- 1コマ ----
  loop(n) { if (!this.on) return; requestAnimationFrame(q => this.loop(q)); if (document.hidden || !this.S || !this.m) { this.last = 0; return; } const ms = this.last ? n - this.last : 40; if (ms < (Gfx.lite ? 40 : 15)) return; this.last = n; this.step(Math.min(.05, ms / 1000)); if (this.on && this.m) { this.draw(); if (!this.seq) this.thumb(); } },
  step(dt) {
    this.t = (this.t || 0) + dt; const q = this.seq; if (q) { const s = q.L[q.i]; if (!q.in) { q.in = 1; q.t = 0; s.in?.(); } q.t += dt; if (this.seq !== q) return; const k = clamp(q.t / s.d, 0, 1); s.cam && this.shot(s.cam, k, s.ease); s.up?.(k, q.t, dt); if (this.seq === q && q.t >= s.d) { s.end?.(); q.in = 0; if (++q.i >= q.L.length) { this.finish(this.cur); } } }
    if (!this.m) return; const k = damp, T = this.tone; for (let i = 0; i < 3; i++) T[i] = k(T[i], this.wt[i], this.ts || 4, dt); this.key = k(this.key, this.wk, 7, dt); this.pw = k(this.pw, this.wp, this.ps || 3, dt); this.blind = k(this.blind, this.wbl, 3, dt); this.gy = k(this.gy || 0, this.wy, 2.4, dt); this.dim = k(this.dim, this.want, 9, dt); this.sh = Math.max(0, this.sh - dt * 1.8);
    const e = this.key, b = this.off ? .0 : 1; const lk = this.seq ? .8 : 1; this.L.intensity = 3.2 * e * lk; this.Lh.intensity = 1.7 * e * lk + .05; this.Lb.intensity = 1.5 + (1 - e) * 2.4 * b; this.Lb.color.setRGB(...T.map(v => Math.min(1.3, v * 1.1 + .3 * e + .08))); for (const o of [this.pool, this.halo, this.bl, this.wyrm]) o.material.color.setRGB(...T.map(v => v * 1.2)); this.pool.scale.setScalar(.2 + this.pw * 6); this.pool.material.opacity = Math.min(.62, this.pw * .6); this.halo.scale.setScalar(Math.min(9.4, 1 + this.pw * 7.5)); this.halo.material.opacity = Math.min(.42, this.pw * .4); this.bl.material.opacity = this.blind * .34; this.bl.visible = this.blind > .01; this.wyrm.visible = this.gy > .01 && !!this.wyrm.material.map; this.wyrm.material.opacity = this.gy * .75; this.wyrm.position.y = 2.35 + Math.sin(this.t * .8) * .05; const w = .22 + .4 * e; this.wall.material.color.setRGB(w + T[0] * .7, w + T[1] * .7, w + T[2] * .7); this.lines.color.setRGB(.3 + T[0] * .9, .32 + T[1] * .5, .38 + T[2] * .5);
    // 向き。指で回す、または前、横、後ろのボタンへ
    if (this.mode === 'view' && !this.hold) { this.yaw += this.vy * dt; this.vy *= Math.exp(-dt * 3.4); if (this.aim !== undefined) { const d = Math.atan2(Math.sin(this.aim - this.yaw), Math.cos(this.aim - this.yaw)); this.yaw += d * (1 - Math.exp(-dt * 6)); if (Math.abs(d) < .008) this.aim = undefined; } }
    this.m.turn(this.yaw); this.m.tick(dt); for (const n in this.E) this.E[n].update(dt, this.wd ||= new V3()); for (const s of Post.shocks) s.t += dt; Post.shocks = Post.shocks.filter(s => s.t < s.life); this.$('.ddark').style.opacity = this.dim < .004 ? 0 : this.dim.toFixed(3); this.look(dt);
  },
  // a から b への1カット
  shot([a, b], k, ease = 1) { const u = ease === 1 ? k * k * (3 - 2 * k) : ease === 2 ? 1 - (1 - k) ** 3 : k, base = { a: 0, h: 1.25, d: 5.4, y: 1.06, f: 28, x: 0 }, A = { ...base, ...a }, B = { ...A, ...b }; for (const i in base) this.c[i] = this.k[i] = lerp(A[i], B[i], u); },
  look(dt) {
    const c = this.cam, t = this.k, o = this.c; if (this.mode === 'view' && !this.seq) { const tall = G.W < G.H, z = this.zoom, u = smooth(1, 2.1, z); t.a = 0; t.d = (tall ? 8.6 : 5.6) / z; t.y = lerp(tall ? .5 : 1.02, 1.66, u); t.h = t.y + .16 + this.tilt * t.d * .34; t.f = 28; t.x = tall ? 0 : this.res ? -.13 : .012; for (const i in t) o[i] = damp(o[i], t[i], 8, dt); }
    const s = G.opt.fxs ? this.sh * .06 : 0; c.position.set(Math.sin(o.a) * o.d + rand(-s, s), Math.max(.1, o.h + rand(-s, s)), Math.cos(o.a) * o.d + rand(-s, s)); c.fov = o.f; c.aspect = G.W / G.H; Math.abs(o.x) > .002 ? c.setViewOffset(G.W, G.H, G.W * o.x * -1, 0, G.W, G.H) : c.clearViewOffset(); c.updateProjectionMatrix(); c.lookAt(0, o.y, 0); c.updateMatrixWorld();
  },
  draw() {
    const c = this.$('canvas'), k = Gfx.lite ? .75 : Math.min(G.prMax || 1, [1.1, 1.6, 2][Gfx.q]), W = Math.floor(G.W * k), H = Math.floor(G.H * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } G.fit(G.W, G.H, k); const u = Post.mat.uniforms, U = Gfx.U, K = Gfx.studio(), o = {}; for (const n of ['cut', 'speed', 'hit', 'aer', 'wet', 'pol', 'flo', 'pw', 'blm']) { o[n] = u[n].value; u[n].value = 0; } const dof = u.dof.value.clone(), l = U.gLP.value.map(v => v.clone()), sun = U.gSun.value.clone(), sp = u.sp.value.z; u.dof.value.set(5, 0); u.blm.value = .7; u.expo.value = 1.04; u.time.value = this.t;
    // 暗い部屋の映り込み。金属と繻子に、上の灯りと、場面の色が映る
    const T = this.tone, e = this.key; [['gT', [.5, .52, .6]], ['gA0', [.12, .12, .15]], ['gA1', [.2, .2, .24]], ['gH0', T.map(v => v * .06 + .02)], ['gH1', T.map(v => v * .14 + .04)], ['gSC', [.5, .5, .54]], ['gRim', T.map(v => v * .22 + .14 * e + .03)]].forEach(([n, a]) => U[n].value.setRGB(...a.map(v => n === 'gRim' ? v : v * (.15 + .85 * e)))); for (const v of U.gLP.value) v.set(0, -99, 0, 1); U.gTown.value = 0; U.gSun.value.set(.42, .7, .58); u.sp.value.z = 0;
    try { Post.render(G.R, this.S, this.cam); u.sp.value.z = sp; c.getContext('2d').drawImage(G.R.domElement, 0, 0, W, H); } finally { U.gTown.value = 1; Gfx.studio(K); for (const n in o) u[n].value = o[n]; u.dof.value.copy(dof); U.gSun.value.copy(sun); U.gLP.value.forEach((v, i) => v.copy(l[i])); Thumb.off = 1; }
  },
  // 一覧の小さな絵。1着ずつ、間をあけて描く
  thumb() { if (this.mode !== 'view' || (this.tn = (this.tn || 0) + 1) < (Gfx.lite ? 8 : 5) || this.hold) return; this.tn = 0; const e = this.el.querySelector('img[data-t]'); if (!e) return; e.src = Skin.img(ITEM[e.dataset.t]); e.removeAttribute('data-t'); this.last = 0; },

  // ---- 台本 ----
  set(m) { this.mode = m; this.el.dataset.m = m; },
  hue(k, now) { this.wt = this.T[k]; if (now) this.tone = [...this.wt]; },
  S1: (n, vol = .8, rate = 1, delay = 0) => Sound.play(n, { vol, rate, delay }),
  // 表紙：封をされた書類。封の色だけが、格の手がかりになる
  cover(r, d) { const b = r.it.star; return { d, in: () => { const e = this.$('.dcov'); e.className = `dcov s${b}`; e.innerHTML = `<div class="fold"><small>CLASSIFIED　閲覧制限</small><b>BLACK DOSSIER</b><p><span>CLASS</span><u></u></p><p><span>NAME</span><u></u><u></u></p><p><span>AREA</span><u></u></p><i>極秘</i></div>`; e.hidden = false; this.S1('bdPaper', .7); this.S1('bdStamp', .8, 1, .42); this.S1('bdPaper', .8, 1.2, d - .25); }, end: () => { this.$('.dcov').hidden = true; } }; },
  name(r) { const e = this.$('.dname'), k = r.it; e.className = `dname s${k.star} ${k.id}`; e.innerHTML = `<small>${k.cls}　${stars(k.star)}</small><b>${k.id === 'bd_gik' ? '<s>義</s><s>侠</s>' : k.name}</b><p>${k.sub}</p><i>${r.isNew ? 'NEW' : `重複　欠片 +${r.frag}`}</i>`; e.hidden = false; },
  show(r) {
    this.cur = r; this.set('show'); this.res = r; const id = r.it.id, b = r.it.star; this.el.dataset.r = b; this.$('.dskip').hidden = false; this.load(id); this.tidy(); this.want = 1; this.dim = 1; this.zoom = 1; this.aim = undefined; this.vy = 0; const L = id === 'bd_god' ? this.god(r) : id === 'bd_gik' ? this.gik(r) : b === 5 ? this.five(r) : this.four(r); this.seq = { L, i: 0, t: 0, in: 0 };
  },
  // 演出の姿勢。待機モーションと同じ値を、台本から直接入れる
  act(f) { this.m.cine = f; }, idle(at = 0) { const m = this.m; m.cine = null; m.idT = 9; m.it = at; m.I.w = at ? 1 : 0; },
  flash(k = 1) { const e = this.$('.dflash'); e.hidden = true; void e.offsetWidth; e.style.setProperty('--k', k); e.hidden = false; },
  // ★4：影のまま現れ、証拠写真のように1枚撮られて、名前が出る
  four(r) { return [
    this.cover(r, 1.05),
    { d: 1.25, cam: [{ a: -.5, h: .8, d: 4.2, y: 1.1 }, { a: -.12, h: 1.05 }], ease: 0, in: () => { this.hue(4, 1); this.want = 0; this.wk = this.key = 0; this.yaw = .5; this.wp = 1; this.idle(); this.S1('vaRing', .45, 1.3); } },
    { d: 1.5, cam: [{ a: .16, h: 1.5, d: 3.5, y: 1.36 }, { a: .05, h: 1.25, d: 5.2, y: 1.05, x: .13 }], ease: 2, in: () => { this.wk = this.key = 1; this.flash(1); this.yaw = .28; this.idle(1.1); this.S1('bdShutter', .9); this.S1('vaR', .55, .75, .1); this.name(r); } },
  ]; },
  // ★5：赤い封、暗転、警告、体の3か所を順に照らして、全身
  five(r) { const cut = (a, b, i) => ({ d: .8, cam: [a, b], ease: 0, in: () => { this.wk = this.key = 1; this.flash(.35); this.S1('bdStamp', .75, .9 + i * .12); this.sh = .35; } }); return [
    this.cover(r, 1.15),
    { d: .55, in: () => { this.hue('off', 1); this.want = this.dim = 1; this.wk = this.key = 0; } },
    { d: 1.3, in: () => { this.want = .55; this.hue(5); const e = this.$('.dwarn'); e.innerHTML = `<i></i><b>PRIORITY TARGET</b><p>最重要人物の記録を開示します</p><i></i>`; e.hidden = false; this.S1('vaAlarm', .45, .7); this.S1('vaRumble', .8); this.yaw = .35; this.idle(); }, cam: [{ a: .3, h: .7, d: 5.4 }, { a: 0, d: 4.8 }], end: () => { this.$('.dwarn').hidden = true; this.want = 0; } },
    cut({ a: .75, h: .35, d: 1.7, y: .4 }, { a: .45 }, 0), cut({ a: -.7, h: 1.1, d: 1.7, y: 1.2 }, { a: -.4, y: 1.3 }, 1), cut({ a: .3, h: 1.8, d: 1.45, y: 1.76 }, { a: .05, d: 1.3 }, 2),
    { d: 2, cam: [{ a: -.2, h: .7, d: 3.6, y: 1.15 }, { a: 0, h: 1.15, d: 5.3, y: 1.05, x: .13 }], ease: 2, in: () => { this.flash(.8); this.sh = .8; this.wp = 1.5; Post.shock(new V3(0, 1, 0), 4, .8, .7); this.S1('vaLand', .8); this.S1('vaSR', .6, .7, .1); this.name(r); this.burst([2.4, .4, .45], 16); } },
  ]; },
  burst(c, n) { for (let i = 0; i < n; i++) { const a = rand(6.283); this.E.streak.spark(new V3(Math.sin(a) * .5, rand(.05, .3), Math.cos(a) * .5), new V3(Math.sin(a) * rand(2, 5), rand(1, 4.5), Math.cos(a) * rand(2, 5)), rand(.3, .7), c); } },
  ember(c, dt, r = 26) { if (Math.random() > dt * r) return; const a = rand(6.283), q = rand(.5, 2.4); this.E.glow.emit({ x: Math.sin(a) * q, y: rand(0, .4), z: Math.cos(a) * q - .6, vx: rand(-.15, .15), vy: rand(.4, 1.1), vz: 0, r: c[0], gC: c[1], b: c[2], a: .9, s0: .045, s1: .012, life: rand(1.2, 2.2), wind: 0 }); },
  // GODFATHER：黒 → 葡萄酒色の光が床から広がる → 振り向いてコートが翻る → 裏地 → サングラスに手 → 全身と名前
  god(r) { const W = [1.1, .1, .28], full = [{ a: .34, h: .62, d: 3.4, y: 1.25 }, { a: 0, h: 1.12, d: 5.2, y: 1.06, x: .15 }]; let q = 0; return [
    { d: 1.2, in: () => { this.el.classList.add('mono'); this.hue('off', 1); this.want = this.dim = 1; this.wk = this.key = 0; this.wp = this.pw = 0; this.yaw = Math.PI; this.act(() => {}); this.S1('bdPiano', .8); } },
    { d: 2.5, cam: [{ a: .34, h: .5, d: 5.4, y: 1.0 }, { a: .1, h: .85, d: 4.3, y: 1.15 }], ease: 0, in: () => { this.want = 0; this.hue('bd_god'); this.ts = 2.2; this.ps = 1.1; this.wp = 1.35; this.wbl = 1; this.off = false; this.S1('bdGod', 1); setTimeout(() => this.el.classList.remove('mono'), 500); } },
    { d: 2.7, cam: [{ a: -.75, h: .6, d: 4.5, y: 1.08 }, { a: -.2, h: .85, d: 4.7, y: 1.04 }], ease: 0, in: () => { this.wk = .85; q = 0; this.flash(.25); }, up: (k, t) => { const u = smooth(.05, .62, k); this.yaw = Math.PI + u * (Math.PI * 2 - Math.PI + .22 - 0); this.g = smooth(.08, .4, k) * (1 - smooth(.72, 1, k)); if (t > .3 && !q) { q = 1; this.S1('bdSwirl', 1); this.sh = .3; } this.act(I => { I.gu = this.g * 1.75; I.gx = Math.sin(u * Math.PI) * .9; I.cx = -.05 * this.g; I.lw = I.rw = this.g * .8; I.lh.set(.42, .02, .02); I.rh.set(-.42, .02, .02); }); } },
    { d: 1.9, cam: [{ a: .3, h: .62, d: 2.0, y: .62, f: 30, x: -.17 }, { a: -.1, h: .95, d: 2.3, y: .95, x: -.12 }], ease: 0, in: () => { this.wk = 1.1; this.yaw = .5; this.flash(.3); this.S1('bdCloth', .9, .8); }, up: (k, t) => { this.act(I => { I.gu = .85 + Math.sin(t * 2.2) * .22; I.gx = .55; I.lw = .5; I.lh.set(.36, .1, .22); }); } },
    { d: 1.7, cam: [{ a: -.28, h: 1.74, d: 1.35, y: 1.74, f: 30 }, { a: -.12, h: 1.72, d: 1.2 }], ease: 0, in: () => { q = 0; this.wk = .8; this.yaw = .06; this.flash(.25); this.S1('bdLeather', .7); }, up: (k, t) => { const a = smooth(0, .3, k) * (1 - smooth(.72, 1, k)); this.act(I => { I.rw = 1; I.rh.set(-.09 - (1 - a) * .1, .655 - (1 - a) * .45, .235); I.hx = .06 * a; }); if (k > .5 && !q) { q = 1; const e = this.$('.dglint'); e.hidden = false; this.S1('bdGlint', .5); } }, end: () => { this.$('.dglint').hidden = true; } },
    { d: 1.35, cam: [full[0], { ...full[1], d: 4.9, x: 0 }], ease: 2, in: () => { this.wk = 1; this.wp = 2; this.yaw = .2; this.flash(.5); this.sh = .6; Post.shock(new V3(0, 1, 0), 5, .8, .9); this.S1('vaLand', .8, .8); this.act(I => { I.gu = Math.max(0, .9 - this.seq.t * .75); I.gx = I.gu * .3; I.lw = I.rw = .6; I.lh.set(.33, -.08, .05); I.rh.set(-.33, -.08, .05); }); }, up: (k, t, dt) => this.ember(W, dt) },
    { d: 2.9, cam: [{ ...full[1], d: 4.9, x: 0 }, { d: 5.35, x: .17 }], ease: 2, in: () => { this.name(r); this.S1('bdPiano', .9, .75); this.S1('bdStamp', .8, .7); }, up: (k, t, dt) => this.ember(W, dt) },
  ]; },
  // 義侠：黒 → 朱の一筆 → 背中 → 刺繍を下から上へ → 壁に龍 → 向き直る → 最後に名前
  gik(r) { const V = [1.6, .34, .08]; let q = 0; return [
    { d: 1.5, in: () => { this.el.classList.add('mono'); this.hue('off', 1); this.want = this.dim = 1; this.wk = this.key = 0; this.wp = this.pw = 0; this.yaw = Math.PI; this.act(I => { I.lw = I.rw = .7; I.lh.set(.3, -.09, .06); I.rh.set(-.3, -.09, .06); }); const e = this.$('.dink'); e.innerHTML = '<svg viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-20 196C120 150 210 236 380 168S660 96 920 142"/><path pathLength="1" d="M-20 212C140 176 260 240 420 186S700 118 920 156"/></svg>'; e.hidden = false; this.S1('bdTaiko', 1); this.S1('bdSwirl', .6, 1.3, .1); } },
    { d: 1.8, cam: [{ a: -.3, h: .55, d: 5.2, y: 1.0 }, { a: -.06, h: .95, d: 4.2, y: 1.12 }], ease: 0, in: () => { this.want = 0; this.hue('bd_gik'); this.ts = 3; this.ps = 1.6; this.wp = 1.1; this.wk = .12; this.off = false; this.S1('bdTaiko', .9, .9); this.S1('bdGik', 1); setTimeout(() => { this.$('.dink').hidden = true; this.el.classList.remove('mono'); }, 450); }, up: (k, t, dt) => this.ember(V, dt, 14) },
    { d: 3, cam: [{ a: .3, h: 1.12, d: 1.15, y: 1.06, f: 30 }, { a: -.1, h: 1.5, d: 1.5, y: 1.36 }], ease: 0, in: () => { this.wk = .78; this.flash(.3); this.S1('bdTaiko', .8, 1.1); q = 0; }, up: (k, t, dt) => { this.ember(V, dt, 30); if (t > 1.5 && !q) { q = 1; this.S1('bdGlint', .5, .7); } } },
    { d: 2.3, cam: [{ a: .16, h: .42, d: 3.9, y: 1.35, f: 32 }, { a: -.05, h: .5, d: 4.7, y: 1.5 }], ease: 0, in: () => { this.wy = 1; this.wk = .55; this.wp = 1.8; this.flash(.4); this.sh = .8; this.S1('bdTaiko', 1, .75); this.S1('bdTaiko', .8, .85, .32); this.S1('vaRumble', .8); Post.shock(new V3(0, 1.4, 0), 6, .8, 1); this.burst([3, .7, .15], 20); }, up: (k, t, dt) => this.ember(V, dt, 50) },
    { d: 2, cam: [{ a: -.5, h: 1.2, d: 3.1, y: 1.3 }, { a: -.1, h: 1.15, d: 3.7, y: 1.2 }], ease: 0, in: () => { this.wk = .95; this.S1('bdStep', .7); this.S1('bdStep', .6, .9, .5); }, up: (k, t, dt) => { const u = smooth(0, .7, k), a = smooth(.45, .65, k) * (1 - smooth(.9, 1, k)); this.yaw = Math.PI * (1 + u) + .24 * u; this.m.tw = Math.max(this.m.tw || 0, .5 * Math.sin(Math.min(1, k / .7) * Math.PI)); this.act(I => { I.lw = I.rw = .7 + a * .3; I.lh.set(lerp(.3, .1, a), lerp(-.09, .38, a), lerp(.06, .25, a)); I.rh.set(lerp(-.3, -.1, a), lerp(-.09, .38, a), lerp(.06, .25, a)); I.gu = Math.sin(u * Math.PI) * .7; }); this.ember(V, dt, 26); } },
    { d: 1.1, cam: [{ a: .2, h: .6, d: 3.5, y: 1.25 }, { a: 0, h: 1.12, d: 5, y: 1.06, x: .15 }], ease: 2, in: () => { this.flash(.35); this.yaw = .3; this.wk = 1; this.S1('bdTaiko', 1, .7); this.act(I => { I.lw = I.rw = .7; I.lh.set(.3, -.09, .06); I.rh.set(-.3, -.09, .06); I.hx = -.03; }); }, up: (k, t, dt) => this.ember(V, dt, 30) },
    { d: 3, cam: [{ a: 0, h: 1.12, d: 5, y: 1.06, x: .15 }, { d: 5.35 }], ease: 2, in: () => { this.name(r); this.S1('bdTaiko', 1, .62); this.S1('bdStamp', .9, .7, .75); this.sh = .5; }, up: (k, t, dt) => this.ember(V, dt, 30) },
  ]; },

  // ---- 音 ----
  sounds() {
    if (!Sound.ctx || Sound.buf.bdTaiko) return; VA.sounds(); const T = 6.283185, G0 = (n, d, f) => Sound.gen(n, d, f), N = () => Math.random() * 2 - 1, pno = (f, q, d = 1.6) => q < 0 ? 0 : [1, 2, 3, 4.01, 5.02].reduce((a, h, i) => a + Math.sin(q * f * h * T) * Math.exp(-q * d * (1 + i * .7)) / (1 + i * 1.5), 0) * Math.min(1, q * 160);
    G0('bdTaiko', 1.5, sr => { let p = 0, l = 0; return t => { p += T * (52 + 74 * Math.exp(-t * 22)) / sr; l += .2 * (N() - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 4.2) * 1.7 + l * Math.exp(-t * 34) * 2.6 + Math.sin(p * 1.6) * Math.exp(-t * 9) * .4) * .9; }; });
    G0('bdPiano', 3.4, () => t => Math.tanh((pno(55, t) + pno(110, t) * .7 + pno(130.8, t - .02) * .6 + pno(164.8, t - .04) * .5 + pno(207.7, t - .06) * .4) * .42) * Math.min(1, (3.4 - t) * 2)); G0('bdStamp', .4, sr => { let p = 0, l = 0; return t => { p += T * (70 + 150 * Math.exp(-t * 50)) / sr; l += .3 * (N() - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 18) * 1.2 + l * Math.exp(-t * 46) * 2) * .8; }; });
    G0('bdPaper', .45, () => { let l = 0; return t => { const n = N(); l += .5 * (n - l); return (n - l) * Math.sin(Math.min(1, t / .45) * Math.PI) * (.25 + .25 * Math.sin(t * 90)) * .7; }; }); G0('bdShutter', .3, () => { let l = 0; return t => { l += .6 * (N() - l); return l * (Math.exp(-t * 90) + Math.exp(-Math.abs(t - .11) * 120)) * 1.1; }; }); G0('bdSwirl', 1.2, () => { let l = 0, m = 0; return t => { const n = N(), k = Math.sin(Math.min(1, t / 1.2) * Math.PI) ** 1.6; l += (.05 + .3 * k) * (n - l); m += .03 * (n - m); return (l - m) * k * 1.3; }; }); G0('bdGlint', 1.2, () => t => [3136, 4699, 6272].reduce((a, f, i) => a + Math.sin(t * f * T) * Math.exp(-Math.max(0, t - i * .04) * 5) * (t > i * .04 ? 1 : 0), 0) * .1);
    // 低い弦と、遠い鐘（GODFATHER）。低い笛と、弦のはじき（義侠）
    G0('bdGod', 9, sr => { const F = [55, 82.4, 110, 130.8, 164.8], P = F.map(() => 0); let l = 0; const mel = [[329.6, 1.2], [311.1, 2.6], [329.6, 3.3], [261.6, 4.2], [220, 5.6]]; return t => { let v = 0; F.forEach((f, i) => { P[i] += T * f * (1 + .002 * Math.sin(t * 5 + i)) / sr; v += (Math.sin(P[i]) + Math.sin(P[i] * 2) * .4 + Math.sin(P[i] * 3) * .22) / (i + 2.2); }); l += .02 * (N() - l); const m = mel.reduce((a, [f, w]) => a + pno(f, t - w, 1.3) * .34, 0); return Math.tanh(v * .5 * smooth(0, 2.4, t) + l * .6 + m) * Math.min(1, (9 - t) * .6) * .7; }; });
    G0('bdGik', 9, sr => { let p = 0, n0 = 0, b = 0; const M = [[0, 293.7], [1.1, 311.1], [1.6, 293.7], [2.9, 220], [4.6, 233.1], [5.2, 293.7], [6.4, 440]], S = [[.4, 146.8], [1.9, 220], [2.1, 233.1], [3.6, 293.7], [4.4, 146.8], [6.2, 220], [6.3, 293.7], [6.4, 440]]; return t => { let i = 0; while (i < M.length - 1 && t >= M[i + 1][0]) i++; const q = t - M[i][0]; p += T * M[i][1] * (1 + .012 * Math.sin(t * 32) * smooth(.3, .9, q) - .05 * Math.exp(-q * 14)) / sr; n0 += .25 * (N() - n0); b += T * 73.4 / sr; const e = smooth(0, .12, q) * (.55 + .45 * Math.exp(-q)), fl = (Math.sin(p) + Math.sin(p * 2) * .25 + n0 * .5) * e * .24, sh = S.reduce((a, [w, f]) => { const u = t - w; return u < 0 ? a : a + Math.tanh((Math.sin(u * f * T) + Math.sin(u * f * 2 * T) * .8 + Math.sin(u * f * 3 * T) * .6) * 1.5) * Math.exp(-u * 4.5) * Math.min(1, u * 400) * .2; }, 0); return (fl + sh + Math.sin(b) * .12 * smooth(0, 2, t)) * Math.min(1, (9 - t) * .7); }; });
  },

  // ---- 一覧と詳細 ----
  view(id) { this.set('view'); this.$('.dskip').hidden = true; this.want = 0; this.hue(0); this.ts = 4; this.ps = 3; if (id !== this.id) this.load(id); this.replay(); this.zoom = 1; this.tilt = 0; this.wbl = ITEM[id].cls === 'MAFIA' ? .55 : 0; this.wy = 0; this.paint(); },
  row(k) { const h = Skin.has(k.id); return `<button data-i="${k.id}" class="s${k.star} ${h ? '' : 'none'}" aria-pressed="${k.id === this.id}"><span class="ph">${Thumb.img['sk_' + k.id] ? `<img src="${Thumb.img['sk_' + k.id]}" alt="">` : `<img data-t="${k.id}" alt="">`}</span><span class="tx"><small>${k.no}<u>${stars(k.star)}</u></small><b>${k.name}</b></span>${k === Skin.now ? '<em class="on">着用中</em>' : h ? '<em>所持</em>' : ''}</button>`; },
  paint() {
    const k = ITEM[this.id], h = Skin.has(k.id), on = k === Skin.now, r = this.res, n = 12 - this.left().length, bt = (a, t, c = '') => `<button data-a="${a}" class="${c}">${t}</button>`; this.el.dataset.r = k.star; this.el.classList.toggle('result', !!r);
    this.panel(`${r ? '' : `<nav class="dlist"><header><b>BLACK DOSSIER</b><small>極秘名簿</small><i><u>${n}</u>/12</i></header><div>${DOSSIER.map(q => this.row(q)).join('')}</div></nav>`}
      <section class="dinfo"><header><span>FILE No. ${k.no}</span><i>${k.cls}</i></header><h3 class="${k.id === 'bd_gik' ? 'jp' : ''}">${k.name}</h3><p class="dsb">${k.sub}</p><p class="dst">${stars(k.star)}<em class="${h ? 'own' : ''}">${r ? r.isNew ? 'NEW' : `重複　欠片 +${r.frag}` : h ? '所持' : '未所持'}</em></p><p class="dnt">${k.note}</p><p class="dps"><b>待機モーション</b>${k.pose}</p>
      <div class="dac">${h ? on ? bt('base', 'いつもの一着に戻す') : bt('wear', 'この姿に着替える', 'go') : '<span class="no">試着中。調達で手に入ると着替えられます。</span>'}${r ? `<div>${bt('pull', `もう一度　${yen(DOSPULL.cost)}`)}${bt('list', '名簿を見る')}</div>` : bt('pull', `調達する　${yen(DOSPULL.cost)}`, h ? '' : 'go')}<p class="mny">所持金 ${yen(Hunter.s.money)}　欠片 ${Hunter.s.frag.toLocaleString()}個</p></div></section>
      <div class="dtool">${[['f', '前'], ['s', '横'], ['b', '後ろ'], ['h', '顔'], ['m', '動き']].map(([a, t]) => `<button data-v="${a}">${t}</button>`).join('')}</div><button class="dx" data-a="end" aria-label="閉じる">✕</button>`);
  },
  panel(h) { const p = this.$('.dpan'); p.innerHTML = h; p.hidden = !h; },
  tool(v) { Sound.ui('uiTap'); this.vy = 0; if (v === 'm') return this.replay(); if (v === 'h') { this.zoom = this.zoom > 1.8 ? 1 : 2.9; this.aim = .12; this.tilt = 0; return; } this.zoom = Math.min(this.zoom, 1.3); this.m.idT = 0; this.m.it = 0; this.aim = { f: 0, s: 1.5708, b: 3.1416 }[v]; },
  do(a) {
    if (this.lock > performance.now()) return; if (a === 'pull') { Sound.ui('uiTap'); return this.pull(); } if (a === 'list') { Sound.ui('uiTap'); this.res = null; return this.view(this.id); } if (a === 'end') { Sound.ui('uiBack'); return this.leave(); }
    if (Link.deny()) return this.tell('いまは着替えられません。'); Skin.wear(a === 'wear' ? this.id : 'k_base'); this.last = 0; this.paint(); this.tell(a === 'wear' ? `「${ITEM[this.id].name}」に着替えました。` : 'いつもの一着に戻しました。');
  },
  esc() { if (this.seq) return this.skip(); if (this.busy) return; this.do('end'); },

  // ---- 指 ----
  pts: new Map(),
  init() {
    const el = this.el = $('dos'); el.innerHTML = '<canvas></canvas><div class="ddark"></div><div class="dvig" aria-hidden="true"></div><div class="dcov" hidden></div><div class="dink" hidden></div><div class="dwarn" hidden></div><div class="dglint" aria-hidden="true" hidden></div><div class="dflash" aria-hidden="true" hidden></div><div class="dname" hidden></div><div class="dpan" hidden></div><button class="dskip" hidden>スキップ</button><p class="dtell" role="status" hidden></p><div class="dload" hidden><i></i>記録を照会しています</div>';
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('dskip')) return this.skip(); const d = b.dataset; if (d.v) return this.tool(d.v); if (d.a) return this.do(d.a); if (d.i && d.i !== this.id && this.mode === 'view') { Sound.ui('uiTap'); this.$('.dlist')?.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); this.view(d.i); } });
    const c = this.$('canvas'), P = this.pts, at = e => ({ ...G.pt(e), t: e.timeStamp }), gap = () => { const [a, b] = [...P.values()]; return Math.max(8, Math.hypot(a.x - b.x, a.y - b.y)); };
    c.addEventListener('pointerdown', e => { if (this.mode !== 'view' || P.size > 1) return; P.set(e.pointerId, at(e)); this.hold = true; this.aim = undefined; this.vy = 0; try { c.setPointerCapture(e.pointerId); } catch (x) {} if (P.size === 2) this.g0 = gap() / this.zoom; });
    c.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const p = at(e); P.set(e.pointerId, p); if (P.size === 2) { this.zoom = clamp(gap() / this.g0, .85, 3.2); return; } const x = (p.x - o.x) * .0115; this.yaw += x; this.tilt = clamp(this.tilt + (p.y - o.y) * .004, -.35, 1); this.vy = lerp(this.vy, x / Math.max(.004, (p.t - o.t) / 1000), .4); this.mt = p.t; });
    const up = e => { if (!P.delete(e.pointerId) || P.size) return; this.hold = false; if (e.timeStamp - (this.mt || 0) > 90) this.vy = 0; this.vy = clamp(this.vy, -9, 9); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); el.addEventListener('wheel', e => { if (this.mode === 'view') this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * .0014), .85, 3.2); }, { passive: true });
    addEventListener('keydown', e => { if (e.code !== 'Escape' || !this.on) return; e.stopImmediatePropagation(); this.esc(); }, true);
  },
};
