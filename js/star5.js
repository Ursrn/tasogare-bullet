// ★5武器だけの撃ち方（特性）。性能の表（bounty.js の d）に書いた数が効き目の強さになる
// rush: 当て続けるほど連射が速い　wall: 薄い壁を抜ける枚数　hop: 近くの敵へ跳ねる回数　hot: 何発撃ち続けると弾が燃えるか
// pull: 着弾点へ吸い寄せる半径　wave: 近くで倒したときの衝撃波の威力　last: 弾倉の最後の1発の倍率
const Star = {
  FIRE: { c: [6, 2.2, .4], c2: [7, 3, .5] }, GOLD: { c: [6, 4.4, 1.2], c2: [7, 5, 1.6] },
  rush: 0, rushT: 0, holes: [], busy: false,
  // ---- 撃つとき ----
  rate(w) { return w.rush ? 1 + w.rush * this.rush / 20 : 1; },
  // これから出る1発。特別な弾のときだけ、性能を写して書きかえる（w.ammo は撃ったあとの残り）
  round(w, shots) {
    if (w.slash && Slash.n >= w.slash.n) Slash.cut(w); if (w.charge) return Charge.round(w);
    if (w.last && !w.ammo) return { ...w, dmg: w.dmg * w.last, pierce: 1, kind: 'sniper', snd: 'sniper', hush: 0, flash: .6, kick: w.kick * 2.6, back: 3.6, arm: { ...ARMS.sniper, ...this.GOLD } };
    if (w.hot && shots >= w.hot) return { ...w, burn: Math.max(w.burn || 0, .5), arm: { ...ARMS.lmg, ...this.FIRE } }; return w;
  },
  // 薄い壁を抜けて、最後に止まった所を返す。抜けた所は holes に残す
  through(w, o, d) {
    const H = this.holes = []; let h = World.ray(o, d, 150), at = 0; const p = o.clone();
    while (h && h.b && !h.b.ref && H.length < w.wall) {
      const b = h.b, out = k => Math.max((b[k + '0'] - p[k]) / d[k], (b[k + '1'] - p[k]) / d[k]), e = Math.min(...['x', 'y', 'z'].map(k => Math.abs(d[k]) < 1e-6 ? Infinity : out(k))); if (!(e - h.t < 1.8)) break;
      H.push({ t: at + h.t, n: h.n, s: h.s, e: at + e }); at += e + .02; p.copy(o).addScaledVector(d, at); if (at > 140) return null; h = World.ray(p, d, 150 - at);
    }
    if (h) h.t += at; return h;
  },
  // t の先まで届くまでに抜けた壁で、落ちた威力の割合
  thin(w, t) { return w.wall ? Math.pow(.8, this.holes.filter(h => h.t < t).length) : 1; },
  marks(o, d, t) { for (const h of this.holes) if (h.t < t) for (const [q, n] of [[h.t, h.n], [h.e, h.n.clone().negate()]]) { const p = o.clone().addScaledVector(d, q); FX.impact(p, n, h.s, .8, true); FX.decal(p, n, .16); FX.pops.add(p.addScaledVector(n, .1), POP.ring, 1.5, .3, [1.2, 1.8, 2.6], { ring: 1 }); } },
  // ---- 当たったとき ----
  hit(w, e, p, d) {
    if (w.rush && this.at !== G.time) { this.at = G.time; this.rush = Math.min(20, this.rush + 1); this.rushT = 1.2; }
    if (w.slash) Slash.add(w); if (w.toll || w.frost) Lim.hit(w, e); if (!w.hop) return; const seen = new Set([e]); let from = e.alive ? e.chestP : p, L = 7.5;
    for (let k = 0; k < w.hop; k++) {
      let to = null, l = L; for (const q of G.enemies) { if (!q.alive || q.pal || seen.has(q)) continue; const r = q.chestP.distanceTo(from); if (r < l && World.los(from, q.chestP)) { l = r; to = q; } } if (!to) return;
      const D = to.chestP.clone().sub(from).normalize(), end = to.chestP.clone(); FX.streak.tracer(from, end, w.arm.c); FX.pops.add(end, POP.star2, .8, .12, [.8, 2.2, 2]); G.damage(to, w.dmg * .6, D, 'body', w.kind); Parts.hit(w, to, w.dmg * .6, D); seen.add(to); from = end;
    }
  },
  miss(w) { if (w.rush) this.rush = Math.max(0, this.rush - 2); },
  // 自分が倒した。春雷を近くで決めたときは、まわりへ衝撃波が走る
  kill(e, head) {
    Lim.kill(e, head); const w = G.gun.cur, P = G.player.p; if (!w?.wave || this.busy || G.gun.since > .6 || Range.course || Math.hypot(e.p.x - P.x, e.p.z - P.z) > 11) return; const c = e.chestP.clone(), R = 6.5; this.busy = true;
    for (const [s, l] of [[4, .26], [9, .4]]) FX.pops.add(e.p.clone().setY(e.p.y + .15), POP.ring, s, l, [2.4, 2.2, .8], { ring: 1, flat: 1 }); FX.pops.add(c, POP.star, 3, .14, [2.4, 2.3, 1.4]); Post.shock(c, 6, 1, .4); FX.flashLight(c, 90, .2, [6, 5.4, 2]); G.shake(.4); Sound.play('sniper', { vol: .5, rate: .6, pos: c, ref: 16 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; FX.streak.spark(c, new V3(Math.cos(a) * 15, rand(-.5, 2.5), Math.sin(a) * 15), rand(.2, .42), i % 2 ? [6, 5.4, 1.6] : [2, 4.6, 6]); }
    try { for (const q of G.enemies.slice()) { if (q === e || !q.alive || q.pal) continue; const l = q.chestP.distanceTo(c); if (l > R || !World.los(c, q.chestP)) continue; const D = q.p.clone().sub(e.p).setY(0).normalize(), n = w.wave * (1 - l / R * .5); if (q.shp > 0) Foes.chip(q, n); if (this.moves(q)) World.move(q.p, D.x * 1.3, D.z * 1.3, .35, 1.7); G.damage(q, n, D, 'body', 'shotgun'); } } finally { this.busy = false; }
  },
  // 動かしてよい相手か。2人のとき、敵の位置を決めるのは親の端末だけ
  moves(e) { return !e.mark && !e.titan && !e.boss && !Duo.guest; },
  // ---- 渦潮：着弾点で渦を巻き、まわりの敵を引き寄せてから爆発する。真を返す間は爆発しない ----
  sink(n, dt) {
    const R = n.hot.pull, p = n.p; if (n.sunk === undefined) { n.sunk = .8; n.v.set(0, 0, 0); n.p.y = Math.max(.3, n.p.y); n.m.position.copy(n.p); Sound.play('rise', { vol: .8, rate: 1.5, pos: p, ref: 16 }); Post.shock(p, 5, .8, .7); }
    n.sunk -= dt; n.t = 0; n.v.set(0, 0, 0); n.m.rotation.y += dt * 26; const a = n.sunk * 13; if ((n.rt = (n.rt || 0) - dt) < 0) { n.rt = .09; FX.pops.add(p, POP.ring, R * .9 * clamp(n.sunk / .8, .2, 1), .24, [.5, 1.6, 2.6], { ring: 1, flat: 1 }); FX.flashLight(p, 40, .12, [1, 3, 6]); }
    for (let i = 0; i < 4; i++) { const b = a + i * 1.57 + rand(.5), r = R * rand(.35, .85), x = Math.cos(b), z = Math.sin(b); FX.streak.spark(new V3(p.x + x * r, p.y + rand(-.1, 1.4), p.z + z * r), new V3((-x * 1.1 - z * .8) * r * 4, rand(-.6, .4), (-z * 1.1 + x * .8) * r * 4), .24, i % 2 ? [.8, 3.4, 6] : [3, 5, 6]); }
    for (const e of G.enemies) {
      if (!e.alive || e.pal) continue; const x = p.x - e.p.x, z = p.z - e.p.z, l = Math.hypot(x, z); if (l > R || l < .8 || Math.abs(e.p.y - p.y) > 3.5) continue; const s = Math.min(l - .7, (7 + 5 * (1 - l / R)) * (e.boss ? .3 : 1) * dt);
      if (e.mark) { if (!Range.course) e.tow(x / l * s, z / l * s); } else if (!e.titan && !Duo.guest) World.move(e.p, x / l * s, z / l * s, .35, 1.7);
    }
    return n.sunk > 0;
  },
  // ---- 毎フレーム ----
  tick(dt) {
    const g = G.gun, w = g.cur; if (!w) return; if (this.cw !== w) { this.cw = w; this.rush = 0; Slash.n = Lim.n = 0; } Slash.tick(dt); if ((this.rushT -= dt) < 0 && this.rush) this.rush = Math.max(0, this.rush - dt * 16);
    // 朧月でのぞいている間は、壁の向こうの敵にも頭の上の印が付く
    if (w.wall && g.ads > .6 && !G.safe) { const f = new V3(0, 0, -1).applyQuaternion(G.camera.quaternion), c = G.camera.position, q = new V3(); for (const e of G.enemies) if (e.alive && !e.mark) { const l = q.copy(e.chestP).sub(c).length(); if (l < 80 && q.dot(f) / l > .94) e.shown = Math.max(e.shown || 0, .15); } }
    this.gauge(w, g);
  },
  // 弾数の下の細い帯。特性のたまり具合を見せる
  gauge(w, g) {
    const k = w.charge ? Charge.t : w.slash ? Math.min(1, Slash.n / w.slash.n) : w.toll ? Lim.n / w.toll.n : w.rush ? this.rush / 20 : w.hot ? g.since < .3 ? Math.min(1, g.shots / w.hot) : 0 : w.last ? w.ammo === 1 ? 1 : 0 : -1, t = k < 0 ? '' : `${Math.round(k * 25)}`; if (t === this.gt) return; this.gt = t; const e = $('wtr'); e.hidden = k < 0; e.classList.toggle('max', k >= .99); e.firstElementChild.style.width = k * 100 + '%';
  },

  // ---- 新しい7丁だけの飾り。銃のモデルに足す ----
  ORN: {
    // 韋駄天：後ろへ流れる羽根
    wing(b, g) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b.add('metal', prof([[0, 0], [.02, .002], [.1, .034 - i * .006], [.03, .012]], .004, .001), xf(s * .029, .004 + i * .004, -.36 + i * .075, 0, s * .22, s * -.35), 0xf4f0ff); b.add('glow', Box(.002, .003, .062), xf(s * (.033 + i * .001), .01 + i * .005, -.4 + i * .075, .2, s * .22), g); } b.add('glow', new THREE.TorusGeometry(.031, .0022, 6, 28), xf(0, .001, -.14), g); },
    // 朧月：銃身にかかる月の輪
    moon(b, g) { b.add('glow', new THREE.TorusGeometry(.046, .0032, 8, 40, 4.6), xf(0, .003, -.56, 0, 0, .9), g); b.add('metal', new THREE.TorusGeometry(.053, .0045, 8, 40, 4.6), xf(0, .003, -.56, 0, 0, .9), 0xd8dcf0); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 1.2; b.add('metal', limb([Math.sin(a) * .012, .003 + Math.cos(a) * .012, -.56], [Math.sin(a) * .05, .003 + Math.cos(a) * .05, -.56], .003), null, 0xd8dcf0); } b.add('glow', CylZ(.0285, .0285, .003, 28), xf(0, .078, -.228), g); },
    // 千鳥：左右に開いた小さな翼
    bird(b, g) { for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const a = .5 + i * .3; b.add(i % 2 ? 'glow' : 'metal', limb([s * .022, .012, -.1 + i * .018], [s * (.022 + Math.cos(a) * .05), .012 + Math.sin(a) * .045, -.06 + i * .03], .0045, .0014, 6), null, i % 2 ? g : 0xf4fffa); } } b.add('glow', new THREE.ConeGeometry(.007, .024, 8).rotateX(-Math.PI / 2), xf(0, .024, -.335), g); },
    // 野火：放熱孔から漏れる火の色と、炎の形の銃口
    fire(b, g) { for (let a = 0; a < 6; a++) for (let i = 0; i < 6; i++) b.add('glow', Box(.007, .0036, .019), xf(Math.sin(a * 1.047) * .0262, .004 + Math.cos(a * 1.047) * .0262, -.19 - i * .04, 0, 0, -a * 1.047), g); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.add('metal', limb([Math.sin(a) * .018, .004 + Math.cos(a) * .018, -.7], [Math.sin(a + .5) * .03, .004 + Math.cos(a + .5) * .03, -.775 - i % 2 * .02], .005, .001, 6), null, i % 2 ? 0xff7a20 : 0xffc040); } },
    // 渦潮：砲身を巻く三重の輪
    swirl(b, g) { [.056, .048, .04].forEach((r, i) => { b.add('glow', new THREE.TorusGeometry(r, .0026, 8, 40, 5.2), xf(0, .02, -.24 - i * .062, .14, 0, i * 2.1), g); b.add('metal', new THREE.TorusGeometry(r + .005, .0034, 8, 40, 5.2), xf(0, .02, -.24 - i * .062, .14, 0, i * 2.1), 0xd0ecff); }); for (const s of [-1, 1]) b.add('metal', prof([[0, 0], [.1, .004], [.1, .012], [.02, .03]], .006, .001), xf(s * .034, .03, -.18, 0, 0, s * -.6), 0xd0ecff); },
    // 春雷：機関部から銃身へ走る稲妻
    bolt(b, g) { for (const s of [-1, 1]) chain(b, 'glow', [[s * .0215, .018, .08], [s * .0215, -.012, .03], [s * .0215, .014, .012], [s * .0215, -.016, -.07], [s * .02, .012, -.1], [s * .019, -.004, -.2], [s * .019, .022, -.225], [s * .0175, .004, -.42]], .0026, g, 5); for (const s of [-1, 1]) b.add('metal', limb([s * .012, .02, -.5], [s * .03, .045, -.58], .005, .001, 6), null, 0xffe060); },
    // 切り札：遊底に刻んだひし形と、長い銃口
    card(b, g) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add('glow', Box(.0016, .011, .011), xf(s * .0138, .0035, .02 - i * .024, .785), i === 1 ? 0xff3050 : g); b.add('metal', rbox(.028, .036, .075, .005), xf(0, .001, -.142), 0x181420); b.add('glow', Box(.0288, .002, .06), xf(0, .008, -.142), g); b.add('glow', Box(.0288, .002, .06), xf(0, -.008, -.142), g); b.add('metal', CylZ(.0075, .0075, .004, 14), xf(0, .003, -.181), 0xffc840); },
  },
  dress(m, it) { const b = new Builder(); this.ORN[it.orn](b, it.opt.glow); m.g.add(b.group(GunMats, 26)); return m; },
};
