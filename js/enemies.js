// 敵：1体1描画の骨つきモデル、IKの手足、索敵・射撃AI
const BONE = { hips: 0, chest: 1, head: 2, ual: 3, fal: 4, uar: 5, far: 6, thl: 7, shl: 8, thr: 9, shr: 10, ftl: 11, ftr: 12, gun: 13 };
function suitGeo(v) {
  const C = [{ c: 0x34345c, p: 0x2a2a4a, s: 0xffffff, t: 0xff3f68, h: 0xe6ecff, k: 0xf6c4a4 }, { c: 0xa01c44, p: 0x2a2238, s: 0x241c34, t: 0xffc84a, h: 0xff5a3c, k: 0xffd2b6 }, { c: 0xf4f0fa, p: 0xe4def0, s: 0x2c2444, t: 0x1fb8c8, h: 0x1f8fa8, k: 0xb87c58 },
    // 3-5: 賞金首
    { c: 0xd01838, p: 0x1c1420, s: 0x18121e, t: 0xffc84a, h: 0x1c1424, k: 0xffdcc8, coat: 1, scarf: 0x18121e },
    { c: 0x5a6478, p: 0x2c3240, s: 0x1c2028, t: 0xff8a30, h: 0x2c3240, k: 0xa8b0c0, mask: 0xc8d0e0, big: 1 },
    { c: 0xfaf6ff, p: 0x2c1c48, s: 0x2c1c48, t: 0xffb820, h: 0x6a38b8, k: 0xf6d0b8, coat: 1, hat: 0xfaf6ff, band: 0xffb820, scarf: 0xffb820 }, null,
    // 7-12: 動きの違う敵。色と持ち物で見分けがつく（突撃、盾、狙撃、投擲、重装、刺客）
    { c: 0xff7426, p: 0x2a2430, s: 0x1c1620, t: 0xffe04a, h: 0xf4de58, k: 0xe8b48c, gun: 'shot' },
    { c: 0x2f5590, p: 0x1c2434, s: 0x141a26, t: 0x9ad0ff, h: 0x1c2434, k: 0xf0c4a0, helm: 0x3f6aa8, vest: 0x1c2c48, gun: 'pistol' },
    { c: 0x44663c, p: 0x2a3226, s: 0x1c241a, t: 0xa8ef6a, h: 0x2a2018, k: 0xe0b48c, coat: 1, hat: 0x324a2c, band: 0xa8ef6a, scarf: 0x8ac850, gun: 'long' },
    { c: 0xd8ac38, p: 0x3a3020, s: 0x2a2216, t: 0xff5a2a, h: 0x2a1a12, k: 0xb87c58, vest: 0x5a4a24, pack: 1, visor: 0xff5a2a },
    { c: 0x55555e, p: 0x2a2a30, s: 0x1c1c22, t: 0xff3f3f, h: 0x2a2a30, k: 0xc8a890, big: 1, helm: 0x74747e, vest: 0x34343c, visor: 0xff3f3f, gun: 'lmg' },
    { c: 0x1c1828, p: 0x14101c, s: 0x14101c, t: 0xff2048, h: 0xeeeaf6, k: 0xe0c8c0, scarf: 0xff2048, veil: 0x14101c },
    // 13-15: 黒幕の刺客
    { c: 0xf4f0f8, p: 0x1a1018, s: 0x1a1018, t: 0xff2048, h: 0x1a1018, k: 0xffdcc8, coat: 1, mask: 0xffffff, scarf: 0xc01030 },
    { c: 0x201a30, p: 0x120e1c, s: 0x120e1c, t: 0x9a62ff, h: 0x120e1c, k: 0xd8c0d0, coat: 1, hat: 0x201a30, band: 0x9a62ff, scarf: 0x7a42e8, veil: 0x120e1c },
    { c: 0x6a1a28, p: 0x241418, s: 0x1c1014, t: 0xffc048, h: 0x1c1014, k: 0xb07c60, big: 1, helm: 0xd0a040, vest: 0x2c161c, visor: 0xffc048, gun: 'lmg' }][v] || SUIT2[v], b = new Builder(), B = BONE, dk = 0x121116, lap = new THREE.Color(C.c).multiplyScalar(.7).getHex();
  const kd = kindOf([[C.p, KD.cloth], [C.c, C.coat ? KD.leather : KD.cloth], [C.s, KD.cloth], [C.k, C.big && C.mask ? KD.metal : KD.skin], [C.h, KD.hair], [C.helm, KD.metal], [C.mask, KD.gloss], [C.visor, KD.gloss], [C.vest, KD.leather], [C.t, KD.gloss], [dk, KD.leather], [0x2c1c16, KD.leather]]), A = (bn, g, m, c, k = kd(c)) => b.add('m', g, m, c, bn, k);
  // 腰と上着のすそ
  A(B.hips, new THREE.SphereGeometry(.165, 14, 10), xf(0, -.01, 0, 0, 0, 0, 1, .85, .78), C.p); A(B.hips, Cyl(.172, .198, .2, 18), xf(0, .02, 0, 0, 0, 0, 1, 1, .74), C.c);
  // 上着：肩から腰へ絞ったシルエット
  A(B.chest, new THREE.LatheGeometry([[.166, -.06], [.158, .03], [.168, .13], [.19, .25], [.198, .33], [.18, .395], [.12, .44], [.055, .465]].map(p => new THREE.Vector2(...p)), 20), xf(0, 0, 0, 0, 0, 0, 1, 1, .68), C.c);
  for (const s of [-1, 1]) A(B.chest, new THREE.SphereGeometry(.076, 12, 9), xf(s * .172, .378, 0, 0, 0, s * -.5, 1.2, .86, 1), C.c);
  A(B.chest, prof([[-.06, .04], [.0, .04], [.0, .42], [-.06, .42]], .012, .002), xf(0, 0, 0), C.c);
  { const f = (pts, z, c) => { const q = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); A(B.chest, new THREE.ExtrudeGeometry(q, { depth: .012, bevelEnabled: false }), xf(0, 0, z, -.045), c); }; f([[0, .1], [.062, .43], [-.062, .43]], .124, C.s); f([[-.014, .41], [.014, .41], [.023, .15], [0, .115], [-.023, .15]], .134, C.t); for (const s of [-1, 1]) f([[0, .09], [s * .05, .43], [s * .1, .4], [s * .094, .33], [s * .072, .335]].sort(() => 0), .131, lap); }
  A(B.chest, Cyl(.054, .06, .11, 14), xf(0, .485, 0), C.k); A(B.chest, new THREE.TorusGeometry(.061, .016, 7, 18).rotateX(1.35), xf(0, .458, .004), C.s); A(B.chest, Box(.05, .016, .006), xf(.095, .3, .127, 0, -.35), C.t); A(B.chest, new THREE.SphereGeometry(.008, 7, 5), xf(0, .07, .123), dk);
  if (C.coat) { A(B.hips, Cyl(.176, .285, .52, 20), xf(0, -.24, -.015, .04, 0, 0, 1, 1, .8), C.c); A(B.hips, Box(.016, .5, .02), xf(0, -.24, .188, -.13), lap); }
  if (C.scarf) { A(B.chest, new THREE.TorusGeometry(.082, .034, 9, 20).rotateX(1.4), xf(0, .468, .002, 0, 0, 0, 1.05, 1, 1), C.scarf); A(B.chest, prof([[-.14, .46], [-.16, .06], [-.19, .04], [-.21, .1], [-.18, .44]], .09, .008), xf(.05, 0, 0, 0, 0, .1), C.scarf); }
  if (C.big) for (const s of [-1, 1]) { A(B.chest, new THREE.SphereGeometry(.105, 14, 10), xf(s * .2, .39, 0, 0, 0, s * -.4, 1.15, .8, 1.05), C.t); }
  if (C.hat) { A(B.head, Cyl(.178, .186, .014, 26), xf(0, .172, -.004, -.1, 0, 0, 1, 1, 1.08), C.hat); A(B.head, Cyl(.082, .104, .105, 22), xf(0, .222, -.012, -.1), C.hat); A(B.head, Cyl(.106, .108, .03, 22), xf(0, .188, -.009, -.1), C.band); }
  if (C.mask) { A(B.head, new THREE.SphereGeometry(.112, 18, 14), xf(0, .085, .012, 0, 0, 0, .86, 1.2, 1), C.mask); A(B.head, Box(.13, .012, .03), xf(0, .1, .112), 0xff5a20); for (const s of [-1, 0, 1]) A(B.head, Box(.008, .045, .02), xf(s * .02, .03, .108, -.2), 0x1c2028); }
  if (C.helm) { A(B.head, new THREE.SphereGeometry(.122, 18, 12, 0, 6.2832, 0, 1.75), xf(0, .115, -.006, -.12, 0, 0, .9, 1.1, 1.04), C.helm); A(B.head, Cyl(.112, .12, .03, 18), xf(0, .1, -.004, -.12, 0, 0, .92, 1, 1.06), lap); }
  if (C.visor) A(B.head, rbox(.15, .05, .03, .012), xf(0, .1, .1), C.visor);
  if (C.veil) { A(B.head, new THREE.SphereGeometry(.09, 14, 10), xf(0, .035, .03, 0, 0, 0, .92, .8, .92), C.veil); A(B.head, limb([.03, .02, -.09], [.1, -.22, -.2], .03, .008, 7), null, C.scarf); }
  if (C.vest) { A(B.chest, rbox(.3, .32, .06, .02), xf(0, .22, .13, -.04), C.vest); A(B.chest, rbox(.3, .32, .05, .02), xf(0, .22, -.13), C.vest); for (const x of [-.09, 0, .09]) A(B.chest, rbox(.07, .09, .04, .01), xf(x, .13, .175), lap); }
  if (C.pack) { A(B.chest, rbox(.3, .34, .16, .04), xf(0, .2, -.2), C.vest); for (const x of [-.1, 0, .1]) A(B.hips, new THREE.SphereGeometry(.042, 10, 8), xf(x, .02, .17), C.t); for (const x of [-.08, .08]) A(B.chest, Cyl(.045, .045, .3, 10), xf(x, .36, -.2), C.t); }
  // 頭：髪とサングラス
  A(B.head, new THREE.SphereGeometry(.1, 18, 14), xf(0, .1, .004, 0, 0, 0, .83, 1.14, .98), C.k); A(B.head, new THREE.SphereGeometry(.07, 14, 10), xf(0, .035, .026, 0, 0, 0, .9, .82, .95), C.k); A(B.head, new THREE.ConeGeometry(.016, .04, 7), xf(0, .083, .104, -.25), C.k); for (const s of [-1, 1]) A(B.head, new THREE.SphereGeometry(.02, 8, 6), xf(s * .084, .085, -.004, 0, 0, 0, .5, 1.2, .9), C.k); A(B.head, Box(.045, .007, .008), xf(0, .036, .092), new THREE.Color(C.k).multiplyScalar(.6).getHex());
  A(B.head, new THREE.SphereGeometry(.107, 18, 12, 0, 6.2832, 0, 1.5), xf(0, .118, -.008, -.28, 0, 0, .87, 1.06, 1), C.h); A(B.head, new THREE.SphereGeometry(.09, 14, 10), xf(0, .085, -.032, 0, 0, 0, .92, 1.05, .8), C.h); if (v === 1) A(B.head, new THREE.SphereGeometry(.036, 10, 8), xf(0, .175, -.1), C.h); if (v === 2) { A(B.head, new THREE.SphereGeometry(.06, 12, 8), xf(0, .008, .038, 0, 0, 0, .95, .6, .92), C.h); }
  // つんつんした髪
  for (let i = 0; i < 17; i++) { const a = i * 2.4, e = .25 + (i / 17) * 1.15, d = new V3(Math.sin(a) * Math.sin(e), Math.cos(e), Math.cos(a) * Math.sin(e) - .22).normalize(), l = .075 + (i % 3) * .022, q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().add(new V3(v === 1 ? 0 : .25, .15, -.3)).normalize()); if (d.z > .72 || C.mask || C.helm || (C.hat && d.y > .45)) continue; A(B.head, new THREE.ConeGeometry(.038, l * 1.7, 6), new THREE.Matrix4().compose(new V3(d.x * .098, .118 + d.y * .098, -.01 + d.z * .1), q, new V3(1, 1, 1)), C.h); }
  if (!C.mask && !C.helm) for (const s of [-1.4, -.5, .5, 1.3]) A(B.head, new THREE.ConeGeometry(.024, .075, 5), xf(s * .036, .148, .092, Math.PI - .25, 0, s * .16), C.h);
  // 笑った細目と、豊かなひげ（遊佐 玄）
  if (C.smile) { for (const s of [-1, 1]) { for (const q of [-1, 1]) A(B.head, Box(.020, .006, .008), xf(s * .034 + q * .009, .104, .098, 0, s * .22, q * -.38), dk); A(B.head, Box(.040, .010, .010), xf(s * .035, .128, .096, 0, s * .22, s * -.12), C.h); } A(B.head, new THREE.SphereGeometry(.064, 14, 10), xf(0, .008, .034, 0, 0, 0, 1, .74, .98), C.h); A(B.head, rbox(.062, .014, .020, .006), xf(0, .058, .096), C.h); }
  else if (!C.mask) for (const s of [-1, 1]) { A(B.head, rbox(.056, .034, .012, .01), xf(s * .034, .102, .097, 0, s * .22), dk); A(B.head, Box(.006, .008, .1), xf(s * .077, .108, .045), dk); } A(B.head, Box(.02, .007, .008), xf(0, .108, .103), dk);
  for (const [u, f] of [[B.ual, B.fal], [B.uar, B.far]]) { A(u, limb([0, 0, 0], [0, -.28, 0], .066, .053, 12), null, C.c); A(f, new THREE.SphereGeometry(.053, 10, 8), null, C.c); A(f, limb([0, 0, 0], [0, -.225, 0], .053, .042, 12), null, C.c); A(f, Cyl(.036, .036, .03, 12), xf(0, -.235, 0), C.s); A(f, rbox(.062, .09, .042, .016), xf(0, -.285, .008), C.k); A(f, limb([.0, -.3, .024], [0, -.33, .04], .017), null, C.k); }
  for (const [t, s, ft] of [[B.thl, B.shl, B.ftl], [B.thr, B.shr, B.ftr]]) { A(t, limb([0, .03, 0], [0, -.43, 0], .096, .066, 14), null, C.p); A(s, new THREE.SphereGeometry(.066, 12, 8), null, C.p); A(s, limb([0, 0, 0], [0, -.385, 0], .066, .06, 14), null, C.p); A(ft, rbox(.085, .075, .15, .03), xf(0, -.045, -.005), dk); A(ft, new THREE.SphereGeometry(.05, 12, 8), xf(0, -.055, .1, 0, 0, 0, .86, .62, 1.9), dk); A(ft, rbox(.088, .02, .26, .008), xf(0, -.084, .05), 0x2c1c16); }
  C.more?.(A, B);
  // 短機関銃（前方 +Z）
  const g = (geo, m, c) => A(B.gun, geo, new THREE.Matrix4().makeRotationY(Math.PI).multiply(m || new THREE.Matrix4()), c, KD.metal), mt = 0x1b1b20;
  if (C.gun === 'sword') { g(rbox(.022, .05, .3, .008), xf(0, 0, .02), 0x18181f); g(Cyl(.05, .05, .014, 16), xf(0, 0, -.14, Math.PI / 2), 0xf0c040); g(prof([[.15, -.018], [1.02, -.012], [1.12, .03], [1, .026], [.15, .02]], .012, .003), null, 0xf0f4ff); return b.geometry('m', 1.6, true); }
  if (C.gun === 'pistol') { g(rbox(.03, .045, .19, .006), xf(0, .01, -.1), 0x9aa0b0); g(rbox(.028, .11, .045, .006), xf(0, -.05, -.02, .2), mt); return b.geometry('m', 1.6, true); }
  if (C.gun) { const W = { shot: [.34, .02, .3], long: [.62, .012, .42], lmg: [.46, .02, .34] }[C.gun]; g(CylZ(W[1], W[1], W[0], 12), xf(0, .012, -.2 - W[0] / 2), 0x4a4a54); g(rbox(.05, .075, W[2], .008), xf(0, -.004, -.06), C.gun === 'shot' ? 0x8a4a28 : mt); g(prof([[-.05, -.03], [-.015, -.03], [-.045, -.125], [-.085, -.115]], .028, .005), null, mt); g(prof([[-.12, .02], [-.34, .01], [-.35, -.085], [-.31, -.085], [-.12, -.03]], .035, .004), null, C.gun === 'shot' ? 0x8a4a28 : mt);
    if (C.gun === 'long') { g(CylZ(.022, .022, .2, 12), xf(0, .07, -.06), mt); g(CylZ(.026, .026, .02, 12), xf(0, .07, -.17), C.t); } if (C.gun === 'lmg') g(rbox(.12, .13, .1, .02), xf(-.03, -.09, -.08), C.t); if (C.gun === 'shot') g(CylZ(.028, .028, .14, 12), xf(0, -.012, -.33), 0x8a4a28); return b.geometry('m', 1.6, true); }
  g(prof([[-.12, -.035], [.2, -.035], [.24, -.02], [.24, .03], [-.12, .03]], .042, .006), null, mt); g(CylZ(.012, .012, .1, 10), xf(0, .004, -.29), 0x3c3d44); g(CylZ(.021, .021, .15, 14), xf(0, .004, -.41), 0x2a2a30); g(prof([[.05, -.03], [.1, -.03], [.11, -.2], [.066, -.205]], .026, .003), null, mt); g(prof([[-.05, -.03], [-.015, -.03], [-.045, -.125], [-.085, -.115]], .028, .005), null, mt); g(prof([[-.12, .02], [-.3, .02], [-.31, -.075], [-.29, -.075], [-.27, .0], [-.12, .0]], .02, .003), null, mt); g(Box(.018, .02, .04), xf(0, .04, -.02), 0x3c3d44); g(prof([[.13, -.035], [.16, -.035], [.155, -.1], [.128, -.1]], .026, .004), null, mt);
  return b.geometry('m', 1.6, true);
}
const _x = new V3(), _y = new V3(), _z = new V3(), _m = new THREE.Matrix4();
function aimBone(q, dir, fwd) { _y.copy(dir).normalize().negate(); _x.crossVectors(_y, fwd).normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
function ik(up, lo, S, T, l1, l2, pole, fwd) {
  const d = new V3().subVectors(T, S); let L = clamp(d.length(), .06, (l1 + l2) * .999); d.normalize(); const c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = Math.sqrt(1 - c * c), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  const e = d.clone().multiplyScalar(c * l1).addScaledVector(p, s * l1); up.position.copy(S); aimBone(up.quaternion, e, fwd); const w = aimBone(new THREE.Quaternion(), d.multiplyScalar(L).sub(e), fwd); lo.position.set(0, -l1, 0); lo.quaternion.copy(up.quaternion).invert().multiply(w); return w;
}
class Enemy {
  constructor(v, mat) {
    this.bones = Array.from({ length: 14 }, () => new THREE.Bone()); const B = this.bones, k = BONE;
    this.root = new THREE.Group(); const m = this.mesh = new THREE.SkinnedMesh(Enemy.geo[v], mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); // 並べ替えにしか使わない。決めておかないと、全部の頂点から計算される
    this.root.add(m); m.add(B[0], B[1]); for (const i of [k.head, k.ual, k.uar, k.gun]) B[1].add(B[i]); B[k.ual].add(B[k.fal]); B[k.uar].add(B[k.far]); m.add(B[k.thl], B[k.thr]); B[k.thl].add(B[k.shl]); B[k.thr].add(B[k.shr]); B[k.shl].add(B[k.ftl]); B[k.shr].add(B[k.ftr]); B[k.head].position.set(0, .52, .01); B[k.head].scale.setScalar(1.24);
    m.bind(new THREE.Skeleton(B, B.map(() => new THREE.Matrix4())), new THREE.Matrix4()); this.alive = false; this.root.visible = false; this.p = new V3(); this.v = new V3(); this.eye = new V3(); this.headP = new V3(); this.chestP = new V3(); this.hipP = new V3();
  }
  spawn(x, z, wave) {
    this.gen = (this.gen || 0) + 1; Object.assign(this, { hp: 90 + Math.min(wave, 10) * 7, alive: true, t: 0, phase: rand(6), yaw: Math.atan2(G.player.p.x - x, G.player.p.z - z), crouch: 0, crT: 0, aim: 0, aimP: 0, state: 'move', path: [], pi: 0, repath: rand(.3), see: false, seeT: rand(.15), spot: 0, burst: 0, shotT: 0, relT: 0, dieT: 0, hurt: 0, kick: 0, walk: 0, stuck: 0, shown: 0, last: 0, home: null, calm: false, flee: null, job: false, acc: 0, saidH: 0 }); this.mesh.visible = true; if (this.boss) { this.hp = this.maxHp = this.boss.hp * Duo.more(1.5); } Foes.dress(this, wave); this.p.set(x, 0, z); this.v.set(0, 0, 0); this.root.visible = true; this.root.rotation.set(0, 0, 0); this.root.position.y = 0; this.pose(0); this.goto();
  }
  goto() { // 射線が通り、近くに遮蔽のある位置を選ぶ
    if (this.flee) return this.run(); const P = G.player.p, H = this.home; let best = -1e9, at = null; for (let i = 0; i < 14; i++) { const T = this.T, c = H ? (T.push ? World.around(P.x, P.z, 9) : World.around(H.x, H.z, H.r + 6 + (T.far || 0))) : World.around(P.x, P.z, 26 + (T.far || 0)), q = World.pos(c), d = Math.hypot(q.x - P.x, q.z - P.z), me = Math.hypot(q.x - this.p.x, q.z - this.p.z); if (d < (T.push ? 2.5 : 5) || (T.far && d < 15) || (!H && d > 26 + (T.far || 0)) || !Arena.has(q)) continue; const n = World.N; let cov = 0; for (const e of [1, -1, n, -n]) if (World.grid[c + e]) cov++; const s = (World.los(new V3(q.x, 1.4, q.z), G.player.eye) ? 9 : 0) + cov * 2 - me * .35 - Math.abs(d - T.range) * .3 + rand(3); if (s > best) { best = s; at = q; } }
    if (at) { this.path = World.path(this.p.x, this.p.z, at.x, at.z); this.pi = 0; } this.state = 'move'; this.repath = this.T.push ? rand(.7, 1.3) : rand(3, 5.5);
  }
  // 追われる運び屋：遠くの地点へ走り続け、着いたら次へ向かう
  run() { const P = G.player.p; let b = null, bs = -1e9; for (let i = 0; i < 10; i++) { const q = World.pos(World.around(this.p.x, this.p.z, 46)); const a = Math.hypot(q.x - this.p.x, q.z - this.p.z), s = Math.hypot(q.x - P.x, q.z - P.z) + rand(14) - (a < 18 ? 30 : 0) - (Arena.has(q, 3) ? 0 : 200); if (s > bs) { bs = s; b = q; } } this.path = World.path(this.p.x, this.p.z, b.x, b.z); this.pi = 0; this.state = 'move'; this.repath = 30; }
  // 街にたむろしている間。見回りをして、相手に気づくと戦いはじめる
  loiter(dt, dist) {
    if ((this.seeT -= dt) < 0) { this.seeT = .3; const P = G.player, f = Math.cos(Math.atan2(P.p.x - this.p.x, P.p.z - this.p.z) - this.yaw), r = (f > .2 ? 24 : 9) * (P.crouch > .5 ? .6 : 1) * (G.state === 'play' ? 1 : 0); this.see = dist < r && !City.here?.light && (World.los(this.eye, P.eye) || (dist < 7 && G.moveAmt > .3 && P.crouch < .5)); if (this.see) { this.spot += .3; if (this.spot > .8) { Roam.alert(this.p, 22); this.see = false; return; } } else this.spot = Math.max(0, this.spot - .1); }
    let sp = 0; const n = this.path[this.pi]; if (n) { const x = n.x - this.p.x, z = n.z - this.p.z, l = Math.hypot(x, z); if (l < .35) this.pi++; else { sp = 1.25; this.v.x = x / l * sp; this.v.z = z / l * sp; let d = Math.atan2(x, z) - this.yaw; this.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 5); } } else if ((this.idle -= dt) < 0) { this.idle = rand(4, 11); const q = World.pos(World.around(this.home.x, this.home.z, 6)); this.path = World.path(this.p.x, this.p.z, q.x, q.z); this.pi = 0; }
    if (sp) { const x = this.p.x, z = this.p.z; World.move(this.p, this.v.x * dt, this.v.z * dt, .28, 1.7); const m = Math.hypot(this.p.x - x, this.p.z - z); this.phase += m * 6.2832 / Gait.cycle(this.walk); if (m < sp * dt * .25 && (this.stuck += dt) > 1) { this.stuck = 0; this.path = []; } } this.walk = damp(this.walk, sp, 8, dt); this.aim = damp(this.aim, 0, 6, dt); this.aimP = damp(this.aimP, 0, 6, dt); this.crouch = damp(this.crouch, 0, 6, dt); this.pose(dt);
  }
  update(dt, wave) {
    if (!this.root.visible) return; const far = Math.hypot(G.player.p.x - this.p.x, G.player.p.z - this.p.z);
    // 遠くの敵は数フレームに1回だけ動かす
    const f = G.camera.matrixWorld.elements, ahead = -(this.p.x - f[12]) * f[8] - (this.p.z - f[14]) * f[10]; this.mesh.visible = far < 105 && (ahead > -2 || far < 14); this.mesh.castShadow = far < 30; if (far > 48 && this.alive) { this.acc += dt; if ((this.fr = (this.fr || 0) + 1) % (far > 80 ? 5 : 3)) return; dt = Math.min(.17, this.acc); this.acc = 0; }
    this.t += dt; if (!this.alive) return this.dying(dt); if (this.calm) { this.kick = this.hurt = 0; return this.loiter(dt, far); }
    const P = G.player; this.hurt = Math.max(0, this.hurt - dt); this.kick = damp(this.kick, 0, 14, dt); this.shown = Math.max(0, this.shown - dt);
    if ((this.seeT -= dt) < 0) { this.seeT = .16; const s = P.hp > 0 && !G.done && World.los(this.eye, P.eye); if (s && !this.see && this.spot > 0) this.spot = Math.min(this.spot, .15); this.see = s; }
    this.spot = clamp(this.spot + (this.see ? dt : -dt * .6), 0, 1.4);
    const dx = P.p.x - this.p.x, dz = P.p.z - this.p.z, dist = Math.hypot(dx, dz); let sp = 0, want = this.yaw;
    if (this.state === 'move') {
      const n = this.path[this.pi];
      if (n) { const ax = n.x - this.p.x, az = n.z - this.p.z, l = Math.hypot(ax, az); if (l < .35) this.pi++; else { sp = this.flee ? (dist < 30 ? 5 : 4.1) : (this.see && dist < 16 && !this.T.push ? 2.3 : 3.9) * this.T.spd; this.v.x = damp(this.v.x, ax / l * sp, 9, dt); this.v.z = damp(this.v.z, az / l * sp, 9, dt); want = this.see && this.spot > .5 && !this.flee ? Math.atan2(dx, dz) : Math.atan2(ax, az); } }
      this.repath -= dt; if (!n || this.repath < 0) { if (this.see && !this.flee && !(this.T.push && dist > 6)) { this.state = 'fight'; this.relT = rand(2.6, 5); this.burst = 0; this.shotT = Math.max(.05, .55 - wave * .03); this.crT = !this.T.stand && Math.random() < .4 ? 1 : 0; } else this.goto(); }
    }
    if (this.state === 'fight') { want = Math.atan2(dx, dz); if ((this.relT -= dt) < 0 || (!this.see && this.spot <= 0)) { this.crT = 0; this.goto(); } }
    if (this.T.act) sp = this.T.act(this, dt, dist, sp) ?? sp;
    if (!sp) { this.v.x = damp(this.v.x, 0, 10, dt); this.v.z = damp(this.v.z, 0, 10, dt); }
    for (const e of G.enemies) if (e !== this && e.alive) { const x = this.p.x - e.p.x, z = this.p.z - e.p.z, l = Math.hypot(x, z); if (l < .8 && l > .001) { this.v.x += x / l * 5 * dt; this.v.z += z / l * 5 * dt; } }
    const ox = this.p.x, oz = this.p.z; World.move(this.p, this.v.x * dt, this.v.z * dt, .28, 1.7); const mv = Math.hypot(this.p.x - ox, this.p.z - oz); if (sp && mv < sp * dt * .25) { if ((this.stuck += dt) > .7) { this.stuck = 0; this.goto(); } } else this.stuck = 0;
    this.walk = damp(this.walk, mv / Math.max(dt, 1e-3), 10, dt); const op = this.phase; this.phase += mv * 6.2832 / Gait.cycle(this.walk); if (Math.floor(op / Math.PI) !== Math.floor(this.phase / Math.PI) && mv > .004) { Sound.play('step', { vol: .5, pos: this.p, ref: 2.5 }); if (dist < 22) FX.step(this.p, this.walk > 3); }
    let dy = want - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); { const m = this.T.turn || 6; this.yaw += clamp(dy * 9, -m, m) * dt; } this.crouch = damp(this.crouch, this.crT, 7, dt); this.aim = damp(this.aim, this.see && this.spot > .12 ? 1 : 0, 8, dt); this.aimP = damp(this.aimP, Math.atan2(P.eye.y - .15 - this.eye.y, dist), 8, dt);
    // 射撃（点射）
    if (this.see && this.aim > .85 && Math.abs(dy) < .25 && this.spot > .5 && P.hp > 0 && !this.T.own && dist < (this.T.reach || 99)) { const T = this.T; if ((this.shotT -= dt) < 0) { if (this.burst <= 0) this.burst = T.burst[0] + rand(T.burst[1]) + (this.boss?.burst || 0) | 0; this.fire(dist, wave); this.shotT = --this.burst > 0 ? T.gap : rand(...T.rest) - Math.min(wave, 10) * .04; } }
    this.pose(dt);
  }
  fire(dist, wave) {
    const P = G.player, mz = new V3(0, .004, this.nb?.mz || .5).applyMatrix4(this.bones[BONE.gun].matrixWorld); this.kick = 1; this.shown = 2.5;
    let pr = (.19 + Math.min(wave, 12) * .015) * clamp(1.35 - dist / 38, .2, 1) * (G.moveAmt > .6 ? .62 : 1) * (P.crouch > .5 ? .8 : 1) * (this.state === 'move' ? .55 : 1) * (G.time - this.lastHit < .35 ? .4 : 1) * this.T.acc; if (this.T.aim) pr = this.T.aim(dist); const hit = Math.random() < pr, to = P.eye.clone(); to.y -= .25; const dir = to.clone().sub(mz); const L = dir.length(); dir.divideScalar(L);
    if (!hit) { const s = .035 + rand(.05), a = rand(6.28), u = new V3(-dir.z, 0, dir.x); dir.addScaledVector(u, Math.cos(a) * s * 1.2).normalize(); dir.y += Math.sin(a) * s * .8; dir.normalize(); }
    const h = World.ray(mz, dir, 90), end = mz.clone().addScaledVector(dir, hit && (!h || h.t > L - .4) ? L : h ? h.t : 90); FX.streak.tracer(mz, end, [4.6, 2.9, 1.1]);
    const V = Roam.vip; if (V && this.job && Math.hypot(V.p.x - this.p.x, V.p.z - this.p.z) < 30 && Math.random() < .3 && World.los(mz, V.chestP)) { Roam.hitVip(2.5); FX.streak.tracer(mz, V.chestP, [4.6, 2.9, 1.1]); return this.flash(mz, dir); }
    const M = Buddy.drawn(this); if (M) { const s = Math.random() < .62; FX.streak.tracer(mz, s ? M.chestP : M.chestP.clone().add(new V3(rand(-.8, .8), rand(-.3, .8), rand(-.8, .8))), [4.6, 2.9, 1.1]); if (s) Buddy.hurt((5 + rand(4)) * this.T.dmg); return this.flash(mz, dir); }
    if (hit && (!h || h.t > L - .4)) { this.lastHit = G.time; G.hurt((6 + rand(5) + Math.min(wave, 10) * .3) * (this.boss?.dmg || 1) * this.T.dmg, this.p); } else { if (h) { FX.impact(end, h.n, h.s, .9); FX.decal(end, h.n, .11); if (h.b?.ref) G.hitBarrel(h.b.ref, 6); } if (Math.random() < .8) Sound.play('whiz', { vol: .5, delay: L / 900 }); G.shake(.05); }
    this.flash(mz, dir);
  }
  flash(mz, dir) {
    Duo.shot(this, dir); FX.glow.emit({ x: mz.x, y: mz.y, z: mz.z, vx: 0, vy: 0, vz: 0, r: 7, gC: 4.5, b: 1.8, a: 1, s0: .75, s1: .35, life: .055, fin: 999 }); FX.smoke(mz, dir, .7); Sound.play('ak', { vol: 1.1, pos: mz, ref: 9, rev: .5, block: !this.see });
  }
  dying(dt) {
    this.dieT += dt; const t = this.dieT, f = kf(t, [[0, 0], [.18, .12], [.62, 1], [.72, .95], [.82, 1]]), h = this.lie ? lerp(this.lie[0], this.lie[1], Math.min(1, t / .4) ** 2) : 0; this.root.position.set(this.p.x, h + f * .1, this.p.z); this.root.rotation.set(0, 0, 0); this.root.rotateOnWorldAxis(this.fallAx, f * 1.5); this.root.rotateY(this.yaw); this.limp = smooth(0, .5, t); this.p.x += this.fall.x * dt * (t < .6 ? .9 : 0); this.p.z += this.fall.z * dt * (t < .6 ? .9 : 0);
    if (t > .6 && !this.thud) { this.thud = true; Sound.play('body', { vol: .8, pos: this.p }); if (G.opt.blood) FX.stain(new V3(this.p.x + this.fall.x * 1.15, World.floor(this.p.x, this.p.z, .3), this.p.z + this.fall.z * 1.15), new V3(0, 1, 0), rand(1.5, 2.1), 5); for (let i = 0; i < 5; i++) { const a = rand(6.28), l = rand(1.6); FX.puff(this.p.x + this.fall.x * l + Math.cos(a) * .3, .15, this.p.z + this.fall.z * l + Math.sin(a) * .3, SURF.sand, { vx: Math.cos(a) * 1.4, vy: rand(.2, .8), vz: Math.sin(a) * 1.4, s0: .25, s1: rand(.9, 1.7), a: .2, life: rand(.8, 1.6), drag: 2.6 }); } }
    if (t > 9) this.root.position.y -= (t - 9) * .25; if (t > 11) this.root.visible = false; if (t < 1.2 || t > 9) this.pose(dt);
  }
  kill(dir) { const h = this.vl ? this.hop || 0 : 0; this.lie = h ? [h, World.floor(this.p.x, this.p.z, h + .3)] : null; /* 跳んでいる途中で倒れたら、障害物の上か地面に落ちる */ Foes.off(this); this.alive = false; this.dieT = 0; this.thud = false; const l = Math.hypot(dir.x, dir.z) || 1; this.fall = new V3(dir.x / l, 0, dir.z / l); this.fallAx = new V3(this.fall.z, 0, -this.fall.x); }
  pose() {
    const B = this.bones, k = BONE, L = this.alive ? 0 : this.limp || 0, w = Math.min(1, this.walk / 1.2) * (1 - L), sp = Math.max(1.2, this.walk), J = Gait.jog(sp) * w, c = this.crouch * (1 - L), ph = this.phase, n = ph / 6.2832, co = Math.cos(ph), F = new V3(0, 0, 1);
    if (this.alive) { this.root.position.set(this.p.x, this.hop || 0, this.p.z); this.root.rotation.set(0, this.yaw, 0); }
    const st = this.sit || 0, hy = lerp(.93 - c * .36 - w * .03 - J * .045 + Gait.bob(n, sp) * w - L * .05, this.sitH || .55, st), py = -co * lerp(.09, .17, J) * w, ws = (this.ws || 0) * (1 - w) * (1 - st) * (1 - c) * (1 - L), roll = Math.sin(ph) * .05 * w + ws * .045, sx = ws * .03; B[0].position.set(sx, hy, -.02 * J); B[0].rotation.set(.1 * J, py, roll);
    const lean = .05 + w * .05 + J * .16 + c * .12 - this.hurt * (this.boss ? .2 : .7); B[1].position.set(sx * 1.2, hy + .09, 0); B[1].rotation.set(lean + L * -.25 - this.aimP * this.aim * .5, (.35 * this.aim - py * 1.3 * (1 - this.aim)) * (1 - L), -roll * .8 + L * .15);
    B[k.head].rotation.set(-lean * .8 + L * -.45 - this.aimP * this.aim * .4, -.3 * this.aim * (1 - L), L * .5);
    // 銃と両腕
    const a = this.aim, g = B[k.gun]; g.position.set(lerp(-.02, -.09, a) - L * .25, lerp(.27, .43, a) + Math.sin(ph * 2) * .012 * w - L * .1, lerp(.26, .31, a) - this.kick * .035); g.rotation.set(lerp(.5, -lean - this.aimP * .5, a) - this.kick * .04 + L * .4, lerp(.75, -.35, a) - L * 1.2, L * 1.4); g.updateMatrix();
    const rh = new V3(0, -.085, -.05).applyMatrix4(g.matrix), lh = new V3(0, -.035, .21).applyMatrix4(g.matrix); if (this.shp > 0 && !L) lh.set(.1, .16, .34); if (this.T?.twin && !L) lh.set(lerp(.1, .15, a), lerp(.2, .4, a), lerp(.3, .46, a)); this.hands?.(rh, lh, w, J, co); if (L) { rh.lerp(new V3(-.52, .22, .05), L); lh.lerp(new V3(.5, .5, .06), L); }
    const po = this.hands ? .22 : .7, sh = this.hands ? .172 : .2; ik(B[k.uar], B[k.far], new V3(-sh, .4, 0), rh, .28, .28, new V3(-po, -1, this.hands ? -.9 : -.3), F); ik(B[k.ual], B[k.fal], new V3(sh, .4, 0), lh, .28, .28, new V3(po * .86, -1, this.hands ? -.9 : 0), F);
    // 足
    // 横や後ろへ動くときは、その向きへ足を運ぶ
    const go = Math.hypot(this.v.x, this.v.z) > .3 ? Math.atan2(this.v.x, this.v.z) - this.yaw : 0, X = Math.sin(go), Z = Math.cos(go), bk = Z < -.3 ? .5 : 1, o = this.lo ||= {};
    for (const [t, s, f, sd, off] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, .5]]) { Gait.leg(n + off, sp, o); const y = .1 + (o.y - .1) * bk * Math.max(w, this.tr || 0) + L * .05, W = ik(B[t], B[s], new V3(sx + sd * .095, hy - .03 + sd * Math.sin(roll) * .09, -sd * .09 * Math.sin(py)), new V3(sd * (.12 + L * .13) + o.x * X * w, y + st * (this.sitY || 0), o.x * Z * w + (1 - w) * (sd * .11 * (1 - st * .6) + c * sd * .16) + L * .1 + st * .42), .43, .41, new V3(sd * .22, 0, 1), F); B[f].position.set(0, -.41, 0); B[f].quaternion.copy(W).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.r * w * (bk < 1 ? .3 : 1) + L * .8, sd * .15, 0))); }
    this.root.updateMatrixWorld(true); this.headP.set(0, .1, 0).applyMatrix4(B[k.head].matrixWorld); this.eye.copy(this.headP); this.chestP.set(0, .28, 0).applyMatrix4(B[1].matrixWorld); this.hipP.setFromMatrixPosition(B[0].matrixWorld);
  }
  // 弾の判定：頭は球、胴と脚はカプセル
  hit(o, d, max) {
    if (!this.alive) return null; if (this.shp > 0 && !Foes.thru) { const q = Foes.plate(this, o, d, max); if (q) return q; } const S = (c, r) => { const x = o.x - c.x, y = o.y - c.y, z = o.z - c.z, b = x * d.x + y * d.y + z * d.z, q = b * b - (x * x + y * y + z * z - r * r); if (q < 0) return 1e9; const t = -b - Math.sqrt(q); return t > 0 ? t : 1e9; };
    let t = S(this.headP, .175), part = 'head'; const T = (c, r, n) => { const u = S(c, r); if (u < t) { t = u; part = n; } }, m = new V3(); for (const f of [0, .35, .7, 1]) T(m.lerpVectors(this.hipP, this.chestP, f), .2, 'body'); T(m.copy(this.chestP).setY(this.chestP.y + .12), .2, 'body'); for (const s of [BONE.shl, BONE.shr]) { const kn = new V3().setFromMatrixPosition(this.bones[s].matrixWorld), ft = new V3().setFromMatrixPosition(this.bones[s + (s === BONE.shl ? 3 : 2)].matrixWorld); T(kn, .11, 'leg'); T(m.lerpVectors(kn, this.hipP, .5), .13, 'leg'); T(m.lerpVectors(kn, ft, .5), .1, 'leg'); T(ft, .11, 'leg'); }
    return t < max ? { t, part } : null;
  }
}
