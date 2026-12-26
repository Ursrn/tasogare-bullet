// バイク：車より速く、小回りがきき、屋外ならどこでも足もとに呼べる。戦闘区域にも乗って入れる
// 見た目だけが違い、速さは全部同じ。動かし方は Drive（車と共用）。乗っている物は車とバイクのどちらか1台
// 見た目を足すとき：BIKES に1行（star が出やすさ）、Car.shape に同じ id の形、seat に乗る姿勢
const BIKES = [
  { id: 'b_tsubame', star: 0, name: 'つばめ', note: '配達でおなじみの小さな一台。鍵は最初から預けてある。', col: 0x3a8ac8, seat: { hip: [.86, .22], hand: [.31, 1.03, -.42], foot: [.2, .3, -.02], lean: .1 } },
  { id: 'b_yodaka', star: 4, name: '夜鷹', note: '飾りをぜんぶ外した、まっすぐな一台。夜道に単眼がともる。', col: 0x2a50b8, seat: { hip: [.9, .22], hand: [.35, 1.02, -.42], foot: [.22, .36, .12], lean: .38 } },
  { id: 'b_ponta', star: 4, name: 'ポン太', note: '丸い背中のスクーター。買い物袋は、足もとに三つまで。', col: 0x5cc8a8, seat: { hip: [.84, .34], hand: [.29, 1.02, -.36], foot: [.15, .3, -.2], lean: .06 } },
  { id: 'b_yamaarashi', star: 4, name: '山嵐', note: '背の高い、泥の似合う一台。街の段差では物足りない。', col: 0xf0c020, seat: { hip: [1, .2], hand: [.4, 1.15, -.38], foot: [.22, .4, .06], lean: .2 } },
  { id: 'b_hayabusa', star: 5, name: '紅閃', note: '伏せて乗る、赤い矢。信号の色と見まちがえないこと。', col: 0xd8182c, seat: { hip: [.94, .34], hand: [.27, .88, -.4], foot: [.21, .4, .28], lean: .85 } },
  { id: 'b_kurogane', star: 5, name: '黒鉄', note: '長い首と低い腰。急がない人のための、いちばん重い音。', col: 0x1c1c24, seat: { hip: [.7, .4], hand: [.36, 1.02, -.12], foot: [.24, .34, -.42], lean: -.06 } },
  { id: 'b_gokuya', star: 6, name: '極夜零式', note: '車輪の中には、何もない。光の輪だけが、夜を切っていく。', col: 0x12141f, seat: { hip: [.84, .38], hand: [.28, .82, -.42], foot: [.22, .36, .3], lean: .9 } },
];
for (const k of BIKES) { k.slot = 'bike'; ITEM[k.id] = k; CARS[k.id] = { two: 1, name: k.name, text: k.note, price: 0, col: k.col, top: 36, acc: 21, grip: 1.75 }; }
// frag: かぶったときにもらえる欠片
const BIKEPULL = { cost: 25000, rate: { 4: .72, 5: .23, 6: .05 }, frag: { 4: 20, 5: 50, 6: 100 } };

