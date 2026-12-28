// バイクの改造：塗装、ホイール、マフラー。見た目と音だけが変わり、速さは変わらない（レースと車種の性能の差をそのまま残すため）
// 改造の内容は10文字の合言葉ひとつ（code）。1文字ずつ [車体の色, 差し色, 塗り方, 仕上げ, ホイールの形, その色, マフラーの形, その仕上げ, トレイル, その色]。36進で、0 は純正。空の文字列なら全部純正
// 合言葉は、セーブ（Life.s.bmod）、友達へ送る位置の便、アジトの飾りにそのまま入る。だから下の一覧は、必ずうしろに足す（順番を変えたり消したりしない）
// 買った色と部品は、どのバイクにも何度でも使える（Life.s.bown）
const BTUNE = {
  // [名前, 色, 値段]。車体と差し色とホイールで共用
  color: [0, ['雪白', 0xf4f6fa, 3000], ['漆黒', 0x101116, 3000], ['灰鋼', 0x646c7a, 3000], ['真紅', 0xc8142a, 3000], ['臙脂', 0x6a1024, 3000], ['蜜柑', 0xf06a1a, 3000], ['山吹', 0xf2b81e, 3000], ['若草', 0x7ac832, 3000], ['深緑', 0x12503a, 3000], ['青磁', 0x4ec0ac, 3000], ['空色', 0x3aa0e8, 3000], ['群青', 0x1c3cae, 3000], ['濃紺', 0x101c44, 3000], ['藤', 0x9a7ae0, 3000], ['紫紺', 0x4a1e8a, 3000], ['桜', 0xf490b4, 3000], ['躑躅', 0xe02a88, 3000], ['砂', 0xc4a878, 3000], ['黄金', 0xe0a62c, 12000], ['白銀', 0xb8c0cc, 12000]],
  way: [['単色', 0], ['前後ぼかし', 10000], ['上下ぼかし', 10000]],
  finish: [['純正の質感', 0], ['艶', 6000], ['艶消し', 8000], ['金属', 15000]],
  wheel: [['純正', 0], ['五本骨', 12000, '太い輻が五本。迷ったらこれ。'], ['十本骨', 15000, '細い輻が二本ずつ。軽く見える。'], ['開き星', 18000, '根もとから二つに開く、大きな星。'], ['針金', 18000, '細い針金を何十本も張った、昔ながらの輪。'], ['渦', 24000, '羽根が風を巻く。走ると渦になる。'], ['一枚皿', 24000, '穴のない一枚板。塗った色がいちばん見える。'], ['光輪', 48000, '縁にそって灯りが走る。夜の街で目立ちたい人に。']],
  // [名前, 値段, 説明, 音の高さ, 音の大きさ]
  muf: [['純正', 0, '', 1, 1], ['直管', 12000, '細くまっすぐ、切りっぱなし。乾いた大きな音。', 1.08, 1.3], ['短筒', 15000, '太く短い筒。歯切れのいい音。', 1.14, 1.15], ['八角', 20000, '角ばった筒に、締め金を三本。すこし低い音。', .94, 1.05], ['砲身', 28000, 'ひとまわり太い大口径。腹に響く低い音。', .82, 1.25], ['二連', 28000, '筒の先が、上下に二つ。', .9, 1.15], ['竹槍', 40000, '後ろへ高くはね上がる、斜め切りの長い管。', 1, 1.4], ['蒼炎', 60000, '吹かすと、先から青い火を噴く。', .88, 1.3]],
  // [名前, 値段, 色]
  // [名前, 値段, 説明]。形は wake.js の WAKE。9 は、純正の光も出さない
  trail: [['純正', 0], ['光の帯', 15000, '尾灯から、太い光が一本のびる。'], ['二筋', 15000, '左右に細い光。曲がると弧を描く。'], ['炎の轍', 30000, '走ったあとの道が燃える。'], ['稲妻', 30000, 'ぎざぎざの光が、後ろで暴れる。'], ['桜吹雪', 24000, '花びらが舞い上がる。'], ['星屑', 24000, 'きらきら光る星をまく。'], ['色煙', 18000, 'もくもくの煙。好きな色に染められる。'], ['虹', 48000, '七色の帯。色は替えられない。'], ['なし', 0, '光の筋を何も出さない。']],
  mfin: [['純正の色', 0], ['磨き銀', 6000, 0xd4dae4], ['黒染め', 6000, 0x1a1b20], ['赤銅', 9000, 0xb0663a], ['黄金', 15000, 0xe0a62c], ['焼き色', 18000, 0xc8ccd6]],
};
const BTUNEKEY = [['p', 'color', 2], ['p', 'color', 2], ['s', 'way', 1], ['f', 'finish', 1], ['w', 'wheel', 1], ['p', 'color', 2], ['m', 'muf', 1], ['x', 'mfin', 1], ['t', 'trail', 1], ['p', 'color', 2]]; // 合言葉の1文字ごとの [持ち物の印, 一覧, 値段の場所]
// 車種ごとの塗り分け。a: 車体の色に塗るところ（書かなければ、その車種の色の部分）、b: 差し色に塗るところ。'*2' は、車種の色の部品のうち2番目、'*' は全部。b が2色以上なら、最初の色との明るさの差を残して染める
const BTUNEZONE = {
  b_tsubame: { b: [0xf4f4f0] }, b_yodaka: { b: ['*2'] }, b_ponta: { b: [0xf4e6cc] }, b_yamaarashi: { b: [0xe8a020, 0xf4f4f8] }, b_hayabusa: { b: [0xe8b830, 0xf8f8fc] }, b_kurogane: { b: ['*2', '*3', 0xd8a030] }, b_ginrou: { b: [0x14503c] }, b_enrai: { b: ['*2', 0xe0a838] }, b_gourai: { b: ['*2', '*3', 0x16161c] }, b_shiden: { b: [0xffe23a] }, b_hakuji: { b: [0x242a38] },
  v_skyline: { b: [0x1a1c24] }, v_nightmare: { a: [0x0e0c14], b: [0x3a1660] }, v_ogre: { a: [0x1e2024], b: [0x3c4048] }, v_chronos: { b: [0x141216] }, v_drift: { b: [0xff7a18] }, v_zenith: { b: [0xc4ccda] },
  v_gouten: { b: [0xff9a1c, 0xffe27a, 0xffc436, 0xf26410, 0xcf2c0c, 0xfff6cc, 0xffeb94, 0xffd048, 0xffa224] }, v_karasu: { b: [0x121318] }, v_regalia: { a: [0x101116], b: ['*', 0xd9b984] }, v_ironclad: { b: [0x4a4f2c] }, v_velvet: { b: [0x5a1f7a] }, v_pikes: { b: [0xf2f4f8] }, v_tombo: { b: [0xf0c010] }, v_mistral: { b: [0x18b4d4] }, v_kraken: { b: [0x3ad890] }, v_pulse: { b: [0xe0e5e2] }, v_rusty: { b: [0xa8622e, 0x4a6258] }, v_mimosa: { b: [0xe8761c] }, v_kite: { b: [0xe2e8ee] }, v_yowatari: { b: [0xc8402c] },
};

