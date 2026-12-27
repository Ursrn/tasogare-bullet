// 超巨大ボス：3人レイド（raid.js）で戦う3体。体、動き、攻撃。作りは大型ボス（titan.js）と同じで、骨は14本まで
// 大型との違いは、全員をまとめて狙うこと、道をたどらず現場の真ん中に居すわること、体力の節目で仕掛けに入ること
const spin2 = (pts, seg = 28, a0 = 0, a1 = 6.2832) => new THREE.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map(p => new THREE.Vector2(...p)), Lite.seg(seg), a0, a1); // 回転体。下から上へ並べないと、面が裏返る
// 角を落とした箱。丸い箱より頂点がずっと少ない
function chb(w, h, d, c = .06) { const x = w / 2, y = h / 2; c = Math.min(c, x * .8, y * .8); return new THREE.ExtrudeGeometry(new THREE.Shape([[c - x, -y], [x - c, -y], [x, c - y], [x, y - c], [x - c, y], [c - x, y], [-x, y - c], [-x, c - y]].map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); }
const _gx = new V3(), _gy = new V3(), _gz = new V3(), _gm = new THREE.Matrix4();
// 骨の前を dir へ向ける。横向きは x 軸のまま保つので、反り返っても裏返らない
function layBone(b, p, dir) { _gz.copy(dir).normalize(); _gx.set(1, 0, 0).addScaledVector(_gz, -_gz.x).normalize(); _gy.crossVectors(_gz, _gx); b.position.copy(p); b.quaternion.setFromRotationMatrix(_gm.makeBasis(_gx, _gy, _gz)); }
// 3体に共通の、3人の立ち位置を問う攻撃。集まれ：輪の中の人数で威力を分ける。散れ：近くにいる人の数だけ痛い
const HUDDLE = {
  share: { d: 3.6, w: () => Raid.alive() > 1 && !Raid.gim ? 1.5 : 0, go(e) { e.po2.open = 1; Raid.call('share', 3); e.q(3, () => { e.po2.open = 0; }); } },
  split: { d: 3.2, w: () => Raid.alive() > 1 && !Raid.gim ? 1.5 : 0, go(e) { e.po2.up = .7; Raid.call('split', 2.6); e.q(2.6, () => { e.po2.up = 0; }); } },
};
Object.assign(TITANS, {
  // 解体場：廃車になった電車がつながって、人を待つ駅を探し回る
  train: {
    name: '終電喰い', en: 'LAST TRAIN', raid: 1, bur: 1, size: 1.5, hp: 54000, R: 3.6, dm: 1, ph: [.68, .34], cd: [1.7, 1.35, 1.05], spd: 0, col: [3.2, 1.3, .4], down: 1, face: [9, 10.4, 29],
    geo() {
      const { A, L, end } = tiB(), W = 0xe9dcc2, R = 0xc8402c, D = 0x24202c, S = 0x767486, Y = 0xe8b040, K = 0x3a3544;
      // 先頭車。割れた窓が目に、連結器のあった所が口になっている
      A(0, chb(3.1, 2.1, 3.9, .22), xf(0, .75, -.2), W); A(0, chb(3.2, .42, 4, .1), xf(0, .2, -.2), R); A(0, chb(2.9, .34, 3.9, .12), xf(0, 1.92, -.2), D); A(0, profZ([[1.6, -.35], [2.25, -.2], [2, 1.5], [1.6, 1.78]], 2.9, .08), null, W); A(0, profZ([[1.7, -.42], [2.4, -.32], [2.36, .02], [1.7, .1]], 3, .06), null, R);
      for (const s of [-1, 1]) { A(0, flat([[.12, 0], [1.22, .3], [1.2, 1.12], [.2, .9]], .1, .03), xf(0, .34, 2.18, -.13, s < 0 ? Math.PI : 0, 0), 0x120e1a, KD.gloss); L(0, flat([[.3, .2], [1.06, .5], [1, .84], [.42, .56]], .06, .01), xf(0, .34, s < 0 ? 2.24 : 2.26, -.13, s < 0 ? Math.PI : 0, 0), 0xffb040); A(0, CylZ(.3, .34, .3, 16), xf(s * 1.2, -.08, 2.35), S); L(0, CylZ(.2, .2, .1, 14), xf(s * 1.2, -.08, 2.52), 0xfff0c0); for (let i = 0; i < 2; i++) { A(0, chb(.06, .8, .95, .05), xf(s * 1.56, 1.05, .6 - i * 1.4), D, KD.gloss); if (i) L(0, chb(.05, .6, .7, .04), xf(s * 1.6, 1.05, .6 - i * 1.4), 0xffc870); } for (let i = 0; i < 5; i++) A(0, new THREE.ConeGeometry(.13, .62 - (i % 2) * .2, 6), xf(s * (.25 + i * .27), -.6, 1.95 - i * .07, Math.PI), 0xece4d4); }
      A(0, chb(1.5, .34, .2, .05), xf(0, 1.86, 1.9, -.13), D); L(0, chb(1.3, .2, .06, .02), xf(0, 1.86, 2.03, -.13), 0x80ffb0); A(0, chb(2.6, .5, 3, .1), xf(0, -.5, -.6), K); // 行き先の札
      for (const s of [-1, 1]) { A(0, limb([s * .2, 2.1, -.8], [s * 1.5, 3.3, -1.6], .07, .05, 6), null, S); A(0, limb([s * 1.5, 3.3, -1.6], [s * .5, 4.3, -2.6], .05, .04, 6), null, S); } A(0, limb([-1.3, 4.3, -2.6], [1.3, 4.3, -2.6], .06, .06, 6), null, Y); // 折れたパンタグラフ
      // 下あごと、左右の牙
      A(1, profZ([[-.4, .2], [2.1, .16], [2.5, -.1], [2, -.62], [-.2, -.7]], 2.3, .08), null, R); A(1, chb(1.7, .2, 1.9, .06), xf(0, .22, .9), K); for (const s of [-1, 0, 1]) for (let i = 0; i < 2; i++) A(1, new THREE.ConeGeometry(.13, .5, 6), xf(s * (.75 + i * .2), .45, 2 - Math.abs(s) * i * .9), 0xece4d4); A(1, chb(.5, .4, .7, .08), xf(0, -.3, 2.5), S);
      for (const [b, s] of [[10, -1], [11, 1]]) { A(b, new THREE.SphereGeometry(.42, 12, 10), null, S); A(b, limb([0, 0, 0], [s * 1.3, -.3, 1.5], .3, .2, 8), null, K); A(b, limb([s * 1.3, -.3, 1.5], [s * .5, -.6, 3.1], .2, .04, 8), null, Y); }
      L(13, new THREE.SphereGeometry(.72, 18, 14), null, 0xffa040); A(13, new THREE.TorusGeometry(.82, .1, 8, 24), xf(0, 0, .1), Y);
      // 客車。窓の灯りは、まだいくつか点いている。レールの脚が左右に2本ずつ
      for (let c = 0; c < 8; c++) {
        const b = c + 2, k = 1 - c * .012; A(b, chb(2.7 * k, 2.3, 3.5, .16), xf(0, .3, 0), W); A(b, chb(2.8 * k, .5, 3.54, .08), xf(0, -.32, 0), c % 3 === 2 ? 0x2e6a58 : R); A(b, chb(2.5 * k, .3, 3.4, .12), xf(0, 1.52, 0), D); A(b, chb(2.2, .5, 3.1, .08), xf(0, -1, 0), K); A(b, chb(1.7, 1.7, 1.1, .1), xf(0, .1, -1.9), D); A(b, chb(1.1, .3, 1.5, .05), xf(0, 1.75, (c % 2 ? .5 : -.5)), S);
        for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const z = -1.1 + i * 1.1, on = (c * 5 + i * 3 + (s > 0)) % 4; A(b, chb(.06, .82, .8, .05), xf(s * 1.35 * k, .68, z), 0x15111e, KD.gloss); if (on) L(b, chb(.05, .6, .56, .03), xf(s * 1.385 * k, .68, z), on > 1 ? 0xffc870 : 0xff8a50); } for (const z of [-.95, .95]) { A(b, new THREE.OctahedronGeometry(.3, 1), xf(s * 1.3, -.95, z), S); A(b, limb([s * 1.3, -.95, z], [s * 2.9, -.2, z + .2], .15, .11, 7), null, S); A(b, limb([s * 2.9, -.2, z + .2], [s * 3.5, -2.3, z - .1], .11, .03, 7), null, K); } } if (c % 2) A(b, flat([[-.5, 0], [.4, .1], [.55, .9], [-.2, .7]], .06, .02), xf(1.1, 1.6, .6, .4, .9, -.6), 0x8a5a40);
      }
      A(12, new THREE.TorusGeometry(3.3, .5, 6, 22), xf(0, .1, 0, Math.PI / 2), 0x4a3a3c, KD.cloth); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 3.1 + (i * 7 % 5) * .22; A(12, chb(.9 + (i % 3) * .3, .8, .7, .08), xf(Math.sin(a) * r, .2, Math.cos(a) * r, i, a, i * .7), i % 3 ? 0x5a4a4c : 0x8a3a2a, KD.cloth); } return end(); // 掘り返された地面
    },
    rig(e, B) { e.mesh.add(...B.slice(0, 13)); B[0].add(B[1], B[10], B[11], B[13]); },
    pose(e, B) {
      const o = e.po, T = G.time, C = e.cv ||= Array.from({ length: 33 }, () => new V3()), sw = Math.sin(T * .7), H = e.hv ||= new V3(), dead = !e.alive; H.set(sw * 1.3, 8.4 + Math.sin(T * 1.1) * .4, 4.6).lerp(_gy.set(sw, 12.6, -.5), o.up).lerp(_gy.set(0, 1.7, 15), o.hit).lerp(_gy.set(3.6, 1.6, 10.5), o.low).lerp(_gy.set(sw * 2, 9.8, 1.6), o.open * .8); H.x += clamp(e.look, -.8, .8) * 4 * (1 - o.low) * (1 - o.hit);
      const f = Math.max(o.hit, o.low), P1 = _gx.set(0, lerp(12.5, 9, f) + o.up * 3, lerp(-9.5, -5, f)), P2 = _gz.set(H.x * .7, H.y + lerp(3.4, 5.4, f), H.z - lerp(6, 6.5, f)), dy = -17.5 * o.crouch - (dead ? 0 : 0); let L = 0; const S = e.sv ||= new Float32Array(33);
      for (let i = 0; i < 33; i++) { const t = i / 32, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; C[i].set(b * P1.x + c * P2.x + d * H.x, -a * 1 + b * P1.y + c * P2.y + d * H.y, -7 * a + b * P1.z + c * P2.z + d * H.z); if (i) L += C[i].distanceTo(C[i - 1]); S[i] = L; }
      const at = e.av ||= new V3(), dr = e.dv ||= new V3(), put = (b, s) => { if (s <= 0) { at.set(0, -1 + s, -7); dr.copy(C[1]).sub(C[0]); if (s < -2) dr.set(0, 1, 0); } else { let i = 1; while (i < 32 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); dr.copy(C[i]).sub(C[i - 1]); at.copy(C[i - 1]).addScaledVector(dr, k); } at.y += dy; at.x += Math.sin(s * .32 - T * 1.8) * .35 * (1 - o.low); layBone(b, at, dr); };
      for (let i = 0; i < 8; i++) put(B[2 + i], L - 3.8 * (i + 1)); const y = clamp(e.look, -.9, .9) * (1 - o.low); at.copy(H); at.y += dy; dr.set(Math.sin(y), lerp(-.42, -.05, Math.max(f, o.crouch)) + o.up * .5, Math.cos(y)); layBone(B[0], at, dr); if (o.low) B[0].rotateZ(.35 * o.low);
      B[1].position.set(0, -.75, .1); B[1].rotation.x = .16 + Math.max(o.up, o.open, o.hit * .4) * .62 + Math.sin(T * 2.2) * .04 + o.low * .5 + Math.sin(T * 38) * .03 * o.low; for (const [i, s] of [[10, -1], [11, 1]]) { B[i].position.set(s * 1.45, -.5, 1.3); B[i].rotation.y = s * (o.up * .7 + o.open * .8 - o.hit * .3 + Math.sin(T * 1.7) * .08); } B[13].position.set(0, -.42, 1.55 + o.low * .5); B[13].scale.setScalar(1 + Math.sin(T * 5) * .06 + o.low * .5); B[12].position.set(0, -.25 - o.crouch * .1, -7); B[12].rotation.y = 0;
    },
    hits: [[0, 0, .6, 0, 1.9], [2, 0, .2, 0, 1.9], [3, 0, .2, 0, 1.9], [4, 0, .2, 0, 1.9], [5, 0, .2, 0, 1.9], [6, 0, .2, 0, 1.9], [7, 0, .2, 0, 1.9], [8, 0, .2, 0, 1.9], [13, 0, 0, .3, 1.15, 1]], weak: 13, wk: [0, 0, .3], cores: [[3, 0, 2.3, 0], [0, 0, 2.7, .4], [5, 0, 2.3, 0]],
    atk: {
      ...HUDDLE,
      // 頭から倒れこむ
      crash: { d: 3, w: () => 2.6, go(e) { const a = e.aimA(.3); e.want = a; e.po2.up = 1; Haz.lane(e.p.x, e.p.z, a, 23, 6, 1.25, e.dm(34), () => { e.po2.up = 0; e.po2.hit = 1; e.po.hit = .6; const q = { x: e.p.x + Math.sin(a) * 15, z: e.p.z + Math.cos(a) * 15 }; e.quake(q, 1.4); Haz.ring(q.x, q.z, 22, 13, e.dm(16)); if (e.phs > 1) e.q(.55, () => Haz.ring(q.x, q.z, 22, 13, e.dm(16))); }); e.q(2.6, () => { e.po2.hit = 0; }); } },
      // 線路を引く。帯と帯のあいだが安全
      rails: { d: 3.6, w: () => 2.2, go(e) { e.po2.open = 1; const n = e.phs ? 2 : 1, a0 = e.aimA(0); for (let k = 0; k <= n; k++) e.q(k * 1.15, () => { const a = a0 + (k % 2 ? Math.PI / 2 : 0), c = e.home0; for (let i = -2; i <= 2; i++) { const s = i * 8 + (k > 1 ? 4 : 0), x = c.x + Math.cos(a) * s - Math.sin(a) * 34, z = c.z - Math.sin(a) * s - Math.cos(a) * 34; Haz.lane(x, z, a, 68, 3.6, 1.35, e.dm(24), o => { Haz.beam(new V3(o.x, .6, o.z), new V3(o.x + Math.sin(a) * 68, .6, o.z + Math.cos(a) * 68), 1.1, .34); }); } e.q(1.35, () => { G.shake(.35); Sound.play('train', { vol: .5 }); }); }); e.q(1.6 + n * .9, () => { e.po2.open = 0; }); } },
      // 車両の部品を、全員へ投げる
      parts: { d: 2.9, w: () => 2.2, go(e) { e.po2.open = 1; const n = e.phs ? 4 : 3; for (let i = 0; i < n; i++) e.q(.15 + i * .42, () => { const s = e.at(e.bones[2 + i % 4], 0, 2, 0); e.all(P => { const q = e.near(P, .6, i ? 2.4 : .4), T = 1.2; Haz.rock(s, q.x, q.z, T); Haz.circle(q.x, q.z, 3, T, e.dm(22), o => e.quake(o, .4)); }); Sound.play('whiz', { vol: .6, pos: e.p, ref: 20, rate: .5 }); }); e.q(1.9, () => { e.po2.open = 0; }); } },
      // 地面にもぐり、足もとから飛び出す
      dive: { d: 6.6, w: () => e0dive(), go(e) { e.po2.crouch = 1; e.quake({ x: e.p.x, z: e.p.z }, 1); Sound.play('train', { vol: .6 }); for (let i = 0; i < 2; i++) e.q(1 + i * 1.15, () => e.all(P => { const q = e.near(P, .5, .6); Haz.circle(q.x, q.z, 4.2, 1.2, e.dm(26), o => { e.quake(o, .8); FX.explode(new V3(o.x, .5, o.z), true); }); })); e.q(3.4, () => { const P = pick(e.men()); let q = P && e.near(P, .3, 0); if (!q || !e.roomy(q.x, q.z)) q = e.home0; const z = { x: q.x, z: q.z }; Haz.circle(z.x, z.z, 7.5, 1.5, e.dm(36), o => { e.p.x = o.x; e.p.z = o.z; e.root.position.x = o.x; e.root.position.z = o.z; e.po2.crouch = 0; e.po2.up = 1; e.quake(o, 1.6); Haz.ring(o.x, o.z, 24, 13, e.dm(15)); }); }); e.q(5.9, () => { e.po2.up = 0; }); } },
    },
  },
  // 極光市：百の夜を照らして、くたびれた提灯
  lantern: {
    name: '百夜提灯', en: 'HUNDRED NIGHTS', raid: 1, size: 1.45, hp: 52000, R: 3.6, dm: 1, ph: [.68, .34], cd: [1.6, 1.25, 1], spd: 2.6, orb: 7, fly: 1.6, col: [3.2, 1.6, .5], down: .1, face: [8, 10.6, 31],
    geo() {
      const { A, L, end } = tiB(), P = 0xf2a25a, P2 = 0xe07838, K = 0x1c1420, Y = 0xe8b848, R = 0xc02838, I = 0xf6e2bc, U = [[1.75, 3.9], [2.7, 3.35], [3.6, 2.4], [4.1, 1.2], [4.2, .1]], N = [[4.2, .1], [4.05, -1], [3.5, -2.1], [2.7, -2.95], [1.7, -3.4]];
      const ribs = (b, Q) => { for (let i = 0; i < Q.length; i++) A(b, new THREE.TorusGeometry(Q[i][0] + .02, .07, 6, Lite.seg(40)).rotateX(Math.PI / 2), xf(0, Q[i][1], 0), 0x7a3a24); }; A(0, spin2(U, 40), null, P, KD.cloth); ribs(0, U); A(1, spin2(N, 40), null, P2, KD.cloth); ribs(1, N); for (const s of [1.35, 1.2]) A(s > 1.3 ? 0 : 1, spin2([[3.1, s > 1.3 ? .3 : 0], [3.9, s > 1.3 ? .3 : 0]], 40), null, 0x5a1420, KD.cloth);
      // 紙の破れ目が歯になる
      for (let i = 0; i < 15; i++) { const a = (i - 7) * .19, l = .75 + (i * 5 % 3) * .28; A(0, flat([[-.36, .1], [.36, .1], [0, -l]], .07, .02), xf(Math.sin(a) * 4.14, .12, Math.cos(a) * 4.14, 0, a, 0), I, KD.cloth); if (i % 2) A(1, flat([[-.34, -.1], [.34, -.1], [0, l * .8]], .07, .02), xf(Math.sin(a) * 4.12, .06, Math.cos(a) * 4.12, 0, a, 0), I, KD.cloth); }
      // 墨で描いた目と眉。片方の目は笑っている
      const on = (g, a, y, r, m, c, z = 0) => m(0, g, xf(Math.sin(a) * r, y, Math.cos(a) * r, -.42, a, z), c, KD.cloth); on(flat([[-1.15, .1], [-.3, .62], [.8, .5], [1.1, .05], [.3, -.42], [-.6, -.35]], .1, .03), -.42, 2, 3.86, A, K, .1); on(flat([[-1.1, -.1], [-.2, .5], [.8, .2], [.75, -.02], [-.2, .2], [-.95, -.25]], .1, .03), .44, 2, 3.86, A, K, -.05); L(0, new THREE.SphereGeometry(.34, 14, 10), xf(Math.sin(-.4) * 3.92, 2.08, Math.cos(-.4) * 3.92, 0, 0, 0, 1, 1, .5), 0xfff0a0); L(0, flat([[-.8, -.02], [-.1, .34], [.7, .12], [-.1, .16]], .08, .01), xf(Math.sin(.44) * 3.92, 1.98, Math.cos(.44) * 3.92, -.42, .44, -.05), 0xfff0a0); for (const s of [-1, 1]) on(flat([[-.9, 0], [.7, .5], [.95, .3], [-.8, -.3]], .12, .03), s * .42, 3, 3.3, A, K, s < 0 ? -.3 : .35);
      // 黒塗りの蓋と、反りのある小さな屋根
      A(0, Cyl(1.9, 1.95, .5, 28), xf(0, 4.05, 0), K, KD.gloss); A(0, new THREE.TorusGeometry(1.95, .1, 8, 32).rotateX(Math.PI / 2), xf(0, 3.85, 0), Y); A(0, spin2([[.2, 6.4], [.5, 5.9], [1.3, 5.3], [2.7, 4.95], [3.5, 5.1], [3.4, 4.85], [2.6, 4.65], [1.6, 4.5]], 8), null, R); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(0, limb([Math.sin(a) * .5, 6, Math.cos(a) * .5], [Math.sin(a) * 3.55, 5.12, Math.cos(a) * 3.55], .09, .13, 6), null, Y); A(0, new THREE.SphereGeometry(.2, 10, 8), xf(Math.sin(a) * 3.5, 4.75, Math.cos(a) * 3.5), Y, KD.gloss); } A(0, new THREE.TorusGeometry(.62, .1, 8, 20), xf(0, 6.95, 0), K); A(0, new THREE.SphereGeometry(.26, 10, 8), xf(0, 6.35, 0), Y);
      // 口の奥、舌、火
      A(0, new THREE.SphereGeometry(3.1, 18, 12), xf(0, -.2, -.7, 0, 0, 0, 1, .8, 1), 0x5a1420, KD.cloth);
      for (let i = 0; i < 6; i++) A(3, rbox(1.5 - i * .1, .16, .85, .06), xf(0, -.02 * i * i - .05, .4 + i * .72, .1 * i), i % 2 ? 0xd83048 : 0xb82038, KD.skin); A(3, flat([[-.5, 0], [.5, 0], [.32, .8], [0, 1.15], [-.32, .8]], .14, .04), xf(0, -.72, 4.6, Math.PI / 2 + .6), 0xd83048, KD.skin); L(13, new THREE.SphereGeometry(1.15, 20, 14), xf(0, 0, 0, 0, 0, 0, 1, 1.25, 1), 0xffc860); for (let i = 0; i < 6; i++) { const a = i * 1.047; L(13, new THREE.ConeGeometry(.45, 1.7, 7), xf(Math.sin(a) * .65, .95, Math.cos(a) * .65, Math.cos(a) * -.25, 0, Math.sin(a) * .25), 0xff8030); }
      A(1, Cyl(1.75, 1.6, .5, 28), xf(0, -3.55, 0), K, KD.gloss); A(1, new THREE.TorusGeometry(1.72, .1, 8, 32).rotateX(Math.PI / 2), xf(0, -3.4, 0), Y); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; A(12, limb([Math.sin(a) * .3, -.4, Math.cos(a) * .3], [Math.sin(a) * .75, -2.7 - (i % 3) * .2, Math.cos(a) * .75], .1, .15, 5), null, i % 3 ? R : Y, KD.cloth); } A(12, new THREE.SphereGeometry(.5, 14, 10), xf(0, -.3, 0), Y, KD.gloss);
      // 竹ひごの手。袖は破れた提灯
      for (const [b, s] of [[4, -1], [5, 1]]) { A(b, spin2([[.75, 1.5], [1.25, .9], [1.3, .1], [.8, -.4]], 20), null, P, KD.cloth); for (const [r, y] of [[1.28, .9], [1.33, .1], [.82, -.4]]) A(b, new THREE.TorusGeometry(r, .06, 6, 24).rotateX(Math.PI / 2), xf(0, y, 0), K); A(b, rbox(1.5, 1.3, .55, .2), xf(0, -1.05, .1), 0x4a2c28); for (let i = 0; i < 4; i++) { const x = -.6 + i * .4, l = i === 1 || i === 2 ? 1.35 : 1.1; A(b, limb([x, -1.55, .12], [x * 1.25, -1.6 - l, .5], .16, .13, 7), null, 0xd8a860); A(b, new THREE.SphereGeometry(.18, 8, 7), xf(x * 1.25, -1.6 - l, .5), K); A(b, limb([x * 1.25, -1.6 - l, .5], [x * 1.1, -2.35 - l, 1.25], .13, .03, 7), null, 0xd8a860); } A(b, limb([-s * .7, -.9, .2], [-s * 1.35, -1.6, .8], .17, .13, 7), null, 0xd8a860); A(b, limb([-s * 1.35, -1.6, .8], [-s * 1.1, -2.3, 1.45], .13, .03, 7), null, 0xd8a860); }
      // まわりを回る小さな提灯
      for (let b = 6; b < 12; b++) { A(b, spin2([[.3, .75], [.62, .45], [.72, 0], [.62, -.45], [.3, -.75]], 16), null, b % 2 ? 0xe06048 : I, KD.cloth); A(b, Cyl(.34, .34, .18, 14), xf(0, .8, 0), K); A(b, Cyl(.34, .3, .18, 14), xf(0, -.8, 0), K); L(b, new THREE.TorusGeometry(.73, .05, 6, 20).rotateX(Math.PI / 2), null, 0xffd070); L(b, new THREE.TorusGeometry(.62, .04, 6, 20).rotateX(Math.PI / 2), xf(0, .42, 0), 0xffb050); A(b, limb([0, -.9, 0], [0, -1.7, 0], .07, .1, 5), null, R); } return end();
    },
    rig(e, B) { e.mesh.add(B[0], B[4], B[5], ...B.slice(6, 12)); B[0].add(B[1], B[3], B[13]); B[1].add(B[12]); },
    pose(e, B) {
      const o = e.po, T = G.time, y = 7.1 + Math.sin(T * 1.2) * .3 - o.low * 3.2 + o.up * .8, m = .28 + Math.max(o.open, o.hit * .7, o.low * .8) * .75; B[0].position.set(0, y, 0); B[0].rotation.set(o.hit * .28 - o.up * .18 + o.low * .25, clamp(e.look, -.5, .5), Math.sin(T * .8) * .07 + o.low * .28); B[1].position.set(0, -.08 - m * .5, -m * .4); B[1].rotation.x = .1 + m * .42 + Math.sin(T * 2.3) * .03; B[3].position.set(0, -.35 - m * .3, 1.1 + m * .5); B[3].rotation.set(.28 + m * .25 + Math.sin(T * 2.7) * .1, Math.sin(T * 1.9) * .16, 0); B[3].scale.set(1, 1, .75 + m * .35); B[13].position.set(0, .25 - m * .2, 1.35 + m * .8); B[13].scale.setScalar(.95 + Math.sin(T * 6) * .05 + m * .35); B[12].position.set(0, -3.75, 0); B[12].rotation.set(Math.sin(T * 1.5) * .14, 0, Math.sin(T * 1.2) * .16);
      for (const [i, s] of [[4, -1], [5, 1]]) { B[i].position.set(s * 6.4, y - 1.2 + Math.sin(T * 1.4 + s) * .4, 1.6).lerp(_gy.set(s * 5.2, y + 4.6, 1), o.up).lerp(_gy.set(s * 8.2, y + .6, .6), o.open).lerp(_gy.set(s * 2.2, 2.2 - e.alt / 1.45, 7.4), o.hit).lerp(_gy.set(s * 6.6, 3, 2.5), o.low); B[i].rotation.set(-.25 - o.up * 2.3 + o.hit * .4 - o.low * .9, 0, s * (.2 + o.open * .75 - o.up * .2)); }
      for (let i = 0; i < 6; i++) { const a = T * (.45 + o.howl * 2.2) + i * 1.047, r = 7.4 + o.open * 1.6 - o.low * 1.8; B[6 + i].position.set(Math.sin(a) * r, lerp(y + 2.4 + Math.sin(T * 1.5 + i * 2) * 1.2, 1.1 - e.alt * .5, o.low), Math.cos(a) * r); B[6 + i].rotation.set(Math.sin(T * 2 + i) * .12, a, Math.cos(T * 1.7 + i) * .12); }
    },
    hits: [[0, 0, 1.6, 0, 3.7], [1, 0, -1.6, 0, 3], [0, 0, 4.8, 0, 2], [4, 0, -.6, .1, 1.5], [5, 0, -.6, .1, 1.5], [3, 0, -.4, 2.6, 1.1], [13, 0, .1, 2.2, 1.7, 1]], weak: 13, wk: [0, .1, 2.2], cores: [[4, 0, 1.6, .6], [0, 0, 6.9, .6], [5, 0, 1.6, .6]],
    atk: {
      ...HUDDLE,
      // 両手で叩く。左右、それから真ん中
      clap: { d: 3.4, w: () => 2.6, go(e) { const a = e.aimA(.3), q = e.lead(.3, 0), s = Math.cos(a), c = -Math.sin(a); e.want = a; e.po2.up = 1; for (const k of [-1, 1]) Haz.circle(q.x + s * k * 5.2, q.z + c * k * 5.2, 4.8, 1.2, e.dm(28), o => { e.po2.up = 0; e.po2.hit = 1; if (k > 0) e.quake(o, 1); }); e.q(1.25, () => Haz.circle(q.x, q.z, 5.4, .95, e.dm(30), o => { e.quake(o, 1.2); Haz.ring(o.x, o.z, 22, 13, e.dm(15)); })); e.q(2.7, () => { e.po2.hit = 0; }); } },
      // 火の粉を、全員へ扇に吐く
      breath: { d: 3, w: () => 2.3, go(e) { e.po2.open = 1; const n = e.phs ? 5 : 4; for (let i = 0; i < n; i++) e.q(.6 + i * .42, () => { const a = e.at(e.bones[13], 0, 0, 1.6); e.all(P => { const m = 3 + (i % 2); for (let k = 0; k < m; k++) Haz.orb(a, new V3(P.p.x - a.x, P.p.y + 1 - a.y, P.p.z - a.z).normalize().applyAxisAngle(UP2, (k - (m - 1) / 2) * .2).multiplyScalar(13), e.dm(13)); }); Sound.play('ping', { vol: .5, pos: e.p, ref: 20, rate: .5 }); }); e.q(2.8, () => { e.po2.open = 0; }); } },
      // 十文字の灯りが、回りながら広がる
      wheel: { d: 4.2, w: () => 2.2, go(e) { e.po2.howl = 1; const n = e.phs ? 4 : 3, a0 = e.aimA(0); for (let k = 0; k < n; k++) e.q(.2 + k * .85, () => { const x = e.p.x, z = e.p.z; for (let i = 0; i < 4; i++) { const a = a0 + k * .3927 + i * Math.PI / 2; Haz.lane(x, z, a, 40, 4.2, 1.15, e.dm(23), () => Haz.beam(new V3(x, 1, z), new V3(x + Math.sin(a) * 40, .8, z + Math.cos(a) * 40), 1.3, .34)); } e.q(1.15, () => { G.shake(.25); Sound.play('sniper', { vol: .6, rate: .6 }); }); }); e.q(n * .85 + .5, () => { e.po2.howl = 0; }); } },
      // 小さな提灯が、足もとへ落ちてくる
      drop: { d: 3.4, w: () => 2.1, go(e) { e.po2.up = .8; e.po2.howl = .5; const n = e.phs ? 6 : 4; for (let i = 0; i < n; i++) e.q(.2 + i * .36, () => e.all(P => { const q = e.near(P, .7, i % 3 ? 3.2 : .2); Haz.circle(q.x, q.z, 2.8, 1.1, e.dm(21), o => { Haz.beam(new V3(o.x, 18, o.z), new V3(o.x, 0, o.z), .9, .32); e.quake(o, .35); }); })); e.q(3, () => { e.po2.up = e.po2.howl = 0; }); } },
      petal: { d: 4, ph: 1, w: () => 1.8, go(e) { e.po2.open = .8; for (let i = 0; i < 20; i++) e.q(.4 + i * .15, () => { for (let k = 0; k < 4; k++) { const a = i * .21 + k * 1.5708; Haz.orb(new V3(e.p.x + Math.sin(a) * 3, 1.05, e.p.z + Math.cos(a) * 3), new V3(Math.sin(a) * 8.5, 0, Math.cos(a) * 8.5), e.dm(12)); } if (i % 4 === 0) Sound.play('ping', { vol: .3, pos: e.p, ref: 20, rate: .5 }); }); e.q(3.6, () => { e.po2.open = 0; }); } },
    },
  },
  // 臨海地区：背中に灯台をのせ、夜の海から空へ上がってきた
  whale: {
    name: '夜鯨', en: 'NIGHT WHALE', raid: 1, size: 1.5, hp: 53000, R: 3.6, dm: 1, ph: [.68, .34], cd: [1.6, 1.25, 1], spd: 5, orb: 13, fly: 5.4, col: [1.2, 2, 3.4], down: .1, face: [3, 6.4, 33],
    geo() {
      const { A, L, end } = tiB(), N = 0x26305e, N2 = 0x33427c, I = 0xa9b4dc, K = 0x141830, Y = 0xe0b050, S = 0x9aa2c0, Z = (P, m = 1) => spin2(P.map(([r, z]) => [r * m, z]), 26).rotateX(Math.PI / 2), r = seeded(41);
      // 胴は3つに分け、つなぎ目を重ねる。上は夜の色、腹は白い
      const hull = (b, P, dy = -.24) => { A(b, Z(P), null, N, KD.leather); A(b, Z(P, .965), xf(0, dy, 0), I, KD.leather); }; hull(0, [[2.5, 4.4], [2.95, 2.8], [3.15, .6], [3.05, -1.6], [2.75, -3.6]]); hull(3, [[2.6, 1.6], [2.72, 0], [2.35, -2], [1.8, -4]], -.22); hull(4, [[1.7, 1.6], [1.75, 0], [1.2, -2.2], [.62, -4.4], [.3, -5]], -.16);
      A(1, spin2([[.02, 6.2], [.9, 6], [1.75, 5], [2.4, 3.2], [2.72, 1.2], [2.6, -.6]], 26).rotateX(Math.PI / 2), xf(0, .1, 0, 0, 0, 0, 1, .86, 1), N, KD.leather); A(1, rbox(4.1, .5, 4.6, .2), xf(0, -.55, 1.8, .03), K); for (let i = 0; i < 13; i++) { const a = (i - 6) * .22; A(1, flat([[-.16, 0], [.16, 0], [.1, -1], [-.1, -1]], .05, .01), xf(Math.sin(a) * 2.15, -.7, 1.1 + Math.cos(a) * 3.7, .1, a, 0), 0xe8d8a8); } // 上あごと、ひげ
      A(2, spin2([[.02, 6], [1, 5.7], [1.95, 4.6], [2.5, 2.6], [2.7, .4], [2.5, -.8]], 26, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), xf(0, 0, 0, 0, 0, 0, 1, .92, 1), I, KD.leather); for (let i = -4; i < 5; i++) A(2, limb([i * .46, -1.95 + Math.abs(i) * .24, 3.6 - Math.abs(i) * .2], [i * .56, -2.45 + Math.abs(i) * .16, -.6], .07, .09, 5), null, S);
      for (let i = -4; i < 5; i++) A(0, limb([i * .56, -2.98 + i * i * .06, 3.4], [i * .5, -3.18 + i * i * .06, -2.6], .09, .06, 5), null, S);
      // 目、額の結晶、ほくろのような星
      for (const s of [-1, 1]) { A(1, new THREE.SphereGeometry(.44, 14, 10), xf(s * 2.38, .3, 2.3, 0, 0, 0, .6, 1, 1), K, KD.gloss); L(1, new THREE.SphereGeometry(.24, 12, 9), xf(s * 2.6, .34, 2.45, 0, 0, 0, .6, 1, 1), 0xa0e8ff); A(1, limb([s * 2.3, .95, 1.6], [s * 2.35, .95, 3.2], .14, .08, 6), null, N2); } L(13, new THREE.OctahedronGeometry(.95), xf(0, 0, 0, 0, 0, 0, .8, 1.5, .8), 0x9ae8ff); A(13, new THREE.TorusGeometry(1.05, .13, 8, 28), xf(0, -.5, 0, Math.PI / 2), Y);
      const star = (b, R, z0, z1, n, up = 0) => { for (let i = 0; i < n; i++) { const a = (r() - .5) * 2.3, z = lerp(z0, z1, r()), q = R(z) + .02; L(b, new THREE.OctahedronGeometry(.07 + r() * .11), xf(Math.sin(a) * q, Math.cos(a) * q + up, z), i % 4 ? 0xbfe4ff : 0xffe8a0); } }; star(0, z => 3.1 - Math.abs(z) * .1, -3, 3.4, 26); star(3, z => 2.6 + z * .16, -3, 1, 16); star(4, z => 1.6 + z * .24, -3.6, 1, 10); star(1, z => 2.3 - Math.max(0, z - 1.5) * .28, 0, 4.4, 14, .02);
      for (const [b, P] of [[0, [[-1.6, 2.4], [-.7, .8], [.6, .3], [1.5, -1.4], [.9, -2.6]]], [3, [[1.1, .8], [.2, -.6], [-.9, -1.6], [-.3, -3]]]]) for (let i = 1; i < P.length; i++) { const p = ([x, z]) => { const R = b ? 2.62 + z * .16 : 3.13 - Math.abs(z) * .08; return [x, Math.sqrt(Math.max(0, R * R - x * x)) + .03, z]; }; L(b, limb(p(P[i - 1]), p(P[i]), .025, .025, 4), null, 0x7ab8f0); } // 背中の星座
      // 灯台のある小さな島
      A(8, spin2([[0, .5], [1.3, .45], [1.9, .1], [1.7, -.5], [.6, -.9]], 14), null, 0x5a6a58, KD.cloth); for (let i = 0; i < 7; i++) A(8, rbox(.6, .5, .6, .1), xf(Math.sin(i * .9) * 1.5, .25, Math.cos(i * .9) * 1.5, i, i, 0), 0x6a6a80); for (let i = 0; i < 4; i++) A(8, Cyl(.6 - i * .06, .66 - i * .06, .85, 18), xf(0, .8 + i * .85, 0), i % 2 ? 0xc84048 : 0xf0ece4); A(8, Cyl(.72, .6, .14, 18), xf(0, 3.85, 0), K); L(8, Cyl(.34, .34, .66, 14), xf(0, 4.25, 0), 0xfff0a0); for (let i = 0; i < 6; i++) A(8, limb([Math.sin(i * 1.047) * .42, 3.9, Math.cos(i * 1.047) * .42], [Math.sin(i * 1.047) * .42, 4.62, Math.cos(i * 1.047) * .42], .03, .03, 4), null, K); A(8, new THREE.ConeGeometry(.62, .55, 18), xf(0, 4.88, 0), 0xc84048); A(8, new THREE.ConeGeometry(.5, 1.5, 6), xf(-1.1, 1.1, .5), 0x2e5a4a, KD.cloth); A(8, new THREE.ConeGeometry(.4, 1.1, 6), xf(1, .95, -.7), 0x3a6a54, KD.cloth);
      A(3, flat([[-.9, 0], [.8, 0], [-.5, 1.3], [-1, 1.2]], .18, .05), xf(0, 2.2, -2.2, 0, -Math.PI / 2, 0), N2, KD.leather);
      // 胸びれと尾
      for (const [b, s] of [[6, -1], [7, 1]]) { A(b, flat([[0, -.7], [2.2, -1.1], [4.6, -2.6], [5.9, -4.6], [5.2, -4.3], [3, -3], [1, -1.9], [0, -1.6]].map(([x, z]) => [x * s, z + 1.1]), .26, .08), xf(0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 1), N2, KD.leather); for (let i = 0; i < 4; i++) L(b, new THREE.OctahedronGeometry(.12), xf(s * (1.2 + i * 1.2), .2, -.2 - i * .75), 0xbfe4ff); }
      for (const s of [-1, 1]) A(5, flat([[0, .4], [1.6, .3], [3.9, -1.5], [4.3, -2.6], [2.8, -1.9], [1.2, -1.5], [0, -1.1]].map(([x, z]) => [x * s, z]), .24, .08), xf(0, 0, 0, Math.PI / 2), N2, KD.leather); L(5, new THREE.OctahedronGeometry(.16), xf(-2.6, .2, -1.1), 0xffe8a0); L(5, new THREE.OctahedronGeometry(.16), xf(2.6, .2, -1.1), 0xffe8a0);
      // 引きずってきた浮標の灯り
      for (let b = 9; b < 13; b++) { A(b, Cyl(.42, .3, .5, 12), xf(0, -.3, 0), b % 2 ? 0xd85040 : Y); A(b, new THREE.TorusGeometry(.42, .1, 6, 16).rotateX(Math.PI / 2), xf(0, -.05, 0), I); L(b, new THREE.SphereGeometry(.26, 12, 9), xf(0, .4, 0), 0xffe0a0); for (let i = 0; i < 3; i++) A(b, limb([Math.sin(i * 2.094) * .32, 0, Math.cos(i * 2.094) * .32], [0, .85, 0], .03, .03, 4), null, K); } return end();
    },
    rig(e, B) { e.mesh.add(B[0], ...B.slice(9, 13)); B[0].add(B[1], B[2], B[3], B[6], B[7], B[8]); B[3].add(B[4]); B[4].add(B[5]); B[1].add(B[13]); },
    pose(e, B) {
      const o = e.po, T = G.time, w = Math.sin(T * 1.1), y = 3.6 + Math.sin(T * .7) * .4 - o.low * .3; B[0].position.set(0, y, 0); B[0].rotation.set(o.hit * .5 - o.up * .42 + w * .03, 0, clamp(-e.look, -.4, .4) * .5 + o.low * .3); const m = Math.max(o.open, o.howl) * .5 + o.low * .3; B[1].position.set(0, .1, 3.6); B[1].rotation.set(-m * .45 + Math.sin(T * .9) * .02, clamp(e.look, -.3, .3), 0); B[2].position.set(0, -.3, 3.6); B[2].rotation.set(m * .62 + .03, clamp(e.look, -.3, .3), 0); B[3].position.set(0, 0, -3.6); B[3].rotation.set(Math.sin(T * 1.1 - .7) * .12 - o.up * .15, Math.sin(T * .6) * .1, 0); B[4].position.set(0, 0, -4); B[4].rotation.set(Math.sin(T * 1.1 - 1.4) * .2, Math.sin(T * .6 - .6) * .14, 0); B[5].position.set(0, 0, -4.6); B[5].rotation.set(Math.sin(T * 1.1 - 2.1) * .34, 0, 0);
      for (const [i, s] of [[6, -1], [7, 1]]) { B[i].position.set(s * 2.5, -1.2, 1.4); B[i].rotation.set(0, 0, s * (Math.sin(T * 1.1 - .4) * .24 - .12 + o.up * .5 - o.hit * .4 - o.low * .1)); } B[8].position.set(0, 3.05, .3); B[8].rotation.set(-w * .03, T * .0, 0); B[13].position.set(0, 2.5, 3.6); B[13].rotation.set(.7, T * 1.2, 0); B[13].scale.setScalar(1 + Math.sin(T * 4) * .06 + o.low * .4);
      for (let i = 0; i < 4; i++) { const a = T * .3 + i * 1.5708, R = 7 + Math.sin(T * .5 + i) * .8; B[9 + i].position.set(Math.sin(a) * R, y - 1 + Math.sin(T * 1.3 + i * 1.7) * 1.2, Math.cos(a) * R - 2); B[9 + i].rotation.set(Math.sin(T * 1.4 + i) * .2, a, Math.cos(T * 1.2 + i) * .2); }
    },
    hits: [[0, 0, 0, 1.4, 3], [0, 0, 0, -2, 2.9], [1, 0, 0, 2.6, 2.3], [2, 0, -.8, 2.4, 2], [3, 0, 0, -1.2, 2.4], [4, 0, 0, -1, 1.7], [8, 0, 2.4, 0, .9], [13, 0, 0, 0, 1.55, 1]], weak: 13, wk: [0, 0, 0], cores: [[6, -3, .5, -.6], [2, 0, -3.1, 3.2], [7, 3, .5, -.6]],
    atk: {
      ...HUDDLE,
      // 真上から体ごと落ちてくる。そのあとしばらく低い
      fall: { d: 6, w: () => 2.4, go(e) { const P = pick(e.men()) || G.player; e.alt2 = 15; e.po2.up = 1; e.q(.9, () => { const q = e.near(P, .5, 0), c = e.home0, l = Math.hypot(q.x - c.x, q.z - c.z), k = Math.min(1, 24 / (l || 1)), x = c.x + (q.x - c.x) * k, z = c.z + (q.z - c.z) * k; e.glide = { x: e.p.x, z: e.p.z, X: x, Z: z, t: 0, T: 1.6 }; Haz.circle(x, z, 9.5, 1.8, e.dm(38), o => { e.alt2 = .4; e.alt = 2.5; e.po2.up = 0; e.quake(o, 1.7); Haz.ring(o.x, o.z, 28, 14, e.dm(17)); }); e.q(1.5, () => { e.alt2 = 0; e.po2.up = 0; e.po2.hit = .4; }); }); e.q(3.3, () => { e.po2.hit = 0; }); e.q(5.8, () => { e.alt2 = null; }); } },
      // 潮の帯が、並んで押し寄せる
      tide: { d: 4, w: () => 2.2, go(e) { e.po2.open = 1; const a = e.aimA(0), c = e.home0, n = e.phs ? 6 : 5; for (let i = 0; i < n; i++) e.q(.2 + i * .42, () => { const s = (i % 2 ? 1 : -1) * (4 + (i >> 1) * 8), x = c.x + Math.cos(a) * s - Math.sin(a) * 34, z = c.z - Math.sin(a) * s - Math.cos(a) * 34; Haz.lane(x, z, a, 68, 7, 1.3, e.dm(24), o => { Haz.beam(new V3(o.x, .5, o.z), new V3(o.x + Math.sin(a) * 68, .5, o.z + Math.cos(a) * 68), 1.6, .4); G.shake(.2); Sound.play('sand', { vol: .8, rate: .6 }); }); }); e.q(3.4, () => { e.po2.open = 0; }); } },
      // 星を降らせる
      stars: { d: 3.4, w: () => 2.3, go(e) { e.po2.howl = 1; Sound.play('rise', { vol: .6, pos: e.p, ref: 24, rate: .6 }); const n = e.phs ? 6 : 4; for (let i = 0; i < n; i++) e.q(.3 + i * .36, () => e.all(P => { const q = e.near(P, .7, i % 3 ? 3.4 : .2); Haz.circle(q.x, q.z, 2.8, 1.1, e.dm(21), o => { Haz.beam(new V3(o.x + 5, 22, o.z - 5), new V3(o.x, 0, o.z), .8, .34); e.quake(o, .35); }); })); e.q(3, () => { e.po2.howl = 0; }); } },
      // 歌。輪になった光が、すき間を残して広がる
      song: { d: 3.8, w: () => 2, go(e) { e.po2.howl = 1; Sound.play('down', { vol: .7, rate: .6 }); const n = e.phs ? 5 : 3; for (let i = 0; i < n; i++) e.q(.8 + i * .55, () => { const m = 26, gap = rand(m) | 0, o = i * .12; for (let k = 0; k < m; k++) { if ((k - gap + m) % m < 4) continue; const a = k / m * 6.283 + o; Haz.orb(new V3(e.p.x + Math.sin(a) * 2, 1.05, e.p.z + Math.cos(a) * 2), new V3(Math.sin(a) * 9, 0, Math.cos(a) * 9), e.dm(13)); } Post.shock(e.chestP, 6, .8, .25); }); e.q(3.4, () => { e.po2.howl = 0; }); } },
      // 灯台の光が、3人を1人ずつ照らす
      light: { d: 3.4, w: () => 2, go(e) { e.po2.open = .5; const n = e.phs ? 2 : 1; for (let r = 0; r <= n; r++) e.q(.2 + r * .8, () => { const s = e.at(e.bones[8], 0, 4.2, 0); e.all(P => { const q = e.near(P, .35, .2), a = Math.atan2(q.x - e.p.x, q.z - e.p.z), x = e.p.x, z = e.p.z; Haz.lane(x, z, a, 42, 3, 1.05, e.dm(22), () => { Haz.beam(s, new V3(x + Math.sin(a) * 42, .3, z + Math.cos(a) * 42), .8, .34); }); }); e.q(1.05, () => { G.shake(.2); Sound.play('sniper', { vol: .6, rate: .7 }); }); }); e.q(3, () => { e.po2.open = 0; }); } },
    },
  },
});
// もぐるのは、仕掛けの最中でないとき
const e0dive = () => Raid.gim ? 0 : 1.7;

