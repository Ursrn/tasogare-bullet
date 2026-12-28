// ファンネル：バイクのまわりに浮かぶ飾り。見た目だけで、速さは変わらない。走りに少し遅れてついてくる
// 名前と説明は tune.js の BTUNE.bit、付けた種類は合言葉の12文字目。品は闇オークションにだけ出る（lots.js）
// 並びは BTUNE.bit と同じ。id: 形の名前、n: 数、s: 大きさ
const BITS = [null, { id: 'hane', n: 6, s: 1.18 }, { id: 'hachi', n: 10, s: 1.55 }, { id: 'tate', n: 4, s: 1.08 }];

// 形。-z が銃口。基ごとに同じ形を使い回す
const BitShape = {
  G: {},
  make(id) { const b = new Builder(); this[id](b); return b; },
  mesh(id) { const g = this.G[id] ||= this.make(id).group(GunMats, 6), o = g.clone(); o.traverse(m => { if (m.isMesh) m.castShadow = !Gfx.lite; }); return o; },
  // 六花の羽：折れた板を重ねた、白と金の長い羽
  hane(b) {
    const W = 0xf4f2fa, G9 = 0xe0ac48, N = 0x2a3a78, g = 0x6fe8ff; b.add('metal', prof([[-.27, 0], [-.2, .055], [.12, .085], [.34, .03], [.36, 0], [.34, -.03], [.12, -.085], [-.2, -.055]].map(([z, y]) => [z, y]), .03, .006), xf(0, 0, 0), W);
    for (const s of [-1, 1]) { b.add('metal', prof([[-.24, .012], [-.19, .044], [.1, .072], [.16, .05], [-.05, .012]], .012, .002), xf(s * .0165, 0, 0), N); b.add('metal', prof([[-.24, -.012], [-.19, -.044], [.1, -.072], [.16, -.05], [-.05, -.012]], .012, .002), xf(s * .0165, 0, 0), N); b.add('glow', Box(.004, .008, .3), xf(s * .0225, 0, -.02), g); b.add('metal', Box(.006, .012, .13), xf(s * .02, 0, -.26), G9); }
    b.add('metal', CylZ(.017, .021, .14, 16), xf(0, 0, -.34), 0x2a2834); b.add('metal', CylZ(.024, .024, .022, 16), xf(0, 0, -.3), G9); b.add('glow', CylZ(.0125, .0125, .008, 12), xf(0, 0, -.411), g);
    for (const s of [-1, 1]) { b.add('metal', prof([[-.3, 0], [-.2, .02], [-.13, .1], [-.2, .085], [-.28, .025]], .014, .002), xf(0, s * .035, 0, 0, 0, s < 0 ? Math.PI : 0), G9); b.add('glow', Box(.02, .012, .02), xf(0, s * .035, .245), g); }
  },
  // 群れ蜂：黒と琥珀の、尾のとがった小さな壺
  hachi(b) {
    const K0 = 0x1c1822, A = 0xf0a820, g = 0xffc040; b.add('metal', CylZ(.03, .056, .1, 14), xf(0, 0, -.06), K0); b.add('metal', CylZ(.056, .056, .03, 14), xf(0, 0, .004), A); b.add('metal', CylZ(.056, .05, .03, 14), xf(0, 0, .034), K0); b.add('metal', CylZ(.05, .042, .028, 14), xf(0, 0, .063), A); b.add('metal', CylZ(.042, .006, .1, 14), xf(0, 0, .127), K0);
    b.add('metal', CylZ(.013, .016, .07, 12), xf(0, 0, -.13), 0x4a4654); b.add('glow', CylZ(.0095, .0095, .006, 10), xf(0, 0, -.167), g); for (const s of [-1, 1]) { b.add('glow', new THREE.SphereGeometry(.015, 10, 8), xf(s * .034, .024, -.085), g); b.add('metal', prof([[-.05, 0], [.02, .02], [.13, .1], [.1, .025]], .006, .001), xf(s * .03, .035, 0, 0, 0, s * -.95), 0xffe9b8); }
  },
  // 四ツ盾：緋色の六角の盾。中央に太い砲
  tate(b) {
    const R9 = 0xa81a30, K0 = 0x201820, G9 = 0xe0ac48, g = 0xff4a6a, plate = (k, d, z, c) => b.add('metal', prof([[-.34, .06], [-.2, .19], [.18, .17], [.34, .05], [.34, -.05], [.18, -.17], [-.2, -.19], [-.34, -.06]].map(([p, q]) => [p * k, q * k]), d, .006), xf(z, 0, 0), c); plate(1, .028, 0, K0); plate(.9, .026, .018, R9); plate(.52, .022, .036, K0); plate(.86, .02, -.02, 0x4a4450);
    b.add('metal', prof([[-.3, .008], [.3, .008], [.3, -.008], [-.3, -.008]], .012, .002), xf(.034, 0, 0), G9); for (const s of [-1, 1]) { b.add('glow', prof([[-.21, .118], [.14, .112], [.14, .1], [-.21, .106]], .006, .001), xf(.034, s < 0 ? 0 : 0, 0, 0, 0, 0).multiply(new THREE.Matrix4().makeScale(1, s, 1)), g); b.add('metal', Box(.02, .03, .1), xf(-.036, s * .1, .22), G9); b.add('glow', Box(.016, .02, .012), xf(-.036, s * .1, .276), g); }
    b.add('metal', CylZ(.036, .042, .34, 18), xf(-.05, 0, -.14), 0x2a2834); b.add('metal', CylZ(.047, .047, .05, 18), xf(-.05, 0, -.3), G9); b.add('glow', CylZ(.027, .027, .01, 16), xf(-.05, 0, -.327), g); b.add('metal', new THREE.OctahedronGeometry(.04).scale(.5, 1, 1), xf(.052, 0, -.02), G9);
  },
};

