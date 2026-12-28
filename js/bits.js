// ファンネル：自分のまわりに浮かぶ飾り。見た目だけで、強さは変わらない。動きに少し遅れてついてくる
// 品は闇オークションにだけ出る（lots.js）。装備の枠は bit。友達の画面にも映る
// bit.n: 数、len: 1基の長さ（絵の大きさに使う）
const BITS = [
  { id: 'bt_hane', slot: 'bit', star: 6, name: '六花の羽', note: '白と金の羽が六枚、背中で扇のように開く。羽ばたかない。', fx: {}, col: '#6fe8ff', bit: { n: 6, len: .62 } },
  { id: 'bt_hachi', slot: 'bit', star: 6, name: '群れ蜂', note: '黒と琥珀の蜂が十匹、肩のまわりを回りつづける。刺さない。', fx: {}, col: '#ffc040', bit: { n: 10, len: .3 } },
  { id: 'bt_tate', slot: 'bit', star: 6, name: '四ツ盾', note: '緋色の盾が四枚、左右に浮く。守っているのは、体面だけ。', fx: {}, col: '#ff4a6a', bit: { n: 4, len: .7 } },
];
SLOTS.push({ id: 'bit', name: 'ファンネル' }); for (const i of BITS) { i.lim = i.auc = 1; ITEMS.push(i); ITEM[i.id] = i; }

// 形。-z が銃口。基ごとに同じ形を使い回す
const BitShape = {
  G: {},
  make(id) { const b = new Builder(); this[id](b); return b; },
  mesh(id) { const g = this.G[id] ||= this.make(id).group(GunMats, 6), o = g.clone(); o.traverse(m => { if (m.isMesh) m.castShadow = !Gfx.lite; }); return o; },
  // 六花の羽：折れた板を重ねた、白と金の長い羽
  bt_hane(b) {
    const W = 0xf4f2fa, G9 = 0xe0ac48, N = 0x2a3a78, g = 0x6fe8ff; b.add('metal', prof([[-.27, 0], [-.2, .055], [.12, .085], [.34, .03], [.36, 0], [.34, -.03], [.12, -.085], [-.2, -.055]].map(([z, y]) => [z, y]), .03, .006), xf(0, 0, 0), W);
    for (const s of [-1, 1]) { b.add('metal', prof([[-.24, .012], [-.19, .044], [.1, .072], [.16, .05], [-.05, .012]], .012, .002), xf(s * .0165, 0, 0), N); b.add('metal', prof([[-.24, -.012], [-.19, -.044], [.1, -.072], [.16, -.05], [-.05, -.012]], .012, .002), xf(s * .0165, 0, 0), N); b.add('glow', Box(.004, .008, .3), xf(s * .0225, 0, -.02), g); b.add('metal', Box(.006, .012, .13), xf(s * .02, 0, -.26), G9); }
    b.add('metal', CylZ(.017, .021, .14, 16), xf(0, 0, -.34), 0x2a2834); b.add('metal', CylZ(.024, .024, .022, 16), xf(0, 0, -.3), G9); b.add('glow', CylZ(.0125, .0125, .008, 12), xf(0, 0, -.411), g);
    for (const s of [-1, 1]) { b.add('metal', prof([[-.3, 0], [-.2, .02], [-.13, .1], [-.2, .085], [-.28, .025]], .014, .002), xf(0, s * .035, 0, 0, 0, s < 0 ? Math.PI : 0), G9); b.add('glow', Box(.02, .012, .02), xf(0, s * .035, .245), g); }
  },
  // 群れ蜂：黒と琥珀の、尾のとがった小さな壺
  bt_hachi(b) {
    const K0 = 0x1c1822, A = 0xf0a820, g = 0xffc040; b.add('metal', CylZ(.03, .056, .1, 14), xf(0, 0, -.06), K0); b.add('metal', CylZ(.056, .056, .03, 14), xf(0, 0, .004), A); b.add('metal', CylZ(.056, .05, .03, 14), xf(0, 0, .034), K0); b.add('metal', CylZ(.05, .042, .028, 14), xf(0, 0, .063), A); b.add('metal', CylZ(.042, .006, .1, 14), xf(0, 0, .127), K0);
    b.add('metal', CylZ(.013, .016, .07, 12), xf(0, 0, -.13), 0x4a4654); b.add('glow', CylZ(.0095, .0095, .006, 10), xf(0, 0, -.167), g); for (const s of [-1, 1]) { b.add('glow', new THREE.SphereGeometry(.015, 10, 8), xf(s * .034, .024, -.085), g); b.add('metal', prof([[-.05, 0], [.02, .02], [.13, .1], [.1, .025]], .006, .001), xf(s * .03, .035, 0, 0, 0, s * -.95), 0xffe9b8); }
  },
  // 四ツ盾：緋色の六角の盾。中央に太い砲
  bt_tate(b) {
    const R9 = 0xa81a30, K0 = 0x201820, G9 = 0xe0ac48, g = 0xff4a6a, plate = (k, d, z, c) => b.add('metal', prof([[-.34, .06], [-.2, .19], [.18, .17], [.34, .05], [.34, -.05], [.18, -.17], [-.2, -.19], [-.34, -.06]].map(([p, q]) => [p * k, q * k]), d, .006), xf(z, 0, 0), c); plate(1, .028, 0, K0); plate(.9, .026, .018, R9); plate(.52, .022, .036, K0); plate(.86, .02, -.02, 0x4a4450);
    b.add('metal', prof([[-.3, .008], [.3, .008], [.3, -.008], [-.3, -.008]], .012, .002), xf(.034, 0, 0), G9); for (const s of [-1, 1]) { b.add('glow', prof([[-.21, .118], [.14, .112], [.14, .1], [-.21, .106]], .006, .001), xf(.034, s < 0 ? 0 : 0, 0, 0, 0, 0).multiply(new THREE.Matrix4().makeScale(1, s, 1)), g); b.add('metal', Box(.02, .03, .1), xf(-.036, s * .1, .22), G9); b.add('glow', Box(.016, .02, .012), xf(-.036, s * .1, .276), g); }
    b.add('metal', CylZ(.036, .042, .34, 18), xf(-.05, 0, -.14), 0x2a2834); b.add('metal', CylZ(.047, .047, .05, 18), xf(-.05, 0, -.3), G9); b.add('glow', CylZ(.027, .027, .01, 16), xf(-.05, 0, -.327), g); b.add('metal', new THREE.OctahedronGeometry(.04).scale(.5, 1, 1), xf(.052, 0, -.02), G9);
  },
};

