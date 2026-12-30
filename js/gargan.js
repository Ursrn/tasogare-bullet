// 禁忌指定個体 No.001　廃骸機神・ガルガン：体、歩き、4つの攻撃、部位破壊、無線、登場と討伐の演出
// 旧政府軍の自律制圧兵器。何者かの干渉で制御を外れ、旧払暁市の第七重工区に潜む。だれが干渉したかは、ゲームの中では決して明かさない（跡だけを匂わせる）
// 全高42m、全長58m。正面が +z。右前脚（-x）は掘削機、左前脚（+x）は生体の腕。壊れる装甲は、骨に付けた別の部品にしてある
const GC = { iron: 0x2b2b31, iron2: 0x3d3d45, grey: 0x63646c, pale: 0x8d8b88, rust: 0x5c392c, crim: 0x7c1719, flesh: 0x62191c, meat: 0x35161a, bone: 0x9a8c7e, haz: 0x9c6f22, dark: 0x17171b, glow: 0xff3a22, hot: 0xff8a4a };
// 部位の部品を集める。骨の番号ごとに、塗りと光る所を分けて持つ
const gKit = () => { const b = new Builder(); return { b, A: (g, x = 0, y = 0, z = 0, c = GC.iron, rx = 0, ry = 0, rz = 0, k = KD.metal) => b.add('m', g, xf(x, y, z, rx, ry, rz), c, 0, k), L: (g, x = 0, y = 0, z = 0, c = GC.glow, rx = 0, ry = 0, rz = 0) => b.add('l', g, xf(x, y, z, rx, ry, rz), c), R: (a, c, r1, r2, col = GC.iron2, n = 7, k = KD.metal) => b.add('m', limb(a, c, r1, r2 ?? r1 * .999, n), null, col, 0, k) }; };