// バイク1台ぶんのファンネル。車体の子に付けるので、街、友達の画面、アジト、ガレージのどこでも一緒に出る
class BitSet {
  constructor(R, k) {
    this.k = k; this.D = BITS[k]; this.root = new THREE.Group(); this.t = rand(9); this.new = 1; this.sway = this.back = 0; this.L = Array.from({ length: this.D.n }, (_, i) => { const g = new THREE.Group(); g.scale.setScalar(this.D.s); g.add(BitShape.mesh(this.D.id)); this.root.add(g); return { i, g }; });
    // 車体の大きさに合わせて離す。w: 横の半分、z0 と z1: 前と後ろの端
    let w = .3, z0 = -.8, z1 = .8; for (const m of R.mesh) { const b = m.geometry.boundingBox, p = m.geometry.at; if (!b) continue; w = Math.max(w, b.max.x + p[0], -b.min.x - p[0]); z0 = Math.min(z0, b.min.z + p[2]); z1 = Math.max(z1, b.max.z + p[2]); } Object.assign(this, { w: Math.min(w, .62), z0, z1 }); R.g.add(this.root);
  }
  // 車体から見た、1基ずつの場所と向き
  home(i, p, q) {
    const { w, z0, z1 } = this, n = this.D.n, s = i % 2 ? 1 : -1, j = i >> 1, bob = Math.sin(this.t * 1.7 + i * 1.3) * .03, d = BitSet.D, u = BitSet.U;
    if (this.k === 2) { const a = this.t * .55 + i / n * 6.2832, X = w + .42, Z = (z1 - z0) / 2 + .2; p.set(Math.cos(a) * X, .92 + Math.sin(a * 2) * .2 + bob, (z0 + z1) / 2 + Math.sin(a) * Z); d.set(-Math.sin(a) * X, 0, Math.cos(a) * Z); u.set(0, 1, 0); }
    else if (this.k === 3) { p.set(s * (w + .3), .74 + bob, j ? z1 * .62 : z0 * .5); d.set(s * (j ? .16 : -.16), .06, -1); u.set(s, .18, 0); }
    else { const f = [.42, .95, 1.48][j]; p.set(s * (w * .7 + Math.sin(f) * .62), .68 + w * .9 + Math.cos(f) * .5 + bob, z1 * .72 + j * .05); d.set(s * Math.sin(f), Math.cos(f), .5); u.set(0, 0, 1); }
    return BitSet.aim(q, d, u);
  }
  // -z を d へ、+x をなるべく u へ向ける
  static aim(q, d, u) { const z = d.clone().normalize().negate(), x = u.clone().addScaledVector(z, -u.dot(z)); if (x.lengthSq() < 1e-4) x.set(z.z, 0, -z.x); x.normalize(); return q.setFromRotationMatrix(BitSet.M.makeBasis(x, z.clone().cross(x), z)); }
  // 加速すると後ろへ、曲がると外へ流れる。1基ずつ、追いつく速さが少しちがう
  tick(R, dt, s) {
    this.t += dt; const v = R.v || 0, p = BitSet.P, q = BitSet.Q; this.back = clamp(v * .006 + R.a * .012, -.2, .34); this.sway = clamp((R.lean || 0) * Math.min(1, Math.abs(v) / 8) * .34, -.24, .24); this.root.rotation.z = -(R.lean || 0) * .4;
    for (const b of this.L) { this.home(b.i, p, q); p.x += this.sway; p.z += this.back; const g = b.g; if (this.new) { g.position.copy(p); g.quaternion.copy(q); continue; } g.position.lerp(p, 1 - Math.exp(-dt * (7 - b.i % 5 * .9))); g.quaternion.slerp(q, 1 - Math.exp(-dt * 8)); } this.new = 0;
  }
  // 合言葉のとおりに付け外しして、1コマ進める
  static run(R, dt, s) { const k = parseInt(R.code?.[11] || '0', 36), B = R.bits; if ((B?.k || 0) !== k) { B?.root.removeFromParent(); R.bits = k ? new BitSet(R, k) : null; } R.bits?.tick(R, dt, s); } // 形は使い回すので捨てない
}
Object.assign(BitSet, { P: new V3(), D: new V3(), U: new V3(), Q: new THREE.Quaternion(), M: new THREE.Matrix4() });
{ const tick = Rig.tick; Rig.tick = function (R, dt, s) { tick.call(this, R, dt, s); BitSet.run(R, dt, s); }; }