// 1人ぶんのファンネル
class BitSet {
  constructor(id) { this.D = ITEM[id].bit; this.id = id; this.root = new THREE.Group(); this.a = 0; this.new = 1; this.L = Array.from({ length: this.D.n }, (_, i) => { const g = new THREE.Group(); g.add(BitShape.mesh(id)); this.root.add(g); return { i, g }; }); }
  free() { this.root.parent?.remove(this.root); } // 形は使い回すので捨てない
  // 背中での位置と向き。P: 足もとの位置、yaw: 体の向き、k: しゃがみ
  home(b, P, yaw, k, p, q) {
    const n = this.D.n, i = b.i, s = i % 2 ? 1 : -1, j = i >> 1, sin = Math.sin(yaw), cos = Math.cos(yaw), bob = Math.sin(this.a * 1.7 + i * 1.3) * .03; let x, y, z, d, u = BitSet.B.clone().set(sin, 0, cos);
    if (this.id === 'bt_hachi') { const a = this.a * .55 + i / n * 6.2832; x = Math.cos(a) * .88; z = Math.sin(a) * .62 + .34; y = 1.62 + Math.sin(a * 2) * .1 + bob; d = new V3(-Math.sin(a), 0, Math.cos(a) * .7); u.set(0, 1, 0); }
    else if (this.id === 'bt_tate') { x = s * (.68 + (j ? -.06 : .06)); y = (j ? .86 : 1.62) + bob; z = .2 + (j ? .08 : 0); d = new V3(s * .16, 1, .1); u.set(s * cos, 0, -s * sin); }
    else { const f = [.32, .82, 1.3][j]; x = s * (.36 + Math.sin(f) * .44); y = 1.42 + Math.cos(f) * .5 + bob; z = .42; d = new V3(s * Math.sin(f), Math.cos(f), .12); }
    const W = (x, z) => [x * cos + z * sin, -x * sin + z * cos], [wx, wz] = W(x, z), [dx, dz] = W(d.x, d.z); p.set(P.x + wx, P.y + y - k * .5, P.z + wz); return BitSet.aim(q, new V3(dx, d.y, dz), u);
  }
  // -z を d へ、+x をなるべく u へ向ける
  static aim(q, d, u) { const z = d.clone().normalize().negate(), x = u.clone().addScaledVector(z, -u.dot(z)); if (x.lengthSq() < 1e-4) x.set(z.z, 0, -z.x); x.normalize(); const y = z.clone().cross(x); return q.setFromRotationMatrix(BitSet.M.makeBasis(x, y, z)); }
  // 体の動きに、1基ずつ少しちがう速さで遅れてついていく
  tick(dt, P, yaw, k, vis) {
    this.a += dt; this.root.visible = vis; const p = BitSet.P1, q = BitSet.Q1;
    for (const b of this.L) { this.home(b, P, yaw, k, p, q); const g = b.g, l = g.position.distanceTo(p); if (this.new || l > 6) { g.position.copy(p); g.quaternion.copy(q); continue; } g.position.lerp(p, 1 - Math.exp(-dt * (13 - b.i % 5))); if (g.position.distanceTo(p) > .7) g.position.sub(p).setLength(.7).add(p); g.quaternion.slerp(q, 1 - Math.exp(-dt * (10 - b.i % 4))); } this.new = !vis;
  }
}
Object.assign(BitSet, { B: new V3(), P1: new V3(), Q1: new THREE.Quaternion(), M: new THREE.Matrix4() });

