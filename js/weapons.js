// 銃のモデル、手、反動、リロード
const WDEF = {
  rifle: { name: 'アサルト', cal: 'フルオート', dmg: 34, head: 4, rpm: 780, auto: true, mag: 30, res: 180, hip: .024, ads: .0016, bloom: .0045, kick: .0115, side: .0048, climb: 1, back: 1.25, up: .85, reload: 2.35, reloadE: 2.9, fov: 46, gfov: 36, speed: 1, snd: 'rifle', flash: .25, dist: .19, hipPos: [.098, -.128, -.33], shellC: 0xc79a45 },
  shotgun: { name: 'ショットガン', cal: 'ポンプ式', dmg: 15, pellets: 9, head: 2, rpm: 68, mag: 7, res: 35, hip: .042, ads: .032, bloom: 0, kick: .052, side: .012, climb: 1, back: 3.6, up: 2.4, reload: .55, fov: 56, gfov: 42, speed: .96, snd: 'shotgun', flash: .46, dist: .34, hipPos: [.098, -.115, -.33], shellC: 0xa32a20 },
  pistol: { name: 'ピストル', cal: 'セミオート', dmg: 32, head: 4, rpm: 420, mag: 15, res: 90, hip: .017, ads: .003, bloom: .006, kick: .017, side: .005, climb: 1, back: 1.3, up: 2.3, reload: 1.7, reloadE: 2, fov: 56, gfov: 42, speed: 1.07, snd: 'pistol', flash: .27, dist: .42, hipPos: [.08, -.1, -.36], shellC: 0xc79a45 },
};
const GunMats = {};
function initGunMats(env) {
  const t = Tex.gun(), c = Tex.wool();
  GunMats.metal = Toon.mat({ map: t.map }, { flat: .8, rim: .5, spec: .9, key: 'gun' });
  GunMats.poly = Toon.mat({ map: t.map }, { flat: 1, rim: .35, spec: .25, key: 'gun' });
  GunMats.glow = new THREE.MeshBasicMaterial({ vertexColors: true }); GunMats.glow.color.setScalar(1.7);
  GunMats.cloth = Toon.mat({ map: c.map }, { flat: .8, rim: .35, key: 'gun' });
}
const K = { gm: 0x4a4860, dk: 0x17131f, st: 0xc9cbe0, blk: 0x2f2c40, tan: 0xff4a78, od: 0x4b4b35, brass: 0xc79a45, glove: 0x37304a, pad: 0x4c4466, sleeve: 0x2c2c4c, wd: 0x1d1b20, slide: 0xc4c7ce, shell: 0xc02848 };
// 色を差し替えて銃を組み立てる
function buildGun(slot, item = {}) { const old = { ...K }; Object.assign(K, item.pal); try { return Models[slot](item.opt || {}); } finally { Object.assign(K, old); } }

function addRail(b, z0, z1, y, w = .021) {
  b.add('metal', Box(w * .75, .004, Math.abs(z1 - z0)), xf(0, y - .003, (z0 + z1) / 2), K.gm);
  for (let z = Math.max(z0, z1); z > Math.min(z0, z1); z -= .01) b.add('metal', prof([[0, 0], [.0055, 0], [.0055, .0045], [0, .0045]], w, .0008), xf(0, y - .001, z), K.gm);
}
const chain = (b, m, pts, r, c, s = 8) => { for (let i = 1; i < pts.length; i++) b.add(m, limb(pts[i - 1], pts[i], r, r, s), null, c); };
// 右手：グリップを握る（gx,gy,gz はグリップ上端中央）
function rightHand(b, gy, gz, grow = 1) {
  const f = (i, y, r, back) => chain(b, 'cloth', [[.026, y, gz + .035 + back], [.027, y - .001, gz - .004 + back], [.012, y - .002, gz - .021 + back], [-.013, y - .003, gz - .02 + back], [-.022, y - .004, gz + .002 + back]], r, K.glove);
  f(0, gy - .034, .0098, .008); f(1, gy - .054, .0098, .014); f(2, gy - .073, .0088, .021);
  chain(b, 'cloth', [[.027, gy - .012, gz + .035], [.027, gy - .008, gz - .012], [.018, gy - .009, gz - .04], [.004, gy - .012, gz - .047]], .0092, K.glove); // 人差し指
  chain(b, 'cloth', [[.012, gy - .012, gz + .058], [-.016, gy - .006, gz + .044], [-.024, gy - .006, gz + .012]], .0108, K.glove); // 親指
  b.add('cloth', rbox(.034, .085, .06, .014), xf(.02, gy - .045, gz + .05, .2, -.25, .1), K.glove);
  b.add('poly', rbox(.012, .05, .04, .005), xf(.036, gy - .038, gz + .044, .2, -.2, .1), K.pad);
  b.add('cloth', limb([.022, gy - .06, gz + .075], [.045, gy - .1, gz + .15], .03, .031, 12), null, K.glove);
  b.add('poly', limb([.034, gy - .082, gz + .115], [.041, gy - .094, gz + .137], .0335, .034, 12), null, K.pad);
  b.add('cloth', limb([.043, gy - .097, gz + .143], [.13, gy - .25, gz + .46], .036, .056, 14), null, K.sleeve); b.add('cloth', limb([.042, gy - .095, gz + .138], [.046, gy - .102, gz + .152], .0365, .037, 14), null, 0xf0eef2);
  for (let i = 0; i < 4; i++) { const t = .06 + i * .17; b.add('cloth', new THREE.TorusGeometry(.038 + t * .019, .005, 6, 14), new THREE.Matrix4().compose(new V3(.043 + .087 * t, gy - .097 - .153 * t, gz + .143 + .317 * t), new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), new V3(.087, -.153 + i % 2 * .05, .317).normalize()), new V3(1, 1, 1)), K.sleeve); }
}
// 左手：ハンドガードを下から支える（原点＝銃身中心）
function leftHand(r = .026, cup = false) {
  const b = new Builder();
  for (let i = 0; i < 4; i++) { const z = -.036 + i * .021, q = r + .008; chain(b, 'cloth', [[-.012, -q - .004, z], [q * .75, -q * .85, z - .003], [q + .003, -.004, z - .005], [q * .8, .013, z - .006]], i === 3 ? .0088 : .0098, K.glove); }
  chain(b, 'cloth', [[-.02, -r - .004, .032], [-r - .012, -.012, .008], [-r - .008, .01, -.018]], .0112, K.glove);
  b.add('cloth', rbox(.055, .03, .088, .012), xf(-.014, -r - .017, .004, 0, 0, -.35), K.glove);
  b.add('poly', rbox(.04, .012, .05, .005), xf(-.024, -r - .032, 0, 0, 0, -.4), K.pad);
  b.add('cloth', limb([-.018, -r - .022, .035], [-.045, -r - .058, .1], .029, .031, 12), null, K.glove);
  b.add('poly', limb([-.033, -r - .042, .072], [-.041, -r - .053, .092], .0325, .033, 12), null, K.pad);
  b.add('cloth', limb([-.043, -r - .055, .094], [-.17, -r - .22, .4], .036, .055, 14), null, K.sleeve); b.add('cloth', limb([-.041, -r - .053, .09], [-.047, -r - .06, .103], .0365, .037, 14), null, 0xf0eef2);
  return b.group(GunMats, 6);
}
function flashMesh(tex) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff });
  m.color.setRGB(1.9, 1.7, 1.5);
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .6), m); s.rotation.y = Math.PI / 2; s.position.z = -.35; g.add(s); const u = s.clone(); u.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.add(u);
  g.visible = false; return g;
}

