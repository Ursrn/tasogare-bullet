// 主人公。黒いフードに銀の仮面、割れたマント。ホーム画面と街の三人称で同じ部品を使う
const Hero = {
  H: 1.12, W: 1.03, AL: 1.12, // 背の高さと横幅の倍率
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
      const K = Skin.now, hx = c => '#' + c.toString(16).padStart(6, '0'), V = () => P(K.mark ? hx(K.mark) : '#ffffff', [[0, -.052], [.017, -.004], [.022, -.014], [.031, .002], [.061, .078], [.08, .068], [.074, .042], [.052, -.01], [.047, -.002], [.036, -.052], [.028, -.032], [0, -.082]]), C = () => P(K.glow ? hx(K.glow) : '#25d3f5', [[.05, -.034], [.082, -.006], [.08, -.05], [.045, -.084]]);
      if (glow) { g.clearRect(0, 0, 1024, 1024); V(); C(); return; }
      const f = k => { if (!K.plate) return k; const a = new THREE.Color(K.plate), v = parseInt(k.slice(1, 3), 16) / 52; return '#' + a.multiplyScalar(clamp(v, .35, 1.25)).getHexString(); };
      g.fillStyle = f('#343842'); g.fillRect(0, 0, 1024, 1024); P(f('#454b58'), [[0, .12], [.03, .12], [.03, .03], [0, -.04]]); P(f('#2a2d36'), [[.05, .12], [.09, .12], [.09, .02], [.055, .02]]); P(f('#23262e'), [[0, -.08], [.027, -.03], [.05, -.02], [.09, .02], [.09, -.15], [0, -.15]]); P(f('#3b404c'), [[0, -.078], [.02, -.062], [.03, -.09], [.018, -.15], [0, -.15]]); P(f('#0f1115'), [[.046, -.02], [.052, -.034], [.047, -.084], [.032, -.108], [.03, -.092]]); V(); C();
    }); t.anisotropy = 4; return t;
  },
  // 頭：頭の骨の中心を原点にする
  makeHead() {
    if (Mdl.of(Skin.now)) return new THREE.Group(); // 新しい体は、頭も mdl/ の形に入っている
    const g = new THREE.Group(), h = new Builder(), H = (q, m, c) => h.add('m', q, m, Skin.c(c), 0, this.kind(c)), S = this.shell();
    const f = new THREE.Mesh(S, Toon.mat({ map: this.mask() }, { flat: 0, rim: .35, spec: 0, cool: .8, kd: KD.metal, key: 'heroF', vertexColors: false })), l = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ map: this.mask(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); f.material.userData.hero = l.material.userData.hero = 1; for (const q of [f, l]) { q.position.set(0, -.012, .002); q.scale.set(1.05, .97, 1); q.rotation.x = .12; q.frustumCulled = false; g.add(q); }
    const K = Skin.now, W = (q, m, c, d = 0) => h.add('m', q, m, c, 0, d); if (K.helm) { if (K.helm === 'hoshi' || K.nof) { for (const q of [f, l]) { g.remove(q); q.material.map.dispose(); q.material.dispose(); } S.dispose(); } Wear.helms[K.helm](W, g, K); } else {
    // フード：開き口、厚い額、頭頂、後ろの順に、角ばった輪をつなぐ
    const Z = (p, z) => this.mir(p.map(([x, y], i) => [x, y, z[i]])), R = [Z([[0, .138], [.05, .092], [.08, .026], [.092, -.05], [.088, -.125], [.07, -.2]], [.142, .132, .108, .092, .088, .1]), Z([[0, .19], [.068, .142], [.108, .05], [.128, -.05], [.142, -.14], [.16, -.222]], [.122, .098, .062, .046, .05, .07]), Z([[0, .212], [.082, .162], [.126, .062], [.146, -.05], [.17, -.15], [.205, -.232]], [.012, 0, -.02, -.02, -.012, 0]), Z([[0, .156], [.07, .122], [.108, .045], [.126, -.05], [.15, -.15], [.185, -.235]], [-.122, -.122, -.128, -.132, -.128, -.11]), Z([[0, .05], [.03, .04], [.045, 0], [.052, -.06], [.066, -.15], [.09, -.235]], [-.168, -.168, -.17, -.17, -.165, -.15])];
    H(this.loft([R[0], R[1]], [0, -.03, -.3]), null, 0x3a3d4a); H(this.loft(R.slice(1), [0, -.03, -.03]), null, 0x2e313d); const e = R[4], T = []; for (let i = 0; i < 5; i++) T.push([e[i], e[i + 1], e[10 - i]], [e[i + 1], e[9 - i], e[10 - i]]); H(this.facet(T, [0, 0, 0]), null, 0x2e313d);
    const o = R[0].map(([x, y, z]) => [x * .985, y * .985, z - .004]), k = R[0].map(([x, y]) => [x * .72, y * .8, .012]); H(this.loft([o, k], [0, -.03, .6].map((v, i) => i < 2 ? v : v), true), null, 0x0b0d12); const C = []; for (let i = 0; i < k.length - 1; i++) C.push([k[i], k[i + 1], [0, -.03, .01]]); H(this.facet(C, [0, 0, -.5]), null, 0x07080c);
    } Skin.head((q, m, c) => h.add('m', q, m, c)); Wear.head(W, g, K);
    const m = K.full ? BD.mat() : Toon.mat({}, { rim: .55, spec: 0, cool: .8, kd: 'v', key: 'hero' }); m.userData.hero = 1; g.add(h.group({ m }, 1)); Dye.on(g); return g;
  },
  // もとの色から材質を決める。着替えで色が変わっても、革は革、金具は金具のまま
  kind: kindOf([[0x22242d, KD.leather], [0x12141b, KD.leather], [0x0c0e14, KD.leather], [0x8d9099, KD.metal], [0x5a6478, KD.metal], [0x3d4555, KD.metal], [0x6d707b, KD.metal], [0xaab0bc, KD.gloss], [0xf0f2f6, KD.gloss], [0xf27a2e, KD.gloss]]),
  // 体の部品。骨ごとの座標で A(骨, 形, 位置, 色) に渡す。光る部品は L に渡す
  parts(A, L, hands) {
    const A0 = A, L0 = L; A = (b, g, m, c, k = this.kind(c)) => A0(b, g, m, Skin.c(c), k); L = (b, g, m, c) => L0(b, g, m, Skin.c(c)); const bare = Skin.now.bare; Skin.body(A0, L0); Wear.body(A0, L0, Skin.now, hands); if (Skin.now.full) return L0(BONE.chest, new THREE.TetrahedronGeometry(.001), xf(0, .2, 0), 0); // 最初から仕立てる衣装は、いつもの服を着ない（光る部品のない衣装のため、見えない点をひとつ置く）
    const B = BONE, ink = 0x22242d, jk = 0x343743, jk2 = 0x4b4f5e, pan = 0x2d303c, gry = 0x8d9099, lt = 0xc4cbd6, wht = 0xf0f2f6, cy = 0x25d3f5, org = 0xf27a2e, blk = 0x12141b, pf = (pts, z, d, m, c, bn = B.chest) => A(bn, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }), m || xf(0, 0, z), c);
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
    const G = (y0, y1, r0, r1, o0, o1, c, k = 1) => { const P = [], I = [], n = 26, m = 7; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = j / m, op = lerp(o0, o1, v), a = lerp(op, 6.2832 - op, i / n), r = lerp(r0, r1, v) + Math.sin(v * Math.PI) * .014 * k + Math.sin(a * 5 + v * 9) * .004 * k; P.push(Math.sin(a) * r, lerp(y0, y1, v), Math.cos(a) * r * .74 - .006); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = j * (n + 1) + i, y = x + n + 1; I.push(x, x + 1, y, x + 1, y + 1, y); } for (const f of [0, 1]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => f && i % 3 !== 1 ? v * .97 : v), 3)); q.setIndex(f ? I.map((v, i, t) => t[i - i % 3 + [0, 2, 1][i % 3]]) : I); q.computeVertexNormals(); A(B.chest, q, null, f ? 0x55575f : c); } };
    G(-.03, .27, .19, .246, .42, .56, jk); G(.27, .4, .246, .225, .56, .74, jk); G(.4, .465, .225, .12, .74, .9, jk, 0); G(-.085, -.025, .182, .19, .42, .42, blk, .2);
    for (const s of [-1, 1]) { A(B.chest, new THREE.SphereGeometry(1, 16, 12), xf(s * .2, .39, -.004, 0, 0, s * -.36, .125, .078, .112), jk); A(B.chest, limb([s * .1, .462, .03], [s * .25, .425, .02], .006, .0061, 6), null, gry); }
    // 左前の白い返し：肩から腹へ細くなる大きな三角
    if (!bare) { const W = [[.075, .425, .165], [.2, .395, .128], [.198, .29, .152], [.092, -.005, .158], [.076, .1, .178], [.07, .28, .192]]; F([[W[0], W[1], W[2]], [W[0], W[2], W[5]], [W[5], W[2], W[4]], [W[4], W[2], W[3]]], wht); F(W.map((p, i) => { const q = W[(i + 1) % 6], b = ([x, y, z]) => [x, y, z - .014]; return quad(p, q, b(q), b(p)); }).flat(), gry);
    const on = (x, y, w, h, c, r = 0) => A(B.chest, Box(w, h, .004), xf(x, y, .1935 - (x - .07) * .31 - Math.max(0, y - .28) * .1 - Math.max(0, .28 - y) * .08, .06, .3, r), c); on(.152, .385, .07, .011, ink, -.2); on(.165, .355, .012, .008, ink); on(.182, .35, .012, .008, ink); on(.115, .3, .006, .04, ink, .05); on(.15, .29, .006, .04, ink, .05); on(.1, .235, .006, .03, ink, -.6); on(.115, .18, .006, .05, 0x6f9fc4, .3); on(.082, .2, .012, .012, org);
    A(B.chest, limb([.2, .3, .15], [.17, .12, .155], .013, .0131, 6), null, blk); A(B.chest, rbox(.045, .05, .022, .004), xf(.176, .16, .158, 0, .5, .15), gry);
    } L(B.chest, rbox(.012, .11, .008, .002), xf(.14, .03, .147, 0, .6, .5), cy); L(B.chest, rbox(.016, .035, .01, .002), xf(-.15, .372, .15, 0, -.5, .3), cy); for (const y of [.27, .16]) A(B.chest, rbox(.05, .09, .024, .005), xf(-.168, y, .148, 0, -.72, .05), jk2); A(B.chest, rbox(.052, .014, .028, .003), xf(-.168, .305, .15, 0, -.72, .05), lt);
    // 首まわり：立ち襟と、外へ折り返した大きな襟。ふちにファスナーが光る
    A(B.chest, this.loft([[.5, .4, .15, .1], [.62, .535, .128, .09]].map(([o, y, x, z]) => Array.from({ length: 13 }, (_, i) => { const a = lerp(o, 6.2832 - o, i / 12); return [Math.sin(a) * x, y - .02 * Math.cos(a), Math.cos(a) * z]; })), [0, .46, 0], true), null, jk);
    if (!bare) { const Q = (a, b, c, d, e, f, col) => { F([[a, b, c], [b, f, c], [a, c, d], [a, d, e]], col); for (const [u, v] of [[c, d], [d, e]]) A(B.chest, limb(u, v, .0042, .0043, 5), null, gry); };
      Q([-.082, .545, .07], [-.14, .54, -.05], [-.262, .505, .035], [-.17, .418, .152], [-.03, .345, .192], [-.21, .51, -.07], 0x3f424e); Q([.086, .555, .066], [.14, .56, -.04], [.196, .515, .062], [.15, .424, .15], [.075, .365, .182], [.19, .53, -.06], jk2); }
    if (!bare) F([[[.09, .368, .186], [.16, .43, .166], [.215, .395, .165]], [[.09, .368, .186], [.215, .395, .165], [.17, .335, .186]]], wht); if (!bare) A(B.chest, rbox(.03, .06, .012, .003), xf(.15, .372, .187, 0, 0, -.35), blk);
    for (let i = 0; i < 3; i++) { const y = .436 + i * .026; for (const x of [-1, 1]) A(B.chest, limb([0, y - .012, .128 - i * .006], [x * .056, y + .008, .1 - i * .006], .0075, .0076, 5), null, i % 2 ? jk2 : 0x3a3d4a); }
    // 背中へ垂れる、もう一枚の大きなフード。口の内側は明るい灰色
    if (!bare) { const c = (y, x, z, q) => this.mir([[0, y - q, -z - .024], [x * .5, y - q * .5, -z - .012], [x * .9, y - .004, -z + .05], [x * .98, y - .03, -z + .12]]), R = [c(.545, .19, .13, .012), c(.515, .262, .215, .02), c(.43, .285, .262, .035), c(.335, .23, .262, .055), c(.285, .12, .215, .05)]; A(B.chest, this.loft(R, [0, .42, 0]), null, 0x323541); A(B.chest, this.loft([R[0], c(.5, .13, .1, 0)], [0, .3, -.1], true), null, 0x9b9ea7); for (const x of [2, 4]) for (let j = 1; j < 4; j++) A(B.chest, limb(R[j][x], R[j + 1][x], .003, .0031, 4), null, ink); }
    // 腕：ふくらんだ袖、リブの袖口、黒い手袋
    // 厚い体に負けないよう、腕は太く長めに、手袋はさらにひと回り大きくする
    const big = (f, k, y0 = 0) => { const M = new THREE.Matrix4().makeScale(1.24 * k, this.AL, 1.24 * k), N = new THREE.Matrix4().makeScale(1.17, 1, 1.17); return (bn, g, m, c, k2) => f(bn, g, (bn === B.fal || bn === B.far ? N.clone().multiply(M) : M.clone()).multiply(new THREE.Matrix4().makeTranslation(0, y0, 0)).multiply(new THREE.Matrix4().makeScale(1, k, 1)).multiply(new THREE.Matrix4().makeTranslation(0, -y0, 0)).multiply(m || new THREE.Matrix4()), c, k2); };
    ((A, L, H) => {
    for (const [u, f, s] of [[B.ual, B.fal, 1], [B.uar, B.far, -1]]) {
      A(u, new THREE.SphereGeometry(.106, 16, 12), xf(0, -.02, 0), jk); A(u, limb([0, -.01, 0], [0, -.15, 0], .104, .11, 16), null, jk); A(u, limb([0, -.15, 0], [0, -.28, 0], .108, .082, 16), null, jk); A(f, new THREE.SphereGeometry(.083, 14, 10), null, jk); A(f, limb([0, 0, 0], [0, -.09, 0], .083, .09, 16), null, jk); A(f, limb([0, -.09, 0], [0, -.185, 0], .09, .06, 16), null, jk); A(f, limb([0, -.178, 0], [0, -.228, 0], .054, .05, 14), null, blk);
      for (const y of [-.06, -.2]) A(u, new THREE.TorusGeometry(y < -.1 ? .102 : .107, .0045, 5, 18).rotateX(1.5708), xf(0, y, 0, .14), ink); A(f, new THREE.TorusGeometry(.0865, .0045, 5, 18).rotateX(1.5708), xf(0, -.05, 0, -.12), ink);
      A(u, rbox(.02, .13, .11, .006), xf(s * .104, -.13, .002), jk2); A(u, rbox(.008, .008, .092, .002), xf(s * .115, -.092, .002), wht); L(u, rbox(.012, .09, .012, .003), xf(s * .108, -.118, .062), cy); L(f, rbox(.034, .007, .034, .002), xf(s * .036, -.202, .026), cy);
      const zz = (bn, x, y0, y1, n, z) => { for (let i = 0; i < n; i++) A(bn, limb([x, lerp(y0, y1, i / n), z + (i % 2 ? .024 : -.02)], [x, lerp(y0, y1, (i + 1) / n), z + (i % 2 ? -.02 : .024)], .0036, .0037, 4), null, 0x6d707b); }; zz(f, s * .092, -.02, -.15, 5, .01);
      if (s > 0) for (const y of [-.12, -.14, -.172]) A(u, Box(.005, .007, y < -.17 ? .03 : .056), xf(.1165, y, -.012), lt); else { A(u, limb([-.1, -.1, .03], [-.17, -.2, .05], .01, .0101, 4), null, blk); A(u, limb([-.17, -.2, .05], [-.2, -.215, .05], .011, .0111, 4), null, blk); L(u, limb([-.2, -.215, .05], [-.222, -.226, .05], .0105, .0106, 4), null, cy); }
      if (hands === true || hands === s) { H(f, rbox(.05, .02, .012, .003), xf(0, -.262, .034), gry); for (const x of [-.017, .017]) H(f, limb([x, -.31, .006], [x, -.36, .018], .0145, .0146, 7), null, ink); H(f, limb([0, -.2, 0], [0, -.25, 0], .04, .036, 12), null, blk); H(f, rbox(.068, .092, .05, .014), xf(0, -.288, .006), ink); H(f, rbox(.05, .03, .05, .008), xf(0, -.27, .008), jk2); H(f, limb([0, -.3, .022], [0, -.33, .038], .0165), null, ink); }
    }
    })(big(A, 1), big(L, 1), big(A, 1.22, -.28));
    // 脚：足首でしぼったパンツ、灰色の靴下、厚底のスニーカー
    for (const [t, sh, ft, s] of [[B.thl, B.shl, B.ftl, 1], [B.thr, B.shr, B.ftr, -1]]) {
      A(t, limb([0, .04, 0], [0, -.2, 0], .102, .098, 16), null, pan); A(t, limb([0, -.2, 0], [0, -.43, 0], .1, .084, 16), null, pan); A(sh, new THREE.SphereGeometry(.085, 14, 10), null, pan); A(sh, limb([0, 0, 0], [0, -.14, 0], .084, .09, 16), null, pan); A(sh, limb([0, -.14, 0], [0, -.255, 0], .09, .058, 16), null, pan); A(sh, limb([0, -.25, 0], [0, -.285, 0], .052, .05, 16), null, blk); A(sh, limb([0, -.28, 0], [0, -.4, 0], .043, .042, 14), null, gry, 0);
      A(t, rbox(.026, .16, .1, .008), xf(s * .096, -.3, -.004), 0x3a3b43); A(t, rbox(.03, .036, .106, .006), xf(s * .097, -.235, -.004), jk2); A(t, limb([s * .097, -.06, .012], [s * .08, -.4, .012], .0055, .0056, 6), null, gry); A(sh, limb([s * .08, -.02, .014], [s * .07, -.22, .014], .0055, .0056, 6), null, gry); if (s > 0) { A(t, new THREE.TorusGeometry(.094, .011, 6, 20).rotateX(1.5708), xf(0, -.27, 0, 0, 0, .16), blk); A(t, rbox(.03, .034, .016, .005), xf(.03, -.265, .092, 0, .3), gry); L(t, rbox(.007, .06, .006, .002), xf(.055, -.33, .078, 0, .6, -.1), cy); }
      const sole = (y, h, k, c) => { const o = new THREE.Shape(); o.moveTo(-.04 * k, -.095 * k); o.quadraticCurveTo(0, -.12 * k, .04 * k, -.095 * k); o.bezierCurveTo(.056 * k, -.02, .05 * k, .05, .062 * k, .11); o.bezierCurveTo(.064 * k, .19 * k, .03 * k, .222 * k, 0, .222 * k); o.bezierCurveTo(-.03 * k, .222 * k, -.064 * k, .19 * k, -.062 * k, .11); o.bezierCurveTo(-.05 * k, .05, -.056 * k, -.02, -.04 * k, -.095 * k); A(ft, new THREE.ExtrudeGeometry(o, { depth: h, bevelEnabled: false, curveSegments: 6 }), xf(0, y, 0, Math.PI / 2, 0, 0), c); };
      sole(-.08, .016, 1.08, blk); sole(-.052, .028, 1.12, lt); sole(-.03, .022, 1.05, 0xaab0bc); A(ft, rbox(.07, .026, .05, .008), xf(0, -.067, .229, -.12), org); A(ft, rbox(.1, .03, .05, .01), xf(0, -.074, -.098), org);
      A(ft, new THREE.SphereGeometry(1, 18, 12), xf(0, -.03, .11, .16, 0, 0, .061, .05, .1), gry, KD.gloss); A(ft, new THREE.SphereGeometry(1, 16, 10), xf(0, -.03, .165, .1, 0, 0, .064, .042, .07), ink); A(ft, new THREE.SphereGeometry(1, 16, 12), xf(0, -.006, .04, .42, 0, 0, .056, .064, .1), ink); A(ft, rbox(.108, .082, .09, .02), xf(0, -.006, -.046), ink); A(ft, limb([0, -.01, -.012], [0, .075, -.02], .06, .064, 14), null, blk); A(ft, rbox(.066, .12, .024, .01), xf(0, .068, .052, -.3), ink); for (const y of [.09, .106]) A(ft, rbox(.032, .006, .006, .002), xf(0, y, .073 - (y - .09) * .3, -.3), gry);
      A(ft, limb([0, .03, -.094], [0, .095, -.108], .011, .0111, 6), null, org); for (const x of [-1, 1]) { A(ft, rbox(.01, .034, .09, .004), xf(x * .051, -.008, .045, .42), gry); A(ft, rbox(.012, .026, .06, .004), xf(x * .06, -.062, .05, -.4, x * .12), org); A(ft, rbox(.012, .02, .05, .004), xf(x * .048, -.062, -.075, .4), org); A(ft, rbox(.008, .02, .024, .003), xf(x * .057, .05, .004, .5), org); A(ft, limb([0, .052, .074], [x * .046, .04, .064], .0062, .0063, 5), null, org); }
      for (let i = 0; i < 4; i++) for (const x of [-1, 1]) { const y = .046 - i * .017, z = .078 + i * .021; L(ft, limb([x * -.032, y, z], [x * .032, y - .015, z + .02], .0052, .0053, 5), null, cy); }
    }
  },
  // マントの絵。外は黒に灰色の鋭い模様、内側は灰から水色へ
  capeTex() {
    const all = Hero.capes ||= {}; return all[Skin.now.id] ||= [0, 1].map(inn => { const t = Tex.canvas(1024, g0 => { const g = Skin.paint(g0);
      const P = (c, q) => { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
      if (inn) { const q = g.createLinearGradient(0, 200, 0, 1024); const gl = Skin.now.glow, E = gl ? [Skin.css('#4b515e'), Skin.css('#7e96a8'), '#' + new THREE.Color(gl).multiplyScalar(.75).getHexString(), '#' + new THREE.Color(gl).getHexString()] : ['#4b515e', '#7e96a8', '#3fb4d6', '#22d0f4']; [0, .4, .66, 1].forEach((o, i) => q.addColorStop(o, E[i])); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#e8f7fc'; g.lineWidth = 9; for (const x of [90, 860]) { g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(x + (i % 2) * 54, 560 + i * 34); g.stroke(); } return; }
      g.fillStyle = '#2c2f3a'; g.fillRect(0, 0, 1024, 1024); P('#22242e', [[0, 0], [150, 0], [230, 1024], [0, 1024]]); P('#22242e', [[610, 0], [700, 0], [760, 1024], [640, 1024]]);
      g.save(); g.translate(0, -190); g.scale(1, 1.04);
      const a = '#9aa0ae', b = '#6c7282', c = '#565c6c'; P(a, [[470, 380], [640, 380], [560, 470], [640, 560], [530, 560], [440, 470]]); P(a, [[665, 380], [800, 380], [745, 470], [800, 560], [690, 560]]); P(b, [[480, 640], [600, 640], [560, 720], [610, 780], [500, 780], [540, 710]]); P(b, [[655, 650], [780, 650], [715, 780], [670, 780]]); P(a, [[690, 820], [800, 820], [735, 900], [780, 980], [700, 980]]);
      P(c, [[60, 420], [200, 330], [170, 450], [330, 400], [210, 560], [300, 560], [90, 760], [150, 600], [40, 620]]); P(b, [[80, 700], [240, 600], [200, 700], [340, 690], [150, 900], [190, 780]]); P(c, [[850, 460], [1000, 380], [960, 520], [1024, 520], [860, 700], [900, 580]]); P(b, [[840, 760], [980, 680], [930, 800], [1000, 800], [850, 950]]); g.fillStyle = '#25d3f5'; g.save(); g.translate(812, 640); g.rotate(.5); g.fillRect(0, 0, 11, 120); g.restore(); g.fillRect(790, 742, 60, 11); g.restore();
      g.lineWidth = 46; g.strokeStyle = '#14161c'; g.beginPath(); g.moveTo(30, 400); g.lineTo(430, 150); g.stroke(); g.lineWidth = 9; g.strokeStyle = '#9aa0ae'; g.strokeRect(205, 238, 70, 78);
      g.strokeStyle = '#191a1f'; g.lineWidth = 5; for (const x of [150, 430, 640, 820]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 1024); g.stroke(); }
    }); t.anisotropy = 4; return t; });
  },
  // 裾の形。[横の位置, 長さ] を直線で結ぶ。背の中央より左は腰まで割れる
  tails(u) { const T = this.hem ||= [[0, .72], [.05, 1], [.17, .74], [.27, .95], [.39, .6], [.47, .52], [.535, .56], [.6, .9], [.655, .97], [.77, .7], [.93, 1.02], [1, .74]]; let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const [a, x] = T[i], [b, y] = T[i + 1]; return lerp(x, y, clamp((u - a) / (b - a), 0, 1)); },
  // 風になびく布。fn(u, v, t, out) が点の位置を返す
  cloth(nu, nv, fn, out, inn, map, tail = u => this.tails(u)) {
    const g = new THREE.BufferGeometry(), I = [], p = new Float32Array((nu + 1) * (nv + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(I); if (map) { const U = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) U.push(i / nu, 1 - j / nv * tail(i / nu)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); }
    const m = new THREE.Group(); for (const [c, side] of [[out, THREE.FrontSide], [inn, THREE.BackSide]]) { const q = new THREE.Mesh(g, Toon.mat(map ? { map: map[side === THREE.FrontSide ? 0 : 1] } : {}, { rim: .7, cool: .8, kd: KD.cloth, flat: map ? .15 : .5, key: map ? 'heroC' : 'hero', vertexColors: false, color: c, side })); q.material.userData.hero = 1; q.castShadow = side === THREE.FrontSide; q.receiveShadow = true; q.frustumCulled = false; m.add(q); }
    const o = new V3(); m.wave = t => { let k = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, t, o); p[k++] = o.x; p[k++] = o.y; p[k++] = o.z; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m;
  },
  // 立ち姿。骨の向きを直接決めて、街と同じ部品を置く
  build() {
    if (this.was) Object.assign(this, this.was); this.m = null; if (Mdl.of(Skin.now)) return Mdl.stand(this, Skin.now);
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(), b = new Builder(), k = BONE, ink = Skin.c(0x1c2029), at = [], frame = (a, c, f = [0, 0, 1]) => { const p = new V3(...a), y = p.clone().sub(new V3(...c)).normalize(), z = new V3(...f); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(new V3().crossVectors(y, z), y, z).setPosition(p); }; root.add(body);
    const sR = [-.235, 1.42, -.01], eR = [-.404, 1.152, -.045], wR = [-.272, 1.165, .2], sL = [.235, 1.42, -.01], eL = [.374, 1.14, -.058], wL = [.396, .9, .05]; at[k.hips] = xf(0, .94, 0); at[k.chest] = xf(0, 1.04, 0); at[k.uar] = frame(sR, eR); at[k.far] = frame(eR, wR, [0, 1, 0]); at[k.ual] = frame(sL, eL); at[k.fal] = frame(eL, wL, [-.5, .3, 1]);
    for (const [t, s, f, hip, kn, an, toe] of [[k.thr, k.shr, k.ftr, [-.092, .97, 0], [-.112, .53, .035], [-.125, .1, -.02], -.2], [k.thl, k.shl, k.ftl, [.092, .96, 0], [.172, .54, .1], [.235, .1, .035], .5]]) { at[t] = frame(hip, kn); at[s] = frame(kn, an); at[f] = xf(an[0], .1, an[2], 0, toe); }
    const put = m => (bn, g, q, c, kd) => b.add(m, g, q ? at[bn].clone().multiply(q) : at[bn], c, 0, kd), A = (g, q, c) => b.add('m', g, q, c, 0, KD.leather); this.parts(put('m'), put('l'), 1);
    // 手：右は銃をにぎり、左は力を抜いて下げる
    const HM = xf(...wR).multiply(new THREE.Matrix4().makeScale(1.42, 1.36, 1.42)).multiply(xf(-wR[0], -wR[1], -wR[2])), HA = (g, m) => A(g, m ? HM.clone().multiply(m) : HM, ink), G2 = (c, r) => HA(limb(c[0], c[1], r)); HA(limb(wR, [-.264, 1.168, .228], .036)); HA(rbox(.05, .078, .062, .018), xf(-.262, 1.17, .235, .1, .2, .1)); for (let i = 0; i < 4; i++) { const y = 1.142 + i * .0195; G2([[-.284, y, .262], [-.262, y + .002, .284]], .0102); G2([[-.262, y + .002, .284], [-.236, y + .002, .272]], .0098); } G2([[-.24, 1.198, .21], [-.226, 1.206, .256]], .0112);
    const bm = Skin.now.full ? BD.mat() : Toon.mat({}, { rim: .8, spec: 0, cool: .8, kd: 'v', key: 'hero' }); bm.userData.hero = 1; body.add(b.group({ m: bm, l: this.neon() }, 1));
    // 風に流れるマント
    const T = Skin.now.bare ? null : this.capeTex(); this.cloths = !T ? [] : [this.cloth(44, 18, (u, v, t, o) => {
      const l = v * this.tails(u), a = lerp(1.05, 5.23, u), back = (1 - Math.cos(a)) / 2, w = smooth(.12, 1, l), r = lerp(.255, .39, w), f = Math.sin(t * 2.2 - l * 5 + u * 9); o.set(Math.sin(a) * r * (1 + .06 * Math.sin(u * 25) * w) + w * w * (.16 + .03 * Math.sin(t * 1.5)) + f * .02 * w, 1.45 - l * 1.2 - .045 * Math.abs(Math.sin(a)) * (1 - w) + w * w * (.05 + .03 * Math.sin(t * 1.9 + u * 6)), Math.cos(a) * r * lerp(.74, .8, w) - .02 - w * w * .1 * back + f * .018 * w);
    }, 0xffffff, 0xffffff, T)]; if (T) body.add(...this.cloths); const head = this.head = this.makeHead(); this.dress = new Dress(Skin.now, bn => { const o = new THREE.Group(); if (bn === k.head) { o.userData.dress = 1; head.add(o); return o; } o.matrixAutoUpdate = false; o.matrix.copy(at[bn]); body.add(o); return o; });
    head.position.set(0, 1.668, .018); head.scale.setScalar(1.02); body.add(head); this.gunAt = new THREE.Group(); body.add(this.gunAt); const d = new V3(-.2, .97, .1).normalize(), y = new V3(.1, .1, -1); y.addScaledVector(d, -y.dot(d)).normalize(); const zz = d.clone().negate(), xx = new V3().crossVectors(y, zz); this.gunAt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, zz)); this.gunAt.position.set(-.262, 1.172, .248); root.scale.set(this.W, this.H, this.W); Dye.on(root); this.update(0); return this;
  },
  calm: { sp: 0, lag: 0, up: 0, low: 0, leanX: 0 },
  neon() { return this.nM ||= new THREE.MeshBasicMaterial({ vertexColors: true }); },
  // 装備中のメイン武器を持たせる
  hold(it) {
    const k = Parts.key(it); if (this.item === k) return; this.item = k; const m = G.gun.model(it), g = new THREE.Group(), hide = new Set([m.hand, m.rh, m.rh2, m.two, m.spare, m.flash, m.shell]); m.grip?.(); for (const c of m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); } g.position.set(0, .082, -.052); this.gunAt.clear(); this.gunAt.add(g);
  },
  update(t) { for (const c of this.cloths) c.wave(t); this.dress.tick(t, Hero.calm, Dress.rest); const k = Math.sin(t * 1.5); this.body.position.y = k * .003; this.head.rotation.set(.05 + Math.sin(t * .8) * .02, Math.sin(t * .33) * .16 - .1, .05); },
};
