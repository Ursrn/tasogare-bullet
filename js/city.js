// 街全体の配置：道路、6つの地区、建物の並び。部品の作り方は world.js
// 地区は DISTRICTS に範囲と特徴を持ち、City.lots の区画ごとに組み立て関数を呼ぶ
const DISTRICTS = [
  { id: 'central', name: '中央繁華街', en: 'CENTRAL', x0: -78, z0: -62, x1: 80, z1: 86, foes: 4, danger: 2 },
  { id: 'station', name: '駅前地区', en: 'STATION', x0: -78, z0: -168, x1: 80, z1: -62, foes: 4, danger: 2 },
  { id: 'old', name: '旧市街', en: 'OLD TOWN', x0: -208, z0: -62, x1: -78, z1: 86, foes: 3, danger: 1 },
  { id: 'home', name: '住宅地区', en: 'RESIDENTIAL', x0: -208, z0: -168, x1: -78, z1: -62, foes: 3, danger: 1 },
  { id: 'works', name: '工業地区', en: 'INDUSTRIAL', x0: 80, z0: -168, x1: 208, z1: 25, foes: 5, danger: 3 },
  { id: 'bay', name: '臨海地区', en: 'WATERFRONT', x0: -208, z0: 25, x1: 208, z1: 146, foes: 5, danger: 3 },
];
const districtAt = (x, z) => DISTRICTS.find(d => x >= d.x0 && x < d.x1 && z >= d.z0 && z < d.z1) || DISTRICTS[0];
// 道路：中心の位置と幅。a-b は長さ方向の範囲
const ROADS = {
  v: [{ c: -146, w: 8, a: -168, b: 135 }, { c: -78, w: 11, a: -168, b: 135 }, { c: 5.25, w: 12, a: -106, b: -36 }, { c: 5.25, w: 12, a: 30.5, b: 135 }, { c: 80, w: 11, a: -168, b: 135 }, { c: 148, w: 12, a: -168, b: 135 }],
  h: [{ c: -112, w: 11, a: -208, b: 208 }, { c: -62, w: 15, a: -208, b: 208 }, { c: 25.25, w: 10.5, a: -208, b: -36 }, { c: 25.25, w: 10.5, a: 36, b: 208 }, { c: 86, w: 11, a: -208, b: 208 }, { c: 130, w: 10, a: -208, b: 208 }],
};
const FACE = { n: [0, -1, Math.PI], s: [0, 1, 0], w: [-1, 0, -Math.PI / 2], e: [1, 0, Math.PI / 2] };
const City = {
  vents: [[2, -48], [8, -80], [-30, -60], [40, -64], [-62, 24], [58, 27], [4, 60], [-80, -10], [78, 40]],
  build(W, r) {
    this.W = W; this.r = r; const t = W.touch; this.prefabs(W); this.prefabs2(W); this.initHoles(W); this.fugyoPits(W); W.b.far = true; this.ground(W); this.roads(W, r);
    for (const l of this.lots()) l[1].call(this, W, r, l[0]);
    this.bridge(W, -44, -72.4, -51.6, 1, -1); this.bridge(W, -30, 122.6, 137.6, -1, 1); this.bridge(W, 62, 78.4, 93.6, -1, -1); this.subway(W, r); W.b.far = true; this.viaduct(W, r); W.b.far = true; this.shore(W, r); this.gates(W, r); this.edges(W, r); this.yami(W); this.kyoku(W); this.slumParts(); this.underParts(); this.ruinParts(); this.sealParts(); this.wardParts(); this.fugyo(W); this.fgate(W, 518.8, 25.25, -1, 6); this.fgate(W, -392.9, 86, 1, 4.6, 1); W.b.far = false;
  },
  // 区画と、その組み立て方
  lots() {
    return [
      [[-72.5, -54.5, -.75, 20], this.centralWest], [[11.25, -54.5, 74.5, 20], this.centralEast],
      [[-72.5, 30.5, -.75, 80.5], this.centralSW], [[11.25, 30.5, 74.5, 80.5], this.centralSE],
      [[-72.5, -168, -.75, -117.5], this.stationPlaza], [[11.25, -168, 74.5, -117.5], this.station], [[-72.5, -106.5, -.75, -69.5], this.stationSouthW], [[11.25, -106.5, 74.5, -69.5], this.stationSouthE],
      [[-142, -54.5, -83.5, 20], this.arcade], [[-208, -54.5, -150, 20], this.oldWest], [[-208, 30.5, -150, 80.5], this.oldPark], [[-142, 30.5, -83.5, 80.5], this.oldRuin],
      [[-208, -168, -150, -117.5], this.homesNW], [[-142, -168, -83.5, -117.5], this.danchiNE], [[-208, -106.5, -150, -69.5], this.school], [[-142, -106.5, -83.5, -69.5], this.homesSE],
      [[85.5, -168, 142, -117.5], this.freight], [[154, -168, 208, -117.5], this.factoryNE], [[85.5, -106.5, 142, -69.5], this.sheds], [[154, -106.5, 208, -69.5], this.tanks], [[85.5, -54.5, 142, 20], this.plant1], [[154, -54.5, 208, 20], this.containers],
      [[85.5, 30.5, 142, 80.5], this.wareEast], [[154, 30.5, 208, 80.5], this.wareFar], [[-208, 91.5, -150, 125], this.shoreW], [[-142, 91.5, -83.5, 125], this.shoreW], [[-72.5, 91.5, -.75, 125], this.shoreMid], [[11.25, 91.5, 74.5, 125], this.shoreMid], [[85.5, 91.5, 142, 125], this.port], [[154, 91.5, 208, 125], this.port],
    ];
  },

  // ---- 何度も使う部品 ----
  prefabs(W) {
    const P = (n, r, c, f) => W.prefab(n, r, c, f), B = (b, m, x, y, z, w, h, d, c = 0xffffff, ry = 0) => b.add(m, Box(w, h, d), xf(x, y, z, 0, ry), c);
    // 店構え（幅5m、正面は +Z）
    const frame = b => { B(b, 'metal', 0, 3.05, .1, 5, .16, .3, 0x1c1a22); B(b, 'plaster', -2.42, 1.5, .08, .3, 3, .22, 0x55525c); B(b, 'metal', 0, .16, .06, 4.5, .32, .14, 0x26242c); };
    P('bayA', 86, 220, b => { frame(b); b.add('*shop', Box(4.6, 2.6, .04), xf(0, 1.62, .02)); for (let k = 0; k < 4; k++) B(b, 'metal', -2.25 + k * 1.5, 1.62, .07, .06, 2.6, .08, 0x1a181f); B(b, 'metal', 0, 2.35, .07, 4.5, .05, .08, 0x1a181f); B(b, 'metal', .6, 1.15, .11, .03, .5, .04, 0xd8d8dc); });
    P('bayB', 86, 120, b => { frame(b); b.add('*corr', Box(4.6, 2.6, .05), xf(0, 1.62, .03)); B(b, 'metal', 0, .36, .07, 4.5, .06, .04, 0x3a3a42); B(b, 'metal', 1.9, 1.1, .1, .22, .34, .08, 0x8b8d95); });
    P('bayC', 86, 120, b => { frame(b); B(b, 'glass', 0, 1.62, .02, 4.6, 2.6, .04, 0x20242e); for (let k = 0; k < 3; k++) B(b, 'metal', -2.25 + k * 2.25, 1.62, .06, .07, 2.6, .08, 0x8b8d95); B(b, 'lit', 0, 2.8, .1, 3.8, .04, .05, 0xffd9b0); });
    // 居酒屋：のれん、ちょうちん、格子
    P('bayD', 86, 140, b => { frame(b); b.add('*shop', Box(4.6, 2.6, .04), xf(0, 1.62, .02)); for (let k = 0; k < 15; k++) B(b, 'wood', -2.2 + k * .16, 1.3, .08, .05, 1.9, .06, 0x5a3626); B(b, 'wood', 0, 2.55, .12, 4.6, .12, .12, 0x4a2a1e); for (let k = 0; k < 4; k++) b.add('*cloth', Box(.5, .62, .02), xf(.45 + k * .52, 2.2, .2)); for (const x of [-2, 2.2]) { b.add('lit', new THREE.SphereGeometry(.19, 10, 8), xf(x, 2.25, .5, 0, 0, 0, 1, 1.35, 1), 0xff5a34); B(b, 'metal', x, 2.62, .3, .03, .03, .5, 0x1a181f); } });
    P('awn', 80, 90, b => { for (let k = 0; k < 8; k++) (k % 2 ? B(b, 'cloth', -2 + k * .57, 2.86, .55, .57, .05, 1, 0xe9e4e0) : b.add('*cloth', Box(.57, .05, 1), xf(-2 + k * .57, 2.86, .55))); for (const x of [-2.1, 2.1]) B(b, 'metal', x, 2.7, .5, .03, .03, .95, 0x33323a); });
    P('lamp', 120, 90, b => { const h = 5.4; b.add('metal', Cyl(.05, .085, h, 8), xf(0, h / 2, 0), 0x26252d); b.add('metal', Cyl(.13, .16, .5, 8), xf(0, .25, 0), 0x26252d); b.add('metal', limb([0, h - .1, 0], [0, h + .15, 1.5], .035, .034, 6), null, 0x26252d); B(b, 'metal', 0, h + .17, 1.6, .26, .08, .8, 0x26252d); B(b, 'lit', 0, h + .12, 1.6, .2, .03, .7, 0xffe0b0); });
    P('tree', 95, 70, b => { const r = seeded(9), h = 5.4; B(b, 'metal', 0, .03, 0, 1.4, .05, 1.4, 0x2a2a30); b.add('wood', limb([0, 0, 0], [.12, h * .6, .05], .15, .09, 8), null, 0x6d5a4a); for (let i = 0; i < 5; i++) { const t = i * 1.257, l = .9 + r() * .7, Y = h * (.7 + r() * .25), e = [Math.cos(t) * l, Y, Math.sin(t) * l]; b.add('wood', limb([.1, h * (.45 + i * .02), .04], e, .055, .025, 5), null, 0x6d5a4a); W.leaves(e[0], Y + .2, e[2], 1.05, .8, 1.05, 80, r, .28, true); } W.leaves(0, h, 0, 1.15, .85, 1.15, 90, r, .28, true); });
    const car = (n, cap, f, sol) => P(n, 95, cap, f);
    car('car', 44, b => this.carGeo(b, 1.43, 0)); car('taxi', 14, b => { this.carGeo(b, 1.43, 0); b.add('lit', rbox(.5, .15, .18, .03), xf(0, 1.53, -.1), 0xffd070); });
    car('van', 24, b => this.vanGeo(b));
    P('vend', 80, 40, b => { b.add('*metal', rbox(1, 1.86, .74, .03), xf(0, .95, 0)); B(b, 'shop', 0, 1.27, .375, .8, .95, .02); B(b, 'lit', 0, 1.8, .375, .8, .1, .02, 0xe8f4ff); B(b, 'metal', 0, .4, .375, .6, .22, .02, 0x111115); });
    P('ac', 70, 160, b => { B(b, 'metal', 0, 0, .18, .86, .62, .34, 0xc9cad0); b.add('metal', Cyl(.24, .24, .02, 14).rotateX(Math.PI / 2), xf(-.1, 0, .36), 0x4a4a54); for (const x of [-.32, .32]) B(b, 'metal', x, -.36, .16, .05, .1, .36, 0x5a5a62); B(b, 'metal', .5, -.7, .05, .05, 1.6, .05, 0xb9bac0); });
    P('tank', 130, 60, b => { b.add('metal', Cyl(1, 1, 1.7, 16), xf(0, 1.9, 0), 0xa9b4c0); b.add('metal', new THREE.ConeGeometry(1.05, .4, 16), xf(0, 2.95, 0), 0x8f98a6); for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) B(b, 'metal', x, .5, z, .1, 1.1, .1, 0x3a3a44); });
    P('unit', 120, 90, b => { B(b, 'metal', 0, .5, 0, 1.6, 1, 1.2, 0x9b9da4); b.add('metal', Cyl(.4, .4, .06, 14), xf(0, 1.02, 0), 0x2a2a30); B(b, 'metal', 1.5, .3, .1, 1.2, .5, .5, 0x85878f); });
    P('pole', 120, 60, b => { b.add('concrete', Cyl(.1, .16, 8.6, 10), xf(0, 4.3, 0), 0x9a98a0); for (const y of [7.3, 8.1]) B(b, 'metal', 0, y, 0, 1.8, .09, .09, 0x55555f); b.add('metal', Cyl(.24, .24, .7, 12), xf(.36, 6.4, 0), 0x8a8c96); B(b, 'metal', .15, 6.4, 0, .3, .06, .06, 0x55555f); for (let i = 0; i < 6; i++) B(b, 'metal', 0, 2.4 + i * .5, 0, .5, .03, .03, 0x55555f); B(b, 'lit', 0, 4.9, .45, .14, .06, .34, 0xfff0d0); B(b, 'metal', 0, 4.97, .3, .16, .06, .7, 0x55555f); B(b, 'cloth', 0, 1.4, 0, .34, .9, .34, 0xf0c030); });
    P('bin', 60, 60, b => { b.add('metal', Cyl(.27, .22, .72, 12), xf(0, .36, 0), 0x4a6a78); b.add('metal', Cyl(.29, .29, .06, 12), xf(0, .75, 0), 0x3a5460); b.add('cloth', new THREE.SphereGeometry(.28, 8, 6), xf(.52, .2, .1, 0, 0, 0, 1, .8, 1), 0x24222e); b.add('cloth', new THREE.SphereGeometry(.24, 8, 6), xf(.5, .17, -.36, 0, 0, 0, 1, .8, 1), 0xd8dce4); });
    P('beer', 60, 40, b => { for (const [x, y, z, c] of [[0, 0, 0, 0xf2c230], [0, .32, .02, 0xd23a34], [.46, 0, .03, 0xf2c230], [.45, .32, 0, 0xf2c230], [.02, .64, 0, 0x2f66b0]]) { B(b, 'wood', x, y + .15, z, .42, .28, .34, c); B(b, 'wood', x, y + .15, z, .435, .05, .355, 0x3a2a24); } });
    P('crate', 65, 70, b => { const c = 0xb08a62, d = 0x8a6a48; B(b, 'wood', 0, .5, 0, .94, .94, .94, c); for (const a of [-.455, .455]) for (const e of [-.455, .455]) { B(b, 'wood', a, .5, e, .09, 1, .09, d); B(b, 'wood', 0, .5 + a, e, 1, .09, .09, d); B(b, 'wood', a, .5 + e, 0, .09, .09, 1, d); } });
    P('bike', 60, 50, b => { for (const z of [-.5, .5]) b.add('metal', new THREE.TorusGeometry(.3, .022, 5, 18).rotateY(Math.PI / 2), xf(0, .32, z), 0x1c1b22); const A = (a, c, q = 0) => b.add(q ? 'metal' : '*metal', limb(a, c, .018, .017, 5), null, 0x8a8c96); A([0, .32, -.5], [0, .78, -.42], 1); A([0, .34, 0], [0, .7, -.36]); A([0, .34, 0], [0, .78, .2]); A([0, .7, -.36], [0, .74, .16]); A([0, .34, 0], [0, .32, .5]); A([-.24, .95, -.36], [.24, .95, -.36], 1); A([0, .72, -.4], [0, .95, -.36], 1); B(b, 'cloth', 0, .83, .22, .13, .06, .26, 0x1c1b22); B(b, 'metal', 0, .82, -.62, .34, .22, .26, 0x9a9ca6); });
    P('cone', 55, 60, b => { b.add('cloth', Cyl(.03, .17, .6, 10), xf(0, .32, 0), 0xff5a26); B(b, 'cloth', 0, .03, 0, .4, .04, .4, 0xff5a26); b.add('lit', Cyl(.088, .115, .1, 10, true), xf(0, .36, 0), 0x6a6a70); });
    P('signal', 110, 40, b => { b.add('metal', Cyl(.08, .11, 5.6, 8), xf(0, 2.8, 0), 0x6d7078); b.add('metal', limb([0, 5.4, 0], [0, 5.6, 3.4], .05, .049, 6), null, 0x6d7078); B(b, 'metal', 0, 5.5, 3.1, 1.3, .44, .22, 0x2a2a32); for (const [x, c] of [[-.4, 0x20e0a0], [0, 0x2a2410], [.4, 0x2a1014]]) for (const s of [-1, 1]) b.add('lit', Cyl(.14, .14, .02, 14).rotateX(Math.PI / 2), xf(x * s, 5.5, 3.1 + s * .12), c); B(b, 'metal', .14, 2.6, 0, .22, .5, .3, 0x2a2a32); B(b, 'lit', .26, 2.72, 0, .02, .16, .18, 0xff3038); });
    P('bench', 65, 40, b => { for (let i = 0; i < 3; i++) B(b, 'wood', 0, .44, -.15 + i * .15, 1.7, .04, .12, 0x9a7355); B(b, 'wood', 0, .74, -.24, 1.7, .22, .04, 0x9a7355); for (const x of [-.7, .7]) { B(b, 'metal', x, .22, 0, .05, .44, .4, 0x2a2932); B(b, 'metal', x, .6, -.25, .05, .5, .04, 0x2a2932); } });
    P('rail', 70, 160, b => { for (const x of [-1.2, 1.2]) b.add('metal', Cyl(.045, .045, .82, 8), xf(x, .41, 0), 0xe6e4ea); for (const y of [.42, .76]) B(b, 'metal', 0, y, 0, 2.42, .06, .05, 0xe6e4ea); });
    P('plant', 65, 50, b => { const r = seeded(4); B(b, 'concrete', 0, .26, 0, 2.4, .52, .8, 0x8f8d94); B(b, 'concrete', 0, .52, 0, 2.5, .07, .9, 0xb0aeb4); B(b, 'lit', 0, .06, 0, 2.3, .03, .83, 0xffca90); W.leaves(0, .8, 0, 1.12, .3, .34, 170, r, .11); });
    P('stairs', 90, 40, b => { // 雑居ビルの外階段（2階分）
      for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) B(b, 'metal', (f ? 1 : -1) * (1.4 - i * .32), .3 + i * .33 + f * 3.1, .55, .34, .05, .9, 0x6a4a3a); for (const y of [3.1, 6.2]) B(b, 'metal', 0, y, .55, 4, .06, 1, 0x5a4034); for (const x of [-2, 2]) for (const z of [.12, 1]) B(b, 'metal', x, 3.3, z, .07, 6.6, .07, 0x5a4034); for (const y of [4.1, 7.1]) B(b, 'metal', 0, y, 1.03, 4, .05, .04, 0x5a4034); for (let i = 0; i < 11; i++) B(b, 'metal', -1.9 + i * .38, 6.65, 1.03, .03, .9, .03, 0x5a4034); });
    P('bill', 170, 40, b => { for (const x of [-2.4, 0, 2.4]) { B(b, 'metal', x, 1.8, -.35, .12, 3.6, .12, 0x33323a); } B(b, 'metal', 0, 2.6, 0, 6.2, 3.3, .2, 0x17161c); for (const x of [-2, 0, 2]) { B(b, 'metal', x, 4.45, .45, .05, .05, .9, 0x33323a); B(b, 'lit', x, 4.4, .85, .5, .06, .14, 0xfff0d0); } });
    P('lantern', 75, 120, b => { b.add('lit', new THREE.SphereGeometry(.17, 10, 8), xf(0, 0, 0, 0, 0, 0, 1, 1.25, 1), 0xff6038); b.add('metal', Cyl(.08, .08, .05, 8), xf(0, .22, 0), 0x1c1a22); b.add('metal', Cyl(.08, .08, .05, 8), xf(0, -.22, 0), 0x1c1a22); });
    P('door', 65, 120, b => { B(b, 'metal', 0, 1.05, .04, 1, 2.1, .08, 0x6d7480); B(b, 'metal', 0, 2.14, .06, 1.2, .1, .14, 0x33323a); B(b, 'metal', .36, 1.02, .1, .05, .16, .05, 0xd0d0d8); B(b, 'lit', 0, 2.42, .14, .3, .1, .14, 0xffe2b0); });
    P('win', 70, 160, b => { B(b, 'glass', 0, 0, .03, 1.5, 1.1, .05, 0x2a3040); B(b, 'metal', 0, -.58, .08, 1.7, .07, .18, 0xb9bac0); B(b, 'metal', 0, 0, .06, .05, 1.1, .06, 0xb9bac0); });
  },
  carGeo(b) {
    const A = (m, g, q, k) => b.add(m, g, q, k), dk = 0x141318;
    A('*metal', prof([[-2.15, .4], [-2.17, .74], [-2.05, .86], [-1.55, .92], [-1.0, 1.36], [-.7, 1.43], [.1, 1.43], [.45, 1.36], [1.12, .93], [1.9, .8], [2.12, .66], [2.14, .4], [1.74, .34], [1.68, .54], [1.52, .68], [1.26, .68], [1.08, .54], [1.02, .3], [-1.02, .3], [-1.08, .54], [-1.26, .68], [-1.52, .68], [-1.68, .54], [-1.74, .34]], 1.76, .09));
    for (const s of [-1, 1]) { A('glass', prof([[-1.2, .95], [-.92, 1.3], [-.66, 1.36], [-.28, 1.36], [-.28, .95]], .02, .003), xf(s * .88, 0, 0), 0x1c2028); A('glass', prof([[-.2, .95], [-.2, 1.36], [.1, 1.36], [.38, 1.3], [.94, .95]], .02, .003), xf(s * .88, 0, 0), 0x1c2028); A('*metal', Box(.1, .12, .2), xf(s * .97, .98, -.72)); for (const w of [-1.4, 1.38]) { A('cloth', Cyl(.325, .325, .22, 14).rotateZ(Math.PI / 2), xf(s * .78, .325, w), 0x18171a); A('metal', Cyl(.22, .22, .232, 8).rotateZ(Math.PI / 2), xf(s * .78, .325, w), 0xb9bcc4); } A('lit', Box(.42, .1, .06), xf(s * .62, .68, -2.1), 0xeaf2ff); A('lit', Box(.5, .09, .05), xf(s * .58, .76, 2.15), 0xa00010); }
    A('glass', Box(1.5, .02, .78), xf(0, 1.158, -.79, -.575), 0x1c2028); A('glass', Box(1.5, .02, .68), xf(0, 1.155, 1.28, .68), 0x1c2028); A('metal', Box(1, .16, .05), xf(0, .5, -2.13), dk); A('metal', Box(.36, .12, .02), xf(0, .56, 2.165), 0xf0f0ea);
  },
  vanGeo(b) {
    const A = (m, g, q, k) => b.add(m, g, q, k); A('*metal', profZ([[-2.25, .42], [-2.28, 1.02], [-2.1, 1.12], [-1.62, 1.86], [-1.4, 1.95], [2.15, 1.95], [2.25, 1.85], [2.28, .42], [1.8, .4], [1.6, .72], [1.2, .72], [1, .36], [-1.05, .36], [-1.25, .72], [-1.65, .72], [-1.85, .4]], 1.74, .07));
    for (const s of [-1, 1]) { A('glass', profZ([[-1.75, 1.12], [-1.45, 1.7], [-.65, 1.7], [-.65, 1.12]], .02, .003), xf(s * .87, 0, 0), 0x1c2028); A('glass', profZ([[-.5, 1.15], [-.5, 1.7], [1.9, 1.7], [1.9, 1.15]], .02, .003), xf(s * .87, 0, 0), 0x1c2028); for (const w of [-1.45, 1.4]) { A('cloth', Cyl(.33, .33, .22, 14).rotateZ(Math.PI / 2), xf(s * .77, .33, w), 0x18171a); A('metal', Cyl(.2, .2, .232, 8).rotateZ(Math.PI / 2), xf(s * .77, .33, w), 0xb9bcc4); } A('lit', Box(.34, .14, .06), xf(s * .64, .84, -2.26), 0xeaf2ff); A('lit', Box(.12, .4, .05), xf(s * .8, 1.1, 2.26), 0xa00010); }
    A('glass', Box(1.52, .02, .84), xf(0, 1.5, -1.88, -.99), 0x1c2028); A('glass', Box(1.4, .6, .02), xf(0, 1.45, 2.27), 0x1c2028); A('metal', Box(1.5, .14, .05), xf(0, .52, -2.27), 0x141318);
  },

  // ---- 部品を置く（見た目と当たり判定） ----
  put: {
    // 斜めに置いた細長い物は、長い向きに刻んで登録する（大きな1つの箱だと、角に見えない壁ができる）
    sol(x, z, ry, a, b, h, s = 'metal', y = 0) {
      const C = Math.cos(ry), S = Math.sin(ry), k = Math.max(a, b) / Math.min(a, b); if (Math.abs(C * S) > .12 && k > 1.3) { const n = Math.min(6, Math.ceil(k * 1.4)), L = b > a, e = L ? b : a, m = e / n; let r; for (let i = 0; i < n; i++) { const t = -e + m * (2 * i + 1); r = this.sq(x + (L ? S : C) * t, z + (L ? C : -S) * t, ry, L ? a : m, L ? m : b, h, s, y); } return r; } return this.sq(x, z, ry, a, b, h, s, y);
    },
    // 丸い物。重ねた細長い箱で円に近づける
    disc(x, z, r, y0, y1, s = 'metal') { const n = r > 8 ? 12 : r > 3 ? 8 : 4, R = r * (1 + .3 / n), L = []; for (let i = 0; i < n; i++) { const t = (i + .5) * Math.PI / 2 / n, a = R * Math.cos(t), b = R * Math.sin(t); L.push(City.W.solid(x - a, y0, z - b, x + a, y1, z + b, s)); } return L; },
    sq(x, z, ry, a, b, h, s, y) { const c = Math.abs(Math.cos(ry)), n = Math.abs(Math.sin(ry)), p = a * c + b * n, q = a * n + b * c; return City.W.solid(x - p, y, z - q, x + p, y + h, z + q, s); },
    car(x, z, ry, col, kind = 'car') { const W = City.W; W.stamp(kind, x, 0, z, ry, col); const fx = Math.sin(ry), fz = Math.cos(ry); W.glow(x + fx * 2.9, .05, z + fz * 2.9, 2.4, 2.4, 0x5a0c12); if (kind === 'van') this.sol(x, z, ry, .87, 2.27, 1.95); else { this.sol(x, z, ry, .88, 2.12, .93); this.sol(x, z, ry, .82, .95, .49, 'metal', .93); } },
    lamp(x, z, ry) { const W = City.W; W.stamp('lamp', x, 0, z, ry); W.glow(x + Math.sin(ry) * 1.6, .045, z + Math.cos(ry) * 1.6, 8, 8, 0x5c4024); W.solid(x - .1, 0, z - .1, x + .1, 5.4, z + .1, 'metal'); },
    tree(x, z, s = 1) { City.W.stamp('tree', x, 0, z, x * 7 + z, 0xffffff, s, s, s); City.W.solid(x - .15, 0, z - .15, x + .15, 3.2, z + .15, 'wood'); },
    vend(x, z, ry, col) { City.W.stamp('vend', x, 0, z, ry, col); this.sol(x, z, ry, .5, .38, 1.88); City.W.glow(x + Math.sin(ry) * 1.2, .05, z + Math.cos(ry) * 1.2, 2.6, 2.6, 0x4a6684); },
    crate(x, z, s = 1, y = 0) { City.W.stamp('crate', x, y, z, x, 0xffffff, s, s, s); City.W.solid(x - s * .52, y, z - s * .52, x + s * .52, y + s, z + s * .52, 'wood'); },
    bin(x, z, ry = 0) { City.W.stamp('bin', x, 0, z, ry); City.W.solid(x - .28, 0, z - .28, x + .28, .78, z + .28, 'metal'); },
    beer(x, z, ry = 0) { City.W.stamp('beer', x, 0, z, ry); this.sol(x + .2 * Math.cos(ry), z, ry, .45, .2, .9, 'wood'); },
    plant(x, z, ry = 0) { City.W.stamp('plant', x, 0, z, ry); this.sol(x, z, ry, 1.2, .4, 1.02, 'concrete'); },
    bench(x, z, ry = 0) { City.W.stamp('bench', x, 0, z, ry); this.sol(x, z, ry, .85, .26, .5, 'wood'); },
    rail(x, z, ry = 0) { City.W.stamp('rail', x, 0, z, ry); this.sol(x, z, ry, 1.2, .06, .8); },
    pole(x, z, ry = 0) { City.W.stamp('pole', x, 0, z, ry); City.W.solid(x - .15, 0, z - .15, x + .15, 8, z + .15, 'concrete'); City.W.glow(x + Math.sin(ry) * .5, .05, z + Math.cos(ry) * .5, 5, 5, 0x3c3020); },
    signal(x, z, ry) { City.W.stamp('signal', x, 0, z, ry); City.W.solid(x - .1, 0, z - .1, x + .1, 5.6, z + .1, 'metal'); },
  },

  // ---- 地面と道路 ----
  // 四角い範囲から穴（地下への入口）を除いた残りに f を呼ぶ
  cut(x0, z0, x1, z1, f, i = 0) { const H = this.holes || []; for (; i < H.length; i++) { const [a, b, c, d] = H[i]; if (a >= x1 || c <= x0 || b >= z1 || d <= z0) continue; if (b > z0) this.cut(x0, z0, x1, b, f, i + 1); if (d < z1) this.cut(x0, d, x1, z1, f, i + 1); const p = Math.max(z0, b), q = Math.min(z1, d); if (a > x0) this.cut(x0, p, a, q, f, i + 1); if (c < x1) this.cut(c, p, x1, q, f, i + 1); return; } if (x1 - x0 > .05 && z1 - z0 > .05) f(x0, z0, x1, z1); },
  ground(W) {
    const st = Tex.asphalt(); for (const k in st) st[k].repeat.set(1 / 7.1, 1 / 7.1); const s = new THREE.Shape([[-480, -260], [640, -260], [640, 146.2], [-480, 146.2]].map(p => new THREE.Vector2(p[0], p[1])));
    for (const [a, b, c, d] of this.holes || []) s.holes.push(new THREE.Path([[a, b], [a, d], [c, d], [c, b]].map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals();
    this.groundM = W.mk2(st, { ground: true, flat: 0, color: 0x9694a2 }); const m = new THREE.Mesh(g, this.groundM); m.receiveShadow = true; m.matrixAutoUpdate = false; W.scene.add(m);
  },
  pave(W, x0, z0, x1, z1, col = 0xd8d4d8, curb = true) {
    this.cut(x0, z0, x1, z1, (a, b, c, d) => { for (let x = a; x < c; x += 48) for (let z = b; z < d; z += 48) { const e = Math.min(c, x + 48), f = Math.min(d, z + 48); W.b.add('pave', Box(e - x, .04, f - z), xf((x + e) / 2, 0, (z + f) / 2), col); } });
    if (curb) for (const [x, z, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, .22], [(x0 + x1) / 2, z1, x1 - x0, .22], [x0, (z0 + z1) / 2, .22, z1 - z0], [x1, (z0 + z1) / 2, .22, z1 - z0]]) W.b.add('concrete', Box(w, .07, d), xf(x, .005, z), 0xb8b6bc);
  },
  line(W, x, z, w, d, c = 0xe4e2de) { W.b.add('concrete', Box(w, .012, d), xf(x, .003, z), c); },
  roads(W, r, y = 0) { // y: 0 黄昏市、2 極光市
    const V = ROADS.v.filter(q => (q.y || 0) === y), H = ROADS.h.filter(q => (q.y || 0) === y), L = (...a) => this.line(W, ...a), cross = (h, v) => h.a < v.c && h.b > v.c && v.a < h.c + h.w && v.b > h.c - h.w;
    // 中央線（交差点の中は引かない）
    for (const v of V) for (let z = v.a + 2; z < v.b; z += 4) if (!H.some(h => cross(h, v) && Math.abs(z - h.c) < h.w / 2 + 3.4)) L(v.c, z, .14, 2);
    for (const h of H) for (let x = h.a + 2; x < h.b; x += 4) if (!V.some(v => cross(h, v) && Math.abs(x - v.c) < v.w / 2 + 3.4)) { L(x, h.c, 2, .14); if (h.w > 14) for (const s of [-1, 1]) L(x, h.c + s * 3.6, 2, .1); }
    // 横断歩道と信号
    for (const v of V) for (const h of H) if (cross(h, v)) {
      const X = v.w / 2, Z = h.w / 2, big = v.c === 5.25 && h.c === -62;
      for (const s of [-1, 1]) { if (h.a < v.c - X - 2 && (s < 0 || h.b > v.c + X + 2)) for (let i = 0; i < h.w - 1; i += .95) L(v.c + s * (X + 1.7), h.c - Z + .8 + i, 2.6, .46); if (s < 0 ? v.a < h.c - Z - 2 : v.b > h.c + Z + 2) for (let i = 0; i < v.w - 1; i += .95) L(v.c - X + .8 + i, h.c + s * (Z + 1.7), .46, 2.6); }
      if (big) for (const s of [-1, 1]) for (let i = -9; i <= 9; i++) W.b.add('concrete', Box(.46, .012, 3), xf(v.c + i * .72, .003, h.c + s * i * .82, 0, s * (Math.PI / 2 - .72) + Math.PI / 2), 0xe4e2de); // スクランブル
      if (X > 5 && Z > 5) { this.put.signal(v.c - X - .5, h.c + Z + .5, Math.PI / 2); this.put.signal(v.c + X + .5, h.c - Z - .5, -Math.PI / 2); if (big) { this.put.signal(v.c - X - .5, h.c - Z - .5, 0); this.put.signal(v.c + X + .5, h.c + Z + .5, Math.PI); } }
    }
  },
  // 歩道の縁に街灯、街路樹、停車中の車を並べる。edge: 道路側の辺
  curb(W, r, axis, at, a, b, dir, o = {}) {
    const ry = axis === 'x' ? (dir > 0 ? 0 : Math.PI) : dir * Math.PI / 2, P = (t, off) => axis === 'x' ? [t, at + dir * off] : [at + dir * off, t]; let k = 0;
    for (let t = a + 5; t < b - 4; t += o.gap || 8.5, k++) { if (o.skip?.some(([p, q]) => t > p && t < q)) continue; const [x, z] = P(t, -.55); if (k % 2 === 0) this.put.lamp(x, z, ry); else if (o.tree !== 0 && r() < .72) this.put.tree(x, z, .85 + r() * .3); else if (r() < .5) this.put.plant(x, z, axis === 'x' ? 0 : Math.PI / 2); }
    for (let t = a + 9; t < b - 8; t += 7) { if (r() > (o.cars ?? .34) || o.skip?.some(([p, q]) => t > p - 3 && t < q + 3)) continue; const [x, z] = P(t, 1.25), q = r(), cy = (axis === 'x' ? Math.PI / 2 : 0) + (dir > 0 ? Math.PI : 0) + (axis === 'x' ? Math.PI : 0); this.put.car(x, z, cy, q < .2 ? 0xf0b428 : pick2(r, [0xe8e8ec, 0x1b1b22, 0xc62a3c, 0x3c5a78, 0x8a8c96, 0x2c5a50, 0xf4f0ea]), q < .2 ? 'taxi' : q < .38 ? 'van' : 'car'); }
  },

  // ---- 建物 ----
  // 外壁の凹凸：階ごとの張り出し、角の柱、屋上の立ち上がりとアンテナ。位置から決めるので、街の形を決める乱数は使わない
  trim(W, x, z, w, d, y0, h, mat, col) {
    const k = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1, c = new THREE.Color(col), dk = c.clone().multiplyScalar(.62).getHex(), lt = c.clone().multiplyScalar(1.12).getHex(), B = (m, X, Y, Z, a, b, e, q) => W.b.add(m, Box(a, b, e), xf(X, Y, Z), q); if (w < 3.4 || d < 3.4) return;
    if (mat === 'zak' || (mat === 'apart' && k < .5)) for (let y = 6.4; y < h - 1.4; y += k < .4 ? 3.2 : 6.4) B('concrete', x, y + .02, z, w + .2, .15, d + .2, lt); else if (mat === 'tower') for (let y = 9.6; y < h - 2; y += 9.6) B('concrete', x, y + .02, z, w + .26, .34, d + .26, dk);
    if (h > 8 && !y0) for (const a of [-1, 1]) for (const b of [-1, 1]) B('concrete', x + a * (w / 2 - .12), (h + 4) / 2, z + b * (d / 2 - .12), .42, h - 4, .42, k < .5 ? dk : lt);
    for (const s of [-1, 1]) { B('concrete', x, h + .5, z + s * (d / 2 - .02), w + .2, .5, .16, dk); B('concrete', x + s * (w / 2 - .02), h + .5, z, .16, .5, d + .2, dk); }
    if (h > 11 && w > 5) { const X = x - w * (.12 + k * .2), Z = z + d * (.3 - k * .5), H = 2.4 + k * 3.6; B('metal', X, h + H / 2, Z, .09, H, .09, 0x3a3a44); for (let i = 0; i < 3; i++) B('metal', X, h + H - .4 - i * .42, Z, .05, .04, 1.3 - i * .24, 0x3a3a44); if (k > .55) B('lit', X, h + H + .08, Z, .16, .16, .16, 0xff2838); }
  },
  // f: 面ごとの役割 { n,s,w,e: 'road' | 'alley' | undefined }
  bld(W, r, x0, z0, x1, z1, h, f, o = {}) {
    if (!o.y0 && this.swap(W, r, x0, z0, x1, z1, h, () => this.bld(W, r, x0, z0, x1, z1, h, f, o))) return;
    const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, far = W.b.far, mat = o.mat || (h > 24 ? 'tower' : 'zak'), col = o.col ?? pick2(r, o.cols || [0xb8bcc8, 0x8d93a4, 0xc8bcb4, 0x6f7484, 0xa89ca4, 0x93a0a8, 0xb49a90, 0x7c7a90]);
    W.b.far = true; const y0 = o.y0 || 0; W.b.add(mat, Box(w, h - y0, d), xf(x, (h + y0) / 2, z), col); W.solid(x0, y0, z0, x1, h, z1, 'concrete').far = 1; this.trim(W, x, z, w, d, y0, h, mat, col); W.b.add('metal', Box(w + .3, .4, d + .3), xf(x, h + .1, z), 0x2a2832);
    if (w > 5 && d > 5) { if (h > 12 && r() < .6) W.b.add(mat, Box(w * .45, 2.8, d * .45), xf(x + w * .1, h + 1.4, z - d * .1), col); else if (r() < .55) W.stamp('tank', x + w * .22, h + .3, z + d * .2); W.stamp('unit', x - w * .24, h + .3, z + d * .22, r() < .5 ? 0 : 1.57); }
    for (const k in f) if (f[k]) { const [fx, fz, ry] = FACE[k], L = fx ? d : w, X = fx > 0 ? x1 : fx < 0 ? x0 : x, Z = fz > 0 ? z1 : fz < 0 ? z0 : z; if (f[k] === 'road') this.front(W, r, X, Z, fx, fz, ry, L, h, o); else this.back(W, r, X, Z, fx, fz, ry, L, h, o); }
    W.b.far = far;
  },
  tints: [0xffd9a0, 0xff4d7d, 0xff5040, 0xd8ecff, 0xffb45c, 0xffa038, 0x66d8ff, 0xc0a8ff, 0xff5a60, 0xa0ffd8, 0xffb347, 0xffb060, 0xffe14a, 0x5cf2ff, 0xffe0b0, 0xff4a3a, 0xff3f8a, 0xe8d8c0],
  // 通りに面した側：店、袖看板、屋上看板、ネオン管
  front(W, r, X, Z, fx, fz, ry, L, h, o) {
    const neon = o.neon ?? 1, n = Math.max(1, Math.round(L / 4.8)), B = L / n, at = (a, out) => [X + (fz ? a : 0) + fx * out, Z + (fz ? 0 : a) + fz * out]; if (o.y0 && !o.shops) return this.upper(W, r, at, ry, L, h, o, neon);
    for (let i = 0; i < n; i++) {
      const a = (i + .5) * B - L / 2, q = r(), [x, z] = at(a, 0), s = B / 5, D = o.dead || 0; if (o.skip?.(x, z)) continue;
      const k = r() < D ? 'bayB' : q < .42 ? 'bayA' : q < .62 ? 'bayD' : q < .8 ? 'bayC' : 'bayB', c = k === 'bayB' ? pick2(r, [0x9aa0a8, 0x6d7480, 0x8d8378, 0x5a7a80]) : k === 'bayD' ? pick2(r, [0xffc890, 0xffb878]) : pick2(r, [0xffe2b8, 0xffd0a0, 0xe8f0ff, 0xffc8c0, 0xd8fff0]); W.stamp(k, x, 0, z, ry, c, s);
      if (k !== 'bayB' && k !== 'bayC') { const [gx, gz] = at(a, 2.2); W.glow(gx, .045, gz, fz ? B * 1.3 : 5.2, fz ? 5.2 : B * 1.3, new THREE.Color(c).multiplyScalar(.4)); if (k === 'bayA' && r() < .4) W.stamp('awn', x, 0, z, ry, pick2(r, [0x9c2438, 0x2a5a78, 0x2f6a4a, 0xd88a2c]), s); }
      if (r() < .86 * (k === 'bayB' ? .5 : 1)) { const g = (r() * 10 | 0) + (r() < .55 ? 18 : 0), sw = Math.min(B * .88, 4.2), [sx, sz] = at(a, .2); W.sign(sx, 3.62, sz, ry, sw, sw / 4, g); const [gx, gz] = at(a, 1.9); W.glow(gx, .05, gz, fz ? sw : 3.4, fz ? 3.4 : sw, new THREE.Color(this.tints[g % 18 + (g > 17 ? 8 : 0)] || 0xffa060).multiplyScalar(.3)); }
    }
    this.upper(W, r, at, ry, L, h, o, neon);
  },
  upper(W, r, at, ry, L, h, o, neon) {
    if (h < 7) return; const ends = L > 11 ? [-1, 1] : [r() < .5 ? -1 : 1];
    for (const s of ends) for (let y = 6; y < Math.min(h - 1.6, 21); y += 3.3) if (r() < .62 * neon) { const [x, z] = at(s * (L / 2 - .15), .68), w = .95 + r() * .25; W.sign(x, y, z, ry + Math.PI / 2, w, w * 3 * .95, 10 + (r() * 8 | 0) + (r() < .5 ? 18 : 0), true); }
    if (L > 6 && r() < .5 * neon) { const w = Math.min(L * .72, 8), y = Math.min(h - 2, 6.4 + r() * 5), [x, z] = at((r() - .5) * (L - w) * .5, .14); W.sign(x, y, z, ry, w, w / 4, (r() * 10 | 0) + 18 * (r() < .6)); }
    if (neon && r() < .4 * neon) { const c = pick2(r, [0xff2f8a, 0x28e0ff, 0xffb030, 0x9a5cff]), top = Math.min(h - .6, 24); for (const s of [-1, 1]) { const [x, z] = at(s * (L / 2 - .05), .1); W.b.add('lit', Box(.09, top - 4.4, .09), xf(x, (top + 4.4) / 2, z), c); } const [x, z] = at(0, .1); W.b.add('lit', Box(Math.abs(Math.cos(ry)) > .5 ? L : .09, .09, Math.abs(Math.cos(ry)) > .5 ? .09 : L), xf(x, top, z), c); }
    if (h > 10 && L > 7 && r() < .4 * neon) { const [x, z] = at(0, -.6); W.stamp('bill', x, h + .3, z, ry); const [sx, sz] = at(0, -.46); W.sign(sx, h + 2.9, sz, ry, 6, 1.5 * 1.9, (r() * 10 | 0) + 18 * (r() < .5)); }
  },
  // 路地に面した側：勝手口、室外機、配管、箱
  back(W, r, X, Z, fx, fz, ry, L, h, o) {
    const at = (a, out) => [X + (fz ? a : 0) + fx * out, Z + (fz ? 0 : a) + fz * out], g = o.y0 || 0; let dr = 0;
    for (let a = -L / 2 + 1.3; a < L / 2 - 1; a += 2.3 + r()) {
      const q = r(), [x, z] = at(a, 0); if (!g) { if (q < .3 && dr < 2) { W.stamp('door', x, 0, z, ry); dr++; if (r() < .5) { const [sx, sz] = at(a + .9, .45); W.sign(sx, 2.7, sz, ry + Math.PI / 2, .55, 1.5, 10 + (r() * 8 | 0) + (r() < .5 ? 18 : 0), true); const [gx, gz] = at(a, 1); W.glow(gx, .05, gz, 3.4, 3.4, 0x6a3020); } } else if (q < .48) { const [px, pz] = at(a, .36); r() < .5 ? this.put.bin(px, pz, ry) : this.put.beer(px, pz, ry); } else if (q < .56) { const [px, pz] = at(a, .42); this.put.vend(px, pz, ry, pick2(r, [0xd3304c, 0xeceaf0, 0x2c6f98])); } else W.stamp('ac', x, .55, z, ry); }
      for (let y = 4.4; y < Math.min(h - 1, 15); y += 3.2) if (r() < .5) W.stamp(r() < .55 ? 'ac' : 'win', x, y, z, ry);
    }
    if (L > 5 && h > 9 && !g && r() < .35) { const [x, z] = at(r() * (L - 5) - (L - 5) / 2, 0); W.stamp('stairs', x, 3.2, z, ry); }
    if (r() < .5) { const [x, z] = at(L / 2 - .3, .1); W.b.add('metal', Box(.1, h - .5, .1), xf(x, h / 2, z), 0x77787f); }
  },
  // 範囲を建物で埋める。長い辺から順に、路地か隣接で2つに割っていく
  fill(W, r, x0, z0, x1, z1, f, o = {}) {
    const w = x1 - x0, d = z1 - z0, big = o.max || 14, H = o.h || [9, 22]; if (w < 3.5 || d < 3.5) return;
    if (Math.max(w, d) > big) {
      const X = w > d, L = X ? w : d, gap = L > (o.alley || 25) ? (o.gap || 3) + r() * .7 : 0, m = L * (.42 + r() * .16), a = m - gap / 2, b = m + gap / 2, side = gap ? 'alley' : undefined;
      if (X) { this.fill(W, r, x0, z0, x0 + a, z1, { ...f, e: side }, o); this.fill(W, r, x0 + b, z0, x1, z1, { ...f, w: side }, o); } else { this.fill(W, r, x0, z0, x1, z0 + a, { ...f, s: side }, o); this.fill(W, r, x0, z0 + b, x1, z1, { ...f, n: side }, o); }
      if (gap) this.alley(W, r, X ? x0 + a : x0, X ? z0 : z0 + a, X ? x0 + b : x1, X ? z1 : z0 + b, X); return;
    }
    const road = Object.values(f).includes('road'), t = r(), h = H[0] + (road ? t * t : t * .4) * (H[1] - H[0]); this.bld(W, r, x0, z0, x1, z1, Math.round(h / 3.2) * 3.2 + .4, f, o);
  },
  // 路地：頭上の電線、ちょうちん、ところどころ荷物
  alley(W, r, x0, z0, x1, z1, X) {
    const L = X ? z1 - z0 : x1 - x0, m = X ? (x0 + x1) / 2 : (z0 + z1) / 2, at = t => X ? [m, z0 + t] : [x0 + t, m], w = (X ? x1 - x0 : z1 - z0) / 2; const F = W.b.far; W.b.far = false;
    for (let t = 3; t < L - 2; t += 4.5 + r() * 3) { const [x, z] = at(t), y = 4.2 + r() * 2; for (let k = 0; k < 4; k++) { const q = -w + (k + .5) * w / 2; W.stamp('lantern', x + (X ? q : 0), y - Math.cos(q / w * 1.4) * .35, z + (X ? 0 : q), 0); } W.b.add('metal', Box(X ? w * 2 : .02, .02, X ? .02 : w * 2), xf(x, y + .1, z), 0x121116); W.glow(x, .05, z, 4.6, 4.6, 0x5a2010); }
    if (L > 14 && r() < .6) { const [x, z] = at(L * (.35 + r() * .3)), s = r() < .5 ? -1 : 1; this.put.crate(x + (X ? s * (w - .62) : 0), z + (X ? 0 : s * (w - .62)), 1); } W.b.far = F;
  },

  // ---- CENTRAL 中央繁華街 ----
  centralWest(W, r, [x0, z0, x1, z1]) {
    this.pave(W, x0, z0, -36, z1); this.pave(W, -36, z0, x1, -36.2); this.pave(W, -37, -37, 1.5, 20); const o = { h: [12, 38], neon: 1.15 };
    // 広場の西：3本の路地で W1 通りと広場をつなぐ
    this.fill(W, r, -69, -50.5, -36, -30, { n: 'road', w: 'road', s: 'alley', e: 'road' }, { ...o, skip: (x, z) => x > -36.5 && z < -36 }); this.alley(W, r, -69, -30, -36, -26.6, false);
    this.fill(W, r, -69, -26.6, -48.1, -6, { n: 'alley', w: 'road', s: 'alley' }, o); this.fill(W, r, -48, -26.6, -36, -16.3, { n: 'alley', e: 'road' }, o); this.safehouse(W, r, -48, -16.2, -36, -6.2); this.alley(W, r, -69, -6, -36, -2.6, false);
    this.fill(W, r, -69, -2.6, -36, 16.5, { n: 'alley', w: 'road', s: 'road', e: 'road' }, o);
    // 広場の北：大通りに面した一番派手な並び
    this.gunshop(W, r, -15.4, -50.5, -4.6, -36.4); this.fill(W, r, -32.8, -50.5, -15.5, -36, { n: 'road', s: 'road', w: 'alley' }, { h: [16, 42], neon: 1.5, alley: 99 });
    this.curb(W, r, 'z', x0, z0, z1, -1, { skip: [[-32, -25], [-8, -1]] }); this.curb(W, r, 'x', z0, x0, x1, -1, { cars: .3, skip: [[-56, -40]] }); this.curb(W, r, 'x', z1, x0, -36, 1, {}); this.curb(W, r, 'z', x1, z0, -38, 1, { cars: 0 });
  },
  centralEast(W, r, [x0, z0, x1, z1]) {
    this.pave(W, 36, z0, x1, z1); this.pave(W, x0, z0, 36, -36.2); this.pave(W, 9, -37, 37, 20); const o = { h: [12, 40], neon: 1.15 };
    this.fill(W, r, 15, -50.5, 32.6, -36, { n: 'road', s: 'road', w: 'road', e: 'alley' }, { h: [20, 44], neon: 1.6, max: 18, alley: 99 });
    this.fill(W, r, 36, -50.5, 71, -28, { n: 'road', w: 'alley', s: 'alley', e: 'road' }, o); this.alley(W, r, 36, -28, 71, -24.6, false);
    this.office(W, r, 36, -24.4, 48, -8.2); this.fill(W, r, 48.1, -24.6, 71, -8, { n: 'alley', s: 'alley', e: 'road' }, o); this.alley(W, r, 36, -8, 71, -4.8, false);
    this.parking(W, r, 47, -4.8, 74.5, 16.5); this.fill(W, r, 36, -4.8, 46.6, 16.5, { n: 'alley', w: 'road', s: 'road', e: 'road' }, { ...o, max: 12 });
    this.curb(W, r, 'z', x1, z0, z1, 1, { skip: [[-30, -23], [-10, 18]] }); this.curb(W, r, 'x', z0, x0, x1, -1, { cars: .3 }); this.curb(W, r, 'x', z1, 36, x1, 1, {}); this.curb(W, r, 'z', x0, z0, -38, -1, { cars: 0 });
  },
  // 平面駐車場
  parking(W, r, x0, z0, x1, z1) {
    W.b.add('concrete', Box(x1 - x0, .03, z1 - z0), xf((x0 + x1) / 2, .02, (z0 + z1) / 2), 0x5a5862); const n = Math.floor((x1 - x0 - 3) / 2.7); for (const [z, s] of [[z0 + 3, 1], [z1 - 3, -1]]) for (let i = 0; i <= n; i++) { this.lineP(W, x0 + 1.5 + i * 2.7, z, .1, 4.8); if (i < n && r() < .6) this.put.car(x0 + 2.85 + i * 2.7, z, s > 0 ? 0 : Math.PI, pick2(r, [0xe8e8ec, 0x1b1b22, 0xc62a3c, 0x3c5a78, 0x8a8c96, 0xd8b048]), r() < .25 ? 'van' : 'car'); }
    const m = (z0 + z1) / 2; for (const x of [x0 + 6, x0 + 18]) { this.put.lamp(x, m, 0); } W.box(x1 - 1.4, 0, m - 3, .7, 1.7, .6, 'metal', 0xf0c030); W.sign(x1 - 1.4, 3.4, m - 3, Math.PI / 2, 1.2, 3.6, 13, true); W.box(x1 - 1.4, 0, m + 3.4, .3, 1, .3, 'metal', 0xe8e8ee); W.b.add('metal', Box(.1, .1, 5), xf(x1 - 1.4, .98, m + .8), 0xf4f0ea); for (let i = 0; i < 4; i++) W.b.add('metal', Box(.12, .11, .6), xf(x1 - 1.4, .98, m - 1.2 + i * 1.3), 0xd3304c);
  },
  lineP(W, x, z, w, d) { W.b.add('concrete', Box(w, .012, d), xf(x, .042, z), 0xe4e2de); },
  centralSW(W, r, [x0, z0, x1, z1]) {
    this.pave(W, x0, z0, x1, z1); const o = { h: [9, 28], neon: 1 };
    this.ramen(W, r, -15, 36, -4.6, 46); this.fill(W, r, -15, 46.1, -4.6, 56, { s: 'alley', e: 'road' }, o); this.fill(W, r, -69, 36, -15.1, 56, { n: 'road', s: 'alley', w: 'road', e: 'road' }, { ...o, max: 12.5 }); this.alley(W, r, -69, 56, -4.6, 59.4, false);
    this.fill(W, r, -69, 59.4, -4.6, 77, { n: 'alley', s: 'road', w: 'road', e: 'road' }, { ...o, max: 12.5 });
    this.curb(W, r, 'x', z0, x0, -38, -1, {}); this.curb(W, r, 'x', z1, x0, x1, 1, {}); this.curb(W, r, 'z', x0, z0, z1, -1, { skip: [[54, 61]] }); this.curb(W, r, 'z', x1, 38, z1, 1, { skip: [[54, 61]] });
  },
  // 大型の商業施設と飲食店街
  centralSE(W, r, [x0, z0, x1, z1]) {
    this.pave(W, x0, z0, x1, z1); this.mall(W, r, 15, 36, 45, 77); this.fill(W, r, 49, 36, 71, 77, { n: 'road', s: 'road', w: 'alley', e: 'road' }, { h: [9, 24], neon: 1.2, max: 12 }); this.alley(W, r, 45, 36, 49, 77, true);
    this.curb(W, r, 'x', z0, 38, x1, -1, {}); this.curb(W, r, 'x', z1, x0, x1, 1, { skip: [[48, 65]] }); this.curb(W, r, 'z', x1, z0, z1, 1, {}); this.curb(W, r, 'z', x0, 38, z1, -1, { cars: .2 });
  },
  mall(W, r, x0, z0, x1, z1) {
    const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, h = 17; this.bld(W, r, x0, z0, x1, z1, h, { n: 'road', w: 'road', s: 'road', e: 'alley' }, { mat: 'plaster', col: 0xe8dcd4, neon: .5, shops: 1 });
    for (const [a, c, l, ax] of [[x0 - .1, z, d, 'z'], [x, z0 - .1, w, 'x']]) for (let y = 5; y < h; y += 3) W.b.add('lit', ax === 'x' ? Box(l, .12, .1) : Box(.1, .12, l), xf(a, y, c), [0xff8a5a, 0xff5a8a, 0xb060ff, 0x4aa8ff][(y - 5) / 3 | 0]);
    W.b.add('glass', Box(9, 10, .3), xf(x0 + 8, 9.6, z0 - .1), 0x3a4a68); W.sign(x + 5, 14, z0 - .3, Math.PI, 12, 3, 8); W.sign(x0 - .3, 14, z, -Math.PI / 2, 12, 3, 21);
  },
  // 街の外周：遠くの高層ビルと、通行止めの柵
  edges(W, r) {
    const cols = [0xb8bcc8, 0x8d93a4, 0xc8bcb4, 0x6f7484, 0xa89ca4, 0x93a0a8], add = (x, z, w, h) => { W.b.add('tower', Box(w, h, w), xf(x, h / 2, z), pick2(r, cols)); W.b.add('lit', Box(.7, .7, .7), xf(x, h + .8, z), 0xff2030); };
    for (let x = -230; x <= 230; x += 21) for (const k of [0, 1]) add(x + r() * 8, CITY.z0 - 18 - k * 34 - r() * 10, 14 + r() * 8, 26 + k * 22 + r() * 34); for (let z = -150; z < 130; z += 21) for (const s of [-1, 1]) for (const k of [0, 1]) { const a = [s * (226 + k * 32 + r() * 8), z + r() * 8, 14 + r() * 7, 24 + k * 20 + r() * 34]; pick2(r, cols); } // 西は夕闇市、東は極光市（乱数の順番を保つため、引くだけ引いておく）
  },
};
