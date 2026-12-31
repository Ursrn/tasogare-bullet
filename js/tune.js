// バイクの改造：塗装、ホイール、マフラー。見た目と音だけが変わり、速さは変わらない（レースと車種の性能の差をそのまま残すため）
// 改造の内容は10文字（吸気筒を付けたら11文字、ファンネルを付けたら12文字）の合言葉ひとつ（code）。1文字ずつ [車体の色, 差し色, 塗り方, 仕上げ, ホイールの形, その色, マフラーの形, その仕上げ, トレイル, その色, 吸気筒, ファンネル]。36進で、0 は純正。空の文字列なら全部純正
// 合言葉は、セーブ（Life.s.bmod）、友達へ送る位置の便、アジトの飾りにそのまま入る。だから下の一覧は、必ずうしろに足す（順番を変えたり消したりしない）
// 買った色と部品は、どのバイクにも何度でも使える（Life.s.bown）
// auc: 1 の付いた部品は、闇オークション（auction.js）で落とした人だけが使える。改造の画面では買えない
const LOTP = (name, price, text) => Object.assign([name, price, text], { auc: 1 });
const BTUNE = {
  // [名前, 色, 値段]。車体と差し色とホイールで共用
  color: [0, ['雪白', 0xf4f6fa, 3000], ['漆黒', 0x101116, 3000], ['灰鋼', 0x646c7a, 3000], ['真紅', 0xc8142a, 3000], ['臙脂', 0x6a1024, 3000], ['蜜柑', 0xf06a1a, 3000], ['山吹', 0xf2b81e, 3000], ['若草', 0x7ac832, 3000], ['深緑', 0x12503a, 3000], ['青磁', 0x4ec0ac, 3000], ['空色', 0x3aa0e8, 3000], ['群青', 0x1c3cae, 3000], ['濃紺', 0x101c44, 3000], ['藤', 0x9a7ae0, 3000], ['紫紺', 0x4a1e8a, 3000], ['桜', 0xf490b4, 3000], ['躑躅', 0xe02a88, 3000], ['砂', 0xc4a878, 3000], ['黄金', 0xe0a62c, 12000], ['白銀', 0xb8c0cc, 12000]],
  way: [['単色', 0], ['前後ぼかし', 10000], ['上下ぼかし', 10000], LOTP('虎縞', 900000), LOTP('叢雲', 1200000), LOTP('金継ぎ', 1800000)],
  finish: [['純正の質感', 0], ['艶', 6000], ['艶消し', 8000], ['金属', 15000]],
  wheel: [['純正', 0], ['五本骨', 12000, '太い輻が五本。迷ったらこれ。'], ['十本骨', 15000, '細い輻が二本ずつ。軽く見える。'], ['開き星', 18000, '根もとから二つに開く、大きな星。'], ['針金', 18000, '細い針金を何十本も張った、昔ながらの輪。'], ['渦', 24000, '羽根が風を巻く。走ると渦になる。'], ['一枚皿', 24000, '穴のない一枚板。塗った色がいちばん見える。'], ['光輪', 48000, '縁にそって灯りが走る。夜の街で目立ちたい人に。'], LOTP('桜透かし', 800000, '一枚板から、五枚の花びらを抜いた輪。'), LOTP('絡繰', 1200000, '大小の歯車がかみ合う。見ていると、少し酔う。'), LOTP('日輪', 1800000, '炎の形の輻が十二本。芯に灯りが入る。')],
  // [名前, 値段, 説明, 音の高さ, 音の大きさ]
  muf: [['純正', 0, '', 1, 1], ['直管', 12000, '細くまっすぐ、切りっぱなし。乾いた大きな音。', 1.08, 1.3], ['短筒', 15000, '太く短い筒。歯切れのいい音。', 1.14, 1.15], ['八角', 20000, '角ばった筒に、締め金を三本。すこし低い音。', .94, 1.05], ['砲身', 28000, 'ひとまわり太い大口径。腹に響く低い音。', .82, 1.25], ['二連', 28000, '筒の先が、上下に二つ。', .9, 1.15], ['竹槍', 40000, '後ろへ高くはね上がる、斜め切りの長い管。', 1, 1.4], ['蒼炎', 60000, '吹かすと、先から青い火を噴く。', .88, 1.3]],
  // [名前, 値段, 色]
  // [名前, 値段, 説明]。形は wake.js の WAKE。9 は、純正の光も出さない
  trail: [['純正', 0], ['光の帯', 15000, '尾灯から、太い光が一本のびる。'], ['二筋', 15000, '左右に細い光。曲がると弧を描く。'], ['炎の轍', 30000, '走ったあとの道が燃える。'], ['稲妻', 30000, 'ぎざぎざの光が、後ろで暴れる。'], ['桜吹雪', 24000, '花びらが舞い上がる。'], ['星屑', 24000, 'きらきら光る星をまく。'], ['色煙', 18000, 'もくもくの煙。好きな色に染められる。'], ['虹', 48000, '七色の帯。色は替えられない。'], ['なし', 0, '光の筋を何も出さない。'], LOTP('札吹雪', 1000000, 'お札が舞う。拾えない。'), LOTP('流れ墨', 1500000, '筆の跡のような帯。端がかすれて消える。'), LOTP('天の川', 2000000, '夜空の色の太い帯に、星が流れる。')],
  // 吸気筒。[名前, 値段, 説明]
  fun: [['なし', 0, '何も付けない。'], LOTP('六連喇叭', 800000, '磨いた小さな喇叭が、左右に三つずつ。'), LOTP('大喇叭', 1200000, '蓄音機のように大きな口が、左右にひとつずつ。'), LOTP('風車', 2000000, '口の中で光る羽根が回る。吹かすと速くなる。')],
  // ファンネル。形と動きは bits.js の BITS。見た目だけの飾り
  bit: [['なし', 0, '何も浮かべない。'], LOTP('六花の羽', 2400000, '白と金の羽が六枚、後ろで扇のように開く。羽ばたかない。'), LOTP('群れ蜂', 2000000, '黒と琥珀の蜂が十匹、車体のまわりを回りつづける。刺さない。'), LOTP('四ツ盾', 2200000, '緋色の盾が四枚、車体の横に浮く。守っているのは、体面だけ。')],
  mfin: [['純正の色', 0], ['磨き銀', 6000, 0xd4dae4], ['黒染め', 6000, 0x1a1b20], ['赤銅', 9000, 0xb0663a], ['黄金', 15000, 0xe0a62c], ['焼き色', 18000, 0xc8ccd6]],
};
const BTUNEKEY = [['p', 'color', 2], ['p', 'color', 2], ['s', 'way', 1], ['f', 'finish', 1], ['w', 'wheel', 1], ['p', 'color', 2], ['m', 'muf', 1], ['x', 'mfin', 1], ['t', 'trail', 1], ['p', 'color', 2], ['n', 'fun', 1], ['b', 'bit', 1]]; // 合言葉の1文字ごとの [持ち物の印, 一覧, 値段の場所]
// 車種ごとの塗り分け。a: 車体の色に塗るところ（書かなければ、その車種の色の部分）、b: 差し色に塗るところ。'*2' は、車種の色の部品のうち2番目、'*' は全部。b が2色以上なら、最初の色との明るさの差を残して染める
const BTUNEZONE = {
  b_tsubame: { b: [0xf4f4f0] }, b_yodaka: { b: ['*2'] }, b_ponta: { b: [0xf4e6cc] }, b_yamaarashi: { b: [0xe8a020, 0xf4f4f8] }, b_hayabusa: { b: [0xe8b830, 0xf8f8fc] }, b_kurogane: { b: ['*2', '*3', 0xd8a030] }, b_ginrou: { b: [0x14503c] }, b_enrai: { b: ['*2', 0xe0a838] }, b_gourai: { b: ['*2', '*3', 0x16161c] }, b_shiden: { b: [0xffe23a] }, b_hakuji: { b: [0x242a38] },
  v_skyline: { b: [0x1a1c24] }, v_nightmare: { a: [0x0e0c14], b: [0x3a1660] }, v_ogre: { a: [0x1e2024], b: [0x3c4048] }, v_chronos: { b: [0x141216] }, v_drift: { b: [0xff7a18] }, v_zenith: { b: [0xc4ccda] },
  v_yasou: { b: [0xe0ac48] }, v_gouten: { b: [0xff9a1c, 0xffe27a, 0xffc436, 0xf26410, 0xcf2c0c, 0xfff6cc, 0xffeb94, 0xffd048, 0xffa224] }, v_karasu: { b: [0x121318] }, v_regalia: { a: [0x101116], b: ['*', 0xd9b984] }, v_ironclad: { b: [0x4a4f2c] }, v_velvet: { b: [0x5a1f7a] }, v_pikes: { b: [0xf2f4f8] }, v_h2r: { b: [0x4ed022] }, v_sf4: { a: [0x1a1b1f], b: [0xe0141c] }, v_vmax: { b: [0x9aa0aa] }, v_tombo: { b: [0xf0c010] }, v_mistral: { b: [0x18b4d4] }, v_kraken: { b: [0x3ad890] }, v_pulse: { b: [0xe0e5e2] }, v_rusty: { b: [0xa8622e, 0x4a6258] }, v_mimosa: { b: [0xe8761c] }, v_kite: { b: [0xe2e8ee] }, v_yowatari: { b: [0xc8402c] },
};

