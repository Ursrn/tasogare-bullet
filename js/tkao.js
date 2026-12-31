// 街の女の子の顔と髪。目と口の描き方、髪の束の作り方はミナト（minato.js の MiHead）を使い、色、目の形、輪郭、髪型を1人ずつ変える
// 色と形は値で渡すので、何人いても絵を描くしくみは1つで済む
const TKao = {
  // 描き方の文字を、ミナトの決まった色から、人ごとの値へ置きかえる
  swap(s, L) { for (const [a, b] of L) { if (!s.includes(a)) console.warn('tkao', a); s = s.replaceAll(a, b); } return s; },
  get paint() {
    return this.P ||= this.swap(MiHead.PAINT, [['const float EX=.0448,EW=.0262,EY=.0975;', 'float EX=.0448+tE.x,EW=.0262*tE.y,EY=.0975+tF.x;'], ['float U0=.0196*', 'float U0=.0196*tE.z*'], ['L0=-.0180*', 'L0=-.0180*tE.z*'], ['-.0072*t*smoothstep(-.6,1.,t)', '+(tE.w-.0072)*t*smoothstep(-.6,1.,t)'], ['-.0056*t*smoothstep(-.6,1.,t)', '+(tE.w*.85-.0056)*t*smoothstep(-.6,1.,t)'], ['.0094*o-', '(.0094*tE.z+tE.w*.74)*o-'], ['vec2(.0164,.0190)*mP', 'vec2(.0164,.0190)*tE.z*mP'],
      ['vec3(.065,.42,.49)', 'tI'], ['vec3(.010,.115,.17)', '(tI*.22)'], ['vec3(.20,.74,.74)', '(mix(tI,vec3(1.),.24)*1.25)'], ['vec3(.62,1.,.95)', '(mix(tI,vec3(1.),.60)*1.15)'], ['vec3(.012,.10,.15)', '(tI*.18)'], ['vec3(.008,.075,.115)', '(tI*.12)'], ['vec3(.10,.50,.56)', '(tI*1.2)'], ['vec3(1.2,1.35,1.35)', 'vec3(1.35)'], ['vec3(.050,.255,.300)', '(tC*.55)'], ['y0=.1350+mB.x', 'y0=.1350+tF.y+mB.x'], ['T=mix(.0024,.0012,t)', 'T=tF.z*mix(.0024,.0012,t)']]);
  },
  get hpaint() { return this.HP; },
  U(f) {
    const c = h => ({ value: new THREE.Color(h) }), e = f.eye || [0, 1, 1, 0], b = f.brow || [0, 0, 1];
    return { ...MiHead.U(), hL: { value: new V3() }, hT: { value: 0 }, tI: c(f.iris), tC: c(f.hair), tT: c(f.tip || f.hair), tK: { value: f.tip ? f.tk ?? .8 : 0 }, tE: { value: new THREE.Vector4(...e) }, tF: { value: new THREE.Vector4(...b, 0) } };
  },
  skin(U, col) { return Toon.mat({}, { flat: 0, rim: .25, lamp: .4, last: MiHead.LAST, kd: -1, key: 'tkf', vertexColors: false, color: col, uniforms: U, vary: MiHead.SK + 'uniform vec3 tI,tC;uniform vec4 tE,tF;', extra: this.paint, vs: ['attribute vec3 kp;varying vec3 kP;varying vec3 kN;varying float kX;', 'kP=kp;kN=normal;{vec3 kc=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-vec3(0.,.08,.06);kX=kc.x/length(kc);}'] }); },
  hairMat(U) {
    // ミナトの髪の描き方を借り、青緑の色だけを人ごとの色にする
    let o; const mat = Toon.mat; try { Toon.mat = (a, q) => (o = q, null); MiHead.hairMat({}); } finally { Toon.mat = mat; }
    this.HP ||= this.swap(o.extra, [['vec3 A=vec3(.045,.355,.375),D=vec3(.018,.175,.215),B=vec3(.17,.63,.62);', 'float tq=smoothstep(.42,1.,v)*tK*step(k,2.5)*step(.5,k);vec3 A=mix(tC,tT,tq),D=A*vec3(.40,.40,.52),B=mix(A,vec3(1.),.36)*1.10;'], ['vec3(.010,.10,.135)', '(tC*.20)']]);
    return Toon.mat({}, { ...o, key: 'tkh', last: MiHead.LAST, uniforms: U, vary: o.vary + 'uniform vec3 tC,tT;uniform float tK;', extra: this.HP });
  },
  // 輪郭。g: jw あご幅、ck ほお、ch あごの長さ（＋で長い）、cw あご先の幅、w 全体の幅
  face(g = {}) {
    const id = JSON.stringify(g), G = this.G ||= {}; if (G[id]) return G[id]; const s = MiHead.face(), A = s.attributes.position, n = A.count, P = [], K = [], N = [...s.attributes.normal.array], I = [...s.index.array], q = k => g[k] || 0;
    for (let i = 0; i < n; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), fr = smooth(-.03, .03, z), X = Math.abs(x); let ax = X * (1 + q('w') + fr * (q('jw') * smooth(.090, .035, y) + q('ck') * Math.exp(-(((y - .070) / .024) ** 2)) + q('cw') * smooth(.034, .004, y))); K.push(x, y, z); P.push(Math.sign(x) * ax, y - q('ch') * smooth(.055, 0, y) * fr, z); }
    // 首
    const b = n, nu = 24, L = [[.030, .0340, -.014], [.004, .0335, -.013], [-.025, .0335, -.013], [-.055, .0350, -.014], [-.085, .0400, -.016]]; L.forEach(([y, r, z0], j) => { for (let i = 0; i <= nu; i++) { const t = i / nu * 6.2832; P.push(Math.sin(t) * r, y, z0 + Math.cos(t) * r); K.push(Math.sin(t) * r, -.05, -.1); N.push(Math.sin(t), 0, Math.cos(t)); if (j < L.length - 1 && i < nu) { const a = b + j * (nu + 1) + i, d = a + nu + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } } });
    return G[id] = Kao.geo(P, N, I, { kp: [K, 3] });
  },
  // 頭の面から離れて垂れる束。c: 通る点、w: 半分の幅、ax: 房のまん中を返す式（向きを決める）
  tail(H, c, w, ax, o = {}) {
    const n = o.n || 20, m = 5, cu = new THREE.CatmullRomCurve3(c, false, 'centripetal'), b0 = H.P.length / 3, id = H.id++, rnd = (id * .618) % 1, T = new V3(), S = new V3(), p = new V3(), r = new V3();
    for (let j = 0; j <= n; j++) { const v = j / n, W = w * lerp(o.r ?? .5, 1, smooth(0, .3, v)) * Math.pow(Math.max(0, 1 - v ** (o.e || 2.4)), .9); cu.getPoint(v, p); cu.getTangent(v, T); r.copy(p).sub(ax(v)); r.addScaledVector(T, -r.dot(T)).normalize(); S.crossVectors(T, r).normalize(); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, k = W * (o.fl ?? .42) * (1 - u * u); H.P.push(p.x + S.x * u * W + r.x * k, p.y + S.y * u * W + r.y * k, p.z + S.z * u * W + r.z * k); const q = new V3().copy(r).addScaledVector(S, u * .75).normalize(); H.N.push(q.x, q.y, q.z); H.a.push(u, v, rnd, 2); H.s.push(v ** 1.6 * (o.sw ?? 1.2), id * 1.7); } }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = b0 + j * (m + 1) + i, d = a + m + 1; H.I.push(a, a + 1, d + 1, a, d + 1, d); }
  },
  // 頭の面に沿って流れる束。c: [横の角度, 高さ, 浮き]、w: 半分の幅
  flow(H, c, w, o = {}) { const cu = new THREE.CatmullRomCurve3(c.map(q => new V3(...q)), false, 'centripetal'), q = new V3(), P = Array.from({ length: 9 }, (_, i) => { cu.getPoint(i / 8, q); return MiHead.hull(q.x, q.y, q.z, new V3()); }); this.tail(H, P, w, () => new V3(0, .125, -.02), { e: 6, r: .8, n: 16, sw: .02, fl: .22, ...o }); },
  STY: {
    // 地の髪
    base(T, lo = 1.69, up = .78) { const { H } = T, nu = 48, nv = 16, b = H.P.length / 3, p = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), h = i / nv * lerp(up, lo, smooth(.75, 1.25, a)); MiHead.hull(t, h, h < .12 ? .004 : -.003, p); H.P.push(p.x, p.y, p.z); p.y = (p.y - .13) * .8; p.normalize(); H.N.push(p.x, p.y, p.z); H.a.push(((k * .37) % 1) * 1.6 - .8, i / nv * .8, .3, 3); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + nu + 2, q + 1, q, q + nu + 1, q + nu + 2); } } },
    bang(T, L) { for (const [t, h, w, dx, o, e] of L) T.lk([[t * .9, .03, .003], [t * .97, .50, .006 + o], [t, .82, .005 + o], [t + dx * .35, lerp(.82, h, .6), .001 + o], [t + dx, h, -.007 + o]], w, { e, r: .85, tk: .0062, n: 20, sw: .55, kd: 0 }); },
    // 高い所で結んだ二つ結び。丸い髪留め、頭のてっぺんの1本
    twin(T) {
      const { H, lk, j } = T; this.STY.base(T, 1.62); const tt = 1.98, th = .56, c = MiHead.hull(tt, th, .004, new V3());
      for (const s of [1, -1]) {
        for (const [t, h, o, w] of [[.30, .06, .006, .020], [.62, .10, .006, .022], [2.90, .10, .008, .022], [3.02, .26, .008, .022], [3.08, .46, .008, .022], [3.10, .66, .008, .022], [3.10, .86, .008, .022], [3.10, 1.06, .007, .022], [3.08, 1.26, .005, .022], [3.02, 1.46, .003, .022], [2.80, 1.58, .002, .021], [2.52, 1.61, .002, .020], [2.24, 1.62, .002, .019], [1.96, 1.61, .002, .018], [1.70, 1.57, .002, .018], [1.48, 1.44, .003, .018], [1.30, 1.16, .003, .018]]) this.flow(H, [[s * t, h, o - .006], [s * lerp(t, tt, .30), lerp(h, th, .26), o + .003], [s * lerp(t, tt, .68), lerp(h, th, .66), o + .005], [s * lerp(t, tt, .97), lerp(h, th, .97), .006]], w);
        const q = (x, y, z) => new V3(s * (c.x + x), c.y + y, c.z + z), A = [q(-.004, 0, 0), q(.028, .026, -.006), q(.062, .008, -.004), q(.082, -.050, .004), q(.082, -.130, .012), q(.070, -.210, .018), q(.074, -.275, .022)], ax = new THREE.CatmullRomCurve3(A, false, 'centripetal'), R = Kao.sp([0, .006, .10, .015, .30, .031, .50, .038, .70, .035, .88, .023, 1, .013]);
        const F = Array.from({ length: 8 }, (_, i) => { const v = i / 7, t = ax.getTangent(v), x = new V3(0, 0, 1).addScaledVector(t, -t.z).normalize(); return [ax.getPoint(v), x, new V3().crossVectors(t, x), v]; });
        for (const [n, k, w, a0] of [[11, 1, .0195, 0], [8, .55, .0195, .3]]) for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, l = 1 - Math.abs(Math.sin(i * 2.4)) * .12, tw = .5 + j(.15); this.tail(H, F.map(([p, x, y, v]) => { const r = R(v) * k * (1 + j(.05)), b = a + v * tw, o = new V3().copy(p).addScaledVector(x, Math.cos(b) * r).addScaledVector(y, Math.sin(b) * r); if (v > .8) { o.x += s * (v - .8) * (.10 + j(.10)); o.y += (1 - l) * .22 * (v - .6); } return o; }), w, v => ax.getPoint(v), { e: 2.6, n: 22 }); }
      }
      // 耳の前に垂らす髪
      for (const s of [1, -1]) { lk([[s * 1.02, .10, .004], [s * 1.08, .60, .009], [s * 1.10, 1.0, .007], [s * 1.10, 1.45, .002], [s * 1.04, 1.92, -.008]], .120, { e: 2.6, tk: .0068, n: 20, sw: .7, kd: 1 }); lk([[s * .90, .12, .004], [s * .95, .60, .011], [s * .97, .95, .007], [s * .985, 1.28, .001], [s * .965, 1.52, -.005]], .080, { e: 2.1, tk: .005, n: 15, sw: .6, kd: 1 }); }
      this.STY.bang.call(this, T, [[-.80, 1.30, .165, .04, .001, 2.1], [.82, 1.30, .165, -.04, .001, 2.1], [-.52, 1.215, .215, .02, .005, 2.3], [.54, 1.215, .215, -.02, .005, 2.3], [-.22, 1.185, .215, .015, .008, 2.4], [.24, 1.185, .215, -.015, .008, 2.4], [.01, 1.235, .150, .00, .011, 2.0], [-.68, 1.10, .13, .02, .003, 2], [.69, 1.10, .13, -.02, .003, 2], [-.37, 1.05, .10, .03, .004, 1.8], [.39, 1.05, .10, -.03, .004, 1.8]]);
      const t = MiHead.hull(0, 0, .002, new V3()), z = [[0, -.004, 0], [.006, .026, .006], [.022, .046, .016], [.044, .044, .026], [.052, .030, .032]].map(q => new V3(t.x + q[0], t.y + q[1], t.z + q[2])); this.tail(H, z, .0072, v => new V3(.03, t.y - .02, t.z), { e: 2.2, n: 14, r: .8, sw: .25 });
      T.tie = [1, -1].map(s => new V3(s * (c.x + .010), c.y + .009, c.z - .002));
    },
  },
  hair(k) {
    const G = this.HG ||= {}; if (G[k]) return G[k]; MiHead.init(); const H = { P: [], N: [], I: [], a: [], s: [], id: 1 }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41 + k.length), T = { H, R, j: q => (R() - .5) * 2 * q, lk: (...a) => MiHead.lock(H, ...a) }; this.STY[k].call(this, T); const g = Kao.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] }); g.userData.tie = T.tie; return G[k] = g;
  },
  // 頭を付け替える。p: 人、n: 見た目の表。n.f.t が顔の表
  on(p, n) {
    const f = n.f.t, U = p.mU = this.U(f), hd = p.head, g = this.hair(f.cut); for (const o of [...hd.children]) hd.remove(o); const a = new THREE.Mesh(this.face(f.g), this.skin(U, n.skin)), b = new THREE.Mesh(g, this.hairMat(U)); for (const m of [a, b]) { m.frustumCulled = false; m.receiveShadow = true; m.material.userData.hero = 1; hd.add(m); } b.castShadow = true;
    if (g.userData.tie && f.tie) { const q = new Builder(); for (const c of g.userData.tie) { const s = Math.sign(c.x); q.add('m', new THREE.SphereGeometry(.0155, 16, 12), xf(c.x + s * .002, c.y + .013, c.z + .012), f.tie, 0, KD.gloss); q.add('m', new THREE.SphereGeometry(.0155, 16, 12), xf(c.x + s * .004, c.y - .006, c.z + .016), f.tie, 0, KD.gloss); } const m = new THREE.Mesh(q.geometry('m', 1), Toon.mat({}, { key: 'umb' })); m.frustumCulled = false; hd.add(m); }
    hd.scale.setScalar(f.k || 1.12); hd.position.set(0, .030, .010); p.moods = Object.fromEntries(Object.entries(MiHead.MOOD).map(([k, v]) => [k, { ...v, ...(k === 'n' ? f.n : 0), ...(f.m?.[k] || 0) }])); p.pf = { visible: false, scale: { set() {} }, position: { set() {} } }; p.eb = 1; p.nb1 = 2; p.gz = new THREE.Vector2(); p.gt = new THREE.Vector2(); p.ng = 1; p.hv = new V3(); p.hp = new V3(); p.ht = -1; Object.assign(p, this.F);
  },
  mood(p, k, open) { const M = MiHead.MOOD; MiHead.MOOD = p.moods; try { MiWear.face(p, k, open); } finally { MiHead.MOOD = M; } p.pf.visible = false; },
  F: {
    feel() { this.eb = 1; TKao.mood(this, 9, 0); },
    blinking(dt, open = 0) {
      if ((this.nb1 -= dt) < 0) { this.eb = 0; this.nb1 = Math.random() < .2 ? .24 : rand(2, 5); } this.eb = Math.min(1, this.eb + dt / .19); if ((this.ng -= dt) < 0) { this.ng = rand(.9, 3.2); this.gt.set((Math.random() - .5) * .9, (Math.random() - .5) * .4); if (Math.random() < .6 || this.say) this.gt.set(0, 0); } this.gz.lerp(this.gt, 1 - Math.exp(-24 * dt)); const m = this.mood; if (this.scare > 0) this.mood = 'surprise'; TKao.mood(this, 13 * dt, open); this.mood = m; const f = this.face; this.face = this.head; MiWear.sway(this, dt); this.face = f;
    },
  },
};
