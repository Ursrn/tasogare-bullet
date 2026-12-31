// 路地裏の3人：素顔のスキン。ギャング、学ラン、スカジャン。形と絵は mdl/（gang、ran、ska）、顔と髪は kao2.js の Kao.ST
// 「仕立屋の夜」に★5で入る。ramp などの色は、画質が「超軽量」のときの今までの体と、一覧や演出の色に使う
const ROJI = [
  { id: 'k_gang', star: 5, name: '陽だまりの顔役', pose: '胸の金の鎖をつまみ上げ、手招きで相手を呼ぶ。', note: '赤いバンダナに黒いスカーフ。この通りで揉めるなら、まず挨拶がいる。', ramp: [0x140c0c, 0x3a1c1e, 0x8c3a2c, 0xe8d4ac], glow: 0xffb83c, acc: 0xd0202c, mark: 0xffd070, plate: 0x1a1214 },
  { id: 'k_ran', star: 5, name: '黄昏上等', pose: '金髪を両手でかき上げ、学ランの襟を正す。', note: '炎のすそは自分で縫った。卒業式には出ていないが、喧嘩には全部出席している。', ramp: [0x08080c, 0x15151c, 0x7c1c18, 0xf4e6cc], glow: 0xffa62c, acc: 0xe01c20, mark: 0xffc84a, plate: 0x101016 },
  { id: 'k_ska', star: 5, name: '月夜の昇り鯉', pose: '襟をつかんで上着をはたき、親指で背中の鯉を指す。', note: '背中の鯉は、月まで登る途中。袖の波は、縫い目がひとつも途切れていない。', ramp: [0x0a0e20, 0x1c2850, 0x4a66b0, 0xf4ead2], glow: 0x9a9cff, acc: 0xe8482c, mark: 0xd8dcff, plate: 0x141a34 },
];
for (const k of ROJI) { k.slot = 'skin'; ITEM[k.id] = k; }
// 一覧では、期間限定の前に並べる
{ const i = SKINS.findIndex(k => k.lim); SKINS.splice(i < 0 ? SKINS.length : i, 0, ...ROJI); }
// ピックアップにも、順番の最後に足す
SKUP[5].push(...ROJI.map(k => k.id));
// 待機モーション。決まりは idle.js と同じ
Object.assign(IDLES, {
  // 胸の鎖をつまんで揺らし、あごを上げて、手のひらで二度手招きする
  k_gang: { T: 9, f(t, I, E) {
    const a = E(t, .3, 1.1, 3.4, 4), b = E(t, 4.2, 5.1, 7.2, 8.4), s = Math.sin((t - 1.2) * 6) * E(t, 1.1, 1.4, 2.9, 3.3), w = Math.max(0, Math.sin((t - 5.1) * 5.2)) * E(t, 5, 5.2, 7, 7.3); I.lw = a + b;
    if (t < 4.1) I.lh.set(.08 + s * .012, .20 + Math.abs(s) * .035, .20); else I.lh.set(.33, .24 + w * .12, .44 - w * .10);
    I.lq = a * .3 - b * .7; I.hx = .30 * a - .20 * b; I.hy = .10 * a + .16 * b; I.hz = -.12 * b + .04 * a; I.cy = .06 * a - .14 * b; I.cx = .04 * a - .06 * b; I.cr = -.03 * b; I.px = .5 * a - .7 * b; I.gu = w * .2; I.fs = a * .75 + w * .5;
  } },
  // 両手で髪をかき上げ、襟を引いて前を向く
  k_ran: { T: 9, f(t, I, E) {
    const a = E(t, .3, 1.2, 3.1, 3.9), b = E(t, 4.4, 5.2, 7, 8.2), u = smooth(1.2, 2.9, t), p = Math.sin((t - 5.3) * 9) * E(t, 5.2, 5.4, 5.9, 6.2); I.lw = a + b;
    if (t < 4.1) { I.rw = a; I.lh.set(.15, lerp(.62, .70, u), lerp(.13, -.05, u)); I.rh.set(-.15, lerp(.62, .70, u), lerp(.13, -.05, u)); } else { I.rw = b; I.lh.set(.14 + p * .02, .27 - p * .02, .165); I.rh.set(-.14 - p * .02, .27 - p * .02, .165); }
    I.hx = .12 * a * (1 - u) - .24 * a * u - .10 * b; I.cx = -.08 * a * u + .03 * b; I.py = .010 * a * u; I.hy = .30 * E(t, 6, 6.4, 7, 7.8); I.hz = -.08 * E(t, 6, 6.4, 7, 7.8); I.px = -.4 * a + .5 * b; I.gu = a * u * .3 + Math.abs(p) * .3; I.fs = b * .8;
  } },
  // 襟をつかんで上着をはたき、体をひねって、親指で背中を指す
  k_ska: { T: 9.5, f(t, I, E) {
    const a = E(t, .3, 1, 3, 3.6), b = E(t, 4, 5, 7.4, 8.7), p = Math.max(0, Math.sin((t - 1.3) * 7)) * E(t, 1.2, 1.35, 2.7, 2.9), d = Math.sin((t - 5.4) * 6) * E(t, 5.2, 5.5, 6.6, 6.9); I.lw = a + b;
    if (t < 3.8) { I.rw = a; I.lh.set(.14 + p * .05, .22 - p * .02, .175 + p * .05); I.rh.set(-.14 - p * .05, .22 - p * .02, .175 + p * .05); } else I.lh.set(.27, .50 + d * .02, .10 - d * .03);
    I.hx = .14 * a - .08 * b; I.cy = -.34 * b; I.hy = .46 * b; I.hz = .10 * b; I.cx = .03 * a - .04 * b; I.px = -.6 * b; I.gu = p * .5; I.gx = p * .2; I.fs = Math.max(a * .85, b * .8);
  } },
});
