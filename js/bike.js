// バイク：車より速く、小回りがきき、屋外ならどこでも足もとに呼べる。戦闘区域にも乗って入れる
// どれも車より速い。NEW VEHICLE COLLECTION の6台は速さ、加速、小回りが少しずつ違い、ほかは全部同じ。動かし方は Drive（車と共用）。乗っている物は車とバイクのどちらか1台
// 車種を足すとき：BIKES に1行（star が出やすさ、mk が会社）、Car.shape に同じ id の形、seat に乗る姿勢。それだけでガチャとガレージに並ぶ。走りのくせと音を変えるなら moto.js の RIDE にも1行
const BIKES = [
  { id: 'b_tsubame', star: 0, name: 'つばめ', note: '配達でおなじみの小さな一台。鍵は最初から預けてある。', col: 0x3a8ac8, seat: { hip: [.86, .22], hand: [.31, 1.03, -.42], foot: [.2, .3, -.02], lean: .1 } },
  { id: 'b_yodaka', star: 4, name: '夜鷹', note: '飾りをぜんぶ外した、まっすぐな一台。夜道に単眼がともる。', col: 0x2a50b8, seat: { hip: [.9, .22], hand: [.35, 1.02, -.42], foot: [.22, .36, .12], lean: .38 } },
  { id: 'b_ponta', star: 4, name: 'ポン太', note: '丸い背中のスクーター。買い物袋は、足もとに三つまで。', col: 0x5cc8a8, seat: { hip: [.84, .34], hand: [.29, 1.02, -.36], foot: [.15, .3, -.2], lean: .06 } },
  { id: 'b_yamaarashi', star: 4, name: '山嵐', note: '背の高い、泥の似合う一台。街の段差では物足りない。', col: 0xf0c020, seat: { hip: [1, .2], hand: [.4, 1.15, -.38], foot: [.22, .4, .06], lean: .2 } },
  { id: 'b_hayabusa', star: 5, name: '紅閃', note: '伏せて乗る、赤い矢。信号の色と見まちがえないこと。', col: 0xd8182c, seat: { hip: [.94, .34], hand: [.27, .88, -.4], foot: [.21, .4, .28], lean: .85 } },
  { id: 'b_kurogane', star: 5, name: '黒鉄', note: '長い首と低い腰。急がない人のための、いちばん重い音。', col: 0x1c1c24, seat: { hip: [.7, .4], hand: [.36, 1.02, -.12], foot: [.24, .34, -.42], lean: -.06 } },
  { id: 'b_ginrou', star: 5, name: '銀狼', note: '磨いた銀に、深い緑の線。古い走り屋の店から、毎晩一台だけ出てくる。', col: 0x8c96aa, seat: { hip: [.92, .32], hand: [.27, .92, -.4], foot: [.21, .38, .22], lean: .62 } },
  { id: 'b_enrai', star: 5, name: '遠雷', note: '箱を三つ積んで、地図の外まで行ける一台。帰り道は自分で探すこと。', col: 0xe8602a, seat: { hip: [1, .22], hand: [.38, 1.16, -.34], foot: [.22, .42, .1], lean: .14 } },
  { id: 'b_gourai', star: 5, name: '剛雷', note: '後ろの太い輪が、路面をつかんで離さない。青信号のたびに、街が縮む。', col: 0x8a1226, seat: { hip: [.8, .38], hand: [.33, .98, -.26], foot: [.24, .38, -.16], lean: .24 } },
  { id: 'b_shiden', star: 5, name: '紫電', note: 'むき出しの骨に、紫の稲妻。曲がり角のほうが、先によけてくれる。', col: 0x6a2ce8, seat: { hip: [.98, .32], hand: [.32, .98, -.36], foot: [.21, .44, .28], lean: .5 } },
  { id: 'b_hakuji', star: 5, name: '白磁', note: '音のしない白い弧。磨いた器のように、街の灯りを映して走る。', col: 0xf0f3fa, seat: { hip: [.84, .4], hand: [.28, .86, -.34], foot: [.23, .36, .26], lean: .68 } },
  // NEW VEHICLE COLLECTION。形と固有の動きは vehicles.js、走りのくせと音は moto.js の RIDE
  { id: 'v_skyline', star: 3, name: 'SKYLINE', mk: 'kyo', cat: '都市型スクーター', top: 34, acc: 22, grip: 1.9, note: '極光市で信号を待てば、となりに一台はいる。静かで、軽くて、困らせない。', col: 0xf2f5fa, seat: { hip: [.8, .36], hand: [.3, 1.04, -.36], foot: [.13, .3, -.18], lean: .03 } },
  { id: 'v_nightmare', star: 3, name: 'NIGHTMARE', mk: 'hya', cat: '異形ストリート', top: 37, acc: 24, grip: 1.85, note: '左と右で、刃の数が合わない。作った人は「合っている」と言い張っている。', col: 0x120e1a, seat: { hip: [.88, .36], hand: [.26, .78, -.42], foot: [.22, .42, .36], lean: .98 } },
  { id: 'v_ogre', star: 4, name: 'RAGING OGRE', mk: 'fut', cat: '軍用重装甲', top: 35, acc: 17, grip: 1.62, note: '旧払暁市の封鎖線を、開けさせるのではなく、通り抜けるために作られた。', col: 0x1e2024, seat: { hip: [1.08, .34], hand: [.43, 1.21, -.34], foot: [.31, .4, -.1], lean: .12 } },
  { id: 'v_chronos', star: 4, name: 'CHRONOS', mk: 'shi', cat: 'レトロフューチャー', top: 36, acc: 20, grip: 1.6, note: '百年前の美しさを、百年後の部品で組み直した。時計だけは、わざと遅らせてある。', col: 0x6a0f22, seat: { hip: [.87, .36], hand: [.28, .91, -.42], foot: [.25, .38, .2], lean: .58 } },
  { id: 'v_drift', star: 4, name: 'DRIFT ZERO', mk: 'mit', cat: '三輪スポーツ', top: 36, acc: 21, grip: 2, note: '前に二輪、後ろに一輪。滑っているのか、曲がっているのか、乗っている本人だけが知っている。', col: 0x1a1b20, seat: { hip: [.76, .32], hand: [.31, .92, -.34], foot: [.26, .38, -.06], lean: .36 } },
  { id: 'v_zenith', star: 6, name: 'ZENITH DRIVE', mk: 'noc', cat: '反重力ホバーバイク', top: 39, acc: 25, grip: 1.8, hover: 1, note: '落ちる力を、進む力に書きかえる。タイヤ跡を残さない、世界でただ一台の試作機。', col: 0xd2dae8, seat: { hip: [.91, .3], hand: [.26, .88, -.36], foot: [.28, .46, .34], lean: .78 } },
];
// 作っている会社。mark は紋章（100×100）
const MAKERS = {
  tas: { name: '黄昏発動機', en: 'TASOGARE MOTORS', mark: 'M14 62h72M24 74h52M36 86h28M22 50a28 28 0 0 1 56 0' },
  kyo: { name: '極光モビリティ', en: 'KYOKKO MOBILITY', mark: 'M10 70Q30 14 50 46T90 24M10 84Q34 40 54 62T90 44' },
  fut: { name: '払暁重工', en: 'FUTSUGYO HEAVY WORKS', mark: 'M50 8l36 20v44L50 92 14 72V28zM32 38h36v24H32zM50 8v30M50 62v30' },
  shi: { name: '時雨発動機', en: 'SHIGURE CLASSICS', mark: 'M50 10a40 40 0 1 0 .1 0M50 22v28l20 12M22 50h8M70 50h8' },
  noc: { name: '星辰重力研究所', en: 'SEISHIN GRAVITICS', mark: 'M50 22a28 28 0 1 0 .1 0M6 58Q50 92 94 42Q50 74 6 58zM50 40v20M40 50h20' },
  hya: { name: '百鬼工房', en: 'HYAKKI WORKS', mark: 'M16 12l18 26 16-12 16 12 18-26-8 50-26 28-26-28zM34 52l12 6M66 52l-12 6' },
  mit: { name: '三叉レーシング', en: 'MITSUMATA RACING', mark: 'M50 92V44M50 56L20 34V10M50 56l30-22V10M50 44V8M36 92h28' },
  too: { name: '遠峰ツーリング', en: 'TOMINE TOURING', mark: 'M6 82l30-54 16 26 10-16 32 44zM36 28l-8 26 10-6 8 8' },
};
{ const L = { b_tsubame: ['tas', '配達用'], b_yodaka: ['tas', 'ネイキッド'], b_ponta: ['tas', 'スクーター'], b_yamaarashi: ['too', 'オフロード'], b_hayabusa: ['tas', 'スーパースポーツ'], b_kurogane: ['fut', 'クルーザー'], b_ginrou: ['shi', 'カフェレーサー'], b_enrai: ['too', 'アドベンチャー'], b_gourai: ['fut', 'パワークルーザー'], b_shiden: ['hya', 'ストリート'], b_hakuji: ['kyo', '電動スポーツ'] }; for (const k of BIKES) if (L[k.id]) [k.mk, k.cat] = L[k.id]; }
const RANK = { 0: 'STANDARD', 3: 'R', 4: 'SR', 5: 'SSR', 6: '特別SSR' };
for (const k of BIKES) { k.slot = 'bike'; ITEM[k.id] = k; CARS[k.id] = { two: 1, name: k.name, text: k.note, price: 0, col: k.col, top: k.top || 36, acc: k.acc || 21, grip: k.grip || 1.75 }; }
// frag: かぶったときにもらえる欠片
const BIKEPULL = { cost: 25000, rate: { 3: .42, 4: .32, 5: .23, 6: .03 }, frag: { 3: 10, 4: 20, 5: 50, 6: 100 }, log: 50 };

