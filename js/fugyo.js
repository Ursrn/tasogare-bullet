// 旧払暁市（きゅうふつぎょうし）：封鎖された旧首都圏。極光市の東に離れて建つ、3つの区域に分かれた都市
// この読み込みが受け持つのは、都市の登録、区域の範囲、道、部品、看板と「区画ごとの読み込み」。街並みは fslum.js（スラム）、fruins.js（廃墟）、fsealed.js（侵入禁止区域）、funder.js（地下）
const FUG = { x0: 660, x1: 1460, ruin: 860, seal: 1060, z0: -168, z1: 146 };
const FWARDS = [
  { id: 'f_slum', name: 'スラム地帯', en: 'AREA 01  THE SLUMS', x0: 660, z0: -168, x1: 860, z1: 146, danger: 3, lab: [762, 128], at: [676, 25, -Math.PI / 2], t: '旧払暁市でただひとつ、灯りの消えない一帯。違法に継ぎ足した建物の隙間で、人が食べ、眠り、商売をしている。裏の店はたいてい、ここに揃っている。' },
  { id: 'f_ruin', name: '廃墟地帯', en: 'AREA 02  THE RUINS', x0: 860, z0: -168, x1: 1060, z1: 146, danger: 4, lab: [960, 128], at: [872, 25, -Math.PI / 2], t: 'かつての中心街。入るのは簡単だが、門は内側から開かない。戻れるのは、崩れた高架、地下鉄跡、南の搬出口の3か所だけ。' },
  { id: 'f_seal', name: '侵入禁止区域', en: 'AREA 03  NO ENTRY', x0: 1060, z0: -168, x1: 1220, z1: 146, danger: 4, lab: [1140, 128], at: [1072, 25, -Math.PI / 2], t: '封鎖局が最後まで守っていた区画。東の壁は、どこかの組織が破った。' },
  { id: 'f_war', name: '東街区', en: 'AREA 03  EAST BLOCK', x0: 1220, z0: -168, x1: 1460, z1: 146, danger: 4, lab: [1340, 128], at: [1236, 40, Math.PI], t: '侵入禁止区域の奥に残る市街地。4つの武装組織が縄張りを奪いあい、極光市政府軍が抑えこもうとしている。住民はほとんど避難したが、残った人が店を開け、洗濯物を干している。どこでも戦闘になる。' },
];
const inFugyo = x => x > 600 && !inFugyo.off, /* off: 禁忌の戦場にいる間（sector07.js） */ fwardAt = (x, z) => inFugyo(x) ? FWARDS[x < FUG.ruin ? 0 : x < FUG.seal ? 1 : x < 1220 ? 2 : 3] : null;
DISTRICTS.push({ id: 'fugyo', name: '旧払暁市', en: 'KYU-FUTSUGYO', x0: 600, z0: -168, x1: 1460, z1: 146, foes: 0, danger: 4 });
// 道。y:3 は住民の歩くスラムの道、y:4 は人の通らない廃墟と禁止区域の道
ROADS.v.push({ c: 712, w: 8, a: -160, b: 138, y: 3 }, { c: 790, w: 7, a: -160, b: 138, y: 3 }, { c: 960, w: 14, a: -160, b: 98, y: 4 }, { c: 1150, w: 12, a: -150, b: 136, y: 4 });
ROADS.h.push({ c: 25, w: 10, a: 664, b: 858, y: 3 }, { c: -62, w: 7, a: 664, b: 856, y: 3 }, { c: 86, w: 7, a: 664, b: 858, y: 3 }, { c: 25, w: 16, a: 862, b: 1058, y: 4 }, { c: 86, w: 8, a: 862, b: 960, y: 4 }, { c: 25, w: 24, a: 1062, b: 1170, y: 4 });

