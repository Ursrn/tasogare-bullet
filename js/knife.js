// ナイフ：すぐそばの敵を切る。弾は使わない。まだ気づいていない敵と、背中を向けた敵には深く入る
// ボタンは、敵が届く近さにいるときだけ出す。右手の銃はそのままで、左手で振る
const KNIFE = { dmg: 115, back: 2.6, reach: 2.7, wait: .5, swing: .34 };
const Knife = {
  t: 0, cool: 0, tgt: null, side: 1,
  can() { return G.state === 'play' && !G.safe && !G.load && !G.rider && !G.player.climb && G.player.hp > 0 && !Coop.place && !Race.on; },
  // 届く敵。正面に近いほうを選ぶ。壁ごしには届かない
  find() {
    const P = G.player, a = P.yaw; let b = null, bs = 1e9; for (const e of G.enemies) { if (!e.alive || e.pal || e.mark || e.veil) continue; const x = e.p.x - P.p.x, z = e.p.z - P.p.z, d = Math.hypot(x, z), R = KNIFE.reach + (e.titan ? 2.2 : 0); if (d > R || Math.abs((e.y || 0) - P.p.y) > 1.6) continue; const f = (-Math.sin(a) * x - Math.cos(a) * z) / (d || 1), s = d - f * 1.5; if (f < -.2 && d > 1.2) continue; if (s < bs && (e.titan || World.los(P.eye, e.chestP))) { bs = s; b = e; } } return b;
  },
  // 気づいていない、または背中を向けているか
  open(e) { return !e.titan && !e.bar && (e.calm || Math.cos(Math.atan2(G.player.p.x - e.p.x, G.player.p.z - e.p.z) - e.yaw) < -.35); },
  use() {
    if (!this.can() || this.cool > 0) return; const e = this.find(), P = G.player; if (!e && G.touch) return; this.cool = KNIFE.wait; this.t = G.gun.knifeT = KNIFE.swing; this.side = -this.side; this.hit = e; this.done = 0; if (G.gun.throwT > 0) G.gun.throwT = 0; G.gun.cool = Math.max(G.gun.cool, .24); Aim.ready(false); this.sound(); if (e) { const w = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z) - P.yaw; P.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * .6; } this.arc(P, P.yaw, this.side);
  },
  sound(pos) { if (Sound.ctx && !Sound.buf.knife) Sound.gen('knife', .22, sr => { let a = 0, b = 0; return t => { const n = Math.random() * 2 - 1, f = 900 + 5200 * Math.sin(Math.min(1, t / .16) * Math.PI), q = 1 - Math.exp(-6.283 * f / sr); a += q * (n - a); b += .08 * (a - b); return (a - b) * 1.6 * Math.sin(Math.min(1, t / .2) * Math.PI); }; }); Sound.play('knife', pos ? { vol: .5, pos, ref: 6 } : { vol: .6 }); },
  // 白い弧。自分のも友達のも、同じ1枚を使いまわす
  arc(P, yaw, side) { if (!this.m) { this.m = Slash.mesh(); Slash.pool.splice(Slash.pool.indexOf(this.m), 1); this.m.visible = false; } const m = this.m, d = new V3(-Math.sin(yaw), 0, -Math.cos(yaw)); this.k = 0; m.visible = true; m.position.copy(P.eye).addScaledVector(d, 1.05).setY(P.eye.y - .38); m.quaternion.setFromUnitVectors(new V3(0, 0, -1), d); m.rotateX(-1.25); m.rotateZ(side * .5); this.q0 = m.quaternion.clone(); this.s0 = side; m.children[0].material.color.setRGB(1.5, 1.7, 2.1); m.children[1].material.color.setRGB(1.6, 1.6, 1.7); },
  strike(e) {
    const P = G.player, b = this.open(e), d = new V3(e.p.x - P.p.x, 0, e.p.z - P.p.z).normalize(), at = e.chestP.clone(), n = KNIFE.dmg * (b ? KNIFE.back : 1) * (1 + (G.mods.dmg || 0)); if (e.shp > 0) { Foes.chip(e, n * .7); FX.impact(at.addScaledVector(d, -.4), d.clone().negate(), 'metal', .7); return; }
    FX.pops.add(at, POP.spear, b ? 3.2 : 2.2, .16, [2.4, 2.5, 2.8], { rot: this.side * .7 }); if (G.opt.blood) FX.bleed(at, d, false, false); if (b) { FX.pops.add(at, POP.star2, 1.8, .14, [2.6, 2.1, 1.2]); Post.burst(.5); } if (G.opt.fxs) G.stop = Math.max(G.stop || 0, .045); G.shake(.12); G.damage(e, n, d, 'body', 'knife'); if (!e.alive) Life.stat('knife');
  },
  tick(dt) {
    this.cool = Math.max(0, this.cool - dt); if (this.t > 0) { this.t = Math.max(0, this.t - dt); G.gun.knifeT = this.t; if (!this.done && this.t < KNIFE.swing * .68) { this.done = 1; const e = this.hit; if (e?.alive && this.can()) this.strike(e); } }
    const m = this.m; if (m?.visible) { this.k += dt / .17; if (this.k >= 1) m.visible = false; else { m.scale.setScalar(1.02 + this.k * .28); m.quaternion.copy(this.q0); m.rotateZ(this.s0 * (this.k - .5) * -1.5); const o = Math.sin(Math.min(1, this.k * 1.3 + .25) * Math.PI); for (const c of m.children) c.material.opacity = o; } }
    const e = this.can() ? this.find() : null, b = $('bv'); if ((e !== this.tgt || !e !== b.hidden)) { this.tgt = e; b.hidden = !e; } if (e) b.classList.toggle('deep', this.open(e));
  },
  // 左手に持つ刃。体ごとに1本ずつ作る
  blade(w) { if (w.kn) return w.kn; const b = new Builder(); b.add('metal', prof([[-.01, -.012], [.15, -.014], [.2, .006], [.14, .016], [-.01, .014]], .007, .002), xf(0, 0, 0, -Math.PI / 2), 0xd8dee8); b.add('metal', Box(.03, .012, .05), xf(0, .01, 0), 0x2a2a32); b.add('cloth', Cyl(.012, .013, .1, 8), xf(0, .06, 0), 0x1c1a20); const g = w.kn = new THREE.Group(); for (const k in b.parts) { const m = new THREE.Mesh(b.geometry(k, 4), World.mats[k]); m.castShadow = true; g.add(m); } if (w.rig?.new) { g.position.set(-.020, -.108, .062); g.rotation.set(-1.25, 0, 0); g.scale.setScalar(1.15); w.bones[14].add(g); } else { g.position.set(0, -.29, .02); w.bones[BONE.fal].add(g); } return g; },
  // 左手の道すじ。u: 0〜1、戻り値は [位置, 強さ, 上体のひねり]
  pose(w, u) { const s = [[0, .42], [.3, .46], [.62, -.2], [1, -.05]], x = kf(u, s), y = kf(u, [[0, .2], [.3, .42], [.62, .22], [1, .08]]), z = kf(u, [[0, .1], [.3, .12], [.48, .5], [.62, .42], [1, .2]]); return [new V3(x, y, z), kf(u, [[0, 0], [.16, 1], [.74, 1], [1, 0]]), kf(u, [[0, 0], [.28, .55], [.6, -.6], [1, 0]])]; },
};
