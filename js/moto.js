// 動くバイクの骨組み：車輪が回り、前輪が切れ、車体が沈み、灯りがつく。車種ごとの走りのくせ、エンジン音、走行中のエフェクトもここ
// 形は bike.js と vehicles.js の Car.shape。A.on(名前, 支点, 中身) で囲んだところが、別に動く部品になる
// 部品の名前：body 車体、eng エンジン、st ハンドルまわり、fw 前輪、rw 後輪。ほかの名前は、その車種の tick だけが使う
// 灯りは A('lit:名前', …)。head 前照灯、tail 尾灯、line 光の線、core 動力。名前なしの lit は、前の上側だけ head、ほかは line になる

// なめらかな胴体。S: 断面の列 [前後, 半分の幅, 下, 上, 角ばり, 左右のずれ]
const loft = (S, n = 20, sub = 3) => {
  n = Lite.seg(n); const k0 = S.map(s => [s[0], s[1], s[2], s[3], s[4] ?? 2.3, s[5] ?? 0]), R = [], P = [], I = []; if (Lite.on) sub = 1;
  for (let i = 0; i + 1 < k0.length; i++) for (let j = 0; j < sub; j++) { const a = k0[Math.max(0, i - 1)], b = k0[i], c = k0[i + 1], d = k0[Math.min(k0.length - 1, i + 2)], t = j / sub; R.push(b.map((q, m) => m === 0 ? lerp(b[0], c[0], t) : m === 1 ? Math.max(.002, cat(a[m], q, c[m], d[m], t)) : cat(a[m], q, c[m], d[m], t))); } R.push(k0[k0.length - 1]);
  const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e); for (const [z, w, y0, y1, e, x0] of R) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; P.push(x0 + w * pw(Math.cos(t), e), (y0 + y1) / 2 + (y1 - y0) / 2 * pw(Math.sin(t), e), z); }
  for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
  for (const [k, f] of [[0, 1], [R.length - 1, 0]]) { const c = P.length / 3, [z, , y0, y1, , x0] = R[k]; P.push(x0, (y0 + y1) / 2, z); for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; f ? I.push(c, b, a) : I.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

// 走りのくせ。lean 傾きの深さ、quick 傾く速さ、dive 加減速で前後に沈む量、stiff/soft ばねの硬さと収まり、rough 路面の揺れ、vib エンジンの震え、tuck 伏せる深さ
const RIDE = {
  base: { lean: .62, quick: 7, dive: .004, stiff: 90, soft: 11, rough: .004, vib: .0012, tuck: .16, eng: ['tri', 1] },
  v_skyline: { lean: .5, quick: 9.5, dive: .0028, stiff: 130, soft: 17, rough: .003, vib: .0007, tuck: .03, eng: ['sky', 1] },
  v_ogre: { lean: .76, quick: 3.4, dive: .0085, stiff: 42, soft: 6.5, rough: .013, vib: .0042, tuck: .06, eng: ['ogre', 1] },
  v_chronos: { lean: .64, quick: 5.2, dive: .0045, stiff: 75, soft: 11, rough: .004, vib: .0026, tuck: .14, eng: ['chr', 1] },
  v_zenith: { lean: .72, quick: 4.4, dive: -.005, stiff: 26, soft: 6, rough: 0, vib: 0, tuck: .12, eng: ['zen', 1], hover: .13 },
  v_nightmare: { lean: .78, quick: 12.5, dive: .0035, stiff: 170, soft: 15, rough: .003, vib: .0034, tuck: .12, eng: ['mare', 1] },
  v_drift: { lean: .6, quick: 7.5, dive: .003, stiff: 110, soft: 14, rough: .002, vib: .0018, tuck: .12, eng: ['zero', 1], three: 1 },
  // 第2弾。r は車輪の半径（回る速さに使う）、clean は排気の煙を出さない
  v_gouten: { lean: .56, quick: 4, dive: .006, stiff: 55, soft: 8, rough: .006, vib: .0046, tuck: .05, eng: ['ogre', .84], r: .465, clean: 1 },
  v_karasu: { lean: .72, quick: 9, dive: .0045, stiff: 120, soft: 13, vib: .0022, tuck: .16, eng: ['mare', .8] },
  v_regalia: { lean: .54, quick: 4.8, dive: .0028, stiff: 55, soft: 13, rough: .002, vib: 0, tuck: .04, eng: ['sky', .66], clean: 1 },
  v_ironclad: { lean: .52, quick: 3.9, dive: .007, stiff: 46, soft: 7, rough: .012, vib: .0036, tuck: .05, eng: ['ogre', 1.08], r: .37 },
  v_velvet: { lean: .7, quick: 7.6, dive: .005, stiff: 82, soft: 10, rough: .006, vib: .003, tuck: .12, eng: ['chr', 1.08] },
  v_pikes: { lean: .68, quick: 8.2, dive: .0042, stiff: 95, soft: 13, rough: .0035, vib: .0018, tuck: .1, eng: ['mare', .92], r: .32 },
  v_tombo: { lean: .74, quick: 12, dive: .005, stiff: 105, soft: 12, rough: .006, vib: .0024, tuck: .12, eng: ['chr', 1.42] },
  v_mistral: { lean: .62, quick: 7, dive: .0035, stiff: 85, soft: 13, rough: .003, vib: .001, tuck: .12, eng: ['zero', 1.16] },
  v_kraken: { lean: .44, quick: 3.6, dive: .0055, stiff: 150, soft: 14, rough: .008, vib: .0044, tuck: .14, eng: ['ogre', 1.45], clean: 1 },
  v_pulse: { lean: .72, quick: 13, dive: .003, stiff: 150, soft: 17, rough: .003, vib: 0, tuck: .14, eng: ['sky', 1.95], r: .29, clean: 1 },
  v_rusty: { lean: .56, quick: 5.6, dive: .008, stiff: 40, soft: 5.5, rough: .015, vib: .0055, tuck: .05, eng: ['tri', .78], clean: 1 },
  v_mimosa: { lean: .56, quick: 9, dive: .004, stiff: 70, soft: 10, rough: .007, vib: .0014, tuck: .04, eng: ['chr', 1.72], r: .27 },
  v_kite: { lean: .22, quick: 7, dive: .003, stiff: 100, soft: 13, rough: .003, vib: .0014, tuck: .05, eng: ['tri', 1.3], r: .27, three: 1 },
  v_h2r: { lean: .7, quick: 5.8, dive: .0045, stiff: 130, soft: 15, rough: .003, vib: .0022, tuck: .16, eng: ['mare', .8], r: .32 },
  v_sf4: { lean: .8, quick: 13, dive: .005, stiff: 125, soft: 13, rough: .003, vib: .0026, tuck: .13, eng: ['zero', 1.06], r: .315 },
  v_vmax: { lean: .5, quick: 4.4, dive: .0075, stiff: 60, soft: 9, rough: .005, vib: .004, tuck: .06, eng: ['ogre', 1.3], r: .32, clean: 1 },
  v_yasou: { lean: .58, quick: 5.4, dive: .005, stiff: 62, soft: 11, rough: .003, vib: .002, tuck: .06, eng: ['chr', .74], r: .36, clean: 1 },
  v_yowatari: { lean: .62, quick: 6.4, dive: .0045, stiff: 78, soft: 12, rough: .003, vib: .0024, tuck: .1, eng: ['ogre', 1.24], r: .36, clean: 1 },
  b_tsubame: { vib: .0008, eng: ['sky', .82] }, b_yodaka: { eng: ['chr', 1.12] }, b_ponta: { vib: .0007, eng: ['sky', .9] }, b_yamaarashi: { rough: .009, stiff: 60, eng: ['chr', 1.3] }, b_hayabusa: { quick: 9, eng: ['mare', .86] }, b_kurogane: { quick: 4.6, vib: .0034, eng: ['ogre', 1.18] }, b_ginrou: { eng: ['chr', .92] },
  b_enrai: { quick: 5.4, rough: .008, eng: ['zero', .8] }, b_gourai: { quick: 4.2, vib: .003, eng: ['ogre', 1.32] }, b_shiden: { quick: 10, eng: ['mare', .74] }, b_hakuji: { vib: 0, eng: ['sky', 1.7] },
};
for (const k in RIDE) if (k !== 'base') RIDE[k] = { ...RIDE.base, ...RIDE[k] };

const Rig = {
  geo: {}, X: new V3(1, 0, 0), KIND: { mat: KD.cloth, cloth: KD.leather, metal: KD.metal, '*metal': KD.gloss, paint: KD.gloss, glass: KD.gloss },
  // 塗り、金属、革、ガラスの質感は、頂点ごとの種類で描きわける
  get mat() { return this._m ||= Toon.mat({}, { kd: 'v', rim: .45, refl: .5, lamp: 1.1 }); },
  basic(c, o = {}) { return new THREE.MeshBasicMaterial({ color: c, ...o }); },
  // 形を部品ごとに分けて組む。同じ車種の2台目からは使いまわす
  // code: 改造の内容（tune.js）。空なら純正のまま
  cast(id, col, code = '') { // code: 形に関わる8文字（Tune.body）
    const parts = {}, T = code && Tune.read(code), neo = id[0] === 'v' || !!T?.finish, { L: L0, piv: P0 } = T ? Tune.raw(id) : this.calls(id), piv = { ...P0 }, L = T ? Tune.dress(id, L0, T, col) : L0, fade = [];
    for (const { n, m, g, q, c, kd, z, ex } of L) {
      let k; const lit = m.startsWith('lit'); if (lit) { k = m.slice(4); if (!k) { const h = g.clone(); if (q) h.applyMatrix4(q); h.computeBoundingBox(); const b = h.boundingBox; k = b.max.z < -.4 && b.min.y > .5 && b.max.z - b.min.z < .12 ? 'head' : b.min.z > .5 && b.max.z - b.min.z < .1 && new THREE.Color(c).r > .6 && new THREE.Color(c).g < .2 ? 'tail' : 'line'; } k = 'lit:' + k; } else k = m[0] === '*' || m === 'paint' ? 'paint' : 'mech';
      const B = (parts[n] ||= {})[k] ||= new Builder(), v = B.nv || 0; B.add('g', g, q, m[0] === '*' && c === undefined ? col : c, 0, neo && !lit ? kd ?? this.KIND[m] : 0); if (T && !lit) { const p = B.parts.g; B.nv = v + p[p.length - 1].g.attributes.position.count; if ((z && T.fade) || (ex && T.burn) || kd !== undefined) fade.push([B, v, B.nv, ex ? 1 : 0, 0, z, kd]); }
    }
    const fan = T && T.fun === 3 && Funnel.piv; if (fan) for (const n in fan) piv[n] = fan[n].at; const out = []; for (const n in parts) for (const k in parts[n]) { const B = parts[n][k], g = B.geometry('g', .5), p = piv[n]; B.out = g; if (fade.length) for (const f of fade) if (f[0] === B) f[4] = g; g.translate(-p[0], -p[1], -p[2]); g.at = p; out.push({ n, k, g }); }
    if (fade.length) Tune.fade(fade, T, col); for (const { g } of out) { g.computeBoundingSphere(); g.computeBoundingBox(); } return { out, piv, neo, fan: fan && { ...fan } };
  },
  // 形の中で呼ばれた順に、部品を書きとめる。A.ex(先の一覧, 中身) で囲んだところがマフラー
  calls(id) { const L = [], piv = { body: [0, 0, 0] }, can = []; let at = 'body', ex = 0; const A = (m, g, q, c) => { L.push({ n: at, m, g, q, c: m[0] === '*' ? undefined : c, ex }); }; A.on = (n, p, f) => { const was = at; at = n; piv[n] ||= p; f(); at = was; }; A.ex = (P, f) => { can.push(...P.map(p => ({ n: at, p }))); ex = 1; f(); ex = 0; }; Car.shape[id](A); return { L, piv, can }; },
  shed(k) { const S = this.geo[k]; if (!S) return; delete this.geo[k]; for (const o of S.out) o.g.dispose(); },
  make(id, col, code = '') {
    const body = Tune.body(code), key = id + body, S = this.geo[key] ||= this.cast(id, col, body), g = new THREE.Group(), sus = new THREE.Group(), R = g.rig = { id, code, g, sus, K: RIDE[id] || RIDE.base, p: {}, lit: {}, mesh: [], on: 0, spin: 0, sa: 0, a: 0, v: 0, y: 0, vy: 0, t: rand(9), lean: 0, amp: 0, slip: 0 }; g.add(sus);
    for (const { n, k, g: q } of S.out) {
      const o = R.p[n] ||= (() => { const e = new THREE.Group(); e.position.set(...S.piv[n]); e.at = e.position.clone(); (/^(body|eng|st)$/.test(n) || n[0] === '_' ? sus : g).add(e); return e; })(), lit = k.startsWith('lit'), m = new THREE.Mesh(q, lit ? R.lit[k.slice(4)] ||= this.basic(0xffffff, { vertexColors: true }) : S.neo ? this.mat : World.mats.metal);
      m.lay = lit ? 3 : k === 'paint' ? 2 : /^(fw|rw|g\d)/.test(n) ? 1 : 0; if (!lit) m.castShadow = m.receiveShadow = true; o.add(m); R.mesh.push(m);
    }
    R.fan = S.fan; R.tick = (dt, s) => this.tick(R, dt, s); S.use = (S.use || 0) + 1; R.free = () => { if (R.gone) return; R.gone = 1; Wake.drop(R); for (const k in R.lit) R.lit[k].dispose(); if (--S.use) return; S.at = performance.now(); if (body) this.shed(key); else for (const k of Object.keys(this.geo).filter(k => !this.geo[k].use).sort((a, b) => this.geo[b].at - this.geo[a].at).slice(2)) this.shed(k); }; // 改造した形は1台ごとに違うので、使い終えたら手放す。ふつうの形は、新しい2台だけ残す
    this.tick(R, 0, {}); return g;
  },
  // s: v 速さ、st 舵（-1〜1）、th アクセル、on 動いているか、lean 車体の傾き、slip 横すべり、show 展示中
  tick(R, dt, s) {
    const K = R.K, p = R.p, v = s.v || 0, on = s.on ? 1 : 0, u = Math.abs(v); R.t += dt; const t = R.t, a = dt ? clamp((v - R.v) / dt, -30, 26) : 0; R.v = v; R.a = damp(R.a, a, 7, dt); R.was = R.on; R.on = on ? Math.min(1.6, R.on + dt) : Math.max(0, R.on - dt * 1.4); R.th = damp(R.th || 0, on ? Math.max(0, s.th || 0) : 0, 5, dt); R.amp = damp(R.amp, on ? clamp(u / 26, 0, 1) * .55 + R.th * .45 : 0, 3.4, dt); R.lean = s.lean || 0; R.slip = damp(R.slip, s.slip || 0, 5, dt);
    // 舵。速いほど小さく切る。軸は前足に沿って寝ている
    const sa = -(s.st || 0) * lerp(.42, .07, clamp(u / 14, 0, 1)) + R.slip * .8; R.sa = damp(R.sa, sa, 12, dt); const ax = R.ax ||= p.st && p.fw ? p.st.at.clone().sub(p.fw.at).setX(0).normalize() : new V3(0, 1, 0), q = R.q ||= new THREE.Quaternion(); q.setFromAxisAngle(ax, R.sa); if (p.st) p.st.quaternion.copy(q);
    R.spin = (R.spin - v * dt / (K.r || .34)) % 6283.185; const sp = R.qs ||= new THREE.Quaternion(); sp.setFromAxisAngle(this.X, R.spin); if (p.fw) p.fw.quaternion.copy(q).multiply(sp); if (p.rw) p.rw.quaternion.copy(sp);
    // 車体の沈みと前後の傾き。止まるときに前へ沈み、走りだすと後ろへ沈む
    const push = Math.abs(R.a) * -K.dive * .9 + (u > 2 ? Math.sin(t * 17.3) * Math.sin(t * 7.1) * K.rough * clamp(u / 14, 0, 1.2) : 0); R.vy += ((push - R.y) * K.stiff - R.vy * K.soft) * Math.min(dt, .04); R.y = clamp(R.y + R.vy * Math.min(dt, .04), -.09, .06); R.pt = damp(R.pt || 0, clamp(R.a * K.dive, -.12, .12), K.stiff > 60 ? 9 : 4.5, dt);
    const sh = on * K.vib * (1 + R.th * 1.6); R.sus.position.set(Math.sin(t * 71) * sh * .5, R.y + Math.sin(t * 93) * sh * .6, 0); R.sus.rotation.set(R.pt, 0, Math.sin(t * 61) * sh * .8); if (p.eng) p.eng.position.copy(p.eng.at).add(R.e ||= new V3()), R.e.set(Math.sin(t * 109) * sh * .9, Math.sin(t * 127) * sh * 1.1, 0);
    // 灯り。止めてある間は暗く、かけると順につく
    const L = R.lit, up = R.on, br = (s.th || 0) < -.1 || R.a < -6 ? 1 : 0, set = (k, n) => { if (L[k]) L[k].color.setScalar(n); }, hd = s.head === undefined ? 1 : s.head ? 1 : 0; set('line', .5 + 1.3 * smooth(.1, .9, up) + R.amp * .4); set('head', hd ? .35 + 2.3 * smooth(.15, .4, up) : .16); set('tail', .5 + smooth(.3, .7, up) * .7 + br * on * 1.8); set('core', .4 + 1.4 * smooth(.2, 1.1, up) + R.amp * 1.6);
    if (R.fan) { R.fa = (R.fa || 0) + dt * on * (6 + R.th * 26 + u * .6); for (const n in R.fan) p[n]?.quaternion.setFromAxisAngle((R.fx ||= {})[n] ||= new V3(...R.fan[n].ax), R.fa); } // 風車のファンネル
    this.own[R.id]?.(R, dt, s, set, hd);
  },
  own: {},
  // 世界の中の位置を、部品の中の座標から求める
  at(R, x, y, z, o = new V3()) { return o.set(x, y, z).applyMatrix4(R.sus.matrixWorld); },
  // ---- 走っているときのエフェクト。E: 出す先（街では FX、展示ではその場面の入れ物） ----
  fx(R, dt, E) {
    const F = this.trail[R.id]; if (dt <= 0 || (!F && !R.code && !WAKE[R.id])) return; R.g.updateMatrixWorld(true); F?.(R, dt, E, Math.abs(R.v), R.g.rotation.y); if (R.code) Tune.fire(R, dt, E); Wake.run(R, dt);
  },
  trail: {},
  // 流れる光の跡。前のコマの位置と結ぶ
  line(R, k, x, y, z, E, col, w, life) { if (Tune.plain(R)) return; const p = this.at(R, x, y, z), L = R.tr ||= {}, o = L[k]; if (o && o.distanceToSquared(p) < 9 && o.distanceToSquared(p) > .0004) E.streak.push({ k: 2, a: o, b: p, t: 0, life, col, w }); if (!o || o.distanceToSquared(p) > .0004) L[k] = p; },
  spray(E, p, c, s, life, v, o = {}) { E.glow.emit({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, r: c[0], gC: c[1], b: c[2], a: .8, s0: s, s1: s * .3, life, fin: 60, wind: 0, drag: 1.5, ...o }); },
  back(R, k, r = .3) { const y = R.g.rotation.y; return new V3(Math.sin(y) * k + rand(-r, r), rand(-r, r), Math.cos(y) * k + rand(-r, r)); },
  // 残像。少し前の姿を、光だけで重ねる
  ghost(R, dt, on, col, n = 3, gap = .045) {
    if (Tune.plain(R)) on = 0; if (!R.g.parent || Gfx.lite) return; const G0 = R.gh ||= (() => { const M = this.basic(col, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }), src = R.mesh.filter(m => m.lay === 2 && m.parent === R.p.body); return { h: [], t: 0, L: Array.from({ length: n }, (_, i) => { const m = M.clone(), o = new THREE.Mesh(src[0].geometry, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 4; o.visible = false; return o; }) }; })();
    if (on > .02) { const b = R.p.body; b.updateWorldMatrix(true, false); if ((G0.t -= dt) <= 0) { G0.t = gap; G0.h.unshift(b.matrixWorld.clone()); G0.h.length = Math.min(G0.h.length, n + 1); } } else G0.h.length = 0;
    G0.L.forEach((o, i) => { const m = G0.h[i + 1]; o.visible = !!m; if (!m) return; if (o.parent !== R.g.parent) R.g.parent.add(o); o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; o.material.opacity = on * .2 * (1 - i / n); });
  },
  drop(R) { Wake.drop(R); for (const o of R?.gh?.L || []) { o.removeFromParent(); o.material.dispose(); } if (R) R.gh = null; },
};
{ const make = Car.make; Car.make = function (id, col, code) { return CARS[id].two ? Rig.make(id, col, code) : make.call(this, id, col); }; }

// ---- エンジン音。1秒ぶんの波をつなぎ目なしで繰り返し、速さに合わせて高さを変える ----
const Motor = {
  // [繰り返す音, かかる音, 音量, 止まっているときの高さ, 全開のときの高さ]
  TONE: { sky: [.1, .8, 2.1], ogre: [.34, .62, 1.75], chr: [.24, .7, 2], zen: [.2, .8, 1.5], mare: [.17, .72, 2.3], zero: [.26, .7, 1.95], tri: [.2, .7, 2] },
  now: null,
  loop(k) {
    const S = Sound, n = 'eg_' + k; if (S.buf[n]) return; const T = 6.283185, saw = p => { p %= 1; return 2 * p - 1; }, fire = (t, f, d) => Math.exp(-(t * f % 1) * d); let l = 0, m = 0; const ns = c => (l += c * (Math.random() * 2 - 1 - l));
    const W = {
      sky: t => Math.sin(T * 84 * t) * .4 + Math.sin(T * 168 * t) * .16 + fire(t, 42, 7) * ns(.4) * .9 + Math.sin(T * 1260 * t + Math.sin(T * 42 * t)) * .03,
      ogre: t => { const a = fire(t, 14, 6), b = fire(t + .029, 14, 7); return Math.tanh((Math.sin(T * 42 * t) * (a * 1.3 + b) + Math.sin(T * 28 * t) * .5 + ns(.12) * (a + b * .8) * 3.4 + Math.sin(T * 84 * t) * a * .5) * 1.5) * .8; },
      chr: t => { const a = fire(t, 27, 5), b = fire(t + .0185, 27, 5.5); return Math.tanh((Math.sin(T * 81 * t) * a + Math.sin(T * 108 * t) * b * .8 + ns(.22) * (a + b) * 1.3 + Math.sin(T * 1026 * t) * a * .09 + Math.sin(T * 54 * t) * .35) * 1.4) * .75; },
      zen: t => Math.sin(T * 55 * t) * .5 + Math.sin(T * 82 * t) * .22 + Math.sin(T * 110 * t + Math.sin(T * 3 * t) * 1.6) * .3 + Math.sin(T * 440 * t + Math.sin(T * 2 * t) * 4) * .05,
      zenhi: t => Math.sin(T * 880 * t + Math.sin(T * 9 * t) * 5) * .2 + Math.sin(T * 1320 * t + Math.sin(T * 7 * t) * 6) * .13 + Math.sin(T * 1764 * t) * .06,
      mare: t => { const v = saw(116 * t) * .4 + saw(232 * t + .3) * .3 + saw(349 * t) * .16; m += .42 * (v - m); return Math.tanh((m * 1.7 + Math.sin(T * 1392 * t + Math.sin(T * 116 * t) * 3) * .13 + ns(.5) * fire(t, 58, 5) * .4) * 1.3) * .7; },
      zero: t => { const a = fire(t, 30, 4.5), b = fire(t + .0125, 30, 6); return Math.tanh((Math.sin(T * 60 * t) * a * 1.1 + Math.sin(T * 90 * t) * b + Math.sin(T * 150 * t) * a * .5 + ns(.18) * (a + b) * 1.7) * 1.5) * .8; },
      tri: t => Math.tanh((Math.sin(T * 62 * t) * .7 + saw(93 * t) * .3 + ns(.2) * fire(t, 31, 5) * 1.5) * 1.3) * .7,
    }[k]; const c = S.ctx, sr = c.sampleRate, N = sr, X = 1200, d0 = new Float32Array(N + X); for (let i = 0; i < N + X; i++) d0[i] = W(i / sr); const b = c.createBuffer(1, N, sr), d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = i < X ? lerp(d0[N + i], d0[i], i / X) : d0[i]; S.buf[n] = [b];
  },
  // かかる音、止まる音、吹かす音
  one(k) {
    const S = Sound; if (S.buf['ig_' + k]) return; const T = 6.283185, click = (q, f, d) => q < 0 ? 0 : (Math.sin(q * f * T) * .6 + (Math.random() * 2 - 1) * .5) * Math.exp(-q * d), G = (n, d, f) => S.gen(n, d, f);
    ({
      sky: () => G('ig_sky', .9, sr => { let p = 0, l = 0; return t => { p += T * (60 + 150 * smooth(.12, .7, t)) / sr; l += .3 * (Math.random() * 2 - 1 - l); return click(t, 1800, 90) * .3 + [0, .11, .22].reduce((a, w, i) => a + (t < w ? 0 : Math.sin((t - w) * (880 + i * 330) * T) * Math.exp(-(t - w) * 18) * .12), 0) + Math.sin(p) * .3 * smooth(.1, .4, t) * Math.exp(-Math.max(0, t - .5) * 6) + l * .3 * Math.exp(-t * 5); }; }),
      ogre: () => G('ig_ogre', 2.3, sr => { let p = 0, l = 0; return t => { l += .12 * (Math.random() * 2 - 1 - l); const cr = t < 1.05 ? Math.abs(Math.sin(t * 6 * Math.PI)) * smooth(.3, .4, t) : 0, q = t - 1.08; p += T * (24 + (q > 0 ? 34 * Math.exp(-q * 2.2) : 14)) / sr; return Math.tanh((click(t, 420, 34) + click(t - .14, 260, 26) + click(t - .3, 900, 60) * .7) * .9 + (l * 2.6 + Math.sin(t * 190 * T) * .16) * cr + (q > 0 ? (Math.sin(p) * 1.4 + l * 3.6 * Math.exp(-(q * 12 % 1) * 5)) * Math.exp(-q * 1.7) : 0)) * .85; }; }),
      chr: () => G('ig_chr', 1.7, sr => { let p = 0, l = 0; return t => { l += .2 * (Math.random() * 2 - 1 - l); const q = t - .62; p += T * (40 + (q > 0 ? 70 * Math.exp(-q * 3) : 0)) / sr; return Math.tanh((click(t, 2400, 40) * .5 + click(t - .1, 3100, 50) * .4) + (t > .18 && t < .62 ? Math.sin(t * 9 * T * 2) * l * 1.8 + Math.sin(t * 620 * T) * .06 : 0) + (q > 0 ? (Math.sin(p) + Math.sin(p * 2) * .4 + l * 2 * Math.exp(-(q * 27 % 1) * 5)) * Math.exp(-q * 2.4) + Math.sin(q * 1480 * T) * Math.exp(-q * 14) * .15 : 0)) * .75; }; }),
      zen: () => { G('ig_zen', 2.4, sr => { let p = 0, p2 = 0; return t => { const k = smooth(0, 1.9, t); p += T * (34 + 90 * k * k) / sr; p2 += T * (180 + 1100 * k * k) / sr; return (Math.sin(p) * .55 + Math.sin(p * 1.5) * .2) * Math.min(1, t * 3) * Math.min(1, (2.4 - t) * 2.5) + Math.sin(p2 + Math.sin(t * 40) * 1.5) * .12 * k * Math.min(1, (2.4 - t) * 3) + (t > 1.5 ? Math.sin((t - 1.5) * 1976 * T) * Math.exp(-(t - 1.5) * 6) * .14 : 0); }; });
        G('zenUp', 1.1, sr => { let p = 0, l = 0; return t => { p += T * (300 + 1500 * t) / sr; l += .4 * (Math.random() * 2 - 1 - l); return (Math.sin(p) * .22 + l * .3) * Math.sin(Math.min(1, t / 1.1) * Math.PI); }; }); G('zenDn', 1.5, sr => { let p = 0; return t => { p += T * (1300 * Math.exp(-t * 2.6) + 50) / sr; return Math.sin(p + Math.sin(t * 60)) * .3 * Math.exp(-t * 1.9) * Math.min(1, t * 30); }; }); },
      mare: () => G('ig_mare', 1.2, sr => { let p = 0, l = 0; return t => { l += .5 * (Math.random() * 2 - 1 - l); const q = t - .2; p += (q > 0 ? 116 + 420 * Math.exp(-q * 4) * smooth(0, .1, q) : 60) / sr; return Math.tanh(click(t, 5200, 70) * .5 + (q > 0 ? ((p % 1) * 2 - 1) * .7 * Math.exp(-q * 2.8) + Math.sin(p * T * 6) * .2 * Math.exp(-q * 5) + l * .5 * Math.exp(-q * 12) : 0)) * .65; }; }),
      zero: () => G('ig_zero', 1.5, sr => { let p = 0, l = 0; return t => { l += .16 * (Math.random() * 2 - 1 - l); const q = t - .42; p += T * (38 + (q > 0 ? 120 * Math.exp(-q * 3) * smooth(0, .08, q) : 0)) / sr; return Math.tanh(click(t, 1400, 50) * .5 + (t > .12 && t < .42 ? l * 1.7 * Math.abs(Math.sin(t * 60)) : 0) + (q > 0 ? (Math.sin(p) * 1.2 + l * 3 * Math.exp(-(q * 30 % 1) * 4)) * Math.exp(-q * 2.2) : 0)) * .8; }; }),
      tri: () => G('ig_tri', 1.2, sr => { let p = 0, l = 0; return t => { l += .2 * (Math.random() * 2 - 1 - l); p += T * (50 + 90 * Math.exp(-t * 4)) / sr; return Math.tanh(Math.sin(p) + l * 2) * Math.exp(-t * 2.6) * .7; }; }),
    })[k]?.();
  },
  need(id) { if (!Sound.ctx) return null; const [k, r] = (RIDE[id] || RIDE.base).eng; this.loop(k); this.one(k); if (k === 'zen') this.loop('zenhi'); return [k, r]; },
  // かける。quiet: かかる音を鳴らさない
  start(id, quiet, vol = 1) { this.stop(); const q = this.need(id), c = Sound.ctx; if (!q || c.state !== 'running') return false; const [k, r0] = q, X = Tune.sound(id), r = r0 * X[0], mk = n => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = Sound.buf['eg_' + n][0]; s.loop = true; g.gain.value = 0; s.connect(g).connect(Sound.master); s.start(); return { s, g }; }; vol *= X[1]; this.now = { id, k, r, vol, a: mk(k), b: k === 'zen' ? mk('zenhi') : null, t0: c.currentTime + (quiet ? 0 : { ogre: 1, zen: .9, chr: .55, zero: .4 }[k] || .2) }; if (!quiet) Sound.play('ig_' + k, { vol: .75 * vol, rate: r }); this.set(0, 0); return true; },
  // amp: 回転の高さ 0〜1、th: アクセル
  set(amp, th = 0) { const m = this.now, c = Sound.ctx; if (!m || !c) return; const [v, lo, hi] = this.TONE[m.k], T = c.currentTime, on = T >= m.t0 ? 1 : 0; m.a.s.playbackRate.setTargetAtTime(lerp(lo, hi, amp) * m.r, T, .07); m.a.g.gain.setTargetAtTime(on * v * m.vol * (.62 + amp * .5 + th * .22), T, .09); if (m.b) { m.b.s.playbackRate.setTargetAtTime(.6 + amp * .9, T, .12); m.b.g.gain.setTargetAtTime(on * m.vol * amp * amp * .16, T, .15); } if (m.k === 'zen') { if (th > .6 && !m.up && amp < .7) { m.up = 1; Sound.play('zenUp', { vol: .4 * m.vol }); } else if (th <= .05 && m.up) { m.up = 0; if (amp > .3) Sound.play('zenDn', { vol: .4 * m.vol }); } } },
  hush() { const m = this.now, c = Sound.ctx; if (!m) return; for (const o of [m.a, m.b]) o?.g.gain.setTargetAtTime(0, c.currentTime, .08); },
  stop() { const m = this.now, c = Sound.ctx; this.now = null; if (!m) return; if (m.k === 'zen' && m.vol) Sound.play('zenDn', { vol: .35 * m.vol }); for (const o of [m.a, m.b]) if (o) { o.g.gain.setTargetAtTime(0, c.currentTime, .1); o.s.stop(c.currentTime + .7); } },
};