Object.assign(TITANS, {
  gargan: {
    name: '廃骸機神・ガルガン', en: 'GARGAN', no: '001', beast: 1, raid: 1, cls: () => Gargan, size: 1, hp: 74000, R: 1, dm: 1.15, ph: [.66, .33], cd: [1.7, 1.3, .95], spd: 5.2, near: 25, roam: 17, stride: 5.6, sole: 5, step: 1, lift: 4.6, weight: 2.1, col: [3.4, .5, .3], down: 1, face: [15, 17, 84], cam: [8, 5, 70, 4, 16.5, 0], foot: 17, over: 1,
    doom: { T: 6, l0: 24, l1: 46, clear: 17, dmg: 70, name: '炉心暴走', text: '青い円の中へ' },
    parts: [{ n: '頭部装甲', b: 1, k: .085, s: 'センサーの奥の器官が露出した　弱点への威力が上がる' }, { n: '背部機械構造', b: 3, k: .1, s: '砲撃の弾が減った' }, { n: '右前脚装甲', b: 5, k: .095, s: '踏み込みと突進が鈍った' }],
    legs: [
      { hip: [-7.6, 17.6, 11], rest: [-10.4, 14], u: 4, l: 5, L1: 10, L2: 10.6, hint: [-.55, .35, .8] }, { hip: [7.6, 17.6, 11], rest: [10.4, 14.5], u: 6, l: 7, L1: 10, L2: 10.6, hint: [.8, .3, .55] },
      { hip: [-6.6, 17, -10], rest: [-9.4, -12], u: 8, l: 9, L1: 9.6, L2: 10.4, hint: [-.6, .35, -.8] }, { hip: [6.6, 17, -10], rest: [9.4, -12], u: 10, l: 11, L1: 9.6, L2: 10.4, hint: [.6, .35, -.8] }],
    geo() {
      const { A, L, end } = tiB(), C = GC, r = seeded(7), F = KD.skin, S = [-1, 1], PI = Math.PI, box = (b, w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0, k = KD.metal) => A(b, chb(w, h, d, Math.min(w, h) * .16), xf(x, y, z, rx, ry, rz), c, k), rod = (b, a, e, r1, c, r2 = r1 * .999, n = 7, k = KD.metal) => A(b, limb(a, e, r1, r2, n), null, c, k), cyl = (b, r1, r2, h, c, x, y, z, n = 10, rx = 0, ry = 0, rz = 0) => A(b, Cyl(r1, r2, h, n), xf(x, y, z, rx, ry, rz), c);
      // ---- 胴。重ねた装甲と、すき間からのぞく機関と肉 ----
      box(0, 12.4, 10.4, 11, C.iron, 0, .6, 10); box(0, 10.4, 8.6, 11.4, C.dark, 0, .2, -.6); box(0, 11.4, 9.6, 9.6, C.iron, 0, .5, -10.4); A(0, profZ([[0, -5.2], [4.6, -3.4], [5.6, 1.4], [3, 5.2], [0, 5.6]], 10.6, .3), xf(0, .5, 15), C.iron2);
      for (const s of S) {
        for (let i = 0; i < 4; i++) { const z = 13 - i * 7.4, k = i === 1 ? 1 : 0; box(0, 1.1, 7.4 - k * 1.4, 6.6, i % 2 ? C.iron2 : C.iron, s * (6.7 - k * .8), 1.8, z, .05, 0, -s * .14); box(0, .5, .6, 6.8, C.grey, s * (7 - k * .8), 5.2 - k * .7, z, .05, 0, -s * .14); box(0, .4, 3.6, 5.2, i === 2 ? C.crim : C.rust, s * (7.35 - k * .8), 1.2, z, .05, 0, -s * .14); for (const u of [-2.6, 2.6]) for (const v of [-2.6, 4.2]) A(0, new THREE.OctahedronGeometry(.24, 0), xf(s * (7.4 - k * .8), 1.4 + v - k * .6, z + u), C.pale); }
        // 肩と腰の大きな覆い
        A(0, new THREE.SphereGeometry(5.4, 9, 5, 0, PI * 2, 0, PI * .5).scale(.8, .95, 1), xf(s * 6.8, 1.2, 11.4, 0, 0, -s * .55), C.iron); A(0, new THREE.TorusGeometry(4.6, .42, 5, 14, PI * 1.1).rotateY(PI / 2), xf(s * 7.4, 1.2, 11.4, -.2, 0, -s * .5), C.crim); A(0, new THREE.SphereGeometry(4.6, 8, 4, 0, PI * 2, 0, PI * .5).scale(.8, .9, 1.05), xf(s * 6, 1, -10.2, 0, 0, -s * .5), C.iron2); cyl(0, 2.4, 2.4, 4, C.grey, s * 6.6, -1.4, 11, 12, 0, 0, PI / 2); cyl(0, 2.1, 2.1, 4, C.grey, s * 5.8, -2, -10, 12, 0, 0, PI / 2);
        // 腹をつなぐ配管と、機械に食いこむ肉の筋
        for (let i = 0; i < 4; i++) { const x = s * (1.6 + i * 1.1); rod(0, [x, -4.4 + i * .5, 12], [x * 1.08, -5.6 + i * .55, 2], .5 - i * .05, i % 2 ? C.rust : C.grey); rod(0, [x * 1.08, -5.6 + i * .55, 2], [x, -4.2 + i * .5, -12], .5 - i * .05, i % 2 ? C.rust : C.grey); } for (let i = 0; i < 5; i++) { const z = 7 - i * 3.6; rod(0, [s * 5, 3.6, z], [s * 5.7, -.6, z - .9], .95, i % 2 ? C.flesh : C.meat, .7, 7, F); rod(0, [s * 5.7, -.6, z - .9], [s * 2.6, -5, z - .2], .7, C.meat, .4, 7, F); }
        L(0, chb(.3, .5, 6, .1), xf(s * 5.35, .4, 3.2), C.glow); L(0, chb(.3, .4, 3.4, .1), xf(s * 5.35, 2.4, 2.2), C.hot); L(0, chb(.3, .3, 2.6, .08), xf(s * 6.9, -2.6, 13.6, 0, 0, -s * .14), C.glow);
        rod(0, [s * 4, 5.4, 14], [s * 5.4, 7.6, 6], .62, C.grey); rod(0, [s * 5.4, 7.6, 6], [s * 5, 7.2, -8], .62, C.rust); rod(0, [s * 5, 7.2, -8], [s * 3.4, 3.6, -15.4], .62, C.grey);
      }
      for (let i = 0; i < 6; i++) { box(0, 3.4 - i * .16, 1.7, 2.6, i % 2 ? C.iron2 : C.iron, 0, 6 - (i > 1 ? .5 : 0), 13 - i * 5); A(0, new THREE.ConeGeometry(.7, 2.6, 4), xf(0, 7.4 - (i > 1 ? .5 : 0), 12.6 - i * 5, -.5), C.crim); } for (let i = 0; i < 9; i++) A(0, new THREE.SphereGeometry(.9 + r() * .7, 6, 5), xf((r() - .5) * 8, -4.6 - r() * .8, 8 - i * 2.1), i % 3 ? C.meat : C.flesh, F);
      // ---- 背中の煙突と鉄骨。いちばん高い所が42m ----
      for (const [x, z, h, w, t] of [[-3.2, -3.4, 17.6, 1.5, .03], [3, -5.4, 14.4, 1.35, -.05], [-2, -10.6, 12, 1.25, .1], [3.4, -12, 9.4, 1.1, -.12], [.6, -14.8, 7.4, 1, .16]]) { const q = [x + Math.sin(-t) * h, 5 + h, z - h * .06]; rod(0, [x, 4.4, z], q, w * 1.12, C.iron2, w * .86, 11); for (const [k, c] of [[.32, C.rust], [.62, C.grey], [.9, C.crim]]) { const p = [lerp(x, q[0], k), lerp(4.4, q[1], k), lerp(z, q[2], k)]; cyl(0, w * 1.08, w * 1.12, .7, c, ...p, 11, -.06, 0, t); } A(0, new THREE.TorusGeometry(w * .9, .2, 5, 11).rotateX(PI / 2), xf(...q), C.pale); L(0, Cyl(w * .74, w * .74, .1, 10), xf(q[0], q[1] - .12, q[2]), 0xc02a14); }
      const fr = [[-4.6, 5, -1.6], [4.4, 5, -3.4], [4.6, 5, -13.6], [-4, 5, -13]]; fr.forEach((p, i) => { const q = fr[(i + 1) % 4], h = 9.5; rod(0, p, [p[0] * .86, 5 + h, p[2] * .94 - .8], .34, C.grey, .339, 4); for (const y of [8.4, 11.4, 14.2]) { const k = (y - 5) / h, f = v => [v[0] * (1 - .14 * k), y, v[2] * (1 - .06 * k) - .8 * k]; rod(0, f(p), f(q), .24, C.rust, .239, 4); } rod(0, [p[0], 5.4, p[2]], [q[0] * .9, 11.4, q[2]], .18, C.iron2, .179, 4); rod(0, [q[0] * .95, 8.4, q[2]], [p[0] * .86, 14.2, p[2]], .18, C.iron2, .179, 4); });
      for (let i = 0; i < 6; i++) { const a = -.9 + i * .36, x = Math.sin(a) * 3.6, y = 1.6 + Math.cos(a) * 3; rod(0, [x, y, -14.4], [x * 1.12, y - .6, -20.6], .8, i % 2 ? C.grey : C.rust); rod(0, [x * 1.12, y - .6, -20.6], [x * .92, y - 3.4 - (i % 2), -26.4 - (i % 3) * 1.1], .8, i % 2 ? C.grey : C.rust, .62); L(0, Cyl(.46, .46, .12, 8), xf(x * .92, y - 3.5 - (i % 2), -26.7 - (i % 3) * 1.1, 1.12), 0xd03a1c); } box(0, 8.6, 5.4, 1.2, C.iron2, 0, 1.6, -15.4); A(0, new THREE.TorusGeometry(3.6, .4, 5, 16), xf(0, .8, -19.4, .1), C.haz);
      // ---- 首と頭の芯。装甲の下にある、機械の顎と赤い目 ----
      for (let i = 0; i < 4; i++) A(1, Cyl(2.7 - i * .2, 2.9 - i * .2, 1.5, 10).rotateX(PI / 2), xf(0, 0, -1.4 + i * 1.5), i % 2 ? C.dark : C.iron2); for (const s of S) { rod(1, [s * 2.4, 1.6, -2], [s * 2, 1.7, 5], .5, C.flesh, .4, 7, F); rod(1, [s * 2.6, -1, -2], [s * 2.2, -1.2, 5], .42, C.grey); rod(1, [s * 1.2, -2.6, -2], [s * 1.2, -2, 5], .38, C.rust); }
      A(1, profZ([[3.4, -2.2], [3.2, 2.4], [6.4, 3.1], [10, 1.9], [11.7, .3], [11, -1.5], [7, -2.3]], 5, .3), null, C.iron); A(1, profZ([[4, -1.5], [6, 2], [10.4, 1.5], [11.3, 0], [10.6, -1.4]], 5.6, .25), null, C.meat, F); for (const s of S) { for (let i = 0; i < 4; i++) A(1, new THREE.ConeGeometry(.36, 1.9, 5), xf(s * 1.9, -2.6, 10.6 - i * 1.5, PI, 0, s * .1), C.bone, KD.gloss); rod(1, [s * 2.6, 2, 4], [s * 4.4, 5.6, 1.4], .6, C.iron2, .2, 6); L(1, chb(.2, .3, 1.8, .08), xf(s * 2.85, .8, 8.2, 0, s * .1), 0xff5a30); }
      A(1, new THREE.TorusGeometry(1.7, .42, 6, 16), xf(0, .5, 11.5), C.grey); A(1, new THREE.TorusGeometry(2.2, .22, 5, 16), xf(0, .5, 11.2), C.dark); L(13, new THREE.SphereGeometry(1.28, 14, 10), null, 0xff2a18); L(13, new THREE.SphereGeometry(.56, 10, 8), xf(0, 0, .92), 0xffe0c0);
      A(2, profZ([[-.6, .4], [6.6, .2], [7.4, -.5], [6, -1.5], [0, -1.5]], 4.2, .22), null, C.iron2); A(2, profZ([[.6, .7], [5.8, .5], [5.6, -.2], [.4, -.4]], 3.2, .12), null, C.flesh, F); for (const s of S) { for (let i = 0; i < 5; i++) A(2, new THREE.ConeGeometry(.32, 1.5, 5), xf(s * 1.7, .9, 6.2 - i * 1.25), C.bone, KD.gloss); rod(2, [s * 2.3, 0, 0], [s * 2.1, -.7, 5], .34, C.rust); }
      // ---- 背部の砲台（骨3は芯だけ。外側は部位の部品） ----
      box(3, 7.4, 1.4, 7.6, C.dark, 0, -.5, 0); for (const s of S) cyl(3, .9, .9, 1.2, C.grey, s * 3.6, -.2, -3, 10, 0, 0, PI / 2);
      // ---- 右前脚の芯。油圧の棒と骨組み ----
      A(4, Cyl(3, 3, 5, 12).rotateZ(PI / 2), null, C.iron2); A(4, Cyl(1.6, 1.6, 5.6, 10).rotateZ(PI / 2), null, C.haz); box(4, 3, 9.6, 3.4, C.iron, 0, -4.8, 0); for (const s of S) { rod(4, [s * 1.9, -.6, 1.8], [s * 1.7, -5, 2.2], .58, C.grey); rod(4, [s * 1.7, -5, 2.2], [s * 1.5, -9.4, 1.4], .34, C.pale); }
      A(5, Cyl(2.1, 2.1, 4.6, 12).rotateZ(PI / 2), null, C.grey); A(5, Cyl(1, 1, 5.2, 8).rotateZ(PI / 2), null, C.haz); box(5, 2.2, 7.6, 2.6, C.iron2, 0, -4, 0); for (const s of S) rod(5, [s * 1.4, -.8, -1.4], [s * 1.2, -7, -1.2], .4, C.pale); for (let i = -2; i < 3; i++) { box(5, 1.1, 3, 1.5, i % 2 ? C.iron : C.iron2, i * 1.36, -9, 2.2, -.5); A(5, new THREE.ConeGeometry(.55, 2, 4), xf(i * 1.4, -9.9, 3.8, 2.1), C.pale); } box(5, 6.4, 1.6, 5, C.iron, 0, -9.7, -.2);
      // ---- 左前脚。異常に育った生体の腕 ----
      A(6, new THREE.SphereGeometry(3.4, 10, 8).scale(.95, 1.1, 1), null, C.flesh, F); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.cos(a), z = Math.sin(a); rod(6, [x * 1.7, .6, z * 1.7], [x * 2.1, -4.6, z * 2.2], 1.25, i % 2 ? C.flesh : C.meat, 1.5, 7, F); rod(6, [x * 2.1, -4.6, z * 2.2], [x * 1.1, -9.8, z * 1.1], 1.5, i % 2 ? C.flesh : C.meat, .8, 7, F); } for (const [y, a] of [[-1.6, .4], [-5.2, 2.2], [-3.6, 4.2]]) A(6, chb(3.4, 2.6, .5, .3), xf(Math.sin(a) * 3.1, y, Math.cos(a) * 3.1, 0, a), C.iron); for (let i = 0; i < 3; i++) L(6, new THREE.SphereGeometry(.5, 7, 5), xf(Math.sin(i * 2.1 + 1) * 3, -3 - i * 1.7, Math.cos(i * 2.1 + 1) * 3), C.glow);
      A(7, new THREE.SphereGeometry(2.5, 9, 7), null, C.meat, F); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, x = Math.cos(a), z = Math.sin(a); rod(7, [x * 1, 0, z * 1], [x * 1.8, -4, z * 1.8], 1, i % 2 ? C.meat : C.flesh, 1.4, 7, F); rod(7, [x * 1.8, -4, z * 1.8], [x * .9, -8.8, z * .9], 1.4, i % 2 ? C.meat : C.flesh, .8, 7, F); } for (const [a, l] of [[-.75, 1], [-.25, 1.2], [.25, 1.2], [.75, 1], [2.6, .8]]) { const x = Math.sin(a), z = Math.cos(a); rod(7, [x * .9, -8.6, z * .9], [x * 3.6 * l, -9.1, z * 3.6 * l], 1.05, C.flesh, .8, 7, F); rod(7, [x * 3.6 * l, -9.1, z * 3.6 * l], [x * 5.4 * l, -10.5, z * 5.4 * l], .72, C.bone, .08, 6, KD.gloss); } A(7, new THREE.TorusGeometry(2.1, .5, 5, 12).rotateX(PI / 2), xf(0, -6.4, 0, .1), C.iron2); rod(7, [2.2, -.6, -1], [1.6, -6.4, -1.4], .3, C.grey); L(7, new THREE.SphereGeometry(.45, 7, 5), xf(1.4, -3.6, 1.9), C.glow);
      // ---- 後ろ脚。重機の台車を継ぎ足したもの ----
      for (const [u, l, s] of [[8, 9, -1], [10, 11, 1]]) { A(u, Cyl(2.7, 2.7, 4.4, 12).rotateZ(PI / 2), null, C.iron2); box(u, 3.2, 9, 4, C.iron, 0, -4.6, 0); box(u, .5, 6, 3, C.crim, s * 1.75, -4.4, 0); rod(u, [0, -.6, -2.3], [0, -9, -1.8], .6, C.grey); A(u, new THREE.SphereGeometry(1.5, 7, 6), xf(-s * 1.4, -2.4, 1.2), C.flesh, F); A(l, Cyl(2, 2, 4.2, 12).rotateZ(PI / 2), null, C.grey); box(l, 2.4, 7.4, 2.8, C.iron2, 0, -4.2, 0); rod(l, [0, -.6, 1.7], [0, -7.6, 1.5], .42, C.pale); box(l, 5.2, 1.7, 6.6, C.iron, 0, -9.7, .4); for (const k of S) { A(l, Cyl(1.25, 1.25, 1, 11).rotateZ(PI / 2), xf(k * 2.7, -9.2, 2.4), C.dark); A(l, Cyl(1.25, 1.25, 1, 11).rotateZ(PI / 2), xf(k * 2.7, -9.2, -1.6), C.dark); } }
      return end();
    },
    rig(e, B) { e.mesh.add(...B.slice(4, 12), B[0]); B[0].add(B[1], B[3], B[12]); B[1].add(B[2], B[13]); },
    pose(e, B) { e.stance(B); },
    // [骨, x, y, z, 半径, 弱点, 部位]
    hits: [[13, 0, 0, .3, 1.75, 1], [1, 0, 2, 7.5, 2.7, 0, 0], [1, 0, -.4, 8.6, 2.6, 0, 0], [1, 0, 0, 2, 3], [2, 0, -.4, 4, 1.8], [0, 0, .5, 13, 6], [0, 0, .5, 6, 6], [0, 0, .5, -1, 5.6], [0, 0, .5, -9, 6], [0, 0, 1, -14, 4.4], [0, 0, -.6, -23, 3.2], [3, 0, 1.6, 0, 4.3, 0, 1], [0, -3, 11, -3.6, 2.4, 0, 1], [0, 2.8, 11, -5.6, 2.4, 0, 1], [0, -2.9, 16.4, -4.2, 1.9, 0, 1], [0, -1, 11, -11.4, 2.6], [4, 0, -2, 0, 3], [4, 0, -6.4, 0, 2.6], [5, 0, -.4, 0, 2.9, 0, 2], [5, 0, -4.4, 0, 2.8, 0, 2], [5, 0, -8.6, .6, 3.5, 0, 2], [6, 0, -1, 0, 3.5], [6, 0, -5.6, 0, 3], [7, 0, -1, 0, 2.6], [7, 0, -5, 0, 2.5], [7, 0, -9, 1, 3.2], [8, 0, -2, 0, 2.8], [8, 0, -6.4, 0, 2.5], [9, 0, -2, 0, 2.3], [9, 0, -8.6, 0, 3], [10, 0, -2, 0, 2.8], [10, 0, -6.4, 0, 2.5], [11, 0, -2, 0, 2.3], [11, 0, -8.6, 0, 3]], weak: 13, wk: [0, 0, 1],
    atk: {
      // ① 廃鉄粉砕：前脚を高く上げて、叩きつける。地割れと、跳んで越える衝撃波
      crush: { d: 3.4, name: '廃鉄粉砕', w: d => d < 40 ? 3 : .6, go(e) {
        const n = 1 + (e.phs > 0), one = k => { const q = e.lead(.5, 1), i = Math.hypot(e.spotOf(0).x - q.x, e.spotOf(0).z - q.z) < Math.hypot(e.spotOf(1).x - q.x, e.spotOf(1).z - q.z) ? 0 : 1, f = e.reach(i, q), T = (k ? 1.35 : 1.9) - e.phs * .12, weak = !i && !e.has(2), r = weak ? 6.4 : 9; e.po2.up = .7; e.lift0 = i; e.swing(i, f.x, f.z, T, 13); Haz.circle(f.x, f.z, r, T, e.dm(weak ? 24 : 38), o => { e.po2.up = 0; e.po2.hit = .7; e.quake(o, weak ? 1.1 : 2); e.crack(o.x, o.z, r); if (!weak) { Haz.ring(o.x, o.z, 34, 14, e.dm(16)); if (e.phs > 1) e.q(.5, () => Haz.ring(o.x, o.z, 34, 14, e.dm(16))); } }); e.q(T + .35, () => { e.po2.hit = 0; }); e.grind(1); };
        one(0); if (n > 1) e.q(2.1, () => one(1)); if (n > 1) e.busy = 4.6; } },
      // ② 残骸砲撃：背中が開き、警報と赤い光のあと、残骸を撃ち上げる
      barrage: { d: 5.2, name: '残骸砲撃', w: d => 1.6 + (d > 30 ? 1.4 : 0), go(e) {
        const bad = !e.has(1), n = Math.ceil([5, 7, 9][e.phs] / (bad ? 2 : 1)); e.po2.open = 1; for (let i = 0; i < 3; i++) e.q(.05 + i * .45, () => { Duo.fx('tbe', 1); e.siren(); }); for (let i = 0; i < n; i++) e.q(1.45 + i * .3, () => { const s = e.at(e.bones[3], rand(-2.4, 2.4), 3.6, 1.4); e.all(P => { const q = e.near(P, .8, i % 3 ? 7 : .6), T = 1.7; Haz.rock(s, q.x, q.z, T, bad ? 1.6 : 2.6); Haz.circle(q.x, q.z, bad ? 3.2 : 4.4, T, e.dm(bad ? 18 : 25), o => { e.quake(o, .8); e.crack(o.x, o.z, 3); }); }); Duo.fx('tbe', 2); e.blast(s); }); e.q(1.7 + n * .3, () => { e.po2.open = 0; }); } },
      // ③ 咆哮震砕：頭が赤く点滅し、光る輪の範囲へ衝撃波を放つ
      roar: { d: 5.4, name: '咆哮震砕', w: d => d < 34 ? 2.4 : 1.4, go(e) {
        const T = 2.3, a = e.yaw, x = e.p.x + Math.sin(a) * 14, z = e.p.z + Math.cos(a) * 14, n = [2, 3, 4][e.phs]; e.po2.crouch = 1; Duo.fx('tbe', 3); e.warn(T); Haz.circle(x, z, 19, T, e.dm(40), o => { e.po2.crouch = 0; e.po2.howl = 1; e.quake(o, 2); Duo.fx('tbe', 4); e.bellow(); Haz.ring(o.x, o.z, 52, 16, e.dm(19)); for (let i = 1; i < n; i++) e.q(i * .72, () => { Haz.ring(o.x, o.z, 52, 16, e.dm(19)); G.shake(.3); }); }); e.q(T + n * .72, () => { e.po2.howl = 0; }); } },
      // ④ 重機突進：低く構えて、帯の上を一気に駆ける。止まったあとは膝をつき、大きな隙ができる
      charge: { d: 9, name: '重機突進', w: d => d > 16 ? 2.6 : 1.2, go(e) { e.rush(e.phs > 1 && e.has(2) ? 2 : 1); } },
    },
  },
});
PHASE.gargan = [['gvt', '装甲の破損を確認。内部構造が露出している！', '出力上昇', '動きが激しくなった'], ['gvt', '炉心の温度が限界を超えている！　全隊、退避距離まで下がれ！', '異常稼働', '警報　攻撃の間隔が短い']]; CRY.gargan = '禁忌指定個体　No.001';

