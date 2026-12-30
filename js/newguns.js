// 新しい武器3つ：二丁拳銃「比翼」、チャージ銃「不知火」（どちらもガチャの★5）、投げナイフ「風切羽」（武器店 鉄火で売る）
// 性能の印。dual: 二丁で左右交互に撃つ（steady: 走っても散らない）　charge: 押し続けてため、離すと撃つ（eat: 最大で使う弾、low: ためないときの威力の割合、wide: 光の太さ）
// blade: 投げる刃（back: 気づいていない敵への倍率、fly: 速さ）
const NEWGUNS = [
  { id: 'p6', slot: 'pistol', star: 5, name: '比翼', note: '片方だけでは、飛べない。', trait: ['二丁撃ち', '左右を交互に撃ち続ける。走っても跳んでも弾が散らない。近いほど強く、離れると威力が落ちる。'], d: { cal: '二丁フルオート', dmg: 36, head: 3, rpm: 920, auto: true, mag: 48, res: 288, hip: .018, ads: .005, bloom: .0032, kick: .008, side: .0045, up: 1.2, back: 1, reload: 2.1, reloadE: 2.4, speed: 1.12, hipPos: [.115, -.115, -.37], dual: 1, steady: 1, near: 1, arm: { ...ARMS.pistol, c: [5.6, 1.6, 3], c2: [2, 4.6, 6] } }, pal: { slide: 0xf6eef4, blk: 0x3a1a48, gm: 0x7a4a86 }, opt: { comp: 1, glow: 0xff7ab8 }, orn: 'pair' },
  { id: 'r7', slot: 'rifle', star: 5, name: '不知火', note: '沖に灯る火の、正体は誰も見ていない。', trait: ['ため撃ち', '押し続けて力をため、離すと撃つ。約1秒でいっぱいになり、太い光が並んだ敵をまとめて貫く。ためるほど弾を使う（最大6発）。'], d: { cal: '蓄光砲', dmg: 400, head: 2, rpm: 50, auto: false, mag: 30, res: 180, hip: .02, ads: .0008, bloom: 0, kick: .05, side: .006, back: 3.4, up: 1.9, flash: .5, reload: 2.4, reloadE: 2.8, far: 1, fov: 38, gfov: 34, speed: .97, snd: 'beam', as: 'sniper', beam: .42, charge: { eat: 6, low: .11, wide: .42 }, arm: { ...ARMS.sniper, c: [.7, 3.4, 6.4], c2: [2.6, 5, 7], stop: .04 } }, pal: { tan: 0x1c4a8c, blk: 0x141a34, gm: 0x3a4670 }, opt: { beam: 1, glow: 0x58d8ff } },
  { id: 'th', slot: 'throw', star: 4, tek: 1, lim: 1, name: '風切羽', note: '羽音ひとつ、残さない。', trait: ['忍び刃', '音を立てない。気づいていない敵には2.8倍のダメージ。刺さったナイフは、近づくと拾える。'], pal: { slide: 0xdfe6f2, blk: 0x1c1a24, gm: 0x3c4258 } },
];
for (const i of NEWGUNS) { ITEMS.push(i); ITEM[i.id] = i; }
Object.assign(CUTS, {
  p6: { c: ['#2a0c34', '#d8408c', '#ffd0ec'], en: 'TWIN WINGS', mo: 'M50 56Q30 20 4 22q6 26 30 30-14 4-16 14 18 4 32-6zM50 56q20-36 46-34-6 26-30 30 14 4 16 14-18 4-32-6zM50 56v34', to: [-1.15, .16], spin: 9.4, tip: .3, roll: 0, from: [.6, .3, 0] },
  r7: { c: ['#04122e', '#1470d0', '#a0f0ff'], en: 'SHIRANUI', mo: 'M4 74q12-10 23 0t23 0 23 0 23 0M4 88q12-10 23 0t23 0 23 0 23 0M50 6q-14 22-14 34a14 14 0 0 0 28 0q0-12-14-34zM22 34q-6 10-6 15a6 6 0 0 0 12 0q0-5-6-15zM78 34q-6 10-6 15a6 6 0 0 0 12 0q0-5-6-15z', to: [-1.25, .1], spin: -2.6, tip: .2, roll: .4, from: [0, .1, 1.2] },
});
// 比翼：遊底の横に開く、小さな羽根
Star.ORN.pair = (b, g) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(i === 1 ? 'glow' : 'metal', limb([s * .0145, .006, .02 + i * .012], [s * (.03 + i * .003), .022 - i * .009, .062 + i * .02], .0036, .001, 6), null, i === 1 ? g : 0xf6eef4); b.add('glow', new THREE.TorusGeometry(.0125, .0016, 6, 24), xf(0, .003, -.157), g); };