// ---- 区画ごとの読み込み ----
// 街は「部品（part）」の並びでできている。起動時に全部を1度だけ組み、当たり判定、道筋、入口、照り返しだけを残す（形は捨てる）
// 都市に入ると遠くの形だけを作り、近づいた区画の細かい形をその場で組み立てる。離れた区画と、都市を出たあとの形は手放す
const Fug = {
  parts: [], secs: [], far: [], on: false, job: null, R: 58, OUT: 92,
  // x0〜z1: その部品のある範囲。k: 乱数の種
  part(sec, x0, z0, x1, z1, fn) { this.parts.push({ sec, x0, z0, x1, z1, k: 9001 + this.parts.length * 97, fn }); },
  // mode: 'base' 当たり判定だけ、'far' 遠景の形だけ、'near' 近くの形だけ
  run(p, mode, b) {
    const W = World, C = City, keep = {}, cut = [PLACES, SPOTS, DOORS, TURF].map(a => [a, a.length]), at = {}, nil = { far: false, add() { return this; } };
    for (const k of ['b', 'zones', 'doors', 'scene', 'r']) keep[k] = W[k]; W.b = mode === 'base' ? nil : { far: false, add(m, g, x, c) { if (this.far === (mode === 'far')) { b.far = this.far; b.add(m, g, x, c); } return this; } };
    if (mode !== 'base') { W.zones = []; W.doors = []; W.scene = { add() {}, remove() {} }; const box = {}; Object.assign(W, { solid: () => box, stamp() {}, glow() {}, lay: () => ({ p: [], u: [], c: [] }) }); C.dry = 1; }
    try { p.fn.call(C, W, seeded(p.k)); } catch (e) { console.error('旧払暁市', p.sec, e); }
    if (mode !== 'base') { for (const k of ['solid', 'stamp', 'glow', 'lay']) delete W[k]; Object.assign(W, this.own); for (const [a, n] of cut) a.length = n; C.dry = 0; W.zones = keep.zones; W.doors = keep.doors; } W.b = keep.b; W.scene = keep.scene;
  },
  // 街を組み立てるときに1度だけ
  boot(W) {
    this.own = { solid: W.solid, stamp: W.stamp, glow: W.glow, lay: W.lay }; const S = new Map(); for (const p of this.parts) { this.run(p, 'base'); let s = S.get(p.sec); if (!s) S.set(p.sec, s = { id: p.sec, x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9, parts: [], L: null }); s.parts.push(p); s.x0 = Math.min(s.x0, p.x0); s.z0 = Math.min(s.z0, p.z0); s.x1 = Math.max(s.x1, p.x1); s.z1 = Math.max(s.z1, p.z1); } this.secs = [...S.values()];
  },
  mesh(c, out, und) {
    const W = World, g = new THREE.Group(); for (const k in c.b.parts) { const m = new THREE.Mesh(slim(c.b.geometry(k, UVS[k])), W.mats[k]); m.castShadow = !NOCAST.has(k) && (!c.far || k === 'plaster'); m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); }
    W.scene.add(g); const q = { g, x: c.x, z: c.z, s: c.far ? 96 : 36, r: c.far ? 230 : 62, far: c.far, und }; W.chunks.push(q); out.push(q); W.last = null;
  },
  drop(L) { if (!L) return; const S = new Set(L); World.chunks = World.chunks.filter(c => !S.has(c)); for (const c of L) { World.scene.remove(c.g); for (const m of c.g.children) m.geometry.dispose(); } World.last = null; },
  // 1区画を少しずつ組む。途中で止められるように、部品1つ、まとめ1つごとに手を離す
  *make(s) { const b = new CityBuilder(), L = []; s.L = L; for (const p of s.parts) { this.run(p, 'near', b); yield; } for (const c of b.m.values()) { this.mesh(c, L, s.id[0] === 'u'); yield; } },
  // 深い地下では地上を、地上の離れた所では地下を描かない
  veil(c, p) { return p.y < -4.2 && p.x < FUG.seal ? !c.und : c.und && p.y > 1 && !this.holes.some(h => Math.hypot(clamp(p.x, h[0], h[2]) - p.x, clamp(p.z, h[1], h[3]) - p.z) < 20); },
  dist(s, p) { return Math.hypot(Math.max(s.x0 - p.x, 0, p.x - s.x1), Math.max(s.z0 - p.z, 0, p.z - s.z1)); },
  // 近い区画から組み、離れた区画を捨てる。all: 画面が暗いうちに、まわりを全部そろえる
  stream(all) {
    const P = G.player.p, R = Gfx.lite ? 40 : this.R, out = Gfx.lite ? 66 : this.OUT; for (const s of this.secs) { s.d = this.dist(s, P); if (s.L && s.d > out && this.job?.s !== s) { this.drop(s.L); s.L = null; } }
    const t0 = performance.now(); for (;;) {
      if (!this.job) { let n = null; for (const s of this.secs) if (!s.L && s.d < R && (!n || s.d < n.d)) n = s; if (!n) return true; this.job = { s: n, g: this.make(n) }; }
      if (this.job.g.next().done) this.job = null; if (!all && performance.now() - t0 > 3) return false;
    }
  },
  // 都市に入る、出る
  enter() { if (this.on) return; this.on = true; Fug.signs(); City.wpaint(); const b = new CityBuilder(); for (const p of this.parts) this.run(p, 'far', b); for (const c of b.m.values()) this.mesh(c, this.far); this.groundM.visible = true; this.stream(true); },
  leave() { if (!this.on) return; this.on = false; this.job = null; this.drop(this.far); this.far = []; for (const s of this.secs) { this.drop(s.L); s.L = null; } this.groundM.visible = false; if (this.signM) { this.signM.map?.dispose(); this.signM.map = null; this.wallM.map?.dispose(); this.wallM.map = this.blank; } },
  sync(now) { const on = inFugyo(G.player.p.x) && Roam.on; if (on !== this.on) on ? this.enter() : this.leave(); else if (on) this.stream(now); },
  // ---- 看板の絵。都市に入ったときに描く ----
  SG: [['黒市場 底値', '#120a10', '#ffb030'], ['銃砲 ネズミ花火', '#1a0c08', '#ff6a30'], ['縫い目医院', '#dfe6dc', '#a01020'], ['食堂 あぶれ者', '#8c1810', '#ffe2a0'], ['聞き耳', '#1a0c2c', '#d890ff'], ['賭場 半ちらり', '#0a2018', '#ffd040'], ['闘技場 鉄檻', '#240608', '#ff3a28'], ['簡易宿 ねぐら', '#241808', '#ffb060'], ['煤羽', '#0c0c10', '#ff8a30'], ['白釘', '#e8e4dc', '#1a1a20'], ['無縁', '#2a0c30', '#ff60c0'], ['質 即金', '#ffd020', '#1a0c08'], ['名前売ります', '#101420', '#70e0ff'], ['水 一杯二枚', '#0c3a4a', '#e0fbff'], ['歯 抜きます', '#f0e8d8', '#8c1420'], ['借金 相談のる', '#3a0c40', '#ffe060'], ['旧払暁中央駅', '#16324a', '#e8eef0'], ['旧払暁東駅', '#2a3438', '#a8b4b4'], ['払暁プラザ', '#3c4448', '#8e9898'], ['立入禁止', '#d8a810', '#140c08'], ['脱出口 →', '#0c5a38', '#e8fff0'], ['封鎖局 第一門', '#181a1e', '#ff3a30'], ['この先 封鎖区域', '#a01018', '#f4f0e8'], ['監視中', '#101214', '#ff3028'], ['引き返せ', '#f0ece0', '#a01018'], ['旧市庁 本館', '#5a6064', '#c8d0d2'], ['第七保全施設', '#24282c', '#a8c8d8'], ['極光市 方面', '#0c1630', '#7affd8'], ['夕闇市 方面', '#1a0610', '#ff5040'], ['旧第三倉庫', '#5a4838', '#c8b090'], ['占い 当たらない', '#30104a', '#ffb0f0'], ['電球 中古', '#ffb040', '#3a1408']],
  signs() {
    if (this.signM.map) return; const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', n = Lite.px(1024), t = Tex.canvas([n, n], g => { g.scale(n / 1024, n / 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; const r = seeded(77); this.SG.forEach(([q, b, c], i) => { const x = i % 4 * 256, y = (i >> 2) * 64; g.fillStyle = b; g.fillRect(x, y, 256, 64); g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 246, 54); g.fillStyle = c; g.font = '900 34px ' + F; g.fillText(q, x + 128, y + 34, 228); g.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 7; k++) g.fillRect(x + r() * 250, y + r() * 60, 2 + r() * 16, 1 + r() * 3); }); }); this.signM.map = t; this.signM.needsUpdate = true;
  },
  ground(W) {
    const H = this.holes, s = new THREE.Shape([[640, -300], [1570, -300], [1570, 300], [640, 300]].map(p => new THREE.Vector2(...p))); for (const [a, b, c, d] of H) s.holes.push(new THREE.Path([[a, b], [a, d], [c, d], [c, b]].map(p => new THREE.Vector2(...p)))); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals();
    const m = this.groundM = new THREE.Mesh(g, City.groundM); m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; W.scene.add(m);
  },
  seeds: [[676, 25], [872, 25], [1072, 25]], // 歩ける場所を調べる出発点。3つの区域は壁で分かれている
  holes: [], // 地下への階段と、崩れた穴。[x0, z0, x1, z1]
};
Object.assign(City, {
  // 旧払暁市だけの看板。i: Fug.SG の番号
  fsign(x, y, z, ry, w, i, back) {
    const W = this.W, h = w / 4, u = i % 4 * .25, v = 1 - ((i >> 2) + 1) / 16, g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let k = 0; k < 4; k++) a.setXY(k, u + a.getX(k) * .25, v + a.getY(k) / 16); W.b.add('metal', Box(w + .08, h + .08, .12), xf(x, y, z, 0, ry), 0x17161c); const o = W.lay('fs', x, z);
    for (const q of back ? [ry, ry + Math.PI] : [ry]) { const e = g.clone().applyMatrix4(xf(x + Math.sin(q) * .07, y, z + Math.cos(q) * .07, 0, q)).toNonIndexed(); o.p.push(...e.attributes.position.array); o.u.push(...e.attributes.uv.array); }
  },
  // 何度も使う部品
  prefabsF(W) {
    const P = (n, r, c, f) => W.prefab(n, r, c, f), B = (b, m, x, y, z, w, h, d, c = 0xffffff, rx = 0, ry = 0, rz = 0) => b.add(m, Box(w, h, d), xf(x, y, z, rx, ry, rz), c);
    // 継ぎ足しの部屋。壁から突き出す（幅3、奥行き1.5、壁は -Z 側）
    P('fjut', 95, 150, b => { B(b, '*corr', 0, 1.25, .75, 3, 2.5, 1.5); B(b, 'metal', 0, 2.56, .8, 3.3, .08, 1.8, 0x3a3038, .06); B(b, 'metal', 0, -.04, .75, 3.1, .1, 1.6, 0x2a2428); B(b, 'lit', -.5, 1.4, 1.51, 1.1, .8, .03, 0xc87030); B(b, 'metal', -.5, 1.4, 1.53, .05, .8, .03, 0x1a181f); B(b, 'metal', .95, 1.1, 1.52, .5, .6, .1, 0x8a8c94); for (const x of [-1.3, 1.3]) b.add('metal', limb([x, -.05, 1.4], [x, -1.1, .05], .04, .039, 5), null, 0x4a4048); });
    // 頭上を横切る配線の束（長さ10、X方向）
    P('fwires', 90, 160, b => { for (let k = 0; k < 4; k++) { let q; for (let i = 0; i <= 4; i++) { const t = i / 4, e = [-5 + t * 10, -Math.sin(Math.PI * t) * (.35 + k * .16), (k - 2) * .13]; if (q) b.add('metal', limb(q, e, .018 + (k % 2) * .012, .0179 + (k % 2) * .012, 3), null, 0x100e14); q = e; } } B(b, 'metal', 1.5, -.62, 0, .3, .2, .2, 0x2a2830); });
    // 建物の角を上る、細いネオン管（高さ1）
    P('ftube', 100, 200, b => { b.add('*lit', Cyl(.035, .035, 1, 5), xf(0, .5, 0)); });
    P('fpipe', 80, 120, b => { for (const [x, c, w] of [[0, 0x6a5a50, .09], [.22, 0x5a6264, .06], [.38, 0x7a4a34, .05]]) { b.add('metal', Cyl(w, w, 3.2, 7), xf(x, 1.6, .12), c); B(b, 'metal', x, .3, .1, w * 3, .07, .2, 0x2a2830); } B(b, 'metal', .22, 2.2, .14, .7, .08, .1, 0x3a3438); });
    // 廃墟の部品：折れた床板、むき出しの鉄筋、がれきの山、倒れた標識
    P('fslab', 95, 130, b => { b.add('concrete', Box(3, .28, 2.2), xf(0, .5, 0, .2, 0, .24), 0x7c7e7e); b.add('concrete', Box(1.4, .24, 1.8), xf(1.7, .2, .9, -.12, .5, .1), 0x6e7272); for (let i = 0; i < 6; i++) b.add('metal', limb([-1.4, .2 + i * .01, -.9 + i * .36], [-2.1 - (i % 3) * .2, .36 + (i % 2) * .3, -.9 + i * .38], .016, .0159, 4), null, 0x5a3626); });
    P('fheap', 100, 150, b => { const r = seeded(61); for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 1.7, k = .2 + r() * .55 * (1.3 - d / 1.7); b.add('concrete', FX.rock, xf(Math.cos(a) * d, k * .35 + (1.7 - d) * .28, Math.sin(a) * d, r() * 6, r() * 6, r() * 6, k), [0x7a7c7c, 0x686c6e, 0x8a8886, 0x5c6266][i % 4]); } for (let i = 0; i < 4; i++) b.add('metal', limb([r() - .5, .3, r() - .5], [(r() - .5) * 3, 1 + r() * .8, (r() - .5) * 3], .018, .0179, 4), null, 0x5a3626); });
    P('fdust', 70, 160, b => { const r = seeded(62); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2, k = .06 + r() * .14; b.add('concrete', FX.rock, xf(Math.cos(a) * d, k * .3, Math.sin(a) * d, r() * 6, r() * 6, 0, k), [0x74787a, 0x8a8a88, 0x5e6468][i % 3]); } B(b, 'cloth', .5, .02, -.4, .5, .02, .36, 0x9a9a90, 0, .6); B(b, 'metal', -.8, .03, .6, .7, .04, .05, 0x5a4a40, 0, 1.1); });
    P('fweed', 60, 120, b => { W.leaves(0, .22, 0, .7, .24, .7, 60, seeded(63), .16); });
    // 壊れた監視カメラ（壁付け、+Z が前）
    P('fcam', 75, 60, b => { B(b, 'metal', 0, 0, .05, .16, .24, .1, 0x3a3e42); b.add('metal', limb([0, 0, .06], [0, .04, .42], .03, .029, 6), null, 0x4a4e52); b.add('metal', rbox(.2, .17, .44, .03), xf(.02, -.03, .56, .5, .3, .2), 0x9aa0a4); b.add('glass', Cyl(.07, .07, .03, 10).rotateX(Math.PI / 2), xf(.08, -.14, .76, .5, .3), 0x101418); b.add('metal', limb([0, .05, .4], [.1, -.5, .42], .01, .0099, 3), null, 0x121014); });
    P('fwarn', 80, 60, b => { b.add('metal', Cyl(.035, .035, 2.2, 6), xf(0, 1.1, 0, 0, 0, .05), 0x6a6e70); B(b, 'metal', 0, 1.9, .05, .95, .7, .03, 0xc89a10, 0, 0, .05); b.add('metal', new THREE.ConeGeometry(.24, .4, 3).rotateX(0), xf(0, 1.95, .07, 0, 0, .05, 1, 1, .08), 0x14100c); });
    // 封鎖に使う、赤白の重い壁（長さ3）
    P('fblock', 100, 120, b => { b.add('concrete', prof([[-.42, 0], [.42, 0], [.42, .12], [.2, .42], [.13, 1.15], [-.13, 1.15], [-.2, .42], [-.42, .12]], 3, .02).rotateY(Math.PI / 2), xf(0, 0, 0, 0, Math.PI / 2), 0x9a9c9c); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) B(b, 'metal', -1 + i, .85, s * .165, .5, .26, .03, i % 2 ? 0xc8c4bc : 0x8c1a1a); });
    P('fwire2', 70, 90, b => { for (let i = 0; i < 9; i++) b.add('metal', new THREE.TorusGeometry(.26, .012, 3, 9), xf(-1.35 + i * .34, .2, 0, 0, 1.2, i), 0x7a7e82); });
    P('fbed', 60, 40, b => { B(b, 'metal', 0, .22, 0, 1, .08, 1.9, 0x4a4a50); b.add('*cloth', rbox(.96, .16, 1.84, .04), xf(0, .34, 0)); B(b, 'cloth', 0, .46, -.7, .6, .1, .34, 0xc8c0b0); for (const x of [-.44, .44]) for (const z of [-.88, .88]) B(b, 'metal', x, .1, z, .05, .2, .05, 0x3a3a40); });
    P('fchair', 60, 60, b => { B(b, '*wood', 0, .42, 0, .4, .05, .4); B(b, '*wood', 0, .72, -.18, .4, .5, .04); for (const x of [-.17, .17]) for (const z of [-.17, .17]) B(b, 'metal', x, .2, z, .03, .42, .03, 0x3a3a40); });
    P('fcook', 60, 24, b => { B(b, 'metal', 0, .4, 0, 1.3, .8, .7, 0x4a464c); for (const x of [-.32, .32]) { b.add('lit', Cyl(.17, .17, .02, 12), xf(x, .82, 0), 0xc83c0c); b.add('metal', Cyl(.24, .2, .24, 12), xf(x, .96, 0), 0x2a282e); } });
    P('fgate', 60, 24, b => { B(b, 'metal', 0, .5, 0, 1.5, 1, .26, 0x5e686c); B(b, 'glass', -.5, 1.02, 0, .4, .05, .24, 0x1c2428); B(b, 'metal', .7, .55, .3, .06, .5, .44, 0x8a3028, 0, .5, .3); });
  },
  // 建物の間に押しこんだ継ぎ足し。スラムの建物1つに、違法な部屋、配管、灯り、屋上の小屋を足す
  slumDress(W, r, x0, z0, x1, z1, h, f) {
    const S = [0x7a5a4a, 0x5a5a62, 0x6a4a3a, 0x4e5a58, 0x8a6a48, 0x5a3e48], N = [0xff2f5a, 0xb040ff, 0xff7a20, 0xff40b0, 0xffb040]; for (const k in f) {
      if (!f[k]) continue; const [fx, fz, ry] = FACE[k], L = fx ? z1 - z0 : x1 - x0, X = fx > 0 ? x1 : fx < 0 ? x0 : (x0 + x1) / 2, Z = fz > 0 ? z1 : fz < 0 ? z0 : (z0 + z1) / 2, at = (a, o) => [X + (fz ? a : 0) + fx * o, Z + (fz ? 0 : a) + fz * o];
      for (let y = 4.4; y < Math.min(h - 2.6, 15); y += 3.1) if (L > 3.4 && r() < (f[k] === 'road' ? .34 : .5)) { const [x, z] = at((r() - .5) * (L - 3.2), 0); W.stamp('fjut', x, y, z, ry, pick2(r, S)); }
      if (r() < .8) { const [x, z] = at((r() - .5) * (L - 1), 0); for (let y = 0; y < Math.min(h, 13) - 3; y += 3.2) W.stamp('fpipe', x, y, z, ry); }
      if (r() < .5) { const c = pick2(r, N), t = Math.min(h - 3.6, 3 + r() * 9); for (const s of r() < .5 ? [-1, 1] : [1]) { const [x, z] = at(s * (L / 2 - .15), .1); W.stamp('ftube', x, 3.4, z, 0, c, 1, t, 1); } const [gx, gz] = at(0, 1.6); W.glow(gx, .05, gz, 4.4, 4.4, new THREE.Color(c).multiplyScalar(.2)); }
      if (f[k] === 'road' && r() < .42) { const [x, z] = at((r() - .5) * (L - 3.4), .16); this.fsign(x, 5 + r() * 1.4, z, ry, 3, pick2(r, [7, 8, 9, 10, 11, 12, 13, 14, 15, 30, 31])); }
    }
    if (h < 22 && x1 - x0 > 5.6 && z1 - z0 > 4.6) W.stamp('shack', (x0 + x1) / 2 - .6, h + .3, (z0 + z1) / 2, r() < .5 ? 0 : Math.PI, pick2(r, S), .95, 1, .95);
  },
  slumCols: [0x6a5a5c, 0x5a4c52, 0x7a6054, 0x52505a, 0x6e5a48, 0x584248],
  // 範囲をスラムの建物で埋める。fill（city.js）と同じ割り方で、隙間を細く、継ぎ足しを多くする
  sfill(W, r, x0, z0, x1, z1, f, o = {}) {
    const w = x1 - x0, d = z1 - z0; if (w < 3.4 || d < 3.4) return; if (Math.max(w, d) > (o.max || 10)) {
      const X = w > d, L = X ? w : d, gap = L > (o.alley || 17) ? (o.gap || 2.3) + r() * .8 : 0, m = L * (.4 + r() * .2), a = m - gap / 2, b = m + gap / 2, side = gap ? 'alley' : undefined;
      if (X) { this.sfill(W, r, x0, z0, x0 + a, z1, { ...f, e: side }, o); this.sfill(W, r, x0 + b, z0, x1, z1, { ...f, w: side }, o); } else { this.sfill(W, r, x0, z0, x1, z0 + a, { ...f, s: side }, o); this.sfill(W, r, x0, z0 + b, x1, z1, { ...f, n: side }, o); } if (gap) this.salley(W, r, X ? x0 + a : x0, X ? z0 : z0 + a, X ? x0 + b : x1, X ? z1 : z0 + b, X); return;
    }
    const H = o.h || [7, 20], t = r(), h = Math.round((H[0] + t * t * (H[1] - H[0])) / 3.2) * 3.2 + .4; this.bld(W, r, x0, z0, x1, z1, h, f, { cols: this.slumCols, neon: 1.3, dead: .18, ...o, mat: h > 15 ? 'apart' : 'zak' }); this.slumDress(W, r, x0, z0, x1, z1, h, f);
  },
  // スラムの路地。配線、洗濯物、裸電球、物陰
  salley(W, r, x0, z0, x1, z1, X) {
    const L = X ? z1 - z0 : x1 - x0, m = X ? (x0 + x1) / 2 : (z0 + z1) / 2, w = X ? x1 - x0 : z1 - z0, at = t => X ? [m, z0 + t] : [x0 + t, m], ry = X ? 0 : Math.PI / 2, N = [0x5a1430, 0x3a1450, 0x5a2a10, 0x5a1a10]; for (let t = 2; t < L - 1; t += 3 + r() * 2.6) {
      const [x, z] = at(t), q = r(); W.stamp('fwires', x, 4 + r() * 4, z, ry + (r() - .5) * .4, 0xffffff, w / 9, 1, 1); if (q < .3) W.stamp('rag', x, 3.6 + r() * 2.4, z, ry, pick2(r, [0x8a3038, 0x3a5a6a, 0xa08040, 0x6a4a7a, 0xb0a898]), w / 2.8); else if (q < .6) W.stamp('lantern', x, 3 + r() * .6, z, 0); else if (q < .8) W.stamp('tarp', x, 3.4 + r(), z, ry, pick2(r, [0x6a2a30, 0x2a4a58, 0x6a5a30]), w + .3, 1, 2.6); W.glow(x, .05, z, 4.4, 4.4, pick2(r, N)); if (r() < .4 && w > 2.4) { const s = r() < .5 ? -1 : 1, e = w / 2 - .4, bx = x + (X ? s * e : 0), bz = z + (X ? 0 : s * e); r() < .5 ? this.put.bin(bx, bz, ry) : this.put.beer(bx, bz, X ? Math.PI / 2 : 0); }
    }
  },
  // 頭上の配線を通りに渡す
  overhead(W, r, axis, c, w, a, b, gap = 6) { for (let t = a; t < b; t += gap * (.6 + r() * .8)) { const y = 5.4 + r() * 3.4; axis === 'z' ? W.stamp('fwires', c, y, t, (r() - .5) * .5, 0xffffff, w / 9) : W.stamp('fwires', t, y, c, Math.PI / 2 + (r() - .5) * .5, 0xffffff, w / 9); if (r() < .4) axis === 'z' ? W.stamp('rag', c + (r() - .5) * w * .4, y - .7, t + 1, 0, pick2(r, [0x8a3038, 0x3a5a6a, 0xa08040, 0x6a4a7a]), 1.5) : W.stamp('rag', t + 1, y - .7, c + (r() - .5) * w * .4, Math.PI / 2, pick2(r, [0x8a3038, 0x3a5a6a, 0xa08040, 0x6a4a7a]), 1.5); } },
  heap(W, x, z, s = 1, sol = true) { W.stamp('fheap', x, 0, z, x * 3 + z, 0xffffff, s, s, s); if (sol) W.solid(x - s * .95, 0, z - s * .95, x + s * .95, s * .62, z + s * .95, 'concrete'); },
  // 都市の外周と、遠くに見える高い影
  fedges(W, r) {
    W.b.far = true; const X0 = FUG.x0, X1 = 1220, wall = (x, z, w, d, h, c) => { W.b.add('concrete', Box(w, h, d), xf(x, h / 2, z), c); W.solid(x - w / 2, 0, z - d / 2, x + w / 2, Math.max(h, 9), z + d / 2, 'concrete').far = 1; };
    for (let z = -168; z < 146; z += 12) for (const [x, c] of [[X0, 0x5a5254]]) wall(x, z + 6, 1.4, 12, 7 + r() * 3, c); for (let x = X0; x < X1; x += 14) for (const z of [-167.6, 145.6]) wall(x + 7, z, 14, 1.2, 7 + r() * 3, x < FUG.ruin ? 0x5a5254 : 0x4e5254);
    const add = (x, z, w, h, dead) => { W.b.add(dead ? 'concrete' : 'tower', Box(w, h, w * (.8 + r() * .4)), xf(x, h / 2, z), dead ? pick2(r, [0x4a4e54, 0x565a5e, 0x3e444c]) : pick2(r, [0x5a4c54, 0x4a4654])); if (dead && r() < .6) W.b.add('concrete', Box(w * .5, h * .3, w * .4), xf(x + w * .2, h * 1.1, z, 0, 0, .1), 0x4a4e54); };
    for (let x = 640; x < 1220; x += 20) for (const s of [-1, 1]) for (const k of [0, 1]) add(x + r() * 8, s < 0 ? -184 - k * 28 - r() * 8 : 162 + k * 28 + r() * 8, 13 + r() * 8, 24 + k * 20 + r() * 34, x > 850); for (let z = -160; z < 140; z += 22) add(642 - r() * 4, z, 13, 20 + r() * 24, 0);
  },
  fugyo(W) {
    this.prefabsF(W); this.prefabsW(W); Fug.signM = new THREE.MeshBasicMaterial({ color: 0xffffff }); const e = Fug.blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); e.needsUpdate = true; Fug.wallM = Toon.mat({ map: e }, { vertexColors: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, key: 'fg', flat: 0 }); // 壁の落書きと道のひび
    Fug.ground(W); Fug.boot(W); },
});