// ---- 地面に残るひび ----
const Cracks = {
  n: 14, i: 0,
  add(x, z, r) { if (!this.L) { const c = document.createElement('canvas'), q = c.getContext('2d'), R = seeded(19); c.width = c.height = 512; q.translate(256, 256); const g = q.createRadialGradient(0, 0, 0, 0, 0, 250); g.addColorStop(0, 'rgba(6,4,5,.85)'); g.addColorStop(.3, 'rgba(8,6,7,.5)'); g.addColorStop(1, 'rgba(8,6,7,0)'); q.fillStyle = g; q.fillRect(-256, -256, 512, 512); const go = (x, y, a, l, w) => { q.beginPath(); q.moveTo(x, y); while (l > 0) { a += (R() - .5) * .9; const s = 8 + R() * 16; x += Math.cos(a) * s; y += Math.sin(a) * s; q.lineTo(x, y); l -= s; if (R() < .16 && w > 2) go(x, y, a + (R() < .5 ? .8 : -.8), l * .6, w * .6), q.beginPath(), q.moveTo(x, y); q.lineWidth = w; q.stroke(); w *= .93; } }; for (const [st, k] of [['#050304', 1], ['rgba(255,70,36,.9)', .3]]) { const R0 = seeded(19); for (let i = 0; i < 13; i++) { q.strokeStyle = st; if (k < 1 && i % 2) { R0(); continue; } go(0, 0, i / 13 * 6.28 + R0() * .3, 150 + R0() * 90, 9 * k); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2); this.L = Array.from({ length: this.n }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.visible = false; m.renderOrder = 2; G.scene.add(m); return m; }); } const m = this.L[this.i = (this.i + 1) % this.n]; m.visible = true; m.life = 16; m.position.set(x, .035, z); m.rotation.y = rand(6.283); m.scale.setScalar(r); m.material.opacity = 1; },
  tick(dt) { if (this.L) for (const m of this.L) if (m.visible) { m.life -= dt; m.material.opacity = Math.min(1, m.life / 4); if (m.life <= 0) m.visible = false; } }, clear() { if (this.L) for (const m of this.L) m.visible = false; },
};
// ---- 飛び散る装甲の破片。床で跳ねて、しばらく残る ----
const Shards = {
  L: [], n: 46,
  init() { if (this.m) return; const k = gKit(); k.A(chb(1.5, 1, .22, .2)); k.A(chb(.5, .7, .3, .1), .4, .1, .16, GC.grey); this.m = new THREE.InstancedMesh(k.b.geometry('m', .6), Toon.mat({}, { rim: .7, spec: .4, kd: 'v', key: 'titan' }), this.n); this.m.count = 0; this.m.frustumCulled = false; this.m.castShadow = true; G.scene.add(this.m); },
  burst(p, n, v, s = 1) { this.init(); for (let i = 0; i < n; i++) { if (this.L.length >= this.n) this.L.shift(); const a = rand(6.283), u = rand(.4, 1) * v; this.L.push({ p: p.clone().add(new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(s * 1.6)), v: new V3(Math.sin(a) * u, rand(.3, 1.1) * v, Math.cos(a) * u), r: new THREE.Euler(rand(6), rand(6), rand(6)), w: new V3(rand(-7, 7), rand(-7, 7), rand(-7, 7)), s: rand(.7, 1.7) * s, t: rand(9, 14) }); } },
  tick(dt) { if (!this.m) return; const M = this._m ||= new THREE.Matrix4(), S = this._s ||= new V3(), Q = this._q ||= new THREE.Quaternion(); let n = 0; for (const o of this.L.slice()) { if ((o.t -= dt) <= 0) { this.L.splice(this.L.indexOf(o), 1); continue; } o.v.y -= 16 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < .25 * o.s && o.v.y < 0) { if (o.v.y < -5) { Sound.play('fclank', { vol: .35, pos: o.p, ref: 12, rate: rand(.7, 1.2) }); FX.step(o.p, true); } o.p.y = .25 * o.s; o.v.y *= -.3; o.v.x *= .55; o.v.z *= .55; o.w.multiplyScalar(.45); } o.r.x += o.w.x * dt; o.r.y += o.w.y * dt; o.r.z += o.w.z * dt; this.m.setMatrixAt(n++, M.compose(o.p, Q.setFromEuler(o.r), S.setScalar(o.s * Math.min(1, o.t)))); } this.m.count = n; this.m.instanceMatrix.needsUpdate = true; },
  clear() { this.L = []; if (this.m) this.m.count = 0; },
};
// 音。どれも手元で作る
Object.assign(FSFX, {
  gstep: [1.3, sr => { let p = 0, l = 0; return t => { p += 6.283 * (30 + 60 * Math.exp(-t * 16)) / sr; l += .1 * (fNz() - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 4.6) * 1.6 + l * Math.exp(-t * 9) * 2.4 + (Math.sin(t * 1310) + Math.sin(t * 2170) * .6 + Math.sin(t * 3470) * .4) * Math.exp(-t * 6) * .1) * .95; }; }, 3],
  groar: [4.2, sr => { let p = 0, q = 0, l = 0, m = 0; return t => { const e = Math.min(1, t * 3) * Math.min(1, (4.2 - t) * .9), f = 62 + 34 * Math.sin(Math.min(1, t / 1.2) * 1.57) - t * 9 + Math.sin(t * 27) * 3; p += 6.283 * f / sr; q += 6.283 * f * 5.03 * (1 + .02 * Math.sin(t * 61)) / sr; l += .22 * (fNz() - l); m += .03 * (fNz() - m); return Math.tanh((Math.sin(p + Math.sin(p * .5) * 1.6) * 1.1 + Math.sin(q) * .3 * (.5 + .5 * Math.sin(t * 43)) + l * .9 * (.6 + .4 * Math.sin(t * 71)) + m * 2) * 1.7) * e * .85; }; }],
  gsiren: [.62, () => t => { const f = t < .31 ? 620 : 466; return Math.tanh(Math.sin(t * f * 6.283) * 2.4 + Math.sin(t * f * 3 * 6.283) * .5) * .3 * Math.min(1, t * 60, (.62 - t) * 40); }],
  gsteam: [1.5, () => { let l = 0; return t => { const n = fNz(); l += .5 * (n - l); return (n - l * .4) * .32 * Math.min(1, t * 24) * Math.exp(-t * 2.6); }; }, 3],
  ghum: [2.6, sr => { let l = 0; return t => { l += .05 * (fNz() - l); const e = Math.sin(Math.min(1, t / 2.6) * Math.PI); return (Math.sin(t * 38 * 6.283) * .4 + Math.tanh(Math.sin(t * 76.4 * 6.283) * 3) * .1 * (.6 + .4 * Math.sin(t * 9 * 6.283)) + l * 1.4) * e * .7; }; }],
  gfall: [5, () => { let l = 0, m = 0; const H = Array.from({ length: 26 }, () => [Math.random() ** 1.5 * 4, 60 + Math.random() * 480, .3 + Math.random() * .7]); return t => { l += .05 * (fNz() - l); m += .4 * (fNz() - m); let s = l * 3.4 * Math.exp(-t * .8); for (const [a, f, g] of H) { const q = t - a; if (q > 0 && q < .9) s += g * Math.exp(-q * 9) * (Math.sin(q * f * 6.283) + Math.sin(q * f * 2.6 * 6.283) * .5 + m * .8) * .34; } return Math.tanh(s * 1.3) * Math.min(1, (5 - t) * 2) * .9; }; }],
});