// ---- 二丁拳銃。左の銃は右の写し。m.side は、いま撃った側（1が左） ----
const Dual = {
  make(m) {
    const t = m.two = new THREE.Group(); for (const c of m.g.children) if (c !== m.hand && c !== m.rh) { const q = c.clone(); t.add(q); if (c === m.bolt) t.bolt = q; if (c === m.mag) t.mag = q; } m.rh2 = m.rh.clone(); m.rh2.scale.x = -1; m.g.add(t, m.rh2); m.hand.visible = false; m.side = 1;
    m.show = () => { m.g.position.set(0, 0, 0); t.position.set(-.09, .062, -.055); t.rotation.set(.5, 0, 0); t.bolt.position.z = m.bolt.position.z = 0; t.mag.position.set(0, 0, 0); t.mag.rotation.set(0, 0, 0); t.mag.visible = true; }; m.show(); return m;
  },
  // 一人称。狙うと2丁を中央へ寄せる。撃った側だけが跳ねる
  fp(g, m, A, hx) {
    const L = m.side, c = kf(g.boltT, [[0, 0], [.02, 1], [.17, 0]]), t = m.two, both = g.reloading || !g.cur.ammo, z = m.bolt.position.z, r = g.reloading ? 1 - g.reloading / g.rDur : 0, k = r ? smooth(0, .15, r) * (1 - smooth(.86, 1, r)) : 0;
    m.g.position.set(.075 * A, 0, L ? 0 : c * .034); m.g.rotation.x = L ? 0 : c * .11; m.hand.visible = false; t.position.set(lerp(-2 * hx, -.15, A), 0, (L ? c * .034 : 0) - m.g.position.z); t.rotation.set((L ? c * .11 : 0) - m.g.rotation.x, -.07 * (1 - A), -k * .5); m.rh2.position.copy(t.position); m.rh2.rotation.copy(t.rotation);
    t.mag.position.copy(m.mag.position); t.mag.position.x *= -1; t.mag.rotation.copy(m.mag.rotation); t.mag.visible = m.mag.visible; t.bolt.position.z = both || L ? z : 0; if (!both && L) m.bolt.position.z = 0;
  },
  // 三人称と友達の体。左手の銃は、胴を親にして手の位置へ置く
  wear(b, m, g) {
    if (!m.two) { if (b.hold2) b.hold2.clear(); return; } if (!b.gun2) { b.gun2 = new THREE.Group(); b.hold2 = new THREE.Group(); b.hold2.rotation.y = Math.PI; b.gun2.add(b.hold2); b.bones[BONE.gun].parent.add(b.gun2); }
    if (!g.two) { const q = g.two = m.two.clone(); q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); q.scale.setScalar(1.06); q.traverse(o => { o.castShadow = true; }); const at = o => q.children[m.two.children.indexOf(o)]; if (!b.far) g.parts.push([m.two.bolt, at(m.two.bolt)], [m.two.mag, at(m.two.mag)]); } b.hold2.clear(); b.hold2.add(g.two);
  },
  muzzle(b, m) { return m.side && b.hold2?.children[0] || b.hold.children[0]; }, // いま撃った側の銃
};
{ const f = buildGun; buildGun = (slot, it, fit) => { const m = f(slot, it, fit); return it?.d?.dual ? Dual.make(m) : m; }; }