const Models = {
  rifle(o) {
    const b = new Builder(), g = new THREE.Group();
    b.add('metal', prof([[-.1, -.013], [.122, -.013], [.122, .018], [.116, .023], [-.092, .023], [-.1, .015]], .035, .003), null, K.gm);
    b.add('metal', prof([[-.1, -.012], [.114, -.012], [.114, -.058], [.108, -.063], [.046, -.063], [.036, -.041], [-.055, -.041], [-.1, -.028]], .031, .0025), null, K.gm);
    b.add('metal', prof([[.112, -.05], [.118, -.062], [.112, -.068], [.044, -.068], [.04, -.06]], .034, .002), null, K.gm);
    addRail(b, .09, -.4, .0285);
    b.add('poly', prof([[-.042, -.036], [-.01, -.036], [-.014, -.055], [-.022, -.07], [-.026, -.09], [-.044, -.136], [-.05, -.139], [-.084, -.128], [-.086, -.122], [-.068, -.075], [-.06, -.05]], .029, .005), null, K.blk);
    for (let i = 0; i < 6; i++) b.add('poly', Box(.0305, .003, .024), xf(0, -.066 - i * .01, .045 + i * .0045, -.35), K.dk);
    chain(b, 'metal', [[0, -.042, -.04], [0, -.066, -.034], [0, -.068, .008], [0, -.044, .016]], .0028, K.gm, 6);
    chain(b, 'metal', [[0, -.04, -.012], [0, -.05, -.014], [0, -.06, -.02]], .0026, K.st, 6);
    // ストック
    b.add('metal', CylZ(.0148, .0148, .2, 18), xf(0, .002, .2), K.gm);
    b.add('metal', CylZ(.019, .019, .008, 14), xf(0, .002, .106), K.gm);
    b.add('poly', prof([[-.165, .02], [-.3, .022], [-.32, .016], [-.324, -.1], [-.312, -.112], [-.29, -.1], [-.225, -.036], [-.175, -.026], [-.165, -.016]], .036, .006), null, K.blk);
    b.add('poly', prof([[-.318, .018], [-.334, .012], [-.336, -.106], [-.318, -.114]], .034, .004), null, K.dk);
    b.add('poly', prof([[-.23, -.004], [-.3, -.004], [-.3, -.07], [-.29, -.074], [-.235, -.024]], .0375, .001), null, K.dk);
    // ハンドガード（八角・放熱孔）
    b.add('metal', CylZ(.0262, .0262, .285, 8), xf(0, .001, -.264, 0, 0, Math.PI / 8), K.tan);
    b.add('metal', CylZ(.0275, .0275, .014, 8), xf(0, .001, -.13, 0, 0, Math.PI / 8), K.tan);
    for (let i = 0; i < 6; i++) for (const [x, y, w, h] of [[.0243, .001, .002, .008], [-.0243, .001, .002, .008], [0, -.0233, .008, .002]]) b.add('poly', Box(w, h, .031), xf(x, y, -.158 - i * .043), K.dk);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.add('poly', Box(.002, .006, .031), xf(s * .0172, -.0162, -.158 - i * .043, 0, 0, s * .785), K.dk);
    b.add('metal', CylZ(.0085, .0085, .12, 14), xf(0, 0, -.45), K.gm); b.add('metal', CylZ(.0108, .0098, .012, 14), xf(0, 0, -.424), K.gm);
    b.add('metal', CylZ(.0115, .0115, .046, 16), xf(0, 0, -.52), K.gm); b.add('metal', CylZ(.0128, .0128, .006, 16), xf(0, 0, -.5), K.gm); b.add('poly', CylZ(.0075, .0075, .002, 12), xf(0, 0, -.5435), K.dk);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.add('poly', Box(.0035, .0015, .026), xf(Math.sin(a) * .0114, Math.cos(a) * .0114, -.522, 0, 0, -a), K.dk); }
    // 機関部の細部
    b.add('poly', Box(.0015, .0165, .058), xf(.0172, .004, -.036), K.dk);
    b.add('metal', prof([[.006, -.006], [.068, -.006], [.066, -.0105], [.008, -.0105]], .038, .001), xf(.0006, 0, 0), K.gm);
    b.add('metal', prof([[-.012, -.004], [.004, .012], [.004, -.006]], .012, .002), xf(.02, .002, 0), K.gm);
    b.add('metal', limb([.018, .006, .034], [.024, .006, .046], .0058, .0058), null, K.gm); b.add('metal', limb([.024, .006, .046], [.027, .006, .052], .007, .007), null, K.gm);
    b.add('metal', Box(.05, .007, .012), xf(0, .0195, .096), K.gm); b.add('metal', Box(.014, .008, .03), xf(-.02, .0185, .088), K.gm);
    for (const [z, y] of [[-.1, -.022], [.075, -.022], [-.002, -.031], [.03, -.031]]) b.add('metal', Cyl(.0038, .0038, .0335, 10).rotateZ(Math.PI / 2), xf(0, y, z), K.st);
    b.add('metal', limb([-.0175, -.024, .034], [-.019, -.021, .05], .0028), null, K.st); b.add('metal', Cyl(.005, .005, .036, 12).rotateZ(Math.PI / 2), xf(0, -.0245, .034), K.gm);
    b.add('metal', Box(.036, .012, .009), xf(0, -.028, -.036), K.gm); b.add('metal', prof([[.03, -.03], [.05, -.018], [.05, -.036]], .035, .001), null, K.gm);
    // ドットサイト
    b.add('metal', rbox(.026, .016, .042, .003), xf(0, .037, -.02), K.gm); b.add('metal', rbox(.04, .007, .03, .002), xf(0, .031, -.02), K.gm); b.add('metal', Cyl(.0045, .0045, .007, 6).rotateZ(Math.PI / 2), xf(.021, .032, -.02), K.gm);
    const oy = .066, sc = [];
    b.add('metal', new THREE.LatheGeometry([[.0184, -.022], [.02, -.022], [.0206, -.019], [.0206, -.013], [.0198, -.011], [.0198, .011], [.0206, .013], [.0206, .019], [.02, .022], [.0184, .022], [.0184, -.022]].map(p => new THREE.Vector2(...p)), 36).rotateX(Math.PI / 2), xf(0, oy, -.02), 0x0e0e10);
    b.add('metal', Cyl(.006, .006, .008, 14), xf(0, oy + .0225, -.022), K.gm); b.add('metal', Cyl(.006, .006, .008, 14).rotateZ(Math.PI / 2), xf(.0225, oy, -.022), K.gm); b.add('metal', Cyl(.008, .008, .007, 16).rotateZ(Math.PI / 2), xf(-.022, oy, -.024), K.gm);
    if (o.sup) { b.add('metal', CylZ(.0195, .0195, .17, 18), xf(0, 0, -.625), K.gm); b.add('metal', CylZ(.0205, .0205, .012, 18), xf(0, 0, -.55), K.tan); b.add('metal', CylZ(.0205, .0205, .008, 18), xf(0, 0, -.7), K.tan); b.add('poly', CylZ(.008, .008, .002, 12), xf(0, 0, -.711), K.dk); }
    if (o.long) { b.add('metal', CylZ(.0095, .0105, .17, 14), xf(0, 0, -.62), K.gm); b.add('metal', rbox(.03, .026, .05, .005), xf(0, 0, -.72), K.tan); for (const s of [-1, 1]) for (const z of [-.71, -.73]) b.add('poly', Box(.002, .014, .008), xf(s * .0152, 0, z), K.dk); }
    if (o.short) { b.add('poly', rbox(.024, .075, .03, .008), xf(0, -.062, -.37, .15), K.blk); b.add('metal', CylZ(.017, .02, .06, 8), xf(0, 0, -.55), K.tan); }
    if (o.scope) { b.add('metal', new THREE.LatheGeometry([[.0186, -.03], [.0206, -.03], [.0206, -.1], [.029, -.13], [.029, -.17], [.0268, -.17], [.0268, -.13], [.0186, -.1], [.0186, -.03]].map(p => new THREE.Vector2(...p)), 32).rotateX(Math.PI / 2), xf(0, .066, 0), K.gm); b.add('metal', rbox(.016, .03, .02, .003), xf(0, .038, -.11), K.gm); }
    if (o.glow) for (const s of [-1, 1]) { b.add('glow', Box(.003, .005, .25), xf(s * .0262, .011, -.265), o.glow); b.add('glow', Box(.002, .004, .11), xf(s * .0182, .015, .02), o.glow); }
    const rb = new Builder(); rightHand(rb, -.036, .032); const rh = rb.group(GunMats, 26);
    g.add(b.group(GunMats, 26), rh);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.0186, 24), new THREE.MeshPhysicalMaterial({ color: 0x3a5560, transparent: true, opacity: .13, roughness: .05, metalness: .2, depthWrite: false })); lens.position.set(0, oy, -.048); g.add(lens);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.00062, 14), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); dot.material.color.setRGB(1, .03, .02); dot.position.set(0, oy, -.047); g.add(dot);
    const mb = new Builder();
    mb.add('poly', prof([[.106, -.05], [.108, -.09], [.115, -.135], [.128, -.182], [.134, -.2], [.074, -.213], [.064, -.18], [.053, -.135], [.049, -.09], [.049, -.05]], .0235, .003), null, K.blk);
    for (let i = 0; i < 5; i++) mb.add('poly', Box(.0245, .0035, .05), xf(0, -.095 - i * .021, -.081 - i * .0044 - i * i * .0006, -.13 - i * .035), 0x101011);
    mb.add('poly', prof([[.138, -.198], [.137, -.208], [.074, -.221], [.071, -.211]], .028, .002), null, K.blk);
    if (o.drum) { mb.add('poly', CylZ(.062, .062, .05, 24), xf(0, -.165, -.108), K.blk); mb.add('metal', CylZ(.045, .045, .054, 24), xf(0, -.165, -.108), K.tan); mb.add('poly', CylZ(.018, .018, .058, 14), xf(0, -.165, -.108), K.dk); }
    mb.add('metal', limb([.0, -.05, -.06], [0, -.05, -.095], .005), null, K.brass);
    const mag = mb.group(GunMats, 26); g.add(mag);
    const bb = new Builder(); bb.add('metal', Box(.002, .0135, .05), xf(.0172, .004, -.036), K.st); const bolt = bb.group(GunMats, 26); g.add(bolt);
    const hand = leftHand(.027); hand.position.set(0, 0, -.265); g.add(hand);
    return { g, rh, mag, bolt, boltTravel: .038, hand, handRest: hand.position.clone(), magHand: new V3(-.002, -.1, -.08), sight: new V3(0, oy, -.02), muzzle: new V3(0, 0, o.sup ? -.72 : o.long ? -.76 : o.short ? -.59 : -.56), port: new V3(.022, .008, -.035) };
  },
  shotgun(o) {
    const b = new Builder(), g = new THREE.Group(), wd = K.wd;
    b.add('metal', prof([[-.1, -.036], [.1, -.036], [.112, -.028], [.112, .02], [.1, .026], [-.07, .026], [-.1, .01]], .038, .005), null, K.gm);
    b.add('metal', CylZ(.0115, .0115, .46, 20), xf(0, .01, -.33), K.gm); b.add('metal', CylZ(.0132, .0132, .4, 18), xf(0, -.018, -.3), K.gm); b.add('metal', CylZ(.0145, .0145, .02, 18), xf(0, -.018, -.505), K.st);
    b.add('poly', CylZ(.009, .009, .002, 14), xf(0, .01, -.5605), K.dk); b.add('metal', Box(.012, .034, .014), xf(0, -.004, -.47), K.gm);
    b.add('metal', Box(.006, .003, .36), xf(0, .0235, -.35), K.gm); for (let i = 0; i < 9; i++) b.add('metal', Box(.004, .006, .004), xf(0, .02, -.19 - i * .04), K.gm);
    b.add('metal', new THREE.SphereGeometry(.0028, 10, 8), xf(0, .0275, -.52), 0xe8d9a8);
    b.add('metal', Box(.004, .01, .012), xf(-.009, .031, .02), K.gm); b.add('metal', Box(.004, .01, .012), xf(.009, .031, .02), K.gm); b.add('metal', Box(.022, .004, .014), xf(0, .027, .02), K.gm);
    b.add('poly', Box(.0015, .021, .066), xf(.019, .003, -.03), K.dk);
    b.add('poly', prof([[-.04, -.034], [-.008, -.034], [-.014, -.055], [-.024, -.085], [-.044, -.136], [-.05, -.139], [-.084, -.128], [-.086, -.122], [-.068, -.075], [-.062, -.04]], .031, .006), null, wd);
    b.add('poly', prof([[-.09, .0], [-.13, -.016], [-.2, -.022], [-.33, -.028], [-.337, -.034], [-.342, -.118], [-.334, -.125], [-.2, -.052], [-.12, -.034], [-.09, -.034]], .038, .009), null, wd);
    b.add('poly', prof([[-.334, -.026], [-.352, -.03], [-.356, -.122], [-.336, -.128]], .037, .005), null, K.dk);
    chain(b, 'metal', [[0, -.036, -.04], [0, -.062, -.034], [0, -.064, .008], [0, -.038, .016]], .003, K.gm, 6); chain(b, 'metal', [[0, -.036, -.012], [0, -.047, -.014], [0, -.056, -.02]], .0028, K.st, 6);
    b.add('poly', Box(.005, .03, .125), xf(-.0215, -.006, -.03), K.blk);
    for (let i = 0; i < 5; i++) { b.add('poly', Cyl(.0098, .0098, .044, 14), xf(-.032, .004, .022 - i * .0245), K.shell); b.add('metal', Cyl(.0104, .0104, .014, 14), xf(-.032, -.024, .022 - i * .0245), K.brass); }
    for (const [z, y] of [[-.05, -.026], [.05, -.026]]) b.add('metal', Cyl(.0035, .0035, .04, 10).rotateZ(Math.PI / 2), xf(0, y, z), K.st);
    if (o.shroud) { b.add('metal', Cyl(.0165, .0165, .26, 16, true).rotateX(-Math.PI / 2), xf(0, .01, -.4), o.shroud); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.add('poly', Box(.002, .01, .022), xf(s * .0166, .01, -.3 - i * .038), K.dk); }
    if (o.glow) for (const s of [-1, 1]) b.add('glow', Box(.002, .005, .15), xf(s * .0195, .018, .02), o.glow);
    const rb = new Builder(); rightHand(rb, -.036, .032); const rh = rb.group(GunMats, 26); g.add(b.group(GunMats, 26), rh);
    const pb = new Builder(); pb.add('poly', CylZ(.0245, .0245, .13, 14), xf(0, -.018, 0), wd); for (let i = 0; i < 9; i++) pb.add('poly', CylZ(.0258, .0258, .005, 14), xf(0, -.018, -.052 + i * .013), 0x0f0e12);
    pb.add('metal', Box(.003, .008, .15), xf(.0145, -.016, .12), K.st); pb.add('metal', Box(.003, .008, .15), xf(-.0145, -.016, .12), K.st);
    const pump = pb.group(GunMats, 26); pump.position.z = -.29; g.add(pump);
    const bb = new Builder(); bb.add('metal', Box(.002, .018, .06), xf(.019, .003, -.03), K.st); const bolt = bb.group(GunMats, 26); g.add(bolt);
    const sb = new Builder(); sb.add('poly', CylZ(.0098, .0098, .046, 14), xf(0, 0, -.008), K.shell); sb.add('metal', CylZ(.0104, .0104, .014, 14), xf(0, 0, .022), K.brass); const shell = sb.group(GunMats, 26); shell.visible = false; g.add(shell);
    const hand = leftHand(.026); hand.position.set(0, -.018, -.29); g.add(hand);
    return { g, rh, bolt, boltTravel: .055, pump, shell, hand, handRest: hand.position.clone(), magHand: new V3(-.004, -.05, -.02), sight: new V3(0, .034, .02), muzzle: new V3(0, .01, -.58), port: new V3(.026, .006, -.03) };
  },
  pistol(o) {
    const b = new Builder(), g = new THREE.Group();
    b.add('metal', prof([[-.075, -.01], [.09, -.01], [.09, -.028], [.03, -.031], [.022, -.034], [-.03, -.034], [-.06, -.03], [-.085, -.018], [-.088, -.01]], .025, .003), null, K.gm);
    b.add('poly', prof([[-.026, -.03], [-.03, -.055], [-.044, -.112], [-.05, -.119], [-.094, -.11], [-.095, -.104], [-.078, -.06], [-.072, -.03]], .031, .006), null, K.blk);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.add('poly', Box(.0015, .003, .03), xf(s * .0158, -.045 - i * .007, .052 + i * .0021, -.27), K.dk);
    chain(b, 'metal', [[0, -.03, -.03], [0, -.055, -.024], [0, -.058, .012], [0, -.036, .024]], .0032, K.gm, 6); chain(b, 'metal', [[0, -.03, -.004], [0, -.042, -.006], [0, -.052, -.012]], .0028, K.st, 6);
    b.add('metal', CylZ(.0068, .0068, .19, 14), xf(0, .003, -.018), K.st); b.add('poly', CylZ(.0045, .0045, .002, 12), xf(0, .003, -.114), K.dk); b.add('metal', CylZ(.0045, .0045, .05, 12), xf(0, -.014, -.075), K.st);
    b.add('metal', limb([-.014, -.021, .01], [-.014, -.02, -.02], .0028), null, K.gm); b.add('metal', prof([[-.086, -.008], [-.1, .004], [-.096, .009], [-.084, .002]], .008, .001), null, K.gm);
    if (o.comp) { b.add('metal', rbox(.025, .034, .05, .004), xf(0, .001, -.13), K.gm); for (const z of [-.12, -.138]) b.add('poly', Box(.012, .002, .007), xf(0, .0182, z), K.dk); b.add('poly', CylZ(.006, .006, .002, 12), xf(0, .003, -.156), K.dk); }
    if (o.glow) for (const s of [-1, 1]) b.add('glow', Box(.002, .004, .09), xf(s * .0128, -.02, -.03), o.glow);
    const rb = new Builder(); rightHand(rb, -.03, .045); const rh = rb.group(GunMats, 26); g.add(b.group(GunMats, 26), rh);
    const sb = new Builder();
    sb.add('metal', prof([[-.085, -.01], [.098, -.01], [.102, -.004], [.1, .012], [.094, .0165], [-.08, .0165], [-.087, .01]], .0265, .003), null, K.slide);
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) sb.add('poly', Box(.001, .019, .0018), xf(s * .0132, .003, .05 + i * .0042), K.dk);
    sb.add('poly', Box(.0015, .012, .034), xf(.0128, .0085, -.012), K.dk); sb.add('poly', Box(.014, .0012, .034), xf(.005, .0166, -.012), K.dk);
    sb.add('metal', prof([[.082, .016], [.094, .016], [.09, .0225], [.083, .0225]], .0032, .0003), null, K.gm); sb.add('poly', new THREE.SphereGeometry(.0011, 8, 6), xf(0, .0206, -.082), 0xffffff);
    for (const s of [-1, 1]) { sb.add('metal', Box(.0075, .0065, .009), xf(s * .0068, .0193, .07), K.gm); sb.add('poly', new THREE.SphereGeometry(.0011, 8, 6), xf(s * .006, .0203, .0748), 0xffffff); }
    const slide = sb.group(GunMats, 26); g.add(slide);
    const mb = new Builder(); mb.add('metal', prof([[-.032, -.04], [-.048, -.118], [-.09, -.108], [-.072, -.04]], .02, .002), null, K.gm); mb.add('poly', prof([[-.046, -.117], [-.047, -.124], [-.098, -.113], [-.095, -.106]], .029, .002), null, K.blk); if (o.mag) mb.add('metal', prof([[-.047, -.118], [-.058, -.165], [-.107, -.154], [-.095, -.107]], .021, .002), null, K.gm); const mag = mb.group(GunMats, 26); g.add(mag);
    const hand = leftHand(.027); hand.position.set(-.006, -.052, .034); hand.rotation.set(.25, .1, .5); g.add(hand);
    return { g, rh, mag, bolt: slide, boltTravel: .034, hand, handRest: hand.position.clone(), magHand: new V3(-.004, -.1, .075), sight: new V3(0, .0225, .07), muzzle: new V3(0, .003, o.comp ? -.17 : -.13), port: new V3(.018, .014, -.01) };
  },
};