// ---- 本体 ----
const GDUST = [.2, .14, .13]; // 煤まじりの土煙
class Gargan extends Beast {
  constructor(id) { super(id); this.build(); }
  // 壊れる装甲と、壊れたあとの中身。parts[i].on は無傷、off は破壊後
  build() {
    const C = GC, PI = Math.PI, S = [-1, 1], B = this.bones, mesh = (b, k, shadow = 1) => { const g = new THREE.Group(); for (const q of ['m', 'l']) if (k.b.parts[q]) { const m = new THREE.Mesh(k.b.geometry(q, .6), q === 'm' ? Titan.mat : this.glow.material); m.castShadow = shadow && q === 'm'; g.add(m); } B[b].add(g); return g; }; this.gear = [{ on: [], off: [] }, { on: [], off: [] }, { on: [], off: [] }];
    // 頭部装甲：何枚も重なった鉄板
    { const k = gKit(), a = k.A; for (const s of S) { a(profZ([[3.4, -1.6], [3.8, 2.9], [7.4, 3.6], [10.6, 2.2], [9.6, -.4], [6, -1.4]], .7, .12), s * 3.1, 0, 0, C.iron2, 0, 0, -s * .1); a(profZ([[5, -.6], [5.4, 1.9], [8.2, 2.2], [9.6, 1]], .6, .1), s * 3.6, .2, 0, C.crim, 0, 0, -s * .1); a(profZ([[9, -2.2], [9.4, .9], [12.2, .6], [12.8, -.9], [11.2, -2.6]], .8, .14), s * 2.3, 0, .2, C.iron, 0, -s * .3); a(new THREE.ConeGeometry(.7, 4.6, 5), s * 2.9, 4.6, 5.2, C.iron2, -.9, 0, -s * .24); } a(profZ([[3, 3], [4.4, 5], [9.4, 4.2], [12.4, 2.6], [12, 1.9], [8, 2.7]], 4.4, .2), 0, 0, 0, C.iron); a(profZ([[5, 4.8], [9, 4.5], [11.4, 3.4], [8.6, 3.5]], 1.5, .1), 0, .4, 0, C.crim); a(chb(3.4, 1, 1.6, .25), 0, -1.7, 12, C.iron2, .3); for (const s of S) k.L(chb(.3, .3, 2.4, .1), s * 1.2, 4.5, 9.8, C.glow, .26); this.gear[0].on.push(mesh(1, k)); }
    // 装甲が落ちたあと：むき出しの赤い器官と、めくれた縁
    { const k = gKit(); k.b.add('l', new THREE.SphereGeometry(2.1, 12, 9).scale(1.1, .85, 1.2), xf(0, 2.5, 7.4), 0xb01410); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; k.R([Math.sin(a) * 1.2, 2.6 + Math.cos(a) * .5, 7.4 + Math.cos(a) * 1.2], [Math.sin(a) * 2.7, 1.2 + Math.cos(a) * 1.2, 7.4 + Math.cos(a) * 2.9], .34, .16, i % 2 ? C.flesh : C.meat, 6, KD.skin); } for (const s of S) { k.A(profZ([[4, .2], [4.4, 1.9], [6, 1.1], [7, 1.7], [8, .6]], .4, .08), s * 3, 0, 0, C.pale, 0, 0, -s * .5); for (let i = 0; i < 3; i++) k.L(new THREE.SphereGeometry(.34, 7, 5), s * 1.7, 1.5 + i * .3, 5.2 + i * 1.9, C.hot); } this.gear[0].off.push(mesh(1, k)); }
    // 背部：開く蓋、砲身、排気塔
    { const k = gKit(), a = k.A; for (const x of [-2.3, 0, 2.3]) for (const z of [-1.9, 1.5]) { a(Cyl(1.02, 1.12, 5.4, 10), x, 1.4, z, z > 0 ? C.iron2 : C.iron, .24); a(new THREE.TorusGeometry(1, .2, 5, 10).rotateX(PI / 2), x, 4.04, z + .66, C.pale, .24); k.L(Cyl(.8, .8, .12, 10), x, 3.96, z + .64, 0xff3a1c, .24); } for (const s of S) { a(chb(.9, 4.6, 7.6, .3), s * 3.9, 1.2, 0, C.iron, 0, 0, -s * .08); a(chb(.4, 2.4, 5.6, .2), s * 4.45, 1.4, 0, C.crim, 0, 0, -s * .08); } a(chb(8.4, 1.1, 1, .25), 0, 2.6, -3.9, C.haz); this.gear[1].on.push(mesh(3, k)); }
    { const k = gKit(), a = k.A; a(chb(8.4, .9, 8.4, .3), 0, .3, 4.2, C.iron2); a(chb(6.6, .5, 6.2, .2), 0, .9, 4.2, C.crim); for (const s of S) a(chb(1, .7, 8, .2), s * 2.6, 1.2, 4.2, C.grey); k.L(chb(3, .2, .4, .08), 0, .95, 7.6, C.glow); this.gear[1].on.push(this.hatch = mesh(12, k)); }
    { const k = gKit(), a = k.A; for (const [x, z, h, t] of [[-2.3, -1.9, 2.4, .5], [0, 1.5, 1.6, -.7], [2.3, -1.9, 3.2, .9], [2.3, 1.5, 1.2, .2], [-2.2, 1.6, 2, -1.1]]) { a(Cyl(.86, 1.1, h, 9, true), x, h * .4, z, C.rust, t * .4, 0, t); k.L(new THREE.SphereGeometry(.5, 7, 5), x, .4, z, 0xff5a20); } for (let i = 0; i < 6; i++) a(chb(2.2, .3, 1.4, .12), Math.sin(i * 2.4) * 3.4, .8 + (i % 3) * .7, Math.cos(i * 2.4) * 3.2, i % 2 ? C.iron : C.rust, i, i * 2, i * 1.3); for (const s of S) k.R([s * 3.6, 0, -3], [s * 4.6, 4.4, -1], .3, .1, C.pale, 5); this.gear[1].off.push(mesh(3, k)); }
    // 右前脚：掘削機の外装
    { const k = gKit(), a = k.A; for (const s of S) { a(profZ([[-2.6, -.6], [-2.2, -8.4], [2.2, -8.8], [3, -2], [1.6, .9]], .7, .12), s * 2.3, 0, 0, C.iron); a(profZ([[-1.6, -2], [-1.4, -6.8], [1.2, -7], [1.7, -2.6]], .5, .1), s * 2.8, 0, 0, C.haz); for (let i = 0; i < 3; i++) a(chb(.2, .5, 2.6, .08), s * 3.08, -3 - i * 1.5, 0, C.dark, .6); a(new THREE.OctahedronGeometry(.4, 0), s * 2.8, -.6, 0, C.pale); } a(profZ([[1.8, 1.4], [3.4, -.6], [3.4, -7], [2.2, -8.4], [2, -1]], 4.4, .16), 0, 0, 0, C.iron2); a(chb(3.4, 4, .5, .3), 0, -4.4, 3.5, C.crim, -.03);
      a(profZ([[2, -6.6], [5.2, -8], [6.4, -10.4], [4.4, -10.4], [-1, -8.4], [-1.6, -6.4]], 7, .2), 0, 0, 0, C.iron); for (let i = -2; i < 3; i++) a(new THREE.ConeGeometry(.75, 2.8, 4), i * 1.5, -10, 6.4, C.pale, 2.05); a(chb(7.2, .7, 1, .2), 0, -7.6, 4.4, C.haz, .7); this.gear[2].on.push(mesh(5, k)); }
    { const k = gKit(), a = k.A; a(chb(5.2, 7.4, .9, .5), 0, -4.6, 2.3, C.iron2, -.04); a(chb(3.6, 3, .5, .3), 0, -3.6, 2.9, C.crim, -.04); for (const s of S) { a(chb(.8, 7.6, 4.4, .24), s * 2.3, -4.6, 0, C.iron); a(chb(.3, 1, 4.5, .1), s * 2.75, -6.4, 0, C.haz); } this.gear[2].on.push(mesh(4, k)); }
    { const k = gKit(); for (const s of S) { k.R([s * 1.4, -1, 1], [s * 2.6, -4, 2], .18, .1, C.pale, 5); k.R([s * 1, -2, -1], [s * 2.2, -6, -2.4], .22, .1, C.rust, 5); } k.A(chb(3, 1.2, .3, .2), .6, -7, 2, C.rust, .8, .3, .6); for (let i = 0; i < 4; i++) k.L(new THREE.SphereGeometry(.32, 7, 5), (i % 2 ? 1 : -1) * 1.2, -1.6 - i * 1.6, 1.3, C.hot); this.gear[2].off.push(mesh(5, k)); }
    // 古い軍の識別板。胴の両わきと肩
    { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'), J = '"Zen Kaku Gothic New",sans-serif', E = '"Barlow Condensed",sans-serif', r = seeded(3); q.fillStyle = '#77736c'; q.fillRect(0, 0, 512, 256); q.strokeStyle = '#1b1a1d'; q.lineWidth = 6; q.strokeRect(10, 10, 492, 236); q.fillStyle = '#1b1a1d'; q.font = '900 34px ' + J; q.fillText('旧政府陸軍　機甲研究局', 30, 56); q.font = '800 104px ' + E; q.fillText('GA-07-001', 28, 152, 450); q.font = '700 32px ' + E; q.fillText('GARGAN   SER. 0719-4432-K', 30, 196); q.fillStyle = '#7c1719'; q.fillRect(30, 208, 200, 28); q.fillStyle = '#d8d2c8'; q.font = '700 24px ' + J; q.fillText('機密　第一種', 46, 231); for (let i = 0; i < 90; i++) { q.fillStyle = `rgba(${r() < .6 ? '70,34,22' : '24,22,24'},${r() * .5})`; q.fillRect(r() * 512, r() * 256, r() * 60, r() * 9); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshLambertMaterial({ map: t }), g = new THREE.PlaneGeometry(1, 1); for (const s of S) for (const [x, y, z, w] of [[7.62, 1.5, -1.8, 4.6], [7.35, 4.4, 5.6, 3.4]]) { const p = new THREE.Mesh(g, m); p.scale.set(w, w / 2, 1); p.position.set(s * x, y, z); p.rotation.set(0, s * PI / 2, 0); p.rotation.order = 'ZYX'; p.rotation.z = -s * .14; B[0].add(p); } }
    this.refit();
  }
  // 壊れた印に合わせて、装甲と中身を付け替える。子の画面でも同じ
  refit() { this.fit = this.broke | 0; this.gear.forEach((q, i) => { const k = this.has(i); for (const m of q.on) m.visible = k; for (const m of q.off) m.visible = !k; }); const w = this.D.hits[0]; w[4] = this.has(0) ? 1.75 : 2.9; w[2] = this.has(0) ? 0 : .7; w[3] = this.has(0) ? .3 : -1.4; }
  spawn(x, z, lv, o) { super.spawn(x, z, lv, o); Haz.clear(); this.root.scale.setScalar(1); const D = this.D; this.php = D.parts.map(p => this.maxHp * p.k); this.refit(); this.trek = null; this.wait = 0; this.rest = 0; this.wr = 0; this.dead0 = 0; this.eyeK = 1; this.y = 0; this.dieT = 0; this.gh = null; }
  gait() { if (this.state === 'enter' && this.alive) { const s = this.state; this.state = 'walk'; super.gait(); this.state = s; } else super.gait(); }
  // ---- 音と光 ----
  siren() { Sound.play('gsiren', { vol: .8, pos: this.p, ref: 40 }); const p = this.at(this.bones[3], 0, 5, 1); FX.flashLight?.(p, 420, .4, [4, .5, .3]); FX.pops.add(p, POP.star, 9, .35, [3.4, .5, .3]); this.alarm = .5; }
  blast(p) { Sound.play('boom', { vol: .8, pos: p, ref: 30, rate: .7 }); FX.pops.add(p, POP.puffring, 7, .4, [2.6, 1.3, .8], { ring: 1 }); for (let i = 0; i < 5; i++) FX.puff(p.x, p.y, p.z, [.5, .42, .4], { vx: rand(-3, 3), vy: rand(4, 9), vz: rand(-3, 3), s0: 1.4, s1: 4.5, a: .5, life: 1.3, drag: 2 }); }
  bellow() { Sound.play('groar', { vol: 1 }); Post.shock(this.headP, 16, 1, .5); G.shake(.7); }
  warn(T) { this.blinkT = T; Sound.play('rise', { vol: .8, rate: .7 }); }
  grind(v) { Sound.play('fmetal', { vol: .7 * v, pos: this.p, ref: 30, rate: rand(.6, .85) }); Sound.play('gsteam', { vol: .5 * v, pos: this.p, ref: 26, rate: .8 }); }
  crack(x, z, r) { Duo.fx('tbc', x, z, r); Cracks.add(x, z, r); }
  // 見た目だけの合図。k: 1 警報、2 発射、3 頭の点滅、4 咆哮、5 隙
  sign(k) { if (k === 1) this.siren(); else if (k === 2) this.blast(this.at(this.bones[3], 0, 4, 1)); else if (k === 3) this.warn(2.3); else if (k === 4) this.bellow(); else if (k === 5) this.gap(); }
  gap() { Raid.quiet(() => G.banner('大きな隙!!', '止まっているあいだに撃て')); this.grind(1); }
  // ---- 突進 ----
  rush(n) {
    const a = e0(this), c = this.home0, lame = !this.has(2); let l = clamp(this.dist + 6, 18, lame ? 26 : 38); while (l > 0 && Math.hypot(this.p.x + Math.sin(a) * l - c.x, this.p.z + Math.cos(a) * l - c.z) > 31) l -= 2; if (l < 8) { this.busy = .4; this.cool = .2; return; } this.want = a; const T = (n > 1 || this.phs < 2 ? 2 : 1.5) + (lame ? .3 : 0), x = this.p.x, z = this.p.z; this.po2.crouch = .8; this.grind(1); Sound.play('rise', { vol: .5, rate: .45 }); this.wait = T; for (let i = 0; i < 3; i++) this.q(.2 + i * .5, () => { this.quake(this.spotOf(i % 2), .5); });
    Haz.lane(x, z, a, Math.min(60, l + 26), 15, T, 0, () => { this.po2.crouch = 0; this.yaw = a; this.glide = { x, z, X: x + Math.sin(a) * l, Z: z + Math.cos(a) * l, t: 0, T: lame ? 1.25 : .95 }; this.gh = new Set(); Sound.play('train', { vol: .8, rate: 1.1 }); Sound.play('groar', { vol: .5, rate: 1.5 }); G.shake(.6); });
    this.q(T + (lame ? 1.3 : 1), () => { this.quake(this.spotOf(0), 2); this.quake(this.spotOf(1), 1.4); this.gh = null; if (n > 1) { this.busy = 9; return this.q(.7, () => this.rush(1)); } const r = lame ? 5.4 : 3.8; this.rest = r; this.busy = r + .8; this.po2.low = .72; Duo.fx('tbe', 5); this.gap(); this.q(r, () => { this.po2.low = 0; }); }); function e0(e) { return e.aimA(.25); }
  }
  ram() { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), m = this.dm(this.has(2) ? 46 : 34), on = p => { const x = p.x - this.p.x, z = p.z - this.p.z, l = x * s + z * c, w = x * c - z * s; return l > -18 && l < 27 && Math.abs(w) < 7.6; }; Duo.each((P, hurt, i) => { if (!this.gh.has(i) && P.p.y < 6 && on(P.p)) { this.gh.add(i); hurt(m, this.p); } }); if (Buddy.live && !this.gh.has('m') && on(Buddy.p.p)) { this.gh.add('m'); Buddy.hurt(m * .5); } }
  // ---- 毎フレーム（親） ----
  update(dt) {
    if (!this.root.visible) return; if (this.alive && this.state === 'enter') { this.enter += dt; this.see = true; if (this.trek) { const q = this.trek, m = Math.hypot(q.x - this.p.x, q.z - this.p.z), s = Math.min(m, q.v * dt), f = m || 1; this.v.set((q.x - this.p.x) / f * q.v, 0, (q.z - this.p.z) / f * q.v); this.p.x += (q.x - this.p.x) / f * s; this.p.z += (q.z - this.p.z) / f * s; if (m < .2) { this.trek = null; this.v.set(0, 0, 0); } } this.y = 0; for (const k in this.po) this.po[k] = damp(this.po[k], this.po2[k] || 0, k === 'up' ? 4 : 7, dt); this.look = damp(this.look, 0, 4, dt); this.pose(); return; }
    super.update(dt); if (!this.alive) return; this.rest = this.downT > 0 ? 0 : Math.max(0, (this.rest || 0) - dt); if (this.gh && this.glide) this.ram(); const c = this.home0, r = Math.hypot(this.p.x - c.x, this.p.z - c.z); if (r > 21 && !this.glide && this.rest <= 0 && this.downT <= 0 && this.busy <= 0) { const k = 4 * dt / r; this.p.x -= (this.p.x - c.x) * k; this.p.z -= (this.p.z - c.z) * k; } // 端に寄りすぎたら、真ん中へ戻る
  }
  hop() {} // 隠れた相手のところへ跳ぶ動きは、この巨体では使わない
  begin() { this.state = 'idle'; this.trek = null; this.v.set(0, 0, 0); this.cool = 1.6; this.inv = 0; for (const k in this.po2) this.po2[k] = 0; }
  take(n, part) { const w = part === 'head'; return super.take(n * (w ? (this.has(0) ? 1 : 1.4) * (this.rest > 0 ? 1.35 : 1) : 1), part); }
  smash(p) { super.smash(p); const q = this.at(this.bones[[1, 3, 5][p]], 0, p === 2 ? -5 : 2, p ? 0 : 8); Duo.fx('tbk', p); this.shed(p, q); }
  // 部位が砕ける。破片、火花、煙
  shed(p, q = this.at(this.bones[[1, 3, 5][p]], 0, p === 2 ? -5 : 2, p ? 0 : 8)) { this.refit(); Shards.burst(q, 20, 9, 1.25); Post.shock(q, 9, .9, .35); Sound.play('gfall', { vol: .9, rate: 1.25 }); Sound.play('fclank', { vol: 1, pos: q, ref: 30, rate: .6 }); G.shake(.5); for (let i = 0; i < 34; i++) FX.streak.spark(q, new V3(rand(-12, 12), rand(-2, 14), rand(-12, 12)), rand(.5, 1.5), [4.6, 2.2, .8]); FX.flashLight?.(q, 500, .5, [4, 1.4, .6]); }
  shift() { super.shift(); this.rest = 0; this.gh = null; Shards.burst(this.at(this.bones[0], 0, 4, 4), 12, 10, 1); }
  topple(t) { super.topple(t); this.rest = 0; this.gh = null; this.wait = 0; this.quake(this.p, 2); }
  // ---- 姿勢 ----
  stance(B) {
    const o = this.po, T = G.time, dead = !this.alive, d = dead ? this.wr : 0, sag = this.feet ? this.feet.reduce((s, f) => s + (f.y || 0), 0) * .09 : 0, ph = this.phs, tw = ph > 1 && !dead ? Math.max(0, Math.sin(T * 1.7) * Math.sin(T * 5.3) - .35) : 0, j = tw * Math.sin(T * 47) * .05; // 体力が減ると、ときどき引きつる
    const lame = !this.has(2) && !this.posing ? .8 : 0, sink = clamp(o.low * 8.6 + o.crouch * 3.2 + o.hit * 1.4 - o.up * 2 - Math.min(1.6, sag) + lame + Math.sin(T * 1.05) * .22, -3, 13) * (1 - d) + d * 12.6; B[0].position.set(j * 4, 19 - sink, o.crouch * -1.6 + o.hit * .8); B[0].rotation.set((-o.up * .2 + o.hit * .1 + o.crouch * .07 + o.low * .05 - o.howl * .06) * (1 - d) + d * .06, 0, Math.sin(T * .8) * .012 + (lame ? .045 : 0) + j + d * .13);
    const droop = .44 - o.howl * .62 - o.up * .2 + o.crouch * .12 + o.low * .16; B[1].position.set(0, -1.2, 18.4); B[1].rotation.set(lerp(droop + Math.sin(T * 1.05 + .6) * .02, .2, d), clamp(this.look, -.85, .85) * .62 * (1 - o.low * .8) * (1 - d) + d * .25, Math.sin(T * 1.3) * .02 + j * 2 + d * .22); B[2].position.set(0, -2.3, 3.8); B[2].rotation.x = .1 + Math.max(o.howl * .62, o.up * .3) + Math.sin(T * 1.9) * .025 + d * .3; B[13].position.set(0, .5, 11.7);
    const op = this.has(1) ? o.open : 0; B[3].position.set(0, 5.4 + op * 2.4, 5.6); B[3].rotation.set(-op * .34, 0, this.has(1) ? 0 : .12); B[12].position.set(0, 9 + op * .6, 1.4); B[12].rotation.x = -op * 1.75;
    // 頭の点滅、死んだあとの消灯
    const bl = this.blinkT > 0 ? (Math.sin(T * 34) > 0 ? 1.9 : .35) : 1 + (ph > 1 ? (Math.sin(T * 13) > .6 ? .5 : 0) : 0); this.eyeK = dead ? this.dieT < 1.7 ? (Math.random() < .5 ? .9 : .1) : 0 : bl; B[13].scale.setScalar(Math.max(.001, this.eyeK * (this.has(0) ? 1 : 1.25))); this.limbs(B, sink, !!this.posing);
    if (this.fit !== (this.broke | 0)) { const was = this.fit; this.refit(); if (Duo.guest && this.alive) for (let i = 0; i < 3; i++) if ((this.broke >> i & 1) && !(was >> i & 1)) this.shed(i); }
  }
  pose() { super.pose(); if (!this.posing) this.live(); }
  // 全員の画面で動く、煙、火花、音、体の押し出し
  live() {
    const t = G.time, dt = clamp(t - (this.lv0 ?? t), 0, .06); this.lv0 = t; if (!dt || !this.root.visible) return; Cracks.tick(dt); Shards.tick(dt); this.blinkT = Math.max(0, (this.blinkT || 0) - dt); if (!this.alive) return; const B = this.bones, lo = Lite.on;
    if ((this.smT = (this.smT || 0) - dt) < 0) { this.smT = (this.phs > 1 ? .07 : this.phs ? .13 : .2) * (lo ? 2.4 : 1); const [x, y, z] = pick([[-2.7, 22.4, -4.5], [2.3, 19.4, -6.3], [-.8, 17, -11.4], [2.2, 14.4, -12.6]]), p = this.at(B[0], x, y, z); FX.puff(p.x, p.y, p.z, this.phs > 1 ? [.34, .16, .13] : [.2, .18, .19], { vx: rand(-.6, .6), vy: rand(3, 6), vz: rand(-.6, .6), s0: 1.3, s1: 5 + this.phs, a: .5, life: rand(1.6, 2.6), drag: .7 }); }
    if ((this.spT = (this.spT || 0) - dt) < 0) { this.spT = this.phs > 1 ? .12 : .3; const L = []; if (!this.has(0)) L.push([1, rand(-2, 2), 2.4, rand(5, 9)]); if (!this.has(1)) L.push([3, rand(-3, 3), 1.5, rand(-3, 3)]); if (!this.has(2)) L.push([5, rand(-1.6, 1.6), rand(-7, -1), 1.4]); if (this.phs > 1) L.push([0, rand(-6, 6), rand(-3, 6), rand(-13, 14)]); if (L.length) { const [b, x, y, z] = pick(L), p = this.at(B[b], x, y, z); for (let i = 0; i < (lo ? 2 : 5); i++) FX.streak.spark(p, new V3(rand(-4, 4), rand(0, 6), rand(-4, 4)), rand(.3, .8), [4.4, 2.1, .7]); if (b === 3 || this.phs > 1) FX.puff(p.x, p.y, p.z, [.12, .11, .12], { vy: rand(2, 4), s0: .7, s1: 3, a: .5, life: 1.4, drag: 1 }); if (Math.random() < .2) Sound.play('zap' in Sound.buf ? 'zap' : 'ping', { vol: .3, pos: p, ref: 16, rate: .5 }); } }
    if ((this.snT = (this.snT || 0) - dt) < 0) { this.snT = rand(2.3, 2.6); Sound.play('ghum', { vol: .4 + this.phs * .12, pos: this.p, ref: 30, rate: 1 + this.phs * .1 }); if (Math.random() < .5) Sound.play(pick(['fmetal', 'creak', 'gsteam']), { vol: .45, pos: this.p, ref: 26, rate: rand(.5, .9) }); if (this.phs > 1) { Sound.play('gsiren', { vol: .16, pos: this.p, ref: 40, rate: .8 }); const p = this.at(B[0], pick([-7, 7]), 0, rand(-8, 8)); for (let i = 0; i < 6; i++) FX.puff(p.x, p.y, p.z, [1, .95, .92], { vx: rand(-7, 7), vy: rand(-1, 2), vz: rand(-7, 7), s0: .6, s1: 3.4, a: .3, life: .9, drag: 2.4 }); Sound.play('gsteam', { vol: .5, pos: p, ref: 24 }); } }
    this.shove();
  }
  // 足と、伏せた胴の下に人がめりこまないようにする
  shove() {
    const P = Duo.me; if (!P || P.hp <= 0 || Field.cine) return; const push = (x, z, r) => { const a = P.p.x - x, b = P.p.z - z, l = Math.hypot(a, b) || 1; if (l < r) World.move(P.p, a / l * (r - l) * .5, b / l * (r - l) * .5, .3, 1.7); }; if (P.p.y > 5) return; for (const f of this.feet || []) if (f.y < 1.4) push(f.x, f.z, 3.5);
    if (this.po.low > .55 || !this.alive) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), x = P.p.x - this.p.x, z = P.p.z - this.p.z, l = clamp(x * s + z * c, -13, 20); push(this.p.x + s * l, this.p.z + c * l, l > 16 ? 3.6 : 7.2); }
  }
  land(f) { const o = SURF.sand; SURF.sand = GDUST; super.land(f); SURF.sand = o; const q = new V3(f.x, 0, f.z), near = clamp(1 - Math.hypot(f.x - Duo.me.p.x, f.z - Duo.me.p.z) / 90, .15, 1); Sound.play('gstep', { vol: (f.big ? 1.2 : .9) * near, pos: q, ref: 34, rate: rand(.85, 1.05) }); if (Math.random() < .6) Sound.play('fclank', { vol: .4 * near, pos: q, ref: 26, rate: rand(.45, .7) }); FX.pops.add(q.setY(.25), POP.puffring, f.big ? 13 : 8, .5, [1.2, .9, .8], { ring: 1, flat: 1 }); }
  // ---- 討伐。動きが止まり、灯が消え、崩れ落ちて、そのまま残る ----
  kill() { super.kill(); this.wr = 0; this.dead0 = 0; this.trek = null; this.glide = null; this.state = 'idle'; for (const k in this.po2) this.po2[k] = 0; Field.in && (Field.in.alarm = 0); }
  dying(dt) {
    if (!this.root.visible) return; const t0 = this.dieT, t = this.dieT = t0 + dt, at = (s, f) => { if (t0 < s && t >= s) f(); }; for (const k in this.po) this.po[k] = damp(this.po[k], 0, 3, dt); at(.1, () => { Sound.play('groar', { vol: .7, rate: .6 }); Music.play(null); }); at(1.7, () => { Sound.play('gate', { vol: 1, rate: .5 }); Sound.play('down', { vol: .8 }); }); at(2, () => Sound.play('gfall', { vol: 1, rate: .8 }));
    const k = clamp((t - 2) / 1.5, 0, 1); this.wr = k < 1 ? k * k : 1 - Math.max(0, Math.sin(Math.min(1, (t - 3.5) * 2.4) * Math.PI)) * .03; if (t > 2 && t < 3.6 && Math.random() < .5) { const [b, x, y, z, r] = pick(this.D.hits), q = this.at(this.bones[b], x + rand(-r, r), y + rand(-r, r), z + rand(-r, r)); if (q.y > .5) { FX.explode(q, true); G.shake(.12); } }
    at(3.45, () => { for (const z of [12, 0, -12]) this.quake({ x: this.p.x + Math.sin(this.yaw) * z, z: this.p.z + Math.cos(this.yaw) * z }, 2); this.crack(this.p.x, this.p.z, 15); Shards.burst(this.p.clone().setY(6), 26, 11, 1.4); Sound.play('gstep', { vol: 1.4, rate: .7 }); Sound.play('gfall', { vol: 1 }); G.shake(1); Post.shock(this.p.clone().setY(3), 18, 1, .6); for (let i = 0; i < (Lite.on ? 24 : 60); i++) { const a = rand(6.283), l = rand(6, 14), s = rand(5, 15); FX.puff(this.p.x + Math.cos(a) * l, rand(.3, 2), this.p.z + Math.sin(a) * l, GDUST, { vx: Math.cos(a) * s, vy: rand(.6, 4), vz: Math.sin(a) * s, s0: 2, s1: rand(6, 12), a: .5, life: rand(2, 4.4), drag: 1.5 }); } });
    this.tip.visible = false; if (t > 3.6 && (this.smT = (this.smT || 0) - dt) < 0) { this.smT = .3; const p = this.at(this.bones[0], rand(-5, 5), rand(3, 9), rand(-13, 13)); FX.puff(p.x, p.y, p.z, [.13, .12, .13], { vy: rand(1.4, 3), s0: 1.6, s1: 6, a: .42, life: 2.8, drag: .6 }); } this.pose(); Cracks.tick(dt); Shards.tick(dt);
  }
  hide() { this.alive = false; this.root.visible = false; this.tip.visible = false; Cracks.clear(); Shards.clear(); }
}