// ---- チャージ銃 ----
const Charge = {
  t: 0, k: 0, at: 0, tk: 0, man: false,
  sounds() {
    if (!Sound.ctx || Sound.buf.beam) return;
    Sound.gen('chg', .16, sr => { let p = 0; return t => { p += 6.283 * (420 + t * 900) / sr; return (Math.sin(p) + Math.sin(p * 2.01) * .4) * Math.exp(-t * 22) * Math.min(1, t * 400) * .5; }; });
    Sound.gen('beam', 1.3, sr => { let p = 0, q = 0, l = 0; return t => { p += 6.283 * (58 + 950 * Math.exp(-t * 13)) / sr; q += 6.283 * (240 + 2600 * Math.exp(-t * 7)) / sr; l += .35 * (Math.random() * 2 - 1 - l); return Math.tanh((Math.sin(p) * Math.exp(-t * 5.5) * 1.5 + Math.sin(q + Math.sin(p) * 2) * Math.exp(-t * 9) * .55 + l * Math.exp(-t * 7) * 1.1) * 1.5) * .9; }; }, 2);
    Sound.gen('zap', .34, sr => { let p = 0; return t => { p += 6.283 * (300 + 2300 * Math.exp(-t * 26)) / sr; return Math.tanh((Math.sin(p) + Math.sin(p * 1.5) * .4) * Math.exp(-t * 15) * 1.6) * .7; }; }, 2);
  },
  time(w) { return Math.max(.3, 60 / w.rpm - .25); }, // いっぱいになるまでの秒数。改造で連射が落ちると長くなる
  drop() { this.t = 0; this.man = false; },
  // held: 引き金を引いているか、照準が敵に合って自動で撃つとき
  step(held, pressed) {
    const g = G.gun, w = g.cur, I = G.input, dt = G.dt; if (G.time - this.at > dt * 1.5 + .05) this.drop(); this.at = G.time; this.sounds(); const hand = I.fire || pressed;
    if (g.swapTo || g.draw > .12 || g.throwT > 0 || g.reloading || g.cool > 0) return this.drop(); if (!w.ammo) { this.drop(); if (pressed) g.tryFire(true); return; }
    if (hand || held) { this.man = hand; const was = this.t; this.t = Math.min(1, this.t + dt / this.time(w)); if (this.t >= 1 && was < 1) { Sound.play('chg', { vol: .5, rate: 2.6 }); Sound.play('mark', { vol: .35, rate: 1.5 }); } else if (this.t < 1 && (this.tk -= dt) < 0) { this.tk = .11; Sound.play('chg', { vol: .1 + this.t * .22, rate: .8 + this.t * 1.3 }); } this.glow(g, w, dt); if (!hand && this.t >= 1) this.fire(g, w); return; }
    if (!this.t) return; if (this.man) return this.fire(g, w); this.t = Math.max(0, this.t - dt * 2.5); // 自動で狙っていた敵が外れたら、撃たずにおさめる
  },
  fire(g, w) { const E = w.charge.eat - 1, n = Math.min(w.ammo - 1, Math.round(E * this.t)); this.k = Math.min(this.t, n < Math.round(E * this.t) ? n / E : 1); w.ammo -= n; this.drop(); g.tryFire(true); g.cool = .25; },
  // 撃つ1発。ためた分だけ強く、太く、うるさい
  round(w) { const k = this.k, big = k > .5, c = w.charge; return { ...w, dmg: w.dmg * (c.low + (1 - c.low) * Math.pow(k, 1.3)), beam: big ? c.wide * k : 0, pierce: big ? 1 : 0, weak: big ? 0 : 1, as: big ? 'sniper' : 'pistol', snd: big ? 'beam' : 'zap', flash: w.flash * (.4 + .6 * k), kick: w.kick * (.2 + .8 * k), back: w.back * (.3 + .7 * k), up: w.up * (.3 + .7 * k), loud: (w.loud || 1) * (.6 + .6 * k) }; },
  glow(g, w, dt) {
    const k = this.t, m = w.m, p = g.toWorld(m.muzzle), c = Arms.of(w).c2; if (G.opt.tps) { G.body.aimT = Math.max(G.body.aimT, .3); const s = .12 + k * .5 + (k >= 1 ? Math.sin(G.time * 40) * .06 : 0); FX.glow.emit({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, r: c[0], gC: c[1], b: c[2], a: 1, s0: s, s1: s * .8, life: .03, fin: 999 }); } else { m.flash.visible = true; g.flashT = Math.max(g.flashT, .02); m.flash.scale.setScalar(.03 + k * .1); m.flash.rotation.z = G.time * 9; }
    if (Math.random() < dt * (18 + k * 40)) { const d = new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(), l = rand(.25, .5); FX.streak.spark(p.clone().addScaledVector(d, l), d.multiplyScalar(-l * 6), .16, c); } if (k >= 1) g.sr.v += rand(-.12, .12);
  },
  // 光が太いので、線から少し外れた敵にも当たる。壁の向こうには届かない
  near(e, o, d, max, r) {
    if (e.titan || e.bar || e.pal || e.veil) return null; let b = null; for (const p of [e.chestP, e.headP, e.hipP]) { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, t = x * d.x + y * d.y + z * d.z; if (t < .5 || t >= max) continue; const q = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)); if (q < r + .16 && (!b || t < b.t)) b = { t, part: 'body' }; }
    if (!b || !World.los(o, e.chestP)) return null; if (e.mark) e.zone = 'body'; return b;
  },
  // 銃口から開く、青い輪と光の束
  muzzle(w, p, f) { const c = Arms.of(w).c, c2 = Arms.of(w).c2, k = w.beam / w.charge.wide, Q = FX.pops, at = d => p.clone().addScaledVector(f, d), q = c.map(v => v * .36); FX.flashLight(p, 24 + 40 * k, .16, c2); G.shake(.1 + .2 * k); Gfx.kick((1 + 2.6 * k) * (1 - G.gun.ads * .4)); if (G.opt.tps) FX.glow.emit({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, r: c2[0], gC: c2[1], b: c2[2], a: 1, s0: .9 + k, s1: .5, life: .12, fin: 999 }); for (let i = 0; i < 3; i++) Q.add(at(.4 + i * .9), POP.ring, .9 + k * 1.2 - i * .3, .2 + i * .08, q, { ring: 1 }); Q.add(at(.3), POP.flare, .8 + k * .8, .12, q, { rot: .78 }); for (let i = 0; i < 16; i++) FX.streak.spark(p, f.clone().multiplyScalar(rand(6, 24)).add(new V3(rand(-3, 3), rand(-2, 3), rand(-3, 3))), rand(.15, .4), i % 2 ? c : c2); Post.shock(at(1), 2 + 1.5 * k, .8, .3); FX.blast(p, f, .6 + k * .9); },
  // 太い光の筋
  trail(w, a, b, d, L) { const S = FX.streak, c = Arms.of(w).c, B = w.beam; for (const [k, f, l] of [[.2, B * .8, .5], [.6, B * .4, .32], [1.4, B * .13, .2]]) S.push({ k: 2, a: a.clone(), b: b.clone(), t: 0, life: l, col: c.map(v => v * k), w: f }); for (let s = 3, i = 0; s < Math.min(L, 60); s += 4 + i, i++) FX.pops.add(a.clone().addScaledVector(d, s), POP.ring, 1 + B * 2, .26 + i * .04, c.map(v => v * .34), { ring: 1 }); for (let s = 1; s < Math.min(L, 40); s += 1.6) S.spark(a.clone().addScaledVector(d, s).add(new V3(rand(-.2, .2), rand(-.2, .2), rand(-.2, .2))), new V3(rand(-.8, .8), rand(-.2, 1.4), rand(-.8, .8)), rand(.25, .6), c); },
};
// 上下2本の砲身のあいだを、光る輪がつないでいる
Models.beam = o => {
  const b = new Builder(), g = new THREE.Group(), T = (r, t, z, m, c) => b.add(m, new THREE.TorusGeometry(r, t, 8, 28), xf(0, .001, z), c);
  b.add('metal', prof([[-.1, -.03], [.03, -.034], [.12, -.026], [.128, .012], [.112, .026], [-.085, .026], [-.104, .008]], .04, .004), null, K.gm); b.add('metal', prof([[-.06, .004], [.09, .004], [.078, .02], [-.05, .02]], .0445, .002), null, K.tan); addRail(b, .07, -.1, .0315);
  b.add('poly', prof([[-.042, -.036], [-.01, -.036], [-.014, -.055], [-.022, -.07], [-.026, -.09], [-.044, -.136], [-.05, -.139], [-.084, -.128], [-.086, -.122], [-.068, -.075], [-.06, -.05]], .029, .005), null, K.blk); chain(b, 'metal', [[0, -.036, -.04], [0, -.066, -.034], [0, -.068, .008], [0, -.044, .016]], .0028, K.gm, 6); chain(b, 'metal', [[0, -.036, -.012], [0, -.05, -.014], [0, -.06, -.02]], .0026, K.st, 6);
  // 肩当て：骨だけの三角
  b.add('metal', prof([[-.095, .022], [-.3, .018], [-.318, .004], [-.32, -.098], [-.3, -.104], [-.288, -.09], [-.19, -.026], [-.1, -.02]], .022, .003), null, K.blk); b.add('poly', prof([[-.31, .018], [-.33, .01], [-.332, -.1], [-.31, -.108]], .036, .004), null, K.dk); b.add('metal', prof([[-.18, .004], [-.29, .002], [-.29, -.062]], .025, .001), null, K.tan);
  // 砲身：2本の羽板、輪、芯
  for (const s of [-1, 1]) { b.add('metal', prof([[.12, s * .02], [.13, s * .034], [.4, s * .034], [.5, s * .046], [.53, s * .04], [.47, s * .022], [.4, s * .018]].map(p => [p[0], p[1] + .001]), .022, .003), null, K.tan); b.add('metal', prof([[.13, s * .034], [.4, s * .034], [.4, s * .04], [.15, s * .04]].map(p => [p[0], p[1] + .001]), .012, .001), null, K.gm); if (o.glow) for (const q of [-1, 1]) b.add('glow', Box(.0016, .003, .24), xf(q * .0116, s * .027 + .001, -.27), o.glow); }
  b.add('metal', CylZ(.017, .02, .05, 20), xf(0, .001, -.14), K.gm); b.add('metal', CylZ(.0045, .0045, .33, 10), xf(0, .001, -.29), K.st); for (let i = 0; i < 6; i++) { const z = -.185 - i * .042; T(.0175, .0036, z, 'metal', K.st); if (o.glow) T(.0125, .0026, z - .012, 'glow', o.glow); } b.add('metal', CylZ(.0115, .0135, .05, 18), xf(0, .001, -.465), K.gm); if (o.glow) T(.0128, .002, -.49, 'glow', o.glow); b.add('poly', CylZ(.0078, .0078, .002, 14), xf(0, .001, -.4915), K.dk);
  if (!o.ns) { b.add('metal', rbox(.016, .012, .05, .003), xf(0, .038, -.02), K.gm); b.add('metal', new THREE.TorusGeometry(.0165, .0026, 8, 32), xf(0, .062, -.03), K.gm); if (o.glow) b.add('glow', new THREE.SphereGeometry(.0011, 8, 6), xf(0, .062, -.03), o.glow); }
  b.add('poly', rbox(.034, .02, .1, .006), xf(0, -.05, -.24), K.blk); for (const z of [-.2, -.28]) b.add('metal', Box(.012, .02, .012), xf(0, -.038, z), K.gm);
  const rb = new Builder(); rightHand(rb, -.036, .032); const rh = rb.group(GunMats, 26); g.add(b.group(GunMats, 26), rh);
  // 光をためる筒（弾倉）と、後ろへ下がる留め具
  const mb = new Builder(); mb.add('metal', CylZ(.0235, .0235, .012, 20), xf(0, -.066, -.052), K.gm); mb.add('metal', CylZ(.0235, .0235, .012, 20), xf(0, -.066, -.128), K.gm); mb.add(o.glow ? 'glow' : 'metal', CylZ(.0165, .0165, .066, 18), xf(0, -.066, -.09), o.glow || K.st); for (let i = 0; i < 4; i++) mb.add('metal', Box(.005, .005, .07), xf(Math.sin(i * 1.571 + .785) * .02, -.066 + Math.cos(i * 1.571 + .785) * .02, -.09), K.gm); mb.add('metal', Box(.016, .02, .05), xf(0, -.038, -.09), K.gm); const mag = mb.group(GunMats, 26); g.add(mag);
  const sb = new Builder(); sb.add('metal', rbox(.05, .009, .03, .002), xf(0, .008, .045), K.st); const bolt = sb.group(GunMats, 26); g.add(bolt); const hand = leftHand(.026); hand.position.set(0, -.036, -.24); g.add(hand);
  return { g, rh, mag, bolt, boltTravel: .04, hand, handRest: hand.position.clone(), magHand: new V3(-.01, -.09, -.09), sight: new V3(0, .062, -.03), muzzle: new V3(0, .001, -.505), port: new V3(.024, .008, .03) };
};
{ const f = Models.rifle; Models.rifle = o => o.beam ? Models.beam(o) : f(o); }