// ---- 競売品の柄：車体の色の上に、差し色で模様を描く。模様の境目だけ面を細かく割り、頂点の色で塗り分ける ----
const Motif = {
  // 場所ごとの、差し色の濃さ（0〜1）。x 左右、y 高さ、z 前後（前が負）
  at(k, x, y, z) {
    if (k === 3) { const a = Math.sin(z * 19 + y * 7 + Math.sin(y * 13 + z * 5) * 1.5 + Math.sin(z * 41) * .22), w = .34 + .5 * smooth(.45, 1.05, y) - Math.abs(Math.sin(z * 6.1 + 1)) * .24; return smooth(1 - w - .05, 1 - w + .05, a * .5 + .5); }
    if (k === 4) { const f = this.fbm(z * 5.2, y * 8.4 + Math.abs(x) * 2.4); return smooth(.5, .53, f) * .8 + smooth(.62, .65, f) * .2; }
    return 1 - smooth(.0045, .0095, this.crack(z, y + Math.abs(x) * .5));
  },
  h(i, j) { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); },
  noise(u, v) { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return lerp(lerp(this.h(i, j), this.h(i + 1, j), s), lerp(this.h(i, j + 1), this.h(i + 1, j + 1), s), t); },
  fbm(u, v) { return this.noise(u, v) * .6 + this.noise(u * 2.1 + 7, v * 2.1 + 3) * .28 + this.noise(u * 4.3 + 1, v * 4.3 + 9) * .12; },
  // ひびまでの距離。ばらまいた点のうち、近い2つの境目を線にする
  crack(u, v) { const S = .3, x = u / S + this.noise(u * 9, v * 9) * .24, y = v / S + this.noise(u * 9 + 5, v * 9) * .24, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, A, B; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const X = i + p + this.h(i + p, j + q), Y = j + q + this.h(i + p + 31, j + q + 17), d = Math.hypot(X - x, Y - y); if (d < a) { b = a; B = A; a = d; A = [X, Y]; } else if (d < b) { b = d; B = [X, Y]; } } return (b * b - a * a) / (2 * Math.hypot(A[0] - B[0], A[1] - B[1]) || 1) * S; },
  cut(g0, q, k) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal, E = q ? q.elements : null, w = v => E ? [E[0] * v[0] + E[4] * v[1] + E[8] * v[2] + E[12], E[1] * v[0] + E[5] * v[1] + E[9] * v[2] + E[13], E[2] * v[0] + E[6] * v[1] + E[10] * v[2] + E[14]] : v, W = [], O = [], fine = Lite.on ? .03 : k === 5 ? .007 : .011, wide = k === 5 ? .034 : .05, cap = Lite.on ? 2500 : 14000;
    const mk = v => { const p = w(v); v[6] = this.at(k, p[0], p[1], p[2]); v[7] = p; return v; }; for (let i = 0; i < P.count; i += 3) W.push([0, 1, 2].map(j => mk([P.getX(i + j), P.getY(i + j), P.getZ(i + j), N.getX(i + j), N.getY(i + j), N.getZ(i + j)])));
    // 大きい面から順に割り、上限に近づいたら、残りはそのまま使う
    for (let h = 0; h < W.length; h++) { const t = W[h], d = [0, 1, 2].map(i => { const a = t[i][7], b = t[(i + 1) % 3][7]; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }), m = Math.max(...d), c = t.map(v => v[6]); if (m <= fine || (m <= wide && Math.max(...c) - Math.min(...c) < .12) || W.length - h + O.length > cap) { O.push(t); continue; } const i = d.indexOf(m), a = t[i], b = t[(i + 1) % 3], e = t[(i + 2) % 3], M = mk([0, 1, 2, 3, 4, 5].map(j => (a[j] + b[j]) / 2)); W.push([a, M, e], [M, b, e]); }
    const r = new THREE.BufferGeometry(), F = O.flat(); r.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap(v => v.slice(0, 3)), 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(F.flatMap(v => v.slice(3, 6)), 3)); r.normalizeNormals(); return r;
  },
  // 差し色を選んでいなければ、虎縞は黒（黒い車体では橙）、叢雲は白（明るい車体では藍）、金継ぎは金
  paint(L, k, to, n) { const c = new THREE.Color(); let lt = 0, m = 0; for (const [, i0, i1, , g] of L) for (let i = i0; i < i1; i += 9) { c.fromBufferAttribute(g.attributes.color, i); lt += c.r * .3 + c.g * .59 + c.b * .11; m++; } lt /= m || 1; const T = n ? to : new THREE.Color({ 3: lt < .04 ? 0xe8a020 : 0x0c0a10, 4: lt > .3 ? 0x2c4478 : 0xf0ece4, 5: 0xf0b430 }[k]); for (const [, i0, i1, , g] of L) { const p = g.attributes.position, C = g.attributes.color, o = g.at; for (let i = i0; i < i1; i++) { c.fromBufferAttribute(C, i).lerp(T, this.at(k, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2])); C.setXYZ(i, c.r, c.g, c.b); } } },
};