{
  const K = 0x17161b, M = 0xc4c8d2, D = 0x3a3c46, RZ = Math.PI / 2;
  // 車輪。fat: 太さ、sp: 輻の数
  const wheel = (A, z, r, fat = .07, sp = 5, rim = M) => A.on(z < 0 ? 'fw' : 'rw', [0, r, z], () => { A('cloth', new THREE.TorusGeometry(r - fat, fat, Lite.on ? 6 : 10, Lite.seg(26)).rotateY(RZ), xf(0, r, z), K); A('metal', new THREE.TorusGeometry(r - fat * 1.9, .018, 6, Lite.seg(24)).rotateY(RZ), xf(0, r, z), rim); A('metal', Cyl(.05, .05, .14, 10).rotateZ(RZ), xf(0, r, z), D); for (let i = 0; i < sp; i++) A('metal', Box(.03, (r - fat * 1.7) * 2, .022), xf(0, r, z, i / sp * Math.PI, 0, 0), rim); });
  const disc = (A, z, r) => { for (const s of [-1, 1]) A('metal', Cyl(r, r, .008, 18).rotateZ(RZ), xf(s * .078, .31, z), 0x9a9ea8); };
  // 前の足。a: 上端、b: 車軸
  const fork = (A, a, b, w = .1, c = M) => { for (const s of [-1, 1]) A('metal', limb([s * w, a[0], a[1]], [s * w, b[0], b[1]], .026, .032, 8), null, c); A('metal', Box(w * 2 + .07, .04, .09), xf(0, a[0] - .02, a[1]), D); };
  // 握り。h: [横, 高さ, 前後]
  const bar = (A, h, y, z, c = D) => { for (const s of [-1, 1]) { A('metal', limb([s * .05, y, z], [s * (h[0] - .09), h[1], h[2]], .014, .014, 6), null, c); A('cloth', limb([s * (h[0] - .1), h[1], h[2]], [s * (h[0] + .03), h[1] - .004, h[2] + .02], .021, .021, 7), null, K); } };
  const mirror = (A, x, y, z) => { for (const s of [-1, 1]) { A('metal', limb([s * x, y, z], [s * (x + .06), y + .15, z - .02], .007, .007, 5), null, D); A('metal', Cyl(.052, .052, .02, 12).rotateX(RZ), xf(s * (x + .07), y + .18, z - .02), K); } };
  const engine = (A, y, z, k = 1) => { A('metal', rbox(.3 * k, .24 * k, .34 * k, .03), xf(0, y, z), D); for (let i = 0; i < 4; i++) A('metal', Box(.26 * k, .022, .24 * k), xf(0, y + (.15 + i * .042) * k, z - .06, -.25, 0, 0), i % 2 ? M : 0x7a7e8a); for (const s of [-1, 1]) A('metal', Cyl(.085 * k, .085 * k, .05, 14).rotateZ(RZ), xf(s * .165 * k, y - .01, z + .05), M); };
  const pipe = (A, L, r, c = M) => { for (let i = 0; i + 1 < L.length; i++) A('metal', limb(L[i], L[i + 1], r, r, 8), null, c); };
  const pegs = (A, y, z) => { for (const s of [-1, 1]) A('metal', limb([s * .1, y, z], [s * .26, y, z], .014, .014, 6), null, D); };
  const swing = (A, y, z, w1, r) => { for (const s of [-1, 1]) A('metal', limb([s * .1, y, z], [s * .1, r, w1], .03, .024, 7), null, D); };
  Object.assign(Car.shape, {
    b_tsubame(A) {
      wheel(A, -.62, .3, .05, 9); wheel(A, .6, .3, .05, 9); fork(A, [.86, -.4], [.3, -.62], .08, 0xf4f4f0); A('*metal', profZ([[-.5, .28], [-.46, .82], [-.4, .92], [-.34, .9], [-.28, .5], [-.1, .4], [.26, .42], [.34, .62], [.74, .66], [.86, .56], [.8, .5], [.5, .4], [.3, .28], [-.1, .24], [-.36, .28]], .24, .04)); for (const s of [-1, 1]) A('metal', profZ([[-.5, .24], [-.52, .8], [-.42, .84], [-.36, .3]], .07, .02), xf(s * .16, 0, 0), 0xf4f4f0);
      A('cloth', rbox(.24, .1, .5, .04), xf(0, .74, .3), 0x5a2a20); A('metal', Box(.3, .03, .34), xf(0, .74, .7), M); A('metal', rbox(.36, .3, .34, .04), xf(0, .91, .72), 0xf4f4f0); A('*metal', Box(.365, .05, .345), xf(0, .93, .72)); A('metal', rbox(.2, .19, .2, .05), xf(0, .98, -.44), 0xf4f4f0); A('lit', Cyl(.075, .075, .03, 16).rotateX(RZ), xf(0, .99, -.55), 0xfff0c8); A('lit', Box(.12, .06, .03), xf(0, .62, .88), 0xe00020); engine(A, .3, -.02, .6); bar(A, [.31, 1.03, -.42], .96, -.42); mirror(A, .24, 1.03, -.42); pipe(A, [[.12, .26, 0], [.14, .25, .3], [.15, .3, .72]], .035); pegs(A, .28, -.02); A('*metal', profZ([[-.92, .4], [-.84, .56], [-.66, .64], [-.44, .58], [-.44, .54], [-.66, .6], [-.8, .53], [-.88, .4]], .13, .01));
    },
    b_yodaka(A, r = .33) {
      wheel(A, -.74, r); wheel(A, .7, r, .085); disc(A, -.74, .15); fork(A, [.98, -.46], [r, -.74]); swing(A, .42, .16, .7, r); engine(A, .42, -.08, 1.1); A('metal', limb([0, .92, -.42], [0, .4, -.34], .035, .035, 8), null, D); A('metal', limb([0, .86, -.36], [0, .72, .5], .04, .03, 8), null, D);
      A('*metal', profZ([[-.44, .8], [-.42, .98], [-.3, 1.05], [-.06, 1.02], [.12, .86], [.1, .78]], .3, .07)); A('cloth', profZ([[.06, .78], [.1, .87], [.3, .84], [.6, .92], [.76, .92], [.74, .86], [.5, .78]], .23, .04), null, K); A('*metal', profZ([[.42, .76], [.62, .86], [.84, .92], [.86, .88], [.62, .76]], .16, .02));
      A('metal', Cyl(.12, .1, .13, 18).rotateX(RZ), xf(0, .94, -.6), K); A('lit', Cyl(.098, .098, .03, 18).rotateX(RZ), xf(0, .94, -.67), 0xe8f2ff); A('lit', Box(.14, .035, .03), xf(0, .88, .87), 0xff0028); bar(A, [.35, 1.02, -.42], .98, -.46); mirror(A, .27, 1.02, -.42); pipe(A, [[.09, .44, -.24], [.12, .24, -.2], [.14, .22, .2]], .03); A('metal', limb([.17, .28, .26], [.2, .5, .72], .055, .06, 10), null, M); pegs(A, .34, .12);
      for (const s of [-1, 1]) A('lit', Box(.004, .03, .26), xf(s * .152, .93, -.2, .1), 0x5ab4ff);
    },
    b_ponta(A) {
      wheel(A, -.6, .25, .075, 3); wheel(A, .52, .25, .075, 3); fork(A, [.8, -.5], [.25, -.6], .07); A('*metal', profZ([[-.62, .4], [-.6, .7], [-.5, .98], [-.42, 1], [-.4, .7], [-.34, .3], [-.1, .24], [.12, .25], [.16, .22], [-.36, .2], [-.5, .28]], .38, .06)); A('*metal', profZ([[.08, .26], [.06, .62], [.16, .7], [.62, .72], [.84, .6], [.9, .42], [.76, .3], [.7, .46], [.52, .52], [.34, .46], [.26, .26]], .4, .1));
      for (const s of [-1, 1]) A('*metal', new THREE.SphereGeometry(.2, 16, 12), xf(s * .16, .5, .5, 0, 0, 0, .5, .8, 1.5)); A('cloth', rbox(.28, .1, .66, .05), xf(0, .77, .36), 0xf4e6cc); A('metal', Box(.3, .02, .4), xf(0, .265, -.12), 0xf4e6cc); A('metal', profZ([[-.66, .4], [-.61, .74], [-.59, .74], [-.63, .4]], .1, .01), null, 0xf4e6cc); A('*metal', new THREE.SphereGeometry(.15, 16, 12), xf(0, 1.02, -.46, 0, 0, 0, 1.15, .8, 1)); A('lit', Cyl(.075, .075, .03, 18).rotateX(RZ), xf(0, 1.03, -.6), 0xfff0c0); A('metal', new THREE.TorusGeometry(.08, .014, 6, 18), xf(0, 1.03, -.6), M);
      A('*metal', new THREE.SphereGeometry(.27, 16, 10, 0, 6.283, 0, 1.3), xf(0, .3, -.6, 0, 0, 0, .4, 1, 1.1)); A('lit', Box(.12, .07, .04), xf(0, .6, .87), 0xe00020); bar(A, [.29, 1.02, -.36], 1, -.44, M); mirror(A, .22, 1.03, -.38); A('metal', limb([.17, .24, .36], [.19, .28, .74], .05, .05, 10), null, M); A('metal', rbox(.24, .16, .3, .04), xf(0, .27, .3), D); A('metal', Box(.3, .02, .22), xf(0, .8, .8), M);
      A('lit', new THREE.SphereGeometry(.014, 6, 5), xf(-.05, 1.12, -.55), 0x302018); 
    },
    b_yamaarashi(A) {
      wheel(A, -.8, .37, .06, 9); wheel(A, .72, .35, .07, 9); for (const [z, r] of [[-.8, .37], [.72, .35]]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; A('cloth', Box(.11, .03, .045), xf(0, r + Math.cos(a) * r, z + Math.sin(a) * r, a, 0, 0), K); } fork(A, [1.06, -.44], [.37, -.8], .1, 0xe8a020); swing(A, .5, .14, .72, .35); engine(A, .5, -.08, .95); A('metal', limb([0, 1, -.4], [0, .42, -.3], .034, .034, 8), null, D); A('metal', limb([0, .94, -.36], [0, .86, .46], .036, .03, 8), null, D);
      A('*metal', profZ([[-.42, .8], [-.5, 1], [-.36, 1.12], [-.1, 1], [.1, .94], [0, .82], [-.2, .62]], .3, .05)); A('cloth', profZ([[-.18, .99], [.1, .96], [.7, 1], [.72, .94], [.1, .88], [-.1, .92]], .19, .03), null, K); A('*metal', profZ([[.44, .88], [.7, .98], [1.06, 1.1], [1.08, 1.06], [.74, .88]], .17, .015)); A('*metal', profZ([[-1.22, .84], [-1.1, .9], [-.62, .92], [-.46, .86], [-.6, .87], [-1.08, .84]], .16, .012));
      A('metal', profZ([[-.6, .86], [-.66, 1.14], [-.58, 1.18], [-.5, .9]], .24, .02), null, 0xf4f4f8); A('lit', Box(.13, .1, .03), xf(0, 1, -.645, .15), 0xf0f6ff); A('lit', Box(.1, .03, .03), xf(0, 1.05, 1.07), 0xff0028); bar(A, [.4, 1.15, -.38], 1.08, -.42, 0xe8a020); A('metal', Box(.2, .05, .05), xf(0, 1.15, -.42), K); for (const s of [-1, 1]) A('metal', profZ([[-.56, 1.1], [-.6, 1.22], [-.44, 1.24], [-.42, 1.12]], .02, .004), xf(s * .42, 0, .02), K); pipe(A, [[.1, .56, -.24], [.14, .36, -.26], [.15, .5, .1]], .026); A('metal', limb([.15, .62, .3], [.17, .84, .74], .05, .055, 10), null, M); pegs(A, .38, .06); for (const s of [-1, 1]) A('metal', Box(.006, .16, .12), xf(s * .152, .96, -.3, .3), K);
    },
    b_hayabusa(A, r = .33) {
      wheel(A, -.72, r, .075, 3, 0xe8b830); wheel(A, .7, r, .1, 3, 0xe8b830); disc(A, -.72, .16); fork(A, [.88, -.44], [r, -.72], .1, 0xe8b830); swing(A, .42, .16, .7, r); engine(A, .42, -.02, 1);
      A('*metal', profZ([[-1, .72], [-.86, .9], [-.62, 1], [-.42, .92], [-.34, .56], [-.1, .32], [.2, .24], [.16, .2], [-.34, .2], [-.52, .4], [-.56, .62], [-.8, .64]], .36, .07)); A('glass', profZ([[-.86, .92], [-.62, 1.14], [-.44, 1.16], [-.46, .94]], .24, .04), null, 0x20283a); A('*metal', profZ([[-.42, .78], [-.38, .98], [-.2, 1.02], [.06, .92], [.12, .78]], .32, .08)); A('cloth', profZ([[.08, .8], [.12, .87], [.46, .88], [.44, .8]], .24, .03), null, K); A('*metal', profZ([[.34, .76], [.42, .96], [.6, 1.03], [.94, 1.08], [.96, 1.04], [.66, .84]], .22, .04));
      for (const s of [-1, 1]) { A('lit', profZ([[-.99, .72], [-.86, .83], [-.8, .82], [-.84, .73]], .02, .004), xf(s * .1, 0, 0, 0, 0, 0), 0xe8f4ff); A('metal', profZ([[-.5, .46], [-.2, .62], [.1, .6], [-.1, .52], [-.4, .36]], .01, .002), xf(s * .183, 0, 0), 0xf8f8fc); A('metal', profZ([[-.7, .8], [-.4, .84], [-.38, .8], [-.66, .74]], .01, .002), xf(s * .183, 0, 0), 0xe8b830); } A('lit', Box(.16, .025, .03), xf(0, 1.05, .95), 0xff0028); A('*metal', profZ([[-1.02, .5], [-.94, .64], [-.76, .71], [-.52, .64], [-.76, .67], [-.9, .6]], .16, .015)); bar(A, [.27, .88, -.4], .86, -.46); mirror(A, .19, .98, -.62); pipe(A, [[.09, .3, 0], [.12, .24, .26]], .035); A('metal', limb([.17, .28, .3], [.2, .5, .66], .055, .065, 10), null, D); pegs(A, .4, .28);
    },
    b_kurogane(A) {
      wheel(A, -1.02, .36, .055, 9); wheel(A, .66, .33, .12, 5); fork(A, [.98, -.46], [.36, -1.02], .1); swing(A, .4, .14, .66, .33); engine(A, .4, -.1, 1.25); for (const s of [-.35, .35]) { for (let i = 0; i < 6; i++) A('metal', Cyl(.095, .095, .02, 14), xf(0, .5 + i * .036, -.1 + s * (.32 + i * .09), -s * 1.1, 0, 0), i % 2 ? D : M); } A('metal', limb([0, .92, -.42], [0, .34, -.36], .034, .034, 8), null, K); A('metal', limb([0, .34, -.36], [0, .3, .3], .034, .034, 8), null, K);
      A('*metal', profZ([[-.4, .78], [-.38, .93], [-.2, .94], [.14, .76], [.12, .7]], .26, .08)); A('cloth', profZ([[.12, .66], [.16, .72], [.42, .62], [.6, .74], [.7, .72], [.6, .58], [.3, .56]], .3, .05), null, 0x3a1c14); A('*metal', profZ([[.3, .56], [.5, .72], [.74, .74], [.96, .62], [1.06, .42], [1.02, .42], [.9, .58], [.7, .68], [.5, .64], [.34, .5]], .26, .02)); A('*metal', profZ([[-1.32, .58], [-1.14, .73], [-.94, .75], [-.74, .64], [-.94, .72], [-1.14, .7], [-1.28, .56]], .14, .012));
      A('metal', Cyl(.1, .07, .15, 18).rotateX(RZ), xf(0, .9, -.68), M); A('lit', Cyl(.088, .088, .02, 18).rotateX(RZ), xf(0, .9, -.76), 0xffe8b8); A('lit', Box(.1, .06, .03), xf(0, .6, 1.02), 0xff0018); for (const s of [-1, 1]) { A('metal', limb([s * .06, .96, -.46], [s * .3, 1.14, -.34], .014, .014, 7), null, M); A('metal', limb([s * .3, 1.14, -.34], [s * .33, 1.03, -.18], .014, .014, 7), null, M); A('cloth', limb([s * .33, 1.03, -.18], [s * .37, 1.015, -.06], .021, .021, 7), null, K); } mirror(A, .28, 1.14, -.32); for (const y of [.24, .34]) { pipe(A, [[.14, .5, -.18], [.18, y + .02, -.04]], .03); A('metal', limb([.18, y, 0], [.2, y + .02, .92], .038, .048, 10), null, M); } pegs(A, .32, -.42); for (const s of [-1, 1]) A('metal', Box(.004, .03, .28), xf(s * .131, .85, -.16, .3), 0xd8a030);
    },
    b_ginrou(A, r = .34) { // カフェレーサー
      const G = 0x14503c; wheel(A, -.76, r, .055, 9); wheel(A, .7, r, .065, 9); disc(A, -.76, .14); fork(A, [.92, -.46], [r, -.76], .1, K); swing(A, .42, .16, .7, r); engine(A, .42, -.06, 1.15); A('metal', limb([0, .9, -.42], [0, .36, -.36], .034, .034, 8), null, K); A('metal', limb([0, .78, -.36], [0, .74, .56], .036, .03, 8), null, K);
      A('*metal', new THREE.SphereGeometry(.2, 18, 12), xf(0, .94, -.6, 0, 0, 0, .82, .9, 1.15)); A('glass', profZ([[-.74, 1.06], [-.56, 1.24], [-.5, 1.24], [-.5, 1.06]], .2, .04), null, 0x20303c); A('lit', Cyl(.095, .095, .05, 20).rotateX(RZ), xf(0, .94, -.815), 0xfff0c0); A('metal', new THREE.TorusGeometry(.1, .016, 6, 20), xf(0, .94, -.825), M);
      A('*metal', profZ([[-.42, .8], [-.4, .98], [-.24, 1.03], [.06, .96], [.2, .84], [.18, .78]], .29, .07)); A('metal', profZ([[-.4, .99], [-.24, 1.045], [.06, .975], [.2, .855], [.18, .84], [.04, .94], [-.24, 1.01], [-.39, .96]], .09, .01), null, G); A('cloth', profZ([[.18, .8], [.2, .85], [.56, .86], [.58, .78]], .23, .03), null, 0x4a2818); A('*metal', profZ([[.5, .78], [.54, .95], [.64, .99], [.84, .9], [.9, .82], [.72, .76]], .23, .05)); A('metal', Box(.1, .012, .26), xf(0, .965, .73, .4), G); A('lit', Cyl(.045, .045, .03, 14).rotateX(RZ), xf(0, .86, .905), 0xff0028);
      bar(A, [.27, .92, -.4], .92, -.46); for (const s of [-1, 1]) { pipe(A, [[s * .1, .46, -.24], [s * .15, .26, -.2], [s * .17, .25, .2]], .028); A('metal', limb([s * .17, .25, .18], [s * .2, .33, .84], .034, .062, 12), null, M); } pegs(A, .36, .22);
    },
    b_enrai(A) { // 荷物を積んで遠くへ行く旅の一台
      wheel(A, -.84, .38, .065, 9, 0xe0a838); wheel(A, .74, .35, .08, 9, 0xe0a838); disc(A, -.84, .16); fork(A, [1.06, -.46], [.38, -.84], .11, 0xe0a838); swing(A, .48, .16, .74, .35); engine(A, .48, -.08, 1.2); A('metal', limb([0, .92, -.36], [0, .84, .7], .04, .032, 8), null, K);
      A('*metal', profZ([[-.5, .74], [-.56, 1.02], [-.38, 1.14], [-.12, 1.1], [.06, .98], [.02, .84], [-.2, .62]], .38, .07)); A('*metal', profZ([[-1.16, .8], [-1.06, .88], [-.6, 1.04], [-.44, .98], [-.62, .9], [-1.02, .8]], .17, .02)); A('metal', profZ([[-.72, .92], [-.66, 1.1], [-.5, 1.12], [-.46, .92]], .3, .04), null, K); A('glass', profZ([[-.72, 1.08], [-.56, 1.46], [-.53, 1.46], [-.64, 1.08]], .32, .008), null, 0x5a7894); for (const s of [-1, 1]) A('lit', Cyl(.058, .058, .03, 14).rotateX(RZ), xf(s * .08, 1.02, -.73), 0xf4f8ff);
      A('cloth', profZ([[.02, .92], [.06, .99], [.34, .97], [.44, 1.03], [.72, 1.03], [.7, .94]], .27, .04), null, K); bar(A, [.38, 1.16, -.34], 1.12, -.42); mirror(A, .28, 1.16, -.36); for (const s of [-1, 1]) { A('metal', profZ([[-.42, 1.12], [-.46, 1.24], [-.3, 1.24], [-.28, 1.12]], .02, .004), xf(s * .38, 0, 0), K); pipe(A, [[s * .2, 1, -.5], [s * .27, .72, -.42], [s * .27, .42, -.2], [s * .16, .3, .06]], .018, 0xd8dce4); A('metal', rbox(.2, .36, .42, .03), xf(s * .32, .74, .7), M); for (const y of [.62, .86]) A('metal', Box(.21, .02, .43), xf(s * .32, y, .7), D); A('metal', Box(.02, .07, .05), xf(s * .43, .88, .7), K); }
      A('metal', rbox(.38, .28, .32, .04), xf(0, 1.2, .82), M); A('metal', Box(.39, .02, .33), xf(0, 1.25, .82), D); A('metal', Box(.26, .03, .36), xf(0, 1.045, .8), K); A('lit', Box(.16, .05, .03), xf(0, .93, 1), 0xff0028); A('metal', Box(.2, .02, .4), xf(0, .27, -.06), M); pegs(A, .4, .1);
    },
    b_gourai(A) { // 太い後輪の大排気量
      wheel(A, -.9, .35, .08, 5, 0x3a3c46); wheel(A, .78, .37, .15, 5, 0x3a3c46); disc(A, -.9, .17); fork(A, [.92, -.5], [.35, -.9], .12, 0xd8a840); swing(A, .42, .18, .78, .37); engine(A, .44, -.08, 1.45);
      for (const s of [-1, 1]) { A('metal', Cyl(.13, .13, .05, 20).rotateZ(RZ), xf(s * .245, .4, .04), M); for (const z of [-.24, -.06]) { A('metal', Cyl(.085, .066, .16, 14), xf(s * .13, .74, z + .06, 0, 0, -s * .5), M); } A('metal', profZ([[-.52, .66], [-.56, .92], [-.36, .96], [-.12, .84], [-.16, .72]], .07, .02), xf(s * .19, 0, 0), M); A('cloth', Box(.05, .17, .02), xf(s * .19, .79, -.55), K); }
      A('*metal', profZ([[-.46, .78], [-.46, .98], [-.28, 1.06], [.04, .96], [.2, .78], [.16, .7]], .34, .08)); A('metal', Box(.1, .012, .4), xf(0, 1.04, -.12, .28), 0x16161c); A('cloth', profZ([[.16, .68], [.2, .75], [.46, .72], [.62, .88], [.68, .84], [.6, .66]], .32, .04), null, K); A('*metal', profZ([[.5, .66], [.62, .86], [.8, .9], [1.1, .82], [1.12, .77], [.8, .74]], .28, .05)); A('*metal', profZ([[-1.2, .58], [-1.06, .7], [-.9, .75], [-.7, .68], [-.88, .7], [-1.04, .66], [-1.16, .56]], .19, .015));
      A('metal', profZ([[-.8, .82], [-.76, 1], [-.56, 1.02], [-.54, .84]], .24, .04), null, K); A('lit', Box(.19, .05, .03), xf(0, .94, -.8), 0xf0f6ff); A('lit', Box(.13, .025, .03), xf(0, .87, -.8), 0xffb040); A('lit', Box(.22, .03, .03), xf(0, .8, 1.115), 0xff0020); bar(A, [.33, .98, -.26], 1.02, -.44); mirror(A, .25, 1, -.32);
      for (const s of [-1, 1]) for (const y of [.25, .37]) { pipe(A, [[s * .14, .52, -.3], [s * .22, y + .04, -.22], [s * .25, y, .1]], .032); A('metal', limb([s * .25, y, .08], [s * .28, y + .08, .74], .045, .06, 12), null, y > .3 ? M : 0x2a2a32); } pegs(A, .32, -.16);
    },
    b_shiden(A, r = .34) { // 骨組みを見せる街乗りの速い一台。電飾つき
      const Y = 0xffe23a, V = 0xb070ff; wheel(A, -.76, r, .075, 3, V); wheel(A, .68, r, .11, 3, V); disc(A, -.76, .17); fork(A, [.96, -.46], [r, -.76], .11, 0xe8b830); swing(A, .44, .16, .68, r); engine(A, .42, -.04, 1.15); for (const [z, R] of [[-.76, r], [.68, r]]) for (const s of [-1, 1]) A('lit', new THREE.TorusGeometry(R * .62, .009, 5, Lite.seg(28)).rotateY(RZ), xf(s * .085, R, z), V);
      for (const s of [-1, 1]) { const q = [[.94, -.42], [.6, -.26], [.86, -.14], [.54, .06], [.82, .16], [.44, .18]]; for (let i = 0; i + 1 < q.length; i++) A('metal', limb([s * .14, q[i][0], q[i][1]], [s * .16, q[i + 1][0], q[i + 1][1]], .017, .017, 6), null, Y); A('metal', limb([s * .14, .94, -.42], [s * .15, .82, .18], .02, .02, 6), null, Y); }
      A('*metal', profZ([[-.62, .82], [-.5, 1.04], [-.32, 1.1], [-.04, 1], [.12, .88], [.06, .82], [-.3, .84]], .28, .05)); for (const s of [-1, 1]) { A('*metal', profZ([[-.8, .66], [-.6, .98], [-.34, .94], [-.4, .82], [-.58, .8]], .04, .01), xf(s * .19, 0, 0)); A('lit', profZ([[-.52, .92], [-.34, .99], [-.38, .93], [-.12, .96], [-.4, .87], [-.36, .92]], .008, .001), xf(s * .149, 0, 0), Y); A('lit', limb([s * .088, .92, .46], [s * .088, 1.1, .94], .01, .01, 5), null, V); }
      A('metal', profZ([[-.92, .82], [-.72, 1.02], [-.56, 1.04], [-.54, .84], [-.76, .74]], .2, .04), null, K); for (const s of [-1, 1]) A('lit', Box(.1, .022, .03), xf(s * .056, .885, -.875, 0, 0, s * .35), 0xf0e8ff); A('cloth', profZ([[.1, .84], [.14, .91], [.42, .92], [.4, .84]], .22, .03), null, K); A('*metal', profZ([[.3, .8], [.4, .94], [.58, 1.02], [1, 1.16], [.98, 1.1], [.64, .88]], .17, .03)); A('lit', Box(.13, .025, .03), xf(0, 1.13, .99), 0xff0040); bar(A, [.32, .98, -.36], 1, -.44); mirror(A, .24, .98, -.38); pipe(A, [[.1, .44, -.24], [.13, .24, -.16], [.14, .22, .16]], .034); A('metal', profZ([[.08, .2], [.12, .32], [.42, .4], [.46, .3], [.4, .2]], .1, .03), xf(.15, 0, 0), K); A('*metal', profZ([[-.4, .3], [-.3, .38], [-.1, .28], [.12, .24], [.1, .2], [-.24, .2]], .26, .03)); pegs(A, .42, .28);
    },
    b_hakuji(A, r = .36) { // 未来の電動。車輪まで覆った、ひと続きの弧
      const B = 0x48c8ff; for (const z of [-.8, .76]) { A('cloth', new THREE.TorusGeometry(r - .06, .06, 10, Lite.seg(32)).rotateY(RZ), xf(0, r, z), K); A('*metal', Cyl(r - .09, r - .09, .1, 30).rotateZ(RZ), xf(0, r, z)); for (const s of [-1, 1]) { A('lit', new THREE.TorusGeometry(r - .125, .011, 6, Lite.seg(32)).rotateY(RZ), xf(s * .052, r, z), B); A('metal', Cyl(.07, .05, .02, 20).rotateZ(RZ), xf(s * .058, r, z), 0x242a38); } }
      A('*metal', profZ([[-1.2, .5], [-1.12, .68], [-.94, .82], [-.66, .97], [-.38, 1.02], [-.1, .93], [.16, .79], [.44, .76], [.7, .86], [1.02, .94], [1.16, .86], [1.18, .66], [1.1, .7], [.94, .78], [.68, .77], [.46, .66], [.3, .46], [.18, .3], [-.2, .28], [-.36, .44], [-.52, .68], [-.76, .78], [-.98, .74], [-1.12, .6]], .27, .07)); A('metal', profZ([[-.36, .5], [-.44, .7], [-.1, .76], [.22, .6], [.12, .36], [-.18, .34]], .285, .02), null, 0x242a38); A('glass', profZ([[-.94, .82], [-.7, 1.1], [-.52, 1.12], [-.5, .99]], .2, .03), null, 0x1c3048);
      for (const s of [-1, 1]) { const q = [[-1.02, .74], [-.62, .92], [-.34, .95], [-.04, .84], [.24, .72], [.5, .72], [.8, .83], [1.1, .8]]; for (let i = 0; i + 1 < q.length; i++) A('lit', limb([s * .137, q[i][1], q[i][0]], [s * .137, q[i + 1][1], q[i + 1][0]], .008, .008, 5), null, B); A('metal', limb([s * .1, .7, -.6], [s * .1, r, -.8], .03, .03, 8), null, 0x242a38); A('metal', limb([s * .11, .5, .2], [s * .1, r, .76], .035, .03, 8), null, 0x242a38); A('lit', Box(.006, .1, .1), xf(s * .145, .56, -.12, .5), B); }
      A('cloth', profZ([[.12, .82], [.2, .84], [.46, .81], [.62, .87], [.6, .8], [.44, .74], [.2, .76]], .23, .02), null, 0x242a38); A('lit', Box(.2, .02, .03), xf(0, .66, -1.13), 0xf4faff); A('lit', Box(.22, .018, .03), xf(0, .84, 1.17), 0xff2050); bar(A, [.28, .86, -.34], .92, -.46, 0x242a38); A('lit', Box(.16, .015, .4), xf(0, .27, -.02), B); pegs(A, .36, .26);
    },
  });
}

