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
    return { ...MiHead.U(), hL: { value: new V3() }, hT: { value: 0 }, tI: c(f.iris), tC: c(f.hair), tT: c(f.tip || f.hair), tK: { value: f.tip ? f.tk ?? .8 : 0 }, tE: { value: new THREE.Vector4(...e) }, tF: { value: new THREE.Vector4(...b, 0) }, tH: { value: new V3(...(f.sh || [3.1, 0, .0115])) } };
  },
  skin(U, col) { return Toon.mat({}, { flat: 0, rim: .25, lamp: .4, last: MiHead.LAST, kd: -1, key: 'tkf', vertexColors: false, color: col, uniforms: U, vary: MiHead.SK + 'uniform vec3 tI,tC;uniform vec4 tE,tF;', extra: this.paint, vs: ['attribute vec3 kp;varying vec3 kP;varying vec3 kN;varying float kX;', 'kP=kp;kN=normal;{vec3 kc=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-vec3(0.,.08,.06);kX=kc.x/length(kc);}'] }); },
  hairMat(U) {
    // ミナトの髪の描き方を借り、青緑の色だけを人ごとの色にする
    let o; const mat = Toon.mat; try { Toon.mat = (a, q) => (o = q, null); MiHead.hairMat({}); } finally { Toon.mat = mat; }
    this.HP ||= this.swap(o.extra, [['vec3 A=vec3(.045,.355,.375),D=vec3(.018,.175,.215),B=vec3(.17,.63,.62);', 'float tq=smoothstep(.42,1.,v)*tK*step(k,2.5)*step(.5,k);vec3 A=mix(tC,tT,tq),D=A*vec3(.40,.40,.52),B=mix(A,vec3(1.),mix(.10,.36,smoothstep(.0,.16,dot(tC,vec3(.33)))))*1.10;'], ['vec3(.010,.10,.135)', '(tC*.20)'], ['zz=abs(fract(th*3.1+', 'zz=abs(fract(th*tH.x+'], ['y=hP.y-.0115*zz', 'y=hP.y+tH.y-tH.z*zz']]);
    return Toon.mat({}, { ...o, key: 'tkh', last: MiHead.LAST, uniforms: U, vary: o.vary + 'uniform vec3 tC,tT,tH;uniform float tK;', extra: this.HP });
  },
  // 輪郭。g: jw あご幅、ck ほお、ch あごの長さ（＋で長い）、cw あご先の幅、w 全体の幅
  face(g = {}, lo = 0) {
    const id = lo + JSON.stringify(g), G = this.G ||= {}; if (G[id]) return G[id]; const s = MiHead.face(lo), A = s.attributes.position, n = A.count, P = [], K = [], N = [...s.attributes.normal.array], I = [...s.index.array], q = k => g[k] || 0;
    for (let i = 0; i < n; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), fr = smooth(-.03, .03, z), X = Math.abs(x); let ax = X * (1 + q('w') + fr * (q('jw') * smooth(.090, .035, y) + q('ck') * Math.exp(-(((y - .070) / .024) ** 2)) + q('cw') * smooth(.034, .004, y))); K.push(x, y, z); P.push(Math.sign(x) * ax, y - q('ch') * smooth(.055, 0, y) * fr, z); }
    // 首
    const b = n, nu = lo ? 9 : 24, L = [[.030, .0340, -.014], [.004, .0335, -.013], [-.025, .0335, -.013], [-.055, .0350, -.014], [-.085, .0400, -.016]]; L.forEach(([y, r, z0], j) => { for (let i = 0; i <= nu; i++) { const t = i / nu * 6.2832; P.push(Math.sin(t) * r, y, z0 + Math.cos(t) * r); K.push(Math.sin(t) * r, -.05, -.1); N.push(Math.sin(t), 0, Math.cos(t)); if (j < L.length - 1 && i < nu) { const a = b + j * (nu + 1) + i, d = a + nu + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } } });
    return G[id] = Kao.geo(P, N, I, { kp: [K, 3] });
  },
  // 頭の面から離れて垂れる束。c: 通る点、w: 半分の幅、ax: 房のまん中を返す式（向きを決める）
  tail(H, c, w, ax, o = {}) {
    const n = H.lo ? Math.ceil((o.n || 20) * .3) : o.n || 20, m = H.lo ? 2 : 5, cu = new THREE.CatmullRomCurve3(c, false, 'centripetal'), b0 = H.P.length / 3, id = H.id++, rnd = (id * .618) % 1, T = new V3(), S = new V3(), p = new V3(), r = new V3();
    for (let j = 0; j <= n; j++) { const v = j / n, W = w * lerp(o.r ?? .5, 1, smooth(0, .3, v)) * Math.pow(Math.max(0, 1 - v ** (o.e || 2.4)), .9); cu.getPoint(v, p); cu.getTangent(v, T); r.copy(p).sub(ax(v)); r.addScaledVector(T, -r.dot(T)).normalize(); S.crossVectors(T, r).normalize(); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, k = W * (o.fl ?? .42) * (1 - u * u); H.P.push(p.x + S.x * u * W + r.x * k, p.y + S.y * u * W + r.y * k, p.z + S.z * u * W + r.z * k); const q = new V3().copy(r).addScaledVector(S, u * .75).normalize(); H.N.push(q.x, q.y, q.z); H.a.push(u, v, rnd, 2); H.s.push(v ** 1.6 * (o.sw ?? 1.2), id * 1.7); } }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = b0 + j * (m + 1) + i, d = a + m + 1; H.I.push(a, a + 1, d + 1, a, d + 1, d); }
  },
  // 頭の面に沿って流れる束。c: [横の角度, 高さ, 浮き]、w: 半分の幅
  flow(H, c, w, o = {}) { const cu = new THREE.CatmullRomCurve3(c.map(q => new V3(...q)), false, 'centripetal'), q = new V3(), P = Array.from({ length: 9 }, (_, i) => { cu.getPoint(i / 8, q); return MiHead.hull(q.x, q.y, q.z, new V3()); }); this.tail(H, P, w, () => new V3(0, .125, -.02), { e: 6, r: .8, n: 16, sw: .02, fl: .22, ...o }); },
  STY: {
    // 地の髪
    base(T, lo = 1.69, up = .78) { const { H } = T, nu = H.lo ? 16 : 48, nv = H.lo ? 6 : 16, b = H.P.length / 3, p = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), h = i / nv * lerp(up, lo, smooth(.75, 1.25, a)); MiHead.hull(t, h, h < .12 ? .004 : -.003, p); H.P.push(p.x, p.y, p.z); p.y = (p.y - .13) * .8; p.normalize(); H.N.push(p.x, p.y, p.z); H.a.push(((k * .37) % 1) * 1.6 - .8, i / nv * .8, .3, 3); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + nu + 2, q + 1, q, q + nu + 1, q + nu + 2); } } },
    bang(T, L) { for (const [t, h, w, dx, o, e] of L) T.lk([[t * .9, .03, .003], [t * .97, .50, .006 + o], [t, .82, .005 + o], [t + dx * .35, lerp(.82, h, .6), .001 + o], [t + dx, h, -.007 + o]], w, { e, r: .85, tk: .0062, n: 20, sw: .55, kd: 0 }); },
    // 前髪 a まっすぐ、b 横に流す、c まん中で分ける、d すき間のある軽い前髪
    BANG: {
      a: [[-.80, 1.30, .165, .04, .001, 2.1], [.82, 1.30, .165, -.04, .001, 2.1], [-.52, 1.215, .215, .02, .005, 2.3], [.54, 1.215, .215, -.02, .005, 2.3], [-.22, 1.185, .215, .015, .008, 2.4], [.24, 1.185, .215, -.015, .008, 2.4], [.01, 1.235, .150, .00, .011, 2.0]],
      b: [[-.84, 1.36, .165, -.06, .001, 2.1], [.80, 1.36, .165, .08, .001, 2.1], [.52, 1.27, .200, .20, .004, 2.2], [.28, 1.21, .215, .24, .007, 2.2], [.04, 1.17, .215, .24, .010, 2.2], [-.20, 1.14, .200, .20, .012, 2.1], [-.48, 1.20, .200, -.14, .006, 2.1], [-.66, 1.24, .150, -.14, .003, 2]],
      c: [[-.86, 1.44, .165, -.10, .001, 2.0], [.86, 1.44, .165, .10, .001, 2.0], [-.58, 1.34, .200, -.22, .005, 2.0], [.58, 1.34, .200, .22, .005, 2.0], [-.28, 1.18, .190, -.34, .009, 1.9], [.28, 1.18, .190, .34, .009, 1.9], [-.10, 1.02, .120, -.34, .012, 1.8], [.10, 1.02, .120, .34, .012, 1.8]],
      d: [[-.82, 1.36, .150, .00, .001, 2.0], [.84, 1.36, .150, .00, .001, 2.0], [-.56, 1.25, .150, .05, .005, 1.8], [.60, 1.27, .150, -.02, .005, 1.8], [-.30, 1.18, .140, .04, .008, 1.7], [.34, 1.21, .140, .04, .008, 1.7], [-.05, 1.24, .130, .05, .010, 1.7], [.15, 1.15, .100, .04, .012, 1.6]],
    },
    side(T, l = 1.92) { for (const s of [1, -1]) { T.lk([[s * 1.02, .10, .004], [s * 1.08, .60, .009], [s * 1.10, 1.0, .007], [s * 1.10, 1.45, .002], [s * 1.04, l, -.008]], .120, { e: 2.6, tk: .0068, n: 20, sw: .7, kd: 1 }); T.lk([[s * .90, .12, .004], [s * .95, .60, .011], [s * .97, .95, .007], [s * .985, 1.28, .001], [s * .965, 1.52, -.005]], .080, { e: 2.1, tk: .005, n: 15, sw: .6, kd: 1 }); } },
    ahoge(T) { const t = MiHead.hull(0, 0, .002, new V3()), z = [[0, -.004, 0], [.006, .026, .006], [.022, .046, .016], [.044, .044, .026], [.052, .030, .032]].map(q => new V3(t.x + q[0], t.y + q[1], t.z + q[2])); this.tail(T.H, z, .0072, v => new V3(.03, t.y - .02, t.z), { e: 2.2, n: 14, r: .8, sw: .25 }); },
    // 頭のまわりの髪を1点へ集める。s: 0 は左右とも、tt と th は結ぶ所
    pull(T, tt, th) { const { H } = T; for (const s of [1, -1]) for (const [t, h, o, w] of [[.30, .06, .006, .024], [.75, .16, .006, .024], [1.10, .40, .005, .023], [1.24, .72, .004, .022], [1.30, 1.02, .003, .020], [1.40, 1.30, .003, .020], [1.62, 1.50, .002, .020], [1.92, 1.60, .002, .020], [2.24, 1.62, .002, .020], [2.56, 1.62, .002, .020], [2.88, 1.62, .002, .020], ...(th > .8 ? [[1.55, .12, .007, .026], [2.05, .11, .008, .026], [2.50, .10, .009, .026], [2.92, .10, .010, .026], [3.10, .14, .012, .024]] : [[2.4, .08, .007, .024], [3.0, .08, .008, .022]])]) this.flow(H, [[s * t, h, o - .005], [s * lerp(t, tt, .33), lerp(h, th, .28), o + .003], [s * lerp(t, tt, .68), lerp(h, th, .66), o + .005], [s * lerp(t, tt, .97), lerp(h, th, .97), .006]], w); },
    // 結んだ先の房。A: 通る点、R: 太さ
    rope(T, A, R, o = {}) {
      const { H, j } = T, ax = new THREE.CatmullRomCurve3(A, false, 'centripetal'), r0 = Kao.sp(R), F = Array.from({ length: 9 }, (_, i) => { const v = i / 8, t = ax.getTangent(v), x = new V3(1, 0, 0).addScaledVector(t, -t.x).normalize(); return [ax.getPoint(v), x, new V3().crossVectors(t, x), v]; });
      for (const [n, k, w, a0] of [[12, 1, o.w || .022, 0], [8, .55, o.w || .022, .3]]) for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, tw = (o.tw ?? .5) + j(.15), l = Math.abs(Math.sin(i * 2.4)) * .035; this.tail(H, F.map(([p, x, y, v]) => { const r = r0(v) * k * (1 + j(.05)), b = a + v * tw, q = new V3().copy(p).addScaledVector(x, Math.cos(b) * r).addScaledVector(y, Math.sin(b) * r); if (v > .8) { q.x += (v - .8) * j(.12); q.y += l; } return q; }), w, v => ax.getPoint(v), { e: 2.6, n: 22, sw: o.sw }); }
    },
    // 後ろの毛束を、首の後ろまたは背中まで垂らす。len は結び目なしの長さ（下の端の高さ）、out は毛先の外はね
    drape(T, y1, out = 0, t0 = 1.28, back = .034) {
      const { H, j } = T, h = MiHead.hull.bind(MiHead), v = () => new V3(), N = 13;
      for (const [k, o, w] of [[0, .004, .030], [.5, .011, .026]]) for (let i = 0; i < N - (k ? 1 : 0); i++) { const t = lerp(t0, 6.2832 - t0, (i + k) / (N - 1)), sd = Math.sin(t), e = y1 + j(.010) + (k ? .012 : 0), A = [h(t, .10, o - .004, v()), h(t, .55, o + .004, v()), h(t, 1.0, o + .007, v()), h(t, 1.42, o + .008, v())], q = A[3], bk = Math.max(0, -Math.cos(t)); const n = Math.max(1, Math.round((q.y - e) / .07)); for (let m = 1; m <= n; m++) { const f = m / n, y = lerp(q.y, e, f); A.push(new V3(q.x * (1 + (y1 < -.02 ? .10 : -.02) * f) + sd * out * f * f, y, q.z * (1 - .06 * f) - (y1 < -.02 ? back * bk * Math.sin(Math.min(1, f * 1.2) * 1.57) : 0) - bk * out * f * f)); } this.tail(H, A, w, z => new V3(0, lerp(.16, y1, z), -.01), { e: 5, r: .8, n: 26, sw: .25 * clamp((.05 - y1) * 5, .1, 1), fl: .25 }); }
    },
    BACK: {
      bob(T) { this.STY.base(T, 1.62); this.STY.drape.call(this, T, -.012, -.014); this.STY.side.call(this, T, 1.80); },
      short(T) { this.STY.base(T, 1.62); this.STY.drape.call(this, T, .022, .012); this.STY.side.call(this, T, 1.62); },
      long(T) { this.STY.base(T, 1.62); this.STY.drape.call(this, T, -.300, .012, 1.34); this.STY.side.call(this, T); },
      half(T) { this.STY.base(T, 1.62); this.STY.drape.call(this, T, -.130, .022, 1.34); this.STY.side.call(this, T); },
      hood(T) { this.STY.base(T, 1.62); this.STY.drape.call(this, T, -.130, .010, 1.34, .074); this.STY.side.call(this, T); },
      pony(T) { this.STY.base(T, 1.62); this.STY.pull.call(this, T, 3.14, .66); const c = MiHead.hull(3.1416, .66, .004, new V3()), q = (y, z) => new V3(0, c.y + y, c.z + z); this.STY.rope.call(this, T, [q(-.002, .004), q(.026, -.030), q(.008, -.066), q(-.060, -.086), q(-.150, -.084), q(-.240, -.070), q(-.310, -.066)], [0, .008, .10, .018, .30, .036, .55, .042, .75, .036, .9, .022, 1, .012]); this.STY.side.call(this, T); T.tie = [new V3(0, c.y + .010, c.z - .012)]; },
      low(T) { this.STY.base(T, 1.62); this.STY.pull.call(this, T, 3.14, 1.36); const c = MiHead.hull(3.1416, 1.36, .004, new V3()), q = (y, z) => new V3(0, c.y + y, c.z + z); this.STY.rope.call(this, T, [q(-.002, .004), q(-.004, -.022), q(-.040, -.036), q(-.110, -.040), q(-.190, -.034), q(-.260, -.030)], [0, .008, .12, .017, .35, .030, .6, .031, .85, .020, 1, .011]); this.STY.side.call(this, T); T.tie = [new V3(0, c.y - .002, c.z - .014)]; },
      bun(T) { this.STY.base(T, 1.62); this.STY.pull.call(this, T, 3.14, .98); const { H, j } = T, c = MiHead.hull(3.1416, .98, .020, new V3()), R = .040; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, A = Array.from({ length: 8 }, (_, m) => { const v = m / 7, e = lerp(-.25, 2.75, v), r = R * Math.sin(Math.min(e + .35, 3.0)), b = a + v * 1.5; return new V3(c.x + Math.cos(b) * r * 1.08, c.y + Math.sin(b) * r, c.z - .012 + Math.cos(e + .35) * -R * .82); }); this.tail(H, A, .0175, () => new V3(c.x, c.y, c.z - .012), { e: 8, r: .9, n: 16, sw: .02, fl: .3 }); } this.STY.side.call(this, T); },
      twinl(T) {
        this.STY.base(T, 1.62); const tt = 2.15, th = 1.34, c = MiHead.hull(tt, th, .004, new V3());
        for (const s of [1, -1]) { for (const [t, h, o, w] of [[.30, .06, .006, .022], [.75, .12, .006, .024], [1.20, .34, .005, .024], [1.34, .72, .004, .022], [1.40, 1.02, .003, .020], [2.95, .12, .006, .024], [3.02, .38, .006, .024], [3.06, .66, .006, .024], [3.08, .94, .006, .024], [3.08, 1.20, .005, .022], [3.02, 1.44, .003, .022], [2.70, 1.58, .002, .020]]) this.flow(T.H, [[s * t, h, o - .005], [s * lerp(t, tt, .33), lerp(h, th, .28), o + .003], [s * lerp(t, tt, .68), lerp(h, th, .66), o + .005], [s * lerp(t, tt, .97), lerp(h, th, .97), .006]], w); const q = (x, y, z) => new V3(s * (c.x + x), c.y + y, c.z + z); this.STY.rope.call(this, T, [q(-.004, 0, 0), q(.016, -.006, .000), q(.028, -.048, .012), q(.030, -.110, .036), q(.026, -.180, .050), q(.030, -.235, .056)], [0, .006, .12, .014, .35, .026, .6, .029, .85, .019, 1, .011], { w: .0175, tw: s * .5 }); }
        this.STY.side.call(this, T); T.tie = [1, -1].map(s => new V3(s * (c.x + .006), c.y - .004, c.z));
      },
    },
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
  hair(k, lo = 0) {
    const G = this.HG ||= {}, id = k + lo; if (G[id]) return G[id]; MiHead.init(); const H = { P: [], N: [], I: [], a: [], s: [], id: 1, lo }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41 + k.length), T = { H, R, j: q => (R() - .5) * 2 * q, lk: (...a) => MiHead.lock(H, ...a) }; { const [b, c] = k.split('_'); if (this.STY.BACK[b]) { this.STY.BACK[b].call(this, T); this.STY.bang.call(this, T, this.STY.BANG[c || 'a']); if (k.endsWith('_h')) this.STY.ahoge.call(this, T); } else this.STY[b].call(this, T); } const g = Kao.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] }); g.userData.tie = T.tie; return G[id] = g;
  },
  // 頭を付け替える。p: 人、n: 見た目の表。n.f.t が顔の表
  on(p, n) {
    const f = n.f.t, U = p.mU = this.U(f), hd = p.head, g = this.hair(f.cut); for (const o of [...hd.children]) hd.remove(o); const a = new THREE.Mesh(this.face(f.g), this.skin(U, n.skin)), b = new THREE.Mesh(g, this.hairMat(U)); for (const m of [a, b]) { m.frustumCulled = false; m.receiveShadow = true; m.material.userData.hero = 1; hd.add(m); } b.castShadow = true;
    if (g.userData.tie && f.tie) { const q = new Builder(); for (const c of g.userData.tie) { const s = Math.sign(c.x); q.add('m', new THREE.SphereGeometry(.0155, 16, 12), xf(c.x + s * .002, c.y + .013, c.z + .012), f.tie, 0, KD.gloss); q.add('m', new THREE.SphereGeometry(.0155, 16, 12), xf(c.x + s * .004, c.y - .006, c.z + .016), f.tie, 0, KD.gloss); } const m = new THREE.Mesh(q.geometry('m', 1), Toon.mat({}, { key: 'umb' })); m.frustumCulled = false; hd.add(m); }
    hd.scale.setScalar(f.k || 1.12); hd.position.set(0, .030, .010); p.moods = Object.fromEntries(Object.entries(MiHead.MOOD).map(([k, v]) => [k, { ...v, ...(k === 'n' ? f.n : 0), ...(f.m?.[k] || 0) }])); p.pf = { visible: false, scale: { set() {} }, position: { set() {} } }; p.eb = 1; p.nb1 = 2; p.gz = new THREE.Vector2(); p.gt = new THREE.Vector2(); p.ng = 1; p.hv = new V3(); p.hp = new V3(); p.ht = -1; p.hg = [[a.geometry, g], 0]; p.fa = a; p.ha = b; Object.assign(p, this.F);
  },
  mood(p, k, open) { const M = MiHead.MOOD; MiHead.MOOD = p.moods; try { MiWear.face(p, k, open); } finally { MiHead.MOOD = M; } p.pf.visible = false; },
  // 遠くでは、同じ色と形のまま粗い頭に替える
  lod(p, far) { if (far && !p.hg[1]) p.hg[1] = [this.face(p.look.n.f.t.g, 1), this.hair(p.look.n.f.t.cut, 1)]; const q = p.hg[far ? 1 : 0]; if (p.fa.geometry !== q[0]) { p.fa.geometry = q[0]; p.ha.geometry = q[1]; p.ha.castShadow = !far; } },
  F: {
    feel() { this.eb = 1; TKao.mood(this, 9, 0); },
    blinking(dt, open = 0) {
      if ((this.nb1 -= dt) < 0) { this.eb = 0; this.nb1 = Math.random() < .2 ? .24 : rand(2, 5); } this.eb = Math.min(1, this.eb + dt / .19); if ((this.ng -= dt) < 0) { this.ng = rand(.9, 3.2); this.gt.set((Math.random() - .5) * .9, (Math.random() - .5) * .4); if (Math.random() < .6 || this.say) this.gt.set(0, 0); } this.gz.lerp(this.gt, 1 - Math.exp(-24 * dt)); const m = this.mood; if (this.scare > 0) this.mood = 'surprise'; TKao.mood(this, 13 * dt, open); this.mood = m; const f = this.face; this.face = this.head; MiWear.sway(this, dt); this.face = f;
    },
  },
};