class Spring { constructor(k, c) { this.k = k; this.c = c; this.x = 0; this.v = 0; } step(dt) { const n = Math.ceil(dt / .006), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-this.k * this.x - this.c * this.v) * h; this.x += this.v * h; } return this.x; } }

class Arsenal {
  constructor(env, sun) {
    initGunMats(env);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 1, .012, 5);
    this.holder = new THREE.Group(); this.scene.add(this.holder);
    this.sun = new THREE.DirectionalLight(0xffb890, 3); this.scene.add(this.sun, this.sun.target); this.sunDir = sun;
    this.scene.add(this.hemi = new THREE.HemisphereLight(0xc4bcff, 0xb07898, 2.6));
    this.light = new THREE.PointLight(0xffb060, 0, 2.5, 1.5); this.scene.add(this.light);
    this.ft = Tex.flash(); this.w = {}; this.models = {};
    this.order = ['rifle', 'shotgun', 'pistol'];
    this.sz = new Spring(260, 21); this.sx = new Spring(240, 19); this.sy = new Spring(230, 18); this.sr = new Spring(200, 15);
  }
  // 銃のモデルは使うときに一度だけ作る
  model(it) {
    if (this.models[it.id]) return this.models[it.id]; const m = this.models[it.id] = buildGun(it.slot, it); m.g.visible = false; m.flash = flashMesh(this.ft); m.flash.position.copy(m.muzzle); m.g.add(m.flash); this.holder.add(m.g); return m;
  }
  // 出撃時に、選んだ武器と装備の効果を反映する
  load(mods) {
    if (this.cur) this.cur.m.g.visible = false; this.cur = null; this.swapTo = null;
    for (const k of this.order) { const it = ITEM[Hunter.s.equip[k]], w = this.w[k] = { ...Hunter.weapon(it), id: k, m: this.model(it) }; w.res = Math.round(w.res * (1 + mods.ammo)); w.reload *= 1 - mods.reload; if (w.reloadE) w.reloadE *= 1 - mods.reload; }
  }
  supply(k) { for (const id in this.w) { const w = this.w[id]; w.left = Math.min(w.res, w.left + Math.ceil(w.res * k)); } }
  reset() {
    for (const k in this.w) { const w = this.w[k]; w.ammo = w.mag; w.left = w.res; }
    this.ads = 0; this.cool = 0; this.bloom = 0; this.reloading = 0; this.boltT = 9; this.flashT = 0; this.shots = 0; this.swap = 0; this.recP = 0; this.recY = 0; this.curP = 0; this.curY = 0; this.since = 9; this.bob = 0; this.lx = this.ly = 0; this.sprint = 0; this.land = 0; this.throwT = 0;
    this.set('rifle');
  }
  set(id) { if (this.cur) this.cur.m.g.visible = false; this.cur = this.w[id]; this.cur.m.g.visible = true; this.reloading = 0; this.draw = .45; this.pose(0); }
  change(id) { if (id === this.cur.id || this.swapTo) return; this.swapTo = id; this.swap = .2; this.reloading = 0; Sound.play('swap', { vol: .5 }); }
  next() { this.change(this.order[(this.order.indexOf(this.cur.id) + 1) % 3]); }
  startReload() { const w = this.cur; if (this.reloading || this.swapTo || w.ammo >= w.mag || !w.left) return; this.rEmpty = w.ammo === 0; this.rDur = this.rEmpty && w.reloadE || w.reload; this.reloading = this.rDur; this.rStage = 0; if (w.id === 'shotgun') this.reloading = this.rDur += .25; }
  spread() { const w = this.cur; return lerp(w.hip * (1 + G.moveAmt * .8 + (G.player.air ? 1.2 : 0)) * (G.player.crouch > .5 ? .7 : 1), w.ads, smooth(.4, 1, this.ads)) + this.bloom * lerp(1, .35, this.ads); }
  tryFire(pressed) {
    const w = this.cur;
    if (this.swapTo || this.draw > .12 || this.throwT > 0) return;
    if (this.reloading) { if (w.id === 'shotgun' && w.ammo && pressed) this.reloading = 0; return; }
    if (this.cool > 0 || (!w.auto && !pressed && !(G.touch && this.cool <= 0))) return;
    if (!w.ammo) { if (pressed) { Sound.play('dry', { vol: .6 }); this.startReload(); } return; }
    w.ammo--; this.cool = 60 / w.rpm; this.shots = this.since < .25 ? this.shots + 1 : 0; this.since = 0;
    const s = this.spread(); for (let i = 0; i < (w.pellets || 1); i++) G.bullet(s, w, i);
    // 反動：視点の跳ね上がり + 銃本体のばね
    const a = lerp(1, .78, this.ads) * (G.player.crouch > .5 ? .8 : 1), n = this.shots;
    this.recP += w.kick * a * (n < 1 ? 1.25 : n < 8 ? 1 : .72); this.recY += w.side * a * (Math.sin(n * .55 + .6) * 1.1 + rand(-.7, .7));
    const q = lerp(1, .55, this.ads);
    this.sz.v += w.back * 1.05 * lerp(1, .75, this.ads); this.sx.v += w.up * 1.6 * q; this.sy.v += rand(-.6, .6) * w.up * q; this.sr.v += rand(-1, 1) * w.up * 1.7 * q;
    this.bloom = Math.min(this.bloom + w.bloom, .03); this.boltT = 0; this.flashT = .055; G.shake(w.back * .02);
    const f = w.m.flash; f.visible = true; f.rotation.z = rand(6.28); f.scale.setScalar(w.flash * rand(.75, 1.2)); this.light.position.copy(w.m.muzzle).applyMatrix4(w.m.g.matrixWorld);
    Sound.play(w.snd, { vol: .95, rev: .5 }); G.muzzle(w);
    if (w.id === 'shotgun') Sound.play('pump', { delay: .32, vol: .75 }); 
  }
  // リロードの手と弾倉の動き
  pose(dt) {
    const w = this.cur, m = w.m; let tilt = 0, roll = 0, drop = 0; const h = m.hand.position.copy(m.handRest);
    if (m.mag) { m.mag.position.set(0, 0, 0); m.mag.rotation.set(0, 0, 0); m.mag.visible = true; }
    if (m.shell) m.shell.visible = false;
    let bolt = kf(this.boltT, [[0, 0], [.018, 1], [.035, 1], [.075, 0]]);
    if (w.id === 'shotgun') { const p = kf(this.boltT, [[.28, 0], [.42, 1], [.5, 1], [.64, 0]]); m.pump.position.z = -.29 + p * .085; h.z += p * .085; bolt = p; tilt += p * .05; roll -= p * .05; }
    if (w.id === 'pistol' && !w.ammo && !this.reloading) bolt = 1;
    if (this.reloading) {
      const t = this.rDur - this.reloading, k = t / this.rDur;
      if (w.id === 'shotgun') {
        const a = smooth(0, .15, k) * (1 - smooth(.9, 1, k)); roll = .5 * a; tilt = .22 * a;
        const p = kf(k, [[.1, 0], [.35, .5], [.68, 1], [.9, 0]]); h.lerp(m.magHand, kf(k, [[0, 0], [.35, 1], [.75, 1], [1, 0]])); h.y -= (1 - p) * .06 * a; h.z += (1 - p) * .03;
        m.shell.visible = k > .2 && k < .7; m.shell.position.set(h.x + .006, h.y + .02, h.z - .01);
        if (this.rStage === 0 && k > .6) { this.rStage = 1; Sound.play('shellin', { vol: .8 }); w.ammo++; w.left--; }
      } else {
        const e = this.rEmpty, T = e ? k * w.reloadE / w.reload : k, pis = w.id === 'pistol';
        const a = smooth(0, .14, k) * (1 - smooth(.88, 1, k)); roll = (pis ? .25 : -.42) * a; tilt = (pis ? .3 : .24) * a; drop = -.012 * a;
        const out = kf(T, [[.2, 0], [.36, 1], [.5, 1], [.68, .06], [.72, 0]]);
        h.lerp(m.magHand, kf(T, [[0, 0], [.17, 1], [.76, 1], [.9, 0]])); 
        m.mag.position.set(-out * .03, -out * .24, pis ? out * .1 : out * .02); m.mag.rotation.x = out * (pis ? .1 : .35); h.x -= out * .03; h.y -= out * .24; h.z += pis ? out * .1 : out * .02;
        m.mag.visible = !(T > .36 && T < .46);
        if (e && pis) bolt = T < .85 ? 1 : 0; if (e && !pis) { const c = kf(k, [[.8, 0], [.86, 1], [.9, 0]]); roll -= c * .08; bolt = T < .98 ? 1 : 0; }
        if (this.rStage === 0 && T > .2) { this.rStage = 1; Sound.play('magout', { vol: .8 }); }
        if (this.rStage === 1 && T > .64) { this.rStage = 2; Sound.play('magin', { vol: .9 }); }
        if (this.rStage === 2 && e && T > .93) { this.rStage = 3; Sound.play('bolt', { vol: .9 }); }
      }
    }
    m.bolt.position.z = bolt * m.boltTravel; return { tilt, roll, drop };
  }
  update(dt, look) {
    const w = this.cur, P = G.player;
    this.cool -= dt; this.since += dt; this.boltT += dt; this.draw = Math.max(0, this.draw - dt); this.bloom = damp(this.bloom, 0, 7, dt); this.throwT = Math.max(0, this.throwT - dt);
    if (this.swapTo && (this.swap -= dt) <= 0) { const id = this.swapTo; this.swapTo = null; this.set(id); }
    if (this.reloading && (this.reloading -= dt) <= 0) {
      this.reloading = 0;
      if (w.id === 'shotgun') { if (w.ammo < w.mag && w.left && !G.input.fire) this.startReload(); else Sound.play('pump', { vol: .5 }); }
      else { const n = Math.min(w.mag - w.ammo, w.left); w.ammo += n; w.left -= n; }
    }
    const canAds = !this.reloading && !this.swapTo && this.throwT <= 0 && P.sprint < .5;
    this.ads = clamp(this.ads + (G.input.ads && canAds ? 1 : -1) * dt / (w.id === 'pistol' ? .14 : .2), 0, 1); const A = this.ads * this.ads * (3 - 2 * this.ads);
    // 視点反動の回復
    const rec = this.since > .13 ? 7 : .9; this.recP = damp(this.recP, 0, rec, dt); this.recY = damp(this.recY, 0, rec, dt);
    this.curP = damp(this.curP, this.recP, 38, dt); this.curY = damp(this.curY, this.recY, 38, dt);
    const z = this.sz.step(dt), rx = this.sx.step(dt), ry = this.sy.step(dt), rz = this.sr.step(dt);
    const p = this.pose(dt), t = G.time;
    this.lx = damp(this.lx, clamp(look.x * -1.3, -.06, .06), 11, dt); this.ly = damp(this.ly, clamp(look.y * -1.3, -.05, .05), 11, dt); this.sprint = damp(this.sprint, P.sprint, 9, dt); this.land = damp(this.land, 0, 8, dt);
    const bw = P.walk, amp = G.moveAmt * lerp(1, .13, A) * (1 + this.sprint * 1.2), bx = Math.sin(bw) * .0075 * amp, by = -Math.abs(Math.cos(bw)) * .0085 * amp, br = Math.sin(t * 1.3) * .0016 * lerp(1, .35, A);
    const H = w.hipPos, S = w.m.sight, low = Math.max(this.swapTo ? 1 - this.swap / .2 : 0, smooth(0, .45, this.draw), this.throwT > 0 ? Math.sin(clamp(this.throwT / .55, 0, 1) * Math.PI) : 0), sp = this.sprint * (1 - A);
    const asp = Math.min(1, this.cam.aspect / 1.5), hx = H[0] * lerp(.55, 1, asp);
    const g = w.m.g;
    this.holder.position.set(lerp(hx, 0, A) + bx + this.lx * .25 * (1 - A) + sp * .015, lerp(H[1], -S.y, A) + by + br + p.drop - low * .2 - sp * .05 + this.land * .4 - (1 - A) * P.crouch * -.006, lerp(H[2], -w.dist - S.z, A) + z * .5 + low * .04);
    this.holder.rotation.set(rx * .35 + this.ly * lerp(.9, .12, A) + p.tilt - low * .7 - sp * .28 + by * .6, this.lx * lerp(1, .12, A) + ry * .3 + sp * .55 + lerp(.035, 0, A), rz * .3 + p.roll + this.lx * lerp(1.2, .2, A) - sp * .22 + bx * 2.2);
    if (w.id === 'pistol') g.rotation.x = rx * .3 * (1 - A * .5); 
    this.flashT -= dt; if (this.flashT <= 0) w.m.flash.visible = false; for (const k in this.w) if (this.w[k] !== w) this.w[k].m.flash.visible = false;
    this.light.intensity = this.flashT > 0 ? 1.6 : 0;
    this.cam.fov = lerp(50, w.gfov, A); this.cam.updateProjectionMatrix();
    // 日陰に入ると銃も暗くなる
    this.shade = damp(this.shade ?? 1, G.inSun ? 1 : 0, 9, dt); const L = Math.max(G.gunL ?? 1, City.here?.light ? .95 : 0); this.sun.intensity = 3.4 * this.shade * L; this.hemi.intensity = lerp(2, 2.7, this.shade) * L; GunMats.metal.envMapIntensity = lerp(1.2, 1.7, this.shade); GunMats.poly.envMapIntensity = GunMats.cloth.envMapIntensity = lerp(.8, 1.2, this.shade);
    this.sun.position.copy(this.sunDir).applyQuaternion(G.camera.quaternion.clone().invert());
    this.scene.updateMatrixWorld();
  }
  // 銃ローカルの点を世界座標へ（描画FOVの差を補正）
  toWorld(p, out = new V3()) {
    if (G.opt.tps && G.body.w === this.cur.m) { const h = G.body.hold.children[0]; h.updateWorldMatrix(true, false); return out.copy(p).applyMatrix4(h.matrixWorld); }
    out.copy(p).applyMatrix4(this.cur.m.g.matrixWorld); const k = Math.tan(G.camera.fov * Math.PI / 360) / Math.tan(this.cam.fov * Math.PI / 360); out.x *= k; out.y *= k; return out.applyMatrix4(G.camera.matrixWorld);
  }
}
