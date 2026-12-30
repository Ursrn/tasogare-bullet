// 評判で解放される敵。Lv.7 から Lv.30 まで9種類。色と持ち物で見分けがつき、弱点がひとつずつある
// req: 普段の仕事にも出てくるようになる評判レベル、go: 種類ごとの動き、on: 弾が当たったときの弱点、end: 倒れたとき
const SUIT2 = {
  16: { c: 0xd82a80, p: 0x241a30, s: 0xfff0f6, t: 0xffd84a, h: 0x2a1230, k: 0xf4c8a8, scarf: 0xffd84a, gun: 'pistol', more: (A, B) => { A(B.fal, rbox(.03, .2, .045, .006), xf(0, -.4, .03), 0x9aa0b0, KD.metal); A(B.fal, rbox(.028, .05, .1, .006), xf(0, -.32, .02), 0x1b1b20, KD.metal); for (const s of [-1, 1]) A(B.hips, rbox(.05, .15, .07, .015), xf(s * .19, -.05, .02), 0x2a1a20, KD.leather); } },
  17: { c: 0xf6f8f4, p: 0x3a5a54, s: 0x2f8a78, t: 0x2fc89a, h: 0x5a3a28, k: 0xf4ccb0, coat: 1, gun: 'pistol', more: (A, B) => { A(B.chest, rbox(.3, .34, .15, .03), xf(0, .2, -.21), 0x2f8a78); A(B.chest, Box(.2, .06, .02), xf(0, .22, -.29), 0xffffff); A(B.chest, Box(.06, .2, .02), xf(0, .22, -.29), 0xffffff); A(B.head, Cyl(.1, .108, .05, 20), xf(0, .2, -.01, -.1), 0xf6f8f4); A(B.head, Box(.05, .016, .012), xf(0, .205, .1), 0x2fc89a); A(B.head, Box(.016, .05, .012), xf(0, .205, .1), 0x2fc89a); } },
  18: { c: 0x8a3018, p: 0x2c2420, s: 0x1c1614, t: 0xff8a20, h: 0x1c1614, k: 0xc89878, helm: 0x5a4034, visor: 0xffa030, vest: 0x3a2a22, big: 1, gun: 'shot', more: (A, B) => { for (const s of [-1, 1]) { A(B.chest, Cyl(.075, .075, .4, 14), xf(s * .085, .22, -.23), 0xe8b020, KD.metal); A(B.chest, new THREE.SphereGeometry(.075, 12, 8), xf(s * .085, .42, -.23), 0xff5a20, KD.metal); } A(B.chest, limb([.1, .1, -.24], [.26, .02, .1], .02, .02, 7), null, 0x1c1614, KD.leather); } },
  19: { c: 0x5a2a9a, p: 0x1e1630, s: 0xf4e8c8, t: 0xffc840, h: 0xe8e0f0, k: 0xf0c8b0, coat: 1, hat: 0x3a1a70, band: 0xffc840, gun: 'pistol', more: (A, B) => { A(B.chest, Cyl(.012, .012, 1.15, 8), xf(-.1, .62, -.18), 0xe0c070, KD.metal); A(B.chest, rbox(.4, .3, .012, .004), xf(.11, 1.03, -.18, 0, 0, .04), 0xffc840, KD.cloth); A(B.chest, Cyl(.07, .07, .016, 16), xf(.11, 1.03, -.172, Math.PI / 2), 0x5a2a9a, KD.cloth); } },
  20: { c: 0x86b4b8, p: 0x4a6a74, s: 0xe8f6f8, t: 0xbff4ff, h: 0xe4f2f4, k: 0xf0dcd4, scarf: 0xd8f6fa, veil: 0x9ac8ce, more: (A, B) => { A(B.head, new THREE.SphereGeometry(.13, 16, 12, 0, 6.2832, 0, 1.6), xf(0, .11, -.03, -.35, 0, 0, .95, 1.1, 1.05), 0x6a98a0); A(B.hips, Cyl(.17, .25, .3, 16), xf(0, -.14, -.01, 0, 0, 0, 1, 1, .8), 0x86b4b8); } },
  21: { c: 0x6a5a34, p: 0x34301e, s: 0x24200f, t: 0xf0e060, h: 0x3a2a18, k: 0xc89070, helm: 0x4a4426, vest: 0x3a3420, gun: 'pistol', more: (A, B) => { A(B.chest, Cyl(.075, .085, .8, 14, true), xf(.06, .42, -.22, -.28), 0x3c4034, KD.metal); A(B.chest, Cyl(.092, .092, .05, 14), xf(.06, .79, -.33, -.28), 0xf0e060, KD.metal); for (const x of [-.13, 0, .13]) A(B.hips, new THREE.SphereGeometry(.05, 10, 8), xf(x, .0, -.17), 0xf0e060); } },
  22: { c: 0x1c2c50, p: 0x141a2c, s: 0x10141f, t: 0xf0b838, h: 0x141a2c, k: 0xc8a890, big: 1, helm: 0xf0b838, vest: 0x2c4478, visor: 0x9ad8ff, gun: 'shot', more: (A, B) => { A(B.head, prof([[-.04, .2], [.06, .2], [.17, .32], [.03, .37]], .02, .004), null, 0xd84a3a, KD.cloth); for (const [t, s] of [[B.thl, 1], [B.thr, -1]]) A(t, rbox(.15, .2, .08, .02), xf(s * .01, -.16, .07), 0xf0b838, KD.metal); } },
  23: { c: 0x20242e, p: 0xe8e4dc, s: 0xf4f0e6, t: 0xc8203a, h: 0x18181f, k: 0xf0c8ac, coat: 1, scarf: 0xc8203a, gun: 'sword', more: (A, B) => { A(B.hips, limb([.2, .06, .12], [.3, -.12, -.6], .018, .014, 8), null, 0x18181f, KD.gloss); A(B.head, limb([0, .19, -.09], [0, .02, -.26], .035, .012, 8), null, 0x18181f, KD.hair); } },
  24: { c: 0x7a1420, p: 0x1a1216, s: 0x18100f, t: 0xffd040, h: 0xf4eee4, k: 0x9a5a48, big: 1, mask: 0xd81c28, vest: 0x2a181a, gun: 'lmg', more: (A, B) => { for (const s of [-1, 1]) { A(B.head, limb([s * .055, .19, .05], [s * .12, .36, .09], .022, .004, 8), null, 0xffe8a0, KD.gloss); A(B.head, Box(.045, .014, .02), xf(s * .036, .125, .118, 0, 0, s * .35), 0xffe040); A(B.head, new THREE.ConeGeometry(.01, .045, 6), xf(s * .032, .035, .115, Math.PI), 0xfff4e0); } for (let i = 0; i < 9; i++) A(B.head, new THREE.ConeGeometry(.05, .24, 6), xf((i - 4) * .026, .13 - Math.abs(i - 4) * .014, -.1, -2.1, 0, (i - 4) * -.16), 0xf4eee4, KD.hair); } },
};
const near2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
Object.assign(FOES, {
  twin: { ...GUNNER, id: 'twin', name: '二丁使い', geo: 16, from: 4, req: 7, hp: 1.1, spd: 1.25, range: 9, stand: 1, burst: [6, 5], gap: .085, rest: [.7, 1.3], acc: .8, dmg: .62, twin: 1, max: 2, go: 'strafe', tip: '桃色の上着は二丁使いです。横へ動きながら撃ち続けます。向きを変える瞬間を狙って！' },
  medic: { ...GUNNER, id: 'medic', name: '衛生兵', geo: 17, from: 4, req: 9, hp: .9, spd: 1.05, range: 17, burst: [1, 2], rest: [1.1, 2], acc: .8, dmg: .8, max: 1, go: 'mend', tip: '白い服は衛生兵です。緑の光で仲間を治します。最初に狙ってください！' },
  flame: { ...GUNNER, id: 'flame', name: '火炎兵', geo: 18, from: 5, req: 12, hp: 1.9, spd: 1, range: 4, push: 1, stand: 1, own: 1, turn: 2, max: 2, go: 'flame', on: 'tank', end: 'tank', tip: '火炎兵です！　炎は7mまで。背中の黄色いタンクが弱点です。倒すと爆発するので、離れて！' },
  caller: { ...GUNNER, id: 'caller', name: '号令役', geo: 19, from: 5, req: 15, hp: 1.4, spd: .9, range: 18, burst: [1, 2], rest: [1.2, 2.2], acc: .8, max: 1, go: 'call', tip: '金の旗は号令役です。金色の輪の中にいる仲間は、撃つのが速くなります。旗を先に！' },
  veil: { ...GUNNER, id: 'veil', name: '霞', geo: 20, from: 6, req: 18, hp: 1.15, spd: 1.3, range: 9, burst: [4, 3], gap: .1, rest: [.5, .9], acc: .95, dmg: .95, max: 2, go: 'veil', tip: '姿の消える敵、霞です。足元の白い煙が目印。撃つ前に、必ず姿を現します！' },
  mortar: { ...GUNNER, id: 'mortar', name: '砲撃手', geo: 21, from: 6, req: 20, hp: 1.05, spd: .8, range: 28, far: 16, stand: 1, burst: [1, 1], rest: [1.6, 2.6], acc: .7, dmg: .8, max: 1, go: 'mortar', tip: '砲撃手です！　赤い円に砲弾が落ちます。円の外へ走って、近づけば撃てなくなります！' },
  bulwark: { ...GUNNER, id: 'bulwark', name: '大盾重装', geo: 22, from: 7, req: 23, hp: 3, spd: .66, range: 7, stand: 1, burst: [1, 0], rest: [1.4, 2.1], dmg: 1.7, acc: 1.3, reach: 15, turn: 1.6, armor: .6, scale: 1.15, shield: 1, shk: 2.6, shs: 1.12, max: 1, go: 'ram', on: 'open', tip: '金の兜は大盾重装です。赤い帯が出たら突進してきます。横へよけて、止まった背中へ！' },
  blade: { ...GUNNER, id: 'blade', name: '剣客', geo: 23, from: 7, req: 26, hp: 1.7, spd: 1.4, range: 5, push: 1, stand: 1, own: 1, max: 1, go: 'slash', on: 'open', tip: '刀を持つ剣客です！　赤い帯の上を、一瞬で斬り抜けます。よけた直後は動けません。そこを！' },
  oni: { ...GUNNER, id: 'oni', name: '鬼面', geo: 24, from: 8, req: 30, hp: 4.2, spd: .95, range: 9, stand: 1, burst: [9, 6], gap: .09, rest: [1.3, 2.1], acc: .66, dmg: .85, armor: .6, scale: 1.18, max: 1, go: 'oni', tip: '……鬼面です。赤い円へ跳び込んできます。体力が半分を切ると、もっと速くなります。気をつけて！' },
});
FOES.bulwark.aim = FOES.rush.aim;
for (const k in FOES) FOES[k].act ||= (e, dt, dist, sp) => Foes.tick(e, dt, dist, sp);
Object.assign(Foes, {
  // ---- 二丁使い：撃ちながら横へ動く ----
  strafe(e, dt, dist, sp) {
    if (e.state !== 'fight' || !e.see) return sp; const P = G.player.p, x = (P.x - e.p.x) / (dist || 1), z = (P.z - e.p.z) / (dist || 1); if ((e.sdT = (e.sdT || 0) - dt) < 0) { e.sdT = rand(.9, 2); e.sd = e.sd > 0 ? -1 : 1; } const q = { x: e.p.x - z * e.sd * 1.2, z: e.p.z + x * e.sd * 1.2 }; if (World.grid[World.cell(q.x, q.z)] || !Arena.has(q)) { e.sd *= -1; e.sdT = rand(.9, 1.6); return 0; }
    const v = 3.1; e.v.x = damp(e.v.x, -z * e.sd * v, 7, dt); e.v.z = damp(e.v.z, x * e.sd * v, 7, dt); return v;
  },
  // ---- 衛生兵：けがをした仲間を治す。治している間は撃たない ----
  mend(e, dt, dist, sp) {
    let o = null, b = .93; for (const q of G.enemies) if (q !== e && q.alive && !q.calm && !q.titan && q.maxHp && near2(q.p, e.p) < 15) { const k = q.hp / q.maxHp; if (k < b) { b = k; o = q; } } if (!o || !World.los(e.eye, o.chestP)) return sp;
    o.hp = Math.min(o.maxHp, o.hp + o.maxHp * (o.boss ? .012 : .13) * dt); e.shotT = Math.max(e.shotT, .3); if ((e.mdT = (e.mdT || 0) - dt) < 0) { e.mdT = .16; this.show2('mend', e.chestP, o.chestP); } return sp;
  },
  // ---- 火炎兵：近づいて炎を吹く。背中のタンクが弱点 ----
  flame(e, dt, dist, sp) {
    const P = G.player, R = 7, far = Math.hypot(dist, Math.max(0, P.p.y)); if (e.boss && P.p.y > 2) this.toss(e, dt, dist, 0); /* 炎は斜め上にも届く。もっと高い所にいる相手には、大物だけがグレネードを投げる */ if (e.fs > 0) {
      e.fs -= dt; if ((e.ft = (e.ft || 0) - dt) < 0) { e.ft = .16; const a = e.yaw, m = new V3(e.p.x + Math.sin(a) * .7, 1.15, e.p.z + Math.cos(a) * .7); this.show2('fire', m, { x: Math.sin(a), y: clamp((P.eye.y - 1.4) / Math.max(dist, 1), -.1, 2), z: Math.cos(a) }); const inn = q => { const l = near2(q, e.p); return l < R && l > .1 && ((q.x - e.p.x) * Math.sin(a) + (q.z - e.p.z) * Math.cos(a)) / l > .93; }; Duo.each((p, hurt) => { if (inn(p.p) && p.p.y > -2.2 && Math.hypot(near2(p.p, e.p), Math.max(0, p.p.y)) < R && World.los(e.chestP, p.eye)) hurt(3.6 * (e.boss?.dmg || 1), e.p); }); if (Buddy.live && inn(Buddy.p.p)) Buddy.hurt(2.4); } if (e.fs <= 0) e.fc = rand(1.2, 2); e.v.x *= .9; e.v.z *= .9; return sp * .5;
    }
    e.fc = (e.fc || 0) - dt; if (e.see && e.aim > .6 && far < R - .4 && P.hp > 0 && e.fc < 0) { if (!e.fw) Sound.play('pin', { vol: .9, pos: e.p, ref: 10, rate: .6 }); e.fw = (e.fw || 0) + dt; if (Math.random() < .3) FX.streak.spark(new V3(0, 0, .6).applyMatrix4(e.bones[BONE.gun].matrixWorld), new V3(rand(-1, 1), rand(0, 2), rand(-1, 1)), .2, [6, 3, .6]); if (e.fw > .55) { e.fw = 0; e.fs = 2; } } else e.fw = 0; return sp;
  },
  // ---- 号令役：金色の輪の中の仲間は、撃つ合間が短くなる ----
  call(e, dt, dist, sp) {
    let n = 0; for (const q of G.enemies) if (q !== e && q.alive && !q.calm && !q.titan && near2(q.p, e.p) < 13) { n++; q.shotT -= dt * .6; q.ncd -= dt * .5; if (q.lgC > 0) q.lgC -= dt * .4; } if (n && (e.clT = (e.clT || 0) - dt) < 0) { e.clT = 1.7; this.show2('call', e.p); } return sp;
  },
  // ---- 霞：撃つときだけ姿を現す ----
  veil(e, dt, dist, sp) {
    if (e.hurt > .2) e.vt = Math.max(e.vt || 0, 1.8); if (e.vt > 0) { e.veil = 0; if ((e.vt -= dt) <= 0) this.show2('puff', e.chestP); return sp; }
    e.veil = 1; e.shown = 0; e.shotT = Math.max(e.shotT, .45); e.mesh.visible = false; if ((e.vpT = (e.vpT || 0) - dt) < 0) { e.vpT = .24; this.show2('mist', e.p); } if (e.state === 'fight' && e.see) { if ((e.vw = (e.vw || 0) + dt) > .7) { e.vw = 0; e.vt = 2.7; this.show2('puff', e.chestP); } } else e.vw = 0; return sp;
  },
  // ---- 砲撃手：見えない所からでも、予告のあとに砲弾を落とす。近づかれると撃てない ----
  mortar(e, dt, dist, sp) {
    const P = G.player; e.mcT = (e.mcT ?? rand(1, 2.5)) - dt; if (e.mcT > 0 || dist < 8 || dist > 70 || P.hp <= 0 || Math.abs(P.p.y) > (e.boss && P.p.y > 0 ? 14 : 3) || !(e.spot > .3 || G.enemies.some(q => q.alive && !q.calm && q.see))) return sp; e.mcT = rand(4.2, 6.2); e.kick = 2; e.shown = 2.5; const dm = 30 * (e.boss?.dmg || 1), g = e.gen, n = e.boss ? e.T.salvo || 5 : 3; Sound.play('launch', { vol: .8, pos: e.p, ref: 16 });
    for (let i = 0; i < n; i++) G.later(i * .42, () => { if (!e.alive || e.gen !== g) return; const r = i ? rand(1, 3.4) : 0, a = rand(6.28), y = P.p.y; if (y > 2.4) { Haz.init(); return Haz.circle(P.p.x + P.v.x * .5 + Math.cos(a) * r, P.p.z + P.v.z * .5 + Math.sin(a) * r, 2.6, 1.45, dm, null, y, a); } // 大物の砲弾は、高い所にも落ちる
      this.show2('shell', { x: P.p.x + P.v.x * .5 + Math.cos(a) * r, y: 0, z: P.p.z + P.v.z * .5 + Math.sin(a) * r }, null, dm); }); return sp;
  },
  // ---- 赤い帯で予告してから、まっすぐ突っこむ。o.T: 予告、o.D: 走る時間、o.R: 止まっている時間 ----
  lunge(e, dt, dist, sp, o) {
    const L = e.lg, P = G.player; e.lgC = (e.lgC ?? rand(.6, 1.6)) - dt; if (L) {
      L.t += dt; e.yaw = L.a; e.shotT = Math.max(e.shotT, .5); if (L.t < o.T) { e.v.x = e.v.z = 0; e.crT = .6; return 0; } if (L.t < o.T + o.D) { const v = L.len / o.D; if (!L.go) { L.go = 1; e.kick = 3; Sound.play('whiz', { vol: 1, pos: e.p, ref: 14, rate: .7 }); } e.v.x = Math.sin(L.a) * v; e.v.z = Math.cos(L.a) * v; e.crT = 0; return v; }
      e.v.x *= .7; e.v.z *= .7; if (L.t < o.T + o.D + o.R) { L.open = 1; e.crT = 1; return 0; } e.lg = null; e.crT = 0; e.lgC = rand(...o.cd); return 0;
    }
    if (e.lgC > 0 || !e.see || e.spot < .4 || dist < o.min || dist > o.max || P.hp <= 0 || Math.abs(P.p.y) > 1.2) return sp; const a = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z), d = new V3(Math.sin(a), 0, Math.cos(a)), h = World.ray(new V3(e.p.x, .6, e.p.z), d, dist + 3), len = h ? h.t - .5 : dist + 2.5; if (len < dist - .3) { e.lgC = .5; e.blk = (e.blk || 0) + 1; return sp; } e.blk = 0;
    e.lg = { t: 0, a, len, x: e.p.x, z: e.p.z }; Haz.init(); Haz.lane(e.p.x, e.p.z, a, len, o.w, o.T, o.dmg * (e.boss?.dmg || 1)); Sound.play('bolt', { vol: .8, pos: e.p, ref: 12, rate: 1.4 }); return 0;
  },
  ram(e, dt, dist, sp) { return this.lunge(e, dt, dist, sp, { T: .85, D: .55, R: 1.1, min: 3.5, max: 13, w: 1.8, dmg: 28, cd: [4, 6.5] }); },
  // 障害物の上の相手や、低い物の陰から出てこない相手には、帯が届かない。そのときは跳び上がって斬る
  slash(e, dt, dist, sp) {
    const P = G.player; if (e.vl) return this.vault(e, dt); const up = P.p.y > .45 && !P.air && !P.climb; e.upT = up ? (e.upT || 0) + dt : 0;
    if (!e.lg && (e.upT > .4 || e.blk > 4 && e.see) && (e.lgC ?? 1) - dt <= 0 && dist < 14 && P.hp > 0 && (e.see || e.boss && up)) return this.vault(e, 0, dist);
    return this.lunge(e, dt, dist, sp, { T: .62, D: .2, R: 1.25, min: 1.2, max: 9.5, w: 1.5, dmg: 34, cd: e.boss && e.hp < e.maxHp * .5 ? [.25, .7] : [1, 2.1] });
  },
  // ---- 跳び斬り：赤い円で予告し、相手の高さまで跳んで斬り、向こう側へ降りる。降りた直後は、帯のあとと同じ隙ができる ----
  VAULT: { T: .55, H: .85, L: 1.25, R: 1.25, r: 2.1, dmg: 34 }, // T: 跳ぶまで、H: 斬るまで、L: 降りるまで、R: 隙
  vault(e, dt, dist) {
    const V = this.VAULT, P = G.player; let L = e.vl; if (!L) {
      const x = P.p.x + (P.v?.x || 0) * .15, z = P.p.z + (P.v?.z || 0) * .15, y = Math.max(0, P.p.y), a = Math.atan2(x - e.p.x, z - e.p.z), q = World.pos(World.near(World.cell(x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6))), ok = Arena.has(q, .5) && Math.hypot(q.x - x, q.z - z) < 6; // 降りる所がなければ、元の場所へ跳んで戻る
      L = e.vl = { t: 0, a, x0: e.p.x, z0: e.p.z, x, z, y, X: ok ? q.x : e.p.x, Z: ok ? q.z : e.p.z }; e.blk = 0; Haz.init(); Haz.circle(x, z, V.r, V.H, V.dmg * (e.boss?.dmg || 1), null, y, a); Sound.play('bolt', { vol: .8, pos: e.p, ref: 12, rate: 1.4 });
    }
    const fast = L.t < V.L && e.job && NM.on('fast') ? NMT.fast : 1; L.t += dt / fast; /* 予告の円は速くならないので、跳ぶ動きも円に合わせる */ e.shotT = Math.max(e.shotT, .5); e.v.x = e.v.z = 0; if (L.t < V.T) { e.yaw = L.a; e.crT = 1; return 0; }
    if (L.t < V.L) { if (!L.go) { L.go = 1; e.crT = 0; e.kick = 3; Sound.play('whiz', { vol: 1, pos: e.p, ref: 14, rate: .7 }); } const up = L.t < V.H, k = up ? (L.t - V.T) / (V.H - V.T) : (L.t - V.H) / (V.L - V.H); if (!up && !L.cut) { L.cut = 1; e.kick = 3; } e.p.x = up ? lerp(L.x0, L.x, k) : lerp(L.x, L.X, k); e.p.z = up ? lerp(L.z0, L.z, k) : lerp(L.z, L.Z, k); e.hop = (up ? lerp(0, L.y, k) : lerp(L.y, 0, k)) + Math.sin(k * Math.PI) * .7; return 0; }
    if (!L.open) { L.open = 1; e.hop = 0; e.p.x = L.X; e.p.z = L.Z; e.path = []; e.repath = 0; this.show2('land', e.p); } if (L.t < V.L + V.R) { e.crT = 1; return 0; } e.vl = null; e.crT = 0; e.upT = 0; e.lgC = e.boss && e.hp < e.maxHp * .5 ? rand(.25, .7) : rand(1, 2.1); return 0;
  },
  // ---- 鬼面：跳び込む。体力が半分を切ると荒ぶる ----
  oni(e, dt, dist, sp) {
    const P = G.player, L = e.lp; if (e.vl) return this.vault(e, dt); if (!e.rage && e.hp < e.maxHp * .5) { e.rage = 1; e.lcT = 0; G.feed(`${e.T.name}が荒ぶる`); this.show2('rage', e.chestP); } if (L) {
      L.t += dt; e.shotT = Math.max(e.shotT, .7); e.v.x = e.v.z = 0; if (L.t < .3) { e.crT = 1; return 0; } const k = Math.min(1, (L.t - .3) / (L.T - .3)); e.crT = 0; e.p.x = lerp(L.x0, L.x, k); e.p.z = lerp(L.z0, L.z, k); e.hop = Math.sin(k * Math.PI) * 2.8; if (k >= 1) { e.hop = 0; e.lp = null; e.path = []; e.repath = 0; this.show2('land', e.p); } return 0;
    }
    if (e.rage) e.shotT -= dt * .5; e.lcT = (e.lcT ?? rand(2, 4)) - dt; if (e.boss) { if (P.p.y > 1.2) this.toss(e, dt, dist, 0); e.upT = P.p.y > .45 && !P.air && !P.climb ? (e.upT || 0) + dt : 0; if (e.upT > .8 && e.lcT <= 0 && dist < (e.upT > 5 ? 34 : 16) && P.hp > 0 && !e.lp) { e.lcT = e.rage ? rand(2, 3.4) : rand(3.4, 5.4); return this.vault(e, 0, dist); } } // 足場の上の相手には、大物だけが跳び上がって蹴り落とす
    if (e.lcT > 0 || !e.see || e.spot < .5 || dist < 5 || dist > 19 || P.hp <= 0 || Math.abs(P.p.y) > 1.2) return sp; const q = World.pos(World.near(World.cell(P.p.x + P.v.x * .3, P.p.z + P.v.z * .3))); if (!Arena.has(q, .5)) return sp;
    e.lcT = e.rage ? rand(2.4, 4) : rand(4.5, 7); e.lp = { t: 0, T: e.rage ? 1 : 1.25, x0: e.p.x, z0: e.p.z, x: q.x, z: q.z }; Haz.init(); Haz.circle(q.x, q.z, 3.3, e.lp.T, 34 * (e.boss?.dmg || 1)); Sound.play('body', { vol: 1, pos: e.p, ref: 14, rate: .7 }); return 0;
  },
  // ---- 弱点 ----
  // 背中から撃たれると、タンクに当たる
  tank(e, n, d, part) { const l = Math.hypot(d.x, d.z) || 1; if (part === 'leg' || (d.x * Math.sin(e.yaw) + d.z * Math.cos(e.yaw)) / l < .3) return n; for (let i = 0; i < 4; i++) FX.streak.spark(e.chestP, new V3(rand(-3, 3), rand(1, 4), rand(-3, 3)), .3, [6, 3, .6]); return n * 2.2; },
  open(e, n) { return e.lg?.open || e.vl?.open ? n * 1.6 : n; },
  // 倒れたあとの爆発。まわりの敵も巻きこむ
  burst(e) { const p = e.chestP.clone(); G.later(.4, () => { p.y = .8; G.explode(p, null, 1); Duo.fx('boom', p.x, p.y, p.z); for (const q of G.enemies) if (q.alive && !q.titan && q.p.distanceTo(p) < 5.5) { if (q.shp > 0) this.chip(q, 160); this.damp2(q, 170 * (1 - q.p.distanceTo(p) / 9), p); } }); },
  damp2(q, n, p) { G.damage(q, n, q.p.clone().sub(p), 'body', 'launcher'); },
  // 動きの途中で倒れたり盾が壊れたりしたら、予告を消して元に戻す
  calm(e) { if (e.lg && !e.lg.go) this.show2('calm', { x: e.lg.x, y: 0, z: e.lg.z }); if (e.lp) this.show2('calm', { x: e.lp.x, y: 0, z: e.lp.z }); if (e.vl && !e.vl.open) { this.show2('calm', { x: e.vl.x, y: 0, z: e.vl.z }); } e.lg = e.lp = e.vl = null; e.upT = e.blk = 0; e.hop = e.veil = e.rage = e.fs = e.fw = e.vt = e.vw = 0; e.lgC = e.lcT = e.mcT = undefined; },
  // ---- 見た目と音。友達の画面にも同じものを出す ----
  show2(k, a, b, n) { this.fx2(k, a, b, n); Duo.fx('f2', FX2.indexOf(k), a.x, a.y || 0, a.z, b?.x || 0, b?.y || 0, b?.z || 0, n || 0); },
  fx2(k, a, b, n) {
    const K = FX.pops, p = new V3(a.x, a.y || 0, a.z), g = (y = .15) => p.clone().setY(y); if (k === 'mend') { FX.streak.tracer(p, new V3(b.x, b.y, b.z), [.6, 4, 2]); K.add(new V3(b.x, b.y, b.z), POP.star2, .8, .2, [.5, 2.4, 1.4]); }
    if (k === 'fire') { for (let i = 0; i < 7; i++) { const v = rand(8, 13), s = rand(-.14, .14); FX.glow.emit({ x: p.x + b.x * i * .12, y: p.y + rand(-.08, .08), z: p.z + b.z * i * .12, vx: (b.x + b.z * s) * v, vy: b.y * v + rand(-.4, 1.1), vz: (b.z - b.x * s) * v, r: 5, gC: rand(1, 2.4), b: .35, a: .8, s0: .25, s1: rand(1, 1.7), life: rand(.35, .58) }); } if (Math.random() < .5) FX.puff(p.x + b.x * 4, 1.4, p.z + b.z * 4, [.3, .26, .28], { vx: b.x * 3, vy: 1.4, vz: b.z * 3, s0: .5, s1: 1.6, a: .22, life: .9 }); Sound.play('whiz', { vol: .5, pos: p, ref: 10, rate: .45 }); }
    if (k === 'call') { K.add(g(.2), POP.puffring, 13, .7, [2.2, 1.6, .4], { ring: 1, flat: 1 }); Sound.play('chime', { vol: .35, pos: p, ref: 10, rate: .8 }); } if (k === 'puff') { K.add(p, POP.puffring, 2, .3, [1.2, 2, 2.2], { ring: 1 }); for (let i = 0; i < 7; i++) FX.puff(p.x + rand(-.3, .3), p.y + rand(-.7, .5), p.z + rand(-.3, .3), [.85, .98, 1], { vx: rand(-1, 1), vy: rand(0, .8), vz: rand(-1, 1), s0: .3, s1: 1, a: .3, life: .6 }); Sound.play('swap', { vol: .7, pos: p, ref: 9, rate: 1.7 }); }
    if (k === 'mist') FX.puff(p.x + rand(-.15, .15), .25, p.z + rand(-.15, .15), [.9, 1.02, 1.08], { vx: rand(-.2, .2), vy: rand(.3, .8), vz: rand(-.2, .2), s0: .25, s1: .75, a: .34, life: .75 }); if (k === 'rage') { K.add(p, POP.ring, 7, .4, [3, .4, .4], { ring: 1 }); K.add(p, POP.star, 4, .25, [3, .8, .5]); G.shake(.2); Sound.play('down', { vol: .9, pos: p, ref: 16, rate: .7 }); }
    if (k === 'land') { K.add(g(), POP.puffring, 6, .4, [1.6, 1.2, 1.1], { ring: 1, flat: 1 }); for (let i = 0; i < 6; i++) FX.step(g(0), true); G.shake(.22); Sound.play('stone', { vol: .9, pos: p, ref: 14, rate: .8 }); }
    if (k === 'shell') { Haz.init(); if (Haz.L.length < 30) { Haz.add({ k: 0, x: p.x, z: p.z, r: 2.9, T: 1.45, dmg: n, f: () => { FX.explode(new V3(p.x, .4, p.z), true); if (near2(p, G.player.p) < 14) G.shake(.25); } }); Haz.rocks.push({ a: new V3(p.x + 3, 26, p.z + 3), x: p.x, z: p.z, T: 1.45, t: 0 }); } }
    if (k === 'calm') for (const o of Haz.L) if (o.k < 2 && near2(o, p) < .3) { o.dmg = 0; o.f = null; o.t = o.T; }
  },
});
const FX2 = ['mend', 'fire', 'call', 'puff', 'mist', 'rage', 'land', 'shell', 'calm'];
