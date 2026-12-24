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
  // 仮面：あごへ尖る一枚の装甲。中央に稜線が通る
  shell() {
    const g = new THREE.SphereGeometry(1, 44, 34), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, x * .5 + .5, y * .5 + .5); const d = Math.max(0, -y), f = Math.max(0, z), r = 1 - Math.min(1, Math.abs(x) * 1.6); x *= .076 * (1 - .74 * d ** 1.5) * (1 - .12 * Math.max(0, y) ** 2); z = z * (z > 0 ? .082 : .07) + f * r * (.016 + .014 * d) - Math.max(0, y) ** 2 * .012; y *= y < 0 ? .142 : .112; p.setXYZ(i, x, y, z);
    } g.computeVertexNormals(); return g;
  },
  // 仮面の絵。glow は光る線だけを描く
  mask(glow) {
    const t = Tex.canvas(1024, g => {
      const P = (c, ...q) => { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }, bolt = c => { for (const s of [-1, 1]) { const X = x => 512 + s * x; P(c, [X(26), 470], [X(150), 372], [X(118), 440], [X(330), 300], [X(232), 452], [X(296), 430], [X(120), 590], [X(156), 500], [X(70), 540]); } }, cy = c => { P(c, [700, 560], [812, 470], [776, 600], [690, 676]); P(c, [676, 700], [742, 650], [700, 742]); P(c, [324, 560], [212, 470], [248, 600], [334, 676]); };
      if (glow) { g.clearRect(0, 0, 1024, 1024); bolt('#ffffff'); cy('#25d3f5'); return; }
      const q = g.createLinearGradient(0, 120, 0, 960); q.addColorStop(0, '#8496ae'); q.addColorStop(.42, '#c0d0e2'); q.addColorStop(.7, '#a2b3c9'); q.addColorStop(1, '#6b7c95'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
      P('#dfe8f2', [512, 90], [512, 980], [420, 760], [400, 420]); P('#93a5bd', [512, 90], [512, 980], [604, 760], [624, 420]); P('#71829a', [200, 250], [420, 180], [470, 330], [250, 420]); P('#7a8ca4', [824, 250], [604, 180], [554, 330], [774, 420]);
      g.strokeStyle = '#27303e'; g.lineWidth = 9; g.lineJoin = 'round'; for (const s of [-1, 1]) { const X = x => 512 + s * x; g.beginPath(); g.moveTo(X(0), 430); g.lineTo(X(96), 640); g.lineTo(X(60), 860); g.moveTo(X(96), 640); g.lineTo(X(300), 610); g.moveTo(X(40), 330); g.lineTo(X(300), 210); g.stroke(); }
      P('#141a24', [470, 612], [512, 660], [554, 612], [512, 640]); bolt('#ffffff'); cy('#25c8ee'); g.fillStyle = '#ff7a30'; g.fillRect(724, 392, 30, 14);
    }); t.anisotropy = 4; return t;
  },
  // 頭：頭の骨の中心を原点にする
  makeHead() {
    const g = new THREE.Group(), h = new Builder(), H = (q, m, c) => h.add('m', q, m, c), blk = 0x0b0d12, hood = 0x353c4b, S = this.shell(), M = (map, o) => map;
    const f = new THREE.Mesh(S, Toon.mat({ map: this.mask() }, { flat: 0, rim: .6, spec: .5, key: 'heroF', vertexColors: false })), l = new THREE.Mesh(S, new THREE.MeshBasicMaterial({ map: this.mask(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); for (const q of [f, l]) { q.position.set(0, -.004, .022); q.rotation.x = .06; q.frustumCulled = false; g.add(q); } l.scale.setScalar(1.006);
    H(new THREE.SphereGeometry(1, 20, 14), xf(0, -.012, -.016, 0, 0, 0, .084, .108, .076), blk); H(limb([0, -.2, -.012], [0, -.06, -.01], .062, .06, 16), null, blk);
    // フード：とがった額縁を、前から後ろへしぼる
    const N = 26, K = 12, geo = (k0, inn) => { const P = [], I = []; for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) { const v = j / K, a = i / N * 2 - 1, b = Math.abs(a), e = Math.max(0, (v - .2) / .8), w = j === K ? 0 : Math.sqrt(1 - e * e), c = Math.sin(b ** .74 * 2.12) * (1 + .12 * b), top = .158 - .1 * e ** 2.2, fold = Math.sin(v * 11 + b * 5) * .0045 * b, y = lerp(top, -.186 - .035 * v, b ** 1.3); P.push(Math.sign(a) * c * (.106 + .016 * Math.sin(Math.min(1, v * 1.3) * Math.PI)) * w * k0 + Math.sign(a) * fold * w, y - (inn ? .014 * (1 - b) : 0), (inn ? .02 * v : 0) + lerp(.142 - .05 * b ** 1.4 + .012 * (1 - b) ** 4, -.158 + .068 * b ** 1.6, 1 - (1 - v) ** 1.25) + fold); }
      for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const x = j * (N + 1) + i, y = x + N + 1; inn ? I.push(x, y, x + 1, x + 1, y, y + 1) : I.push(x, x + 1, y, x + 1, y + 1, y); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); q.rim = P.slice(0, (N + 1) * 3); return q; };
    const o = geo(1); H(o, null, hood); H(geo(.9, true), null, 0x14171f); for (let i = 0; i < N; i++) H(limb(o.rim.slice(i * 3, i * 3 + 3), o.rim.slice(i * 3 + 3, i * 3 + 6), .0062, .00621, 6), null, 0x525c70);
    const m = h.group({ m: Toon.mat({}, { rim: .9, spec: .08, key: 'hero' }) }, 1); g.add(m); return g;
  },
  // 体の部品。骨ごとの座標で A(骨, 形, 位置, 色) に渡す。光る部品は L に渡す
  parts(A, L, hands) {
    const B = BONE, ink = 0x232833, jk = 0x3b4354, jk2 = 0x4d5669, pan = 0x323947, gry = 0x8a93a4, lt = 0xc4cbd6, wht = 0xf0f2f6, cy = 0x25d3f5, org = 0xf27a2e, blk = 0x12141b, pf = (pts, z, d, m, c, bn = B.chest) => A(bn, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }), m || xf(0, 0, z), c);
    // 腰：太いベルト、下げた革ひも
    A(B.hips, new THREE.SphereGeometry(1, 20, 14), xf(0, -.005, 0, 0, 0, 0, .162, .125, .12), pan); A(B.hips, Cyl(.15, .156, .05, 24), xf(0, .072, 0, .02, 0, -.03, 1, 1, .76), blk); A(B.hips, rbox(.07, .046, .016, .006), xf(.012, .072, .117), jk2); A(B.hips, rbox(.04, .02, .02, .004), xf(.012, .072, .12), gry);
    for (const [x, r] of [[.07, .32], [-.075, -.2]]) A(B.hips, rbox(.03, .05, .016, .005), xf(x, .035, .112, 0, 0, r), jk2); for (const [a, b] of [[[.07, .02, .118], [.13, -.12, .118]], [[.13, -.12, .118], [.185, -.2, .06]], [[.185, -.2, .06], [.175, -.02, -.02]]]) A(B.hips, limb(a, b, .0095, .0096, 6), null, gry); A(B.hips, rbox(.03, .038, .014, .004), xf(.13, -.12, .122, 0, 0, .4), lt); L(B.hips, rbox(.008, .06, .006, .002), xf(.102, -.052, .13, 0, 0, .4), cy);
    // 胴：明るい灰色のシャツ、胸の機械装甲、斜めがけのベルト
    A(B.chest, new THREE.LatheGeometry([[.138, -.06], [.128, .04], [.134, .13], [.158, .24], [.17, .33], [.158, .4], [.1, .45], [.05, .475]].map(p => new THREE.Vector2(...p)), 26), xf(0, 0, 0, 0, 0, 0, 1, 1, .7), lt);
    A(B.chest, rbox(.15, .13, .05, .018), xf(0, .315, .092, -.14), blk); for (const s of [-1, 1]) { A(B.chest, rbox(.052, .07, .03, .01), xf(s * .04, .33, .122, -.1, s * .3, s * .22), 0x3d4555); A(B.chest, rbox(.045, .026, .028, .007), xf(s * .036, .275, .122, .1, s * .3, s * -.3), jk2); A(B.chest, limb([s * .02, .39, .1], [s * .075, .255, .112], .008, .0081, 8), null, gry); } A(B.chest, rbox(.026, .1, .024, .007), xf(0, .315, .132, -.12), gry); L(B.chest, rbox(.01, .045, .01, .003), xf(0, .322, .144, -.12), cy);
    A(B.chest, limb([-.12, .22, .095], [.1, .06, .1], .017, .0171, 6), null, jk2); A(B.chest, rbox(.05, .04, .02, .005), xf(-.03, .152, .118, 0, 0, -.62), wht); A(B.chest, Cyl(.052, .058, .12, 14), xf(0, .48, .002), blk);
    // ブルゾン：前を開けて羽織る。丈は腰まで、裾はリブ
    const G = (y0, y1, r0, r1, o0, o1, c, k = 1) => { const P = [], I = [], n = 26, m = 7; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = j / m, op = lerp(o0, o1, v), a = lerp(op, 6.2832 - op, i / n), r = lerp(r0, r1, v) + Math.sin(v * Math.PI) * .016 * k + Math.sin(a * 5 + v * 9) * .004 * k; P.push(Math.sin(a) * r, lerp(y0, y1, v), Math.cos(a) * r * .8 - .006); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = j * (n + 1) + i, y = x + n + 1; I.push(x, x + 1, y, x + 1, y + 1, y); } for (const f of [0, 1]) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P.map((v, i) => f && i % 3 !== 1 ? v * .97 : v), 3)); q.setIndex(f ? I.map((v, i, t) => t[i - i % 3 + [0, 2, 1][i % 3]]) : I); q.computeVertexNormals(); A(B.chest, q, null, f ? 0x4a5264 : c); } };
    G(-.035, .27, .174, .194, .36, .46, jk); G(.27, .425, .194, .152, .46, .66, jk); G(.425, .47, .152, .098, .66, .9, jk, 0); G(-.08, -.03, .168, .174, .36, .36, blk, .2);
    for (const s of [-1, 1]) { A(B.chest, new THREE.SphereGeometry(1, 16, 12), xf(s * .168, .388, -.004, 0, 0, s * -.42, .1, .066, .092), jk); A(B.chest, limb([s * .09, .455, .03], [s * .2, .4, .02], .0055, .0056, 6), null, gry); }
    // 左胸の白い返し
    pf([[-.01, .44], [.12, .405], [.142, .3], [.075, .1], [.004, .2]], 0, .012, xf(.062, 0, .15, -.05, .5), wht); for (const [x, y, w, h, r] of [[.05, .37, .05, .008, -.2], [.06, .345, .034, .006, -.2], [.05, .24, .01, .05, .3], [.075, .29, .03, .005, .8]]) A(B.chest, Box(w, h, .004), xf(.062, 0, .15, -.05, .5).multiply(xf(x, y, .013, 0, 0, r)), ink); A(B.chest, Cyl(.006, .006, .006, 10), xf(.062, 0, .15, -.05, .5).multiply(xf(.085, .335, .013, 1.5708)), org);
    L(B.chest, rbox(.012, .085, .008, .003), xf(.112, .07, .13, 0, .7, .5), cy); L(B.chest, rbox(.01, .06, .008, .003), xf(-.118, .28, .138, 0, -.6, -.2), cy); A(B.chest, rbox(.055, .066, .02, .006), xf(-.12, .13, .124, 0, -.7), jk2);
    // 腕：ふくらんだ袖、リブの袖口、黒い手袋
    for (const [u, f, s] of [[B.ual, B.fal, 1], [B.uar, B.far, -1]]) {
      A(u, new THREE.SphereGeometry(.084, 16, 12), xf(0, -.012, 0), jk); A(u, limb([0, 0, 0], [0, -.15, 0], .082, .088, 16), null, jk); A(u, limb([0, -.15, 0], [0, -.28, 0], .088, .07, 16), null, jk); A(f, new THREE.SphereGeometry(.071, 14, 10), null, jk); A(f, limb([0, 0, 0], [0, -.09, 0], .071, .079, 16), null, jk); A(f, limb([0, -.09, 0], [0, -.185, 0], .079, .056, 16), null, jk); A(f, limb([0, -.178, 0], [0, -.225, 0], .05, .046, 14), null, blk);
      for (const y of [-.06, -.2]) A(u, new THREE.TorusGeometry(y < -.1 ? .082 : .085, .0045, 5, 18).rotateX(1.5708), xf(0, y, 0, .14), ink); A(f, new THREE.TorusGeometry(.074, .0045, 5, 18).rotateX(1.5708), xf(0, -.05, 0, -.12), ink);
      A(u, rbox(.02, .1, .082, .008), xf(s * .082, -.12, .004), jk2); A(u, rbox(.008, .034, .05, .003), xf(s * .093, -.145, .004), lt); A(u, rbox(.008, .008, .056, .002), xf(s * .093, -.092, .004), wht); L(u, rbox(.008, .062, .009, .003), xf(s * .088, -.112, .05), cy); L(f, rbox(.034, .007, .034, .002), xf(s * .036, -.202, .026), cy);
      if (hands) { A(f, limb([0, -.2, 0], [0, -.25, 0], .036, .032, 12), null, blk); A(f, rbox(.06, .088, .044, .015), xf(0, -.288, .006), ink); A(f, rbox(.05, .03, .05, .008), xf(0, -.27, .008), jk2); A(f, limb([0, -.3, .022], [0, -.33, .038], .0165), null, ink); }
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
    const sR = [-.186, 1.415, -.01], eR = [-.335, 1.19, -.02], wR = [-.272, 1.165, .2], sL = [.186, 1.415, -.01], eL = [.385, 1.2, -.075], wL = [.215, 1.035, .06]; at[k.hips] = xf(0, .94, 0); at[k.chest] = xf(0, 1.04, 0); at[k.uar] = frame(sR, eR); at[k.far] = frame(eR, wR, [0, 1, 0]); at[k.ual] = frame(sL, eL); at[k.fal] = frame(eL, wL, [0, .3, 1]);
    for (const [t, s, f, hip, kn, an, toe] of [[k.thr, k.shr, k.ftr, [-.092, .97, 0], [-.112, .53, .035], [-.125, .1, -.02], -.2], [k.thl, k.shl, k.ftl, [.092, .96, 0], [.172, .54, .1], [.235, .1, .035], .5]]) { at[t] = frame(hip, kn); at[s] = frame(kn, an); at[f] = xf(an[0], .1, an[2], 0, toe); }
    const put = m => (bn, g, q, c) => b.add(m, g, q ? at[bn].clone().multiply(q) : at[bn], c), A = (g, q, c) => b.add('m', g, q, c); this.parts(put('m'), put('l'), false);
    // 手：右は銃をにぎり、左は腰にあてる
    const G2 = (c, r) => A(limb(c[0], c[1], r), null, ink); A(limb(wR, [-.264, 1.168, .228], .036), null, ink); A(rbox(.05, .078, .062, .018), xf(-.262, 1.17, .235, .1, .2, .1), ink); for (let i = 0; i < 4; i++) { const y = 1.142 + i * .0195; G2([[-.284, y, .262], [-.262, y + .002, .284]], .0102); G2([[-.262, y + .002, .284], [-.236, y + .002, .272]], .0098); } G2([[-.24, 1.198, .21], [-.226, 1.206, .256]], .0112);
    A(limb(wL, [.17, 1.022, .066], .034), null, ink); A(rbox(.052, .032, .078, .013), xf(.168, 1.022, .078, .25, -.75, .25), ink); for (let i = 0; i < 4; i++) G2([[.148 + i * .008, 1.032 - i * .012, .114 - i * .004], [.096 + i * .008, 1.02 - i * .016, .124 - i * .002]], .0095);
    body.add(b.group({ m: Toon.mat({}, { rim: .9, spec: .1, key: 'hero' }), l: this.neon() }, 1));
    // 立てた襟と、風に流れるマント
    const T = this.capeTex(); this.cloths = [this.collar(1.04), this.cloth(32, 18, (u, v, t, o) => {
      const l = v * this.tails(u), a = lerp(1.05, 5.23, u), back = (1 - Math.cos(a)) / 2, w = smooth(.12, 1, l), r = lerp(.2, .36, w), f = Math.sin(t * 2.2 - l * 5 + u * 9); o.set(Math.sin(a) * r * (1 + .06 * Math.sin(u * 25) * w) + w * w * (.16 + .03 * Math.sin(t * 1.5)) + f * .02 * w, 1.462 - l * 1.02 - .045 * Math.abs(Math.sin(a)) * (1 - w) + w * w * (.05 + .03 * Math.sin(t * 1.9 + u * 6)), Math.cos(a) * r * lerp(.74, .8, w) - .02 - w * w * .1 * back + f * .018 * w);
    }, 0xffffff, 0x9fb0c4, T)]; body.add(...this.cloths);
    const head = this.head = this.makeHead(); head.position.set(0, 1.672, .018); head.scale.setScalar(1.12); body.add(head); this.gunAt = new THREE.Group(); body.add(this.gunAt); const d = new V3(-.2, .97, .1).normalize(), y = new V3(.1, .1, -1); y.addScaledVector(d, -y.dot(d)).normalize(); const zz = d.clone().negate(), xx = new V3().crossVectors(y, zz); this.gunAt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, zz)); this.gunAt.position.set(-.262, 1.172, .248); this.update(0); return this;
  },
  neon() { return this.nM ||= new THREE.MeshBasicMaterial({ vertexColors: true }); },
  // 肩まで広がる、角の尖った襟。y0: 胸の骨の高さ
  collar(y0) { return this.cloth(36, 6, (u, v, t, o) => { const a = lerp(.5, 5.783, u), q = Math.min(1, Math.abs(u - .5) * 2), c = (q < .74 ? smooth(.2, .74, q) ** 1.6 : 1 - (q - .74) / .26), k = v * (1 - .5 * Math.max(0, q - .74) / .26), r = lerp(.118, .165 + c * .085, k); o.set(Math.sin(a) * r, y0 + .4 + k * (.07 + c * .085) + .02 * (1 - q), Math.cos(a) * r * .84 - .014 - c * k * .015); }, 0x414a5c, 0x59637a); },
  // 装備中のメイン武器を持たせる
  hold(it) {
    if (this.item === it) return; this.item = it; const m = G.gun.model(it), g = new THREE.Group(), hide = new Set([m.hand, m.rh, m.flash, m.shell]); for (const c of m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); } g.position.set(0, .082, -.052); this.gunAt.clear(); this.gunAt.add(g);
  },
  update(t) { for (const c of this.cloths) c.wave(t); const k = Math.sin(t * 1.5); this.body.position.y = k * .003; this.head.rotation.set(.05 + Math.sin(t * .8) * .02, Math.sin(t * .33) * .16 - .1, .05); },
};