// ---- 競売品の吸気筒。エンジンの横、乗る人のひざより前に、外へ開いた口を並べる ----
const Funnel = {
  can(id) { return !RIDE[id].hover; },
  // 車体の横のいちばん外側を、その高さと前後の位置で測る
  side(L, y, z) { const v = new V3(); let m = .1; for (const o of L) { if (/^([fr]w|st)/.test(o.n) || o.ex) continue; const p = o.g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (o.q) v.applyMatrix4(o.q); if (Math.abs(v.y - y) < .07 && Math.abs(v.z - z) < .13) m = Math.max(m, Math.abs(v.x)); } } return Math.min(m, .3); },
  add(L, k, out) {
    const y = .56, z = -.2, X = this.side(L, y, z), D = 0x2e3038, GD = 0xe0a83a, CR = 0xd4dae4, A = (n, m, g, q, c) => out.push({ n, m, g, q, c }), V = P => P.map(p => new THREE.Vector2(...p));
    // 口の開いた筒。根もとから先へ、なめらかに広がる。内側も描く
    const bell = (Q, r0, r1, l, c, inn) => { const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9; P.push([lerp(r0, r1, Math.pow(t, 3.2)), t * l]); } A('body', 'metal', new THREE.LatheGeometry(V([...P, [r1 + .003, l + .002], [r1 - .002, l + .005]]), Lite.seg(26)), Q, c); A('body', 'metal', new THREE.LatheGeometry(V([...P].reverse().map(([r, y]) => [Math.max(.002, r - .003), y + .003])), Lite.seg(26)), Q, inn); A('body', 'mat', Cyl(r0, r0, .004, 14), Q.clone().multiply(xf(0, l * .3, 0)), 0x08080b); };
    for (const s of [-1, 1]) {
      const base = (x, y, z, tx, tz) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(s * tx, .16, tz).normalize()), new V3(1, 1, 1));
      if (k === 1) { A('body', 'metal', rbox(.03, .07, .34, .012), xf(s * (X - .005), y, z), D); for (let i = 0; i < 3; i++) { const Q = base(s * X, y, z + (i - 1) * .112, 1, -.42); A('body', 'metal', Cyl(.029, .029, .016, 16), Q.clone().multiply(xf(0, .012, 0)), GD); bell(Q, .021, .046, .095, CR, 0xb08a40); } }
      if (k === 2) { const Q = base(s * (X - .01), y - .02, z + .04, .74, -.8); A('body', 'metal', new THREE.SphereGeometry(.05, 16, 10), xf(s * (X - .012), y - .02, z + .04), D); A('body', 'metal', new THREE.TorusGeometry(.036, .006, 6, 20).rotateX(Math.PI / 2), Q.clone().multiply(xf(0, .05, 0)), CR); bell(Q, .03, .115, .25, GD, 0x8a1a24); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, P = [[.1, .034], [.17, .046], [.215, .069], [.246, .108]].map(([h, r]) => new V3(Math.sin(a) * (r + .001), h, Math.cos(a) * (r + .001)).applyMatrix4(Q).toArray()); for (let j = 0; j < 3; j++) A('body', 'metal', limb(P[j], P[j + 1], .0022, .0026, 5), null, 0xffdc8a); } }
      if (k === 3) { const Q = base(s * (X - .006), y - .01, z, .62, -.9), n = s > 0 ? '_fnr' : '_fnl', c = new V3(0, .12, 0).applyMatrix4(Q); A('body', 'metal', Cyl(.05, .036, .05, 20), Q.clone().multiply(xf(0, .02, 0)), D); bell(Q, .052, .082, .14, 0x9aa6bc, 0x1c2438); A('body', 'lit:line', new THREE.TorusGeometry(.084, .005, 6, Lite.seg(28)).rotateX(Math.PI / 2), Q.clone().multiply(xf(0, .143, 0)), 0x5ae0ff); for (let i = 0; i < 7; i++) A(n, 'lit:core', new THREE.BoxGeometry(.018, .003, .044).translate(0, 0, .034), Q.clone().multiply(xf(0, .118, 0, 0, i / 7 * Math.PI * 2)).multiply(new THREE.Matrix4().makeRotationZ(.6)), i % 2 ? 0x3ab8ff : 0x9af0ff); A(n, 'metal', new THREE.ConeGeometry(.017, .036, 14), Q.clone().multiply(xf(0, .128, 0)), GD); (this.piv ||= {})[n] = { at: c.toArray(), ax: new V3(0, 1, 0).transformDirection(Q).toArray() }; }
    }
  },
};