const Tune = {
  // ---- 合言葉 ----
  read(c) { const v = [...c].map(q => parseInt(q, 36)); return { v, fade: v[2], finish: v[3], wheel: v[4], wcol: v[5], muf: v[6], mfin: v[7], burn: v[7] === 5 }; },
  // 形に関わる分だけの合言葉。トレイルは形を変えないので除く
  body(c) { const b = c ? c.slice(0, 8) : ''; return b === '00000000' ? '' : b; },
  // 純正の光の筋を消すか
  plain: R => !!R.code && R.code[8] !== '0',
  // 知らない内容は、純正と同じに扱う
  ok(c) { return typeof c === 'string' && /^[0-9a-z]{10}$/.test(c) && c !== '0000000000' && [...c].every((q, i) => parseInt(q, 36) < BTUNE[BTUNEKEY[i][1]].length) ? c : ''; },
  make(v) { return this.ok(v.map(n => n.toString(36)).join('')); },
  of(id) { return Life.s.bmod?.[id] || ''; },
  // セーブから読む
  load(o, s) { s.bmod = {}; s.bown = {}; for (const k in o?.bmod || {}) if (ITEM[k]?.slot === 'bike' && this.ok(o.bmod[k])) s.bmod[k] = o.bmod[k]; for (const k in o?.bown || {}) if (/^[psfwmxt]\d{1,2}$/.test(k)) s.bown[k] = 1; },
  // 持っていない物の一覧 [印, 名前, 値段]。同じ色を2か所に使っても1度だけ
  need(v) { const L = [], S = Life.s.bown; v.forEach((n, i) => { const [k, t, p] = BTUNEKEY[i], q = BTUNE[t][n]; if (n && q[p] && !S[k + n] && !L.some(o => o[0] === k + n)) L.push([k + n, q[0], q[p]]); }); return L; },
  // 改造できるところ。電動と、浮いている車両は限られる
  can(id) { const { L, can } = this.raw(id); return { wheel: L.some(o => /^[fr]w/.test(o.n)), wheels: id === 'b_hakuji' ? '車輪まで覆った車体なので、ホイールは替えられません。' : '車輪のない車両です。', muf: can.length > 0, fin: L.some(o => o.ex) || can.length > 0 }; },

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
      if (o.m !== 'cloth' && o.m !== 'glass') { const sb = o.m[0] === '*' && (B0.includes('*') || B0.includes('*' + star)), b = sb || (o.m[0] !== '*' && B0.includes(h)), a = !b && (o.m[0] === '*' || A0.includes(h)); if (b) { if (cb !== undefined) p.c = sb ? cb : tint(cb, h, B0.find(q => typeof q === 'number')); } else if (a) { if (ca !== undefined) p.c = ca; p.z = 1; } if ((a || b) && kd !== undefined) p.kd = kd; }
      out.push(p);
    }
    if (T.wheel) this.wheels(L0, T, wc ?? (rim || 0xa4a9b4), out); if (T.muf) for (const { n, p } of this.cans) this.pipe(n, p, T, mf, out); return out;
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
      const L = F.filter(f => m ? f[3] : f[5] && T.fade); if (!L.length) continue; const ax = m ? 2 : T.fade === 2 ? 1 : 2; let a = 9, b = -9; const each = f => { for (const [, i0, i1, , g] of L) { const p = g.attributes.position, k = g.attributes.color, o = g.at[ax]; for (let i = i0; i < i1; i++) f(p.getComponent(i, ax) + o, k, i); } };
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
  TAB: { paint: '塗装', wheel: 'ホイール', muf: 'マフラー', trail: 'トレイル' },
  open(id) { if (!Bike.has(id)) return; VA.shop = { id, tab: 'paint', sure: false }; this.v = this.code0(this.of(id)); this.back = VA.on ? 'garage' : 'end'; this._r = null; VA.view({ it: ITEM[id] }, 'garage'); VA.k.x = G.W > G.H ? .22 : 0; this.draw(); },
  code0: c => [...(c || '0000000000')].map(q => parseInt(q, 36)),
  // 画面を閉じる。仕上げていない分は消える
  leave() { VA.shop = null; this._r = null; },
  // 選んだ内容を車体に付ける。向きや音は変えない
  fit() { const S = VA.shop, c = this.make(this.v), R = VA.R; if (R && R.code === c) return; if (R && this.body(R.code) === this.body(c)) { R.code = c; return; } const y = VA.yaw, e = VA.engOn, l = VA.lamp, on = R?.on || 0; VA.load(S.id, c); VA.dress(3); Object.assign(VA, { yaw: y, engOn: e, lamp: l }); VA.R.on = on; if (e) Motor.start(S.id, 1, .9); },
  item(i, n, inner, cls = '') { const [k, t, p] = BTUNEKEY[i], q = BTUNE[t][n], has = !n || !q[p] || Life.s.bown[k + n]; return `<button data-u="${i}:${n}" class="${cls}${has ? ' own' : ''}" aria-pressed="${this.v[i] === n}" aria-label="${n ? q[0] : '純正'}${has ? '' : `　${yen(q[p])}`}">${inner(q, has ? (n && q[p] ? '所持' : '') : yen(q[p]))}</button>`; },
  swatch(i, t) { return `<h4>${t}<small>${this.v[i] ? BTUNE.color[this.v[i]][0] : i === 9 ? 'おまかせ' : '純正の色'}</small></h4><div class="tnc">${BTUNE.color.map((c, n) => this.item(i, n, () => n ? `<i style="background:#${c[1].toString(16).padStart(6, '0')}"></i>` : '<i class="st"></i>')).join('')}</div>`; },
  list(i, t, note) { const T = BTUNE[BTUNEKEY[i][1]]; return `${t ? `<h4>${t}</h4>` : ''}<div class="tnl">${T.map((_, n) => this.item(i, n, (q, w) => `<b>${q[0]}</b><small class="num">${w}</small>${note ? `<span>${q[2] || (t === '種類' ? 'この車両のもとの光。' : 'この車両のもとの姿。')}</span>` : ''}`)).join('')}</div>`; },
  draw() {
    const S = VA.shop, id = S.id, e = VA.$('.tnb'), y = S.was === S.tab && e ? e.scrollTop : 0, can = S.can ||= this.can(id), L = this.need(this.v), sum = L.reduce((a, q) => a + q[2], 0), same = this.make(this.v) === this.of(id), m = Hunter.s.money, Z = BTUNEZONE[id] || {}; S.was = S.tab;
    const body = { paint: () => this.swatch(0, '車体の色') + (Z.b ? this.swatch(1, '差し色') : '') + this.list(2, '塗り方') + (this.v[2] ? `<p>車体の色から、${this.v[1] ? '差し色' : '黒'}へ移ります。</p>` : '') + this.list(3, '仕上げ'), wheel: () => can.wheel ? this.list(4, '形', 1) + this.swatch(5, 'ホイールの色') : `<p>${can.wheels}</p>`, muf: () => (can.muf ? this.list(6, '形', 1) : can.fin ? '<p>管の形はこの車両の顔なので、色だけを替えられます。</p>' : '<p>排気の出ない車両なので、マフラーはありません。</p>') + (can.fin ? this.list(7, '色') : ''), trail: () => this.list(8, '種類', 1) + (this.v[8] && this.v[8] < 8 ? this.swatch(9, 'トレイルの色') : '') }[S.tab]();
    VA.panel(`<div class="vinfo vtn"><p class="tnh"><b>${ITEM[id].name}</b><span class="num">${yen(m)}</span></p><nav>${Object.entries(this.TAB).map(([k, t]) => `<button data-u="tab:${k}" aria-pressed="${k === S.tab}">${t}</button>`).join('')}</nav><div class="tnb">${body}</div></div>
      <div class="vact"><button data-u="back">戻る</button><button data-u="reset" ${this.v.some(n => n) ? '' : 'disabled'}>純正に戻す</button><button data-u="done" class="go" ${same || sum > m ? 'disabled' : ''}>${same ? '仕上げ済み' : S.sure ? 'もう一度押すと支払う' : '仕上げる'}${same ? '' : `<small class="num">${sum > m ? `あと ${yen(sum - m)}` : sum ? yen(sum) : '無料'}</small>`}</button></div>
      <div class="vtool"><button data-c="0">正面</button><button data-c="1">側面</button><button data-c="2">背面</button><button data-t="lamp" aria-pressed="${VA.lamp}">ライト</button><button data-t="eng" aria-pressed="${VA.engOn}">エンジン</button><button data-t="rev">吹かす</button></div>`); VA.$('.tnb').scrollTop = y;
  },
  click(u) {
    const S = VA.shop; if (!S) return; const [a, b] = u.split(':'); if (a === 'back') return VA.esc(); if (a === 'done') return this.done(); S.sure = false;
    if (a === 'tab') { S.tab = b; VA.zoom = 1; Sound.ui('uiTab'); if (b === 'trail') { VA.auto = false; VA.aim = 2.42; VA.zoom = .8; } else if (b !== 'paint') { VA.auto = false; VA.aim = Math.PI / 2 * (b === 'muf' && ['b_hakuji'].includes(S.id) ? -1 : 1); } return this.draw(); }
    if (a === 'reset') this.v = this.code0(''); else this.v[+a] = +b; Sound.ui('uiTap'); this.fit(); this.draw();
  },
  done() {
    const S = VA.shop, s = Life.s, L = this.need(this.v), sum = L.reduce((a, q) => a + q[2], 0), c = this.make(this.v); if (c === this.of(S.id) || sum > Hunter.s.money) return Sound.play('dry', { vol: .6 }); if (sum && !S.sure) { S.sure = true; Sound.ui('uiTap'); return this.draw(); }
    S.sure = false; Hunter.s.money -= sum; for (const q of L) s.bown[q[0]] = 1; delete Thumb.img['car_' + S.id + this.body(this.of(S.id))]; if (c) s.bmod[S.id] = c; else delete s.bmod[S.id]; Hunter.save(); Home.purse(); this.worn(S.id, c); Sound.play('bolt', { vol: .7 }); Sound.play(sum ? 'rare' : 'swap', { vol: .5, delay: .12 }); VA.tell(c ? `${ITEM[S.id].name}を仕上げました` : `${ITEM[S.id].name}を純正に戻しました`); this.draw();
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