// ---- 回収班。倒したあと、制御装置を2人で運び出す。1人は銃を構えて見張る ----
const Retrieve = {
  L: null, K: { top: 0x3c423a, inn: 0x23252a, pants: 0x2e322e, helmet: 0x4a5046, hair: 0x1c1a1e, hs: 'short', skin: 0xd8ac8c, eye: 'narrow' },
  make() {
    if (this.L) return; const b = new Builder(), H = (g, q, c) => b.add('m', g, q, c), v = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .3, .2) });
    H(Box(.15, .1, .07), xf(0, -.05, .095), 0x1a1b1f); H(Cyl(.03, .034, .05, 10), xf(-.05, -.065, .135, 1.57), 0x34363a); H(Cyl(.03, .034, .05, 10), xf(.05, -.065, .135, 1.57), 0x34363a); H(Box(.19, .06, .05), xf(0, .022, .1), 0x141518); const mask = b.geometry('m', 1);
    this.L = [0, 1, 2].map(i => { const q = new Person('gvtcrew', this.K, true), h = q.bones[BONE.head], m = new THREE.Mesh(mask, Toon.mat({}, { key: 'umb' })), e = new THREE.Mesh(Box(.15, .018, .01), v); for (const o of [m, e]) { o.position.set(0, .148, .02); o.scale.setScalar(1.3); h.add(o); } e.position.set(0, .178, .186); if (i === 2) { const gm = mateGun('rifle'), A = gm.attributes.color; for (let i = 0; i < A.count; i++) { const k = Math.min(A.getX(i), A.getY(i), A.getZ(i)); A.setXYZ(i, k, k, k); } q.gunM = new THREE.Mesh(gm, Toon.mat({}, { key: 'umb' })); q.bones[BONE.gun].add(q.gunM); q.hands = Retrieve.guard; } else q.hands = Retrieve.carry; q.wake(); q.root.visible = false; G.scene.add(q.root); return q; });
    // 制御装置：黒い箱に、配線の切れ端と赤い表示
    const y = new Yard(0, 0); y.box('metal', .62, .5, 1.05, 0x2a2a30); y.box('metal', .68, .08, 1.12, 0x8c2620, 0, .2, 0); y.box('metal', .68, .08, 1.12, 0x5c5c62, 0, -.2, 0); for (const s of [-1, 1]) y.bar('metal', [s * .3, .05, -.95], [s * .3, .05, .95], .045, 0x86857f); for (let i = 0; i < 6; i++) y.pipe('metal', [-.22 + i * .09, .24, (i % 3 - 1) * .3], [-.3 + i * .12, .44 + (i % 2) * .12, (i % 3 - 1) * .3 + .16], .02, i % 2 ? 0x8c2620 : 0x1c1c21, 5);
    const g = this.box = y.group(true); for (const c of g.children) c.matrixAutoUpdate = true; this.eye = new THREE.Mesh(Box(.7, .12, .34), new THREE.MeshBasicMaterial()); this.eye.position.set(0, .02, .1); g.add(this.eye); g.visible = false; G.scene.add(g);
  },
  carry(r, l) { r.set(-.24, -.06, .16); l.set(.24, -.06, .16); }, guard(r, l) { r.set(-.12, .14, .2); l.set(.06, .16, .42); },
  // u: 記録の画面が出てからの秒数。B: 倒れた体の位置と向き。out: 消去が終わった
  tick(u, B, dt) {
    this.make(); const S = 1.25, T = 5.6, z = Math.min(u, T) * S, go = u < T, A = [[15.7, 14.2], [15.7, 12.2], [17.9, 11.4]], yaw = Math.atan2(B.s, B.c);
    this.L.forEach((q, i) => { const x = A[i][0] + Math.min(u, T) * (i > 1 ? .28 : .36), w = A[i][1] + z, a = i === 2 && u > 9.4 ? 2.6 : 0; q.p.set(B.x + x * B.c + w * B.s, 0, B.z - x * B.s + w * B.c); q.walk = damp(q.walk, go ? S : 0, 8, dt); q.phase += (go ? S * dt : 0) * 6.2832 / Gait.cycle(Math.max(.5, q.walk)); q.yaw = i === 2 ? damp(q.yaw - yaw, a, 5, dt) + yaw : yaw; q.root.visible = true; q.pose(); q.paint?.(false); });
    const w = 13.2 + z, x = 15.7 + Math.min(u, T) * .36, b = this.box, k = u < 9 ? 1 : u < 11.4 ? +(Math.sin(u * 34) > 0) : 0; b.visible = true; b.position.set(B.x + x * B.c + w * B.s, .86 + (go ? Math.sin(u * 9) * .015 : 0), B.z - x * B.s + w * B.c); b.rotation.y = yaw; this.eye.material.color.setRGB(.05 + 4 * k, .03 + .35 * k, .03 + .2 * k);
  },
  hide() { if (!this.L || !this.box.visible) return; for (const q of this.L) q.root.visible = false; this.box.visible = false; },
};