const Tune = {
  // ---- 合言葉 ----
  read(c) { const v = [...c].map(q => parseInt(q, 36)); return { v, fade: v[2], finish: v[3], wheel: v[4], wcol: v[5], muf: v[6], mfin: v[7], burn: v[7] === 5, fun: v[10] || 0 }; },
  // 形に関わる分だけの合言葉。ファンネルは別の部品として浮かべるので入れない。トレイルは形を変えないので、純正と同じに書きかえる
  body(c) { if (!c) return ''; const b = c.slice(0, 8), f = c[10] || '0'; return f !== '0' ? b + '00' + f : b === '00000000' ? '' : b; },
  // 絵を覚えておくための印。ファンネルも写るので、形の合言葉に添える
  pic(c) { const b = this.body(c), f = c?.[11]; return f ? b.padEnd(11, '0') + f : b; },
  // 純正の光の筋を消すか
  plain: R => !!R.code && R.code[8] !== '0',
  // 知らない内容は、純正と同じに扱う
  ok(c) { return typeof c === 'string' && /^[0-9a-z]{10}([1-9a-z]|[0-9a-z][1-9a-z])?$/.test(c) && c !== '0000000000' && [...c].every((q, i) => parseInt(q, 36) < BTUNE[BTUNEKEY[i][1]].length) ? c : ''; },
  make(v) { return this.ok(v.map(n => n.toString(36)).join('').replace(/^(.{10}.??)0+$/, '$1')); },
  of(id) { return Life.s.bmod?.[id] || ''; },
  // セーブから読む
  load(o, s) { s.bmod = {}; s.bown = {}; for (const k in o?.bmod || {}) if (ITEM[k]?.slot === 'bike' && this.ok(o.bmod[k])) s.bmod[k] = o.bmod[k]; for (const k in o?.bown || {}) if (/^[psfwmxtnb]\d{1,2}$/.test(k)) s.bown[k] = 1; },
  // 持っていない物の一覧 [印, 名前, 値段]。同じ色を2か所に使っても1度だけ
  need(v) { const L = [], S = Life.s.bown; v.forEach((n, i) => { const [k, t, p] = BTUNEKEY[i], q = BTUNE[t][n]; if (n && q[p] && !S[k + n] && !L.some(o => o[0] === k + n)) L.push([k + n, q[0], q[p], q.auc]); }); return L; },
  // 改造できるところ。電動と、浮いている車両は限られる
  can(id) { const { L, can } = this.raw(id); return { wheel: L.some(o => /^[fr]w/.test(o.n)), wheels: id === 'b_hakuji' ? '車輪まで覆った車体なので、ホイールは替えられません。' : '車輪のない車両です。', muf: can.length > 0, fin: L.some(o => o.ex) || can.length > 0, fun: Funnel.can(id) }; },

  // ---- 組み立て ----
  // 形づくりは重いので、いじっている1台の部品だけを覚えておく
  raw(id) { let r = this._r; if (r?.id !== id) r = { id, ...Rig.calls(id) }; this._r = VA.shop ? r : null; this.cans = r.can; this.tips[id] ||= r.can.map(o => o.p[1]); this.measure(r.L, r.piv); return r; },
  dress(id, L0, T, col) {
    const Z = BTUNEZONE[id] || {}, A0 = Z.a || [col], B0 = Z.b || [], C = n => BTUNE.color[n]?.[1], ca = C(T.v[0]), cb = C(T.v[1]), kd = [undefined, KD.gloss, KD.cloth, KD.metal][T.finish], out = []; let star = 0;
    const tint = (to, c, base) => { if (c === base || c === undefined) return to; const y = h => { const q = new THREE.Color(h); return q.r * .3 + q.g * .59 + q.b * .11; }, k = y(c) / Math.max(.004, y(base)), q = new THREE.Color(to); return (k > 1 ? q.lerp(new THREE.Color(0xffffff), Math.min(.75, 1 - 1 / k)) : q.multiplyScalar(Math.max(.3, k))).getHex(); };
    // ホイールの純正の色：いちばん広い金属の色
    const W = {}; for (const o of L0) if (/^[fr]w/.test(o.n) && /metal|paint/.test(o.m)) { const h = o.c ?? col; W[h] = (W[h] || 0) + this.area(o); } const rim = +Object.keys(W).sort((a, b) => W[b] - W[a])[0], wc = C(T.wcol), mf = BTUNE.mfin[T.mfin][2];
    for (const o of L0) {
      const p = { ...o }, wh = /^[fr]w/.test(o.n), h = o.c ?? col; if (o.m[0] === '*') star++; if (o.m.startsWith('lit')) { if (!(o.ex && T.muf && this.cans.length)) out.push(p); continue; }
      if (o.ex) { if (T.muf && this.cans.length) continue; if (mf !== undefined && o.m === 'metal') p.c = mf; if (T.burn && o.m === 'metal') p.g = this.slice(o.g, o.q); out.push(p); continue; }
      if (wh && o.m !== 'cloth') { if (T.wheel && !this.beside(o)) continue; if (wc !== undefined && h === rim) { p.c = wc; out.push(p); continue; } }
      if (o.m !== 'cloth' && o.m !== 'glass') { const sb = o.m[0] === '*' && (B0.includes('*') || B0.includes('*' + star)), b = sb || (o.m[0] !== '*' && B0.includes(h)), a = !b && (o.m[0] === '*' || A0.includes(h)); if (b) { if (cb !== undefined) p.c = sb ? cb : tint(cb, h, B0.find(q => typeof q === 'number')); } else if (a) { if (ca !== undefined) p.c = ca; p.z = 1; if (T.fade > 2) p.g = Motif.cut(o.g, o.q, T.fade); } if ((a || b) && kd !== undefined) p.kd = kd; }
      out.push(p);
    }
    if (T.wheel) this.wheels(L0, T, wc ?? (rim || 0xa4a9b4), out); if (T.muf) for (const { n, p } of this.cans) this.pipe(n, p, T, mf, out); if (T.fun) Funnel.add(L0, T.fun, out); return out;
  },
  area({ g }) { const p = g.attributes.position, I = g.index, n = I ? I.count : p.count, a = new V3(), b = new V3(), c = new V3(), at = (v, i) => v.fromBufferAttribute(p, I ? I.getX(i) : i); let s = 0; for (let i = 0; i < n; i += 3) { at(a, i); s += at(b, i + 1).sub(a).cross(at(c, i + 2).sub(a)).length(); } return s; },
  // 輪の中心から見た、部品のいちばん外と内。[横のいちばん内側, 横のいちばん外側, 半径のいちばん内側]
  span(o, P) { const p = o.g.attributes.position, v = this.sv ||= new V3(); let a = 9, b = 0, r = 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (o.q) v.applyMatrix4(o.q); const x = Math.abs(v.x - P[0]); a = Math.min(a, x); b = Math.max(b, x); r = Math.min(r, Math.hypot(v.y - P[1], v.z - P[2])); } return [a, b, r]; },
  // 輪の横にある制動盤や歯車は、ホイールを替えても残す
  beside(o) { const w = this.rims[o.n]; return w && this.span(o, w.P)[0] > w.w * .9; },
  // 車輪の中心、幅、縁の半径を、タイヤの形から測る
  measure(L, piv) { const R = this.rims = {}; for (const o of L) if (/^[fr]w/.test(o.n) && o.m === 'cloth') { const P = piv[o.n], [, b, r] = this.span(o, P), q = R[o.n] ||= { P, w: 0, r: 9 }; if (r > .08) { q.w = Math.max(q.w, b); q.r = Math.min(q.r, r); } } },
  wheels(L, T, c, out) {
    const RZ = Math.PI / 2, TAU = Math.PI * 2, CR = 0xc4cad6, D = 0x2e3038, V = P => P.map(p => new THREE.Vector2(...p));
    for (const n in this.rims) {
      const { P: [x, r, z], w, r: R } = this.rims[n], W = Math.min(w * .84, w - .004), A = (m, g, q, c) => out.push({ n, m, g, q, c }), at = (dx, a) => new THREE.Matrix4().makeTranslation(x + dx, r, z).multiply(new THREE.Matrix4().makeRotationX(a)), both = f => { f(-1); f(1); }, N = f => k => { for (let i = 0; i < k; i++) f(i / k * TAU, i); };
      // 縁
      A('metal', new THREE.LatheGeometry(V([[R + .004, -W], [R - .012, -W], [R - .022, -W * .8], [R - .034, -W * .3], [R - .034, W * .3], [R - .022, W * .8], [R - .012, W], [R + .004, W]]), Lite.seg(38)).rotateZ(RZ), xf(x, r, z), c); A('metal', new THREE.LatheGeometry(V([[R - .04, W * .3], [R - .03, W * .8], [R - .03, -W * .8], [R - .04, -W * .3]]), Lite.seg(38)).rotateZ(RZ), xf(x, r, z), c);
      A('metal', Cyl(.05, .05, W * 1.2, 16).rotateZ(RZ), xf(x, r, z), c); A('metal', Cyl(.03, .03, W * 2 + .03, 14).rotateZ(RZ), xf(x, r, z), D); A('metal', Cyl(.016, .016, W * 2 + .055, 6).rotateZ(RZ), xf(x, r, z), CR);
      const bar = (a, w0, w1, t, dx = 0, e = 0) => A('metal', profZ([[-w0, .035], [-w1 + e, R - .024], [w1 + e, R - .024], [w0, .035]], t, Math.min(.006, t * .22)), at(dx, a), c), k = T.wheel;
      if (k === 1) N(a => bar(a, .034, .024, W * .9))(5);
      if (k === 2) N(a => { for (const e of [-.055, .055]) bar(a + e, .009, .007, W * .5); })(10);
      if (k === 3) N(a => { for (const e of [-.2, .2]) A('metal', limb([x, r + Math.cos(a) * .04, z + Math.sin(a) * .04], [x, r + Math.cos(a + e) * (R - .02), z + Math.sin(a + e) * (R - .02)], .021, .014, 7), null, c); })(5);
      if (k === 4) N((a, i) => { const s = i % 2 ? 1 : -1, e = i % 4 < 2 ? .42 : -.42; A('metal', limb([x + s * W * .75, r + Math.cos(a + e) * .05, z + Math.sin(a + e) * .05], [x + s * W * .1, r + Math.cos(a) * (R - .03), z + Math.sin(a) * (R - .03)], .0042, .0042, 4), null, c); })(Lite.on ? 16 : 32);
      if (k === 5) both(s => N(a => A('metal', profZ([[-.012, .045], [-.055, R * .55], [-.02, R - .028], [.034, R - .028], [0, R * .55], [.022, .045]], .012, .003), at(s * W * .45, a), c))(9));
      if (k === 6) both(s => { A('metal', new THREE.LatheGeometry(V([[.02, .02], [R * .3, .018], [R * .5, -.003], [R * .85, .004], [R - .02, .012]]), Lite.seg(34)).rotateZ(-RZ).scale(s, 1, 1), xf(x + s * W * .6, r, z), c); N(a => A('metal', Cyl(.009, .009, .012, 6).rotateZ(RZ), at(s * (W * .6 + .012), a).multiply(xf(0, R * .4, 0)), CR))(6); });
      // 競売品。8 花びらの形に抜いた板、9 かみ合う歯車、10 炎の輻と灯りの芯
      const lath = (P, t, dx, c, m = 'metal') => A(m, new THREE.ExtrudeGeometry(P, { depth: t, bevelThickness: .0025, bevelSize: .0025, bevelSegments: 1, curveSegments: Lite.on ? 3 : 7 }).translate(0, 0, -t / 2).rotateY(RZ), xf(x + dx, r, z), c), dark = new THREE.Color(c).multiplyScalar(.42).getHex(), I = R - .024;
      if (k === 8) { const S = new THREE.Shape().absarc(0, 0, I, 0, TAU); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, H = new THREE.Path(), p = (d, e) => [Math.sin(a + e) * d, Math.cos(a + e) * d]; H.moveTo(...p(I * .3, 0)); H.bezierCurveTo(...p(I * .5, .62), ...p(I * .86, .52), ...p(I * .9, .16)); H.lineTo(...p(I * .78, 0)); H.lineTo(...p(I * .9, -.16)); H.bezierCurveTo(...p(I * .86, -.52), ...p(I * .5, -.62), ...p(I * .3, 0)); S.holes.push(H); } both(s => lath(S, .008, s * W * .62, c)); N(a => { for (const s of [-1, 1]) A('metal', limb([x + s * W * .7, r + Math.cos(a) * .06, z + Math.sin(a) * .06], [x + s * W * .7, r + Math.cos(a) * I * .27, z + Math.sin(a) * I * .27], .0045, .007, 6), null, CR); })(5); }
      if (k === 9) { const gear = (rr, n, h, hole) => { const S = new THREE.Shape(); for (let i = 0; i < n; i++) for (const [e, d] of [[0, rr], [.22, rr + h], [.5, rr + h], [.72, rr]]) { const a = (i + e) / n * TAU; i || e ? S.lineTo(Math.sin(a) * d, Math.cos(a) * d) : S.moveTo(Math.sin(a) * d, Math.cos(a) * d); } S.closePath(); S.holes.push(new THREE.Path().absarc(0, 0, hole, 0, TAU)); return S; }; both(s => { lath(gear(I * .4, 14, .014, I * .24), .009, s * W * .5, c); N((a, i) => { const q = i % 2, d = I * .72, rr = q ? I * .2 : I * .24, G = new THREE.ExtrudeGeometry(gear(rr, q ? 9 : 11, .012, rr * .45), { depth: .008, bevelEnabled: false }).translate(0, 0, -.004).rotateY(RZ); A('metal', G, at(s * W * (q ? .72 : .6), a).multiply(xf(0, d, 0, q * .3)), q ? dark : CR); A('metal', Cyl(.011, .011, .02, 8).rotateZ(RZ), at(s * W * .66, a).multiply(xf(0, d, 0)), 0xd8a030); })(6); }); N(a => bar(a, .012, .009, W * .34))(6); }
      if (k === 10) { both(s => { N((a, i) => { const e = i % 2 ? .8 : 1, S = new THREE.Shape(), p = (d, w) => [Math.sin(a + w) * d, Math.cos(a + w) * d]; S.moveTo(...p(I * .26, -.2)); S.quadraticCurveTo(...p(I * .55, -.32 * e), ...p(I * .74, .02)); S.quadraticCurveTo(...p(I * .86, .12), ...p(I * (i % 2 ? .9 : 1.02), .06)); S.quadraticCurveTo(...p(I * .7, .3 * e), ...p(I * .26, .2)); lath(S, .008, s * W * (i % 2 ? .4 : .62), i % 2 ? dark : c); })(12); A('lit:core', new THREE.TorusGeometry(I * .27, .007, 6, Lite.seg(30)).rotateY(RZ), xf(x + s * W * .74, r, z), 0xffa030); A('metal', new THREE.SphereGeometry(I * .2, 16, 8).scale(.35, 1, 1), xf(x + s * W * .62, r, z), 0xd8a030); }); N(a => bar(a, .009, .007, W * .3))(6); }
      if (k === 7) { N(a => bar(a, .016, .01, W * .6))(6); both(s => { const lc = new THREE.Color(c), H = {}; lc.getHSL(H); A('lit:line', new THREE.TorusGeometry(R - .02, .0085, 6, Lite.seg(40)).rotateY(RZ), xf(x + s * W * .92, r, z), H.s > .25 ? new THREE.Color().setHSL(H.h, 1, .6).getHex() : 0xbfe4ff); }); }
    }
  },
  // 新しい筒。p: [根もと, 先, 太さ]
  pipe(n, [p, q, r, away = 0], T, mf, out) {
    const RZ = Math.PI / 2, a = new V3(...p), b = new V3(...q), d = b.clone().sub(a), L = d.length(); d.normalize(); const k = T.muf, base = mf ?? [0, 0xb4bac6, 0x9aa0ac, 0x23252c, 0x59606e, 0xb4bac6, 0xc4cad6, 0x2a2d36][k], A = (m, g, Q, c, ex = 1) => out.push({ n, m, g: T.burn && ex && m === 'metal' ? this.slice(g, Q) : g, q: Q, c, ex: m === 'metal' && ex ? 1 : 0 }), D = 0x2e3038, CR = 0xc4cad6, at = t => a.clone().addScaledVector(d, L * t).toArray();
    const Q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), d), M = t => new THREE.Matrix4().compose(new V3(...at(t)), Q, new V3(1, 1, 1)), ring = (t, R, w, c) => A('metal', new THREE.TorusGeometry(R, w, 6, Lite.seg(22)), M(t), c, 0), tube = (t0, t1, r0, r1, n = 20) => { const m = 4; for (let i = 0; i < m; i++) A('metal', limb(at(lerp(t0, t1, i / m)), at(lerp(t0, t1, (i + 1) / m) + .002), lerp(r0, r1, i / m), lerp(r0, r1, (i + 1) / m), n), null, base); }, hole = (t, R) => A('mat', limb(at(t - .02), at(t + .004), R, R, 16), null, 0x060608);
    const neck = (R, t = .12) => tube(-.05, t, r * .55, R); // 根もとの細い管から、筒の太さへ
    if (k === 1) { tube(-.05, 1, r * .56, r * .6); ring(1, r * .6, .005, D); hole(1.003, r * .5); }
    if (k === 2) { neck(r * 1.12); tube(.12, .62, r * 1.12, r * 1.2); ring(.13, r * 1.13, .006, CR); ring(.62, r * 1.08, r * .13, D); hole(.625, r * .92); }
    if (k === 3) { neck(r * .95); A('metal', limb(at(.12), at(.98), r * 1.12, r * 1.18, 8), null, base); for (const t of [.2, .55, .9]) A('metal', limb(at(t), at(t + .035), r * 1.2, r * 1.2, 8), null, CR, 0); A('metal', limb(at(.98), at(1.03), r * 1.18, r * .8, 8), null, D, 0); hole(1.034, r * .62); }
    if (k === 4) { neck(r * 1.2, .2); tube(.2, 1, r * 1.2, r * 1.55, 24); ring(.24, r * 1.23, .007, CR); ring(1, r * 1.44, r * .22, mf ?? CR); hole(1.005, r * 1.26); }
    if (k === 5) { neck(r * 1.05); tube(.12, .82, r * 1.05, r * 1.15); A('metal', limb(at(.82), at(.88), r * 1.15, r * .9, 20), null, D, 0); for (const s of [-1, 1]) { const o = r * .62 * s, f = v => [v[0], v[1] + o, v[2]]; A('metal', limb(f(at(.84)), f(at(1.06)), r * .48, r * .54, 14), null, CR); A('mat', limb(f(at(1.05)), f(at(1.064)), r * .44, r * .44, 12), null, 0x060608); } }
    if (k === 7) { neck(r * 1.05); tube(.12, 1, r * 1.05, r * 1.2); for (let i = 0; i < 4; i++) ring(.3 + i * .16, r * (1.09 + i * .03), .005, 0x3a8cff); ring(1, r * 1.12, r * .14, D); hole(1.002, r * .98); A('lit:core', limb(at(.996), at(1.012), r * .55, r * .5, 12), null, 0x3aa0ff); }
    // 竹槍：筒の先から上へ折れて、高くのびる。先は斜めに切る
    if (k === 6) { const s = Math.sign(p[0]) || 1, m = at(.75).map((v, i) => i ? v : v + s * away), e = [m[0] + s * .05, m[1] + .62, m[2] + .62], R = r * .72; A('metal', limb(at(-.05), m, r * .56, R, 18), null, base); A('metal', new THREE.SphereGeometry(R, 14, 10), xf(...m), base); const va = new V3(...m), dv = new V3(...e).sub(va), l = dv.length(); dv.normalize(); const g = new THREE.CylinderGeometry(R * 1.12, R, l, Lite.seg(18), 4, true).toNonIndexed(), cut = g.attributes.position, QU = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dv); for (let i = 0; i < cut.count; i++) if (cut.getY(i) > l / 2 - .001) cut.setY(i, cut.getY(i) + (cut.getZ(i) * -1.9)); g.computeVertexNormals(); const I = g.clone(), ip = I.attributes.position, nn = I.attributes.normal; for (let i = 0; i < ip.count; i += 3) { const t = [0, 1, 2].map(j => [ip.getX(i + j), ip.getY(i + j), ip.getZ(i + j)]); [0, 2, 1].forEach((j, h) => { ip.setXYZ(i + h, t[j][0] * .9, t[j][1] - .002, t[j][2] * .9); nn.setXYZ(i + h, -t[j][0] / R, 0, -t[j][2] / R); }); } const G4 = new THREE.Matrix4().compose(va.clone().addScaledVector(dv, l / 2), QU, new V3(1, 1, 1)); A('metal', g, G4, base); A('mat', I, G4, 0x0a0a0c); for (const t of [.25, .6]) A('metal', new THREE.TorusGeometry(R * 1.1, .006, 6, 18), new THREE.Matrix4().compose(va.clone().addScaledVector(dv, l * t), new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), dv), new V3(1, 1, 1)), D, 0); A('metal', limb([p[0] * .55, m[1] + .3, m[2] + .1], [m[0] + s * .024, m[1] + .3, m[2] + .3], .01, .01, 6), null, D, 0); }
  },
  // 長い面を前後に細かく割る。焼き色の移り変わりは、頂点の間が離れていると出ない
  slice(g0, q) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal, zz = v => q ? q.elements[2] * v[0] + q.elements[6] * v[1] + q.elements[10] * v[2] : v[2], W = [], O = []; for (let i = 0; i < P.count; i += 3) W.push([0, 1, 2].map(j => [P.getX(i + j), P.getY(i + j), P.getZ(i + j), N.getX(i + j), N.getY(i + j), N.getZ(i + j)]));
    while (W.length) { const t = W.pop(), d = [0, 1, 2].map(i => Math.abs(zz(t[i]) - zz(t[(i + 1) % 3]))), m = Math.max(...d); if (m < .09 || O.length > 6000) { O.push(t); continue; } const i = d.indexOf(m), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], h = a.map((v, k) => (v + b[k]) / 2); W.push([a, h, c], [h, b, c]); }
    const r = new THREE.BufferGeometry(), F = O.flat(); r.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap(v => v.slice(0, 3)), 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(F.flatMap(v => v.slice(3)), 3)); return r;
  },
  // ぼかし、焼き色、仕上げ：組み上がった頂点の色を、場所に合わせて塗りかえる。F: [組, 始まり, 終わり, マフラーか, 形]
  fade(F, T, col) {
    const C = n => BTUNE.color[n]?.[1], to = new THREE.Color(C(T.v[1]) ?? 0x08080c), c = new THREE.Color(), HOT = [[0, 0xc8ccd6], [.3, 0xd8b46a], [.5, 0xb0567a], [.68, 0x5a48b8], [.85, 0x2f7ad0], [1, 0x70b8d8]].map(([t, h]) => [t, new THREE.Color(h)]);
    for (const m of [0, 1]) {
      const L = F.filter(f => m ? f[3] : f[5] && T.fade); if (!L.length) continue; if (!m && T.fade > 2) { Motif.paint(L, T.fade, to, T.v[1]); continue; } const ax = m ? 2 : T.fade === 2 ? 1 : 2; let a = 9, b = -9; const each = f => { for (const [, i0, i1, , g] of L) { const p = g.attributes.position, k = g.attributes.color, o = g.at[ax]; for (let i = i0; i < i1; i++) f(p.getComponent(i, ax) + o, k, i); } };
      each(v => { a = Math.min(a, v); b = Math.max(b, v); }); each((v, k, i) => { let t = clamp((v - a) / (b - a || 1), 0, 1); if (m) { const j = Math.max(1, HOT.findIndex(q => q[0] >= t)), p = HOT[j - 1], q = HOT[j]; c.copy(p[1]).lerp(q[1], (t - p[0]) / (q[0] - p[0])); } else { if (ax === 1) t = 1 - t; c.fromBufferAttribute(k, i).lerp(to, smooth(.12, .88, t)); } k.setXYZ(i, c.r, c.g, c.b); });
    }
    // 仕上げ。面の向きごとの明るさも頂点に焼きこむので、軽い画質でも違いが見える
    const W = new THREE.Color(0xffffff), G = new THREE.Color(); for (const [, i0, i1, , g, , kd] of F) if (kd !== undefined) { const N = g.attributes.normal, k = g.attributes.color; for (let i = i0; i < i1; i++) {
      const y = N.getY(i), l = (c.fromBufferAttribute(k, i), c.r * .3 + c.g * .59 + c.b * .11); if (kd === KD.gloss) c.lerp(W, smooth(.45, .95, y) * .42); else if (kd === KD.cloth) c.lerp(G.setScalar(l * .8 + .03), .38).multiplyScalar(.72); else { const s = y + N.getZ(i) * -.18, b = s > .12 ? lerp(1.5, .85, smooth(.12, .95, s)) : lerp(.55, .28, smooth(-.75, .12, s)); c.multiplyScalar(b).lerp(W, smooth(.1, .2, s) * (1 - smooth(.2, .62, s)) * .55); } k.setXYZ(i, c.r, c.g, c.b);
    } }
  },
  // ---- 音と火 ----
  sound(id) { const c = VA.on ? VA.R?.code : this.of(id), k = c ? this.read(c).muf : 0; return BTUNE.muf[k].slice(3); },
  tips: {},
  fire(R, dt, E) {
    if (R.code[6] !== '7' || !R.on || R.th < .3) return; const P = this.tips[R.id]; if (!P?.length) return; R.bf = (R.bf || 0) + dt * (14 + R.th * 40); for (; R.bf > 1; R.bf--) { const q = P[R.bn = ((R.bn || 0) + 1) % P.length]; Rig.spray(E, Rig.at(R, ...q), [.2, .8 + R.amp * .4, 2.6], .1 + R.th * .12, .12 + R.amp * .08, Rig.back(R, 2.6 + R.amp * 4, .2)); }
  },
};

