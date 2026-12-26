// 旧払暁市の地下：放置された2つの駅、線路、保守通路。スラムの「旧払暁中央駅」から廃墟の「旧払暁東駅」まで、実際に歩いて抜けられる
// 深さ：改札のある階 -4.2、ホーム -7、線路 -8。上の道は厚い床（solid）で支えるので、地上はふつうに歩ける
const UND = {
  x0: 728, x1: 1000, z0: 102, z1: 122, rail: -8, plat: -7, conc: -4.2,
  H1: [731, 110, 738, 114], H2: [953, 110, 960, 114], // 地上へ出る階段の穴
  M: [838, 66, 842, 102], P: [830, 46, 850, 66], // 保守通路と、その奥のポンプ室
};
// 旧払暁市の掘り下げた所。車やバイクは、上に床があれば通れる（World.low）
const FPITS = [[UND.x0, UND.z0, UND.x1, UND.z1, UND.rail], [...UND.M, UND.plat], [...UND.P, UND.plat], [955, -36, 965.5, -14, -3], [1092, -98, 1110, -78, -4]];
Object.assign(City, {
  // 街を組む前に、穴と深さを登録する
  fugyoPits(W) {
    Fug.holes = [UND.H1, UND.H2, [955, -36, 965.5, -14], [1092, -84, 1098, -78]]; for (const [x0, z0, x1, z1, y] of FPITS) W.pits.push({ x0, z0, x1, z1, y, open: Fug.holes.filter(h => h[0] >= x0 && h[2] <= x1 && h[1] >= z0 && h[3] <= z1) });
  },
  // 地下の壁。x か z にのびる
  uwall(W, x0, z0, x1, z1, y0, y1, c = 0x5c6266, mat = 'concrete') { const w = Math.max(.3, x1 - x0), d = Math.max(.3, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, X = w > d, L = X ? w : d; for (let t = 0; t < L; t += 14) { const l = Math.min(14, L - t); W.b.add(mat, X ? Box(l, y1 - y0, d) : Box(w, y1 - y0, l), xf(X ? x0 + t + l / 2 : x, (y0 + y1) / 2, X ? z : z0 + t + l / 2), c); } W.solid(x - w / 2, y0, z - d / 2, x + w / 2, y1, z + d / 2, 'concrete'); },
  underParts() {
    const A = (x0, x1, f) => Fug.part('u' + x0, x0, 100, x1, 124, f), U = UND;
    A(728, 790, function (W, r) { this.ustation(W, r, 728, 790, U.H1, 1, 16); }); A(790, 850, function (W, r) { this.utunnel(W, r, 790, 850); }); A(850, 905, function (W, r) { this.utunnel(W, r, 850, 905); }); A(905, 968, function (W, r) { this.ustation(W, r, 905, 968, U.H2, -1, 17); }); A(968, 1000, function (W, r) { this.uend(W, r); });
    Fug.part('um', 828, 44, 852, 104, function (W, r) { this.umaint(W, r); });
  },
  // 地下の床と天井（＝上の道の床）。穴の所は抜く
  ushell(W, x0, x1, hole) {
    const U = UND, zc = (U.z0 + U.z1) / 2, w = x1 - x0, x = (x0 + x1) / 2; W.b.add('concrete', Box(w, .2, U.z1 - U.z0), xf(x, U.rail - .1, zc), 0x44484a); const roof = (a, b, c, d) => { if (c - a < .05 || d - b < .05) return; W.b.add('concrete', Box(c - a, .3, d - b), xf((a + c) / 2, -.2, (b + d) / 2), 0x50565a); W.solid(a, -.35, b, c, 0, d, 'concrete'); };
    if (hole) { const [a, b, c, d] = hole; roof(x0, U.z0, x1, b); roof(x0, d, x1, U.z1); roof(x0, b, a, d); roof(c, b, x1, d); } else roof(x0, U.z0, x1, U.z1);
    // 外側の壁
    this.uwall(W, x0, U.z1, x1, U.z1 + .3, U.rail, -.02, 0x586064); const m = U.M; if (m[0] > x0 && m[2] < x1) { this.uwall(W, x0, U.z0 - .3, m[0], U.z0, U.rail, -.02, 0x586064); this.uwall(W, m[2], U.z0 - .3, x1, U.z0, U.rail, -.02, 0x586064); W.b.add('concrete', Box(m[2] - m[0], -.02 - U.plat - 2.7, .3), xf((m[0] + m[2]) / 2, (U.plat + 2.7 - .02) / 2, U.z0 - .15), 0x586064); } else this.uwall(W, x0, U.z0 - .3, x1, U.z0, U.rail, -.02, 0x586064);
  },
  // 線路2本。枕木、折れたレール、水たまり
  utrack(W, r, x0, x1, wet) {
    const Y = UND.rail; for (const z of [109.6, 114.4]) { for (const s of [-.72, .72]) for (let x = x0; x < x1; x += 10) if (r() < .9) W.b.add('metal', Box(Math.min(10, x1 - x) - .06, .14, .08), xf(x + Math.min(10, x1 - x) / 2, Y + .16, z + s, 0, 0, r() < .12 ? .02 : 0), 0x6a4a3a); for (let x = x0 + .5; x < x1; x += 1.2) if (r() < .88) W.b.add('wood', Box(.26, .1, 2.3), xf(x, Y + .05, z, 0, (r() - .5) * .08), 0x3c3430); }
    if (wet) { const a = x0 + (x1 - x0) * .2, b = x0 + (x1 - x0) * .8; W.b.add('glass', Box(b - a, .02, 9.4), xf((a + b) / 2, Y + .22, 112), 0x1c2c30); } for (let i = 0; i < (x1 - x0) / 7; i++) W.stamp('fdust', x0 + r() * (x1 - x0), Y + .02, 108 + r() * 8, r() * 6);
  },
  // 駅。side: 1 は東へ、-1 は西へ階段が下りる。改札の階は、階段のそばに中2階として載っている
  ustation(W, r, x0, x1, H, side, name) {
    const U = UND, tile = 0x8a9490, dk = 0x4e565a, zc = 112; W.b.far = false; this.ushell(W, x0, x1, H); this.utrack(W, r, x0, x1, side < 0);
    // ホーム2面
    for (const [a, b, s] of [[U.z0, 107, 1], [117, U.z1, -1]]) { W.b.add('concrete', Box(x1 - x0, 1, b - a), xf((x0 + x1) / 2, U.plat - .5, (a + b) / 2), 0x6a6e6e); W.solid(x0, U.rail, a, x1, U.plat, b, 'concrete'); const e = s > 0 ? b : a; W.b.add('concrete', Box(x1 - x0, .02, .4), xf((x0 + x1) / 2, U.plat + .012, e - s * .7), 0xb89a30); for (let x = x0 + 5; x < x1 - 2; x += 9) { const z = e - s * 1.7; W.b.add('plaster', Box(.55, 2.4, .55), xf(x, U.plat + 1.2, z), tile); W.solid(x - .28, U.plat, z - .28, x + .28, U.plat + 6.6, z + .28, 'plaster'); } }
    // ホームから線路へ下りる段
    for (const [x, z, d] of [[x0 + 8, 107, 1], [x1 - 9, 117, -1]]) this.stair(W, x, z + d * 1.35, 'z', -d, 3, U.rail, 1 / 3, .45, 2.2, 'concrete', 0x5a5e60, U.rail);
    // 改札の階（床 -4.2）
    const c0 = side > 0 ? H[2] : H[0] - 30, c1 = side > 0 ? H[2] + 30 : H[0], y = U.conc, S = side > 0 ? [c0 + 17, c0 + 25] : [c0 + 5, c0 + 13], sl = (a, b, c, d) => { if (c - a > .05 && d - b > .05) W.box((a + c) / 2, y - .4, (b + d) / 2, c - a, .4, d - b, 'concrete', 0x767c7a); };
    sl(c0, U.z0, S[0], U.z1); sl(S[1], U.z0, c1, U.z1); sl(S[0], U.z0, S[1], U.z0 + .5); sl(S[0], U.z0 + 3.1, S[1], U.z1 - 3.1); sl(S[0], U.z1 - .5, S[1], U.z1); for (const z of [U.z0 + 1.8, U.z1 - 1.8]) { side > 0 ? this.stair(W, S[0] + 5.5, z, 'x', -1, 10, U.plat, .28, .55, 2.6, 'concrete', 0x7c8280) : this.stair(W, S[1] - 5.5, z, 'x', 1, 10, U.plat, .28, .55, 2.6, 'concrete', 0x7c8280); }
    for (const z of [U.z0 + 3.15, U.z1 - 3.15]) W.box((S[0] + S[1]) / 2, y, z, S[1] - S[0], 1, .1, 'metal', 0x4a5256); for (const z of [U.z0 + 1.8, U.z1 - 1.8]) W.box(side > 0 ? S[1] + .05 : S[0] - .05, y, z, .1, 1, 2.6, 'metal', 0x4a5256); const e = side > 0 ? c1 : c0; W.box(e - side * .06, y, zc, .12, 1.05, U.z1 - U.z0, 'metal', 0x4a5256); W.b.add('concrete', Box(.3, .9, U.z1 - U.z0), xf(e, y - .4, zc), dk);
    // 改札の階を支える柱
    for (const x of [c0 + 6, c0 + 14, c0 + 27]) for (const z of [108.2, 115.8]) { W.box(x, U.rail, z, .7, -.4 + y - U.rail, .7, 'concrete', 0x5e6466); W.box(x, y, z, .6, -y - .35, .6, 'plaster', tile); }
    // 地上への階段。下は埋めておく
    side > 0 ? this.stair(W, H[2], zc, 'x', -1, 14, y, .3, .5, 4, 'concrete', 0x868c8a, U.rail) : this.stair(W, H[0], zc, 'x', 1, 14, y, .3, .5, 4, 'concrete', 0x868c8a, U.rail); for (const z of [H[1] - .15, H[3] + .15]) { W.b.add('plaster', Box(H[2] - H[0], -y, .3), xf((H[0] + H[2]) / 2, y / 2, z), tile); W.solid(H[0], U.rail, z - .15, H[2], -.02, z + .15, 'plaster'); } const bx = side > 0 ? H[0] : H[2]; W.solid(bx - .15, U.rail, H[1], bx + .15, -.05, H[3], 'plaster');
    { const bk = side > 0 ? c0 : c1; for (const [a, b] of [[U.z0, H[1]], [H[3], U.z1]]) this.uwall(W, bk - .15, a, bk + .15, b, y - .4, -.02, 0x7a8480, 'plaster'); }
    // 壊れた改札。腕木は折れて、どこからでも通れる
    const gx = side > 0 ? c0 + 10 : c1 - 10; for (const z of [103.4, 106.2, 109, 111.8, 114.6, 117.4, 120.2]) { if (r() < .16) { W.stamp('fdust', gx, y, z, r() * 6); continue; } W.stamp('fgate', gx, y, z, (r() - .5) * .12); W.solid(gx - .75, y, z - .15, gx + .75, y + 1, z + .15, 'metal'); } W.b.add('metal', Box(.3, .7, 16), xf(gx, y + 3.1, zc), 0x20282c); this.fsign(gx - side * .2, y + 3.1, zc, -side * Math.PI / 2, 6, name, true);
    for (const [x, z, a] of [[gx + 4 * side, 120.6, Math.PI], [gx - 5 * side, 103, 0]]) { W.stamp('vend', x, y, z, a, 0x4a5a5e); W.solid(x - .5, y, z - .4, x + .5, y + 1.9, z + .4, 'metal'); } for (let i = 0; i < 5; i++) W.stamp('fchair', c0 + 4 + r() * 22, y, 105 + r() * 13, r() * 6, 0x5a5650); for (let i = 0; i < 7; i++) W.stamp('fdust', c0 + 2 + r() * 26, y, 104 + r() * 16, r() * 6);
    // 灯り。ほとんどが切れ、いくつかだけが残っている
    for (let x = x0 + 4; x < x1; x += 11) for (const z of [104.4, 119.6]) { const on = r() < .4, yy = x > c0 - 1 && x < c1 + 1 ? y - .5 : -.45; W.b.add('metal', Box(1.8, .08, .3), xf(x, yy, z), 0x2a3032); if (on) { W.b.add('lit', Box(1.6, .03, .2), xf(x, yy - .06, z), side > 0 ? 0xb8a878 : 0x6a98a0); W.glow(x, U.plat + .03, z, 7, 4.6, side > 0 ? 0x3c3018 : 0x14282c); } } for (let i = 0; i < 3; i++) { const x = c0 + 5 + i * 10; if (i === 1 && side < 0) continue; W.b.add('lit', Box(2, .04, .22), xf(x, -.42, zc), side > 0 ? 0xc0b080 : 0x7098a0); W.glow(x, y + .03, zc, 9, 9, side > 0 ? 0x4a3c20 : 0x182c30); }
    for (let i = 0; i < 4; i++) this.fsign(x0 + 9 + i * 14, U.plat + 2, i % 2 ? U.z0 + .06 : U.z1 - .06, i % 2 ? 0 : Math.PI, 4, i % 2 ? name : [18, 13, 24, 15][i]);
    for (const x of [x0 + 14, x1 - 16]) for (const z of [103, 121]) { W.stamp('bench', x, U.plat, z, z < 112 ? 0 : Math.PI); W.solid(x - .85, U.plat, z - .26, x + .85, U.plat + .5, z + .26, 'wood'); }
    if (side > 0) { // スラムの駅：ホームに人が住みついている
      for (let i = 0; i < 5; i++) { const x = 771 + i * 3.4; W.stamp('tarp', x, U.plat + 2, 103.8, 0, pick2(r, [0x7a3038, 0x3a5060, 0x6a5a34]), 2.8, 1, 2.6); W.stamp('fbed', x, U.plat, 103.2, Math.PI / 2, pick2(r, [0x6a3a3a, 0x3a4a5a, 0x5a5a3a])); W.solid(x - .95, U.plat, 102.7, x + .95, U.plat + .5, 103.7, 'cloth'); } W.stamp('fire', 768, U.plat, 104.4, 0); W.solid(767.7, U.plat, 104.1, 768.3, U.plat + .86, 104.7, 'metal'); W.glow(768, U.plat + .04, 104.4, 6, 6, 0x6a2c10); W.stamp('bulbs', 777, U.plat + 2.6, 105, 0, 0xffffff, 2); this.spot('f_lore_plat', 785, 104, '柱に刻まれた文字を読む', 'fnote', U.plat, 1.8);
    } else { // 廃墟の駅：止まったままの電車。1両だけ、中に入れる
      const car = (a, b, z, open) => { const Y = U.plat, c = 0x5a6668, m = (a + b) / 2; W.b.add('metal', Box(b - a, .5, 2.5), xf(m, Y - .55, z), 0x24282a); W.box(m, Y - .3, z, b - a, .3, 2.8, 'metal', 0x4a4e50); W.box(m, Y + 2.35, z, b - a, .2, 2.8, 'metal', c); W.box(m, Y, z - 1.35, b - a, 2.35, .1, 'metal', c); for (const s of [a, b]) W.box(s, Y, z, .12, 2.35, 2.8, 'metal', c); W.b.add('metal', Box(b - a + .02, .3, 2.84), xf(m, Y + .7, z), 0x7a4a34); if (open) { const D = [a + 4, m, b - 4]; let p = a; for (const d of [...D, b + .9]) { W.box((p + d - .9) / 2, Y, z + 1.35, d - .9 - p, 2.35, .1, 'metal', c); p = d + .9; } for (let x = a + 1; x < b; x += 1.6) if (!D.some(d => Math.abs(d - x) < 1.4)) W.b.add('cloth', Box(1.3, .4, .5), xf(x, Y + .3, z - 1), 0x5a3438); for (let x = a + 2; x < b; x += 3) W.b.add('metal', Box(.05, 2.3, .05), xf(x, Y + 1.15, z), 0x8a9294); W.b.add('lit', Box(.9, .03, .16), xf(m + 3, Y + 2.3, z), 0x8ab0b0); W.glow(m + 3, Y + .03, z, 4, 2.6, 0x1c3438); } else { W.solid(a, U.rail, z - 1.4, b, Y + 2.5, z + 1.4, 'metal'); for (let x = a + 2; x < b; x += 2.6) W.b.add('glass', Box(1.7, .9, .04), xf(x, Y + 1.5, z + 1.42), 0x14191c); } };
      car(908, 926, 115.5, 1); car(944, 962, 108.5, 0); this.spot('f_lore_car', 911, 115.5, '座席の下の手帳を読む', 'fnote', U.plat, 1.8); for (let i = 0; i < 4; i++) W.stamp('fheap', 930 + r() * 10, U.rail, 110 + r() * 6, r() * 6, 0xffffff, .8, .7, .8);
    }
  },
  // 線路だけの区間。両わきは狭く、点検用の通路が付く
  utunnel(W, r, x0, x1) {
    const U = UND; W.b.far = false; this.ushell(W, x0, x1); this.utrack(W, r, x0, x1, x0 > 820); for (const [a, b] of [[U.z0, 106], [118, U.z1]]) { const m = U.M, cut = a === U.z0 && m[0] >= x0 && m[2] <= x1; W.b.add('concrete', Box(x1 - x0, 1, b - a), xf((x0 + x1) / 2, U.plat - .5, (a + b) / 2), 0x565c5e); W.solid(x0, U.rail, a, x1, U.plat, b, 'concrete'); }
    for (let x = x0 + 3; x < x1; x += 7.5) { for (const z of [106.3, 117.7]) W.box(x, U.rail, z, .8, 7.65, .6, 'concrete', 0x50565a); W.b.add('concrete', Box(.7, .8, 12), xf(x, -.75, 112), 0x4a5054); } for (const [y, c] of [[-1.6, 0x4a3a34], [-2, 0x3a444a], [-2.3, 0x5a4a30]]) W.b.add('metal', Box(x1 - x0, .12, .12), xf((x0 + x1) / 2, y, U.z1 - .2), c);
    for (let x = x0 + 6; x < x1; x += 15) { const on = r() < .55; W.b.add('metal', Box(.3, .3, .2), xf(x, -4.2, U.z1 - .14), 0x2a3032); if (on) { W.b.add('lit', Box(.2, .2, .08), xf(x, -4.2, U.z1 - .28), 0xc87838); W.glow(x, U.plat + .03, U.z1 - 1.8, 6, 4, 0x3a2010); W.glow(x, U.rail + .24, 114, 8, 7, 0x1c1008); } } for (let i = 0; i < 4; i++) { const x = x0 + 5 + r() * (x1 - x0 - 10); W.stamp('fheap', x, U.rail, r() < .5 ? 109.4 : 114.6, r() * 6, 0xffffff, .6, .5, .6); } for (const [z, d] of [[106, 1], [118, -1]]) this.stair(W, x0 + 9, z + d * 1.35, 'z', -d, 3, U.rail, 1 / 3, .45, 2, 'concrete', 0x5a5e60, U.rail); if (x0 > 840) this.fsign(x1 - 12, -3.6, U.z1 - .1, Math.PI, 4, 17); else this.fsign(x0 + 8, -3.6, U.z1 - .1, Math.PI, 4, 16);
  },
  // 東の行き止まり。封鎖区域の下へ続く線路は、厚い扉でふさがれている
  uend(W, r) {
    const U = UND; W.b.far = false; this.ushell(W, 968, 1000); this.utrack(W, r, 968, 996); for (const [a, b] of [[U.z0, 107], [117, U.z1]]) { W.b.add('concrete', Box(32, 1, b - a), xf(984, U.plat - .5, (a + b) / 2), 0x5a6062); W.solid(968, U.rail, a, 1000, U.plat, b, 'concrete'); } for (let i = 0; i < 6; i++) { const x = 974 + r() * 14, z = 109 + r() * 6; W.stamp('fheap', x, U.rail, z, r() * 6, 0xffffff, 1, .9, 1); W.solid(x - .9, U.rail, z - .9, x + .9, U.rail + .5, z + .9, 'concrete'); }
    W.box(996, U.rail, 112, 1.6, 7.6, 20, 'metal', 0x3a4246); for (let i = 0; i < 5; i++) W.b.add('metal', Box(.3, 7.4, .5), xf(995.1, -4.2, 104 + i * 4), 0x2a3034); this.fsign(995, -3.6, 112, -Math.PI / 2, 7, 22); W.b.add('lit', Box(.1, .16, 6), xf(995, -1.6, 112), 0xc01818); W.glow(990, U.rail + .24, 112, 12, 10, 0x380808); W.stamp('fcam', 995.1, -2.2, 119, -Math.PI / 2); this.spot('f_lore_door', 993.4, 120, '厚い扉に耳をあてる', 'fnote', U.plat, 2.4);
  },
  // 保守通路と、奥のポンプ室
  umaint(W, r) {
    const [a, b, c, d] = UND.M, [e, f, g, h] = UND.P, Y = UND.plat; W.b.far = false; W.b.add('concrete', Box(c - a, .2, d - b), xf((a + c) / 2, Y - .1, (b + d) / 2), 0x4c5254); W.b.add('concrete', Box(g - e, .2, h - f), xf((e + g) / 2, Y - .1, (f + h) / 2), 0x505658); this.uwall(W, a - .3, b, a, d - .3, Y, -.02, 0x586064); this.uwall(W, c, b, c + .3, d - .3, Y, -.02, 0x586064); this.uwall(W, e - .3, f, e, h, Y, -.02, 0x4e585a); this.uwall(W, g, f, g + .3, h, Y, -.02, 0x4e585a); this.uwall(W, e, f - .3, g, f, Y, -.02, 0x4e585a); this.uwall(W, e, h, a, h + .3, Y, -.02, 0x4e585a); this.uwall(W, c, h, g, h + .3, Y, -.02, 0x4e585a);
    for (const [x0, z0, x1, z1, y] of [[a, b, c, d, -4], [e, f, g, h, -2.6]]) { W.b.add('concrete', Box(x1 - x0, .2, z1 - z0), xf((x0 + x1) / 2, y, (z0 + z1) / 2), 0x444a4e); W.solid(x0, -.35, z0, x1, 0, z1, 'concrete'); } for (let z = b + 3; z < d; z += 6) { W.b.add('metal', Cyl(.14, .14, 6, 8).rotateX(Math.PI / 2), xf(a + .3, Y + 2.4, z), 0x6a4a3a); const on = r() < .5; if (on) { W.b.add('lit', Box(.16, .1, .5), xf(c - .1, Y + 2.2, z), 0xc83018); W.glow((a + c) / 2, Y + .03, z, 4, 6, 0x3a0c08); } }
    for (const [x, z] of [[834, 52], [834, 59], [846, 52]]) { W.b.add('metal', Cyl(1.3, 1.3, 2.4, 18), xf(x, Y + 1.2, z), 0x4a6064); W.b.add('metal', Cyl(.3, .3, 3, 10), xf(x, Y + 3, z), 0x6a4a3a); W.solid(x - 1.2, Y, z - 1.2, x + 1.2, Y + 2.4, z + 1.2, 'metal'); } W.box(846, Y, 62.4, 2.4, 1, .9, 'metal', 0x3a4448); W.b.add('lit', Box(1.4, .5, .04), xf(846, Y + 1.3, 62.6), 0x2a6a5a); W.b.add('lit', Box(2, .06, .3), xf(840, -2.8, 56), 0x90b0a8); W.glow(840, Y + .03, 56, 12, 12, 0x1c3430); const q = xf(841, Y, 48.4); W.stamp('fbed', 838, Y, 47.6, Math.PI / 2, 0x3a4a4a); W.solid(837, Y, 47.1, 839, Y + .5, 48.1, 'cloth'); this.put.crate(841.6, 47.4, .9, Y); this.spot('f_pump', 841.6, 48.8, '寝床のそばの木箱を開ける', 'cache', Y, 1.8); this.spot('f_lore_pump', 846, 60.8, '点検日誌を読む', 'fnote', Y, 1.8);
  },
});