class Giant extends Titan {
  constructor(id) {
    super(id); this.raid = 1; const D = this.D, c = new V3(); // 体が大きいので、爆風の距離は体の表面から測る
    this.chestP.distanceTo = p => { let m = 1e9; for (const [b, x, y, z, r] of D.hits) m = Math.min(m, c.set(x, y, z).applyMatrix4(this.bones[b].matrixWorld).distanceTo(p) - r); return Math.max(0, m); };
  }
  spawn(x, z, lv, o) { super.spawn(x, z, lv, o); this.home0 = { x, z }; this.orbA = rand(6.283); this.glide = null; this.aimT = 0; if (this.D.bur) this.po.crouch = this.po2.crouch = 1; }
  // 戦っている全員に、同じことをする。P: その人
  all(f) { Duo.each((P, hurt, i) => { if (P.hp > 0 || i) f(P, i); }); }
  men() { const L = []; this.all(P => L.push(P)); return L; }
  near(P, t, r) { const a = rand(6.283), l = Math.sqrt(Math.random()) * r; return { x: P.p.x + P.v.x * t * .7 + Math.sin(a) * l, z: P.p.z + P.v.z * t * .7 + Math.cos(a) * l }; }
  dm(n) { return n * this.D.dm * Raid.dm; }
  // 出てこられる広さがあるか
  roomy(x, z) { const c = this.home0; return Math.hypot(x - c.x, z - c.z) < 26 && this.fits(x, z, 2.4); }
  step(x, z) { if (!this.D.fly) return super.step(x, z); this.p.x += x; this.p.z += z; return true; } // 空を飛ぶので、建物では止まらない
  update(dt) {
    if (!this.root.visible) return; if (!this.alive) return this.dying(dt); if (this.downT > 0 && this.hp / this.maxHp < this.D.ph[this.phs]) { this.downT = 0; this.po2.low = 0; } super.update(dt); if (this.D.bur && this.state === 'enter') { this.y = 0; this.po2.crouch = this.enter > .9 ? 0 : 1; this.pose(); }
    if (this.glide) { const q = this.glide; q.t += dt; const k = smooth(0, 1, Math.min(1, q.t / q.T)); this.p.x = lerp(q.x, q.X, k); this.p.z = lerp(q.z, q.Z, k); if (q.t >= q.T || this.downT > 0) this.glide = null; }
  }
  act(dt, dist, to) {
    const D = this.D; this.busy = Math.max(0, (this.busy || 0) - dt); this.mv = null; if (this.hold > 0) { this.hold -= dt; return; } if (this.busy > 0) return;
    if (D.spd) { this.orbA += dt * D.spd / D.orb * .5; const c = this.home0, x = c.x + Math.sin(this.orbA) * D.orb - this.p.x, z = c.z + Math.cos(this.orbA) * D.orb - this.p.z, l = Math.hypot(x, z) || 1, v = Math.min(D.spd, l); this.mv = { x: x / l * v, z: z / l * v }; }
    if ((this.cool -= dt) > 0 || Raid.gim === 3 || !this.men().length) return; const L = Object.entries(D.atk).filter(([k, a]) => k !== this.last && (a.ph || 0) <= this.phs).map(([k, a]) => [k, a, a.w(dist)]).filter(a => a[2] > 0); let r = Math.random() * L.reduce((s, a) => s + a[2], 0); const q = L.find(a => (r -= a[2]) <= 0) || L[0];
    this.last = q[0]; this.busy = q[1].d; this.cool = D.cd[this.phs] * rand(.8, 1.2) * (Raid.gim ? 1.7 : 1) * Raid.hurry; this.want = to; this.mv = null; q[1].go(this);
  }
  // 節目では、体力がそこで止まる。仕掛けを飛ばして倒すことはできない
  take(n, part) { const k = super.take(n * (part === 'head' ? Raid.bare : 1), part), f = this.D.ph[this.phs]; return f === undefined ? k : Math.min(k, Math.max(0, this.hp - this.maxHp * f + 1)); }
  shift() { super.shift(); this.glide = null; this.alt2 = null; Raid.trial(this.phs); }
  // 3人で撃つので、体勢は崩れにくい
  poise(n) { super.poise(n * .5); }
  topple(t = 6) { super.topple(t); this.glide = null; }
  pose() {
    super.pose(); const i = Raid.gim === 2 && this.alive ? Raid.slot(Coop.no) : -1; if (i >= 0 && Raid.job.cp[i] > 0) { Raid.core(this, i, this.headP); this.hipP.copy(this.headP); this.eye.copy(this.headP); }
  }
  hit(o, d, max) {
    if (this.D.bur && this.po.crouch > .55) return null; const h = super.hit(o, d, max); if (Raid.gim !== 2) return h; const J = Raid.job, c = this._k ||= new V3(); let t = h ? h.t + 7 : max, part = null; if (!this.alive || this.state === 'enter') return h;
    for (let i = 0; i < 3; i++) { if (!(J.cp[i] > 0)) continue; Raid.core(this, i, c); const X = o.x - c.x, Y = o.y - c.y, Z = o.z - c.z, q = X * d.x + Y * d.y + Z * d.z, s = q * q - (X * X + Y * Y + Z * Z - 2); if (s < 0) continue; const u = -q - Math.sqrt(s); if (u > 0 && u < t && u < max) { t = u; part = 'c' + i; } } return part ? { t, part } : h;
  }
  // 体のあちこちで爆発してから消える
  dying(dt) { if (this.root.visible && this.dieT < 3 && (this.bm2 = (this.bm2 || 0) - dt) < 0) { this.bm2 = rand(.1, .2); const [b, x, y, z, r] = pick(this.D.hits), q = this.at(this.bones[b], x + rand(-r, r) * .7, y + rand(-r, r) * .7, z + rand(-r, r) * .7); if (q.y > 0) { FX.explode(q, true); FX.pops.add(q, POP.ring, 4, .4, this.D.col, { ring: 1 }); } } super.dying(dt); }
}
CRY.train = 'まもなく、終点です。お降りの方は、いません'; CRY.lantern = '百の夜を照らした。もう、眠らせてくれない'; CRY.whale = '沖の灯台が、ひとつ足りない';