// ---- 投げナイフ ----
Models.throw = () => {
  const g = new THREE.Group(), blade = () => { // 持ち手を原点に、刃を上へ
    const b = new Builder(); b.add('metal', prof([[-.0085, .012], [.0085, .012], [.0125, .05], [.0095, .1], [.001, .142], [-.0075, .1], [-.0105, .05]], .0052, .0018), null, K.slide); b.add('metal', prof([[-.0018, .02], [.0024, .02], [.002, .108], [-.0004, .114]], .0066, .0006), null, K.gm);
    b.add('poly', prof([[-.0105, .014], [.0125, .014], [.009, .003], [.0082, -.078], [-.0072, -.078], [-.0082, .003]], .009, .0025), null, K.blk); for (let i = 0; i < 6; i++) b.add('cloth', rbox(.0125, .0062, .0172, .002), xf(0, -.008 - i * .0115, -.0006, .22), i % 2 ? 0xb82848 : 0x2a2030); b.add('metal', new THREE.TorusGeometry(.0088, .0026, 8, 22).rotateY(Math.PI / 2), xf(0, -.0885, 0), K.gm); return b.group(GunMats, 26);
  };
  const kn = new THREE.Group(), rb = new Builder(); kn.add(blade()); kn.children[0].position.set(0, -.045, .03); kn.children[0].rotation.x = -.3; rightHand(rb, -.012, -.008); const rh = rb.group(GunMats, 26), hand = leftHand(.02), spare = new THREE.Group(); hand.position.set(-.12, -.05, .02); hand.visible = false; for (const s of [-1, 1]) { const q = kn.children[0].clone(); spare.add(q); } g.add(kn, rh, hand, spare); const no = new THREE.Group(); g.add(no);
  const m = { g, rh, mag: kn, bolt: no, boltTravel: 0, hand, spare, handRest: hand.position.clone(), magHand: hand.position.clone(), sight: new V3(0, .17, -.05), muzzle: new V3(0, .06, -.03), port: new V3() };
  // 店や装備の絵では、3本を扇に開いて見せる
  m.show = () => { kn.position.set(0, 0, 0); kn.rotation.set(0, 0, 0); kn.visible = spare.visible = true; const set = (q, a, x) => { q.position.set(x, 0, 0); q.rotation.set(a, 0, 0); }; set(kn.children[0], 1.22, .012); set(spare.children[0], 1.5, 0); set(spare.children[1], .94, -.012); g.position.set(0, 0, 0); };
  m.grip = () => { const q = kn.children[0]; q.position.set(0, -.045, .03); q.rotation.set(-.3, 0, 0); spare.visible = false; }; m.show(); return m;
};
const Throw = {
  L: [], live: 60, G0: 3.2, // live: 落ちたナイフが残る秒数、G0: 落ちていく速さ
  // 手もとの見え方。投げた瞬間は手から消え、次の1本を出す
  pose(g, w) { const m = w.m, t = g.boltT; m.grip(); m.mag.visible = w.ammo > 0 && !g.reloading && !(t > .05 && t < .3); const r = g.reloading ? Math.sin(clamp(1 - g.reloading / g.rDur, 0, 1) * Math.PI) : 0; return { tilt: kf(t, [[0, .5], [.07, -.75], [.2, -.6], [.42, 0]]) - r * .5, roll: kf(t, [[0, -.2], [.08, .25], [.42, 0]]), drop: -r * .16 }; },
  mesh() { if (!this.geo) { const b = new Builder(); b.add('metal', prof([[-.05, 0], [.02, .012], [.1, .0095], [.16, 0], [.1, -.0095], [.02, -.012]], .006, .002), null, 0xe8eef8); b.add('cloth', CylZ(.008, .008, .1, 8), xf(0, 0, .08), 0xb82848); b.add('metal', new THREE.TorusGeometry(.011, .003, 6, 14).rotateY(Math.PI / 2), xf(0, 0, .14), 0x3c4258); this.geo = Object.entries(b.parts).map(([k]) => [b.geometry(k, 4), k]); } const g = new THREE.Group(); for (const [q, k] of this.geo) { const m = new THREE.Mesh(q, World.mats[k]); m.castShadow = true; g.add(m); } g.scale.setScalar(1.35); return g; },
  put(n) { G.scene.add(n.m); this.L.push(n); const own = this.L.filter(q => !q.pal); if (own.length > 24) this.off(own[0]); return n; },
  off(n) { G.scene.remove(n.m); this.L = this.L.filter(q => q !== n); },
  clear() { for (const n of this.L) G.scene.remove(n.m); this.L = []; },
  look(n, d) { n.m.quaternion.setFromUnitVectors(new V3(0, 0, -1), d); },
  // 投げる。銃声も光もない
  go(spread, w) {
    const c = G.camera, a = rand(6.283), r = spread * Math.sqrt(Math.random()), d = new V3(Math.cos(a) * r, Math.sin(a) * r, -1).normalize().applyQuaternion(c.quaternion), o = Aim.bend(d) && G.opt.tps ? G.fromBody(d) : c.position, far = 24, v = w.fly * (w.reach || 1); d.y += this.G0 * far / 2 / (v * v); d.normalize(); G.shotsN++; Knife.sound(); const n = this.put({ m: this.mesh(), p: o.clone().addScaledVector(d, .3), v: d.clone().multiplyScalar(v), t: 3, w, free: Ammo.free, st: 0 }); n.m.position.copy(n.p); this.look(n, d); G.gun.sz.v += .5; Coop.toss({ p: n.p, v: n.v, t: 3, hot: w });
  },
  // 友達が投げた分。見た目だけ
  echo(p, v) { const n = this.put({ m: this.mesh(), p, v, t: 3, pal: 1, st: 0 }); n.m.position.copy(p); this.look(n, v.clone().normalize()); },
  hit(n, e, q, d) {
    const w = n.w, at = n.p.clone().addScaledVector(d, q.t), head = q.part === 'head'; if (q.part === 'shield') { FX.impact(at, d.clone().negate(), 'metal', .7); Foes.chip(e, w.dmg * .6); return this.fall(n, at); }
    const b = !e.mark && Knife.open(e), k = w.dmg * (head ? w.head * (1 + G.mods.head) : q.part === 'leg' ? .7 : 1) * (b ? w.back2 : 1); G.hits++; FX.pops.add(at, POP.spear, b ? 3 : 1.9, .15, [2.4, 2.5, 2.8], { rot: rand(-.5, .5) }); if (b) { FX.pops.add(at, POP.star2, 1.7, .14, [2.6, 2.1, 1.2]); Post.burst(.5); } if (G.opt.fxs) G.stop = Math.max(G.stop || 0, .03);
    if (!e.mark && G.opt.blood) FX.bleed(at, d, head, false); G.damage(e, k, d, q.part, 'knife'); if (e.mark) return this.fall(n, at); n.st = 2; n.e = e; n.g = e.gen || 0; n.of = at.sub(e.p); n.t = this.live; if (!e.alive) this.fall(n, n.p.copy(e.p).add(n.of));
  },
  // 地面へ落ちて寝る
  fall(n, p) { n.e = null; n.st = 1; n.t = this.live; n.p.copy(p); n.p.y = World.floor(p.x, p.z, p.y + .1) + .05; n.m.position.copy(n.p); n.m.rotation.set(0, rand(6.28), 0); },
  tick(dt) {
    const P = G.player.p; for (const n of this.L.slice()) {
      n.t -= dt; if (n.t <= 0 || (n.w && n.free !== Ammo.free)) { this.off(n); continue; }
      if (!n.st) {
        n.v.y -= this.G0 * dt; const L = n.v.length() * dt, d = n.v.clone().normalize(), h = World.ray(n.p, d, L + .05); let best = h ? h.t : L, e = null, q; if (!n.pal) for (const x of G.enemies) { if (!x.alive) continue; const y = x.hit(n.p, d, best); if (y) { best = y.t; e = x; q = y; } }
        if (e) { this.hit(n, e, q, d); continue; } if (h) { n.p.addScaledVector(d, Math.max(0, h.t - .1)); n.st = 1; n.t = n.pal ? 6 : this.live; FX.impact(n.p, h.n, h.s, .5, true); Sound.play(h.s === 'metal' ? 'ping' : 'woodhit', { vol: .4, pos: n.p }); if (h.b?.ref && !n.pal) G.hitBarrel(h.b.ref, n.w.dmg * .5); if (n.p.y - World.floor(n.p.x, n.p.z, n.p.y + .1) > 2.3) this.fall(n, n.p); } else { n.p.addScaledVector(n.v, dt); this.look(n, d); if ((n.k = !n.k)) FX.streak.spark(n.p, new V3(-d.x, -d.y, -d.z), .1, [1.4, 1.7, 2.2]); } n.m.position.copy(n.p); continue;
      }
      if (n.st === 2) { const e = n.e; if (!e.alive || (e.gen || 0) !== n.g) this.fall(n, (e.gen || 0) !== n.g ? n.p : n.p.copy(e.p).add(n.of)); else { n.p.copy(e.p).add(n.of); n.m.position.copy(n.p); } }
      if (n.pal || G.state !== 'play') continue; const x = Math.hypot(n.p.x - P.x, n.p.z - P.z), y = n.p.y - P.y; if (x > 110) { this.off(n); continue; } if (x < 45 && (n.gl = (n.gl || 0) - dt) < 0) { n.gl = .9; FX.pops.add(n.p.clone().setY(n.p.y + .12), POP.star2, .55, .3, [1.6, 1.9, 2.5]); }
      if (x < 1.7 && y > -.8 && y < 2.6) this.take(n);
    }
  },
  // 拾う。手に6本あれば予備へ
  take(n) { const w = Object.values(G.gun.w).find(w => w.blade); if (!w) return; if (w.ammo < w.mag && !G.gun.reloading) w.ammo++; else if (w.left < Ammo.cap('throw')) w.left++; else return; this.off(n); Sound.play('pin', { vol: .45, rate: 1.3 }); G.feed(`ナイフを拾った　${w.ammo + w.left}本`); },
  // 店の品。買うと、持てるだけのナイフも付いてくる
  ware() { const i = ITEM.th; return { ...gunWare(i), mail: 0, price: 8000, tag: '投げナイフ', text: '音を立てず、気づいていない敵に大ダメージ。刺さったナイフは拾って、また投げられる。', buy: () => { Hunter.s.owned.th = 1; const n = WDEF.throw.mag + Math.round(WDEF.throw.res * AMMOT.carry); if (Ammo.k) Ammo.k.throw = n; if (Ammo.s.k) Ammo.s.k.throw = n; Life.stat('buy'); } }; },
};
