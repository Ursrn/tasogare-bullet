// 服屋「玉虫」：いまあるスキンの色違い24着と、その染め方、街の店、ショーケース、買う画面
// 色違いは SKINS に入れない（調達の品ぞろえに混ざらないように）。ITEM には入れるので、保存、着替え、名札、相手の画面はスキンと同じ仕組みで動く
// 形、待機モーション、布の動きは元の衣装のまま。元の色で組み立てたあとに、頂点の色、材質の色、布の絵をまとめて染めかえる
const DYEPRICE = { 4: 20000, 5: 35000, 6: 1000000 };
// of: 元の衣装。ramp、glow、acc、mark、plate: 元の衣装の同じ欄の色が、この色に変わる（意味は skin.js の先頭）。x: ほかに決めておく [元の色, 染めた色]
const DYES = [
  { of: 'k_shinku', id: 'c_shinku', name: '白夜の残響', tint: '白 × 瑠璃 × 金', note: '夜の来ない街で仕立てた一着。胸の灯りは、鼓動より半拍だけ早く光る。', ramp: [0x2c3650, 0xdde4ee, 0xf3f6fb, 0xd8a840], glow: 0x3ab4ff, acc: 0xdcac44, mark: 0x2a6ae0, plate: 0xeef2f8, x: [[0x8e0f20, 0x12409a], [0x7c0c1e, 0x123a8c], [0xb4162c, 0x1e5cc8], [0xe0283c, 0x3a8cf0], [0x1a070c, 0x061024], [0x4a0c18, 0x0c2a60], [0x8a1426, 0x1a4aa0], [0x14101a, 0xf0ead8], [0x4a0612, 0x0a2458], [0xff2a40, 0x3a9cff], [0xffd0c8, 0xd8f0ff]] },
  { of: 'bd_god', id: 'c_god', name: 'GODFATHER 白の夜会', tint: '生成り × 翠 × 金', note: '年に一度、敵も味方も同じ卓につく夜だけの白。染みがついたことは、まだない。', ramp: [0xa8a296, 0xe2ded4, 0xf2efe8, 0xd0a448], glow: 0x04180f, acc: 0x14583e, mark: 0xb8903c, plate: 0x4a4a48, x: [[0x26040f, 0x04180f], [0x460a1b, 0x0c3a28], [0x570f23, 0x145038], [0x5a1026, 0x125038], [0xa4abb8, 0xd8b050], [0x8f959f, 0xc89c40]] },
  { of: 'bd_gik', id: 'c_gik', name: '義侠 青龍', tint: '濃紺 × 群青 × 銀青', note: '東の空を背負う龍。朱の龍とは、二度だけ会って、二度とも黙ってすれ違った。', ramp: [0x04070e, 0x0e1830, 0x1e3052, 0xc8d4e4], glow: 0x08203c, acc: 0x1c64b0, mark: 0x5a7090, plate: 0x1c2638, x: [[0x6e1a10, 0x0e3a6c], [0xa62c16, 0x1a64a8], [0x8a2212, 0x124c8a], [0x7a1c10, 0x0f3e74], [0xd9a24a, 0xb8d0e8], [0x4e100b, 0x0c2a54], [0x7a0e1c, 0x1c4c98], [0xb27620, 0x1a6a9a], [0xd79c38, 0x2a9ac8], [0xefc25c, 0x6ad0ea], [0xf9dc8c, 0xc0f4ff], [0xc98d2c, 0x2488b8], [0xe0ab48, 0x44b4dc], [0x8c5a14, 0x0e4a74], [0xa8721e, 0x186090], [0xf0e4c4, 0xeaf4ff], [0xc9a878, 0x90b4d8], [0xa82c18, 0x6a80b0], [0xd2481f, 0xa8bce0], [0xef8a3c, 0xeaf2ff], [0xc23a1c, 0x8aa4d4], [0xe2652a, 0x5ae0f0], [0xb8321e, 0x2a90d0]] },
  { of: 'k_kikou', id: 'c_kikou', name: '機巧・弐式', tint: '葡萄酒 × 白銀', note: '零式の設計図を、裏から読んで組み立てたもの。歯車は、今度こそ回る。', ramp: [0x180a10, 0x7a1c34, 0xb4bcc8, 0xf4f8ff], glow: 0xff5a7a, acc: 0xe0e6f0, mark: 0xff5a7a, plate: 0x8a92a0 },
  { of: 'k_ou', id: 'c_ou', name: '夜明けの王', tint: '空色 × 白銀 × 金', note: '日が昇るあいだだけの王。戴冠式は、毎朝ある。', ramp: [0x081a30, 0x2a6ea4, 0xd4dce8, 0xffffff], glow: 0x8ae8ff, acc: 0xffc850, mark: 0xf0f8ff, plate: 0x143a5c },
  { of: 'k_hoshi', id: 'c_hoshi', name: '流星の漂流者', tint: '橙 × 臙脂 × 白', note: '落ちてくる途中で一度だけ願いごとをされた。叶え方は、いま調べている。', ramp: [0x240a10, 0x8a2a20, 0xe0803a, 0xfff0dc], glow: 0xffb04a, acc: 0xff6a4a, x: [[0x0a0c34, 0x2a0818], [0x33208a, 0x8a2030], [0x7a3ac8, 0xe06a2a], [0x122a7a, 0x5a1420], [0x5ad0ff, 0xffe08a], [0xe0c8ff, 0xfff4d0], [0xd8ccff, 0xffe4b0]] },
  { of: 'k_denno', id: 'c_denno', name: '翠緑の案内人', tint: '深緑 × 蛍光の緑', note: '「その角は、もうありません」。地図のほうが先に、街を忘れることもある。', ramp: [0x050f0a, 0x14301f, 0x2c6a44, 0xa8f0bc], glow: 0x3aff8a, acc: 0xd0ff7a, mark: 0x3aff8a, plate: 0x10241a },
  { of: 'bd_enf', id: 'c_enf', name: 'ENFORCER 群青', tint: '濃い群青 × 青い光', note: '同じ仕事を、もう少し静かにやる班の色。', ramp: [0x070d1a, 0x182848, 0x34507e, 0xc0d0e8], glow: 0x3ab0ff, acc: 0x2050a0 },
  { of: 'bd_mar', id: 'c_mar', name: '白衣の元帥', tint: '白 × 金', note: '式典のための白。戦場で着たのは一度きりで、その日は誰も撃たなかった。', ramp: [0x3a4256, 0xd4d9e2, 0xf5f6f9, 0xd8b050], glow: 0xb8c0cc, acc: 0xd8b050, mark: 0xc8a040, plate: 0x4a5060 },
  { of: 'bd_iro', id: 'c_iro', name: 'IRONCLAD 苔鉄', tint: '苔色 × 琥珀の光', note: '三年間、森の入口で立ち番をしていた。鳥が巣をかけた跡がある。', ramp: [0x10130a, 0x3a4226, 0x687244, 0xc8cca4], glow: 0xffb020, acc: 0x8a7a40 },
  { of: 'k_snow', id: 'c_snow', name: '日暮れの墨', tint: '墨 × 緋色の光', note: '夜明けの白を、夜勤の始まりの色に染めなおした。汚れは目立たない。', ramp: [0x05060a, 0x1c1f29, 0x363b48, 0x98a0b0], glow: 0xff5a4a, acc: 0xff5a4a, mark: 0xff6a5a, plate: 0x14161d },
  { of: 'k_guren', id: 'c_guren', name: '蒼炎', tint: '青 × 氷色の火', note: '火は、青いほうが熱い。近づいて確かめた人の感想は残っていない。', ramp: [0x06101e, 0x123a7a, 0x2080c8, 0xb8f0ff], glow: 0x30c8ff, acc: 0x9af0ff, mark: 0x8af0ff, plate: 0x0a1c3c, x: [[0xff5a18, 0x1a6aff], [0xffa828, 0x3ac0ff], [0xfff0a8, 0xe0fbff]] },
  { of: 'k_sakura', id: 'c_sakura', name: '藤波', tint: '藤 × 若草', note: '風が吹くたび、軒先が波になる季節の色。', ramp: [0x241a4a, 0x7a68d0, 0xb4a6ee, 0xf6f2ff], glow: 0x8a5aff, acc: 0x9ac45a, mark: 0x5a3ad0, plate: 0xf4f0ff, x: [[0xff9ac0, 0xa88aff], [0xffb0cc, 0xc4b0ff]] },
  { of: 'k_neko', id: 'c_neko', name: '昼の白猫', tint: '白 × 珊瑚 × 金の鈴', note: '日なたの塀の上にいる。呼んでも来ないが、呼ばないと来る。', ramp: [0x5a4840, 0xc4b4a6, 0xeee2d4, 0xffffff], glow: 0xff7a5a, acc: 0xffb820, mark: 0xe8704a, plate: 0xfaf6f0 },
  { of: 'k_ame', id: 'c_ame', name: '夕立の巡察者', tint: '山吹 × 生成り', note: '遠くからでも見える雨合羽。見回りの人数は、これで正しく数えられる。', ramp: [0x2a1c08, 0xc88a10, 0xecb830, 0xf4ecd8], glow: 0xffe88a, acc: 0x5a4020, mark: 0xffd84a, plate: 0xb8a888 },
  { of: 'k_tetsu', id: 'c_tetsu', name: '赤銅の守護者', tint: '赤銅 × 炉の橙', note: '溶かした鐘から打ち出した鎧。叩くと、まだ少し時を告げる。', ramp: [0x160c08, 0x6a3420, 0xb0643a, 0xf0c8a4], glow: 0xffa040, acc: 0x8a3018, mark: 0xffb050, plate: 0x7a4a34 },
  { of: 'k_sajin', id: 'c_sajin', name: '雪原の放浪者', tint: '雪色 × 青鈍', note: '腰の袋の中身は、火打ち石と、地図と、溶けない雪がひとつ。', ramp: [0x121a26, 0x5a789a, 0xb0c6da, 0xf4faff], glow: 0x8adcff, acc: 0x24303e, mark: 0x8adcff, plate: 0x2c3848 },
  { of: 'bd_exe', id: 'c_exe', name: 'EXECUTOR 枯葉', tint: '焦げ茶の革', note: '秋にだけ請ける仕事がある。落ち葉を踏む音に、まぎれるから。', ramp: [0x120a06, 0x4a2c1a, 0x7c5030, 0xd8b890], glow: 0x2a1a10, acc: 0xc89a5a, mark: 0x8a6438, plate: 0x33241a },
  { of: 'bd_fix', id: 'c_fix', name: 'FIXER 紅の席', tint: '葡萄酒 × 金', note: '話がまとまった夜の上着。まとまらなかった夜の上着は、もうない。', ramp: [0x16060a, 0x5e1628, 0x8e2c42, 0xf4e8dc], glow: 0x3a2c10, acc: 0xe0b450, mark: 0x9a7038, plate: 0x3a1820 },
  { of: 'bd_ops', id: 'c_ops', name: 'BLACK OPS 砂色', tint: '砂色 × 橙の光', note: '砂漠の作戦だけは、黒塗りの代わりに砂で消してある。', ramp: [0x2a2216, 0x8a7652, 0xb8a27a, 0xe8dcc0], glow: 0xff6a3a, acc: 0x6a5c40 },
  { of: 'bd_aft', id: 'c_aft', name: 'AFTERBURN 碧空', tint: '空の青 × 黄', note: '昼に飛ぶときの色。空に溶けるので、管制塔がよく困っている。', ramp: [0x0a1830, 0x1e4c8c, 0x4a88cc, 0xeef6ff], glow: 0xffd840, acc: 0xffd840, x: [[0xffb050, 0xfff08a], [0xffd28a, 0xfffad0], [0x8a4410, 0xa88410]] },
  { of: 'bd_mkt', id: 'c_mkt', name: 'BLACK MARKET 常磐', tint: '深緑 × 真鍮', note: '値札の裏に、本当の値札がある。その裏は、見ないほうがいい。', ramp: [0x08140f, 0x1c3e2e, 0x3a6e54, 0xdcc890], glow: 0x8ae0b0, acc: 0xd8b458 },
  { of: 'bd_gho', id: 'c_gho', name: 'GHOST PROTOCOL 残像', tint: '白 × 紅の表示', note: '消したはずの記録が、白く焼きついて残ったもの。', ramp: [0x2a303c, 0xbcc6d4, 0xe8edf4, 0x7a879a], glow: 0xff4a6a, acc: 0xa8b4c6, x: [[0x020406, 0x120408], [0xe6f8ff, 0xffc0cc], [0x9fc4d8, 0xff6a84], [0x5a7c8e, 0xa82c44], [0x7fa6b8, 0xd84a64], [0xcfeeff, 0xffa8b8]] },
  { of: 'bd_was', id: 'c_was', name: 'WASTED 赤錆', tint: '赤錆 × 青緑の布', note: '雨ざらしの戦車から起こした板。首の布だけは、毎晩洗っている。', ramp: [0x140a06, 0x5e2e18, 0x98522c, 0xe0b890], glow: 0x5ac8c0, acc: 0x2a7470 },
];
const DYEKEY = ['glow', 'acc', 'mark', 'plate'];
const addDye = (d, price) => {
  const b = ITEM[d.of], A = b.ramp.map((c, i) => [c, d.ramp[i]]); for (const q of DYEKEY) if (b[q] !== undefined && d[q] !== undefined) A.push([b[q], d[q]]); A.push(...d.x || []);
  // 同じ元の色が2度出てきたら、先に書いたほうを使う
  const dye = { ...d, P: A.filter((a, i) => A.findIndex(q => q[0] === a[0]) === i) };
  Object.assign(d, { ...b, id: d.id, name: d.name, note: d.note, tint: d.tint, sub: undefined, series: undefined, lim: undefined, dye, dyed: 1, price: price || DYEPRICE[b.star] }); ITEM[d.id] = d; if (IDLES[d.of]) IDLES[d.id] = IDLES[d.of];
};
DYES.forEach(d => addDye(d));