// ---- 改造の画面。ガレージの鑑賞と同じ台座で、選んだそばから車体に付けて見せる。支払うのは「仕上げる」を押したとき ----
Object.assign(Tune, {
  TAB: { paint: '塗装', wheel: 'ホイール', muf: 'マフラー', fun: '吸気筒', trail: 'トレイル', bit: 'ファンネル' },
  open(id) { if (!Bike.has(id)) return; VA.shop = { id, tab: 'paint', sure: false }; this.v = this.code0(this.of(id)); this.back = VA.on ? 'garage' : 'end'; this._r = null; VA.view({ it: ITEM[id] }, 'garage'); VA.k.x = G.W > G.H ? .22 : 0; this.draw(); },
  code0: c => [...(c || '').padEnd(12, '0')].map(q => parseInt(q, 36)),
  // 画面を閉じる。仕上げていない分は消える
  leave() { VA.shop = null; this._r = null; },
  // 選んだ内容を車体に付ける。向きや音は変えない
  fit() { const S = VA.shop, c = this.make(this.v), R = VA.R; if (R && R.code === c) return; if (R && this.body(R.code) === this.body(c)) { R.code = c; return; } const y = VA.yaw, e = VA.engOn, l = VA.lamp, on = R?.on || 0; VA.load(S.id, c); VA.dress(3); Object.assign(VA, { yaw: y, engOn: e, lamp: l }); VA.R.on = on; if (e) Motor.start(S.id, 1, .9); },
  item(i, n, inner, cls = '') { const [k, t, p] = BTUNEKEY[i], q = BTUNE[t][n], has = !n || !q[p] || Life.s.bown[k + n]; if (q.auc && !has) return `<button disabled class="${cls} auc" aria-label="${q[0]}　闇オークションの品">${inner(q, '競売品')}</button>`; return `<button data-u="${i}:${n}" class="${cls}${has ? ' own' : ''}" aria-pressed="${this.v[i] === n}" aria-label="${n ? q[0] : '純正'}${has ? '' : `　${yen(q[p])}`}">${inner(q, has ? (n && q[p] ? '所持' : '') : yen(q[p]))}</button>`; },
  swatch(i, t) { return `<h4>${t}<small>${this.v[i] ? BTUNE.color[this.v[i]][0] : i === 9 ? 'おまかせ' : '純正の色'}</small></h4><div class="tnc">${BTUNE.color.map((c, n) => this.item(i, n, () => n ? `<i style="background:#${c[1].toString(16).padStart(6, '0')}"></i>` : '<i class="st"></i>')).join('')}</div>`; },
  list(i, t, note) { const T = BTUNE[BTUNEKEY[i][1]]; return `${t ? `<h4>${t}</h4>` : ''}<div class="tnl">${T.map((_, n) => this.item(i, n, (q, w) => `<b>${q[0]}</b><small class="num">${w}</small>${note ? `<span>${q[2] || (t === '種類' ? 'この車両のもとの光。' : 'この車両のもとの姿。')}</span>` : ''}`)).join('')}</div>`; },
  draw() {
    const S = VA.shop, id = S.id, e = VA.$('.tnb'), y = S.was === S.tab && e ? e.scrollTop : 0, can = S.can ||= this.can(id), L = this.need(this.v), sum = L.reduce((a, q) => a + q[2], 0), same = this.make(this.v) === this.of(id), m = Hunter.s.money, Z = BTUNEZONE[id] || {}; S.was = S.tab;
    const body = { paint: () => this.swatch(0, '車体の色') + (Z.b ? this.swatch(1, '差し色') : '') + this.list(2, '塗り方') + (this.v[2] ? `<p>車体の色から、${this.v[1] ? '差し色' : '黒'}へ移ります。</p>` : '') + this.list(3, '仕上げ'), wheel: () => can.wheel ? this.list(4, '形', 1) + this.swatch(5, 'ホイールの色') : `<p>${can.wheels}</p>`, muf: () => (can.muf ? this.list(6, '形', 1) : can.fin ? '<p>管の形はこの車両の顔なので、色だけを替えられます。</p>' : '<p>排気の出ない車両なので、マフラーはありません。</p>') + (can.fin ? this.list(7, '色') : ''), fun: () => can.fun ? this.list(10, '形', 1) : '<p>空気を吸う口のない車両なので、吸気筒は付けられません。</p>', bit: () => this.list(11, '種類', 1) + '<p>見た目だけの飾りです。速さは変わりません。</p>', trail: () => this.list(8, '種類', 1) + (this.v[8] && ![8, 9].includes(this.v[8]) ? this.swatch(9, 'トレイルの色') : '') }[S.tab]();
    VA.panel(`<div class="vinfo vtn"><p class="tnh"><b>${ITEM[id].name}</b><span class="num">${yen(m)}</span></p><nav>${Object.entries(this.TAB).map(([k, t]) => `<button data-u="tab:${k}" aria-pressed="${k === S.tab}">${t}</button>`).join('')}</nav><div class="tnb">${body}</div></div>
      <div class="vact"><button data-u="back">戻る</button><button data-u="reset" ${this.v.some(n => n) ? '' : 'disabled'}>純正に戻す</button><button data-u="done" class="go" ${same || sum > m ? 'disabled' : ''}>${same ? '仕上げ済み' : S.sure ? 'もう一度押すと支払う' : '仕上げる'}${same ? '' : `<small class="num">${sum > m ? `あと ${yen(sum - m)}` : sum ? yen(sum) : '無料'}</small>`}</button></div>
      <div class="vtool"><button data-c="0">正面</button><button data-c="1">側面</button><button data-c="2">背面</button><button data-t="lamp" aria-pressed="${VA.lamp}">ライト</button><button data-t="eng" aria-pressed="${VA.engOn}">エンジン</button><button data-t="rev">吹かす</button></div>`); VA.$('.tnb').scrollTop = y;
  },
  click(u) {
    const S = VA.shop; if (!S) return; const [a, b] = u.split(':'); if (a === 'back') return VA.esc(); if (a === 'done') return this.done(); S.sure = false;
    if (a === 'tab') { S.tab = b; VA.zoom = 1; Sound.ui('uiTab'); if (b === 'trail') { VA.auto = false; VA.aim = 2.42; VA.zoom = .8; } else if (b === 'bit') { VA.auto = true; VA.zoom = .8; } else if (b !== 'paint') { VA.auto = false; VA.aim = Math.PI / 2 * (b === 'muf' && ['b_hakuji'].includes(S.id) ? -1 : 1); } return this.draw(); }
    if (a === 'reset') this.v = this.code0(''); else this.v[+a] = +b; Sound.ui('uiTap'); this.fit(); this.draw();
  },
  done() {
    const S = VA.shop, s = Life.s, L = this.need(this.v); if (L.some(q => q[3])) return Sound.play('dry', { vol: .6 }); const sum = L.reduce((a, q) => a + q[2], 0), c = this.make(this.v); if (c === this.of(S.id) || sum > Hunter.s.money) return Sound.play('dry', { vol: .6 }); if (sum && !S.sure) { S.sure = true; Sound.ui('uiTap'); return this.draw(); }
    S.sure = false; Hunter.s.money -= sum; for (const q of L) s.bown[q[0]] = 1; delete Thumb.img['car_' + S.id + this.pic(this.of(S.id))]; if (c) s.bmod[S.id] = c; else delete s.bmod[S.id]; Hunter.save(); Home.purse(); this.worn(S.id, c); Sound.play('bolt', { vol: .7 }); Sound.play(sum ? 'rare' : 'swap', { vol: .5, delay: .12 }); VA.tell(c ? `${ITEM[S.id].name}を仕上げました` : `${ITEM[S.id].name}を純正に戻しました`); this.draw();
  },
  // 街に出しているバイクと、アジトに飾ったバイクにも、その場で付ける
  worn(id, c) { if (Drive.car?.kind === id) { Drive.mesh(); Drive.set(); } const n = Card.mine().n, h = Base.cur, on = q => q && q[0] === id && q[1] === n; if (h?.l.b.some(on)) Base.put('l', h => { h.l.b = h.l.b.map(q => on(q) ? this.bay(id, n) : q); }); },
  // アジトの飾りの1枠。改造していれば合言葉を添える
  bay(id, n) { const c = CARS[id].two && this.of(id); return c ? [id, n, c] : [id, n]; },
});
{
  const view = VA.view, esc = VA.esc, close = VA.close, act = VA.act, init = VA.init;
  VA.view = function (r, from) { if (this.shop && this.shop.id !== r.it.id) Tune.leave(); return view.call(this, r, from); };
  VA.esc = function () { if (!this.shop) return esc.call(this); const id = this.shop.id; Sound.ui('uiBack'); Tune.leave(); Motor.stop(); Tune.back === 'end' ? this.close() : this.view({ it: ITEM[id] }, 'garage'); };
  VA.close = function () { Tune.leave(); return close.call(this); };
  VA.act = function (a) { if (a !== 'tune') return act.call(this, a); if (this.lock > performance.now()) return; Sound.ui('uiTap'); Tune.open(this.cur.it.id); };
  VA.init = function () { init.call(this); this.el.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) Tune.click(b.dataset.u); }); };
}