// ---- 登場と討伐の演出、無線。座標は戦場の真ん中から。討伐のカメラだけは、倒れた体から戦場の真ん中への向きを +z とする ----
// shots: [始まり, 終わり, カメラの位置と行き先, 見る所と行き先, 画角]、at: [秒, すること]
SHOW.gargan = {
  sfx: ['gstep', 'groar', 'gsiren', 'gsteam', 'ghum', 'gfall'], // 戦いの途中で止まらないよう、読み込みの間に作っておく
  intro: {
    T: 18.6, from: [0, -82], to: [0, -22],
    shots: [
      [0, 2.7, [3.4, 1.5, 86], [1.6, 2.2, 79], [0, 6.4, 60], [0, 5.4, 60], 52], [2.7, 5, [-6.4, 1.1, 42], [-5, 1.5, 40], [0, 2.4, 58], [0, 1.7, 48], 46], [5, 7, [12, 3, 54], [8, 5, 51], [-16, 8, -20], [-4, 9, -30], 62], [7, 8.3, [-1.6, .6, 50], [-1.4, .6, 49.6], [0, 5.6, -40], null, 40],
      [8.3, 10.6, [20, 5, 2], [15, 6, -2], [3, 26, -62], [0, 12, -62], 62], [10.6, 12.6, [15, 1.6, -34], [16, 2, -31], [-2, 9, -60], [-2, 14, -44], 60], [12.6, 15.2, [-7, 1.4, 14], [-9, 1.8, 17], [0, 17, -30], [0, 21, -20], 64], [15.2, 18.6, [36, 12, 26], [27, 9, 31], [0, 18, -24], [0, 17, -22], 54],
    ],
    begin({ F, P }) { Radio.clear(); F.lamps = F.gate = F.down = F.wreck = F.alarm = 0; Music.play(null); Sound.play('ghum', { vol: .8 }); const i = Math.max(0, Coop.no); P.p.x = F.X + [0, -2.4, 2.4][i % 3]; P.p.z = F.Z + 73; P.p.y = 0; P.yaw = 0; P.pitch = 0; },
    at: [
      [.5, () => { Sound.play('gate', { vol: 1, rate: .55 }); Sound.play('fmetal', { vol: .7, rate: .5 }); G.shake(.25); }], [1.1, () => Raid.quiet(() => Radio.push('gvt', 'こちら第七重工区封鎖部隊。対象の反応を確認した。', 2))], [2.5, () => { Sound.play('gate', { vol: .8, rate: .8 }); G.shake(.3); }],
      [5.1, () => { Sound.play('lamp', { vol: .7, rate: .6 }); Sound.play('gsiren', { vol: .35, rate: .8 }); }], [5.8, () => Sound.play('gsiren', { vol: .45, rate: .8 })], [6.3, () => Raid.quiet(() => Radio.push('gvt', '識別コード照合……一致しない。いや、待て。これは……。', 2))],
      [7.1, () => { Sound.play('gstep', { vol: .5, rate: .6 }); G.shake(.3); }], [7.8, () => { Sound.play('gstep', { vol: .8, rate: .65 }); G.shake(.42); }], [8.4, ({ F }) => { Sound.play('gfall', { vol: 1, rate: .9 }); G.shake(.6); for (let i = 0; i < 14; i++) FX.puff(F.X + rand(-12, 12), rand(1, 24), F.Z - 63, GDUST, { vx: rand(-3, 3), vy: rand(1, 5), vz: rand(3, 9), s0: 3, s1: 12, a: .5, life: 3, drag: .8 }); }],
      [9.6, ({ F }) => { Sound.play('gstep', { vol: 1.2, rate: .6 }); G.shake(.8); for (let i = 0; i < 26; i++) FX.puff(F.X + rand(-15, 15), rand(.4, 5), F.Z + rand(-60, -48), GDUST, { vx: rand(-5, 5), vy: rand(1, 6), vz: rand(3, 14), s0: 3, s1: 13, a: .5, life: 3.4, drag: 1 }); }], [9.3, ({ e, F, host }) => { if (host) e.trek = { x: F.X, z: F.Z - 22, v: 10.4 }; }],
      [15.4, ({ e, host }) => { if (host) { e.po2.crouch = .5; e.po2.up = .3; } }], [15.7, ({ e, host }) => { if (host) { e.po2.crouch = 0; e.po2.howl = 1; } Music.play('gargan'); e.bellow(); Post.burst(.8); }], [16, ({ e }) => Taboo.caption(e)], [18, ({ e, host }) => { if (host) for (const k in e.po2) e.po2[k] = 0; }],
    ],
    tick({ F, e, t, P }, dt) {
      e.root.scale.setScalar(t < 8.8 ? .001 : 1); // 壁が崩れるまでは、姿を見せない
      F.gate = clamp((t - .5) / 2, 0, 1); F.lamps = clamp((t - 5) / 1.5, 0, 1); F.down = clamp((t - 8.3) / 1.9, 0, 1); F.wreck = clamp((t - 9) / 1.1, 0, 1); F.alarm = t > 5 ? .5 : 0; if (t > 7 && t < 8.3) G.shake(.02);
      const z = lerp(73, 46, clamp(t / 5, 0, 1)); P.p.z = F.Z + z; P.p.y = 0; P.v.set(0, 0, t < 5 ? -5.4 : 0); P.yaw = P.pitch = 0;
    },
    end({ F, P }) { Titan.now?.root.scale.setScalar(1); F.gate = t0(F); F.lamps = 1; F.down = F.wreck = 1; P.p.z = F.Z + 46; P.p.y = 0; P.v.set(0, 0, 0); P.yaw = 0; P.pitch = .06; if (Music.want !== 'gargan') Music.play('gargan'); function t0() { Sound.play('gate', { vol: .9, rate: .6 }); return 0; } },
  },
  // t: 戦いが始まってからの秒数、hp: 体力の割合、over: 体力がこれより多い間だけ
  radio: [
    { hp: .1, s: '封鎖部隊、撤収を始める！　崩れるぞ、全員、線の外まで下がれ！' }, { hp: .2, s: '干渉の発信元をたどれない。近づくたびに、向こうから切られている……。' }, { hp: .46, s: '同じ症状の機体が、ほかにもある。……いまのは忘れてくれ。' }, { hp: .56, s: '上から指示が来た。この件は記録に残すな、と。……まだ何も報告していないのに。' },
    { t: 3, s: '全隊員に告ぐ。対象は旧政府軍の極秘開発兵器だ。', over: .5 }, { t: 14, s: '正面からの交戦は危険だ。距離を取れ！', over: .5 }, { t: 34, s: '解体済みのはずだ。書類の上では、とっくに。', over: .4 }, { t: 60, s: 'こちらの停止命令を受けつけない。別の誰かの命令だけを聞いている。', over: .25 },
  ],
  outro: {
    T: 23.4, on: .9, clear: [5.2, 10.6], data: [11, 23.4],
    shots: [[0, 1.9, [5, 13, 41], [3.4, 14, 37], [0, 17, 6], [0, 17, 6], 44], [1.9, 5, [-23, 4, 33], [-19, 6, 35], [0, 15, 0], [0, 6, 0], 60], [5, 11, [22, 6, 32], [30, 15, 30], [0, 6, 0], [0, 5, 0], 56], [11, 23.4, [16.4, 1.9, 27.4], [15.6, 2.2, 27], [9.6, 4.4, 4], [9.8, 3.6, 4], 52, 1]],
    at: [[5.2, () => { Sound.play('grand', { vol: .9 }); Post.burst(.8); }], [7.6, () => Raid.quiet(() => Radio.push('gvt', '……対象、沈黙。回収班を前へ出す。', 2))], [11, () => { Sound.play('lkOn', { vol: .4 }); Raid.quiet(() => Radio.push('gvt', '制御装置を確保した。記録を読み出す。', 2)); }], [20.2, () => { Sound.play('gsiren', { vol: .4, rate: 1.2 }); Raid.quiet(() => Radio.push('gvt', '待て、消えていく。外から消されている！　回線を切れ！', 3)); }]],
    ready() { Retrieve.make(); }, tick({ j, t }, dt) { if (t >= 10.9) Retrieve.tick(t - 11, j.base, dt); }, end() { Retrieve.hide(); },
    // 回収した制御装置に残っていた記録。[秒, 文]。消去は、そのあとすぐに始まる
    lines: [[.9, 'EXTERNAL ACCESS DETECTED'], [2, 'ACCESS SOURCE : UNIDENTIFIED'], [2.9, 'AUTHORIZATION : OVERRIDDEN'], [3.8, 'COMMAND LOG : CORRUPTED'], [4.7, 'ORIGINAL OWNER : [REDACTED]'], [6.4, '接続は、まだ続いている。']], wipe: 9,
  },
};