const Bike = {
  get id() { return this.has(Life.s.bike) ? Life.s.bike : BIKES[0].id; }, get now() { return ITEM[this.id]; },
  has(id) { return id === BIKES[0].id || (ITEM[id]?.slot === 'bike' && !!Life.s.bikes[id]); },
  // 乗るバイクを選ぶ。外に出してあれば、その場で替わる
  ride(id, quiet) { if (!this.has(id) || id === this.id) return; Life.s.bike = id; Hunter.save(); if (Drive.car?.two) { Drive.mesh(); Drive.set(); } if (!quiet) Sound.play('bolt', { vol: .5 }); },
  // いま呼べない理由。null なら呼べる
  no() { const P = G.player; return !Roam.on || Link.mid ? 'いまは呼べない' : G.rider ? '乗り物を降りてから' : City.here || Term.fl || Coop.place || Range.on || Math.abs(P.p.y) > 1 || P.climb ? '屋外の地面の上で呼べる' : P.hp <= 0 ? 'いまは呼べない' : null; },
  // すぐそばの、体の入るすき間に呼ぶ。戦闘区域でも、路地でも呼べる
  call() {
    const no = this.no(), P = G.player; if (no) { Sound.play('dry', { vol: .5 }); return G.feed(no); } const eye = new V3(P.p.x, P.p.y + 1, P.p.z);
    for (const r of [1.3, 1.8, 2.4, 3.2, 4.4, 6]) for (let i = 0; i < 12; i++) for (const t of [0, RAD90, RAD90 / 2, -RAD90 / 2]) {
      const a = P.yaw - RAD90 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, x = P.p.x - Math.sin(a) * r, z = P.p.z - Math.cos(a) * r, yaw = P.yaw + t, y = World.floor(x, z, P.p.y + .3); if (Math.abs(y - P.p.y) > .4 || !Drive.fits(x, z, yaw, y, this.id) || !World.los(eye, new V3(x, y + 1, z)) || (Arena.shut && !Arena.has({ x, z }, 1))) continue;
      Drive.two = true; const c = Drive.mesh(); Object.assign(c, { x, z, yaw, v: 0, y }); Drive.set(); c.g.visible = true; FX.pops.add(new V3(x, y + .1, z), POP.puffring, 3, .4, [1.6, 1.4, 1.9], { ring: 1, flat: 1 }); Sound.play('car', { vol: .5, rate: 1.7 }); Sound.play('door', { vol: .3 }); return true;
    }
    Sound.play('dry', { vol: .5 }); G.feed('ここは狭すぎて呼べない');
  },
  // 主人公や友達を、バイクにまたがらせる。傾きは車体に合わせる
  seat(w, c, dt, look = 0) {
    const Q = ITEM[c.kind].seat, B = w.bones, k = BONE, R = c.g.rotation, v = Math.abs(c.v || 0), wx = Hero.W, wy = Hero.H, F = new V3(0, 0, 1), at = (x, y, z) => new V3(x / wx, y / wy, -z / wx), tuck = Q.lean + clamp(v / 36, 0, 1) * (RIDE[c.kind]?.tuck ?? .16), rg = c.g.rig, dip = rg?.sus.position.y || 0, sw = rg?.sa || 0, bob = Math.sin(G.time * 23) * .004 * clamp(v / 12, 0, 1);
    w.root.visible = true; w.hold.visible = false; w.root.position.copy(c.g.position); w.root.rotation.set(-R.x, R.y + Math.PI, -R.z, 'YXZ'); const h = at(0, Q.hip[0] + bob + dip, Q.hip[1]); B[0].position.copy(h); B[0].rotation.set(tuck * .6 - .1, 0, 0); B[1].position.set(0, h.y + .085, h.z + tuck * .03); B[1].rotation.set(tuck, 0, 0); B[k.head].position.set(0, .5, .012); B[k.head].rotation.set(-tuck * .85, clamp(-look, -.7, .7), 0);
    const inv = B[1].quaternion.clone().invert(), AL = .28 * Hero.AL; for (const [u, f, s] of [[k.uar, k.far, -1], [k.ual, k.fal, 1]]) ik(B[u], B[f], new V3(s * .228, .392, 0), at(s * Q.hand[0], Q.hand[1] + .03 + dip, Q.hand[2] + .03 - s * Q.hand[0] * sw).sub(B[1].position).applyQuaternion(inv), AL, AL, new V3(s * .9, -.7, -.4), F);
    for (const [t, l, f, s] of [[k.thl, k.shl, k.ftl, 1], [k.thr, k.shr, k.ftr, -1]]) { const q = ik(B[t], B[l], new V3(s * .092, h.y - .025, h.z), at(s * Q.foot[0], Q.foot[1] + .1, Q.foot[2] + .04), .44, .42, new V3(s * .35, .3, 1), F); B[f].position.set(0, -.42, 0); B[f].quaternion.copy(q).invert(); }
    w.byaw = w.yaw = R.y + Math.PI; w.sp = damp(w.sp, clamp(v / 26, 0, 1.15), 5, dt); w.spd = 0; w.up = 0; w.low = .5; w.leanX = tuck; w.lag = damp(w.lag, clamp(-R.z, -.5, .5), 6, dt); w.air = w.sl = 0; w.root.updateMatrixWorld(true); for (const q of w.cloths) q.wave(G.time); if (w.dress.any) w.dress.tick(G.time, w, w.scale0());
  },
  // 画面の中で回して見せる形（Fitting が使う）
  model(k) { const root = new THREE.Group(), g = Car.make(k.id, k.col), h = RIDE[k.id]?.hover || 0; root.add(g); return { root, bike: 1, g, turn(a) { root.rotation.y = a - 2.3; }, tick(dt) { g.rig.tick(dt, { on: 1 }); g.position.y = .02 + (h ? h + Math.sin(g.rig.t * 1.5) * .035 : 0); }, free() { g.rig.free(); } }; },

  // ---- 専用ガチャ。持っているものも出る。かぶったら欠片をもらえる。BIKES に足した車種は、そのまま並ぶ ----
  all() { return BIKES.filter(k => k.star); }, left() { return this.all().filter(k => !this.has(k.id)); },
  odds() { return [6, 5, 4, 3].map(n => ({ n, p: BIKEPULL.rate[n], L: this.all().filter(k => k.star === n) })); },
  // n 回ぶんをまとめて決める。支払いと結果を先に保存するので、演出を飛ばしても途中で閉じても変わらない
  pull(n = 1, rnd = Math.random) {
    const s = Hunter.s, cost = BIKEPULL.cost * n; if (s.money < cost) return null; s.money -= cost; const o = this.odds(), out = [];
    for (let i = 0; i < n; i++) { let q = rnd(); const { L } = o.find(g => (q -= g.p) < 0) || o[3], it = L[Math.min(L.length - 1, rnd() * L.length | 0)], had = this.has(it.id), frag = had ? BIKEPULL.frag[it.star] : 0; s.frag = Math.min(FRAG.max, s.frag + frag); s.life.bikes[it.id] = 1; out.push({ it, isNew: !had, lv: 1, back: 0, frag }); }
    const g = s.life.blog ||= []; g.unshift(...out.map(r => [r.it.id, Date.now(), r.isNew ? 1 : 0]).reverse()); g.length = Math.min(g.length, BIKEPULL.log); Hunter.save(); return out;
  },
};
const RAD90 = Math.PI / 2;
