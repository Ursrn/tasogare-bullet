// フォトモード：いま立っている場所で時間を止めて、スキンとバイクを撮る
// 街の体（G.body）はしまい、撮影用の体（Fitting の Model）とバイク（Rig）を同じ場所に置く。着替えや乗っているバイク、街の時刻と天気は変わらない
// 開いている間は G.state が photo。街は止まり、描くのは Photo.view()。別の画面へ移ると、G.go が Photo.drop() を呼んで必ず片づける
// ポーズ：f(I, t, m) の I は待機モーションと同じ値（idle.js）、t は秒、m は体。set は体に渡す状態。gun: 銃を持つ姿、own: 目線やポーズを衣装の動きに任せる
const SHOTS = [
  { id: 'stand', name: '自然体', f(I) { I.px = .5; I.cy = .06; I.lw = .35; I.lh.set(.33, -.14, .12); } },
  { id: 'own', name: '衣装の動き', own: 1 },
  { id: 'fold', name: '腕組み', f(I) { I.lw = I.rw = 1; I.lh.set(-.13, .2, .27); I.rh.set(.13, .14, .25); I.le = .35; I.cx = -.05; I.px = .5; } },
  { id: 'hip', name: '腰に手', f(I) { I.lw = I.rw = 1; I.lh.set(.25, -.02, .07); I.rh.set(-.3, -.03, .03); I.le = .5; I.cx = -.06; I.px = -.7; I.cr = .03; } },
  { id: 'think', name: '考える', f(I) { I.lw = I.rw = 1; I.lh.set(.05, .45, .25); I.rh.set(.12, .17, .29); I.cx = .05; I.hz = -.08; I.px = .5; } },
  { id: 'salute', name: '敬礼', f(I) { I.lw = .4; I.lh.set(.3, -.14, .06); I.rw = 1; I.rh.set(-.2, .65, .13); I.cx = -.05; } },
  { id: 'wave', name: '手を振る', f(I, t) { I.lw = 1; I.lh.set(.42 + Math.sin(t * 7) * .09, .82, .14); I.lq = -.4; I.cr = -.04; I.hz = -.08; I.px = -.5; } },
  { id: 'point', name: '指さす', f(I) { I.lw = 1; I.lh.set(.14, .44, .62); I.cy = -.24; I.cx = .04; I.px = .5; } },
  { id: 'open', name: '両手を広げる', f(I, t) { I.lw = I.rw = 1; I.lh.set(.7, .44 + Math.sin(t * 1.6) * .015, .1); I.rh.set(-.7, .44 + Math.sin(t * 1.6) * .015, .1); I.cx = -.14; I.gu = .5; } },
  { id: 'win', name: 'ガッツポーズ', f(I, t) { I.lw = I.rw = 1; I.lh.set(.3, .92 + Math.sin(t * 5) * .02, .06); I.rh.set(-.12, .14, .3); I.cx = -.08; I.cr = -.05; I.gu = .3; } },
  { id: 'back', name: '見返り', f(I) { I.ty = 2.1; I.lw = .5; I.lh.set(.33, -.14, .1); I.cy = -.42; I.gu = .35; I.gx = .3; } },
  { id: 'duck', name: 'しゃがむ', set: { crouch: 1 }, f(I) { I.lw = I.rw = 1; I.lh.set(.2, -.02, .38); I.rh.set(-.2, -.1, .34); I.cx = .1; } },
  { id: 'jump', name: 'ジャンプ', up: .62, set: { air: true, vy: 1.6 }, f(I) { I.gu = .7; } },
  { id: 'run', name: '走る', go: 6.2, set: { sprint: 1 }, f(I) { I.w = 0; } },
  { id: 'slide', name: 'スライディング', slide: 1, f(I) { I.w = 0; } },
  { id: 'low', name: '銃を提げる', gun: 1, f(I) { I.px = .5; } },
  { id: 'aim', name: '銃を構える', gun: 1, ads: 1, f(I) { I.w = 0; } },
  { id: 'duckaim', name: '低く構える', gun: 1, ads: 1, set: { crouch: 1 }, f(I) { I.w = 0; } },
];
const PHOTO = {
  tabs: [['skin', '姿'], ['pose', 'ポーズ'], ['bike', 'バイク'], ['cam', 'カメラ'], ['light', '光'], ['look', '仕上げ']],
  ride: [['', 'なし'], ['by', 'そばに置く'], ['on', 'またがる'], ['run', '走る'], ['only', 'バイクだけ']],
  time: [['', 'いま'], ['dawn', '朝'], ['noon', '昼'], ['dusk', '夕方'], ['night', '夜'], ['late', '深夜'], ['yami', '夕闇']],
  sky: [['', 'いま'], ['clear', '晴れ'], ['rain', '雨'], ['fog', '霧']],
  // 撮影用の灯り。[右後ろ, 左前] の色
  lamp: [['', 'なし'], ['white', '白', [1, 1, 1], [.7, .74, .85]], ['gold', '夕日', [1, .62, .25], [.6, .34, .2]], ['pink', 'ピンク', [1, .2, .55], [.4, .12, .5]], ['aqua', '水色', [.15, .8, 1], [.1, .3, .7]], ['neon', 'ネオン', [1, .12, .6], [.08, .75, 1]]],
  // sat 鮮やかさ、lift 暗い所に足す色、gain 明るい所の色、hit 2色
  look: [['', 'そのまま', {}], ['warm', 'あたたかい', { gain: [1.08, 1, .86], lift: [.02, .008, 0] }], ['cool', 'つめたい', { gain: [.88, .99, 1.12], lift: [0, .008, .03] }], ['film', 'フィルム', { sat: .72, gain: [1.03, .98, .9], lift: [.045, .034, .04] }], ['vivid', 'ネオン', { sat: 1.4, blm: 1.5, lift: [.03, 0, .06] }], ['mono', '白黒', { sat: 0 }], ['ink', '2色', { hit: 1 }]],
  size: [['', '画面'], ['1', '1:1', 1], ['45', '4:5', .8], ['916', '9:16', .5625], ['169', '16:9', 1.7778]],
  folk: [['all', 'みんな'], ['pals', '仲間だけ'], ['none', '写さない']],
};
const Photo = {
  on: false, k: null, tab: 'pose', keep: { lamp: '', look: '', size: '', folk: 'all', logo: true },

  // ---- 開く、閉じる ----
  // いま撮れない理由。null なら撮れる
  no() {
    const P = G.player; if (!Roam.on || Link.mid) return '街にいるときに撮れる'; if (Race.on || Range.on || Roam.locked() || P.hp <= 0) return '戦いや競技の最中は撮れない'; if (Talk.on) return '会話が終わってから'; if (Fz.out) return 'ここでは端末がつながらない';
    if (G.rider && !(G.rider === Drive && Drive.car?.two)) return '乗り物を降りてから'; if (P.air || P.climb || P.slide || P.dodge) return '足を止めてから'; return null;
  },
  // o.skin、o.bike: 開いたときに選んでおくもの
  open(o = {}) {
    if (this.on || G.fading || !(G.state === 'play' || Link.is(G.state)) || Link.busy) return false; const no = this.no(); if (no) { Link.is(G.state) ? Link.say(no) : G.feed(no); Sound.play('dry', { vol: .5 }); return false; }
    this.ui(); const P = G.player, ride = G.rider === Drive, yaw = ride ? Drive.car.yaw + Math.PI : G.body.byaw; this.on = true;
    Object.assign(this, { t: 0, still: false, bare: false, tm: '', wx: '', sun: 0, lit: 1, blur: 0, line: false, eye: true, pose: SHOTS[0], ride: '', bid: Bike.id, tilt: 0, base: P.p.clone(), yaw, by: 0, a: yaw, e: .08, d: 3.4, ox: 0, oy: 0, fov: 40, roll: 0, gun: G.gun.order.includes(G.gun.cur.id) ? G.gun.cur.id : G.gun.order[0], seen: null });
    this.env = { time: Env.time, weather: Env.weather, gloom: Env.gloom, auto: Env.auto, k: Env.k, cur: Env.cur, from: Env.from, to: Env.to }; this.car0 = Drive.car?.two ? [Drive.car.g, Drive.car.g.visible] : null; this.hid = []; for (const m of [World.siteM, Guide.arrow]) if (m?.visible) { m.visible = false; this.hid.push(m); }
    this.wear(o.skin && Skin.has(o.skin) ? o.skin : Skin.id); G.go('photo'); if (o.bike && Bike.has(o.bike)) this.bid = o.bike; const w = o.bike || ride ? this.bikes('on') : false; if (o.bike && !w) this.say('ここは狭くてバイクを置けません。広い所で開いてください。'); this.face(); this.crowd(); this.tab = o.bike || ride ? 'bike' : 'pose'; this.draw(); this.last = 0; requestAnimationFrame(n => this.loop(n)); return true;
  },
  close() { if (this.on) { Home.street = false; Roam.back(); } },
  // どこから別の画面へ移っても、ここで街を元に戻す
  drop() {
    if (!this.on) return; this.on = false; this.shown(false); this.unbike(); this.free(); this.k = null; for (const m of this.hid) m.visible = true; for (const o of this.gone || []) o.visible = true; this.gone = null; if (this.car0) this.car0[0].visible = this.car0[1];
    Object.assign(Env, this.env); Env.apply(); this.env = null; Post.speed = Post.hit = Gfx.far = 0; G.camera.clearViewOffset(); G.cd = undefined; World.last = null; G.body.root.visible = false; $('photo').classList.remove('bare');
  },

  // ---- 被写体 ----
  free() { const m = this.m; this.m = null; if (!m) return; G.scene.remove(m.root); m.guns = {}; m.hold.clear(); Skin.free(m.root); },
  wear(id) { const k = ITEM[id], old = this.m; this.k = k; const m = Model.make(k); this.m = null; if (old) { this.m = old; this.free(); } this.m = m; m.mute = 1; G.scene.add(m.root); this.settle(); },
  // バイクを置く。how: PHOTO.ride のどれか。置けないときは false
  bikes(how) {
    this.unbike(); this.ride = ''; if (!how) { this.settle(); return true; } const id = this.bid, B = this.base, up = B.y, by = how === 'by', L = by ? [1.05, 1.3, 1.6, 2] : [0]; let q = null;
    for (const r of L) { for (const s of by ? [0, .5, -.5, 1, -1, 1.6, -1.6] : [0]) { for (const t of [0, .4, -.4, .8, -.8, RAD90, 2.2, Math.PI]) { const a = this.yaw + Math.PI + s, x = B.x + Math.sin(a) * r, z = B.z + Math.cos(a) * r, yaw = (by ? this.yaw + RAD90 + .3 : this.yaw + Math.PI) + t, y = World.floor(x, z, up + .3); if (Math.abs(y - up) < .3 && Drive.fits(x, z, yaw, y, id)) { q = { x, y, z, yaw }; break; } } if (q) break; } if (q) break; }
    if (!q) { this.settle(); return false; } this.ride = how; const g = Car.make(id, CARS[id].col, Tune.of(id)); g.rotation.order = 'YXZ'; this.c = { ...q, kind: id, v: 0, g }; this.by = 0; this.tilt = how === 'run' ? .3 : 0; G.scene.add(g); if (this.car0) this.car0[0].visible = false; this.settle(); return true;
  },
  unbike() { const c = this.c; this.c = null; if (!c) return; G.scene.remove(c.g); Rig.drop(c.g.rig); c.g.rig.free(); if (this.car0) this.car0[0].visible = this.car0[1]; },
  get seated() { return this.ride === 'on' || this.ride === 'run'; },
  // 姿勢を替えたあと、途中の動きを見せずに落ち着いた形にする
  settle() { if (!this.m) return; this.m.root.visible = this.ride !== 'only'; for (let i = 0; i < 16; i++) this.act(.05); },
  act(dt) {
    const m = this.m, s = this.pose, B = this.base, q = m.q, P = q.player, c = this.c; this.t += dt; if (c) this.wheel(dt);
    if (this.seated) { const t = G.time; G.time = this.t; try { Bike.seat(m, c, dt, this.eye ? clamp(this.look(c.yaw + this.by + Math.PI)[0], -.7, .7) * -1 : 0); } finally { G.time = t; } return; } if (this.ride === 'only') return;
    m.root.rotation.order = 'XYZ'; m.turn(this.yaw); Object.assign(P, { crouch: 0, sprint: 0, air: false, vy: 0, slide: 0 }, s.set); P.p.set(B.x, B.y + (s.up || 0), B.z); const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); P.v.set(fx * (s.go || 0), 0, fz * (s.go || 0)); if (s.slide) { P.slide = .5; P.sx = fx; P.sz = fz; } P.pitch = 0;
    q.safe = !s.gun; q.gun.ads = s.ads || 0; q.gun.since = 9; q.gun.cur = Coop.arm(Range.gun(this.gun)); m.idT = 9;
    m.cine = s.own ? null : I => { I.t = this.t; I.py = Math.sin(this.t * 1.9) * .003; s.f(I, this.t, m); if (this.eye) { const [y, p] = this.look(this.yaw + I.ty); I.hy += clamp(y, -1.15, 1.15) + I.cy * .2; I.hx += clamp(p, -.45, .5); } };
    const y0 = B.y; m.tick(dt); this.base.y = y0;
  },
  // 体の向き yaw から見た、カメラの [横, 縦] の角度
  look(yaw) { const C = G.camera.position, B = this.base, dx = C.x - B.x, dz = C.z - B.z, a = Math.atan2(dx, dz) - yaw; return [Math.atan2(Math.sin(a), Math.cos(a)), -Math.atan2(C.y - (B.y + (this.pose.set?.crouch ? 1.2 : 1.72)), Math.max(.5, Math.hypot(dx, dz)))]; },
  wheel(dt) {
    const c = this.c, run = this.ride === 'run', R = c.g.rig, h = RIDE[c.kind]?.hover; c.v = run ? 17 : 0; c.g.position.set(c.x, c.y + (h ? h + Math.sin(this.t * 1.5) * .035 : 0), c.z); c.g.rotation.set(0, c.yaw + this.by, this.tilt * (RIDE[c.kind]?.lean ?? .6)); R.tick(dt, { on: 1, v: c.v, th: run ? 1 : 0, st: -this.tilt * .6, lean: c.g.rotation.z }); if (R.code) { R.flow = 1; Wake.run(R, dt); }
  },

  // ---- カメラ ----
  // 前が開けている向きから写す
  face() { let b = 0, bs = -1; const at = this.mid(); for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) { const a = this.yaw + o + (this.seated || this.ride === 'only' ? .75 : 0), h = World.ray(at, new V3(Math.sin(a), .08, Math.cos(a)).normalize(), 5), s = Math.min(4.4, h ? h.t : 5) - Math.abs(o) * .35; if (s > bs) { bs = s; b = a; } } this.a = b; this.e = .08; this.d = this.c ? 4.6 : 3.9; this.ox = this.oy = this.roll = 0; this.fov = 40; this.place(); },
  // 写る範囲。板が出ている間はその外側、しまうと画面いっぱい
  area() { const e = $('phside'); return this.bare ? [G.W, G.H] : G.W > G.H ? [G.W - e.offsetWidth, G.H] : [G.W, G.H - e.offsetHeight]; },
  // その中で、選んだ形に切り取る所。[左, 上, 幅, 高さ]
  crop() { const [w, h] = this.area(), r = PHOTO.size.find(q => q[0] === this.keep.size)[2] || w / h, W = Math.min(w, h * r), H = W / r; return [(w - W) / 2, (h - H) / 2, W, H]; },
  mid() { const B = this.c && this.ride === 'only' ? this.c : this.base; return new V3(B.x, B.y + (this.ride === 'only' ? .62 : this.seated ? .95 : (this.pose.up || 0) + (this.pose.set?.crouch ? .8 : 1.12)), B.z); },
  place() {
    const C = G.camera, D = new V3(Math.sin(this.a) * Math.cos(this.e), Math.sin(this.e), Math.cos(this.a) * Math.cos(this.e)), at = this.mid(), R = new V3(Math.cos(this.a), 0, -Math.sin(this.a)); const go = (v, l) => { const n = Math.abs(l); if (n < .001) return; const u = v.clone().multiplyScalar(Math.sign(l)), h = World.ray(at, u, n + .2); at.addScaledVector(u, h ? Math.max(0, h.t - .2) : n); }; go(R, this.ox); go(new V3(0, 1, 0), this.oy); const h = World.ray(at, D, this.d + .25);
    C.position.copy(at).addScaledVector(D, h ? Math.max(.35, h.t - .25) : this.d); C.position.y = Math.max(C.position.y, World.base(C.position.x, C.position.z) + .12); C.rotation.set(-this.e, this.a, this.roll); C.fov = this.fov; const [W, H] = this.area(); C.aspect = W / H; C.setViewOffset(W, H, ...(this.cut || [0, 0, G.W, G.H])); /* 写る範囲の真ん中に被写体を置く */ C.updateMatrixWorld();
  },

  // ---- 光と空 ----
  sky() {
    const s = this.env; Object.assign(Env, { time: this.tm && this.tm !== 'yami' ? this.tm : s.time, weather: this.wx || s.weather, gloom: this.tm && !Fz.key ? this.tm === 'yami' ? 'yami' : false : s.gloom, auto: false, k: 1 });
    Env.cur = this.tm || this.wx ? Env.goal(true) : { ...s.cur }; if (this.sun) Env.cur.dir = Env.cur.dir.clone().applyAxisAngle(new V3(0, 1, 0), this.sun); Env.apply();
  },
  // 色と灯りを、描く直前に重ねる
  grade() {
    const U = Post.mat.uniforms, c = Env.cur, f = PHOTO.look.find(q => q[0] === this.keep.look)[2], g = f.gain || [1, 1, 1], l = f.lift || [0, 0, 0]; U.lift.value.setRGB(c.lift.r + l[0], c.lift.g + l[1], c.lift.b + l[2]); U.gain.value.setRGB(c.gain.r * g[0], c.gain.g * g[1], c.gain.b * g[2]); U.sat.value = c.sat * (f.sat ?? 1); U.blm.value = c.blm * (f.blm || 1); U.expo.value = this.lit; U.hit.value = f.hit || 0; U.speed.value = this.line ? .85 : 0;
    const at = this.mid(); U.dof.value.set(G.camera.position.distanceTo(at), this.blur); const L = PHOTO.lamp.find(q => q[0] === this.keep.lamp), n = Gfx.NL[Gfx.q]; if (!L[2] || !n) return; [[2, .9], [3, -2.6]].forEach(([i, o], j) => { const a = this.a + o + Math.PI, v = Gfx.U.gLP.value[j], p = Gfx.U.gLC.value[j]; v.set(at.x + Math.sin(a) * 1.7, at.y + .7, at.z + Math.cos(a) * 1.7, 4.2); p.setRGB(...L[i]).multiplyScalar(j ? 1.2 : 2.4); });
  },
  // 通行人や車を写すかどうか
  crowd() {
    for (const o of this.gone || []) o.visible = true; this.gone = []; const f = this.keep.folk; if (f === 'all') return; const pal = new Set([Buddy.p?.root, ...Coop.here.flatMap(m => [m.g?.root, m.car?.g])]), mine = new Set([this.m?.root, this.c?.g, G.body.root]), cars = new Set(Traffic.cars.map(c => c.g));
    for (const o of G.scene.children) if (o.visible && !mine.has(o) && (cars.has(o) || o.children.some(q => q.isSkinnedMesh)) && !(f === 'pals' && pal.has(o))) { o.visible = false; this.gone.push(o); }
  },

  // ---- 描く ----
  view() {
    const R = G.R, C = G.camera; G.body.root.visible = false; this.place(); if (!Coop.place) World.cull(C); Term.cull(C); G.sunFollow(this.base); if (G.touch) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; } this.grade(); Post.render(R, G.scene, C);
  },
  loop(n) {
    if (!this.on) return; requestAnimationFrame(q => this.loop(q)); if (document.hidden || this.busy || !$('phshot').hidden) { this.last = 0; return; } const ms = this.last ? n - this.last : 50; if (ms < (Gfx.lite ? 45 : 24)) return; this.last = n; this.step(Math.min(.05, ms / 1000)); this.view();
  },
  step(dt) { const d = this.still ? 0 : dt; Post.update(d); Gfx.tick(dt, this.base); if (!d) return; this.act(d); FX.update(d, G.camera); City.update(d, G.camera.position); Env.tick(d, G.camera.position); },

  // ---- 撮る ----
  // 切り取る範囲だけを、端末の画面より細かく描き直す。長いほうが約2,000まで。大きすぎると落ちる端末があるので、点の数にも上限を置く
  async shoot() {
    if (this.busy || !this.on) return; this.busy = true; let c; try {
      const R = this.cut = this.crop(), [, , w, h] = R, k = Math.min((Gfx.lite ? 1280 : 2000) / Math.max(w, h), Math.sqrt((Gfx.lite ? 1e6 : 2.8e6) / (w * h))); G.fit(w, h, k); this.view(); const E = G.R.domElement; c = document.createElement('canvas'); c.width = E.width; c.height = E.height; const g = c.getContext('2d'); g.drawImage(E, 0, 0); if (this.keep.logo) this.mark(g, c.width, c.height);
    } catch (e) { console.error(e); c = null; } finally { this.cut = null; G.resize(); }
    if (!c) { this.busy = false; return this.say('写真を作れませんでした。もう一度撮ってください。'); }
    Sound.play('bolt', { vol: .5, rate: 1.7 }); const f = $('phflash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93)); c.width = c.height = 0; this.busy = false; if (!this.on) return; if (!b) return this.say('写真を作れませんでした。もう一度撮ってください。');
    const d = new Date(), z = n => String(n).padStart(2, '0'); this.file = new File([b], `tasogare-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.jpg`, { type: 'image/jpeg' }); this.shown(true);
  },
  mark(g, W, H) { const s = Math.min(W, H) * .034, p = s * 1.1; g.save(); g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(10,4,20,.7)'; g.shadowBlur = s * .3; g.fillStyle = '#fff'; g.font = `900 ${s}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; g.fillText('黄昏バレット', W - p, H - p); g.fillStyle = '#ff3f68'; g.shadowBlur = 0; g.fillRect(W - p - s * 6, H - p + s * .32, s * 6, s * .13); g.restore(); },
  shown(on) { if (!this.el) return; const i = $('phimg'); if (this.url) { URL.revokeObjectURL(this.url); this.url = null; } $('phshot').hidden = !on; if (on) { i.src = this.url = URL.createObjectURL(this.file); $('phnote').textContent = G.touch ? '「保存する」のあと「画像を保存」を選ぶと、写真に入ります。' : ''; } else { i.removeAttribute('src'); this.file = null; } },
  async save() {
    const f = this.file, n = $('phnote'); if (!f) return; if (G.touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); n.textContent = '写真を渡しました。'; return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = this.url; a.download = f.name; document.body.append(a); a.click(); a.remove(); n.textContent = `「${f.name}」をダウンロードしました。`;
  },

  // ---- 画面 ----
  say(t) { const e = $('phsay'); e.textContent = t; e.hidden = false; clearTimeout(this.st); this.st = setTimeout(() => { e.hidden = true; }, 3200); },
  row(k, L, now) { return `<div class="phr">${L.map(q => `<button data-k="${k}" data-v="${q[0]}" aria-pressed="${q[0] === now}">${q[1]}</button>`).join('')}</div>`; },
  bar(k, n, a, b, s, v) { return `<label>${n}<input type="range" data-r="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`; },
  flip(k, n, on) { return `<button class="phf" data-f="${k}" aria-pressed="${!!on}">${n}</button>`; },
  chip(k) { const u = Thumb.img['sk_' + k.id], r = k.ramp; return `<button data-k="skin" data-v="${k.id}" aria-pressed="${k === this.k}">${u ? `<img src="${u}" alt="">` : `<i style="background:linear-gradient(135deg,${r ? `${hex6(r[1])} 55%,${hex6(k.glow ?? r[3])} 55%` : '#1c2028 55%,#25d3f5 55%'})"></i>`}<b>${k.name}</b></button>`; },
  draw(top) {
    const K = this.keep, H = t => `<h4>${t}</h4>`, T = this.tab, b = $('phbody'), y = b.scrollTop; $('phtabs').innerHTML = PHOTO.tabs.map(q => `<button data-t="${q[0]}" aria-pressed="${q[0] === T}">${q[1]}</button>`).join(''); let h = '';
    if (T === 'skin') h = `<p>着替えは写真の中だけです。</p><div class="phg">${[...SKINS, ...Dye.own()].filter(k => Skin.has(k.id)).map(k => this.chip(k)).join('')}</div>`;
    if (T === 'pose') h = (this.seated || this.ride === 'only' ? '<p>バイクに乗っている間は、ポーズを選べません。「そばに置く」にすると選べます。</p>' : `<div class="phg two">${SHOTS.map(s => `<button data-k="pose" data-v="${s.id}" aria-pressed="${s === this.pose}"><b>${s.name}</b></button>`).join('')}</div>${this.pose.gun ? H('銃') + this.row('gun', G.gun.order.map(q => [q, G.gun.w[q].name]), this.gun) : ''}${this.bar('yaw', '体の向き', -3.14, 3.14, .02, this.turned().toFixed(2))}`) + this.flip('eye', 'カメラを見る', this.eye);
    if (T === 'bike') h = this.row('ride', PHOTO.ride, this.ride) + (this.ride ? (this.ride === 'run' || this.seated ? this.bar('tilt', '傾き', -1, 1, .02, this.tilt) : '') + this.bar('by', 'バイクの向き', -3.14, 3.14, .02, this.by) : '') + `<div class="phg two">${BIKES.filter(k => Bike.has(k.id)).map(k => `<button data-k="bid" data-v="${k.id}" aria-pressed="${k.id === this.bid}"><b>${k.name}</b></button>`).join('')}</div>`;
    if (T === 'cam') h = `<p>${G.touch ? '1本の指で回り、2本の指で寄る、ずらす。' : 'ドラッグで回り、右ドラッグでずらし、ホイールで寄る。'}</p>` + this.bar('d', '距離', .7, 9, .05, this.d) + this.bar('fov', '画角', 16, 90, 1, this.fov) + this.bar('oy', '高さ', -1, 1.4, .02, this.oy) + this.bar('roll', '傾き', -.6, .6, .01, this.roll) + (Gfx.q ? this.bar('blur', '背景のぼけ', 0, 1, .05, this.blur) : '') + '<button class="phf" data-a="face">カメラを戻す</button>';
    if (T === 'light') h = H('時刻') + this.row('tm', PHOTO.time.filter(q => q[0] !== 'yami' || !Fz.key), this.tm) + H('天気') + this.row('wx', PHOTO.sky, this.wx) + this.bar('sun', '光の向き', -3.14, 3.14, .02, this.sun) + this.bar('lit', '明るさ', .4, 2, .02, this.lit) + (Gfx.NL[Gfx.q] ? H('撮影の灯り') + this.row('lamp', PHOTO.lamp, K.lamp) : '<p>撮影の灯りと背景のぼけは、画質を「標準」以上にすると使えます。</p>');
    if (T === 'look') h = H('色') + this.row('look', PHOTO.look, K.look) + H('形') + this.row('size', PHOTO.size, K.size) + H('通行人と車') + this.row('folk', PHOTO.folk, K.folk) + this.flip('line', '集中線', this.line) + this.flip('logo', '題名を入れる', K.logo);
    b.innerHTML = h; b.scrollTop = top ? 0 : y; $('phstop').textContent = this.still ? '動かす' : '止める'; $('phstop').setAttribute('aria-pressed', this.still); this.frame();
  },
  turned() { const a = this.yaw - this.y0(); return Math.atan2(Math.sin(a), Math.cos(a)); }, y0() { return this.seen ??= this.yaw; },
  // 切り取る範囲の外を暗くする
  frame() { const e = $('phframe'), [x, y, w, h] = this.crop(); e.hidden = !this.keep.size; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); },
  set(k, v) {
    Sound.ui('uiTap'); if (k === 'skin') { if (this.k.id !== v) { this.wear(v); this.crowd(); } } else if (k === 'pose') { this.pose = SHOTS.find(s => s.id === v); this.settle(); } else if (k === 'gun') { this.gun = v; this.settle(); } else if (k === 'ride' || k === 'bid') { const how = k === 'ride' ? v : this.ride || 'by', was = this.ride; if (k === 'bid') this.bid = v; if (!this.bikes(how)) { this.say('ここは狭くてバイクを置けません。広い所で開いてください。'); } if (was !== this.ride) this.face(); }
    else if (k === 'tm' || k === 'wx') { this[k] = v; this.sky(); } else { this.keep[k] = v; if (k === 'folk') this.crowd(); } this.draw(); if (this.still) this.act(0);
  },
  slide(k, v) { if (k === 'yaw') this.yaw = this.y0() + v; else this[k] = v; if (k === 'sun') this.sky(); if (this.still || k === 'yaw') this.settle(); },
  ui() {
    if (this.el) return; const e = this.el = document.createElement('section'); e.id = 'photo'; e.className = 'scr'; e.setAttribute('aria-label', 'フォトモード');
    e.innerHTML = `<div id="phpad"></div><div id="phframe" hidden></div><div id="phtop"><button data-a="close">終わる</button><button data-a="bare">板をしまう</button><button data-a="still" id="phstop"></button></div><p id="phsay" role="status" hidden></p><button id="phgo" data-a="shoot" aria-label="撮る"><i></i></button><div id="phside"><nav id="phtabs"></nav><div id="phbody"></div></div><div id="phflash" aria-hidden="true"></div><div id="phshot" hidden><img id="phimg" alt="撮った写真"><p id="phnote" role="status"></p><div><button data-a="again">撮り直す</button><button data-a="save" class="go">保存する</button></div></div>`; $('fade').before(e);
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b) return; const d = b.dataset; if (d.t) { this.tab = d.t; Sound.ui('uiTab'); return this.draw(1); } if (d.k) return this.set(d.k, d.v); if (d.f) { Sound.ui('uiTap'); d.f === 'logo' ? this.keep.logo = !this.keep.logo : this[d.f] = !this[d.f]; if (this.still) this.settle(); return this.draw(); } ({ close: () => this.close(), bare: () => this.hide(true), still: () => { this.still = !this.still; this.draw(); }, shoot: () => this.shoot(), again: () => this.shown(false), save: () => this.save(), face: () => { this.face(); this.draw(); } })[d.a]?.(); });
    e.addEventListener('input', q => { const r = q.target.dataset.r; if (r) this.slide(r, +q.target.value); }); this.pad($('phpad'));
    addEventListener('keydown', q => { if (!this.on || q.repeat || q.target.matches?.('input')) return; if (q.code === 'Space' || q.code === 'Enter') { if (q.target.closest?.('#phside,#phtop,#phshot')) return; q.preventDefault(); if ($('phshot').hidden) this.shoot(); } if (q.code === 'KeyH') this.hide(!this.bare); });
    addEventListener('resize', () => { if (this.on) this.frame(); });
  },
  // 板を隠して、写る範囲だけを見る。もう一度さわると戻る
  hide(on) { this.bare = on; $('photo').classList.toggle('bare', on); this.frame(); if (on) this.say(G.touch ? '画面をさわると戻ります' : 'クリックかHキーで戻ります'); },
  back() { if (!$('phshot').hidden) return this.shown(false); if (this.bare) return this.hide(false); this.close(); },
  pad(e) {
    const F = new Map(); let g = null, mv = 0; const two = () => { const [a, b] = [...F.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, l: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; }, zoom = k => { this.d = clamp(this.d * k, .7, 9); }, pan = (x, y) => { const m = 2 * this.d * Math.tan(this.fov * Math.PI / 360) / G.H; this.ox = clamp(this.ox - x * m, -3, 3); this.oy = clamp(this.oy + y * m, -1, 1.4); };
    e.onpointerdown = q => { F.set(q.pointerId, { ...G.pt(q), b: q.button }); if (F.size === 1) mv = 0; try { e.setPointerCapture(q.pointerId); } catch (x) {} g = F.size === 2 ? two() : null; };
    e.onpointermove = q => { const o = F.get(q.pointerId); if (!o) return; const p = G.pt(q), x = p.x - o.x, y = p.y - o.y; o.x = p.x; o.y = p.y; mv += Math.abs(x) + Math.abs(y); if (F.size === 1) { if (o.b === 2) return pan(x, y); this.a -= x * .0075; this.e = clamp(this.e + y * .006, -.5, 1.45); } else if (F.size === 2 && g) { const n = two(); zoom(g.l / n.l); pan(n.x - g.x, n.y - g.y); g = n; } };
    e.onpointerup = e.onpointercancel = q => { if (!F.delete(q.pointerId)) return; g = null; if (!F.size) { if (this.bare && mv < 8 && q.type === 'pointerup') return this.hide(false); if (this.tab === 'cam') this.draw(); } }; e.onwheel = q => { q.preventDefault(); zoom(Math.exp(q.deltaY * .001)); }; e.oncontextmenu = q => q.preventDefault();
  },
};
const hex6 = n => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
