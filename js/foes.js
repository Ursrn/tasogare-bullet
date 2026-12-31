// 敵の種類。色と持ち物で見分けがつき、動き方と弱点がそれぞれ違う
// range: 好む距離、spd: 足の速さ、acc: 当てやすさ、dmg: 1発の重さ、burst: 連射数 [最少, 幅]、gap: 連射の間隔、rest: 撃つ合間
const GUNNER = { id: 'gun', name: '敵', range: 13, spd: 1, acc: 1, dmg: 1, hp: 1, burst: [2, 4], gap: .11, rest: [.65, 1.7], from: 0 };
const FOES = {
  gun: GUNNER,
  rush: { ...GUNNER, id: 'rush', name: '突撃手', geo: 7, from: 2, hp: .85, spd: 1.42, range: 4, push: 1, stand: 1, burst: [1, 0], rest: [.95, 1.5], dmg: 1.9, acc: 1.5, reach: 13, tip: 'オレンジの上着は突撃手です。散弾銃で詰めてきます。近づかれる前に、下がりながら！' },
  shield: { ...GUNNER, id: 'shield', name: '盾持ち', geo: 8, from: 4, spd: .62, range: 8, stand: 1, burst: [1, 2], gap: .24, rest: [.9, 1.7], acc: .9, turn: 1.9, shield: 1, max: 2, tip: '青い盾持ちです。正面の弾は通りません。横に回るか、足元か、グレネードで！' },
  sniper: { ...GUNNER, id: 'sniper', name: '狙撃手', geo: 9, from: 5, hp: .8, spd: .85, range: 32, far: 22, stand: 1, dmg: 1, acc: 1, own: 1, max: 2, tip: '緑のコートは狙撃手です。赤い線が細くなったら撃ってきます。動くか、隠れて！' },
  bomber: { ...GUNNER, id: 'bomber', name: '投擲手', geo: 10, from: 3, range: 17, rest: [1, 2.2], acc: .8, max: 2, tip: '黄色の服は投擲手です。同じ場所にいると、グレネードが飛んできます！' },
  heavy: { ...GUNNER, id: 'heavy', name: '重装兵', geo: 11, from: 6, hp: 3.1, spd: .58, range: 11, stand: 1, burst: [11, 7], gap: .085, rest: [1.7, 2.7], acc: .62, dmg: .8, scale: 1.13, armor: .55, max: 1, tip: '重装兵です！　装甲で頭への弾も弱まります。撃ち終わりの隙に！' },
  shade: { ...GUNNER, id: 'shade', name: '刺客', geo: 12, from: 9, hp: 1.35, spd: 1.35, range: 9, burst: [3, 4], gap: .09, rest: [.8, 1.5], acc: 1.05, dash: 1, max: 3, tip: '白い髪に赤い布……刺客です。狙うと横へ跳びます。跳んだ直後を狙って！' },
};
const Foes = {
  thru: false, beams: [],
  geo(n) { return Enemy.geo[n] ||= slim(suitGeo(n)); },
  // 遊ぶ前に少しずつ作っておく。作り終えたら false
  warm() { const n = [7, 8, 9, 10, 11, 12, 13, 14, 15, ...(Lite.on ? [] : Object.values(FOES).filter(t => t.req && Life.level() >= t.req).map(t => t.geo))].find(n => !Enemy.geo[n]); if (n) this.geo(n); return !!n; },
  // 仕事の危なさと場所に合わせて、敵の種類を選ぶ
  pick(lv) {
    const M = Roam.job?.mix || G.mission?.mix, on = k => G.enemies.filter(e => e.alive && e.T?.id === k).length; if (M) { const L = M.filter(k => !FOES[k].max || on(k) < FOES[k].max); return FOES[pick(L.length ? L : ['gun'])]; }
    if (Math.random() > clamp(.1 + lv * .06, .16, .68)) return GUNNER; const L = Object.values(FOES).filter(t => t.from && t.from <= lv && (!t.req || Life.level() >= t.req) && (!t.max || on(t.id) < t.max)); return L.length ? pick(L) : GUNNER;
  },
  dress(e, wave) {
    const T = e.T = e.boss ? { ...GUNNER, ...FOES[e.boss.type || 'gun'], name: e.boss.name, hp: 1, armor: 0, max: 0, own: 0, far: 0, shield: 0, burst: GUNNER.burst, acc: 1.05, dmg: 1, ...(e.boss.T || {}) } : e.want ? FOES[e.want] : this.pick(wave); e.want = null; e.goal = false;
    e.mesh.geometry = this.geo(e.boss ? e.boss.geo : T.geo ?? e.base ?? 0); if (!e.boss) { e.hp *= T.hp; } e.root.scale.setScalar(e.boss ? 1.12 : T.scale || 1); e.dashT = 0; e.dcd = rand(1, 2); e.chg = 0; e.ncd = rand(2, 4); e.shp = 0; this.off(e);
    if (T.shield) { e.shp = (230 + wave * 14) * (T.shk || 1); this.shield(e); } if (!e.boss) e.maxHp = e.hp;
  },
  // ---- 盾 ----
  shield(e) {
    if (!e.sh) { const b = new Builder(); b.add('m', rbox(.62, 1.24, .035, .05), null, 0x3f78c0); b.add('m', rbox(.52, .2, .05, .02), xf(0, .4, 0), 0xb8e4ff); b.add('m', rbox(.66, .05, .06, .01), xf(0, .1, 0), 0xe8f2ff); b.add('m', rbox(.66, .05, .06, .01), xf(0, -.42, 0), 0xe8f2ff); b.add('m', rbox(.12, .3, .06, .02), xf(0, -.15, .01), 0xffd84a); e.sh = new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'shield' })); e.sh.position.set(.05, .06, .44); e.bones[BONE.chest].add(e.sh); }
    e.sh.visible = true; e.sh.scale.setScalar(e.T.shs || 1);
  },
  off(e) { this.calm(e); if (e.sh) e.sh.visible = false; e.shp = 0; if (e.beam) { e.beam.visible = false; e.beam = null; } },
  plate(e, o, d, max) { // 弾が盾に当たるか。盾の面の上で調べる
    if (!e.sh?.visible) return null; const M = _m.copy(e.sh.matrixWorld).invert(), a = _x.copy(o).applyMatrix4(M), b = _y.copy(o).add(d).applyMatrix4(M).sub(a); if (b.z > -.05 || a.z < 0) return null; const t = -a.z / b.z, x = a.x + b.x * t, y = a.y + b.y * t; return t < max && Math.abs(x) < .33 && Math.abs(y) < .64 ? { t, part: 'shield' } : null;
  },
  chip(e, n) { // 盾を削る。壊れると、しばらくひるむ
    if (Duo.guest) return Duo.strike(e, n, null, 'shield'); e.shp -= n; if (!Duo.by) Dmg.hit(e, n, { guard: true }); e.shown = 2; e.kick = .5; if (e.calm) Roam.alert(e.p, 30); if (e.shp > 0) return; this.off(e); e.hurt = .5; e.shotT = 1.6; Sound.play('stone', { vol: 1, pos: e.p, ref: 14 }); Sound.play('mark2', { vol: .4 }); FX.pops.add(e.chestP, POP.star, 2.4, .2, [1.2, 1.9, 2.6]); for (let i = 0; i < 14; i++) FX.streak.spark(e.chestP, new V3(rand(-5, 5), rand(-1, 5), rand(-5, 5)), rand(.15, .4), [1, 2.4, 4.5]); G.feed('盾を壊した');
  },
  // ---- 種類ごとの動き。update から毎フレーム呼ぶ ----
  // 横へ跳ぶ
  dash(e, dt, sp) {
    e.dcd -= dt; if (e.dashT > 0) { e.dashT -= dt; e.v.x = e.dx * 10.5; e.v.z = e.dz * 10.5; return 10.5; }
    const t = Aim.t, lock = t?.e === e && t.a < .03 && G.gun.since < .5; if (e.dcd < 0 && e.see && (e.hurt > .1 || lock)) { const P = G.player.p, x = P.x - e.p.x, z = P.z - e.p.z, l = Math.hypot(x, z) || 1, s = Math.random() < .5 ? 1 : -1; for (const k of [s, -s]) { const a = { x: -z / l * k, z: x / l * k }, q = { x: e.p.x + a.x * 2.4, z: e.p.z + a.z * 2.4 }; if (World.grid[World.cell(q.x, q.z)] || !Arena.has(q)) continue; e.dx = a.x; e.dz = a.z; e.dashT = .23; e.dcd = rand(1.7, 2.9); FX.pops.add(e.chestP, POP.ring, 1.8, .25, [2.4, .3, .7], { ring: 1 }); for (let i = 0; i < 5; i++) FX.step(e.p, true); Sound.play('swap', { vol: .7, pos: e.p, ref: 8, rate: 1.5 }); break; } }
    // 懐に入ると斬りつける
    const P = G.player; if ((e.cut = (e.cut || 0) - dt) < 0 && e.see && Math.hypot(P.p.x - e.p.x, P.p.z - e.p.z) < 2 && Math.abs(P.p.y - e.p.y) < 1.2) { e.cut = 1.5; e.kick = 3; G.hurt(17 * (e.boss?.dmg || 1), e.p); Sound.play('skull', { vol: .7, pos: e.p }); FX.pops.add(P.eye.clone().lerp(e.chestP, .5), POP.star2, 1.8, .16, [2.6, .6, .9]); } return sp;
  },
  // 狙撃。赤い線で予告し、細くなったら撃つ
  snipe(e, dt, dist, wave) {
    const P = G.player, ok = e.see && e.aim > .7 && P.hp > 0; if (e.shotT > 0) e.shotT -= dt; if (!ok || e.shotT > 0 || e.state === 'move') { e.chg = Math.max(0, e.chg - dt * 2); if (e.chg <= 0 && e.beam) { e.beam.visible = false; e.beam = null; } if (!e.beam) return; } else e.chg += dt;
    const { a, to, d, h } = this.ray(e, P, clamp(e.chg / 1.5, 0, 1)), B = e.beam;
    if (e.chg > 1.5) { e.chg = 0; e.shotT = rand(2.2, 3.4); B.visible = false; e.beam = null; const hit = Math.random() < (G.moveAmt > .6 ? .3 : .8) * (P.crouch > .5 ? .8 : 1) && !h; e.kick = 2; e.shown = 2.5; FX.streak.tracer(a, to, [6, 1.4, 1]); FX.streak.tracer(a, to, [6, 1.4, 1]); if (hit) G.hurt(27 + wave * 1.2, e.p); else { Sound.play('whiz', { vol: .9 }); G.shake(.12); } e.flash(a, d); }
  },
  // 予告の赤い線を引く。k: 0 から 1。1 に近いほど細い
  ray(e, P, k) {
    const B = e.beam ||= this.beams.find(b => !b.visible) || this.mk(); B.visible = true; const a = new V3(0, .012, e.nb?.mz || .75).applyMatrix4(e.bones[BONE.gun].matrixWorld), to = P.eye.clone(); to.y -= .3; const d = to.clone().sub(a), l = d.length(), h = World.ray(a, d.divideScalar(l), l), L = h ? h.t : l; B.position.copy(a).addScaledVector(d, L / 2); B.quaternion.setFromUnitVectors(UP2, d); const w = lerp(.05, .008, k); B.scale.set(w, L, w); B.material.opacity = .25 + k * .7;
    return { a, to, d, h };
  },
  mk() { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .25, .35), transparent: true, depthWrite: false, fog: false })); m.frustumCulled = false; G.scene.add(m); this.beams.push(m); return m; },
  // 投擲。放物線で足元をねらう。高い所にいる相手には早めに投げる
  toss(e, dt, dist, min = 7) {
    const P = G.player; e.ncd -= dt * (P.p.y > 1 ? 1.8 : 1); if (e.ncd > 0 || dist < min || dist > 34 || e.spot <= 0 || P.hp <= 0) return; e.ncd = rand(5, 8); if (G.nades.filter(n => n.foe).length > 1) return;
    const a = new V3(e.p.x, 1.7, e.p.z), t = clamp(dist / 12, .8, 1.9), g = 9.8, q = P.p, v = new V3((q.x + rand(-1.2, 1.2) - a.x) / t, (q.y + .2 - a.y) / t + g * t / 2, (q.z + rand(-1.2, 1.2) - a.z) / t); this.lob(a, v, t + 1.1, q); Duo.fx('nade', a.x, a.y, a.z, v.x, v.y, v.z, t + 1.1, q.x, q.y, q.z); e.shown = 2.5; e.kick = 2; Sound.play('pin', { vol: .8, pos: e.p, ref: 12 });
  },
  // 敵のグレネード。q: 落ちる所。赤い輪を出す
  lob(a, v, t, q) {
    const m = new THREE.Mesh(G.nadeG, G.nadeM), r = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .3, .35), transparent: true, opacity: .85, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.scale.setScalar(1.25); G.scene.add(m, r); r.position.set(q.x, World.floor(q.x, q.z, q.y + .3) + .07, q.z); G.nades.push({ m, p: a.clone(), v: v.clone(), t, foe: r }); if (!(this.warn > G.time)) { this.warn = G.time + 6; G.feed('グレネードが来る。離れろ'); }
  },
  // 初めて見た種類は、ミナトが特徴と弱点を教える
  meet(e) { const T = e.T; if (!T.tip || e.boss) return; const S = Hunter.s.foes ||= {}; if (S[T.id]) return; S[T.id] = 1; Radio.push('minato', 'surprise|' + T.tip, 3); Hunter.save(); },
  tick(e, dt, dist, sp) {
    const T = e.T; if (e.vis && !G.safe && T.tip && dist < 34) this.meet(e); if (T.dash) { sp = this.dash(e, dt, sp); if (!T.go || e.dashT > 0) return sp; } if (T.go) return this[T.go](e, dt, dist, sp); if (T.id === 'sniper' && T.own) { this.snipe(e, dt, dist, G.wave); if (e.chg > 0) return 0; } if (T.id === 'bomber' || T.toss) this.toss(e, dt, dist); return sp;
  },
};
for (const k in FOES) FOES[k].act = (e, dt, dist, sp) => Foes.tick(e, dt, dist, sp);
FOES.rush.aim = dist => clamp(1.15 - dist / 13, .12, .85) * (G.moveAmt > .6 ? .75 : 1);