{
  const K = 0x17161b, M = 0xc4c8d2, D = 0x3a3c46, RZ = Math.PI / 2;
  // 車輪。fat: 太さ、sp: 輻の数
  const wheel = (A, z, r, fat = .07, sp = 5, rim = M) => { A('cloth', new THREE.TorusGeometry(r - fat, fat, Lite.on ? 6 : 10, Lite.seg(26)).rotateY(RZ), xf(0, r, z), K); A('metal', new THREE.TorusGeometry(r - fat * 1.9, .018, 6, Lite.seg(24)).rotateY(RZ), xf(0, r, z), rim); A('metal', Cyl(.05, .05, .14, 10).rotateZ(RZ), xf(0, r, z), D); for (let i = 0; i < sp; i++) A('metal', Box(.03, (r - fat * 1.7) * 2, .022), xf(0, r, z, i / sp * Math.PI, 0, 0), rim); };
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
    b_gokuya(A, r = .36) {
      for (const [z, c] of [[-.78, 0x40f0d0], [.74, 0xa868ff]]) { A('cloth', new THREE.TorusGeometry(r - .055, .055, 10, Lite.seg(32)).rotateY(RZ), xf(0, r, z), K); for (const s of [-1, 1]) A('lit', new THREE.TorusGeometry(r - .1, .016, 6, Lite.seg(32)).rotateY(RZ), xf(s * .045, r, z), c); A('metal', new THREE.TorusGeometry(r - .13, .02, 6, Lite.seg(28)).rotateY(RZ), xf(0, r, z), 0x5a6078); }
      for (const s of [-1, 1]) { A('*metal', profZ([[-.98, .3], [-.94, .52], [-.62, .74], [-.36, .7], [-.5, .56], [-.8, .46], [-.86, .3]], .045, .01), xf(s * .105, 0, 0)); A('*metal', profZ([[.1, .36], [.1, .52], [.5, .62], [.88, .5], [.94, .3], [.84, .3], [.76, .42], [.46, .48]], .045, .01), xf(s * .12, 0, 0)); }
      A('*metal', profZ([[-1.02, .7], [-.72, .94], [-.4, .98], [-.1, .9], [.16, .74], [.5, .78], [.98, 1], [1.02, .96], [.7, .66], [.4, .54], [.3, .28], [-.24, .24], [-.42, .46], [-.6, .66]], .3, .05)); A('glass', profZ([[-.84, .88], [-.6, 1.08], [-.42, 1.08], [-.42, .96]], .2, .03), null, 0x0c1020); A('cloth', profZ([[.08, .82], [.2, .79], [.52, .83], [.5, .77], [.14, .72]], .22, .02), null, K);
      for (const s of [-1, 1]) { for (const [L, c] of [[[[-.96, .71], [-.5, .84], [-.1, .8], [.2, .64]], 0x40f0d0], [[[-.36, .42], [0, .34], [.3, .4], [.62, .64], [.98, .95]], 0xa868ff]]) for (let i = 0; i + 1 < L.length; i++) A('lit', limb([s * .156, L[i][1], L[i][0]], [s * .156, L[i + 1][1], L[i + 1][0]], .011, .011, 5), null, c); } A('lit', Box(.24, .03, .03), xf(0, .735, -1.02), 0xe0fff8); A('lit', Box(.22, .025, .03), xf(0, .99, 1.01), 0xff2060); bar(A, [.28, .82, -.42], .86, -.5, K); pegs(A, .36, .3);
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
    const Q = ITEM[c.kind].seat, B = w.bones, k = BONE, R = c.g.rotation, v = Math.abs(c.v || 0), wx = Hero.W, wy = Hero.H, F = new V3(0, 0, 1), at = (x, y, z) => new V3(x / wx, y / wy, -z / wx), tuck = Q.lean + clamp(v / 36, 0, 1) * .16, bob = Math.sin(G.time * 23) * .004 * clamp(v / 12, 0, 1);
    w.root.visible = true; w.hold.visible = false; w.root.position.copy(c.g.position); w.root.rotation.set(-R.x, R.y + Math.PI, -R.z, 'YXZ'); const h = at(0, Q.hip[0] + bob, Q.hip[1]); B[0].position.copy(h); B[0].rotation.set(tuck * .6 - .1, 0, 0); B[1].position.set(0, h.y + .085, h.z + tuck * .03); B[1].rotation.set(tuck, 0, 0); B[k.head].position.set(0, .5, .012); B[k.head].rotation.set(-tuck * .85, clamp(-look, -.7, .7), 0);
    const inv = B[1].quaternion.clone().invert(), AL = .28 * Hero.AL; for (const [u, f, s] of [[k.uar, k.far, -1], [k.ual, k.fal, 1]]) ik(B[u], B[f], new V3(s * .228, .392, 0), at(s * Q.hand[0], Q.hand[1] + .03, Q.hand[2] + .03).sub(B[1].position).applyQuaternion(inv), AL, AL, new V3(s * .9, -.7, -.4), F);
    for (const [t, l, f, s] of [[k.thl, k.shl, k.ftl, 1], [k.thr, k.shr, k.ftr, -1]]) { const q = ik(B[t], B[l], new V3(s * .092, h.y - .025, h.z), at(s * Q.foot[0], Q.foot[1] + .1, Q.foot[2] + .04), .44, .42, new V3(s * .35, .3, 1), F); B[f].position.set(0, -.42, 0); B[f].quaternion.copy(q).invert(); }
    w.byaw = w.yaw = R.y + Math.PI; w.sp = damp(w.sp, clamp(v / 26, 0, 1.15), 5, dt); w.spd = 0; w.up = 0; w.low = .5; w.leanX = tuck; w.lag = damp(w.lag, clamp(-R.z, -.5, .5), 6, dt); w.air = w.sl = 0; w.root.updateMatrixWorld(true); for (const q of w.cloths) q.wave(G.time); if (w.dress.any) w.dress.tick(G.time, w, w.scale0());
  },
  // ガチャの画面で回して見せる形（Fitting が使う）
  model(k) { const root = new THREE.Group(), g = Car.make(k.id, k.col); g.position.y = .02; root.add(g); return { root, bike: 1, turn(a) { root.rotation.y = a - 2.3; }, tick() {} }; },

  // ---- 専用ガチャ。持っているものも出る。かぶったら欠片をもらえる ----
  all() { return BIKES.filter(k => k.star); }, left() { return this.all().filter(k => !this.has(k.id)); },
  odds() { return [6, 5, 4].map(n => ({ n, p: BIKEPULL.rate[n], L: this.all().filter(k => k.star === n) })); },
  // 支払いと結果を先に保存するので、演出の途中で閉じても失われない
  pull(rnd = Math.random) {
    const s = Hunter.s; if (s.money < BIKEPULL.cost) return null; s.money -= BIKEPULL.cost; let q = rnd(); const o = this.odds(), { L } = o.find(g => (q -= g.p) < 0) || o[2], it = L[Math.min(L.length - 1, rnd() * L.length | 0)], had = this.has(it.id), frag = had ? BIKEPULL.frag[it.star] : 0;
    s.frag = Math.min(FRAG.max, s.frag + frag); s.life.bikes[it.id] = 1; Hunter.save(); return [{ it, isNew: !had, lv: 1, back: 0, frag }];
  },
};
const RAD90 = Math.PI / 2;