// ---- 染める ----
const Dye = {
  // 色1つ（0〜1 の赤緑青）を染める。元の色に近い見本ほど強く引かれ、見本からのずれは明暗として残る
  mix(k, r, g, b) {
    const L = k.dye.V ||= k.dye.P.map(p => p.flatMap(c => [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255])); let W = 0, R = 0, G = 0, B = 0;
    for (const [a, c, d, x, y, z] of L) { const u = r - a, v = g - c, w = b - d, q = u * u * .9 + v * v * 1.2 + w * w * .9, e = 1 / (q * q + 1e-7); W += e; R += e * (x + u * .7); G += e * (y + v * .7); B += e * (z + w * .7); } return [clamp(R / W, 0, 1), clamp(G / W, 0, 1), clamp(B / W, 0, 1)];
  },
  // 材質や頂点の色（three.js の計算用の値）を染める。よく出る色は覚えておく
  col(k, c) { const M = k.dye.M ||= new Map(), h = c.getHex(); let o = M.get(h); if (!o) M.set(h, o = new THREE.Color().setRGB(...this.mix(k, (h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255), THREE.SRGBColorSpace)); return c.copy(o); },
  // 絵の1点ずつを染める。33段の早見表を引き、間はなめらかにつなぐ
  pic(k, t) {
    const cv = t.image, g = cv?.getContext?.('2d'); if (!g || !cv.width) return; const N = 17, S = N - 1; let T = k.dye.T; if (!T) { T = k.dye.T = new Float32Array(N * N * N * 3); let o = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { const c = this.mix(k, (i / S) ** 2, (j / S) ** 2, (l / S) ** 2); T[o++] = c[0] * 255; T[o++] = c[1] * 255; T[o++] = c[2] * 255; } }
    // 暗い色ほど細かく分けるため、早見表は平方根の目盛りで引く
    const Q = this.Q ||= Float32Array.from({ length: 256 }, (_, i) => Math.min(Math.sqrt(i / 255) * S, S - 1e-4)), I = g.getImageData(0, 0, cv.width, cv.height), D = I.data; let lr = -1, lg = -1, lb = -1, a = 0, b = 0, c = 0;
    for (let i = 0; i < D.length; i += 4) {
      if (!D[i + 3]) continue; const r = D[i], u = D[i + 1], v = D[i + 2]; if (r !== lr || u !== lg || v !== lb) {
        lr = r; lg = u; lb = v; const x = Q[r], y = Q[u], z = Q[v], X = x | 0, Y = y | 0, Z = z | 0, fx = x - X, fy = y - Y, fz = z - Z, o = (X * N * N + Y * N + Z) * 3; a = b = c = 0;
        for (let q = 0; q < 8; q++) { const w = (q & 4 ? fx : 1 - fx) * (q & 2 ? fy : 1 - fy) * (q & 1 ? fz : 1 - fz), p = o + ((q & 4 ? N * N : 0) + (q & 2 ? N : 0) + (q & 1)) * 3; a += T[p] * w; b += T[p + 1] * w; c += T[p + 2] * w; }
      } D[i] = a; D[i + 1] = b; D[i + 2] = c;
    } g.putImageData(I, 0, 0); t.needsUpdate = true;
  },
  // 組み上がった体や頭を、まるごと染める。染めた物には印を付け、2度は染めない
  on(root, k = Skin.now) {
    if (!k.dye) return; const c = new THREE.Color(), W = 0xffffff, one = (o, f) => { if (!o || o.userData.dyed) return; o.userData.dyed = 1; f(o); };
    root.traverse(o => {
      if (!o.isMesh) return; const M = [o.material].flat(); if (!M.some(m => m.userData.hero || m === Hero.nM)) return;
      const C = o.geometry.attributes.color; if (C && M.some(m => m.vertexColors)) one(o.geometry, () => { for (let i = 0; i < C.count; i++) { this.col(k, c.setRGB(clamp(C.getX(i), 0, 1), clamp(C.getY(i), 0, 1), clamp(C.getZ(i), 0, 1))); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true; });
      for (const m of M) if (m.userData.hero) one(m, () => { if (m.vertexColors) { if (m.map) one(m.map, t => this.pic(k, t)); return; } if (!m.map || m.color.getHex() !== W) this.col(k, m.color); else one(m.map, t => this.pic(k, t)); });
    });
  },
  has: k => Skin.has(k.id), own() { return [...DYES, ...VDYES, ...AUCDYES].filter(k => Skin.has(k.id)); },
};

// ---- 店主 ----
CAST.some = { name: 'ソメ', org: '服屋 玉虫　店主', bio: '一度見た色を忘れない染め師。同じ服でも、色を替えれば別の人になれると信じている。', col: '#b48cff', v: 1.02, look: { f: 1, top: 0x2a2440, inn: 0x7ad0b8, pants: 0x1c1a2c, apron: 0x5a3a9a, hair: 0x2a6a5a, tip: 0xb48cff, hs: 'bun', eye: 'soft', iris: ['#2a1a5a', '#b48cff'], skin: 0xf4d0b8 }, at: {} };
HOURS.iro = { who: 'some', on: DAY4 }; Enter.BELL.iro = 'chime';
SHOPS.iro = {
  name: '服屋 玉虫', en: 'COLOR ATELIER', who: 'some', hi: ['いらっしゃい。形はそのまま、色だけ別の人。そういう服を置いてます。', 'ケースの中は、どれも一点もの。ガラス越しに、目を合わせてみて。', '玉虫はね、見る向きで色が変わるんです。人も、だいたい同じ。'], ty: 'ありがとう。その色、あなたを待ってましたよ。', no: '少し足りないみたい。ケースの鍵は、開けずに待ってますね。',
  list: () => DYES.map(k => ({ name: k.name, text: `${k.tint}。${ITEM[k.of].name}の色違い。見た目だけが変わる。`, tag: '★' + k.star, price: k.price, art: () => Skin.lazy(k), can: () => Skin.has(k.id) && '持っている', buy: () => Iro.got(k) })),
};
TALK.some = {
  start: [[() => !MET('some'), 'first'], [null, 'hub']],
  nodes: {
    first: { t: ['smile|いらっしゃい。……その服、いい形。でも、色はまだ選べます。', 'ソメです。よそで仕立てた服と同じ形のものを、違う色に染めて飾っています。'], ch: [['色だけ変わるのか', 'how'], Shop.talk('iro'), ['見ているだけだ', 'hub']] },
    hub: { r: [['smile|今日の空、あと一色で名前がつきそう。'], ['ケースの服は、朝、昼、夕方、夜で入れ替えています。光が変わると、似合う色も変わるので。'], ['いちばん奥の三着ですか。……値札、見間違いじゃありませんよ。']], ch: [Shop.talk('iro'), ['どういう服なんだ', 'how'], ['また来る', null]] },
    how: { t: ['形も、立ち止まったときの癖も、元の服のまま。変わるのは色だけです。強さも変わりません。', 'smile|元の一着を持っていなくても、お売りします。色から入る人も、いますから。'], ch: [['わかった', 'hub']] },
  },
};

// ---- 店。中央繁華街の大通り沿い。両側の壁に8つ、奥の台に3つのショーケース ----
SWAPS.push({ p: [23.8, -43], side: 'w', id: 'iro', name: '服屋 玉虫', f: 'inIro' });
City.inIro = function (W, r, L, q, h) {
  const w = L.w / 2, D = L.d; this.shell(W, r, L, q, h, { out: 0x2c2440, trim: 0x18122a, floorM: 'wood', floor: 0x5a4a6a, inn: 0x4a4066, ceil: 0x2c2640, light: 0xf0e4ff, icon: '服', door: 0, dw: 2.4, wins: [-1, 1].map(s => [L.side, L.along(s * 4.3), 4, .3, 2.7]), faces: { w: 'road', n: 'road', s: 'road', e: 'alley' } });
  L.B('cloth', 0, .055, 6.4, 2.6, .012, 11.4, 0x6a2c5a); for (const s of [-1, 1]) L.B('lit', s * 1.36, .06, 6.4, .04, .012, 11.4, 0xb48cff);
  // 奥の台。階段1段ぶん高い
  this.counter(L, 0, D - 2.5, 4.4, 0x2a2040, 0xb48cff); L.B('lit', 0, .5, D - 2.87, 4, .04, .02, 0x7affd8); L.B('metal', 1.5, 1.05, D - 2.5, .4, .26, .36, 0x33323a); L.seat('some', 0, D - 1.5, 0, q.name); L.spot('iro', 0, D - 3.6, q.name, 'shop', 1.4);
  // 染めた反物の棚
  for (let y = 0; y < 5; y++) { L.B('wood', 0, .5 + y * .52, D - .5, 7, .04, .42, 0x2a2040); for (let i = 0; i < 16; i++) L.add('cloth', Cyl(.1, .1, .4, 10), -3.3 + i * .44, .64 + y * .52, D - .55, new THREE.Color().setHSL((i / 16 + y * .05) % 1, .5, .34 + y * .06).getHex(), Math.PI / 2); }
  const P = []; for (const b of [2.4, 5.2, 8, 10.8]) for (const s of [-1, 1]) P.push([s * (w - 1.25), b, -s, 0]); P.push([0, 10.6, 0, 1], [-3, 12.1, 0, 1], [3, 12.1, 0, 1]);
  for (const [a, b, k, top] of P) {
    const [x, z] = L.at(a, b), S = top ? 1.5 : 1.36, c = top ? 0xe8b840 : 0x9a86c8; L.B('wood', a, 0, b, S, .3, S, top ? 0x3a1428 : 0x1e1830); L.B('lit', a, .3, b, S - .1, .03, S - .1, top ? 0xffd878 : 0xc8b4ff); L.B('cloth', a, .32, b, S - .2, .02, S - .2, 0x201a2c); L.B('metal', a, 2.86, b, S, .1, S, c); L.B('lit', a, 2.83, b, S - .3, .03, S - .3, 0xfff4e8);
    for (const i of [-1, 1]) for (const j of [-1, 1]) L.B('metal', a + i * (S / 2 - .025), .3, b + j * (S / 2 - .025), .05, 2.56, .05, c); W.solid(x - S / 2, 0, z - S / 2, x + S / 2, 2.96, z + S / 2, 'metal'); L.glow(a, b, 3, top ? 0x6a4a18 : 0x3a2c5c);
    Iro.C.push({ x, z, S, top, ry: L.ry + k * Math.PI / 2 }); const f = L.ry + k * Math.PI / 2, d = S / 2 + .8; this.spot('iro' + Iro.C.length, x + Math.sin(f) * d, z + Math.cos(f) * d, 'ショーケース', 'iro', 0, 1.15); Iro.C.at(-1).sp = SPOTS.at(-1);
  }
  const [sx, sz] = L.at(0, -.2); Iro.sg = { x: sx, z: sz, ry: L.ry };
};

// ---- ショーケースの中身。近くにいる間だけ立体を作り、離れたら手放す ----
const Iro = {
  C: [], live: new Set(), t: 0, sel: null, base: false, ask: false,
  // 奥の台の3着は★6で固定。壁の8つは、時間帯が変わるごとに入れ替わる
  stock() { const T = DYES.filter(k => k.star === 6), R = DYES.filter(k => k.star < 6).sort((a, b) => a.star - b.star || DYES.indexOf(a) - DYES.indexOf(b)), M = R.map((_, i) => R[i * 8 % R.length]), n = Life.s.day * 4 + DAY4.indexOf(Life.phase()); let j = 0, i = 0; return this.C.map(c => c.top ? T[j++] : M[(n * 8 + i++) % M.length]); },
  max: () => Lite.on ? 4 : Gfx.lite ? 6 : 11,
  init(S) {
    if (!this.C.length) return; const n = this.C.length, cv = this.cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; this.tx = new THREE.CanvasTexture(cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4; const P = [], U = [], g = new THREE.BufferGeometry(), put = (w, h, m, u, v, uw, vh) => { const q = new THREE.PlaneGeometry(w, h).applyMatrix4(m).toNonIndexed(), a = q.attributes.uv; P.push(...q.attributes.position.array); for (let i = 0; i < a.count; i++) U.push(u + a.getX(i) * uw, v + a.getY(i) * vh); };
    // 札は横4、縦3。いちばん下の段は看板
    this.C.forEach((c, i) => put(1.02, .255, xf(c.x, 0, c.z, 0, c.ry).multiply(xf(0, .16, c.S / 2 + .012)), i % 3 / 3, 1 - ((i / 3 | 0) + 1) * 85 / 768, 1 / 3, 85 / 768)); put(5.6, 1.4, xf(this.sg.x, 3.42, this.sg.z, 0, this.sg.ry), 0, 0, 1, 256 / 768);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); this.root = new THREE.Group(); this.sign = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.tx })); S.add(this.sign, this.root);
    // ガラス。1枚の透けた面にまとめる
    const G2 = this.C.flatMap(c => [0, 1, 2, 3].map(i => new THREE.PlaneGeometry(c.S - .06, 2.5).applyMatrix4(xf(c.x, 1.57, c.z, 0, i * Math.PI / 2).multiply(xf(0, 0, c.S / 2 - .02))))), gl = Wear.join(G2), sh = this.C.flatMap(c => [0, 1, 2, 3].map(i => { const h = c.S / 2, f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([-h * .7, -1.2, 0, -h * .35, -1.2, 0, h * .5, 1.2, 0, -h * .7, -1.2, 0, h * .5, 1.2, 0, h * .15, 1.2, 0], 3)); f.computeVertexNormals(); return f.applyMatrix4(xf(c.x, 1.57, c.z, 0, i * Math.PI / 2).multiply(xf(0, 0, h - .012))); }));
    const B = (g, o, c) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.renderOrder = 3; this.root.add(m); }; B(gl, .03, 0xb8d8ff); B(Wear.join(sh), .055, 0xffffff); this.fill();
  },
  // 中身を決めて、札を書く
  fill() {
    const L = this.stock(), g = this.cv.getContext('2d'), F = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif', W = 1024 / 3; this.key = this.when(); g.fillStyle = '#12101c'; g.fillRect(0, 0, 1024, 768); g.textBaseline = 'middle';
    this.C.forEach((c, i) => { const k = L[i], x = i % 3 * W, y = (i / 3 | 0) * 85, own = Skin.has(k.id), hx = n => '#' + n.toString(16).padStart(6, '0'); if (c.k !== k) { this.drop(c); c.k = k; } Object.assign(c.sp, { id: `iro${i}-${k.id}`, label: k.name }); g.fillStyle = k.star === 6 ? '#3a0c1c' : '#1c1730'; g.fillRect(x + 3, y + 3, W - 6, 79); g.fillStyle = k.star === 6 ? '#ff5a72' : k.star === 5 ? '#ffc040' : '#b48cff'; g.fillRect(x + 3, y + 3, 7, 79); g.textAlign = 'left'; g.font = '700 21px ' + F; g.fillText('★' + k.star, x + 20, y + 25); k.dye.ramp.concat(k.dye.glow).forEach((n, j) => { g.fillStyle = hx(n); g.fillRect(x + W - 116 + j * 21, y + 15, 18, 18); }); g.fillStyle = '#fff'; g.font = '900 25px ' + F; g.fillText(k.name, x + 70 - 0, y + 25, W - 196); g.font = '900 27px ' + F; g.fillStyle = own ? '#8af0c0' : '#fff'; g.fillText(own ? 'お買い上げ済み' : k.price.toLocaleString() + ' G', x + 20, y + 59, W - 40); });
    const q = g.createLinearGradient(0, 0, 1024, 0); ['#5affc8', '#5ab8ff', '#b48cff', '#ff7ac8', '#ffc85a'].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = '#15102a'; g.fillRect(0, 512, 1024, 256); g.strokeStyle = q; g.lineWidth = 10; g.strokeRect(14, 526, 996, 228); g.fillStyle = q; g.textAlign = 'center'; g.font = '900 128px ' + F; g.fillText('服屋 玉虫', 512, 628, 900); g.font = '700 40px ' + F; g.fillText('C O L O R   A T E L I E R', 512, 718, 900); this.tx.needsUpdate = true;
  },
  when: () => Life.s.day * 4 + DAY4.indexOf(Life.phase()) + ':' + Dye.own().length,
  drop(c) { const h = c.h; if (!h) return; c.h = null; this.live.delete(c.vid); this.root.remove(h.root); Skin.free(h.root); },
  // 飾る1体。動かないので、形と絵は軽いほうで作る。絵の控えは着ている服と分ける
  make(c) {
    const now = Skin.now, lt = Lite.on, k = Object.create(c.k, { id: { value: c.vid = 'v_' + c.k.id } }), h = Object.create(Hero); this.live.add(c.vid); try { Skin.now = k; Lite.on = true; h.build(); } finally { Skin.now = now; Lite.on = lt; }
    h.root.position.set(c.x, .34, c.z); h.root.rotation.y = c.ry + .12; h.root.scale.multiplyScalar(.98); h.update(1); h.root.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; if (o.isInstancedMesh) return; o.geometry.computeBoundingSphere(); o.frustumCulled = true; }); this.root.add(h.root); c.h = h;
  },
  tick(dt, p) {
    if (!this.root) return; let d = 1e9; for (const c of this.C) d = Math.min(d, c.d = Math.hypot(c.x - p.x, c.z - p.z)); this.sign.visible = d < 90; this.root.visible = d < 34; if (d > 40) { if (this.live.size) for (const c of this.C) this.drop(c); if (d < 90 && this.key !== this.when()) this.fill(); return; }
    for (const c of this.C) if (c.top && c.h) c.h.root.rotation.y += dt * .35; if (G.state !== 'play' || (this.t -= dt) > 0) return; this.t = Gfx.lite ? .6 : .3; if (this.key !== this.when() && (d > 12 || this.key.split(':')[0] === this.when().split(':')[0])) return this.fill(); if (d > 26) return;
    const L = this.C.filter(c => !c.h).sort((a, b) => a.d - b.d)[0]; if (!L) return; const on = this.C.filter(c => c.h); if (on.length >= this.max()) { if (L.d > 2.8) return; this.drop(on.sort((a, b) => b.d - a.d)[0]); } this.make(L);
  },

  // ---- 買う画面。左に一覧、中央に動く着姿、右に説明 ----
  open(k) { this.sel = k?.id || null; this.base = this.ask = false; Shop.open('iro'); },
  got(k) { Hunter.s.skins[k.id] = 1; Hunter.s.seen[k.id] = 1; this.key = ''; Life.stat('buy'); },
  draw() {
    const P = k => Bank.cut(k.price), s = SHOPS.iro, k = ITEM[this.sel]?.dyed && !ITEM[this.sel].vault && !ITEM[this.sel].auc ? ITEM[this.sel] : DYES.find(q => !Skin.has(q.id)) || DYES[0], o = ITEM[k.of], own = Skin.has(k.id), on = Skin.is(k), m = Hunter.s.money, e = $('iro'), y = e.querySelector('.irl')?.scrollTop || 0, hx = n => '#' + n.toString(16).padStart(6, '0'); this.sel = k.id; $('shopname').innerHTML = `<i>${s.en}</i>${s.name}`; $('shop').style.setProperty('--c', CAST.some.col);
    const bt = on ? '<button disabled>着用中</button>' : own ? '<button class="go" data-a="wear">この色に着替える</button>' : m < P(k) ? `<button disabled><span class="num">${yen(P(k))}</span><small>あと ${yen(P(k) - m)}</small></button>` : this.ask ? `<div class="irq"><button data-a="no">やめる</button><button class="go" data-a="yes"><span class="num">${yen(P(k))}</span><small>で買う</small></button></div>` : `<button class="go" data-a="buy"><span class="num">${yen(P(k))}</span><small>${P(k) < k.price ? `<s>${k.price.toLocaleString()}</s> ` : ''}買う</small></button>`;
    e.innerHTML = `<div class="irl">${[6, 5, 4].map(n => `<h4 class="s${n}">★${n}<b class="num">${yen(DYEPRICE[n])}</b></h4>${DYES.filter(q => q.star === n).map(q => `<button data-k="${q.id}" class="s${n}" aria-pressed="${q === k}"><span>${Skin.lazy(q)}</span><b>${q.name}</b>${Skin.is(q) ? '<em>着用中</em>' : Skin.has(q.id) ? '<em>購入済み</em>' : ''}</button>`).join('')}`).join('')}</div>
      <div class="irs s${k.star}"><div class="fit">${Skin.lazy(this.base ? o : k)}</div><button data-a="base" aria-pressed="${this.base}">${this.base ? '色違いに戻す' : '元の色と見比べる'}</button></div>
      <div class="ird"><p class="irm" role="status"><img src="${Folk.portrait('some', Shop.mood)}" alt=""><span><b>ソメ</b>${Shop.line}</span></p><small class="s${k.star}">${stars(k.star)}</small><h3>${k.name}</h3><p class="irt">${k.dye.ramp.concat(k.dye.glow, k.dye.acc).map(n => `<i style="background:${hx(n)}"></i>`).join('')}<span>${k.tint}</span></p><p>${k.note}</p><p class="irn">「${o.name}」の色違い。形と待機モーションは同じです。強さは変わりません。</p>${this.ask && !own ? '<p class="irw" role="alert">この品を買いますか？　返品はできません。</p>' : ''}${bt}</div>`;
    e.querySelector('.irl').scrollTop = y; Fitting.mount(e.querySelector('.fit'), ITEM[Skin.face((this.base ? o : k).id)]);
  },
  click(e) {
    const c = e.target.closest('[data-k]'), a = e.target.closest('[data-a]')?.dataset.a, k = ITEM[this.sel], S = Shop; if (c) { this.sel = c.dataset.k; this.base = this.ask = false; return this.draw(); } if (!a) return; if (a === 'base') this.base = !this.base; if (a === 'buy') { this.ask = true; this.base = false; } if (a === 'no') this.ask = false; if (a === 'wear') Skin.wear(k.id);
    if (a === 'yes') { this.ask = false; if (Skin.has(k.id)) return this.draw(); if (Hunter.s.money < Bank.cut(k.price)) { S.line = SHOPS.iro.no; S.mood = 'sad'; Sound.play('dry', { vol: .6 }); } else { S.pay({ price: Bank.cut(k.price), buy: () => this.got(k) }); S.line = SHOPS.iro.ty; S.mood = 'smile'; Sound.play(k.star === 6 ? 'grand' : 'rare', { vol: .7, delay: .15 }); Home.purse(); } } this.draw();
  },
};
SHOPS.iro.page = Iro;
{ const t = City.tickPlaces, d = City.dress, i = Shop.init; City.tickPlaces = function (dt, p) { t.call(this, dt, p); Iro.tick(dt, p); }; City.dress = function (S, m) { d.call(this, S, m); Iro.init(S); }; Shop.init = function () { i.call(this); $('iro').onclick = e => Iro.click(e); }; }
Roam.DO.iro = s => { Home.street = true; Iro.open(Iro.C.find(c => c.sp === s)?.k); }; Roam.ACT.iro = Roam.ACT.shop;
