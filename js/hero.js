// 主人公。黒いフードに銀の仮面、割れたマント。ホーム画面と街の三人称で同じ部品を使う
const Hero = {
  // 毛束：3点の曲線に沿って先細りにする
  lock(a, b, c, w, flat = .45, n = 8, S = 7) {
    const A = new V3(...a), B = new V3(...b), C = new V3(...c), P = [], I = [], up = new V3(), t1 = new V3(), n1 = new V3(), q = new V3();
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(B, 2 * t * (1 - t)).addScaledVector(C, t * t); t1.copy(B).sub(A).multiplyScalar(1 - t).addScaledVector(q.copy(C).sub(B), t).normalize();
      up.set(p.x, (p.y - 1.68) * .6, p.z).normalize(); const side = n1.crossVectors(t1, up).normalize().clone(), nor = side.clone().cross(t1).normalize(), r = w * (1 - t) ** .75 * (.75 + .5 * Math.sin(Math.min(1, t * 2.2) * Math.PI * .5)) + .0006;
      for (let k = 0; k < S; k++) { const g = k / S * 6.2832; P.push(p.x + side.x * Math.cos(g) * r + nor.x * Math.sin(g) * r * flat, p.y + side.y * Math.cos(g) * r + nor.y * Math.sin(g) * r * flat, p.z + side.z * Math.cos(g) * r + nor.z * Math.sin(g) * r * flat); }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < S; k++) { const x = i * S + k, y = i * S + (k + 1) % S; I.push(x, y, x + S, y, y + S, x + S); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  // 頭の形：あごに向けて細くする
  skull() {
    const g = new THREE.SphereGeometry(1, 40, 32), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, x * .5 + .5, y * .5 + .5); const d = Math.max(0, -y), f = Math.max(0, z); x *= .079 * (1 - .52 * d ** 1.7); z = z * (z > 0 ? .088 : .096) * (1 - .24 * d ** 2) + d * d * .02 * f; y *= y < 0 ? .122 : .108; p.setXYZ(i, x, y, z);
    } g.computeVertexNormals(); return g;
  },
  // 平らな面だけで形を作る。面は center の外側を向き、both なら裏からも見える
  facet(T, center = [0, 0, 0], both) {
    const P = [], a = new V3(), b = new V3(), c = new V3(), n = new V3(), o = new V3(...center); for (const [p, q, r] of T) { a.set(...p); b.set(...q); c.set(...r); n.crossVectors(b.clone().sub(a), c.clone().sub(a)); if (n.lengthSq() < 1e-12) continue; const f = n.dot(a.clone().add(b).add(c).divideScalar(3).sub(o)) < 0; if (!f || both) P.push(...p, ...q, ...r); if (f || both) P.push(...p, ...r, ...q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  },
  // 輪をつないで面を張る
  loft(R, center, both) { const T = []; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < R[j].length - 1; i++) { const a = R[j][i], b = R[j][i + 1], c = R[j + 1][i], d = R[j + 1][i + 1]; T.push([a, b, d], [a, d, c]); } return this.facet(T, center, both); },
  mir(h) { return [...h.slice(1).reverse().map(([x, y, z]) => [-x, y, z]), ...h]; },
  // 仮面：額の広い、あごの細い盾。正面の板と、横へ折れる板でできている
  shell() {
    const row = (y, xm, xe, zc, zm, ze) => this.mir([[0, y, zc], [xm, y, zm], [xe, y - .004, ze]]), g = this.loft([row(.112, .022, .04, .066, .064, .04), row(.088, .042, .064, .088, .084, .046), row(.03, .05, .077, .102, .096, .05), row(-.03, .043, .072, .11, .098, .048), row(-.074, .027, .052, .113, .098, .05), row(-.128, .013, .021, .104, .096, .072), row(-.14, .011, .015, .09, .088, .07)], [0, 0, -.1]), p = g.attributes.position, U = [];
    for (let i = 0; i < p.count; i++) U.push(p.getX(i) / .17 + .5, (p.getY(i) + .15) / .27); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
  },
  // 仮面の絵。V字に走る白い稲妻と、頬の水色。glow は光る線だけを描く
  mask(glow) {
    const t = Tex.canvas(1024, g => {
      const X = x => (x / .17 + .5) * 1024, Y = y => (1 - (y + .15) / .27) * 1024, P = (c, q) => { for (const s of [-1, 1]) { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(s * x), Y(y))); g.closePath(); g.fill(); } };
      const V = () => P('#ffffff', [[0, -.052], [.017, -.004], [.022, -.014], [.031, .002], [.061, .078], [.08, .068], [.074, .042], [.052, -.01], [.047, -.002], [.036, -.052], [.028, -.032], [0, -.082]]), C = () => P('#25d3f5', [[.05, -.034], [.082, -.006], [.08, -.05], [.045, -.084]]);
      if (glow) { g.clearRect(0, 0, 1024, 1024); V(); C(); return; }
      g.fillStyle = '#8ea3ba'; g.fillRect(0, 0, 1024, 1024); P('#a3b7cc', [[0, .12], [.03, .12], [.03, .03], [0, -.04]]); P('#7d92aa', [[.05, .12], [.09, .12], [.09, .02], [.055, .02]]); P('#5f738a', [[0, -.08], [.027, -.03], [.05, -.02], [.09, .02], [.09, -.15], [0, -.15]]); P('#7f95ad', [[0, -.078], [.02, -.062], [.03, -.09], [.018, -.15], [0, -.15]]); P('#202833', [[.046, -.02], [.052, -.034], [.047, -.084], [.032, -.108], [.03, -.092]]); V(); C();
    }); t.anisotropy = 4; return t;
  },
  // 頭：頭の骨の中心を原点にする
  makeHead() {
    const g = new THREE.Group(), h = new Builder(), H = (q, m, c) => h.add('m', q, m, c), S = this.shell();
    const f = new THREE.Mesh(S, Toon.mat({ map: this.mask() }, { flat: 0, rim: .35, spec: 0, key: 'heroF', vertexColors: false })), l = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ map: this.mask(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); for (const q of [f, l]) { q.position.set(0, -.002, .004); q.rotation.x = .1; q.frustumCulled = false; g.add(q); }
    // フード：開き口、厚い額、頭頂、後ろの順に、角ばった輪をつなぐ
    const Z = (p, z) => this.mir(p.map(([x, y], i) => [x, y, z[i]])), R = [Z([[0, .132], [.05, .108], [.084, .042], [.085, -.045], [.074, -.125], [.066, -.2]], [.142, .132, .108, .092, .088, .1]), Z([[0, .182], [.074, .146], [.114, .06], [.118, -.05], [.128, -.14], [.156, -.222]], [.122, .098, .062, .046, .05, .07]), Z([[0, .212], [.092, .162], [.134, .066], [.138, -.05], [.156, -.15], [.2, -.232]], [.012, 0, -.02, -.02, -.012, 0]), Z([[0, .162], [.074, .126], [.104, .05], [.11, -.05], [.13, -.15], [.17, -.235]], [-.122, -.122, -.128, -.132, -.128, -.11]), Z([[0, .05], [.03, .04], [.045, 0], [.052, -.06], [.066, -.15], [.09, -.235]], [-.168, -.168, -.17, -.17, -.165, -.15])];
    H(this.loft([R[0], R[1]], [0, -.03, -.3]), null, 0x485164); H(this.loft(R.slice(1), [0, -.03, -.03]), null, 0x39414f); const e = R[4], T = []; for (let i = 0; i < 5; i++) T.push([e[i], e[i + 1], e[10 - i]], [e[i + 1], e[9 - i], e[10 - i]]); H(this.facet(T, [0, 0, 0]), null, 0x39414f);
    const o = R[0].map(([x, y, z]) => [x * .985, y * .985, z - .004]), k = R[0].map(([x, y]) => [x * .72, y * .8, .012]); H(this.loft([o, k], [0, -.03, .6].map((v, i) => i < 2 ? v : v), true), null, 0x0b0d12); const C = []; for (let i = 0; i < k.length - 1; i++) C.push([k[i], k[i + 1], [0, -.03, .01]]); H(this.facet(C, [0, 0, -.5]), null, 0x07080c);
    g.add(h.group({ m: Toon.mat({}, { rim: .55, spec: 0, key: 'hero' }) }, 1)); return g;
  },
  // 体の部品。骨ごとの座標で A(骨, 形, 位置, 色) に渡す。光る部品は L に渡す
  parts(A, L, hands) {
    const B = BONE, ink = 0x232833, jk = 0x3b4354, jk2 = 0x4d5669, pan = 0x323947, gry = 0x8a93a4, lt = 0xc4cbd6, wht = 0xf0f2f6, cy = 0x25d3f5, org = 0xf27a2e, blk = 0x12141b, pf = (pts, z, d, m, c, bn = B.chest) => A(bn, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }), m || xf(0, 0, z), c);
    // 腰：太いベルト、下げた革ひも
    A(B.hips, new THREE.SphereGeometry(1, 20, 14), xf(0, -.005, 0, 0, 0, 0, .162, .125, .12), pan); A(B.hips, Cyl(.15, .156, .05, 24), xf(0, .072, 0, .02, 0, -.03, 1, 1, .76), blk); A(B.hips, rbox(.07, .046, .016, .006), xf(.012, .072, .117), jk2); A(B.hips, rbox(.04, .02, .02, .004), xf(.012, .072, .12), gry);
    for (const [x, r] of [[.07, .32], [-.075, -.2]]) A(B.hips, rbox(.03, .05, .016, .005), xf(x, .035, .112, 0, 0, r), jk2); for (const [a, b] of [[[.07, .02, .118], [.13, -.12, .118]], [[.13, -.12, .118], [.185, -.2, .06]], [[.185, -.2, .06], [.175, -.02, -.02]]]) A(B.hips, limb(a, b, .0095, .0096, 6), null, gry); A(B.hips, rbox(.03, .038, .014, .004), xf(.13, -.12, .122, 0, 0, .4), lt); L(B.hips, rbox(.008, .06, .006, .002), xf(.102, -.052, .13, 0, 0, .4), cy);
    // 胴：腹だけに見える明るいシャツ、胸からあご下まで続く黒い装甲
    A(B.chest, new THREE.LatheGeometry([[.142, -.06], [.136, .03], [.146, .12], [.176, .24], [.196, .33], [.18, .4], [.115, .44], [.05, .46]].map(p => new THREE.Vector2(...p)), 26), xf(0, 0, 0, 0, 0, 0, 1, 1, .7), lt);
    const F = (T, c, both = true, o = [0, .25, -.3]) => A(B.chest, this.facet(T, o, both), null, c), quad = (a, b, c, d) => [[a, b, c], [a, c, d]], pair = f => [-1, 1].flatMap(s => f(s));
    A(B.chest, Cyl(.075, .15, .2, 9), xf(0, .47, .004, .1), 0x0c0e14);
    F(pair(s => [...quad([0, .43, .15], [s * .1, .42, .13], [s * .13, .3, .15], [0, .33, .19]), ...quad([0, .33, .19], [s * .13, .3, .15], [s * .1, .17, .14], [0, .13, .165])]), blk, false); // 胸板
    F(pair(s => [...quad([0, .395, .175], [s * .06, .405, .165], [s * .078, .345, .178], [0, .33, .212]), ...quad([0, .33, .212], [s * .078, .345, .178], [s * .034, .26, .186], [0, .235, .198])]), 0x5a6478, false);
    F(pair(s => [...quad([s * .085, .33, .172], [s * .13, .34, .152], [s * .125, .25, .156], [s * .05, .235, .18]), ...quad([s * .045, .225, .178], [s * .115, .24, .16], [s * .09, .16, .152], [s * .012, .17, .172])]), 0x3d4555, false); for (const s of [-1, 1]) { A(B.chest, Cyl(.014, .014, .02, 8), xf(s * .064, .372, .176, 1.4), gry); } L(B.chest, rbox(.008, .05, .008, .002), xf(0, .29, .212, -.3), cy);
    A(B.chest, limb([-.13, .2, .125], [.09, .08, .125], .02, .0201, 6), null, jk2); A(B.chest, rbox(.075, .05, .022, .004), xf(-.05, .155, .145, 0, -.1, -.5), wht); A(B.chest, rbox(.045, .04, .024, .004), xf(.012, .122, .146, 0, 0, -.5), lt);
    // ブルゾン：肩幅が広く、裾へ細くなる。前を開けて羽織り、裾はリブ
    const G = (y0, y1, r0, r1, o0, o1, c, k = 1) => { const P = [], I = [], n = 26, m = 7; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = j / m, op = lerp(o0, o1, v), a = lerp(op, 6.2832 - op, i / n), r = lerp(r0, r1, v) + Math.sin(v * Math.PI) * .014 * k + Math.sin(a * 5 + v * 9) * .004 * k; P.push(Math.sin(a) * r, lerp(y0, y1, v), Math.cos(a) * r * .74 - .006); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = j * (n + 1) + i, y = x + n + 1; I.push(x, x + 1, y, x + 1, y + 1, y); } for (const f of [0, 1]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => f && i % 3 !== 1 ? v * .97 : v), 3)); q.setIndex(f ? I.map((v, i, t) => t[i - i % 3 + [0, 2, 1][i % 3]]) : I); q.computeVertexNormals(); A(B.chest, q, null, f ? 0x4a5264 : c); } };
    G(-.03, .27, .19, .246, .42, .56, jk); G(.27, .4, .246, .225, .56, .74, jk); G(.4, .465, .225, .12, .74, .9, jk, 0); G(-.085, -.025, .182, .19, .42, .42, blk, .2);
    for (const s of [-1, 1]) { A(B.chest, new THREE.SphereGeometry(1, 16, 12), xf(s * .2, .39, -.004, 0, 0, s * -.36, .125, .078, .112), jk); A(B.chest, limb([s * .1, .462, .03], [s * .25, .425, .02], .006, .0061, 6), null, gry); }
    // 左前の白い返し：肩から腹へ細くなる大きな三角
    const W = [[.075, .425, .165], [.2, .395, .128], [.198, .29, .152], [.092, -.005, .158], [.076, .1, .178], [.07, .28, .192]]; F([[W[0], W[1], W[2]], [W[0], W[2], W[5]], [W[5], W[2], W[4]], [W[4], W[2], W[3]]], wht); F(W.map((p, i) => { const q = W[(i + 1) % 6], b = ([x, y, z]) => [x, y, z - .014]; return quad(p, q, b(q), b(p)); }).flat(), gry);
    const on = (x, y, w, h, c, r = 0) => A(B.chest, Box(w, h, .004), xf(x, y, .1935 - (x - .07) * .31 - Math.max(0, y - .28) * .1 - Math.max(0, .28 - y) * .08, .06, .3, r), c); on(.152, .385, .07, .011, ink, -.2); on(.165, .355, .012, .008, ink); on(.182, .35, .012, .008, ink); on(.115, .3, .006, .04, ink, .05); on(.15, .29, .006, .04, ink, .05); on(.1, .235, .006, .03, ink, -.6); on(.115, .18, .006, .05, 0x6f9fc4, .3); on(.082, .2, .012, .012, org);
    A(B.chest, limb([.2, .3, .15], [.17, .12, .155], .013, .0131, 6), null, blk); A(B.chest, rbox(.045, .05, .022, .004), xf(.176, .16, .158, 0, .5, .15), gry);
    L(B.chest, rbox(.012, .11, .008, .002), xf(.14, .03, .147, 0, .6, .5), cy); L(B.chest, rbox(.016, .035, .01, .002), xf(-.15, .372, .15, 0, -.5, .3), cy); for (const y of [.27, .16]) A(B.chest, rbox(.05, .09, .024, .005), xf(-.168, y, .148, 0, -.72, .05), jk2); A(B.chest, rbox(.052, .014, .028, .003), xf(-.168, .305, .15, 0, -.72, .05), lt);
    // 首まわり：外へ張り出す尖った襟を2段。あごの下は黒く落とす
    for (const [s, k] of [[-1, 1.06], [1, 1]]) { const p = (x, y, z) => [s * x * k, y, z];
      F([...quad(p(.05, .4, .185), p(.105, .5, .125), p(.262 * k, .565, .075), p(.2, .43, .13)), [p(.105, .5, .125), p(.15, .545, -.02), p(.262 * k, .565, .075)], ...quad(p(.15, .545, -.02), p(.15, .52, -.12), p(.24, .47, -.07), p(.262 * k, .565, .075)), ...quad(p(.262 * k, .565, .075), p(.24, .47, -.07), p(.22, .42, .02), p(.2, .43, .13))], jk2);
      F([...quad(p(.045, .375, .2), p(.19, .455, .135), p(.268 * k, .44, .115), p(.115, .345, .188)), [p(.268 * k, .44, .115), p(.19, .455, .135), p(.24, .43, .02)]], jk);
      A(B.chest, limb(p(.055, .402, .188), p(.262 * k, .567, .077), .0028, .0029, 5), null, 0x6b7589); A(B.chest, limb(p(.262 * k, .567, .077), p(.24, .47, -.07), .0028, .0029, 5), null, 0x6b7589); A(B.chest, limb(p(.115, .345, .19), p(.268 * k, .44, .117), .0028, .0029, 5), null, 0x6b7589); }
    // 背中へ落ちる、灰色のもう一枚のフード
    { const c = (y, x, z, q) => this.mir([[0, y - q, -z - .02], [x * .55, y - q * .4, -z], [x, y + .02, -z + .07]]); A(B.chest, this.loft([c(.52, .15, .12, 0), c(.47, .22, .2, .02), c(.38, .23, .225, .05), c(.31, .17, .2, .08), c(.3, .12, .16, .07)], [0, .4, 0]), null, 0x707b8d); }
    // 腕：ふくらんだ袖、リブの袖口、黒い手袋
    for (const [u, f, s] of [[B.ual, B.fal, 1], [B.uar, B.far, -1]]) {
      A(u, new THREE.SphereGeometry(.106, 16, 12), xf(0, -.02, 0), jk); A(u, limb([0, -.01, 0], [0, -.15, 0], .104, .11, 16), null, jk); A(u, limb([0, -.15, 0], [0, -.28, 0], .11, .088, 16), null, jk); A(f, new THREE.SphereGeometry(.089, 14, 10), null, jk); A(f, limb([0, 0, 0], [0, -.09, 0], .089, .096, 16), null, jk); A(f, limb([0, -.09, 0], [0, -.185, 0], .096, .062, 16), null, jk); A(f, limb([0, -.178, 0], [0, -.228, 0], .054, .05, 14), null, blk);
      for (const y of [-.06, -.2]) A(u, new THREE.TorusGeometry(y < -.1 ? .102 : .107, .0045, 5, 18).rotateX(1.5708), xf(0, y, 0, .14), ink); A(f, new THREE.TorusGeometry(.092, .0045, 5, 18).rotateX(1.5708), xf(0, -.05, 0, -.12), ink);
      A(u, rbox(.02, .13, .11, .006), xf(s * .104, -.13, .002), jk2); A(u, rbox(.008, .03, .046, .003), xf(s * .115, -.16, -.006), lt); A(u, rbox(.008, .008, .092, .002), xf(s * .115, -.092, .002), wht); L(u, rbox(.012, .09, .012, .003), xf(s * .108, -.118, .062), cy); L(f, rbox(.034, .007, .034, .002), xf(s * .036, -.202, .026), cy);
      if (hands) { A(f, limb([0, -.2, 0], [0, -.25, 0], .04, .036, 12), null, blk); A(f, rbox(.068, .092, .05, .014), xf(0, -.288, .006), ink); A(f, rbox(.05, .03, .05, .008), xf(0, -.27, .008), jk2); A(f, limb([0, -.3, .022], [0, -.33, .038], .0165), null, ink); }
    }
    // 脚：足首でしぼったパンツ、灰色の靴下、厚底のスニーカー
    for (const [t, sh, ft, s] of [[B.thl, B.shl, B.ftl, 1], [B.thr, B.shr, B.ftr, -1]]) {
      A(t, limb([0, .04, 0], [0, -.2, 0], .102, .098, 16), null, pan); A(t, limb([0, -.2, 0], [0, -.43, 0], .098, .078, 16), null, pan); A(sh, new THREE.SphereGeometry(.079, 14, 10), null, pan); A(sh, limb([0, 0, 0], [0, -.14, 0], .078, .084, 16), null, pan); A(sh, limb([0, -.14, 0], [0, -.255, 0], .084, .056, 16), null, pan); A(sh, limb([0, -.25, 0], [0, -.285, 0], .052, .05, 16), null, blk); A(sh, limb([0, -.28, 0], [0, -.4, 0], .043, .042, 14), null, gry);
      A(t, limb([s * .097, -.06, .012], [s * .08, -.4, .012], .0055, .0056, 6), null, gry); A(sh, limb([s * .08, -.02, .014], [s * .07, -.22, .014], .0055, .0056, 6), null, gry); if (s > 0) { A(t, new THREE.TorusGeometry(.094, .011, 6, 20).rotateX(1.5708), xf(0, -.27, 0, 0, 0, .16), blk); A(t, rbox(.03, .034, .016, .005), xf(.03, -.265, .092, 0, .3), gry); L(t, rbox(.007, .06, .006, .002), xf(.055, -.33, .078, 0, .6, -.1), cy); }
      const sole = (y, h, k, c) => { const o = new THREE.Shape(); o.moveTo(-.04 * k, -.095 * k); o.quadraticCurveTo(0, -.12 * k, .04 * k, -.095 * k); o.bezierCurveTo(.056 * k, -.02, .05 * k, .05, .062 * k, .11); o.bezierCurveTo(.064 * k, .19 * k, .03 * k, .222 * k, 0, .222 * k); o.bezierCurveTo(-.03 * k, .222 * k, -.064 * k, .19 * k, -.062 * k, .11); o.bezierCurveTo(-.05 * k, .05, -.056 * k, -.02, -.04 * k, -.095 * k); A(ft, new THREE.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 6 }), xf(0, y, 0, Math.PI / 2, 0, 0), c); };
      sole(-.08, .02, 1.02, org); sole(-.05, .032, 1, wht); A(ft, rbox(.1, .034, .1, .01), xf(0, -.066, -.052), org); A(ft, new THREE.SphereGeometry(1, 18, 12), xf(0, -.044, .115, .1, 0, 0, .058, .042, .098), lt); A(ft, new THREE.SphereGeometry(1, 16, 10), xf(0, -.046, .168, 0, 0, 0, .046, .03, .05), jk2); A(ft, new THREE.SphereGeometry(1, 16, 12), xf(0, -.018, .045, .38, 0, 0, .052, .056, .1), blk); A(ft, rbox(.1, .074, .09, .02), xf(0, -.016, -.045), lt); A(ft, limb([0, -.02, -.012], [0, .055, -.018], .055, .059, 14), null, blk); A(ft, rbox(.056, .1, .02, .008), xf(0, .05, .046, -.32), jk2); A(ft, rbox(.03, .06, .014, .005), xf(0, .038, -.078, .15), org); for (const x of [-1, 1]) { A(ft, rbox(.008, .034, .12, .003), xf(x * .053, -.03, .03, .25), jk2); A(ft, rbox(.006, .01, .06, .002), xf(x * .058, -.014, .04, .5), org); } for (let i = 0; i < 3; i++) L(ft, rbox(.058, .009, .01, .003), xf(0, .016 - i * .015, .072 + i * .022, .5, 0, i % 2 ? .22 : -.22), cy);
    }
  },
  // マントの絵：黒から灰、裾は水色。白い幾何学模様を散らす
  capeTex() {
    return this.cT ||= (() => { const t = Tex.canvas(512, g => {
      const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#1b1f29'); q.addColorStop(.35, '#2f3645'); q.addColorStop(.66, '#4a5468'); q.addColorStop(.76, '#3f7f9c'); q.addColorStop(.9, '#25d3f5'); q.addColorStop(1, '#7ff0ff'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); const r = seeded(5), T = (x, y, s, f, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(f ? x : x + s, y + s); g.fill(); };
      for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if (r() < .55) T(20 + x * 54, 110 + y * 50, 50, r() < .5, r() < .3 ? '#e4e9f0' : r() < .5 ? '#8c96a8' : '#262c38'); g.strokeStyle = '#eef6fa'; g.lineWidth = 6; g.lineJoin = 'miter'; for (const x of [70, 330]) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + (i % 2) * 40, 330 + i * 18); g.stroke(); } g.fillStyle = '#25d3f5'; for (const [x, y] of [[150, 150], [420, 210], [280, 90]]) g.fillRect(x, y, 7, 60);
    }); t.anisotropy = 4; return t; })();
  },
  // 裾が4つに割れて尖るマント。位置 u での長さ
  tails(u) { const x = u * 4, k = Math.min(3, Math.floor(x)), f = x - k, L = [1, .84, .9, 1][k], p = [.3, .55, .45, .7][k]; return L * (1 - .36 * (f < p ? 1 - f / p : (f - p) / (1 - p)) ** 1.15); },
  // 風になびく布。fn(u, v, t, out) が点の位置を返す
  cloth(nu, nv, fn, out, inn, map) {
    const g = new THREE.BufferGeometry(), I = [], p = new Float32Array((nu + 1) * (nv + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(I); if (map) { const U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) U.push(i / nu, 1 - j / nv * this.tails(i / nu)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); }
    const m = new THREE.Group(); for (const [c, side] of [[out, THREE.FrontSide], [inn, THREE.BackSide]]) { const q = new THREE.Mesh(g, Toon.mat(map ? { map } : {}, { rim: .7, key: map ? 'heroC' : 'hero', vertexColors: false, color: c, side })); q.castShadow = side === THREE.FrontSide; q.receiveShadow = true; q.frustumCulled = false; m.add(q); }
    const o = new V3(); m.wave = t => { let k = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, t, o); p[k++] = o.x; p[k++] = o.y; p[k++] = o.z; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m;
  },
  // 立ち姿。骨の向きを直接決めて、街と同じ部品を置く
  build() {
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(), b = new Builder(), k = BONE, ink = 0x1c2029, at = [], frame = (a, c, f = [0, 0, 1]) => { const p = new V3(...a), y = p.clone().sub(new V3(...c)).normalize(), z = new V3(...f); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(new V3().crossVectors(y, z), y, z).setPosition(p); }; root.add(body);
    const sR = [-.235, 1.42, -.01], eR = [-.385, 1.185, -.03], wR = [-.272, 1.165, .2], sL = [.235, 1.42, -.01], eL = [.455, 1.215, -.07], wL = [.215, 1.035, .06]; at[k.hips] = xf(0, .94, 0); at[k.chest] = xf(0, 1.04, 0); at[k.uar] = frame(sR, eR); at[k.far] = frame(eR, wR, [0, 1, 0]); at[k.ual] = frame(sL, eL); at[k.fal] = frame(eL, wL, [0, .3, 1]);
    for (const [t, s, f, hip, kn, an, toe] of [[k.thr, k.shr, k.ftr, [-.092, .97, 0], [-.112, .53, .035], [-.125, .1, -.02], -.2], [k.thl, k.shl, k.ftl, [.092, .96, 0], [.172, .54, .1], [.235, .1, .035], .5]]) { at[t] = frame(hip, kn); at[s] = frame(kn, an); at[f] = xf(an[0], .1, an[2], 0, toe); }
    const put = m => (bn, g, q, c) => b.add(m, g, q ? at[bn].clone().multiply(q) : at[bn], c), A = (g, q, c) => b.add('m', g, q, c); this.parts(put('m'), put('l'), false);
    // 手：右は銃をにぎり、左は腰にあてる
    const G2 = (c, r) => A(limb(c[0], c[1], r), null, ink); A(limb(wR, [-.264, 1.168, .228], .036), null, ink); A(rbox(.05, .078, .062, .018), xf(-.262, 1.17, .235, .1, .2, .1), ink); for (let i = 0; i < 4; i++) { const y = 1.142 + i * .0195; G2([[-.284, y, .262], [-.262, y + .002, .284]], .0102); G2([[-.262, y + .002, .284], [-.236, y + .002, .272]], .0098); } G2([[-.24, 1.198, .21], [-.226, 1.206, .256]], .0112);
    A(limb(wL, [.17, 1.022, .066], .034), null, ink); A(rbox(.052, .032, .078, .013), xf(.168, 1.022, .078, .25, -.75, .25), ink); for (let i = 0; i < 4; i++) G2([[.148 + i * .008, 1.032 - i * .012, .114 - i * .004], [.096 + i * .008, 1.02 - i * .016, .124 - i * .002]], .0095);
    body.add(b.group({ m: Toon.mat({}, { rim: .8, spec: 0, key: 'hero' }), l: this.neon() }, 1));
    // 風に流れるマント
    const T = this.capeTex(); this.cloths = [this.cloth(32, 18, (u, v, t, o) => {
      const l = v * this.tails(u), a = lerp(1.05, 5.23, u), back = (1 - Math.cos(a)) / 2, w = smooth(.12, 1, l), r = lerp(.255, .39, w), f = Math.sin(t * 2.2 - l * 5 + u * 9); o.set(Math.sin(a) * r * (1 + .06 * Math.sin(u * 25) * w) + w * w * (.16 + .03 * Math.sin(t * 1.5)) + f * .02 * w, 1.45 - l * 1.02 - .045 * Math.abs(Math.sin(a)) * (1 - w) + w * w * (.05 + .03 * Math.sin(t * 1.9 + u * 6)), Math.cos(a) * r * lerp(.74, .8, w) - .02 - w * w * .1 * back + f * .018 * w);
    }, 0xffffff, 0x9fb0c4, T)]; body.add(...this.cloths);
    const head = this.head = this.makeHead(); head.position.set(0, 1.668, .018); head.scale.setScalar(1.02); body.add(head); this.gunAt = new THREE.Group(); body.add(this.gunAt); const d = new V3(-.2, .97, .1).normalize(), y = new V3(.1, .1, -1); y.addScaledVector(d, -y.dot(d)).normalize(); const zz = d.clone().negate(), xx = new V3().crossVectors(y, zz); this.gunAt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, zz)); this.gunAt.position.set(-.262, 1.172, .248); this.update(0); return this;
  },
  neon() { return this.nM ||= new THREE.MeshBasicMaterial({ vertexColors: true }); },
  // 装備中のメイン武器を持たせる
  hold(it) {
    if (this.item === it) return; this.item = it; const m = G.gun.model(it), g = new THREE.Group(), hide = new Set([m.hand, m.rh, m.flash, m.shell]); for (const c of m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); } g.position.set(0, .082, -.052); this.gunAt.clear(); this.gunAt.add(g);
  },
  update(t) { for (const c of this.cloths) c.wave(t); const k = Math.sin(t * 1.5); this.body.position.y = k * .003; this.head.rotation.set(.05 + Math.sin(t * .8) * .02, Math.sin(t * .33) * .16 - .1, .05); },
};
