// 新しい体（見本）。形は mdl/*.bin、絵は mdl/*.webp。骨組みと動きは Walker のまま使い、関節の位置、腕の振り、手首と指を足す
// 読めなかったときと超軽量では、今までの体のまま動く。作り方は tools/mdl/ にある
const RIG0 = { hy: .945, hd: [0, .5, .012], sh: [.228, .392, 0], l1: .3136, l2: .3136, k1: .44, k2: .42, hx: .092, st: .115 };
// 体の一部を使わないスキン。no: 外す部品、coat: 布の形（COATS の名前、'' は布なし）
const NOBAG = 'lapel bag sash hang tail patchL patchR pouch harL harR', NOHEAD = 'hood mask skull gaiter collar armor buckle cargoL cargoR';
const TAILOR = Object.fromEntries([['ame', '', 'ame'], ['hoshi', NOHEAD, ''], ['denno', 'hood cargoL cargoR armor', ''], ['tetsu', NOHEAD + ' hem', 'tetsu'], ['sajin', 'mask gaiter collar armor buckle cargoL', 'sajin'], ['shinku', 'hood collar armor buckle cargoL cargoR gaiter', 'shinku']].flatMap(([n, no, coat]) => ['k_', 'c_'].map(p => [p + n, { b: 'base', t: p + n, x: 1, no: (NOBAG + ' ' + no).split(' '), coat }])).concat([['c_kinran', { b: 'base', t: 'c_kinran', x: 1, no: (NOBAG + ' hood collar armor buckle cargoL cargoR gaiter').split(' '), coat: 'shinku' }]]));
// 布の形。bone: 付く骨、P: 割れ目までの板 [左, 右, どこまでつながるか]、a0/a1: 上と下の開き（前から）、r0/r1: 上と下の横と奥行き、y: 付け根、len: 長さ、hem: 裾
const COATS = {
  base: { bone: 'chest', P: [[-.004, .212, .60], [.188, .5, .44], [.5, .81, .66], [.788, 1.004, 0]], a0: [1.98, 4.30], a1: [1.62, 4.66], r0: [.182, .156], r1: [.33, .27], y: .392, z: -.018, dz: -.03, len: 1.10, hem: [[0, .80], [.045, 1], [.13, .82], [.2, .74], [.3, .95], [.4, .66], [.5, .52], [.6, .68], [.69, .92], [.76, .94], [.8, .70], [.87, .85], [.955, 1], [1, .78]] },
  ame: { bone: 'hips', P: [[0, .25, 1], [.25, .5, .42], [.5, .75, 1], [.75, 1, 0]], a0: [.50, 5.78], a1: [.62, 5.66], r0: [.166, .134], r1: [.34, .32], y: .070, z: .002, dz: -.02, len: .74, hem: [[0, .86], [.12, .96], [.3, 1], [.46, 1.02], [.499, .96], [.501, .96], [.54, 1.02], [.7, 1], [.88, .96], [1, .86]] },
  sajin: { bone: 'chest', P: [[0, .25, 1], [.25, .5, 1], [.5, .75, 1], [.75, 1, 0]], a0: [1.36, 4.92], a1: [1.18, 5.10], r0: [.200, .160], r1: [.36, .32], y: .425, z: -.010, dz: -.03, len: 1.10, hem: [[0, .6], [.08, .84], [.16, .7], [.26, .96], [.34, .84], [.46, 1.04], [.55, .86], [.66, 1], [.74, .8], [.85, .93], [.93, .7], [1, .62]] },
  shinku: { bone: 'chest', P: [[0, .25, 1], [.25, .5, 1], [.5, .75, 1], [.75, 1, 0]], a0: [1.86, 4.42], a1: [1.42, 4.86], r0: [.190, .162], r1: [.46, .42], y: .410, z: -.018, dz: -.04, len: 1.17, hem: [[0, .9], [.1, 1.02], [.25, 1.04], [.4, 1.06], [.5, 1.10], [.6, 1.06], [.75, 1.04], [.9, 1.02], [1, .9]] },
  mar: { bone: 'hips', P: [[0, .25, 1], [.25, .5, .3], [.5, .75, 1], [.75, 1, 0]], a0: [.06, 6.22], a1: [.16, 6.12], col: [.160, .130, .166, .142], r0: [.158, .130], r1: [.255, .23], y: .058, z: -.004, dz: -.02, len: .50, hem: [[0, .98], [.5, 1.02], [1, .98]] },
  exe: { bone: 'hips', P: [[0, .25, 1], [.25, .5, .3], [.5, .75, 1], [.75, 1, 0]], a0: [.10, 6.18], a1: [.34, 5.94], col: [.160, .130, .166, .142], r0: [.158, .130], r1: [.37, .34], y: .058, z: -.004, dz: -.03, len: .86, hem: [[0, .97], [.5, 1.02], [1, .97]] },
  enf: { bone: 'hips', P: [[0, .25, 1], [.25, .5, .2], [.5, .75, 1], [.75, 1, 0]], a0: [.52, 5.76], a1: [.66, 5.62], col: [.160, .130, .166, .142], r0: [.162, .134], r1: [.22, .20], y: .052, z: -.004, dz: -.015, len: .27, hem: [[0, .9], [.5, 1.04], [1, .9]] },
  gho: { bone: 'hips', P: [[0, .25, 1], [.25, .5, .2], [.5, .75, 1], [.75, 1, 0]], a0: [.55, 5.73], a1: [.74, 5.54], col: [.160, .130, .166, .142], r0: [.164, .136], r1: [.26, .235], y: .050, z: -.004, dz: -.02, len: .36, hem: [[0, .8], [.2, 1], [.5, 1.06], [.8, 1], [1, .8]] },
  was: { bone: 'hips', P: [[0, .27, .3], [.25, .5, .2], [.5, .72, .4], [.72, 1, 0]], a0: [.62, 5.66], a1: [.72, 5.56], col: [.160, .130, .166, .142], r0: [.164, .136], r1: [.24, .22], y: .050, z: -.004, dz: -.02, len: .36, hem: [[0, .7], [.08, 1], [.16, .72], [.27, .94], [.36, .6], [.47, .88], [.55, .66], [.66, 1], [.74, .7], [.86, .9], [.94, .6], [1, .8]] },
  god: { bone: 'chest', back: 1, P: [[0, .25, 1], [.25, .5, 1], [.5, .75, 1], [.75, 1, 0]], a0: [1.02, 5.26], a1: [1.16, 5.12], r0: [.286, .190], r1: [.46, .42], y: .300, z: -.024, dz: -.04, len: .98, hem: [[0, .98], [.12, 1], [.5, 1.02], [.88, 1], [1, .98]] },
  tetsu: { bone: 'hips', P: [[0, .235, .3], [.265, .485, .3], [.515, .735, .3], [.765, 1, 0]], a0: [2.20, 4.08], a1: [2.05, 4.23], r0: [.172, .150], r1: [.24, .23], y: .050, z: -.004, dz: -.02, len: .60, hem: [[0, .86], [.25, .86], [.251, 1], [.5, 1], [.501, .96], [.75, .96], [.751, .80], [1, .80]] },
};
// 学ランの長いすそ。腰で留め、後ろの中央だけ割れる。C: 横の点の数、at: 腰から見た布の始めの形、hip、thigh、shin、top: ぶつかる体の太さ
COATS.ran = { bone: 'hips', C: 13, P: [[0, .5, 0], [.5, 1, .30]], hem: [[0, .97], [.12, 1], [.5, .985], [.88, 1], [1, .97]], hip: [.166, .131], thigh: .134, shin: .128, top: .13, at(u, v, s, i) { const a = lerp(.66, 6.2832 - .66, u), S = Math.sin(a), C = Math.cos(a), e = 2 / 2.35, f = Math.pow(v, .85); s[i] = Math.sign(S) * Math.abs(S) ** e * lerp(.1625, .232, f); s[i + 1] = .024 - v * .655; s[i + 2] = Math.sign(C) * Math.abs(C) ** e * (C > 0 ? lerp(.1205, .190, f) : lerp(.1275, .215, f)) - .012 * v; } };
// BLACK DOSSIER。スーツの体 mdl/suit を使う
const DHEAD = 'mask skull shinL shinR', DOSS = Object.fromEntries([['god', '', 'god'], ['gik', '', ''], ['mar', 'shinL shinR', 'mar'], ['exe', 'shinL shinR', 'exe'], ['fix', '', ''], ['enf', DHEAD, 'enf'], ['iro', DHEAD, ''], ['ops', DHEAD, ''], ['aft', DHEAD, ''], ['mkt', DHEAD, ''], ['gho', DHEAD, 'gho'], ['was', DHEAD, 'was']].flatMap(([n, no, coat]) => ['bd_', 'c_', ...({ god: ['c_kokuyo'], iro: ['c_kinko'] }[n] || [])].map(p => { const t = p.length > 3 ? p : p + n; return [t, { b: 'suit', t, x: 1, g: 'bd_' + n, no: no.split(' '), coat }]; })));
// 素顔のある6人（色違いも同じ顔）。仮面、サングラス、仮面用の髪を外して、js/kao3.js の顔を付ける。番号の後ろが _f は素顔、_g は素顔にめがね（めがねも js/kao3.js）
const BARE = Object.fromEntries([['god', 'hair frame lens'], ['gik', 'hair frame lens'], ['mar', 'hair frame lens'], ['exe', 'hair frame lens'], ['fix', 'hair frame lens'], ['mkt', 'resp']].flatMap(([n, nx]) => ['bd_' + n, 'c_' + n, ...(n === 'god' ? ['c_kokuyo'] : [])].map(id => { const q = DOSS[id]; DOSS[id + '_f'] = { ...q, no: [...q.no, 'mask', 'skull', 'neck'].filter(Boolean), nx: nx.split(' '), kao: 'd' + n }; if (n !== 'mkt') DOSS[id + '_g'] = { ...DOSS[id + '_f'], kao: 'd' + n + '+' }; return [id, id + '_f']; })));
const MEGANE = Object.fromEntries(Object.keys(BARE).filter(id => DOSS[id + '_g']).map(id => [id, /_(gik|fix)$/.test(id) ? 1 : 0])); // めがねのある5人。1: はじめから掛けている
const Mdl = {
  // SKIN: スキンごとの、体の形 b、絵 t（なければ b と同じ）、飾り x。D: 読み終えたもの
  D: {}, B: {}, W: {}, SKIN: { k_base: { b: 'hito' }, k_basem: { b: 'base' }, ...Object.fromEntries('k_snow k_guren+ k_sakura+ k_neko+ k_kikou+ k_ou+ k_veil k_line k_term c_snow c_guren+ c_sakura+ c_neko+ c_kikou+ c_ou+ c_kin+ c_makie+'.split(' ').map(q => { const t = q.replace('+', ''); return [t, { b: 'base', t, x: q !== t }]; })), ...TAILOR, ...DOSS, k_gang: { b: 'gang', web: true, coat: '' }, k_ran: { b: 'ran', web: true, t: 'ran', coat: 'ran' }, k_ska: { b: 'ska', web: true, coat: '' }, k_sou: { b: 'sou', web: true, t: 'sou', coat: 'ran' }, k_skt: { b: 'skt', web: true, coat: '' }, k_yoj: { b: 'yoj', web: true, coat: '', kao: 'yoj+' } }, FACE: { hito: 1, gang: 1, ran: 1, ska: 1, sou: 1, skt: 1, yoj: 1 }, V: 3, off: false, mask: false, // mask: 仮面の姿（見本の画面だけ）
  has(k) { return !this.off && !Gfx.lite && !Lite.on && !!this.SKIN[k?.id]; },
  // 使える体を返す。まだなら読み始めて null を返す（読めたら fresh が作り直す）
  of(k) { if (!this.has(k)) return null; const id = this.mask && k.id === 'k_base' && this.D.base ? 'base' : k.id, d = this.D[id]; if (d) { d.at = performance.now(); return d; } this.want(id); return null; },
  // 読み終わるのを待ってから見せたい画面で使う
  busy(k) { return this.has(k) && !this.of(k) && !!this.W[k.id]; },
  want(id) { return this.W[id] ||= this.load(id).then(() => { delete this.W[id]; this.fresh(id); }, e => { console.warn('mdl', e); delete this.W[id]; const q = this.SKIN[id]; if (!q) return; q.no = (q.no || 0) + 1; if (q.no > 2) delete this.SKIN[id]; }); },
  url(n) { return `mdl/${n}?v=${this.V}`; },
  async geo(n) {
    const [j, b] = await Promise.all([fetch(this.url(n + '.json')).then(r => r.json()), fetch(this.url(n + '.bin')).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })]);
    const g = new THREE.BufferGeometry(), N = j.n; let o = 0; const at = (k, T, s, norm) => { const a = new T(b, o, N * s); o += a.byteLength; g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)); };
    at('position', Float32Array, 3, false); at('normal', Int8Array, 4, true); at('uv', Uint16Array, 2, true); at('skinIndex', Uint8Array, 4, false); at('skinWeight', Uint8Array, 4, true); at('kd', Uint8Array, 1, false); o = Math.ceil(o / 4) * 4; g.setIndex(new THREE.BufferAttribute(new (j.big ? Uint32Array : Uint16Array)(b, o, j.i), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); return { g, rng: j.rng, hb: j.H, ...(j.J.f00 ? this.rest(j.J) : null) };
  },
  async load(id) {
    const q = this.SKIN[id] || { b: id }, n = q.b, t = q.t || n, B = this.B[n] ||= this.geo(n), [b, m, c, x, xm] = await Promise.all([B.catch(e => { delete this.B[n]; throw e; }), this.tex(t + '.webp'), q.coat !== '' && this.tex((q.t || 'base') + '-coat.webp'), q.x && this.geo((q.g || t) + '-x'), q.x && this.tex(t + '-x.webp')]);
    const g = q.no ? this.less(b, q.no) : b.g, last = 'outgoingLight=mix(tx.rgb*1.25,outgoingLight,smoothstep(.55,.95,tx.a));', M = (map, key, kd) => Toon.mat({ map }, { flat: 0, rim: .5, spec: 0, cool: .6, kd, key, last, soft: true, web: q.web, vertexColors: false, side: THREE.FrontSide });
    return this.D[id] = { ...b, g, n, id, own: g !== b.g, coat: q.coat ?? 'base', at: performance.now(), m: M(m, 'mdl', 'v'), c: c ? M(c, 'mdlc', KD.cloth) : null, dos: !!DOSS[id], kao: q.kao || (this.FACE[n] ? n : ''), x: x ? { g: q.nx ? this.less(x, q.nx) : x.g, hb: x.hb, m: M(xm, 'mdl', 'v') } : null };
  },
  // 読み終えたスキンを、いま見えている所すべてに着せる。使っていない絵は手放す
  fresh(id) {
    LinkSkin.who = ''; if (Skin.now.id === id && G.body) Skin.rebuild(); Coop.redo?.(id); if (Photo.on && Photo.k?.id === id && Photo.m && !Photo.m.skinm) Photo.wear(id); this.sweep(id);
  },
  // 1着の絵は16MBほどある。着ている物、友達、試着の画面のほかは、新しい2着だけ残す
  sweep(id) {
    const use = new Set(['base', id, Skin.now.id, Fitting.k?.id, DOS.id, Photo.k?.id, ...Coop.skins()]), L = Object.keys(this.D).filter(k => !use.has(k)).sort((a, b) => this.D[b].at - this.D[a].at); for (const k of L.slice(1)) { const d = this.D[k]; delete this.D[k]; for (const m of [d.m, d.c, d.x?.m]) if (m) { m.map.dispose(); m.dispose(); } d.x?.g.dispose(); if (d.own) d.g.index = null; }
  },
  // 使わない部品を抜いた体。点は元の体と同じものを使い、面の並びだけ作る
  less(b, no) { const g = new THREE.BufferGeometry(), I = b.g.index.array, L = []; for (const k in b.g.attributes) g.setAttribute(k, b.g.attributes[k]); let o = 0, n = 0; for (const [k, c] of b.rng) { if (!no.includes(k)) { L.push([o, o + c * 3]); n += c * 3; } o += c * 3; } const X = new I.constructor(n); o = 0; for (const [a, e] of L) { X.set(I.subarray(a, e), o); o += e - a; } g.setIndex(new THREE.BufferAttribute(X, 1)); g.boundingSphere = b.g.boundingSphere; return g; },
  none() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(12), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(12), 4)); return g; },
  async tex(n) { const i = new Image(); i.src = this.url(n); await i.decode(); const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; },
  // 形を作ったときの関節の位置から、骨の元の姿勢を決める
  rest(J) {
    const P = (k, s = 1) => new V3(J[k][0] * s, J[k][1], J[k][2]), F = new V3(0, 0, 1), k = BONE, W = [], loc = [], par = [], T = p => new THREE.Matrix4().setPosition(p), aim = (a, b) => new THREE.Matrix4().makeRotationFromQuaternion(aimBone(new THREE.Quaternion(), b.clone().sub(a), F)).setPosition(a);
    const hip = P('hip'), kn = P('knee'), an = P('ankle'), sh = P('sho'), el = P('elb'), wr = P('wri'), hy = hip.y + .025, cy = hy + .088, rig = { new: 1, hy: hy - .012, hd: [0, .452, .0], sh: [sh.x, sh.y - cy, sh.z], l1: sh.distanceTo(el), l2: el.distanceTo(wr), k1: hip.distanceTo(kn), k2: kn.distanceTo(an), hx: hip.x, st: .150 };
    W[0] = T(new V3(0, hy, 0)); W[1] = T(new V3(0, cy, 0)); W[2] = T(new V3(...rig.hd).add(new V3(0, cy, 0))); W[k.gun] = W[1];
    for (const [s, u, f, t, l, a, h] of [[1, k.ual, k.fal, k.thl, k.shl, k.ftl, 14], [-1, k.uar, k.far, k.thr, k.shr, k.ftr, 29]]) {
      const p = (n) => P(n, s); W[u] = aim(p('sho'), p('elb')); W[f] = aim(p('elb'), p('wri')); W[t] = aim(p('hip'), p('knee')); W[l] = aim(p('knee'), p('ankle')); W[a] = T(p('ankle')); const q = new THREE.Matrix4().extractRotation(W[f]), J2 = n => q.clone().setPosition(p(n)); W[h] = J2('wri'); par[h] = f;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { W[h + 1 + i * 3 + j] = J2('f' + i + j); par[h + 1 + i * 3 + j] = j ? h + i * 3 + j : h; } W[h + 13] = J2('t0'); par[h + 13] = h; W[h + 14] = J2('t1'); par[h + 14] = h + 13;
    }
    for (let i = 14; i < 44; i++) { const m = W[par[i]].clone().invert().multiply(W[i]); loc[i] = new V3().setFromMatrixPosition(m); } return { rig, inv: W.map(m => m.clone().invert()), loc, par };
  },
  // Walker の体を、新しい体に替える
  dress(w, d) {
    w.rig = d.rig; const B = w.bones, k = BONE; for (let i = 14; i < 44; i++) { const b = new THREE.Bone(); b.position.copy(d.loc[i]); B.push(b); B[d.par[i]].add(b); }
    B[k.head].clear(); if (w.dress.late) B[k.head].add(w.dress.late); for (const c of w.cloths) c.removeFromParent(); w.cloths = []; for (const c of [...w.root.children]) if (c.isSkinnedMesh && c !== w.mesh) c.visible = false; const m = new THREE.SkinnedMesh(d.g, d.m); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2);
    m.bind(new THREE.Skeleton(B, d.inv), new THREE.Matrix4()); w.mesh.visible = false; w.mesh.castShadow = false; w.root.add(m); w.skinm = m; if (d.x) { const x = new THREE.SkinnedMesh(d.x.g, d.x.m); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.boundingSphere = m.boundingSphere; x.bind(d.x.hb ? this.hinges(w, d) : m.skeleton, m.bindMatrix); w.root.add(x); } w.mesh.add(B[0], B[1], B[k.thl], B[k.thr]); for (const i of [0, 1, k.thl, k.thr]) m.add(B[i]); w.root.scale.setScalar(1); w.cloths = []; if (d.c) w.cloths.push(w.coat = new Coat(w, d)); if (d.kao) w.cloths.push(w.kao = new KaoFace(w, d.kao)); w.hand = { l: 0, r: 0 };
  },
  // 飾りの動く部品（バイザー、帽子など）。頭か胸に、骨を足して回す。hb: [付く骨, 元の位置]
  hinges(w, d) { const B = w.bones, L = d.x.hb.map(([i, p]) => { const b = new THREE.Bone(), q = new V3(...p), o = new V3().setFromMatrixPosition(d.inv[i]); b.position.copy(q).add(o); b.p0 = b.position.clone(); b.m0 = new THREE.Matrix4().makeTranslation(-q.x, -q.y, -q.z); B[i].add(b); return b; }); w.dress.hb = L; w.dress.on.push(...L); return new THREE.Skeleton([...B, ...L], [...d.inv, ...L.map(b => b.m0)]); },
  // ホームの立ち姿。街と同じ体を台に立たせ、Hero と同じ呼び方で動かす
  stand(H, k) {
    const m = Model.make(k), R = H.root = new THREE.Group(); m.stage = 0; m.mute = 1; m.far = true; m.hol = 0; m.q.safe = false; m.turn(0); R.add(m.root); H.was ||= { hold: H.hold, update: H.update }; H.m = m; H.mt = undefined; H.cloths = [];
    H.hold = it => { m.q.gun.cur = Coop.arm(it); }; H.update = t => { const d = H.mt === undefined ? 1 : t - H.mt; H.mt = t; R.updateMatrixWorld(true); if (d > .5 || d < 0) for (let i = 0; i < 20; i++) m.tick(.04); else for (let q = Math.min(d, .1); q > 1e-4; q -= .034) m.tick(Math.min(q, .034)); }; return H;
  },
  // 手のひらの位置。食べ物や皿を持たせるときに使う
  palm(w, k, o, z) { return w.rig.new ? o.set(0, -.100, .012).applyMatrix4(w.bones[k === BONE.fal ? 14 : 29].matrixWorld) : o.set(0, -.3 * Hero.AL, z).applyMatrix4(w.bones[k].matrixWorld); },
  // 手首と指。grip: 1 で銃をにぎる、0 で力を抜いて下ろす
  E: new THREE.Euler(), Q: new THREE.Quaternion(), Q2: new THREE.Quaternion(), M: new THREE.Matrix4(),
  hands(w, gq, wl, wr, gr, sup, fist, fl = fist) {
    const B = w.bones, q = this.Q, M = this.M, set = (h, s, fq, want, g, C, fist) => {
      const H = B[h], rel = this.Q2.setFromEuler(this.E.set(-.10, s * -.28, s * .10)); H.quaternion.copy(rel); if (want && g > .01) H.quaternion.slerp(q.copy(fq).invert().multiply(want), g);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = lerp(lerp([.20, .27, .33, .40][i] * [1, 1.25, .8][j], [1.25, 1.45, .95][j], fist), C(i, j), g); B[h + 1 + i * 3 + j].rotation.set((1.5 - i) * -.035 * (1 - g), 0, -s * a); } const t = Math.max(g, fist * .8); B[h + 13].rotation.set(-.1 - .25 * t, s * -.45 * t, -s * lerp(.12, .45, t)); B[h + 14].rotation.set(0, 0, -s * lerp(.18, .62, t));
    };
    const basis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z)), R = this.gR ||= (() => { const f = new V3(.10, -.34, .93).normalize(), y = f.clone().negate(), x = new V3(1, 0, 0); x.addScaledVector(y, -x.dot(y)).normalize(); return basis(x, y, new V3().crossVectors(x, y)); })(), L = this.gL ||= (() => { const f = new V3(-.42, .16, .89).normalize(), y = f.clone().negate(), x = new V3(.62, -.78, 0); x.addScaledVector(y, -x.dot(y)).normalize(); return basis(x, y, new V3().crossVectors(x, y)); })();
    set(29, -1, wr, gq.clone().multiply(R), gr, (i, j) => i ? [1.15, 1.45, .8][j] : [.55, .75, .35][j], fist); set(14, 1, wl, gq.clone().multiply(L), sup, (i, j) => [.55, .75, .5][j], fl);
  },
};
// 背中のコート。4枚に割れた布を、粒と糸で計算する。体の動きに遅れてついてきて、脚にぶつかると持ち上がる
class Coat {
  constructor(w, d) {
    this.w = w; const Z = this.Z = COATS[d.coat], C = this.C = Z.C || 7, R = this.R = 11, HEM = Z.hem, hem = u => { let i = 0; while (i < HEM.length - 2 && u > HEM[i + 1][0]) i++; const a = HEM[i], b = HEM[i + 1]; return lerp(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]), 0, 1)); };
    this.P = Z.P; this.n = this.P.length * C * R; this.x = new Float32Array(this.n * 3); this.o = new Float32Array(this.n * 3); this.r = new Float32Array(this.n * 3); this.uv0 = []; const at = (u, v, i) => { if (Z.at) return Z.at(u, v, this.r, i); const a = lerp(lerp(Z.a0[0], Z.a1[0], v), lerp(Z.a0[1], Z.a1[1], v), u), l = v * Z.len, s = this.r; s[i] = Math.sin(a) * lerp(Z.r0[0], Z.r1[0], v); s[i + 1] = Z.y - .02 * Math.abs(Math.sin(a)) - l; s[i + 2] = Math.cos(a) * lerp(Z.r0[1], Z.r1[1], v) + Z.z + Z.dz * v; };
    this.P.forEach((p, k) => { for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const u = clamp(lerp(p[0], p[1], i / (C - 1)), 0, 1), v = j / (R - 1) * hem(u); at(u, v, (k * C * R + j * C + i) * 3); this.uv0.push(u, v); } });
    const L = this.L = [], D = (a, b) => Math.hypot(this.r[a * 3] - this.r[b * 3], this.r[a * 3 + 1] - this.r[b * 3 + 1], this.r[a * 3 + 2] - this.r[b * 3 + 2]), add = (a, b, k) => L.push([a, b, D(a, b), k]), I = (k, j, i) => k * C * R + j * C + i;
    this.P.forEach((p, k) => { for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { if (i < C - 1) add(I(k, j, i), I(k, j, i + 1), .9); if (j < R - 1) add(I(k, j, i), I(k, j + 1, i), 1); if (i < C - 1 && j < R - 1) { add(I(k, j, i), I(k, j + 1, i + 1), .35); add(I(k, j, i + 1), I(k, j + 1, i), .35); } if (i < C - 2) add(I(k, j, i), I(k, j, i + 2), .30); if (j < R - 2) add(I(k, j, i), I(k, j + 2, i), .22); } if (k) for (let j = 0; j < R; j++) if (j / (R - 1) < this.P[k - 1][2]) add(I(k - 1, j, C - 1), I(k, j, 0), .8); });
    // 描く網は、計算する網の3倍細かくする。裏地は同じ点の裏返し
    const S = this.S = 3, c = this.c = (C - 1) * S + 1, q = this.q = (R - 1) * S + 1, m = this.m = this.P.length * c * q, U = new Float32Array(m * 4), X = []; this.pos = new Float32Array(m * 6); this.nor = new Float32Array(m * 6); this.P.forEach((p, k) => { for (let j = 0; j < q; j++) for (let i = 0; i < c; i++) { const u = clamp(lerp(p[0], p[1], i / (c - 1)), 0, 1), v = j / (q - 1) * hem(u), a = k * c * q + j * c + i; U[a * 2] = U[(a + m) * 2] = u * .996 + .002; U[a * 2 + 1] = .002 + v * .494; U[(a + m) * 2 + 1] = .503 + v * .494; if (i < c - 1 && j < q - 1) { const b = a + 1, e = a + c, f = e + 1; X.push(a, f, b, a, e, f, a + m, b + m, f + m, a + m, f + m, e + m); } } });
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(X); g.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2); const e = this.mesh = new THREE.Mesh(g, d.c); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; w.root.add(e); this.t = 0; this.cap = []; this.live = false;
  }
  removeFromParent() { this.mesh.removeFromParent(); }
  wave(time) {
    const w = this.w, C = this.C, R = this.R, n = this.n, x = this.x, o = this.o, r = this.r, k = BONE, Z0 = this.Z, M = w.bones[k[Z0.bone]].matrixWorld.elements, bd = w.bones[k.chest].matrixWorld.elements, dt = clamp(time - this.t, 0, .05); this.t = time; const put = (i, a) => { const X = r[i], Y = r[i + 1], Z = r[i + 2]; for (let q = 0; q < 3; q++) a[i + q] = M[q] * X + M[4 + q] * Y + M[8 + q] * Z + M[12 + q]; };
    const T = [0, 0, 0]; { const a = T; const X = r[0], Y = r[1], Z = r[2]; for (let q = 0; q < 3; q++) a[q] = M[q] * X + M[4 + q] * Y + M[8 + q] * Z + M[12 + q]; } const fw = Math.atan2(M[8], M[10]), jump = Math.cos(fw - (this.fw ?? fw)) < .62; this.fw = fw; /* 一瞬で向きが変わったときは、布が体に巻きつかないよう掛け直す */ if (!this.live || jump || Math.hypot(T[0] - x[0], T[1] - x[1], T[2] - x[2]) > 1.2) { for (let i = 0; i < n * 3; i += 3) { put(i, x); put(i, o); } this.live = true; } else if (this.pt) { const X = (T[0] - this.pt[0]) * .55, Z = (T[2] - this.pt[2]) * .55; for (let i = 0; i < n * 3; i += 3) { x[i] += X; o[i] += X; x[i + 2] += Z; o[i + 2] += Z; } } this.pt = T; /* 進んだ分の半分は体と一緒に運ぶ。全部を風として受けると、走ったとき水平まで跳ね上がる */
    // 体の形：胴は板のような円柱、脚は丸い棒
    const cap = this.cap; cap.length = 0; const J = (b, y) => { const e = w.bones[b].matrixWorld.elements; return [e[12] - e[4] * y, e[13] - e[5] * y, e[14] - e[6] * y]; }; for (const [a, b] of [[k.thl, k.shl], [k.thr, k.shr]]) cap.push([J(a, Z0.top || 0), J(a, w.rig.k1), Z0.thigh || .108], [J(b, 0), J(b, w.rig.k2 * .8), Z0.shin || .092]); const hp = w.bones[0].matrixWorld.elements;
    const Q = this.Z.col || [.222, .178, .190, .166], steps = Math.max(1, Math.round(dt / (Gfx.q < 1 ? .017 : .0125))), h = dt / steps, wind = Math.sin(time * .9) * .5 + Math.sin(time * 2.3) * .3; const col = (e, y0, y1, rx, rz, i) => { const dx = x[i] - e[12], dy = x[i + 1] - e[13], dz = x[i + 2] - e[14], ly = dx * e[4] + dy * e[5] + dz * e[6]; if (ly < y0 || ly > y1) return; const lx = dx * e[0] + dy * e[1] + dz * e[2], lz = dx * e[8] + dy * e[9] + dz * e[10], d = Math.hypot(lx / rx, lz / rz); if (d >= 1 || d < .01) return; const s = 1 / d - 1; for (let q = 0; q < 3; q++) x[i + q] += (e[q] * lx + e[8 + q] * lz) * s; };
    // 羽織ったコート：左の布は左、右の布は右、背中の布は後ろに居させる。体の前へ回り込むと、もう戻れない
    const back = i => { const u = this.uv0[i / 3 * 2] - .5, dx = x[i] - bd[12], dy = x[i + 1] - bd[13], dz = x[i + 2] - bd[14], sd = u < 0 ? 1 : -1, lx = (dx * bd[0] + dy * bd[1] + dz * bd[2]) * sd, lz = dx * bd[8] + dy * bd[9] + dz * bd[10], a = Math.abs(u) * 2, X = lerp(-.12, .15, smooth(.2, .6, a)), Z = lerp(-.12, .22, smooth(.3, .95, a)); const mx = lz > -.10 && lx < X ? (X - lx) * sd : 0, mz = lz > Z ? Z - lz : 0; if (mx || mz) for (let q = 0; q < 3; q++) x[i + q] += bd[q] * mx + bd[8 + q] * mz; };
    for (let s = 0; s < steps && dt > 0; s++) {
      const dp = Math.exp(-2.6 * h); for (let i = 0; i < n * 3; i += 3) { const j = ((i / 3) % (C * R)) / C | 0; if (!j) { put(i, x); continue; } const v = j / (R - 1), f = Math.sin(time * 3.1 + this.uv0[i / 3 * 2] * 9 - v * 3) * .55 + wind; for (let q = 0; q < 3; q++) { const p = x[i + q], u = (p - o[i + q]) * dp; o[i + q] = p; x[i + q] = p + clamp(u, -.09, .09); } x[i + 1] -= 9.2 * h * h; x[i] += (M[8] * -.5 * v + M[0] * f * .35 * v) * h * h * 1.8; x[i + 2] += (M[10] * -.5 * v + M[2] * f * .35 * v) * h * h * 1.8; }
      for (let it = 0, N = Gfx.q < 1 ? 3 : 5; it < N; it++) {
        for (const [a, b, l, kk] of this.L) { const A = a * 3, B = b * 3, dx = x[B] - x[A], dy = x[B + 1] - x[A + 1], dz = x[B + 2] - x[A + 2], d = Math.hypot(dx, dy, dz) || 1e-6, wa = (a % (C * R)) < C ? 0 : 1, wb = (b % (C * R)) < C ? 0 : 1; if (!(wa + wb)) continue; const m = (d - l) / d * kk / (wa + wb); x[A] += dx * m * wa; x[A + 1] += dy * m * wa; x[A + 2] += dz * m * wa; x[B] -= dx * m * wb; x[B + 1] -= dy * m * wb; x[B + 2] -= dz * m * wb; }
        if (it % 2 === 0) for (let i = 0; i < n * 3; i += 3) { if ((i / 3) % (C * R) < C) continue; if (Z0.hip) col(hp, -.20, .10, ...Z0.hip, i); else { col(bd, -.16, .42, Q[0], Q[1], i); col(hp, -.20, .10, Q[2], Q[3], i); } for (const [a, b, rr] of cap) { const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], t = clamp(((x[i] - a[0]) * ex + (x[i + 1] - a[1]) * ey + (x[i + 2] - a[2]) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1), dx = x[i] - a[0] - ex * t, dy = x[i + 1] - a[1] - ey * t, dz = x[i + 2] - a[2] - ez * t, d = Math.hypot(dx, dy, dz); if (d < rr && d > 1e-4) { const z = rr / d - 1; x[i] += dx * z; x[i + 1] += dy * z; x[i + 2] += dz * z; } } if (this.Z.back) back(i); const gy = w.root.position.y + .03; if (x[i + 1] < gy) x[i + 1] = gy; }
      }
    }
    this.draw();
  }
  // 計算した点のあいだを、なめらかな曲線でつないで描く
  draw() {
    const { C, R, S, c, q, m, x, pos, nor } = this, I = this.inv ||= new THREE.Matrix4(); I.copy(this.w.root.matrixWorld).invert(); const e = I.elements, cr = (a, b, d, f, t) => { const t2 = t * t, t3 = t2 * t; return .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - f) * t2 + (3 * b - a - 3 * d + f) * t3); }, tmp = this.tmp ||= new Float32Array(c * R * 3);
    for (let k = 0; k < this.P.length; k++) {
      const K = k * C * R * 3; for (let j = 0; j < R; j++) for (let i = 0; i < c; i++) { const a = Math.min(C - 2, i / S | 0), t = i / S - a, g = v => K + (j * C + clamp(v, 0, C - 1)) * 3; for (let z = 0; z < 3; z++) tmp[(j * c + i) * 3 + z] = cr(x[g(a - 1) + z], x[g(a) + z], x[g(a + 1) + z], x[g(a + 2) + z], t); }
      for (let j = 0; j < q; j++) { const a = Math.min(R - 2, j / S | 0), t = j / S - a; for (let i = 0; i < c; i++) { const g = v => (clamp(v, 0, R - 1) * c + i) * 3, A = (k * c * q + j * c + i) * 3; const X = cr(tmp[g(a - 1)], tmp[g(a)], tmp[g(a + 1)], tmp[g(a + 2)], t), Y = cr(tmp[g(a - 1) + 1], tmp[g(a) + 1], tmp[g(a + 1) + 1], tmp[g(a + 2) + 1], t), Z = cr(tmp[g(a - 1) + 2], tmp[g(a) + 2], tmp[g(a + 1) + 2], tmp[g(a + 2) + 2], t); for (let z = 0; z < 3; z++) pos[A + z] = e[z] * X + e[4 + z] * Y + e[8 + z] * Z + e[12 + z]; } }
      for (let j = 0; j < q; j++) for (let i = 0; i < c; i++) { const b = k * c * q, P = (jj, ii) => (b + clamp(jj, 0, q - 1) * c + clamp(ii, 0, c - 1)) * 3, l = P(j, i - 1), r2 = P(j, i + 1), u = P(j - 1, i), d = P(j + 1, i), ax = pos[r2] - pos[l], ay = pos[r2 + 1] - pos[l + 1], az = pos[r2 + 2] - pos[l + 2], bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2]; let nx = az * by - ay * bz, ny = ax * bz - az * bx, nz = ay * bx - ax * by; const L = Math.hypot(nx, ny, nz) || 1, A = P(j, i), D = A + m * 3; nor[A] = nx /= L; nor[A + 1] = ny /= L; nor[A + 2] = nz /= L; for (let z = 0; z < 3; z++) { nor[D + z] = -nor[A + z]; pos[D + z] = pos[A + z] - nor[A + z] * .004; } }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
// 起動のあとに、着ている1着だけを読む。ほかは、着るときや見るときに読む
Mdl.boot = async () => { if (Lite.on) return; if (Mdl.has(Skin.now)) await Mdl.want(Skin.now.id); if (window.MIHON || location.hash === '#mihon') { await Mdl.want('k_base'); await Mdl.want('base'); } Mdl.ready = true; };
