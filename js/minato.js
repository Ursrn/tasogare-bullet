// ミナトの専用の体。設定画（正面、横、後ろ、表情6つ）に合わせて、形も絵もこのファイルだけで作る。単位はメートル、前が +z、左手が +x
// 骨の番号は街の人（BONE）と同じ。そのあとに、手首と指（14〜35）、スカート（36〜55）が続く
// 超軽量のときは、今までの体（folkGeo）のまま動く
const MI = { // 関節の位置。立った姿を元の姿勢にする
  hip: .815, hx: .062, k1: .370, k2: .360, ank: .085, B0: .860, B1: .950, hd: [0, 1.328, -.014], sh: [.122, 1.195, -.006], l1: .205, l2: .200, tilt: .60, chin: 1.306, LH: 14, RH: 25, SK: 36, NS: 10,
  WB: .955, HEM: .552, // スカートの上と下
};
// 点と面をためる入れ物。grid: 格子の面、add: 既製の形
class MiMesh {
  constructor(rest) { this.rest = rest; this.P = []; this.N = []; this.U = []; this.C = []; this.K = []; this.SI = []; this.SW = []; this.I = []; this.col = new THREE.Color(); }
  // f(u, v, o) が位置。o.w: 骨と重み、o.b: 骨1本、o.loc: 骨から見た座標で書いてある、o.uv: 絵の場所 [x, y, w, h]、o.c: 色、o.k: 質感、o.out: 外の向き、o.cols: 横の刻み
  grid(nu, nv, f, o = {}) {
    const U = o.cols || Array.from({ length: nu + 1 }, (_, i) => i / nu), V = o.rows || Array.from({ length: nv + 1 }, (_, i) => i / nv), n = U.length, m = V.length, L = [], T = new V3(), S = new V3(), b0 = this.P.length / 3, c = o.closed; nu = n - 1; nv = m - 1;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = new V3(); f(U[i], V[j], p); L.push(p); } const at = (i, j) => L[clamp(j, 0, nv) * n + (c ? (i + nu) % nu : clamp(i, 0, nu))], NN = []; let sg = 0;
    for (let j = 0; j < m; j++) { const ctr = new V3(); for (let i = 0; i < nu; i++) ctr.addScaledVector(at(i, j), 1 / nu); for (let i = 0; i < n; i++) { T.subVectors(at(i + 1, j), at(i - 1, j)); S.subVectors(at(i, j + 1), at(i, j - 1)); const q = new V3().crossVectors(T, S); if (q.lengthSq() < 1e-16) q.set(0, 0, 0); else q.normalize(); NN.push(q); sg += o.out ? q.dot(o.out) : q.dot(T.subVectors(at(i, j), ctr)) * 20; } }
    const s = (sg < 0 ? -1 : 1) * (o.flip ? -1 : 1); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = NN[j * n + i]; if (q.lengthSq() < .1) { for (let k = 0; k < nu; k++) q.add(NN[(j ? j - 1 : j + 1) * n + k]); q.normalize(); } }
    const M = o.loc ? this.rest[o.b] : o.m, W = o.w; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = L[j * n + i], q = NN[j * n + i].multiplyScalar(s); if (o.nf) o.nf(U[i], V[j], p, q); const w = W ? W(U[i], V[j], p) : [[o.b || 0, 1]]; if (M) { p.applyMatrix4(M); q.transformDirection(M); } this.vert(p, q, o.uv ? [(o.uv[0] + U[i] * o.uv[2]) / 1024, 1 - (o.uv[1] + V[j] * o.uv[3]) / 1024] : null, typeof o.c === 'function' ? o.c(U[i], V[j], p) : o.c ?? 0xffffff, o.k || 0, w); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b0 + j * n + i, d = a + n; s > 0 ? this.I.push(a, a + 1, d + 1, a, d + 1, d) : this.I.push(a, d + 1, a + 1, a, d, d + 1); } return this;
  }
  vert(p, n, uv, c, k, w) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push(...(uv || [.995, .005])); this.col.set(c); this.C.push(this.col.r, this.col.g, this.col.b); this.K.push(k); for (let i = 0; i < 4; i++) { this.SI.push(w[i]?.[0] || 0); this.SW.push(w[i]?.[1] || 0); } }
  add(g, m, c, b, k = 0) { const q = g.clone(); if (m) q.applyMatrix4(m); const A = q.attributes, o = this.P.length / 3, p = new V3(), n = new V3(); for (let i = 0; i < A.position.count; i++) { p.fromBufferAttribute(A.position, i); n.fromBufferAttribute(A.normal, i); this.vert(p, n, null, c, k, [[b, 1]]); } if (q.index) for (const i of q.index.array) this.I.push(i + o); else for (let i = 0; i < A.position.count; i++) this.I.push(i + o); return this; }
  // 道すじに沿った管。r(v): 太さか [横, 縦]
  tube(pts, r, n, m, o) { const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), F = cu.computeFrenetFrames(m, false), e = pts[1].clone().sub(pts[0]), up = o.up || new V3(0, 0, 1); return this.grid(n, m, (u, v, p) => { const t = cu.getTangentAt(v, new V3()), x = new V3().crossVectors(up, t).normalize(), y = new V3().crossVectors(t, x), a = u * 6.2832, q = r(v), rx = q[0] ?? q, ry = q[1] ?? q; cu.getPointAt(v, p); p.addScaledVector(x, Math.cos(a) * rx).addScaledVector(y, Math.sin(a) * ry); }, { closed: 1, ...o }); }
  ball(x, y, z, a, b, d, n, m, o) { return this.grid(n, m, (u, v, p) => p.set(x + a * Math.sin(v * Math.PI) * Math.sin(u * 6.2832), y + b * Math.cos(v * Math.PI), z + d * Math.sin(v * Math.PI) * Math.cos(u * 6.2832)), { closed: 1, ...o }); }
  done() {
    const g = new THREE.BufferGeometry(), F = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), s)); F('position', this.P, 3); F('normal', this.N, 3); F('uv', this.U, 2); F('color', this.C, 3); F('kd', this.K, 1); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.SI), 4)); F('skinWeight', this.SW, 4); g.setIndex(this.I); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); return g;
  }
}
const MiBody = {
  C: { skin: 0xf6cdba, shirt: 0xdde5f2, navy: 0x232c47, navyD: 0x171d31, teal: 0x1f8a92, tealD: 0x125c68, black: 0x23232e, sock: 0x292934, shoe: 0x24242f, sole: 0x17171e, white: 0xdfe4ee, grey: 0x8f97a8, cyan: 0x54e6ee },
  sp(a) { return Kao.sp(a); },
  // ---- 骨の元の姿勢 ----
  rig() {
    if (this.inv) return; const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), k = BONE, W = [], F = new V3(0, 0, 1), par = []; W[0] = T(0, MI.B0, 0); W[1] = T(0, MI.B1, 0); W[2] = T(...MI.hd); W[13] = W[1].clone();
    for (const [s, u, f, t, l, a, h] of [[1, k.ual, k.fal, k.thl, k.shl, k.ftl, MI.LH], [-1, k.uar, k.far, k.thr, k.shr, k.ftr, MI.RH]]) {
      const d = new V3(s * Math.sin(MI.tilt), -Math.cos(MI.tilt), 0), S = new V3(s * MI.sh[0], MI.sh[1], MI.sh[2]), q = aimBone(new THREE.Quaternion(), d, F), R = new THREE.Matrix4().makeRotationFromQuaternion(q), at = p => R.clone().setPosition(p); W[u] = at(S); W[f] = at(S.clone().addScaledVector(d, MI.l1)); W[h] = at(S.clone().addScaledVector(d, MI.l1 + MI.l2)); par[h] = f;
      for (let i = 0; i < 4; i++) { const L = this.FG[i]; W[h + 1 + i * 2] = W[h].clone().multiply(T(0, L[0], L[1])); par[h + 1 + i * 2] = h; W[h + 2 + i * 2] = W[h + 1 + i * 2].clone().multiply(T(0, -L[2] * .46, 0)); par[h + 2 + i * 2] = h + 1 + i * 2; }
      const th = new THREE.Matrix4().makeRotationFromQuaternion(aimBone(new THREE.Quaternion(), new V3(-s * .34, -.74, .60).normalize(), new V3(0, .5, .8))); W[h + 9] = W[h].clone().multiply(T(-s * .004, -.018, .019)).multiply(th); par[h + 9] = h; W[h + 10] = W[h + 9].clone().multiply(T(0, -.034, 0)); par[h + 10] = h + 9;
      W[t] = T(s * MI.hx, MI.hip, 0); W[l] = T(s * MI.hx, MI.hip - MI.k1, 0); W[a] = T(s * MI.hx, MI.ank, 0);
    }
    for (let i = 0; i < MI.NS; i++) { const a = i / MI.NS * 6.2832, p = this.skirt0(a, 0, new V3()), q = this.skirt0(a, .52, new V3()), R = new THREE.Matrix4().makeRotationY(a), A = MI.SK + i * 2; W[A] = R.clone().setPosition(p); W[A + 1] = R.clone().setPosition(q); par[A] = 0; par[A + 1] = A; }
    this.W = W; this.par = par; this.inv = W.map(m => m.clone().invert()); this.loc = W.map((m, i) => par[i] === undefined ? null : W[par[i]].clone().invert().multiply(m));
  },
  // 指。[付け根の高さ, 前後, 長さ, 太さ]。人差し指から小指
  FG: [[-.066, .0235, .060, .0072], [-.070, .0080, .066, .0075], [-.067, -.0078, .061, .0071], [-.060, -.0225, .048, .0062]],
  // ---- 体の寸法 ----
  init() {
    if (this.X) return; const S = a => this.sp(a);
    this.X = S([.92, .104, .955, .108, .985, .115, 1.02, .117, 1.08, .121, 1.13, .127, 1.17, .126, 1.20, .117, 1.222, .100, 1.243, .076, 1.262, .053, 1.280, .043]);
    this.ZF = S([.92, .070, .955, .072, .985, .080, 1.02, .083, 1.07, .092, 1.115, .100, 1.15, .093, 1.19, .076, 1.222, .062, 1.243, .052, 1.262, .044, 1.280, .039]);
    this.ZB = S([.92, .072, .955, .072, .985, .078, 1.02, .078, 1.08, .082, 1.14, .087, 1.18, .083, 1.222, .070, 1.243, .060, 1.262, .050, 1.280, .043]);
  },
  // 胴の表面。th は正面が 0
  torso(th, y, o, off = 0) {
    const s = Math.sin(th), c = Math.cos(th), e = 2 / 2.25, X = this.X(y) + off, Z = (c > 0 ? this.ZF(y) : this.ZB(y)) + off, x = Math.sign(s) * Math.abs(s) ** e * X; let z = Math.sign(c) * Math.abs(c) ** e * Z - .004;
    if (c > 0) z += .013 * Math.exp(-(((Math.abs(x) - .050) / .034) ** 2) - ((y - 1.112) / .036) ** 2) - .004 * Math.exp(-((x / .016) ** 2) - ((y - 1.118) / .034) ** 2); return o.set(x, y, z);
  },
  // スカートの元の形。ひだは入れない
  skirt0(a, v, o) { const s = Math.sin(a), c = Math.cos(a), e = 2 / 2.15, q = Math.pow(v, .86), X = lerp(.1135, .226, q), Z = lerp(.0790, .176, q); return o.set(Math.sign(s) * Math.abs(s) ** e * X, lerp(MI.WB, MI.HEM, v), Math.sign(c) * Math.abs(c) ** e * Z - .004); },
  // 腕の道すじ。d は肩からの長さ
  arm(s, d, o) { const S = MI.sh; if (d >= 0) return o.set(s * (S[0] + Math.sin(MI.tilt) * d), S[1] - Math.cos(MI.tilt) * d, S[2]); const q = -d; return o.set(s * (S[0] - q * (.62 + q * 3)), S[1] + q * (.70 - q * 7.5), S[2]); },
  body(lo) {
    this.rig(); this.init(); const M = new MiMesh(this.W), C = this.C, B = BONE, H = n => lo ? Math.max(3, Math.round(n * .45)) : n, blend = (a, b, k) => k <= 0 ? [[a, 1]] : k >= 1 ? [[b, 1]] : [[a, 1 - k], [b, k]], KS = KD.skin, KC = KD.cloth, tmp = new V3();
    // シャツの胴。腰でスカートに入り、少しふくらむ
    M.grid(H(44), H(26), (u, v, p) => { const th = u * 6.2832 - Math.PI, y = lerp(1.280, .935, v), k = smooth(1.05, 1.01, y) * smooth(.990, 1.004, y); this.torso(th, y, p, .0022 * k * (1 + .9 * Math.sin(th * 11 + Math.sin(th * 3) * 1.4))); }, { closed: 1, uv: [2, 2, 508, 508], k: KC, w: (u, v, p) => blend(0, 1, smooth(.980, 1.090, p.y)) });
    // 袖。ひじの下でふくらみ、手首で締まる
    const RS = this.sp([-.075, .026, -.045, .036, -.015, .0425, .02, .0440, .07, .0410, .13, .0380, .20, .0370, .26, .0385, .31, .0400, .345, .0385, .366, .0290, .372, .0280]), LA = MI.l1;
    for (const s of [1, -1]) {
      const u0 = s > 0 ? B.ual : B.uar, f0 = u0 + 1, hd = s > 0 ? MI.LH : MI.RH, dr = new V3(s * Math.sin(MI.tilt), -Math.cos(MI.tilt), 0), t = new V3(), x = new V3(), a = new V3(), b = new V3(), Z = new V3(0, 0, 1), wA = (u, v, p, d) => d < .06 ? blend(1, u0, smooth(-.055, .035, d)) : blend(u0, f0, smooth(LA - .036, LA + .036, d));
      const ring = (d, u, r, p, rz = 1) => { this.arm(s, d - .003, a); this.arm(s, d + .003, b); t.subVectors(b, a).normalize(); x.crossVectors(t, Z).normalize(); const q = u * 6.2832; this.arm(s, d, p).addScaledVector(x, Math.cos(q) * r).addScaledVector(Z, Math.sin(q) * r * rz); };
      M.grid(H(20), H(26), (u, v, p) => { const d = lerp(-.075, .372, v), q = u * 6.2832, fo = smooth(.27, .34, d) * smooth(.370, .352, d) * Math.sin(q * 7 + 1) * .0022 + Math.exp(-(((d - LA) / .03) ** 2)) * Math.sin(d * 330) * .0012; ring(d, u, RS(d) + fo, p, lerp(1.08, 1, smooth(.0, .1, d))); }, { closed: 1, uv: [514, 2, 252, 508], k: KC, w: (u, v, p) => wA(u, v, p, lerp(-.075, .372, v)) });
      // 袖口：紺の帯と、白いふち
      const cuff = (d0, d1, r0, r1, c) => M.grid(H(18), 3, (u, v, p) => { const e = [0, .12, .88, 1][Math.round(v * 3)]; ring(lerp(d0, d1, e), u, lerp(r0, r1, e) - (v === 0 || v === 1 ? .0022 : 0), p, .94); }, { closed: 1, c, k: KC, b: f0 }); cuff(.360, .383, .0318, .0314, C.navy); cuff(.381, .402, .0300, .0308, C.shirt); M.grid(H(18), 1, (u, v, p) => ring(lerp(.4015, .392, v), u, lerp(.0290, .015, v), p, .94), { closed: 1, c: 0xb9b5cc, k: KC, b: f0, out: dr });
      this.hand(M, s, hd, H, KS);
    }
    // 首
    M.grid(H(18), 6, (u, v, p) => { const a = u * 6.2832, r = lerp(.0315, .0365, v); p.set(Math.sin(a) * r, lerp(1.348, 1.225, v), Math.cos(a) * r - lerp(.012, .004, v)); }, { closed: 1, c: (u, v) => v < .42 ? 0xdba493 : 0xeebfac, k: KS, w: (u, v, p) => blend(1, 2, smooth(1.268, 1.330, p.y)) });
    this.neck(M, H, C, KC); this.skirt(M, H, lo, C, KC); this.legs(M, H, C, KS, KC); if (!lo || 1) this.kit(M, H, C, lo); return M.done();
  },
  hand(M, s, h, H, k) {
    const c = this.C.skin, n = H(12), FG = this.FG, W = this.sp([-.074, .0290, -.066, .0312, -.050, .0318, -.030, .0290, -.012, .0225, .004, .0180, .020, .0175]), Tk = this.sp([-.074, .0082, -.060, .0105, -.040, .0125, -.018, .0132, .004, .0142, .020, .0150]);
    M.grid(n + 2, H(9), (u, v, p) => { const y = lerp(.018, -.074, v), a = u * 6.2832, e = v > .999 ? .75 : 1; p.set(Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .85 * Tk(y) * e, y + (v > .9 ? -.0045 * Math.sin(a) * (Math.sin(a) > 0 ? .2 : -1) * -1 : 0), Math.sin(a) * W(y) * e + .0005); }, { closed: 1, loc: 1, b: h, c, k }); M.grid(n, 1, (u, v, p) => { const a = u * 6.2832, e = .75 * (1 - v); p.set(Math.cos(a) * .0082 * e, -.074 - .0075 * v, Math.sin(a) * .029 * e); }, { closed: 1, loc: 1, b: h, c, k, nf: (u, v, p, q) => q.set(Math.sign(Math.cos(u * 6.2832)) || 1, -.2, 0).normalize() });
    // 指。先を細く丸く
    const fing = (b0, b1, len, r, cut) => { const Ma = this.W[b0], R = this.sp([0, .92, .25, 1, .5, .93, .8, .80, .92, .62, .98, .34, 1, 0]); M.grid(H(8), H(11), (u, v, p) => { const a = u * 6.2832, q = 1 - (1 - v) ** 1.35, w = r * R(q); p.set(Math.cos(a) * w * .94, .012 - q * (len + .012), Math.sin(a) * w); }, { closed: 1, m: Ma, c, k, w: (u, v, p) => { const q = 1 - (1 - v) ** 1.35, d = q * (len + .012) - .012, t = smooth(cut - .007, cut + .007, d); return d < .004 ? [[h, .5], [b0, .5]] : [[b0, 1 - t], [b1, t]]; } }); };
    FG.forEach((f, i) => fing(h + 1 + i * 2, h + 2 + i * 2, f[2], f[3], f[2] * .46)); fing(h + 9, h + 10, .056, .0082, .034); M.ball(-s * .005, -.028, .0185, .0105, .021, .0125, H(10), H(7), { loc: 1, b: h, c, k });
  },
  // えり、黒い留め具、ちょうネクタイ、青緑のネクタイ
  neck(M, H, C, KC) {
    const p0 = new V3(), front = (x, y, off, o) => { const X = this.X(y) + off, t = Math.asin(clamp((Math.abs(x) / X) ** 1.125, 0, 1)) * Math.sign(x); return this.torso(t, y, o, off); }, rows = this.sp([0, 1.288, .5, 1.293, 1, 1.283]);
    for (const s of [1, -1]) {
      const top = (a, o) => { const r = .0415 + .002 * Math.cos(a); return o.set(s * Math.sin(a) * r, rows(1 - a / Math.PI) - .010 * Math.cos(a) * (a < 1.57 ? 1 : 0), Math.cos(a) * (r - .001) - .006); }, bot = (a, o) => { const f = smooth(1.25, .20, a), y = lerp(1.254, 1.214, f ** 1.4), th = lerp(a, .56, f); return this.torso(s * th, y, o, .0065); }, a1 = new V3(), b1 = new V3(), aOf = u => lerp(Math.PI, .16, u);
      for (const q of [0, 1]) M.grid(H(16), 4, (u, v, p) => { const a = aOf(u); top(a, a1); bot(a, b1); p.lerpVectors(a1, b1, v); const l = Math.sin(v * Math.PI) * .0075; p.x += s * Math.sin(a) * l; p.z += Math.cos(a) * l; p.y += l * .5; if (q) { p.x -= s * Math.sin(a) * .0022; p.z -= Math.cos(a) * .0022; p.y -= .0016; } }, { b: 1, k: KC, c: q ? 0xaaa6c4 : (u, v) => v > .93 || u > .975 ? 0x8f8ab2 : 0xe9e7f3, out: new V3(s, .2, .3), flip: q });
      // 台えり
      M.grid(H(12), 2, (u, v, p) => { const a = lerp(Math.PI, .10, u); top(a, p); p.x *= .985; p.y = lerp(p.y, 1.252, v); }, { b: 1, k: KC, c: 0xc4c0da, out: new V3(s, 0, .3) });
    }
    const flat = (L, off, c, k, th = .004) => { // 胸にそわせる板。L: [高さ, 左, 右]
      const n = L.length - 1; M.grid(5, 0, (u, v, p) => { const j = Math.round(v * n), [y, a, b] = L[j]; const e = u < .01 || u > .99 ? 0 : 1; front(lerp(a, b, u), y, off + th * e, p); }, { b: 1, k, c, rows: L.map((_, i) => i / n), cols: [0, .06, .5, .94, 1], out: new V3(0, 0, 1) }); };
    // ネクタイの下の黒い布
    flat([[1.232, -.030, .030], [1.205, -.033, .033], [1.175, -.025, .025], [1.135, -.013, .013]], .004, C.black, KC, .003);
    // ちょうネクタイ。左右の羽は外へ広がり、端がくぼむ
    for (const s of [1, -1]) M.grid(6, 5, (u, v, p) => { const x = lerp(.004, .053 - .007 * (1 - Math.abs(v * 2 - 1)), u), h = lerp(.0090, .0245, smooth(0, 1, u)), y = 1.219 + (v * -2 + 1) * h - u * .003, b = Math.sin(v * Math.PI); front(s * x, y, .013 + .0065 * b * (1 - .35 * u) - .004 * u, p); }, { b: 1, k: KC, c: (u, v) => (v > .35 && v < .65 && u < .75) ? 0x16161f : C.black, out: new V3(0, 0, 1) });
    // ネクタイ。結び目と、先のとがった帯
    const W = this.sp([1.236, .0135, 1.214, .0110, 1.208, .0108, 1.17, .0145, 1.10, .0185, 1.050, .0208, 1.022, .0002]); M.grid(6, H(18), (u, v, p) => { const y = lerp(1.206, 1.020, v), w = Math.min(W(y), Math.max(.0004, (y - 1.0195) * .82)), x = (u * 2 - 1) * w; front(x, y, .0125 + .0045 * (1 - (u * 2 - 1) ** 2), p); p.z += smooth(1.13, 1.03, y) * .004; }, { b: 1, k: KC, c: (u, v) => u > .80 ? C.tealD : v < .06 ? C.tealD : C.teal, out: new V3(0, 0, 1) });
    M.grid(8, 5, (u, v, p) => { const y = lerp(1.237, 1.203, v), w = lerp(.0145, .0112, v), x = (u * 2 - 1) * w; front(x, y, .0165 + .0065 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)) * Math.sin(lerp(.5, 2.7, v)), p); }, { b: 1, k: KC, c: (u, v) => u > .82 ? C.tealD : 0x27969c, out: new V3(0, 0, 1) });
    // えり元の黒い留め具
    front(0, 1.262, .012, p0); M.add(rbox(.050, .0125, .010, .003), xf(0, 1.263, p0.z + .003), 0x2a2a35, 1, KD.gloss); for (const s of [1, -1]) M.add(rbox(.015, .0165, .012, .003), xf(s * .0275, 1.263, p0.z + .0015, 0, s * .35), C.black, 1, KD.gloss);
  },
  // ひだのスカート。骨は横10本、縦2段
  skirt(M, H, lo, C, KC) {
    const n = MI.NS, cols = [], fold = []; const Q = lo ? [[-.5, 0], [-.16, 0], [-.13, 1], [.13, 1], [.16, 0]] : [[-.5, 0], [-.33, 0], [-.20, 0], [-.165, 0], [-.160, .55], [-.05, 1], [.05, 1], [.160, .55], [.165, 0], [.20, 0], [.33, 0]]; for (let i = 0; i < n; i++) for (const [x, f] of Q) { cols.push((i + .5 + x) / n); fold.push(f); } cols.push(1); fold.push(0);
    const near = u => { let b = 0, d = 9; for (let i = 0; i < cols.length; i++) { const e = Math.abs(cols[i] - u); if (e < d) { d = e; b = i; } } return b; }, sw = (u, v) => { const a = u * n, i = Math.floor(a) % n, k = smooth(0, 1, a - Math.floor(a)), l = smooth(.38, .66, v), A = MI.SK + i * 2, D = MI.SK + (i + 1) % n * 2; return [[A, (1 - k) * (1 - l)], [A + 1, (1 - k) * l], [D, k * (1 - l)], [D + 1, k * l]]; };
    const at = (u, v, p, inn) => { const a = u * 6.2832, f = fold[near(u)]; this.skirt0(a, v, p); const s = Math.sin(a), c = Math.cos(a), dp = (.004 + .030 * v) * f + (inn ? .003 : 0), wv = Math.sin(a * 5 + 1.2) * .004 * v; p.x -= s * (dp - wv); p.z -= c * (dp - wv); p.y += (inn ? .002 : 0) - Math.sin(a * 5) * .003 * v; };
    M.grid(0, H(12), (u, v, p) => at(u, v, p), { cols, closed: 1, k: KC, w: sw, c: (u, v) => { const f = fold[near(u)]; return f > .9 ? 0x151828 : f > 0 ? 0x1a1e30 : v > .965 ? 0x1b2239 : C.navy; }, nf: (u, v, p, q) => { const a = u * 6.2832, f = fold[near(u)], x = (u * n) % 1 - .5; q.set(Math.sin(a + (f ? 0 : x * .55)), .16, Math.cos(a + (f ? 0 : x * .55))).normalize(); } });
    M.grid(0, H(6), (u, v, p) => at(u, v, p, 1), { cols, closed: 1, flip: 1, k: KC, w: sw, c: 0x121522 });
    // ベルトの帯
    M.grid(H(36), 4, (u, v, p) => { const a = u * 6.2832, y = [.992, .990, .966, .944, .941][Math.round(v * 4)], e = v === 0 || v === 1 ? .003 : 0; this.skirt0(a, 0, p); p.y = y; p.x *= (.1145 - e) / .1135; p.z = (p.z + .004) * (.0815 - e) / .079 - .004; if (y > .985 && v === 0) { p.x *= .97; p.z *= .97; } }, { closed: 1, b: 0, k: KC, c: (u, v) => v > .8 ? C.navyD : 0x29324f, w: () => [[0, 1]] });
  },
  legs(M, H, C, KS, KC) {
    const S = a => this.sp(a), LX = S([.085, .0245, .11, .0245, .16, .0275, .24, .0365, .30, .0415, .34, .0415, .39, .0385, .43, .0400, .465, .0405, .52, .0455, .60, .0530, .70, .0605, .83, .0640]), LF = S([.085, .0270, .11, .0265, .16, .0280, .24, .0325, .32, .0365, .39, .0385, .435, .0430, .465, .0425, .52, .0465, .60, .0545, .70, .0620, .83, .0640]), LB = S([.085, .0290, .11, .0270, .16, .0310, .24, .0430, .31, .0510, .36, .0460, .41, .0380, .445, .0365, .50, .0430, .60, .0540, .70, .0640, .83, .0700]);
    for (const s of [1, -1]) {
      const t = s > 0 ? BONE.thl : BONE.thr, l = t + 1, f = s > 0 ? BONE.ftl : BONE.ftr, kn = MI.hip - MI.k1, w = (u, v, p) => { const k = smooth(kn + .042, kn - .042, p.y); return k <= 0 ? [[t, 1]] : k >= 1 ? [[l, 1]] : [[t, 1 - k], [l, k]]; }, leg = (y0, y1, off, o, rows) => M.grid(H(20), rows, (u, v, p) => { const y = lerp(y0, y1, v), a = u * 6.2832, c = Math.cos(a), e = off(v); p.set(s * (MI.hx - .002 * smooth(.45, .3, y)) + Math.sin(a) * (LX(y) + e), y, c * ((c > 0 ? LF(y) : LB(y)) + e) - .004 * smooth(.4, .2, y)); }, { closed: 1, w, ...o });
      leg(.80, .225, () => 0, { c: C.skin, k: KS, uv: [770, 2, 126, 252] }, H(24)); leg(.83, .615, () => .004, { c: C.navyD, k: KC }, H(6)); // 太ももから下と、中にはいた紺の短いパンツ
      leg(.240, .078, v => v === 0 ? .0002 : .0026 - v * .001, { c: (u, v) => v < .09 ? 0x1f1f29 : C.sock, k: KC, w: (u, v, p) => { const k = smooth(.115, .075, p.y); return k <= 0 ? [[l, 1]] : [[l, 1 - k * .6], [f, k * .6]]; } }, H(11));
      this.shoe(M, s, f, H, C);
    }
  },
  // 黒い革靴。底、かかと、ひも、外側の青緑の線
  shoe(M, s, b, H, C) {
    const S = a => this.sp(a), W = S([-.050, .006, -.046, .0200, -.034, .0285, -.010, .0315, .030, .0325, .075, .0375, .110, .0372, .138, .0310, .152, .0200, .160, .004]), T = S([-.050, .055, -.044, .078, -.020, .086, .012, .086, .036, .077, .060, .062, .090, .051, .120, .045, .145, .036, .160, .022]), X = z => s * (.004 * smooth(.02, .1, z) - .003 * smooth(.11, .16, z)), k = KD.gloss, o = { b, closed: 1 }, ox = s * MI.hx;
    const zs = v => lerp(-.050, .160, .5 - .5 * Math.cos(v * Math.PI)); M.grid(H(20), H(18), (u, v, p) => { const z = zs(v), a = u * 6.2832, w = W(z), h = T(z), c = Math.cos(a), q = Math.sin(a), y = c > 0 ? .020 + (h - .020) * c ** .82 : .020 + .010 * c; p.set(ox + X(z) + q * w * (c > 0 ? 1 - .20 * c * c * smooth(.08, -.01, z) : 1), y, z); }, { ...o, c: (u, v) => { const z = zs(v), a = Math.abs(u - .5) * 2, q = u * 6.2832; return z > .098 && z < .104 && Math.cos(q) > -.2 ? 0x15151c : C.shoe; }, k }); const Y = (z, t) => .020 + (T(z) - .020) * t ** .82; M.grid(8, 3, (u, v, p) => { const t = lerp(.10, .62, u), z = lerp(.074, .012, u) + (v - .5) * lerp(.017, .010, u), q = Math.acos(t), w = W(z) + .0009; p.set(ox + X(z) + s * Math.sin(q) * w * (1 - .20 * t * t * smooth(.08, -.01, z)), Y(z, t) + .0006, z); }, { b, k, c: C.teal, out: new V3(s, .3, 0) });
    const sole = (z0, z1, y0, y1, g) => { const Z = v => lerp(z0, z1, .5 - .5 * Math.cos(v * Math.PI)); M.grid(H(16), H(14), (u, v, p) => { const z = Z(v), a = u * 6.2832, c = Math.cos(a), e = Math.min(1, Math.sqrt(Math.max(0, (z - z0) * (z1 - z)) / .00025)), w = (W(clamp(z, -.049, .159)) + g) * Math.min(1, e); p.set(ox + X(z) + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .5 * w, lerp(y0, y1, .5 + .5 * Math.sign(c) * Math.abs(c) ** .5), z); }, { ...o, c: C.sole, k: KD.leather }); }; sole(-.053, .163, .009, .021, .003); sole(-.053, .012, .0005, .012, .0022); sole(.045, .160, .0008, .011, .0015);
    M.grid(8, 4, (u, v, p) => { const z = lerp(.022, .072, v), x = (u * 2 - 1) * .0135; p.set(ox + X(z) + x, T(z) + .0045 - x * x * 12, z); }, { b, c: 0x1b1b24, k: KD.leather, out: new V3(0, 1, .4) }); for (let i = 0; i < 4; i++) { const z = .030 + i * .0115; M.add(new THREE.CylinderGeometry(.0018, .0018, .029, 5), xf(ox + X(z), T(z) + .0058, z, 0, i % 2 ? .22 : -.22, 1.5708), 0x4a4a58, b, KD.cloth); } for (const q of [1, -1]) M.add(new THREE.TorusGeometry(.007, .0016, 5, 10), xf(ox + q * .008, T(.024) + .0085, .026, 1.1, q * .4, 0, 1.25, .8, 1), 0x4a4a58, b, KD.cloth);
  },
  // ヘッドセットと、腰の無線機
  kit(M, H, C, lo) {
    const n0 = M.P.length, h = 2, y0 = MI.chin, K = KD.gloss, A = (g, m, c, k = K) => M.add(g, m, c, h, k), sg = n => lo ? Math.max(6, Math.round(n * .5)) : n, Cy = (a, b, d, n) => new THREE.CylinderGeometry(a, b, d, sg(n)), band = (rx, ry, w, t, a0, a1, c, k, z = -.004) => M.grid(8, sg(30), (u, v, p) => { const q = lerp(a0, a1, v), cs = [[1, -1], [1, 1], [.4, 1.12], [-.4, 1.12], [-1, 1], [-1, -1], [-.4, -1.12], [.4, -1.12], [1, -1]][Math.round(u * 8)], r = cs[1] * t * .5; p.set(Math.sin(q) * (rx + r), y0 + .105 + Math.cos(q) * (ry + r), z + cs[0] * w * .5); }, { closed: 1, b: h, c, k });
    band(.1190, .1665, .0230, .0075, -1.42, 1.42, C.white, K); band(.1142, .1610, .0170, .0065, -.95, .95, 0x4a4e5e, KD.cloth); for (const s of [1, -1]) {
      const cx = s * .1165, cy = y0 + .088, z = -.002, R = Math.PI / 2, tilt = s * .05;
      M.grid(sg(24), 6, (u, v, p) => { const a = u * 6.2832, r = [.030, .041, .0435, .0435, .041, .032, 0][Math.round(v * 6)], x = [-.013, -.013, -.009, .003, .007, .0075, .0075][Math.round(v * 6)]; p.set(cx + s * x, cy + Math.cos(a) * r * 1.08, z + Math.sin(a) * r); }, { closed: 1, b: h, c: 0x2b2c38, k: KD.leather });
      M.grid(sg(28), 7, (u, v, p) => { const j = Math.round(v * 7), a = u * 6.2832, r = [.0385, .0405, .0405, .0375, .0300, .0285, .0275, 0][j], x = [.006, .008, .014, .0195, .0220, .0205, .0200, .0205][j]; p.set(cx + s * x, cy + Math.cos(a) * r * 1.08, z + Math.sin(a) * r); }, { closed: 1, b: h, c: (u, v) => v > .75 ? 0xdfe9f2 : C.white, k: K });
      A(new THREE.TorusGeometry(.0245, .0026, 6, sg(28)), xf(cx + s * .0212, cy, z, 0, R, 0, 1, 1.08, 1), C.cyan); A(Cy(.013, .014, .004, 18), xf(cx + s * .0212, cy, z, 0, 0, R), 0xb9d9e4); A(Cy(.0065, .0065, .005, 12), xf(cx + s * .0216, cy, z, 0, 0, R), C.cyan);
    }
    // マイク。右の耳から口もとへ
    const q = (x, y, z) => new V3(x, y0 + y, z); M.tube([q(-.128, .064, .012), q(-.122, .044, .034), q(-.100, .026, .066), q(-.066, .0235, .0905), q(-.050, .0255, .0960)], () => .0028, sg(8), sg(18), { b: h, c: C.white, k: K, up: new V3(0, 1, 0) }); A(Cy(.0075, .0068, .015, 12), xf(-.123, y0 + .055, .018, .9, 0, -.2), 0xd2d8e4); M.ball(-.0435, y0 + .0275, .0985, .0118, .0072, .0072, sg(14), sg(9), { b: h, c: 0xdfe6f0, k: K }); A(new THREE.TorusGeometry(.0068, .0012, 5, sg(14)), xf(-.0515, y0 + .0258, .0955, 0, 1.25, 0), 0x6f7688);
    // 頭の幅に合わせて広げる
    for (let i = n0; i < M.P.length; i += 3) { const c = y0 + .105, y = M.P[i + 1] - c, z = M.P[i + 2]; M.P[i] *= 1.075 + .06 * smooth(.02, .10, y); if (y > 0) M.P[i + 1] = c + y * 1.06; M.P[i + 2] = z < .03 ? z - .015 : z - .015 + .0295 * smooth(.03, .09, z); }
    // 無線機。右の腰
    const m = xf(-.124, .952, .018, 0, -1.40, 0).multiply(xf(0, 0, 0, 0, 0, -.10)), P = (g, x, c, k = KD.leather) => M.add(g, m.clone().multiply(x), c, 0, k); P(rbox(.044, .088, .024, .005), xf(0, -.012, .012), 0x34383a); P(rbox(.038, .034, .004, .002), xf(0, .008, .0245), 0x22262a); P(rbox(.030, .019, .003, .001), xf(0, .012, .0262), 0x7fb58a, K); for (let i = 0; i < 3; i++) P(Box(.028, .003, .002), xf(0, -.026 - i * .008, .0245), 0x1a1c1e); P(Cy(.0045, .0055, .060, 8), xf(-.014, .062, .012), 0x1c1e20); P(Cy(.0032, .0040, .034, 8), xf(-.014, .108, .012), 0x1c1e20); P(Cy(.0058, .0062, .009, 10), xf(.011, .037, .012), 0x54595c); P(rbox(.018, .046, .008, .002), xf(0, .004, -.003), 0x1c1e20); P(rbox(.004, .018, .010, .001), xf(.0235, .006, .012), 0xe08a3a, K);
  },
  // ---- 服の絵。白い布の折り目、縫い目、ボタン ----
  tex() {
    if (this.map) return this.map; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); g.lineCap = g.lineJoin = 'round';
    const sh = 'rgba(146,141,190,.62)', shL = 'rgba(160,156,200,.42)', ln = 'rgba(98,94,140,.75)', leaf = (x0, y0, x1, y1, w, b, f = sh) => { const mx = (x0 + x1) / 2 + b, my = (y0 + y1) / 2, nx = y1 - y0, ny = x0 - x1, l = Math.hypot(nx, ny) || 1; g.fillStyle = f; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + nx / l * w, my + ny / l * w, x1, y1); g.quadraticCurveTo(mx - nx / l * w, my - ny / l * w, x0, y0); g.fill(); }, line = (p, w = 2, s = ln) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
    // 胴（後ろのまん中が左右の端、正面が 256）。縦は えり から腰
    g.save(); g.beginPath(); g.rect(0, 0, 512, 512); g.clip(); g.fillStyle = '#e9e7f2'; g.fillRect(0, 0, 512, 512); const Y = y => (1.280 - y) / .345 * 508 + 2;
    { const q = g.createLinearGradient(0, Y(1.02), 0, Y(.95)); q.addColorStop(0, 'rgba(190,186,222,0)'); q.addColorStop(1, 'rgba(170,166,208,.6)'); g.fillStyle = q; g.fillRect(0, Y(1.02), 512, 200); }
    for (const s of [1, -1]) { const X = x => 256 + s * x; leaf(X(120), Y(1.19), X(66), Y(1.10), 10, s * -10); leaf(X(124), Y(1.16), X(84), Y(1.05), 9, s * -4, shL); leaf(X(92), Y(1.075), X(30), Y(1.068), 9, 0, sh); leaf(X(70), Y(1.06), X(52), Y(.955), 8, s * 6); leaf(X(100), Y(1.04), X(86), Y(.95), 9, s * -5); leaf(X(34), Y(1.02), X(30), Y(.95), 6, s * 3, shL); leaf(X(136), Y(1.06), X(120), Y(.95), 10, s * 5); leaf(X(165), Y(1.15), X(150), Y(.98), 9, s * 6, shL); leaf(X(190), Y(1.02), X(196), Y(.95), 8, s * 3); leaf(X(222), Y(1.04), X(226), Y(.95), 8, s * -3, shL); leaf(X(128), Y(1.20), X(172), Y(1.13), 7, 0, shL); line([[X(118), Y(1.235)], [X(127), Y(1.19)], [X(131), Y(1.12)], [X(128), Y(.95)]], 1.5, 'rgba(140,136,180,.45)'); line([[X(256), Y(1.196)], [X(200), Y(1.198)], [X(146), Y(1.206)]], 2.6); line([[X(256), Y(1.192)], [X(200), Y(1.194)], [X(146), Y(1.202)]], 1, 'rgba(255,255,255,.9)'); }
    line([[244, Y(1.25)], [244, Y(.94)]], 1.8); line([[268, Y(1.25)], [268, Y(.94)]], 1.8, 'rgba(140,136,180,.5)'); for (const x of [2, 510]) line([[x, Y(1.19)], [x, Y(.95)]], 2.4, 'rgba(140,136,180,.55)'); for (const y of [1.005, .972]) { g.fillStyle = '#c9cbe0'; g.beginPath(); g.arc(256, Y(y), 4.6, 0, 7); g.fill(); g.strokeStyle = '#8d8bb0'; g.lineWidth = 1.4; g.stroke(); } g.restore();
    // 袖
    g.save(); g.beginPath(); g.rect(512, 0, 256, 512); g.clip(); g.fillStyle = '#e9e7f2'; g.fillRect(512, 0, 256, 512); const D = d => (d + .075) / .447 * 508 + 2, V = u => 514 + u * 252; line([[512, D(-.012)], [768, D(-.012)]], 2, 'rgba(140,136,180,.55)');
    for (const [u, d0, u1, d1, w, b, f] of [[.10, .00, .16, .09, 8, 6], [.42, .01, .36, .12, 8, -6], [.62, .0, .68, .10, 7, 4, shL], [.88, .02, .82, .10, 7, -4, shL], [.05, .185, .30, .215, 9, 0], [.32, .20, .55, .188, 8, 0, shL], [.55, .215, .80, .20, 9, 0], [.80, .19, 1, .21, 7, 0, shL], [.12, .24, .20, .33, 8, 5], [.40, .23, .34, .34, 9, -5], [.62, .25, .70, .345, 8, 6], [.90, .24, .84, .34, 8, -5, shL], [.02, .335, .06, .362, 6, 0], [.26, .33, .27, .364, 6, 0], [.50, .33, .48, .364, 6, 0], [.75, .335, .77, .364, 6, 0], [.94, .33, .95, .362, 6, 0]]) leaf(V(u), D(d0), V(u1), D(d1), w, b, f); { const q = g.createLinearGradient(0, D(.33), 0, D(.372)); q.addColorStop(0, 'rgba(170,166,208,0)'); q.addColorStop(1, 'rgba(170,166,208,.55)'); g.fillStyle = q; g.fillRect(512, D(.33), 256, 60); } g.restore();
    // 脚。ひざをうっすら赤く
    g.save(); g.beginPath(); g.rect(768, 0, 130, 256); g.clip(); const Lk = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,150,130,${a})`); q.addColorStop(1, 'rgba(255,150,130,0)'); g.fillStyle = q; g.fillRect(768, 0, 130, 256); }; const kY = (.80 - .440) / .575 * 252 + 2; for (const x of [770, 896]) Lk(x, kY, 24, .42); g.restore();
    const t = this.map = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  },
};
// 顔と髪。あご先が原点（MI.chin の高さ）
const MiHead = {
  init() {
    if (this.W) return; const S = a => Kao.sp(a);
    this.W = S([0, .0120, .004, .0220, .010, .0342, .020, .0500, .032, .0632, .045, .0718, .060, .0785, .078, .0830, .100, .0852, .125, .0855, .150, .0830, .175, .0775, .200, .0650, .220, .0450, .232, .0230, .238, 0]);
    // 横顔。おでこから目もと、鼻先、口、あごへ、少しずつ奥へ入る
    this.F = S([0, .0560, .003, .0630, .008, .0668, .014, .0676, .020, .0668, .026, .0672, .031, .0683, .036, .0697, .042, .0705, .050, .0716, .060, .0730, .075, .0742, .095, .0752, .110, .0775, .125, .0805, .145, .0828, .165, .0815, .190, .0700, .212, .0500, .230, .0240, .238, 0]);
    this.R = S([0, .02, .03, .050, .06, .074, .10, .092, .14, .098, .175, .090, .205, .070, .226, .038, .238, 0]);
    this.J = S([0, 0, .4, .0006, .75, .0040, 1.05, .0130, 1.3, .0270, 1.5, .0410, 1.75, .0540, 3.1416, .048]);
  },
  at(th, y, o, plain) {
    const c = Math.cos(th), s = Math.sin(th), w = this.W(y), f = c > 0 ? this.F(y) + .0145 * (.72 + .28 * smooth(0, .02, y)) : this.R(y), e = 2 / (c > 0 ? 2.45 : 2.1), x = Math.sign(s) * Math.abs(s) ** e * w; let z = Math.sign(c) * Math.abs(c) ** e * f;
    if (c > 0 && !plain) { const ax = Math.abs(x), g = (a, b) => Math.exp(-((a / b) ** 2)); const up = Math.max(0, y - .0585); z += .0132 * g(x, .0060 + .035 * Math.max(0, .0585 - y)) * (y < .0585 ? g(y - .0585, .0062) : Math.exp(-((up / .0225) ** 1.7))); z -= .0042 * g(ax - .045, .022) * g(y - .099, .017); z += .0030 * g(ax - .050, .020) * g(y - .060, .018); z += .0018 * g(x, .012) * g(y - .0392, .0032) + .0016 * g(x, .011) * g(y - .0312, .0030) - .0012 * g(x, .014) * g(y - .0352, .0018); }
    return o.set(x, y, z);
  },
  face(lo) {
    this.init(); const nu = lo ? 32 : 60, ny = lo ? 22 : 52, rowY = u => u < .14 ? u / .14 * .08 : u < .62 ? lerp(.08, .36, (u - .14) / .48) : lerp(.36, 1, (u - .62) / .38), P = [], N = [], I = [], a = new V3(), b = new V3(), v = new V3(), rows = [], th = Array.from({ length: nu + 1 }, (_, i) => { const u = i / nu * 2 - 1; return Math.PI * Math.sign(u) * lerp(Math.abs(u), Math.abs(u) ** 1.9, .7); });
    for (let j = 0; j < 5; j++) rows.push(th.map(t => { const e = this.at(t, this.J(Math.abs(t)), a), k = j / 5, x = Math.sin(t) * .033, z = Math.cos(t) * .033 - .010, y = .020 + Math.max(0, Math.cos(t)) * -.006; return [lerp(x, e.x, k), lerp(y, e.y, Math.sin(k * 1.571) ** 1.6), lerp(z, e.z, k)]; })); for (let j = 0; j <= ny; j++) rows.push(th.map(t => { const p = this.at(t, lerp(this.J(Math.abs(t)), .2378, rowY(j / ny)), a); return [p.x, p.y, p.z]; }));
    const n = nu + 1; for (const r of rows) for (const p of r) P.push(...p); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < nu; i++) { const q = j * n + i; I.push(q, q + 1, q + n + 1, q, q + n + 1, q + n); } const g = Kao.geo(P, null, I), G = g.attributes.normal, Q = g.attributes.position;
    // 影がなめらかに割れるよう、向きを玉に近づける
    for (let i = 0; i < G.count; i++) { v.fromBufferAttribute(G, i); a.fromBufferAttribute(Q, i); if (i < 5 * n) { b.set(a.x, -.10, a.z).normalize(); v.lerp(b, .5).normalize(); } else { const f = smooth(-.03, .02, a.z); b.set(a.x * 1.05, (a.y - .105) * .32, a.z + .050).normalize(); v.lerp(b, f * .93).normalize(); } G.setXYZ(i, v.x, v.y, v.z); } return g;
  },
  // 表情の値。a: 左右の目の開き [左, 右]、l: 下まぶた、b: まゆ [高さ, 傾き（＋で内側が下がる）, 丸み]、m: 口 [半分の幅, 口角, 開き, 上の丸み]、r: ほおの赤み、w: 汗、p: 瞳の大きさ、e: 閉じた目の向き（＋で笑い）、g: 視線の上下
  MOOD: {
    n: { a: [1, 1], l: 0, b: [0, 0, 1], m: [.0105, .55, 0, 0], r: .32, w: 0, p: 1, e: -.7, g: 0 },
    smile: { a: [1, 1], l: .16, b: [.0022, -.04, 1.25], m: [.0205, 1, .0180, 0], r: .75, w: 0, p: 1.03, e: 1, g: 0 },
    angry: { a: [.90, .90], l: .06, b: [-.0055, .50, .3], m: [.0112, -.7, .0108, .5], r: .22, w: 0, p: .94, e: -.7, g: 0 },
    surprise: { a: [1.12, 1.12], l: -.08, b: [.0070, -.10, 1.5], m: [.0135, -.8, .0195, .8], r: .75, w: 0, p: .86, e: -.7, g: 0 },
    sad: { a: [.86, .86], l: .05, b: [.0010, -.42, .5], m: [.0095, -.75, 0, 0], r: .45, w: 0, p: 1, e: -.7, g: -.25 },
    shy: { a: [.88, .88], l: .14, b: [.0022, -.40, .7], m: [.0142, .15, .0085, .1], r: 1.25, w: 1, p: 1.02, e: -.7, g: -.2 },
    wink: { a: [0, 1], l: .12, b: [.0020, -.02, 1.2], m: [.0165, 1, 0, 0], r: .55, w: 0, p: 1.03, e: 1, g: 0 },
    dream: { a: [.44, .44], l: .16, b: [.0040, -.20, 1.3], m: [.0145, .9, 0, 0], r: .85, w: 0, p: 1, e: -.9, g: .2 },
    shut: { a: [0, 0], l: .1, b: [.0015, -.08, 1.2], m: [.0105, .7, 0, 0], r: .45, w: 0, p: 1, e: -.8, g: 0 },
  },
  U: () => ({ mA: { value: new THREE.Vector2(1, 1) }, mL: { value: 0 }, mB: { value: new V3(0, 0, 1) }, mM: { value: new THREE.Vector4(.0105, .55, 0, 0) }, mR: { value: .3 }, mW: { value: 0 }, mP: { value: 1 }, mE: { value: -.7 }, mG: { value: new THREE.Vector2() }, mT: { value: 0 } }),
  SK: `uniform vec2 mA,mG;uniform float mL,mR,mW,mP,mE,mT;uniform vec3 mB;uniform vec4 mM;varying vec3 kP;varying vec3 kN;varying float kX;
  float sg(float a,float b,float x,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
  float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}`,
  PAINT: `{vec2 p=kP.xy;float aa=max(fwidth(p.y),fwidth(p.x))*.8+1e-5,fr=smoothstep(.05,.30,kN.z)*step(0.,kP.z);vec3 c=diffuseColor.rgb,sk=c;const vec3 LN=vec3(.17,.055,.065);float ax=abs(p.x),sd=sign(p.x);
   /* ほおの赤み。強いときは、ななめの線も入れる */
   {float d=el(vec2(ax,p.y),vec2(.0550,.0610),vec2(.0200,.0105));c=mix(c,vec3(1.,.27,.25),.52*mR*exp(-d*d*1.1)*fr);float k=smoothstep(.55,1.1,mR);if(k>0.){float x=ax-.0550-(p.y-.0610)*.45,s=abs(fract(x/.0062+.5)-.5)*.0062;c=mix(c,vec3(.93,.25,.27),k*.62*(1.-smoothstep(.00045,.00045+aa*1.3,s))*step(abs(x),.0115)*(1.-smoothstep(.0036,.0046,abs(p.y-.0610+.10*x)))*fr);c=mix(c,vec3(1.,.36,.34),k*.16*exp(-pow(p.x/.030,2.)-pow((p.y-.071)/.007,2.))*fr);}}
   /* 鼻。小さな影と点 */
   c=mix(c,sk*vec3(.86,.60,.55),.85*(1.-smoothstep(.85,1.1,el(p,vec2(.0010,.0545),vec2(.0034,.0011))))*fr);c=mix(c,vec3(1.),.55*(1.-smoothstep(.7,1.1,el(p,vec2(-.0010,.0610),vec2(.0011,.0017))))*fr);
   {float s=-sign(kX+.001),k=smoothstep(.25,.6,abs(kX)),x=p.x*s;c=mix(c,sk*vec3(.90,.70,.66),k*.8*smoothstep(.0014,.0024,x)*(1.-smoothstep(.0060,.0074,x-(p.y-.0545)*.12))*sg(.0530,.0800,p.y,.003)*fr);}
   /* 口。mM: 半分の幅、口角、開き、上の丸み */
   {float w=mM.x,t=ax/w,op=mM.z*(1.+.0),cr=mM.y,my=.0355+(cr>0.?cr*.0040*(t*t-.35):cr*.0030*(t*t-.2)),up=my+mM.w*op*.42*sqrt(max(0.,1.-t*t)),q=1.-t*t,dn=my-op*(mM.w>.3?sqrt(max(0.,q)):pow(max(q,0.),.62));float on=step(.0006,op);
    float i1=on*smoothstep(-aa,aa,up-p.y)*smoothstep(-aa,aa,p.y-dn)*step(t,1.);vec3 mc=mix(vec3(.62,.14,.17),vec3(.42,.07,.11),smoothstep(.0,.006,p.y-(my-op*.35)));mc=mix(mc,vec3(.95,.42,.42),1.-smoothstep(.95,1.02,el(p,vec2(0.,my-op*.98),vec2(w*.66,op*.52))));mc=mix(mc,vec3(1.,.97,.96),smoothstep(-aa,aa,p.y-(up-min(op*.20,.0026)))*step(.006,op)*smoothstep(1.,.93,t));c=mix(c,mc,i1*fr);
    float th=.00062*(1.-.55*t*t),ed=min(abs(p.y-up),on>.5?abs(p.y-dn):1.),l=(1.-smoothstep(th-aa*.4,th+aa,on>.5?ed:abs(p.y-my)))*(1.-smoothstep(.98,1.04,t));c=mix(c,LN*mix(1.5,1.,on),l*fr);
    c=mix(c,LN*1.4,.85*(1.-smoothstep(.0004,.0004+aa,el(vec2(ax,p.y),vec2(w+.0004,my+.0003*sign(cr)),vec2(1.))))*fr);c=mix(c,sk*vec3(.90,.68,.64),.8*exp(-pow(p.x/.0060,4.)-pow((p.y-(min(dn,my)-.0062))/.0009,2.))*fr);}
   /* 目 */
   {const float EX=.0448,EW=.0262,EY=.0975;vec2 q=vec2(ax-EX,p.y-EY);float t=q.x/EW,o=clamp(sd>0.?mA.x:mA.y,0.,1.2),T2=t*t,vis=step(abs(t),1.);
    float U0=.0196*pow(max(0.,1.-pow(abs(t*(t<0.?1.:.985)),t<0.?2.1:3.0)),.62)-.0016*(1.-t)*.5-.0072*t*smoothstep(-.6,1.,t),L0=-.0180*pow(max(0.,1.-pow(abs(t),t<0.?2.2:3.2)),.70)-.0010*(1.-t)*.5-.0056*t*smoothstep(-.6,1.,t);
    float Cl=mE>0.?-.0050+.0088*mE*(1.-T2):-.0085+.0070*mE*(1.-T2)*.9+.0020*t;float oo=smoothstep(0.,.35,o),U=mix(Cl,U0*o+(1.-o)*(-.0040-.0050*t*step(0.,-mE)),oo),L=mix(Cl,L0+mL*.0125*(1.-T2),oo);U=max(U,L);
    float in1=smoothstep(-aa,aa,U-q.y)*smoothstep(-aa,aa,q.y-L)*vis;
    /* まぶたの影 */c=mix(c,sk*vec3(.93,.74,.70),.55*exp(-pow((t-.1)/1.05,4.))*sg(U,U+.0070,q.y,.0012)*fr);
    if(in1>0.){vec3 s=mix(vec3(1.05,1.08,1.12),vec3(.62,.66,.84),smoothstep(.0078,.0018,U-q.y));s=mix(s,vec3(.80,.86,.95),smoothstep(.75,1.,abs(t))*.7);
     vec2 g=vec2(mG.x*sd,mG.y),d=(q-vec2(-.0018,.0006)-g*vec2(.0050,.0040))/(vec2(.0164,.0190)*mP);float r=length(d),y=d.y;
     vec3 ir=mix(vec3(.065,.42,.49),vec3(.010,.115,.17),smoothstep(-.30,.65,y));ir=mix(ir,vec3(.20,.74,.74),smoothstep(.10,-.90,y)*.95);float an=atan(d.y,d.x),ray=.5+.5*sin(an*26.+sin(an*5.)*2.2);ir*=.90+.16*ray*smoothstep(.3,.7,r);
     ir=mix(ir,vec3(.62,1.,.95),.75*(1.-smoothstep(.75,1.,length((d-vec2(0.,-.60))/vec2(.56,.25))))*smoothstep(.92,.80,r));ir=mix(ir,vec3(.012,.10,.15),smoothstep(.83,.92,r));
     float pu=length((d-vec2(0.,.05))/vec2(.40,.50));ir=mix(ir,vec3(.008,.075,.115),1.-smoothstep(.88,1.02,pu));ir=mix(ir,vec3(.10,.50,.56),.55*(1.-smoothstep(.06,.16,abs(pu-.72)))*smoothstep(.2,-.6,y));
     ir=mix(ir,ir*.45,smoothstep(.0085,.0010,U-q.y));s=mix(s,ir,1.-smoothstep(1.-aa*70.,1.+aa*70.,r));
     /* つや。左右とも同じ側に入れる */vec2 h=vec2(d.x*sd,d.y);float w1=length((h-vec2(-.34,.40))/vec2(.27,.235)),w2=length((h-vec2(.36,-.44))/vec2(.135,.125)),w3=length((h-vec2(.30,.22))/vec2(.075,.075));float tw=1.+.05*sin(mT*2.1);s=mix(s,vec3(1.55),1.-smoothstep(.90,1.06,w1*tw));s=mix(s,vec3(1.4),1.-smoothstep(.86,1.1,w2));s=mix(s,vec3(1.2,1.35,1.35),.8*(1.-smoothstep(.8,1.2,w3)));c=mix(c,s,in1*fr);}
    /* 上まつげ。外へ太く、先は3本にはねる */
    vec3 lc=mix(vec3(.115,.045,.060),vec3(.035,.020,.040),smoothstep(-.9,-.1,t));float te=clamp(t,-1.03,1.);float Tk=mix(.0016,.0056,smoothstep(-1.,.62,t))*mix(.62,1.,oo),e=q.y-U;float lash=smoothstep(-aa,aa,Tk*sqrt(max(0.,1.-pow(abs(t),9.)))-e)*smoothstep(-aa*1.4,aa*.6,e+.0009)*vis;
    {float X=q.x-EW*.74,Y=q.y-mix(Cl*1.1+.0004,U0*o*.0+.0094*o-.0030*(1.-o),oo);for(int i=0;i<3;i++){float f=float(i),dn=mE>0.&&oo<.3?-.55:0.,ln=.0165-.0026*f,x1=X/ln,yc=Y+f*.0044+X*(.78-.12*f-dn*.3)-X*X*(30.-7.*f);lash=max(lash,smoothstep(-aa,aa,(.0040-.0009*f)*(1.-x1*x1*.45-x1*.55)-abs(yc))*step(0.,X)*step(x1,1.)*mix(step(f,.5),1.,oo));}}c=mix(c,lc,lash*fr);
    /* 下まつげと、二重の線 */
    c=mix(c,LN*.9,oo*.85*(1.-smoothstep(.00045*smoothstep(-.5,.9,t),.00045+aa*1.2,abs(q.y-L)))*sg(-.45,.98,t,.16)*vis*fr);{float X=q.x-EW*.62,hh=L-q.y;for(int i=0;i<2;i++){float f=float(i),b=X+f*.0050-hh*.5;c=mix(c,lc,oo*.8*smoothstep(-aa,aa,.0008*(1.-hh/.0027)-abs(b))*step(0.,hh)*step(hh,.0027)*fr);}}
    c=mix(c,LN*1.25,.8*oo*(1.-smoothstep(.00035,.00035+aa*1.3,abs(q.y-U0*min(o,1.)*.93-.0082+.0012*t)))*sg(-.62,.78,t,.12)*smoothstep(.25,.7,o)*fr);}
   /* まゆ */
   {float t=(ax-.0240)/.0420,y0=.1350+mB.x+mB.z*.0052*(1.-pow(t*2.-1.,2.))-.0044*t-mB.y*.0160*(.55-t)*1.,T=mix(.0024,.0012,t)*smoothstep(1.02,.7,t)*smoothstep(-.03,.10,t);c=mix(c,vec3(.050,.255,.300),.95*smoothstep(-aa,aa,T-abs(p.y-y0))*step(-.03,t)*step(t,1.02)*fr);}
   /* 汗 */if(mW>.01){vec2 q=p-vec2(-.0650,.0520);float d=q.y<0.?length(q)-.0029:max(abs(q.x)-.0029*(1.-q.y/.0085),q.y-.0085);float in1=(1.-smoothstep(-aa,aa,d));c=mix(c,vec3(.80,.94,1.),in1*mW*.9);c=mix(c,vec3(.35,.60,.75),mW*(1.-smoothstep(.0004,.0004+aa*1.2,abs(d)))*.8);}
   /* 前髪の影 */c=mix(c,sk*vec3(.86,.67,.70),.92*smoothstep(-.0016,.0016,p.y-(.1375-.0055*abs(sin(p.x*62.+.8))-.10*max(0.,ax-.030)))*(1.-.0)*smoothstep(.0,.10,1.-abs(p.x)*9.)*fr*.75);
   diffuseColor.rgb=c;}`,
  LAST: 'float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(mx>1.)outgoingLight*=(1.+(mx-1.)*.2)/mx;',
  skin(U) { return Toon.mat({}, { flat: 0, rim: .25, lamp: .4, last: this.LAST, kd: -1, key: 'mif', vertexColors: false, color: MiBody.C.skin, uniforms: U, vary: this.SK, extra: this.PAINT, vs: ['varying vec3 kP;varying vec3 kN;varying float kX;', 'kP=position;kN=normal;{vec3 kc=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-vec3(0.,.08,.06);kX=kc.x/length(kc);}'] }); },
  // ---- 髪。頭をおおう面の上を流れる束 ----
  // h: 0 がてっぺん、1 が頭の横のいちばん張った所、2 があごの下。off: 浮き
  hull(th, h, off, o) {
    const s = Math.sin(th), c = Math.cos(th), a = Math.min(h, 1) * 1.5708, k = Math.max(0, h - 1), sn = Math.sin(a) ** .72, sd = Math.abs(s), q = this.HX ||= Kao.sp([0, 1, .15, 1.035, .35, 1.055, .55, 1.03, .75, .965, .95, .87]), b = this.HB ||= Kao.sp([0, 1, .12, 1.03, .28, 1.035, .45, .985, .62, .89, .80, .77, .95, .68]), X = (.1050 + off) * q(Math.min(k, .95)), Z = c > 0 ? .1155 + off : (.1030 + off) * b(Math.min(k, .95)), e = 2 / 2.10; return o.set(Math.sign(s) * sd ** e * X * sn, .140 + (.1165 + off) * Math.cos(a) - k * .135, Math.sign(c) * Math.abs(c) ** e * Z * sn - .0085 - (1 - sn) * .005);
  },
  // 1束。c: [横の角度, 高さ h, 浮き] の並び、w: 横の角度の半分、e: 先のとがり、kd: 0 前髪 1 横 2 後ろ
  lock(H, c, w, o = {}) {
    const n = H.lo ? Math.ceil((o.n || 14) * .55) : o.n || 14, m = H.lo ? 4 : 6, cu = new THREE.CatmullRomCurve3(c.map(q => new V3(...q)), false, 'centripetal'), b0 = H.P.length / 3, id = H.id++, rnd = (id * .618) % 1, tk = o.tk || .006, p = new V3(), L = [], T = new V3(), S = new V3(), e = o.e || 3, bias = o.bias || 0;
    for (let j = 0; j <= n; j++) { const v = 1 - (1 - j / n) ** 1.45, q = cu.getPoint(v), W = w * lerp(o.r ?? .8, 1, smooth(0, .4, v)) * Math.pow(Math.max(0, 1 - v ** e), 1.05); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1; this.hull(q.x + u * W + bias * W * v * v * 0, q.y, q.z + (tk * (1 - u * u) - tk * .4 * Math.abs(u) ** 3) * Math.min(1, W / w * 1.1), p); L.push(p.clone()); } }
    const N = m + 1; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const g = (a, b) => L[clamp(b, 0, n) * N + clamp(a, 0, m)], q = g(i, j); T.subVectors(g(i + 1, j), g(i - 1, j)); S.subVectors(g(i, j - 1), g(i, j + 1)); const k = new V3().crossVectors(T, S).normalize(), r = new V3(q.x, (q.y - .13) * .8, q.z + .01).normalize(); if (k.dot(r) < 0) k.negate(); if (!(k.lengthSq() > .5)) k.copy(r); k.lerp(r, .62).normalize(); H.P.push(q.x, q.y, q.z); H.N.push(k.x, k.y, k.z); H.a.push(i / m * 2 - 1, j / n, rnd, o.kd || 0); H.s.push((j / n) ** 2 * (o.sw ?? .5), id * 1.7); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = b0 + j * N + i, d = a + N; H.I.push(a, d + 1, a + 1, a, d, d + 1); }
  },
  hair(lo) {
    this.init(); const H = { P: [], N: [], I: [], a: [], s: [], id: 1, lo }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41), j = k => (R() - .5) * 2 * k, lk = (...a) => this.lock(H, ...a), p = new V3();
    // 地の髪。頭をすっぽりおおう
    { const nu = lo ? 24 : 48, nv = lo ? 8 : 16, b = H.P.length / 3; for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), h = i / nv * lerp(.78, 1.69, smooth(.75, 1.25, a)); this.hull(t, h, h < .12 ? .004 : -.003, p); H.P.push(p.x, p.y, p.z); p.y = (p.y - .13) * .8; p.normalize(); H.N.push(p.x, p.y, p.z); H.a.push(((k * .37) % 1) * 1.6 - .8, i / nv * .8, .3, 3); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + nu + 2, q + 1, q, q + nu + 1, q + nu + 2); } } }
    // 後ろ。てっぺんから、あごの高さまで。下で少し広がり、先は内へ
    for (const [n, a0, h1, o0, o1, w, jt, fl] of [[13, 1.34, 1.88, .000, .001, .215, .035, -.004], [11, 1.46, 1.62, .005, .012, .250, .05, .009]]) for (let i = 0; i < n; i++) { const t = lerp(a0, 6.2832 - a0, i / (n - 1)) + j(.03), h = h1 + j(jt) - .02 * Math.cos(t); lk([[t, .02, o0], [t + j(.02), .55, o0 + .005], [t + j(.03), 1.0, o1], [t + j(.04), lerp(1.0, h, .6), o1 + .002], [t + j(.07), h, o1 + fl + j(.004)]], w, { e: 3.0, r: .9, tk: .0080, n: 18, sw: .55, kd: 2 }); }
    // 横。顔のわきを通って、あごの下まで
    for (const s of [1, -1]) { lk([[s * 1.18, .08, .002], [s * 1.24, .60, .006], [s * 1.26, 1.05, .006], [s * 1.25, 1.55, .003], [s * 1.18, 1.93, -.010]], .200, { e: 3.4, tk: .008, n: 18, sw: .5, kd: 1 }); lk([[s * .98, .10, .004], [s * 1.03, .60, .009], [s * 1.045, 1.0, .006], [s * 1.055, 1.42, -.001], [s * 1.02, 1.80, -.010]], .130, { e: 2.6, tk: .0065, n: 18, sw: .6, kd: 1 }); lk([[s * .86, .12, .004], [s * .905, .60, .011], [s * .93, .92, .007], [s * .955, 1.20, .000], [s * .945, 1.40, -.007]], .085, { e: 2.1, tk: .005, n: 14, sw: .6, kd: 1 }); }
    // 前髪。まゆの上で先がとがる
    for (const [t, h, w, dx, o, e] of [[-.86, 1.36, .150, .03, .001, 2.2], [.88, 1.36, .150, -.03, .001, 2.2], [-.58, 1.17, .204, .03, .005, 1.9], [.62, 1.20, .204, -.05, .005, 1.9], [-.29, 1.26, .204, .02, .008, 1.9], [.34, 1.15, .200, -.03, .008, 1.9], [.02, 1.29, .204, .02, .010, 1.9], [-.73, 1.22, .150, .02, .002, 2], [.75, 1.22, .150, -.02, .002, 2], [-.45, 1.00, .09, .02, .003, 1.7], [.18, .99, .08, -.02, .004, 1.7]]) lk([[t * .9, .03, .003], [t * .97, .50, .006 + o], [t, .82, .005 + o], [t + dx * .35, lerp(.82, h, .6), .001 + o], [t + dx, h, -.007 + o]], w, { e, r: .85, tk: .0062, n: 20, sw: .55, kd: 0 });
    // おだんご
    for (const s of [1, -1]) { const nu = lo ? 12 : 26, nv = lo ? 8 : 16, b = H.P.length / 3, C = new V3(s * .0860, .2330, -.056), ax = new V3(s * .72, .66, -.22).normalize(), X = new V3(0, 0, 1).cross(ax).normalize(), Y = new V3().crossVectors(ax, X), q = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const f = i / nv * 2.75, g = k / nu * 6.2832, sw = g * 3 * s + f * 3.4, r = .0335 * (1 - .05 * Math.cos(sw)); q.copy(ax).multiplyScalar(Math.cos(f)).addScaledVector(X, Math.sin(f) * Math.cos(g)).addScaledVector(Y, Math.sin(f) * Math.sin(g)); H.P.push(C.x + q.x * r, C.y + q.y * r, C.z + q.z * r); H.N.push(q.x, q.y, q.z); H.a.push(((sw / 6.2832 * 1) % 1 + 1) % 1 * 2 - 1, i / nv, .5, 4); H.s.push(.02, 0); if (i < nv && k < nu) { const w = b + i * (nu + 1) + k; H.I.push(w, w + nu + 2, w + 1, w, w + nu + 1, w + nu + 2); } } for (let i = 0; i < 3; i++) { const B = H.id; lk([[s * (1.75 + i * .22), .30, .004], [s * (1.95 + i * .2), .50, .012], [s * (2.05 + i * .2), .72, .013], [s * (2.0 + i * .2), .95, .008]], .07, { e: 1.8, tk: .004, n: 9, sw: .8, kd: 2 }); } }
    return Kao.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] });
  },
  hairMat(U) {
    return Toon.mat({}, { flat: 0, rim: .22, kd: -1, lamp: .7, key: 'mih', last: 'float hq=max(0.,outgoingLight.b-outgoingLight.g);outgoingLight.g+=hq*.55;outgoingLight*=1.+min(.22,hq*1.2);', vertexColors: false, color: 0xffffff, side: THREE.DoubleSide, uniforms: U, vary: 'uniform vec3 mB;varying vec4 hV;varying vec3 hP,hN;float sgh(float a,float b,float x){return smoothstep(a-.0012,a+.0012,x)*(1.-smoothstep(b-.0012,b+.0012,x));}', vs: ['attribute vec4 ha;attribute vec2 hs;uniform vec3 hL;uniform float hT;varying vec4 hV;varying vec3 hP,hN;', 'hV=ha;hP=position;hN=normal;vec3 hd=hL*hs.x*1.8;hd.z*=mix(1.,hL.z<0.?.12:1.,smoothstep(.0,.06,position.z));hd.x*=mix(1.,step(0.,hL.x*position.x)*.8+.2,smoothstep(.03,.07,abs(position.x)));transformed+=hd+vec3(sin(hT*1.7+hs.y),0.,cos(hT*1.3+hs.y*1.9))*hs.x*.0016;'],
      extra: `{float u=hV.x,v=hV.y,k=hV.w,w=fwidth(u);vec3 A=vec3(.045,.355,.375),D=vec3(.018,.175,.215),B=vec3(.17,.63,.62);vec3 c=A*(.93+.13*hV.z);c=mix(c,D,.55*smoothstep(.62,1.,v)*step(k,2.5));
       float ln=0.;ln+=smoothstep(.055,.0,abs(u-.40+.12*v))*.55+smoothstep(.045,.0,abs(u+.28-.10*v))*.65+smoothstep(.04,.0,abs(u+.66+.08*v))*.4;c=mix(c,D,.55*ln*smoothstep(.02,.22,v)*(1.-smoothstep(.25,.8,w))*step(k,2.5));
       if(k>2.5&&k<3.5){c=mix(c,D,.55);}
       if(k>3.5){float s=sign(hP.x);vec3 ax=normalize(vec3(s*.72,.66,-.22)),X=normalize(cross(vec3(0.,0.,1.),ax)),Y=cross(ax,X);float f=acos(clamp(dot(hN,ax),-1.,1.)),g=atan(dot(hN,Y),dot(hN,X)),q=abs(fract((g*3.*s+f*3.4)/6.2832)-.5)*2.;c=mix(c,D*.8,smoothstep(.88,.95,q)*smoothstep(.15,.5,f));c=mix(c,B,.75*sg0(.52,.80,f)*smoothstep(.70,.45,q)*step(-.2,hN.z));}
       /* つやの輪 */float th=atan(hP.x,hP.z+.01),zz=abs(fract(th*3.1+hV.z*.0)-.5)*2.,y=hP.y-.0115*zz-.004*abs(fract(th*9.3+.3)-.5);float b=sg0(.196,.2135,y)*step(k,2.5)*(1.-smoothstep(.30,.36,abs(fract(th*1.6+.25)-.5))*.85)*smoothstep(1.02,.75,abs(u));c=mix(c,B,.80*b);c=mix(c,B,.34*sg0(.186,.1915,y)*step(k,2.5)*step(.35,fract(th*6.2)));
       c=mix(c,D*.72,smoothstep(.86-w*.6,.97,abs(u))*(1.-smoothstep(.45,1.1,w))*step(k,2.5)*smoothstep(.10,.30,v)*.85);if(k<.5){float ax=abs(hP.x),t=(ax-.0240)/.0420,y0=.1350+mB.x+mB.z*.0052*(1.-pow(t*2.-1.,2.))-.0044*t-mB.y*.0160*(.55-t),T=mix(.0024,.0012,t)*smoothstep(1.02,.7,t)*smoothstep(-.03,.10,t),aa=fwidth(hP.y)+1e-5;c=mix(c,vec3(.010,.10,.135),.92*smoothstep(-aa,aa,T-abs(hP.y-y0))*step(-.03,t)*step(t,1.02)*step(0.,hN.z));}
       if(!gl_FrontFacing)c=D*.62;diffuseColor.rgb=c;}`.replace(/sg0\(([^,]+),([^,]+),/g, 'sgh($1,$2,') }, );
  },
};

// 手のしぐさ。胸の骨から見た [手首の位置, 指の向き, 親指の向き, 指の曲げ, 親指の曲げ]。r 右手、l 左手、h 首のかしげ [上下, 左右, 傾き]
const MIG = {
  clasp: { r: [[-.036, -.050, .152], [.80, -.60, .02], [.6, .8, 0], .30, .2], l: [[.046, -.036, .136], [-.80, -.60, .05], [-.6, .8, 0], .25, .2], h: [.02, 0, .03] },
  back: { r: [[-.052, -.028, -.128], [.85, -.50, 0], [.5, .85, 0], .35, .3], l: [[.052, -.014, -.142], [-.85, -.50, 0], [-.5, .85, 0], .35, .3], h: [-.03, 0, -.05] },
  ear: { r: [[-.170, .312, .070], [.20, .96, -.20], [-.15, .20, -.96], .22, .1], l: [[.195, -.120, .06], 0, 0, .3, .2], h: [.05, -.10, .06] },
  cheek: { r: [[-.094, .284, .116], [.02, .97, -.22], [-.86, -.1, -.5], .16, .0], l: [[-.030, .100, .150], [-.95, .1, .1], [0, 1, .1], .45, .3], h: [.02, 0, .24] },
  shy: { r: [[-.04, .06, .165], [.90, .25, .1], [-.2, .95, 0], .5, .3], l: [[.098, .275, .128], [-.16, .92, -.12], [.90, .1, -.42], .70, .35], h: [.10, .10, -.13] },
  thumb: { r: [[-.200, -.100, .06], 0, 0, .3, .2], l: [[.172, .175, .205], [-.72, .12, .68], [.1, .99, .05], 1.5, -.7], h: [-.03, .04, -.14] },
  joy: { r: [[-.030, .150, .182], [.09, .95, .22], [.1, .2, -.97], .06, .0], l: [[.030, .150, .182], [-.09, .95, .22], [-.1, .2, -.97], .06, .0], h: [-.04, 0, .09] },
  wave: { r: [[-.215, .315, .120], [-.10, .99, .05], [1, .1, 0], .08, .1], l: [[.198, -.120, .05], 0, 0, .3, .2], h: [-.02, 0, .10] },
  tell: { r: [[-.190, .085, .190], [.10, .38, .90], [-.75, .66, -.17], .28, .1], l: [[.050, .010, .150], [-.85, -.2, .2], [-.2, .97, 0], .35, .2], h: [0, 0, .04] },
  gasp: { r: [[-.075, .230, .150], [.35, .90, .05], [-.75, .3, -.55], .35, .2], l: [[.075, .222, .150], [-.35, .90, .05], [.75, .3, -.55], .35, .2], h: [-.09, 0, 0] },
};
const MIMOOD = { smile: ['joy', 'wave', 'tell', 'joy'], angry: ['ear'], surprise: ['gasp'], sad: ['clasp'], shy: ['shy'], wink: ['thumb'], dream: ['cheek'], shut: ['clasp'], n: ['tell', 'clasp', 'tell', 'ear'] };
// 街の人の骨組みに、ミナトの体と動きを着せる
const MiWear = {
  geo() { return this.G ||= [slim(MiBody.body()), slim(MiBody.body(1))]; },
  heads() { return this.H ||= [[MiHead.face(), MiHead.hair()], [MiHead.face(1), MiHead.hair(1)]]; },
  mat() {
    if (this.M) return this.M; const m = this.M = Toon.mat({ map: MiBody.tex() }, { flat: 0, kd: 'v', key: 'mi', lamp: .4, last: 'outgoingLight+=smoothstep(.66,.7,rm)*(diffuseColor.rgb*.8+gRim*(.12+.5*smoothstep(-.1,.7,dot(wN,gSun)))*smoothstep(-.05,.3,dot(diffuseColor.rgb,vec3(.33))))*.5;float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(mx>.85)outgoingLight*=(.85+(mx-.85)*.2)/mx;' }), f = m.onBeforeCompile;
    // 太ももは、奥行きだけ少し奥へずらす。動きの中でスカートを突き抜けて見えないように
    m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n{float lg=step(${BONE.thl}.-.5,skinIndex.x)*step(skinIndex.x,${BONE.shr}.+.5)*smoothstep(.33,.47,position.y);if(lg>0.){vec4 q=projectionMatrix*(mvPosition-vec4(0.,0.,.085*lg,0.));gl_Position.z=q.z/q.w*gl_Position.w;}}`); }; return m;
  },
  // 考えている物（プリン）のふきだし
  puff() {
    if (!this.pf) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; const L = '#5b6a94', B = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }, cloud = k => { g.beginPath(); for (const [x, y, r] of [[78, 92, 44], [120, 62, 46], [172, 64, 44], [206, 100, 40], [186, 140, 42], [132, 150, 44], [84, 138, 40], [140, 104, 56]]) B(x, y, r + k); g.fill(); }; g.fillStyle = L; cloud(5); g.beginPath(); B(62, 204, 18); B(32, 236, 11); g.fill(); g.fillStyle = '#fff'; cloud(0); g.beginPath(); B(62, 204, 13); B(32, 236, 7); g.fill();
      g.lineWidth = 5; g.strokeStyle = '#6b4a2c'; g.fillStyle = '#eef2fa'; g.beginPath(); g.ellipse(140, 142, 60, 13, 0, 0, 7); g.fill(); g.strokeStyle = '#8792b4'; g.stroke(); g.strokeStyle = '#7a4a20'; g.fillStyle = '#ffd766'; g.beginPath(); g.moveTo(108, 76); g.lineTo(98, 136); g.quadraticCurveTo(140, 152, 182, 136); g.lineTo(172, 76); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe9a6'; g.beginPath(); g.moveTo(116, 96); g.lineTo(110, 130); g.lineTo(122, 134); g.lineTo(125, 98); g.fill(); g.fillStyle = '#a3551c'; g.beginPath(); g.moveTo(108, 78); g.quadraticCurveTo(104, 96, 114, 96); g.quadraticCurveTo(120, 86, 128, 94); g.quadraticCurveTo(136, 112, 144, 96); g.quadraticCurveTo(152, 86, 158, 98); g.quadraticCurveTo(170, 108, 172, 78); g.ellipse(140, 76, 32, 12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,220,170,.7)'; g.beginPath(); g.ellipse(130, 73, 12, 4, -.1, 0, 7); g.fill(); const t = this.pf = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.pf, alphaTest: .5, fog: false })); s.center.set(0, 0); s.visible = false; return s;
  },
  on(p) {
    MiBody.rig(); const B = p.bones, W = MiBody, k = BONE, add = p.root; for (let i = 14; i < W.W.length; i++) { const b = new THREE.Bone(); W.loc[i].decompose(b.position, b.quaternion, b.scale); B.push(b); B[W.par[i]].add(b); } for (const i of [k.ftl, k.ftr]) B[i].position.set(0, -MI.k2, 0);
    p.mesh.material = this.mat(); p.mesh.bind(new THREE.Skeleton(B, W.inv), new THREE.Matrix4()); p.lod = this.geo(); p.mesh.geometry = p.lod[0]; B[k.head].remove(p.face); p.face.material.dispose(); p.tex.dispose(); p.cv.width = p.cv.height = 1; const U = p.mU = { ...MiHead.U(), hL: { value: new V3() }, hT: { value: 0 } }, H = this.heads()[0], g = p.face = new THREE.Group(); p.fm = new THREE.Mesh(H[0], MiHead.skin(U)); p.hm = new THREE.Mesh(H[1], MiHead.hairMat(U)); for (const m of [p.fm, p.hm]) { m.frustumCulled = false; m.receiveShadow = true; g.add(m); } p.hm.castShadow = true; p.pf = this.puff(); g.add(p.pf); g.position.set(0, MI.chin - MI.hd[1], -MI.hd[2]); B[k.head].scale.setScalar(1.06); B[k.head].add(g);
    add.scale.setScalar(1); p.rig = MI; p.sk = Array.from({ length: MI.NS }, () => [0, 0]); p.g = { r: new V3(), l: new V3(), rq: new THREE.Quaternion(), lq: new THREE.Quaternion(), rw: 0, lw: 0, c: [.3, .2, .3, .2], h: [0, 0, 0] }; p.snap = 1; p.hv = new V3(); p.hp = new V3(); p.ht = -1; p.eb = 1; p.nb = 2; p.gz = new THREE.Vector2(); p.gt = new THREE.Vector2(); p.ng = 1; for (const f of ['pose', 'paint', 'blinking', 'feel', 'wake', 'sleep']) p[f] = this.F[f]; return p;
  },
  // 台詞の中身で、表情を細かく分ける
  feel(m, t) { if (!t || !this.G) return m; if ((m === 'n' || m === 'smile' || m === 'shut') && /プリン|甘いもの|スイーツ|チョコ|ケーキ|おやつ/.test(t)) return 'dream'; if (m !== 'smile') return m; if (/なんでもない|好きか|好きです|うれしい|待ってました|泣い|照れ|内緒|顔を見せて/.test(t)) return 'shy'; if (/やった|お見事|完璧|さすが|任せて|ばっちり|決まり|大成功/.test(t)) return 'wink'; return m; },
  q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), m1: new THREE.Matrix4(), v1: new V3(), v2: new V3(), v3: new V3(), v4: new V3(),
  // 指の向き f と親指の向き t から、手の向きを決める
  turn(f, t, o) { const y = this.v1.set(...f).normalize().negate(), z = this.v2.set(...t).normalize(), x = this.v3.crossVectors(y, z).normalize(); z.crossVectors(x, y); return o.setFromRotationMatrix(this.m1.makeBasis(x, y, z)); },
  // いまのしぐさ。話すときは表情に合わせ、待っている間はときどき変える
  gest(p) {
    if (p.showG) return p.showG; const T = G.time, talk = Talk.on && Talk.p === p; if (p.post === 'fear') return 'gasp'; if (p.post === 'phone') return 'ear'; if (p.post === 'cross') return 'clasp'; if (talk || p.mood !== 'n') { const L = MIMOOD[p.mood] || MIMOOD.n, i = talk ? (Talk.i || 0) + (Talk.id || '').length : 0; return L[Math.abs(i) % L.length]; } if (p.reach > .3) return 'tell'; const n = Math.floor(T / 7 + (p.phase0 || 0)); return ['clasp', 0, 'ear', 0, 'back', 'clasp', 0, 'ear'][((n * 5) % 8 + 8) % 8];
  },
  // スカート。脚に押されて上がり、走ると後ろへなびく
  skirt(p, dt, S) {
    const B = p.bones, k = BONE, L = this.pts ||= Array.from({ length: 18 }, () => [new V3(), .05]), q = this.q1.copy(B[0].quaternion).invert(), W = this.skW ||= Array.from({ length: MI.NS }, (_, i) => { const a = i / MI.NS * 6.2832, u = MiBody.skirt0(a, 0, new V3()), v = MiBody.skirt0(a, 1, new V3()), r0 = Math.hypot(u.x, u.z), r1 = Math.hypot(v.x, v.z); return [Math.sin(a), Math.cos(a), r0, Math.atan2(r1 - r0, u.y - v.y)]; }); let n = 0;
    for (const [t, s] of [[k.thl, k.shl], [k.thr, k.shr]]) { const T = B[t], Q = this.q2.copy(T.quaternion).multiply(B[s].quaternion), kn = this.v4.set(0, -MI.k1, 0).applyQuaternion(T.quaternion).add(T.position); for (const f of [.25, .4, .55, .7, .85, 1]) { const o = L[n++]; o[0].lerpVectors(T.position, kn, f).sub(B[0].position).applyQuaternion(q); o[1] = lerp(.066, .046, f); } for (const f of [.12, .25, .4]) { const o = L[n++]; o[0].set(0, -MI.k2 * f, 0).applyQuaternion(Q).add(kn).sub(B[0].position).applyQuaternion(q); o[1] = .046; } }
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), vx = p.v.x * c - p.v.z * s, vz = p.v.x * s + p.v.z * c, sp = p.walk > .2 ? 1 : 0, yr = p.lastYaw === undefined ? 0 : Math.atan2(Math.sin(p.yaw - p.lastYaw), Math.cos(p.yaw - p.lastYaw)) / Math.max(dt, .004); p.lastYaw = p.yaw; const y0 = MI.WB - MI.B0, T = G.time, st = Math.max(1, Math.ceil(dt / .017)), h = dt / st;
    const lu = MiBody.loc[MI.SK + 1], Lu = Math.hypot(lu.elements[12], lu.elements[13], lu.elements[14]), LA = MI.WB - MI.HEM + .01, Lw = LA - Lu, hy = B[0].position.y + y0 - .02, fl = hy < LA ? Math.acos(clamp(hy / LA, 0, 1)) : 0;
    // 脚の点 (o: 外向き, d: 下向き) に触れない、いちばん小さい角度
    const need = (o, d, r) => { const l = Math.hypot(o, d); return Math.atan2(o, d) + Math.asin(Math.min(.6, r / l)); };
    for (let i = 0; i < MI.NS; i++) { const [X, Z, r0, a0] = W[i]; let nu = fl - a0, k = this.kp ||= []; k.length = 0; for (const [v, r] of L) { let o = v.x * X + v.z * Z; if (o < .0) continue; const l = Math.abs(v.x * Z - v.z * X), d = y0 - v.y; if (l > .20) continue; const w = (r + .024) * (1 - smooth(.07, .20, l)); k.push([o *= 1.05, d, w]); const q = Math.hypot(o - r0, d); if (q > .08 && q < Lu + .05) nu = Math.max(nu, need(o - r0, d, w) - a0); }
      nu = Math.min(nu, 1.75); const drag = (-(vx * X + vz * Z) * .052) * sp, tg = clamp(Math.max(nu, clamp(drag, -.10, .42) + Math.min(.30, Math.abs(yr) * .035) + Math.sin(T * 1.6 + i * 1.3) * .008 + (sp ? Math.sin(p.phase * 2 + i) * .03 : 0)), -.10, 1.75), Q = p.sk[i]; if (S) { Q[0] = tg; Q[1] = 0; } else for (let j = 0; j < st; j++) { Q[1] += ((tg - Q[0]) * 150 - Q[1] * 14) * h; Q[0] += Q[1] * h; } if (Q[0] < nu) { Q[0] = nu; if (Q[1] < 0) Q[1] = 0; } Q[0] = clamp(Q[0], -.12, 1.75);
      const a = a0 + Q[0], jr = r0 + Lu * Math.sin(a), jd = Lu * Math.cos(a); let lo = Q[0] > 0 ? Q[0] * .55 * smooth(.25, .8, Q[0]) : 0, n2 = -9; for (const [o, d, w] of k) { const l = Math.hypot(o - jr, d - jd); if (l > .06 && l < Lw + .03 && Math.hypot(o - r0, d) > Lu) n2 = Math.max(n2, need(o - jr, d - jd, w)); } const fy = hy - jd; if (fy < Lw) n2 = Math.max(n2, Math.acos(clamp(fy / Lw, 0, 1))); lo = clamp(Math.min(lo, a - n2), -1.1, 1.5); Q[2] = S ? lo : lerp(Q[2] ?? lo, lo, 1 - Math.exp(-22 * dt));
      const A = B[MI.SK + i * 2], D = B[MI.SK + i * 2 + 1]; A.rotation.set(-Q[0], i / MI.NS * 6.2832, 0, 'YXZ'); D.rotation.set(Q[2], 0, 0); }
  },
  F: {
    feel(m, t) { return MiWear.feel(m, t); }, wake() {}, sleep() {},
    // 顔の値を、いまの表情へすぐに合わせる
    paint(force, blink = 0, open = 0) { if (!force) return; this.snap = 1; this.eb = 1; MiWear.face(this, 9, 0); },
    blinking(dt, open = 0) {
      if ((this.nb -= dt) < 0) { this.eb = 0; this.nb = Math.random() < .2 ? .24 : rand(2, 5); } this.eb = Math.min(1, this.eb + dt / .19); if ((this.ng -= dt) < 0) { this.ng = rand(.9, 3.2); this.gt.set((Math.random() - .5) * .9, (Math.random() - .5) * .4); if (Math.random() < .6 || this.say) this.gt.set(0, 0); } this.gz.lerp(this.gt, 1 - Math.exp(-24 * dt)); MiWear.face(this, 13 * dt, open); MiWear.sway(this, dt);
    },
    pose() {
      this._h ||= new V3(); this.phase0 ??= rand(6); const now = G.time, dt = clamp(now - (this.pt ?? now), 0, .06), S = this.snap; this.pt = now; this.snap = 0;
      const B = this.bones, k = BONE, w = Math.min(1, this.walk / 1.2), sp = Math.max(1.2, this.walk), J = Gait.jog(sp) * w, D = Gait.dash(sp) * w, c = this.crouch, ph = this.phase, n = ph / 6.2832, co = Math.cos(ph), F = this._F ||= new V3(0, 0, 1), arm = this.arm || 0, a = this.aim, st = this.sit || 0, P0 = this.phase0, T = now + P0, br = Math.sin(T * 1.75);
      this.root.position.set(this.p.x, this.y0 + (this.hop || 0), this.p.z); this.root.rotation.set(0, this.yaw, 0);
      // 腰と上体。立っている間は片足に体重をのせ、ゆっくり入れかえる
      const idle = (1 - w) * (1 - st) * (1 - c), ws = (this.ws || 0) * idle, sway = ws * .028 + Math.sin(T * .6) * .004 * idle, roll = Math.sin(ph) * .055 * w + ws * .060, py = -co * lerp(.12, .17, J) * w, hop = this.gn === 'joy' || this.gn === 'thumb' ? Math.max(0, Math.sin(Math.min(1, (this.gT || 0) * 2.6) * Math.PI)) * .016 : 0;
      const hy = lerp(MI.B0 - .003 - Math.abs(ws) * .004 - c * .30 - w * .022 - J * .038 + Gait.bob(n, sp) * w * .85, (this.sitH ?? .55) * .92, st); B[0].position.set(sway, hy, -.018 * J - .010 * c); B[0].rotation.set(.08 * J + .06 * D, py + ws * .07, roll);
      const lean = .01 + w * .035 + J * .13 + D * .08 + c * .14 - this.hurt * .6 - .02 * idle + br * .006; B[1].position.set(sway * 1.15, hy + (MI.B1 - MI.B0), -.012 * J - .010 * c); B[1].rotation.set(lean - this.aimP * a * .5, (.32 * a - py * 1.35 * (1 - a)) - ws * .05, -roll * .95);
      // しぐさ
      const g = this.g, gn = MiWear.gest(this); if (gn !== this.gn) { this.gn = gn; this.gT = 0; } this.gT = (this.gT || 0) + dt; const Q = MIG[gn], e = S ? 1 : 1 - Math.exp(-8.5 * dt), hang = s => this._h.set(s * (.200 + .012 * w), -.140 + br * .003, .030 + .02 * idle), fr = 1 - Math.max(w, arm);
      const one = (s, d, pos, qu, key, ci) => { const x = d && fr > .02 ? this._h.set(...d[0]) : hang(s); if (gn === 'wave' && s < 0) { x.x += Math.sin(now * 9) * .012; } if (d) x.y += br * .003; pos.lerp(x, e); const want = d?.[1] ? 1 : 0; if (want) { MiWear.turn(d[1], d[2], MiWear.q2); if (gn === 'wave' && s < 0) MiWear.q2.premultiply(MiWear.q1.setFromAxisAngle(F, Math.sin(now * 9) * .30)); if (g[key] < .02) qu.copy(MiWear.q2); else qu.slerp(MiWear.q2, e); } g[key] = lerp(g[key], want, e); g.c[ci] = lerp(g.c[ci], d ? d[3] : .46, e); g.c[ci + 1] = lerp(g.c[ci + 1], d ? d[4] : .22, e); }; one(-1, Q?.r, g.r, g.rq, 'rw', 0); one(1, Q?.l, g.l, g.lq, 'lw', 2); for (let i = 0; i < 3; i++) g.h[i] = lerp(g.h[i], (Q?.h?.[i] || 0) * fr, e);
      const hd = B[k.head]; hd.position.set(MI.hd[0], MI.hd[1] - MI.B1, MI.hd[2]); hd.rotation.set(-lean * .8 - this.aimP * a * .4 + this.nod + g.h[0] + Math.sin(T * .9) * .014 + this.reach * Math.sin(now * 3.7) * .03, -.26 * a + this.turn + (this.hl || 0) + g.h[1] - py * .3, g.h[2] + roll * .1 + Math.sin(T * .47) * .018 + (this.mood === 'sad' ? .04 : 0));
      // 銃と両腕
      const G0 = B[k.gun]; G0.position.set(lerp(-.015, -.045, a), lerp(.120, .262, a) + Math.sin(ph * 2) * .012 * w, lerp(.200, .262, a) - this.kick * .035); G0.rotation.set(lerp(.55, -lean - this.aimP * .5, a) - this.kick * .10, lerp(.55, -.30, a), 0); G0.updateMatrix(); const R0 = this._r0 ||= new V3(), L0 = this._l0 ||= new V3(), rh = this._rh ||= new V3(), lh = this._lh ||= new V3(); rh.copy(g.r); lh.copy(g.l);
      if (w > .01) { const A = lerp(.42, .85, J) + .15 * D, bend = lerp(.30, 1.35, J), sw = (s, th) => { const f = th + bend * lerp(.8, 1.2, clamp(th + .5, 0, 1)); return this._h.set(s * (MI.sh[0] + lerp(.085, .055, J)), MI.sh[1] - MI.B1 - .97 * (MI.l1 * Math.cos(th) + MI.l2 * Math.cos(f)), MI.sh[2] + .97 * (MI.l1 * Math.sin(th) + MI.l2 * Math.sin(f))); }; rh.lerp(sw(-1, co * A - .08), w * (1 - arm)); lh.lerp(sw(1, -co * A - .08), w * (1 - arm)); }
      if (arm > .01) { rh.lerp(R0.set(-.010, -.046, -.050).applyMatrix4(G0.matrix), arm); lh.lerp(L0.set(.036, -.072, -.034).applyMatrix4(G0.matrix), arm); } if (this.fell) { rh.set(-.24, -.05, .12); lh.set(.10, .06, .18); }
      const Sy = MI.sh[1] - MI.B1, pole = this._p ||= new V3(), up = fr * Math.max(g.rw, g.lw), wr = ik(B[k.uar], B[k.far], R0.set(-MI.sh[0], Sy, MI.sh[2]), rh, MI.l1, MI.l2, pole.set(-.45 - .35 * fr * g.rw, -1, lerp(-1.2, gn === 'back' ? -1.6 : -.35, up)), F).clone(), wl = ik(B[k.ual], B[k.fal], L0.set(MI.sh[0], Sy, MI.sh[2]), lh, MI.l1, MI.l2, pole.set(.45 + .35 * fr * g.lw, -1, lerp(-1.2, gn === 'back' ? -1.6 : -.35, up)), F);
      const E = this._e ||= new THREE.Euler(), hand = (h, s, fq, qu, wt, cu, th) => { const H = B[h], v = this._w ||= new V3(); v.set(0, -1, 0).applyQuaternion(fq); H.quaternion.copy(MiWear.q2.copy(fq).invert()).multiply(MiWear.turn([v.x - s * .06, v.y - .10, v.z + .02], [-s * .45, v.z * .8 + .05, 1 - Math.max(0, v.z) * .5], MiWear.q1)); if (wt > .01) H.quaternion.slerp(MiWear.q2.copy(fq).invert().multiply(qu), wt); if (arm > .01) { MiWear.turn(s < 0 ? [.06, -.20, .97] : [-.42, .02, .90], s < 0 ? [.10, .97, .2] : [.05, .99, .1], MiWear.q1).premultiply(G0.quaternion); H.quaternion.slerp(MiWear.q2.copy(fq).invert().multiply(MiWear.q1), arm); } const f = lerp(lerp(cu, 1.05, J * (1 - wt)), 1.15, arm); for (let i = 0; i < 4; i++) { const v = s < 0 && i === 0 ? lerp(f, .55, arm) : f * (1 + (i - 1.5) * .07), sp2 = (1.5 - i) * -.05 * (1 - Math.min(1, f)); B[h + 1 + i * 2].rotation.set(sp2, 0, -s * v * .95); B[h + 2 + i * 2].rotation.set(0, 0, -s * v * 1.15); } const t = lerp(th, .5, Math.max(arm, J * (1 - wt))), W0 = MiBody.loc[h + 9]; B[h + 9].quaternion.setFromRotationMatrix(W0).multiply(MiWear.q1.setFromEuler(E.set(-t * .5, 0, -s * t * .5))); B[h + 10].rotation.set(0, 0, -s * t * .9); const rx = (1 - wt) * (1 - arm); if (rx > .01) { const u = v.set(0, -1, 0).applyMatrix4(MiWear.m1.extractRotation(W0)); B[h + 9].quaternion.slerp(MiWear.q1.setFromUnitVectors(u, this._h.set(-s * .30, -.86, .42).normalize()).multiply(MiWear.q2.setFromRotationMatrix(W0)), rx); } if (s > 0) { g.up = lerp(g.up || 0, gn === 'thumb' ? fr : 0, e); if (g.up > .01) { const u = v.set(0, -1, 0).applyMatrix4(MiWear.m1.extractRotation(W0)), q = MiWear.q1.setFromUnitVectors(u, this._h.set(0, .10, .995)); B[h + 9].quaternion.slerp(q.multiply(MiWear.q2.setFromRotationMatrix(W0)), g.up); B[h + 10].quaternion.slerp(MiWear.q2.identity(), g.up); } } }; hand(MI.RH, -1, wr, g.rq, g.rw * fr, g.c[0], g.c[1]); hand(MI.LH, 1, wl, g.lq, g.lw * fr, g.c[2], g.c[3]);
      // 脚。立ち止まると、つま先を少し内へ向ける
      const go = Math.hypot(this.v.x, this.v.z) > .3 ? Math.atan2(this.v.x, this.v.z) - this.yaw : 0, X = Math.sin(go), Z = Math.cos(go), bk = Z < -.3 ? .5 : 1, o = this.lo ||= {}, tr = Math.max(w, this.tr || 0), HJ = MI.B0 - MI.hip;
      for (const [t, s, f, sd, off] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, .5]]) { Gait.leg(n + off, sp, o); const fy = MI.ank + (o.y - .1) * bk * tr * .88, rel = Math.max(0, -sd * ws) * idle, W1 = ik(B[t], B[s], R0.set(sway + sd * MI.hx, hy - HJ + sd * Math.sin(roll) * MI.hx, -sd * MI.hx * Math.sin(py)), L0.set(sd * lerp(.062 + c * .05, .040, J) + o.x * X * w + rel * sd * .012, fy + st * (this.sitY || 0) + rel * .006, o.x * Z * w * .92 + (1 - w) * (sd * .012 * (1 - st) + rel * .045 + c * sd * .15) + st * .36), MI.k1, MI.k2, pole.set(sd * lerp(-.03, .10, c), 0, 1), F); B[f].position.set(0, -MI.k2, 0); B[f].quaternion.copy(W1).invert().multiply(MiWear.q1.setFromEuler(E.set(o.r * w * (bk < 1 ? .3 : 1) + rel * .10, sd * lerp(-.03, .10, w), 0))); }
      MiWear.skirt(this, dt, S); const far = this.mesh.geometry === this.lod[1] ? 1 : 0, H = MiWear.heads()[far]; if (this.hm.geometry !== H[1]) { this.fm.geometry = H[0]; this.hm.geometry = H[1]; }
      this.root.updateMatrixWorld(true); this.headP.set(0, .082, .03).applyMatrix4(hd.matrixWorld); this.eye.copy(this.headP); this.chestP.set(0, .2, 0).applyMatrix4(B[1].matrixWorld); this.hipP.setFromMatrixPosition(B[0].matrixWorld);
    },
  },
  // 表情を、いまの値から目当ての値へ寄せる
  face(p, k, open) {
    const U = p.mU, M = MiHead.MOOD[p.mood] || MiHead.MOOD.n, e = Math.min(1, k > 5 ? 1 : 1 - Math.exp(-k)), bl = p.eb < 1 ? 1 - Math.sin(Math.min(1, p.eb * 1.2) * Math.PI) ** .8 : 1, A = p.ea ||= [1, 1], v = (o, a) => { o.value = lerp(o.value, a, e); }; for (let i = 0; i < 2; i++) A[i] = lerp(A[i], M.a[i], e); U.mA.value.set(A[0] * bl, A[1] * bl); v(U.mL, M.l); v(U.mR, M.r); v(U.mW, M.w); v(U.mP, M.p); if (Math.min(A[0], A[1]) > .3 ? bl > .95 : 1) U.mE.value = M.e; const b = U.mB.value; b.set(lerp(b.x, M.b[0], e), lerp(b.y, M.b[1], e), lerp(b.z, M.b[2], e)); const say = open > .1 ? open : 0, m = U.mM.value; if (!p.say && !say) p.mo = lerp(p.mo ?? M.m[2], M.m[2], e); else p.mo = lerp(p.mo ?? 0, .002 + say * .0135 * (M.m[2] > .01 ? 1.25 : 1), Math.min(1, e * 2.2)); m.set(lerp(m.x, M.m[0] * (say ? 1 - .15 * say : 1), e), lerp(m.y, say && M.m[1] < 0 ? M.m[1] * .5 : M.m[1], e), p.mo, lerp(m.w, M.m[3], e)); U.mG.value.set(p.gz.x, p.gz.y + M.g); U.mT.value = U.hT.value = G.time;
    const on = p.mood === 'dream' ? 1 : 0; p.pk0 = lerp(p.pk0 || 0, on, Math.min(1, e * 1.1)); const f = p.pf; f.visible = p.pk0 > .05; if (f.visible) { const s = .165 * p.pk0 * (1 + .025 * Math.sin(G.time * 2.4)); f.scale.set(s, s, 1); f.position.set(.100, .262 + .004 * Math.sin(G.time * 1.7), .02); }
  },
  // 髪は、頭から少し遅れてついてくる
  sway(p, dt) {
    const a = this.v1.set(0, .05, -.05).applyMatrix4(p.face.matrixWorld), x = p.hp, v = p.hv; if (p.ht < 0 || a.distanceTo(x) > .8) { x.copy(a); v.set(0, 0, 0); p.ht = 0; } const n = Math.max(1, Math.ceil(dt / .012)), h = Math.min(dt, .06) / n; for (let i = 0; i < n && dt; i++) { v.addScaledVector(v, -9 * h); v.x += (a.x - x.x) * 180 * h; v.y += (a.y - x.y) * 260 * h; v.z += (a.z - x.z) * 180 * h; x.addScaledVector(v, h); } const L = p.mU.hL.value.copy(x).sub(a); L.y *= .6; const l = L.length(); if (l > 1e-5) L.multiplyScalar(.05 * Math.tanh(l / .05) / l); L.applyMatrix4(this.m1.extractRotation(p.face.matrixWorld).transpose());
  },
};
