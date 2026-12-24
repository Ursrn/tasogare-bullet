// ホーム画面に立つ主人公。敵とは別の専用モデルで、髪、コート、マフラーが風になびく
const Hero = {
  // 毛束：3点の曲線に沿って先細りにする
  lock(a, b, c, w, flat = .45, n = 8) {
    const A = new V3(...a), B = new V3(...b), C = new V3(...c), P = [], I = [], S = 7, up = new V3(), t1 = new V3(), n1 = new V3(), q = new V3();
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
  face() {
    const t = Tex.canvas(1024, g => {
      g.fillStyle = '#ffd9c2'; g.fillRect(0, 0, 1024, 1024); const L = new Path2D(); g.lineCap = g.lineJoin = 'round';
      // 前髪とあごの影
      g.fillStyle = '#e8a79c'; g.beginPath(); g.moveTo(120, 0); g.lineTo(904, 0); g.lineTo(904, 400); g.lineTo(800, 380); g.lineTo(730, 440); g.lineTo(640, 360); g.lineTo(540, 420); g.lineTo(450, 350); g.lineTo(340, 430); g.lineTo(260, 370); g.lineTo(120, 420); g.fill();
      for (const s of [-1, 1]) {
        g.save(); g.translate(512 - 16 * s, -118); g.scale(s * 1.2, 1.24);
        g.fillStyle = '#fff8f6'; g.beginPath(); g.moveTo(92, 520); g.quadraticCurveTo(170, 452, 292, 474); g.quadraticCurveTo(276, 552, 190, 560); g.quadraticCurveTo(126, 556, 92, 520); g.fill(); // 白目
        g.save(); g.clip(); const q = g.createLinearGradient(0, 450, 0, 566); q.addColorStop(0, '#7a1230'); q.addColorStop(.5, '#ff4a3c'); q.addColorStop(1, '#ffc24a'); g.fillStyle = q; g.beginPath(); g.ellipse(186, 508, 45, 58, 0, 0, 7); g.fill(); g.fillStyle = '#2a0a1c'; g.beginPath(); g.ellipse(186, 506, 16, 27, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(60,20,60,.42)'; g.fillRect(80, 440, 230, 38); g.restore();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(186 - 17 * s, 492, 11, 14, 0, 0, 7); g.fill();
        g.fillStyle = '#1a1024'; g.beginPath(); g.moveTo(80, 522); g.quadraticCurveTo(160, 440, 298, 462); g.lineTo(340, 438); g.lineTo(318, 484); g.lineTo(334, 492); g.lineTo(296, 494); g.quadraticCurveTo(180, 466, 80, 522); g.fill(); // 上まつげ
        g.strokeStyle = '#7a3a48'; g.lineWidth = 7; g.beginPath(); g.moveTo(140, 562); g.quadraticCurveTo(210, 572, 270, 540); g.stroke(); g.strokeStyle = '#a86068'; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 462); g.quadraticCurveTo(190, 420, 280, 430); g.stroke();
        g.fillStyle = '#8a86a0'; g.beginPath(); g.moveTo(62, 436); g.quadraticCurveTo(180, 372, 322, 366); g.quadraticCurveTo(190, 396, 70, 462); g.fill(); g.restore(); // 眉
      }
      g.strokeStyle = '#c07a74'; g.lineWidth = 8; g.beginPath(); g.moveTo(522, 640); g.lineTo(500, 668); g.lineTo(520, 674); g.stroke(); g.fillStyle = '#eeb0a2'; g.beginPath(); g.moveTo(524, 560); g.lineTo(560, 668); g.lineTo(526, 674); g.fill();
      g.strokeStyle = '#7a2c3c'; g.lineWidth = 9; g.beginPath(); g.moveTo(436, 764); g.quadraticCurveTo(512, 776, 598, 742); g.stroke(); g.strokeStyle = '#d89a90'; g.lineWidth = 6; g.beginPath(); g.moveTo(482, 800); g.lineTo(546, 798); g.stroke(); // 片方だけ上げた口元
      g.strokeStyle = '#c4505c'; g.lineWidth = 9; g.beginPath(); g.moveTo(712, 590); g.lineTo(640, 690); g.moveTo(662, 622); g.lineTo(692, 650); g.stroke(); // 頬の傷
    }); t.anisotropy = 4; return t;
  },
  // 風になびく布。fn(u, v, t, out) が点の位置を返す
  cloth(nu, nv, fn, out, inn) {
    const g = new THREE.BufferGeometry(), I = [], p = new Float32Array((nu + 1) * (nv + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(I);
    const m = new THREE.Group(); for (const [c, side] of [[out, THREE.FrontSide], [inn, THREE.BackSide]]) { const q = new THREE.Mesh(g, Toon.mat({}, { rim: .7, key: 'hero', vertexColors: false, color: c, side })); q.castShadow = side === THREE.FrontSide; q.receiveShadow = true; q.frustumCulled = false; m.add(q); }
    const o = new V3(); m.wave = t => { let k = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, t, o); p[k++] = o.x; p[k++] = o.y; p[k++] = o.z; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m;
  },
  build() {
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(), head = this.head = new THREE.Group(); root.add(body); const b = new Builder(), h = new Builder(), A = (g, m, c) => b.add('m', g, m, c), H = (g, m, c) => h.add('m', g, m, c), M = { m: Toon.mat({}, { rim: .9, spec: .25, key: 'hero' }) };
    const coat = 0x2a2850, dark = 0x15121f, shirt = 0x201c2c, pants = 0x1e1b2e, red = 0xe8274f, gold = 0xffb838, skin = 0xffd9c2, white = 0xf2eefb, sil = 0xc9cbe0;
    // 脚：片足に重心をのせる
    for (const [hip, kn, an, toe] of [[[-.088, .97, 0], [-.105, .53, .035], [-.115, .1, -.02], -.14], [[.088, .96, 0], [.165, .54, .1], [.225, .1, .035], .5]]) {
      A(limb(hip, kn, .092, .061, 18), null, pants); A(new THREE.SphereGeometry(.061, 14, 10), xf(...kn), pants); A(limb(kn, an, .061, .042, 18), null, pants);
      const R = xf(an[0], 0, an[2], 0, toe), a = new V3(...an), k = new V3(...kn), up = t => a.clone().lerp(k, t).toArray(); A(limb(up(-.04), up(.66), .05, .069, 18), null, dark); A(limb(up(.62), up(.7), .073, .073, 18), null, 0x2c2740); for (const t of [.16, .4]) { A(limb(up(t), up(t + .05), .06 + t * .018, .061 + t * .018, 18), null, 0x3a3450); const q = a.clone().lerp(k, t + .025); A(rbox(.026, .024, .012, .003), xf(q.x + Math.sin(toe) * .062, q.y, q.z + Math.cos(toe) * .062, 0, toe), gold); }
      A(new THREE.SphereGeometry(1, 18, 12), R.clone().multiply(xf(0, .062, .075, 0, 0, 0, .046, .046, .12)), dark); A(rbox(.09, .026, .27, .01), R.clone().multiply(xf(0, .013, .05)), 0x3a3450); A(rbox(.08, .04, .07, .008), R.clone().multiply(xf(0, .025, -.05)), 0x3a3450);
    }
    // 胴：細い腰、胸元の開いた黒シャツ、ベルト
    A(new THREE.SphereGeometry(1, 20, 14), xf(0, .97, 0, 0, 0, 0, .142, .105, .1), pants);
    A(new THREE.LatheGeometry([[.132, 1.0], [.121, 1.08], [.124, 1.16], [.15, 1.28], [.166, 1.37], [.155, 1.44], [.1, 1.49], [.05, 1.515]].map(p => new THREE.Vector2(...p)), 28), xf(0, 0, 0, 0, 0, 0, 1, 1, .66), shirt);
    A(Cyl(.138, .14, .042, 26), xf(0, 1.015, 0, .02, 0, -.04, 1, 1, .72), 0x6a3a2c); A(rbox(.056, .046, .014, .006), xf(0, 1.015, .104, 0, 0, -.04), gold); A(rbox(.034, .026, .016, .003), xf(0, 1.015, .106, 0, 0, -.04), dark);
    A(Cyl(.148, .152, .036, 26), xf(.012, .945, 0, .05, 0, .24, 1, 1, .74), 0x4a2a24); for (let i = 0; i < 5; i++) A(Cyl(.0075, .0075, .036, 8), xf(-.075 + i * .024, .938 - i * .006, .108 - Math.abs(i - 2) * .004, 0, 0, .1), gold);
    { const v = new THREE.Shape([[-.036, 1.505], [.036, 1.505], [.004, 1.38]].map(p => new THREE.Vector2(...p))); A(new THREE.ExtrudeGeometry(v, { depth: .006, bevelEnabled: false }), xf(0, .172, -.018, -.115), skin); } A(limb([0, 1.45, -.004], [0, 1.575, .012], .044, .04, 16), null, skin);
    A(limb([-.03, 1.49, .085], [0, 1.39, .118], .0025), null, sil); A(limb([.03, 1.49, .085], [0, 1.39, .118], .0025), null, sil); A(rbox(.012, .026, .004, .002), xf(0, 1.378, .121), sil);
    // 腕。右手は銃を立てて持ち、左手は腰にあてる
    const arm = (s, e, w, hd) => { A(new THREE.SphereGeometry(.071, 18, 14), xf(...s), coat); A(limb(s, e, .066, .05, 18), null, coat); A(new THREE.SphereGeometry(.05, 14, 10), xf(...e), coat); const W = new V3(...w), E = new V3(...e), at = t => E.clone().lerp(W, t).toArray(); A(limb(e, at(.86), .05, .053, 18), null, coat); A(limb(at(.7), at(.88), .0565, .0585, 18), null, red); A(limb(at(.68), at(.71), .0585, .0585, 18), null, gold); A(limb(at(.86), at(1.02), .034, .03, 14), null, dark); };
    arm([-.178, 1.415, -.01], [-.315, 1.19, -.015], [-.272, 1.165, .2]); arm([.178, 1.415, -.01], [.36, 1.19, -.085], [.2, 1.035, .05]);
    for (const s of [-1, 1]) { A(new THREE.SphereGeometry(1, 16, 12), xf(s * .165, 1.435, -.004, 0, 0, s * -.38, .086, .046, .078), coat); A(rbox(.07, .012, .05, .005), xf(s * .168, 1.483, 0, 0, 0, s * -.36), gold); }
    const G2 = (c, r, q) => A(limb(c[0], c[1], r), q || null, dark); // 手
    A(rbox(.05, .078, .062, .018), xf(-.262, 1.17, .235, .1, .2, .1), dark); for (let i = 0; i < 4; i++) { const y = 1.142 + i * .0195; G2([[-.284, y, .262], [-.262, y + .002, .284]], .0102); G2([[-.262, y + .002, .284], [-.236, y + .002, .272]], .0098); } G2([[-.24, 1.198, .21], [-.226, 1.206, .256]], .0112);
    A(rbox(.052, .032, .078, .013), xf(.168, 1.022, .066, .25, -.75, .25), dark); for (let i = 0; i < 4; i++) G2([[.148 + i * .008, 1.032 - i * .012, .102 - i * .004], [.096 + i * .008, 1.02 - i * .016, .112 - i * .002]], .0095);
    body.add(b.group(M, 1));

    // コート：前が開き、裾が風に流れる
    const wind = (v, t, k) => Math.sin(t * 2.3 - v * 5 + k) * v; this.cloths = [];
    const coatM = this.cloth(46, 22, (u, v, t, o) => {
      const open = lerp(.62, .8, smooth(.1, .75, v)) - .12 * smooth(.5, 1, v), a = lerp(open, 6.2832 - open * .92, u), y = lerp(1.462, .3, v), back = (1 - Math.cos(a)) / 2, w = smooth(.33, 1, v), r = v < .4 ? lerp(.176, .146, smooth(0, .38, v)) : lerp(.146, .37, ((v - .4) / .6) ** .8), fold = 1 + Math.sin(a * 7 + 1 + v) * .055 * w, sh = 1 - .3 * (1 - smooth(0, .12, v));
      o.set(Math.sin(a) * r * fold * sh, y - .02 * Math.abs(Math.sin(a)) * (1 - smooth(0, .1, v)), Math.cos(a) * r * fold * lerp(.7, .82, w) * sh - .012); o.x += w * w * (.2 * back + .1) * (1 + .16 * Math.sin(t * 1.7 - v * 3)) + wind(v, t, a * 2) * .022 * w; o.z += -w * w * .12 * back + wind(v, t, a * 3 + 2) * .02 * w; o.y += w * w * back * (.13 + .035 * Math.sin(t * 2.1 + a)) * (.5 + .5 * Math.sin(a + 3.6));
    }, coat, red);
    const collar = this.cloth(30, 5, (u, v, t, o) => { const a = lerp(.72, 5.56, u), f = Math.sin((u - .5) * Math.PI) ** 2, r = lerp(.094, .125, v); o.set(Math.sin(a) * r, 1.47 + v * lerp(.118, .062, f), Math.cos(a) * r * .86 - .014); }, coat, red);
    // 襟の折り返しと、2本のマフラー
    const lapel = s => this.cloth(4, 14, (u, v, t, o) => { const y = lerp(1.5, 1.02, v), a = s * lerp(.4, .66, v ** .7) + s * u * .62 * (1 - v) ** .5, r = lerp(.112, .152, smooth(0, .25, v)); o.set(Math.sin(a) * (r + .01), y + u * .03 * (1 - v), Math.cos(a) * (r + .012) * .76 + .008); }, 0x47418a, 0x47418a);
    const tail = (z, y0, len, k, w) => this.cloth(5, 22, (u, v, t, o) => { const s = v * len, a = t * 2.6 - v * 6 + k; o.set(.05 + s * .92, y0 - s * .2 + Math.sin(a) * .055 * v + (u - .5) * w * (1 - .15 * v) + v * v * .1, z - s * .42 + Math.cos(a * .8 + u) * .06 * v + (u - .5) * .02); }, red, 0xb0143c);
    this.cloths.push(coatM, collar, lapel(1), lapel(-1), tail(-.075, 1.5, .78, 0, .1), tail(-.095, 1.475, .56, 1.9, .085)); body.add(...this.cloths);
    const sc = new Builder(); sc.add('m', new THREE.TorusGeometry(.069, .03, 12, 30).rotateX(1.45), xf(0, 1.513, .006, 0, 0, .06, 1.05, .95, .98), red); sc.add('m', new THREE.TorusGeometry(.073, .024, 12, 30).rotateX(1.7), xf(0, 1.482, .012, 0, 0, -.1, 1.05, 1, 1), 0xc81c44); body.add(sc.group(M, 1));

    // 頭
    head.position.set(0, 1.672, .018); head.scale.setScalar(1.1); const L = (a, c, d, w, col = white, f) => H(this.lock(a, c, d, w, f), xf(0, -1.672, 0), col); const face = new THREE.Mesh(this.skull(), Toon.mat({ map: this.face() }, { flat: 0, rim: .5, key: 'heroF', vertexColors: false })); face.castShadow = true; head.add(face);
    for (const s of [-1, 1]) H(new THREE.SphereGeometry(1, 12, 10), xf(s * .079, -.012, -.006, 0, 0, s * .1, .011, .025, .017), skin); H(limb([.085, -.038, -.004], [.086, -.07, -.004], .0038), null, gold);
    H(new THREE.SphereGeometry(1, 26, 18, 0, 6.2832, 0, 1.75), xf(0, .024, -.014, -.42, 0, 0, .091, .1, .1), white); H(new THREE.SphereGeometry(1, 20, 16), xf(0, -.004, -.034, 0, 0, 0, .085, .098, .076), 0xd9d2ec);
    // 前髪：片目に少しかかる流し髪
    for (const [x0, x1, y1, w, z1] of [[-.034, -.08, 1.664, .024, .07], [-.022, -.056, 1.634, .027, .096], [-.008, -.024, 1.65, .026, .108], [.004, .014, 1.684, .024, .112], [.014, .044, 1.672, .026, .104], [.026, .076, 1.655, .026, .076]]) L([x0, 1.775, .045], [(x0 + x1) * .62, 1.782, .118], [x1, y1, z1], w);
    for (const s of [-1, 1]) { L([s * .06, 1.75, .02], [s * .108, 1.72, .045], [s * .088, 1.6, .05], .021); L([s * .066, 1.74, -.01], [s * .118, 1.68, 0], [s * .096, 1.585, .012], .023); L([s * .066, 1.72, -.05], [s * .125, 1.65, -.05], [s * .1 + .02, 1.56, -.06], .028, 0xd9d2ec); }
    // 頭頂と後ろ：風下へ跳ねる
    const rn = seeded(11); for (const [e, n] of [[.28, 5], [.68, 9], [1.08, 11], [1.5, 11]]) for (let i = 0; i < n; i++) { // 頂上から順に重ねる
      const a = (i + (e > .5 ? .5 : 0) + rn() * .35) / n * 6.2832, nx = Math.sin(a) * Math.sin(e), ny = Math.cos(e), nz = Math.cos(a) * Math.sin(e); if (nz > .5 || (e > 1.4 && nz > .25)) continue;
      const B = [nx * .084, 1.696 + ny * .094, nz * .09 - .014], l = .8 + rn() * .55, up = .034 * (e < .9 ? 1 : .35) * l; const T = [B[0] + (nx * .05 + .042) * l, B[1] + up - (e > .9 ? .055 * e * l : .008), B[2] + (nz * .06 - .052) * l];
      L([B[0] - nx * .012 - .006, B[1] + .004, B[2] - nz * .012 + .012], [B[0] + nx * .045 * l + .012, B[1] + ny * .026 + .01, B[2] + nz * .045 * l - .008], T, .03 + rn() * .009, i % 3 ? white : 0xdcd5ee, .55);
    }
    head.add(h.group(M, 1)); body.add(head); this.gunAt = new THREE.Group(); body.add(this.gunAt); const d = new V3(-.2, .97, .1).normalize(), y = new V3(.1, .1, -1); y.addScaledVector(d, -y.dot(d)).normalize(); const zz = d.clone().negate(), xx = new V3().crossVectors(y, zz); this.gunAt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, zz)); this.gunAt.position.set(-.262, 1.172, .248); this.update(0); return this;
  },
  // 装備中のメイン武器を持たせる
  hold(it) {
    if (this.item === it) return; this.item = it; const m = G.gun.model(it), g = new THREE.Group(), hide = new Set([m.hand, m.rh, m.flash, m.shell]); for (const c of m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); } g.position.set(0, .082, -.052); this.gunAt.clear(); this.gunAt.add(g);
  },
  update(t) { for (const c of this.cloths) c.wave(t); const k = Math.sin(t * 1.5); this.body.position.y = k * .003; this.head.rotation.set(.05 + Math.sin(t * .8) * .02, Math.sin(t * .33) * .16 - .1, .05); },
};
