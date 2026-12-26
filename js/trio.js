// 3人用の依頼：3人が別々の持ち場に立たないと進まない。仕組みは pair.js と同じで、親が進めて、子はそれを写す
// tri: 3つの灯を同時にともす。fort: 3つの発電機を手分けして守る。shell: 3つの装置を同時に止めて、大物の殻を割る
const J3 = { tri: '三つの灯', fort: '三方の守り', shell: '三重の殻' };
Object.assign(JOBS, {
  tri: { name: J3.tri, tab: 'trio', mul: 4, cls: 'rush', pay: 1150, up: 130, n: 0, max: 5, text: d => `${d}の消えた灯台を、もう一度ともす。離れた3つの輪に、3人が同時に立つ。それを3回。`, goal: '3つの輪に同時に立つ' },
  fort: { name: J3.fort, tab: 'trio', mul: 4, cls: 'survive', pay: 1250, up: 130, n: 0, max: 6, text: d => `停電した${d}で、3つの発電機を90秒守る。1つでも止まれば失敗。ひとり1か所、危ない所へは助けに。`, goal: '3つの発電機を90秒守る' },
  shell: { name: J3.shell, tab: 'trio', mul: 4, cls: 'boss', pay: 1500, up: 150, n: 0, max: 4, text: d => `${d}に、弾の通らない殻をまとった大物。離れた3つの装置を同時に止めると、しばらく殻が消える。`, goal: '殻を割って、大物を倒す' },
});
TABS.splice(TABS.findIndex(t => t[0] === 'pair') + 1, 0, ['trio', '3人']);
Object.assign(MINATO.kind, {
  tri: ['三か所、同時です。……三人そろう日を、ずっと待っていた依頼なんですよ。', '輪が光ったら、動かないで。最後のひとりを、待ってあげてください。', '灯りがともると、向こうも気づきます。来ますよ。'],
  fort: ['発電機は三つ、あなたたちも三人。数は、合っています。', '離れると直りません。そばに立っているだけで、少しずつ持ち直します。', '自分の所が静かなら、隣を見てあげて。'],
  shell: ['sad|撃っても通らないそうです。先に、まわりの装置を止めてください。', '装置は少しすると動き出します。三人の息が合えば、間に合います。', 'smile|割れたら遠慮はいりません。三人ぶん、どうぞ。'],
});
// 殻をまとった大物
const SHELLS = [{ name: '三枚殻のゴウラ', geo: 15, hp: 2300, burst: 7, dmg: 1, type: 'heavy' }, { name: '硝子のセツ', geo: 13, hp: 2000, burst: 3, dmg: 1.1, type: 'shade' }];
const TRIOT = { lamp: 6, hold: 90, stop: 1.6, keep: 6, open: 18, reach: 2.1 }; // 秒と、輪の広さ
const TRIOC = ['黄色', '水色', '桃色'];
const Trio = {
  gens: [], sh: null,
  // 現場のまわりに、互いに離れた3か所を選ぶ。lo: 互いの距離の下限、hi: 上限、R: 中心からの距離、not: 避ける場所
  three(j, lo, hi, R = 34, not = []) {
    let best = null, bs = 1e9; for (let i = 0; i < 70 && bs > 0; i++) {
      const L = []; for (let k = 0; k < 14 && L.length < 3; k++) { const q = World.pos(World.around(j.x, j.z, R)); if (Arena.has(q, 5) && L.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 9) && not.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 7)) L.push(q); } if (L.length < 3) continue;
      let s = 0; for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const l = Math.hypot(L[a].x - L[b].x, L[a].z - L[b].z); s += Math.max(0, lo - l, l - hi); } if (s < bs) { bs = s; best = L; }
    } return best;
  },
  // 3か所のそれぞれに、人が立っているか
  held(q) { const M = Pair.men(); return q.map(p => +M.some(m => Math.abs(m.p.y) < 1.2 && Math.hypot(m.p.x - p.x, m.p.z - p.z) < TRIOT.reach)); },
  start(j, n, r) { Pair.begin(j, n, r); },

  // ---- 三つの灯：親 ----
  tri(j, dt, D, mine) {
    if (j.stage === 'go') {
      if (D > 70) return; this.start(j, 4, 14); const P = []; for (let n = 0; n < 3; n++) { const L = this.three(j, 16, 36, 34, P); if (!L) return Roam.fail('灯台が見つからなかった'); P.push(...L); } Object.assign(j, { pts: P, got: 0, need: 3, k: 0, m: [0, 0, 0] }); return Pair.now();
    }
    const m = this.held(j.pts.slice(j.got * 3, j.got * 3 + 3)), all = m.every(Boolean); if (m.join() !== j.m.join()) { j.m = m; Pair.now(); } if (m.some(Boolean) && j.w !== j.got) { j.w = j.got; Pair.wave(j, 4 + j.got); }
    j.k = clamp(j.k + (all ? dt / TRIOT.lamp : -dt * .06), 0, 1); if (j.k >= 1) { j.k = 0; j.m = [0, 0, 0]; j.got++; Sound.play('coin', { vol: .6 }); if (j.got >= 3) return Roam.done(); Pair.now(); G.banner(`灯がともった ${j.got}/3`, '次の3か所へ'); }
    Quest.fill(Roam, j, mine, 5 + (j.got > 1), 30); Pair.lost(j, dt, D);
  },

  // ---- 三方の守り：親 ----
  fort(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 70) return; this.start(j, 0, 14); const L = this.three(j, 20, 38, 28); if (!L) return R.fail('発電機が見つからなかった'); Object.assign(j, { pts: L, hp3: [100, 100, 100], k: 0, pre3: 8, n3: 0 }); G.banner('持ち場につけ', 'ひとり1か所、発電機のそばへ'); return Pair.now(); }
    if (j.pre3 > 0) { if ((j.pre3 -= dt) <= 0) { Pair.now(); R.spT = 0; G.banner('来るぞ!!', `${TRIOT.hold}秒守れ`); Sound.play('down', { vol: .6 }); } return; }
    j.k = Math.min(1, j.k + dt / TRIOT.hold); const max = Math.min(7, 3 + (j.k > .2) + (j.k > .45) + (j.k > .7)); if (mine.length < max && (R.spT -= dt) < 0) { R.spT = rand(1.4, 2.8); const i = j.n3++ % 3, q = j.pts[i], e = R.tag(R.foe(q, 25)); if (e) e.home = { x: q.x, z: q.z, r: 0 }; }
    const M = Pair.men(); j.pts.forEach((q, i) => {
      const n = mine.filter(e => e.alive && Math.hypot(e.p.x - q.x, e.p.z - q.z) < 11).length, on = M.some(m => Math.hypot(m.p.x - q.x, m.p.z - q.z) < 5), was = j.hp3[i]; j.hp3[i] = clamp(was + dt * (n ? -1.5 * Math.min(3, n) * (on ? .5 : 1) : on ? 5 : 0), 0, 100);
      if (was >= 40 && j.hp3[i] < 40) G.feed(`${TRIOC[i]}の発電機があぶない`); }); if (j.hp3.some(h => h <= 0)) { const i = j.hp3.findIndex(h => h <= 0); return R.fail(`${TRIOC[i]}の発電機が止まった`); } if (j.k >= 1) return R.done(); Pair.lost(j, dt, D);
  },

  // ---- 三重の殻：親 ----
  shell(j, dt, D, mine) {
    const R = Roam, b = G.bossE; if (j.stage === 'go') { if (D > 70) return; this.start(j, 3, 12); const L = this.three(j, 20, 36, 28, [j]); if (!L) return R.fail('装置が見つからなかった'); if (!R.tag(R.foe(j, 3, true, j.boss))) return R.fail('大物は現れなかった'); Object.assign(j, { pts: L, m: [0, 0, 0], h3: [0, 0, 0], c3: [0, 0, 0], bar: 1, cut3: 0, open: 0 }); b.bar = 1; return Pair.now(); }
    if (!b.alive) return R.done(); b.home = { x: j.x, z: j.z, r: 14 };
    if (j.bar) {
      const m = this.held(j.pts); j.pts.forEach((q, i) => { if (j.c3[i] > 0 && !m[i]) j.c3[i] = Math.max(0, j.c3[i] - dt); else if (m[i]) { j.h3[i] = Math.min(1, j.h3[i] + dt / TRIOT.stop); if (j.h3[i] >= 1) { if (!(j.c3[i] > 0)) { Sound.play('blip', { vol: .7, rate: .8 }); Pair.now(); } j.c3[i] = TRIOT.keep; } } if (!m[i] && !(j.c3[i] > 0)) j.h3[i] = Math.max(0, j.h3[i] - dt); }); if (m.join() !== j.m.join()) { j.m = m; Pair.now(); }
      if (m.some(Boolean) && j.w !== j.cut3) { j.w = j.cut3; Pair.wave(j, 3); } if (j.c3.every(c => c > 0)) { j.bar = b.bar = 0; j.open = TRIOT.open; Pair.now(); G.banner('殻が割れた!!', `${TRIOT.open}秒のうちに撃て`); Sound.play('stone', { vol: 1 }); Sound.play('rare', { vol: .4 }); }
    } else { const low = b.hp / b.maxHp < [2 / 3, 1 / 3, -1][j.cut3]; if ((j.open -= dt) <= 0 || low) { if (low) j.cut3++; Object.assign(j, { bar: 1, m: [0, 0, 0], h3: [0, 0, 0], c3: [0, 0, 0], w: -1 }); b.bar = 1; Pair.now(); G.banner('殻が戻った', '3つの装置をもう一度'); Sound.play('gate', { vol: .8 }); } }
    Quest.fill(R, j, mine, 5, 26); Pair.lost(j, dt, D);
  },
  // 殻に当たった弾。体力は減らない
  guard(e, n) { if (Duo.by) return; Dmg.hit(e, n, { guard: true }); e.shown = 2; e.kick = Math.max(e.kick, .3); if (e.calm) Roam.alert(e.p, 30); if (!(this.sayT > G.time)) { this.sayT = G.time + 6; G.feed('弾が通らない。先に3つの装置を止める'); } },

  // ---- 子へ写す ----
  pack(j) { const n = v => coRnd(v || 0); if (j.stage !== 'on' || !j.pts) return null; const P = j.pts.flatMap(p => [p.x, p.z]); return j.kind === 'tri' ? [...j.m, n(j.k), ...P] : j.kind === 'fort' ? [n(j.k), n(j.pre3), ...j.hp3.map(n), ...P] : [...j.m, j.bar, n(j.open), ...j.h3.map(n), ...j.c3.map(n), ...P]; },
  read(j, e, was) {
    if (!Array.isArray(e)) { j.stage = 'go'; return; } const n = (i, b = 1) => coNum(e[i], 0, b), three = i => [n(i), n(i + 1), n(i + 2)], P = (i, k) => Array.from({ length: k }, (_, q) => ({ x: coNum(e[i + q * 2], CITY.x0, CITY.x1), z: coNum(e[i + 1 + q * 2], CITY.z0, CITY.z1) }));
    if (j.kind === 'tri') { j.m = three(0); j.k = n(3); j.got = clamp(j.got | 0, 0, 2); j.pts = P(4, 9); }
    if (j.kind === 'fort') { j.k = n(0); j.pre3 = n(1, 9); j.hp3 = [n(2, 100), n(3, 100), n(4, 100)]; j.pts = P(5, 3); }
    if (j.kind === 'shell') { const b = j.bar; j.m = three(0); j.bar = n(3); j.open = n(4, 99); j.h3 = three(5); j.c3 = [n(8, 9), n(9, 9), n(10, 9)]; j.pts = P(11, 3); G.bossE.bar = j.bar; if (b && !j.bar) Sound.play('stone', { vol: 1 }); }
    if (j.stage === 'on' && was !== 'on') { Arena.clear(); Roam.ring(); }
  },

  // ---- 見た目 ----
  // 発電機。帯の色で持ち場を、上の棒で残りの力を示す
  gen(i) {
    return this.gens[i] ||= (() => { const b = new Builder(), g = new THREE.Group(), c = VAULT.C[i]; b.add('m', rbox(1.7, .18, 1.1, .03), xf(0, .09, 0), 0x2c2a38); b.add('m', rbox(1.4, .8, .8, .05), xf(0, .58, 0), 0x6a6478); b.add('m', CylZ(.34, .34, .9, 24), xf(-.28, .6, 0), 0x8c869c); b.add('m', CylZ(.2, .2, .96, 20), xf(-.28, .6, 0), c); b.add('m', rbox(.42, .5, .9, .03), xf(.42, .6, 0), c); b.add('m', Cyl(.07, .07, .7, 10), xf(.45, 1.2, -.2), 0x3a3648); for (const x of [-.6, .6]) b.add('m', rbox(.08, .5, .9, .02), xf(x, 1.1, 0), 0x3a3648); b.add('m', rbox(1.28, .08, .9, .02), xf(0, 1.36, 0), 0x3a3648);
      g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); g.children[0].castShadow = true; const ring = g.ring = new THREE.Mesh(new THREE.RingGeometry(4.8, 5, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: .7, depthWrite: false })); ring.position.y = .07; const back = new THREE.Mesh(Box(1.7, .2, .05), new THREE.MeshBasicMaterial({ color: 0x15121c })), bar = g.bar = new THREE.Mesh(Box(1.6, .12, .07).translate(.8, 0, 0), new THREE.MeshBasicMaterial({ color: c })), up = g.up = new THREE.Group(); bar.position.x = -.8; up.add(back, bar); up.position.y = 2.1; g.add(ring, up); G.scene.add(g); return g; })();
  },
  // 大物を包む殻。3色の輪と、うすい玉
  husk() {
    return this.sh ||= (() => { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, .8, 1.4), transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); g.rings = VAULT.C.map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.36 + i * .07, .035, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6) })); g.add(m); return m; }); g.ball = s; g.add(s); G.scene.add(g); return g; })();
  },
  tidy() { for (const g of this.gens) g.visible = false; if (this.sh) this.sh.visible = false; if (G.bossE) G.bossE.bar = 0; $('bossbar').classList.remove('bar3'); },
  tick(j, on, dt) {
    const t = G.time, pr = k => { $('prog').hidden = !(k > .01); $('prog').firstElementChild.style.transform = `scaleX(${clamp(k || 0, 0, 1)})`; }; if (!on || !j.pts) { $('bossbar').hidden = true; return pr(0); } const put = (q, i, hot) => { const p = Pair.panel(i); p.visible = true; p.position.set(q.x, 0, q.z); Pair.lit(p, hot, i, t); };
    if (j.kind === 'tri') { for (let i = 0; i < 3; i++) put(j.pts[(j.got || 0) * 3 + i], i, j.m[i]); $('bossbar').hidden = true; return pr(j.k); }
    if (j.kind === 'fort') { if (Duo.guest) { j.pre3 = Math.max(0, j.pre3 - dt); if (!j.pre3) j.k = Math.min(1, j.k + dt / TRIOT.hold); } j.pts.forEach((q, i) => { const g = this.gen(i), h = j.hp3[i]; g.visible = true; g.position.set(q.x, 0, q.z); g.up.lookAt(G.camera.position); g.bar.scale.x = Math.max(.001, h / 100); g.bar.material.color.set(h < 40 ? 0xff3040 : VAULT.C[i]).multiplyScalar(h < 40 ? 1 + Math.sin(t * 9) * .6 : 1.3); }); $('bossbar').hidden = true; return pr(j.pre3 > 0 ? 0 : j.k); }
    const b = G.bossE, s = this.husk(), $b = $('bossbar'), see = b.alive && b.job; s.visible = !!j.bar && see; if (s.visible) { s.position.set(b.p.x, 1.05, b.p.z); s.ball.rotation.y = t * .6; s.rings.forEach((r, i) => { r.visible = !(j.c3[i] > 0); r.rotation.set(t * (.9 + i * .3) + i * 2.1, t * .7 + i, 0); }); } j.pts.forEach((q, i) => put(q, i, j.c3[i] > 0 || !j.bar));
    if (see && !b.calm && !j.cut) { j.cut = 1; Radio.cutin(j.boss.name, Thumb.face(j.boss.geo), '殻がある限り、弾は通らん'); } $b.hidden = !see || b.calm; $b.classList.toggle('bar3', !!j.bar); $('bossname').textContent = `${j.boss?.name || '大物'}${j.bar ? '　殻で守られている' : ''}`; $('bossfill').style.transform = `scaleX(${clamp(b.hp / (b.maxHp || 1), 0, 1)})`; if (Duo.guest && !j.bar) j.open = Math.max(0, j.open - dt); const i = j.pts.findIndex(q => Math.hypot(q.x - G.player.p.x, q.z - G.player.p.z) < TRIOT.reach); pr(!j.bar ? j.open / TRIOT.open : i >= 0 ? j.h3[i] : 0);
  },

  // ---- 画面の案内。[文, 目印]。持ち場は、近い順に1人ずつ割りふる ----
  role(j, L) {
    const P = G.player.p, A = q => Math.hypot(P.x - q.x, P.z - q.z), few = L.length < 2; if (!j.pts) return ['', null];
    if (j.kind === 'tri') { const q = j.pts.slice((j.got || 0) * 3, (j.got || 0) * 3 + 3), n = `灯 ${j.got || 0}/3　`, i = q.findIndex(p => A(p) < TRIOT.reach); if (i >= 0) return [n + (j.m.every(Boolean) ? 'そのまま離れない' : `あと${j.m.filter(v => !v).length}人を待つ`), null]; const k = Pair.share(q, L); return k < 0 ? [n + '輪に立つ人を守る', q[0]] : [few ? '3人そろうのを待つ' : `${n}${TRIOC[k]}の輪に立つ`, q[k]]; }
    if (j.kind === 'fort') { const w = j.hp3.indexOf(Math.min(...j.hp3)), k = Math.max(0, Pair.share(j.pts, L)), help = w !== k && j.hp3[w] < 35 && j.hp3[k] > 70, i = help ? w : k; return [j.pre3 > 0 ? `${TRIOC[k]}の発電機へ　あと${Math.ceil(j.pre3)}秒` : `${TRIOC[i]}を${help ? '助ける' : '守る'}　あと${Math.ceil((1 - j.k) * TRIOT.hold)}秒`, A(j.pts[i]) > 5 ? j.pts[i] : null]; }
    if (!j.bar) return [`いま撃て　あと${Math.ceil(j.open)}秒`, G.bossE.p]; const i = j.pts.findIndex(p => A(p) < TRIOT.reach), left = j.c3.filter(c => !(c > 0)).length; if (i >= 0) return [j.c3[i] > 0 ? `あと${left}か所を待つ` : '装置を止めている', null]; const k = Pair.share(j.pts, L); return k < 0 ? ['装置に立つ人を守る', j.pts[0]] : [few ? '3人そろうのを待つ' : `${TRIOC[k]}の装置の輪に立つ`, j.pts[k]];
  },
};
for (const k of ['tri', 'fort', 'shell']) { Quest[k] = (j, dt, D, mine) => Trio[k](j, dt, D, mine); Quest[k].own = 1; }
FEATS.push({ id: 'trio', name: '三本の矢', text: '3人用の依頼を、3種類とも達成する', f: () => ['tri', 'fort', 'shell'].filter(k => Life.n('j_' + k)).length, n: 3 });