const Fnl = {
  me: null,
  get id() { const i = Hunter.s.equip.bit; return ITEM[i]?.bit && Hunter.s.owned[i] ? i : null; }, no(id) { return BITS.findIndex(b => b.id === id) + 1; },
  hidden() { return G.menu() || !!G.rider && !(G.rider === Drive && Drive.car?.two); }, // 車や電車の中では出さない
  swap(set, id) { if ((set?.id || null) === id) return set; set?.free(); if (!id) return null; const s = new BitSet(id); G.scene.add(s.root); return s; },
  tick(dt) { this.me = this.swap(this.me, this.id); const P = G.player; this.me?.tick(dt, P.p, P.yaw, P.crouch || 0, !this.hidden()); },
  // ---- 絵と着姿 ----
  icon(it) {
    const k = 'bit_' + it.id; if (Thumb.img[k]) return Thumb.img[k]; const S = Thumb.stage(), D = it.bit, put = (x, y, z, r, s = 1) => { const g = BitShape.mesh(it.id); g.position.set(x, y, z); g.rotation.set(.12, it.id === 'bt_tate' ? -2 : r, .1); g.scale.setScalar(s); S.add(g); return g; }, z = D.len / .62; put(0, 0, 0, 1.15); put(-.34 * z, .2 * z, -.55 * z, 1.15, .9); put(.36 * z, -.2 * z, -.6 * z, 1.15, .9);
    return Thumb.img[k] = Thumb.shoot(360, 240, a => { const c = new THREE.PerspectiveCamera(24, a, .05, 40); c.position.set(.5 * z, .5 * z, 2.35 * z); c.lookAt(0, 0, -.12 * z); Post.render(G.R, S, c); });
  },
  // いまのスキンの背中に浮かべて見せる
  model(k) { const m = Model.make(ITEM[Skin.id]), s = new BitSet(k.id), t = m.tick; m.bits = s; m.tick = dt => { t.call(m, dt); s.tick(dt || .001, m.root.position, m.byaw - Math.PI, 0, true); if (m.root.parent && s.root.parent !== m.root.parent) m.root.parent.add(s.root); }; return m; },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Star, 'tick', (g, dt) => { g(dt); Fnl.tick(dt); });
  // 友達。持っている種類は、いつもの便の印（256から2ビット）で届く
  wrap(Pal.prototype, 'moved', function (g, d) { g(d); this.bt = (d[19] | 0) >> 8 & 3; });
  wrap(Pal.prototype, 'tick', function (g, dt, now) { g(dt, now); const id = BITS[(this.bt || 0) - 1]?.id || null; this.bits = Fnl.swap(this.bits, id); if (this.bits) { const P = this.P; this.bits.tick(dt, P.p, P.yaw, P.crouch || 0, !!this.seen && !(this.info.drive && !CARS[this.car?.kind]?.two)); } });
  wrap(Pal.prototype, 'gone', function (g) { this.bits?.free(); this.bits = null; g(); });
  wrap(Hunter, 'unequip', (g, slot) => { if (slot === 'bit') { Hunter.s.equip.bit = null; Hunter.save(); } else g(slot); });
  wrap(Thumb, 'of', (g, it) => it.slot === 'bit' ? `<img src="${Fnl.icon(it)}" alt="">` : g(it));
}
