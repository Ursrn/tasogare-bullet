// 武器の改造：スコープ、銃口、弾の種類を付け替える。一度買った部品は、合う銃ならどれにでも何度でも付け替えられる
// kinds: 付けられる銃の種類、fn: 性能への効果、c: 部品と弾の色、up / dn: 良くなる点と悪くなる点
const PKALL = Object.keys(KINDS).filter(k => k !== 'throw'), PKGUN = PKALL.filter(k => k !== 'launcher');
const PARTS = {
  scope: {
    dot: { name: 'ドットサイト', cost: 600, kinds: PKALL, c: 0xff4a5a, up: ['構えるのが速い', '狙いながら速く歩ける'], dn: ['遠くは大きく見えない'], ic: '<path d="M22 70h56v12H22z"/><path d="M28 70V28q0-10 10-10h24q10 0 10 10v42"/><circle cx="50" cy="44" r="5" class="a"/>', fn: w => { w.aim = (w.kind0 === 'pistol' ? .14 : w.scope ? .28 : .2) * .6; w.scope = 0; w.fov = Math.max(w.fov, 54); w.gfov = Math.max(w.gfov, 40); w.stride = .8; } },
    x3: { name: '3倍スコープ', cost: 900, kinds: ['rifle', 'smg', 'lmg', 'sniper', 'pistol'], c: 0x40d0ff, up: ['3倍に拡大', '狙ったときに弾が散りにくい'], dn: ['腰だめの弾が少し散る'], ic: '<path d="M14 36h16l6 6h28l6-6h16v28H70l-6-6H36l-6 6H14z"/><path d="M40 58v16h20V58"/><path d="M50 42v-8" class="a"/>', fn: w => { w.scope = 1; w.fov = 23; w.aim = .24; w.slow = .5; w.ads *= .55; w.hip *= 1.1; } },
    x8: { name: '8倍スコープ', cost: 1800, kinds: ['rifle', 'lmg', 'sniper'], c: 0x9a6bff, up: ['8倍に拡大', '狙った弾がほとんど散らない'], dn: ['構えるのが遅い', '腰だめが散る', '足が少し遅い'], ic: '<path d="M8 30h20l8 9h28l8-6h20v34H72l-8-6H36l-8 9H8z"/><path d="M38 61v15h24V61"/><path d="M50 39V26M44 26h12" class="a"/>', fn: w => { w.scope = 1; w.fov = 8.5; w.aim = .34; w.slow = .28; w.ads *= .3; w.hip *= 1.25; w.speed *= .95; } },
    heat: { name: '熱視スコープ', cost: 3600, kinds: ['rifle', 'smg', 'lmg', 'sniper'], c: 0xff8a2a, up: ['壁の向こうの敵の位置が見える（的には反応しない）', '4倍に拡大'], dn: ['構えるのが遅い', '足が少し遅い'], ic: '<path d="M16 28h68v40H16z"/><path d="M36 68v12h28V68"/><path d="M50 60q-13-6-8-17 4 3 5 0 1-6 5-9 0 7 5 11 5 9-7 15z" class="a"/>', fn: w => { w.scope = 1; w.heat = 1; w.fov = 17; w.aim = .3; w.slow = .4; w.ads *= .5; w.hip *= 1.15; w.speed *= .95; } },
  },
  muzzle: {
    sup: { name: 'サプレッサー', cost: 1200, kinds: ['rifle', 'smg', 'pistol', 'sniper', 'lmg'], c: 0x5a6a8a, no: it => it.opt?.sup && 'もともと消音器つき', up: ['銃声が小さく、遠くの敵に気づかれない'], dn: ['威力が6%落ちる'], ic: '<path d="M8 42h18v16H8z"/><path d="M26 32h62v36H26z"/><path d="M40 32v36M54 32v36M68 32v36" class="a"/>', fn: w => { w.flash = .1; w.hush = 1; w.dmg *= .94; } },
    comp: { name: 'コンペンセイター', cost: 900, kinds: PKGUN, c: 0xffb020, up: ['反動が3割減る'], dn: ['銃声が大きく、遠くの敵にも気づかれる'], ic: '<path d="M8 42h24v16H8z"/><path d="M32 30h46v40H32z"/><path d="M44 30v14M56 30v14M68 30v14M40 22l-5-9M56 20V9M72 22l5-9" class="a"/>', fn: w => { w.kick *= .7; w.side *= .7; w.up *= .8; w.loud = 1.5; } },
    long: { name: 'ロングバレル', cost: 1600, kinds: PKALL, c: 0x40d0a0, up: ['威力が8%上がる', '遠くでも威力が落ちにくい'], dn: ['腰だめが散る', '足が少し遅い'], ic: '<path d="M6 36h22v28H6z"/><path d="M28 43h58v14H28z"/><path d="M86 38h8v24h-8z"/><path d="M36 30h40M68 23l9 7-9 7" class="a"/>', fn: w => { w.dmg *= 1.08; w.reach = 1.5; w.fly = 1.35; w.hip *= 1.2; w.speed *= .95; } },
    choke: { name: '絞り銃口', cost: 1200, kinds: ['shotgun'], c: 0xff5a8a, up: ['散弾が4割まとまり、離れても当たる'], dn: ['連射が少し遅い'], ic: '<path d="M8 32h30l22 8h30v20H60l-22 8H8z"/><path d="M68 46h16M68 54h16" class="a"/>', fn: w => { w.hip *= .6; w.ads *= .6; w.reach = 1.25; w.rpm = Math.round(w.rpm * .92); } },
  },
  ammo: {
    hollow: { name: '炸裂弾', cost: 1400, kinds: PKGUN, c: 0xffd84a, t: [[5, 4, 1], [6, 3.4, .8]], up: ['体に当てた威力が25%上がる'], dn: ['頭への威力が25%落ちる', '盾には半分しか効かない'], ic: '<path d="M34 86V40q2-18 10-26l6 10 6-10q8 8 10 26v46z"/><path d="M34 72h32" class="a"/><path d="M20 24l-9-7M80 24l9-7M18 40H7M82 40h11" class="a"/>', fn: w => { w.soft = 1.25; w.head *= .75; } },
    ap: { name: '徹甲弾', cost: 1800, kinds: PKGUN.filter(k => k !== 'sniper'), c: 0x5ac8ff, t: [[1.2, 3.4, 5.4], [2, 4, 6]], up: ['敵と盾を貫いて、奥の敵にも当たる'], dn: ['威力が12%落ちる'], ic: '<path d="M36 88V46L50 10l14 36v42z"/><path d="M36 74h28M50 10v36" class="a"/>', fn: w => { w.pierce = 1; w.reach = (w.reach || 1) * 1.2; w.dmg *= .88; } },
    fire: { name: '焼夷弾', cost: 2200, kinds: PKALL, c: 0xff6a20, t: [[6, 2, .3], [6, 1.6, .3]], up: ['当てた敵が3秒燃えて、威力の45%を追加で受ける'], dn: ['当てたときの威力が18%落ちる'], ic: '<path d="M50 92q-28-8-24-36 7 6 11 2Q34 32 54 10q-2 18 12 30 5-4 5-11 9 16 7 34-4 24-28 29z"/><path d="M50 84q-12-6-8-20 5 3 8-8 12 10 10 18-2 8-10 10z" class="a"/>', fn: w => { w.burn = .45; w.dmg *= .82; } },
    bounce: { name: '跳弾', cost: 2800, kinds: PKGUN, c: 0x7aff9a, t: [[1, 5, 2], [1.4, 6, 2.6]], up: ['壁や地面で一度はね返り、近くの敵へ向かう'], dn: ['威力が10%落ちる', 'はね返った弾は威力7割'], ic: '<path d="M8 84h84" /><path d="M12 22l32 56 34-46" class="a"/><path d="M80 48V28L62 36" class="a"/>', fn: w => { w.bounce = 1; w.dmg *= .9; } },
    wide: { name: '広域弾', cost: 1800, kinds: ['launcher'], c: 0xb48cff, t: [[3, 1.6, 5], [4, 2, 6]], up: ['爆発の届く範囲が35%広がる'], dn: ['威力が15%落ちる'], ic: '<circle cx="50" cy="50" r="13"/><circle cx="50" cy="50" r="28" class="a"/><path d="M50 14V4M50 96V86M14 50H4M96 50H86"/>', fn: w => { w.blast = 1.35; w.dmg *= .85; } },
  },
};
const PSLOT = { scope: 'スコープ', muzzle: '銃口', ammo: '弾の種類', tune: '調整' }, PEMPTY = { scope: null, muzzle: null, ammo: null };
const Parts = {
  on: null, direct: false, cat: 'scope', sel: null, trial: null, pre: null, msg: '',
  // ---- 保存。Life の記録の中に parts として入る。own: 買った部品、fit: 銃ごとの組み合わせ ----
  fresh() { return { own: {}, fit: {} }; },
  load(o) {
    const s = this.fresh(); if (!o || typeof o !== 'object') return s; const has = (a, k) => Object.prototype.hasOwnProperty.call(a, k);
    for (const c in PARTS) for (const k in PARTS[c]) if (o.own?.[k]) s.own[k] = 1;
    for (const id in o.fit || {}) { if (!has(ITEM, id) || !isGun(ITEM[id])) continue; const f = {}; for (const c in PARTS) { const k = o.fit[id]?.[c]; if (typeof k === 'string' && has(PARTS[c], k) && s.own[k] && !this.no(c, k, ITEM[id])) f[c] = k; } if (Object.keys(f).length) s.fit[id] = f; } return s;
  },
  get s() { return Life.s.parts; },
  // ---- いまの組み合わせ。射撃場で試している間は、そちらを使う ----
  saved(id) { return { ...PEMPTY, ...Life.s?.parts.fit[id], tune: Life.s?.tune[id] || null }; },
  fit(id) { return this.pre?.id === id ? this.pre.f : this.trial?.[id] || this.saved(id); },
  tune(id) { return this.fit(id).tune; },
  key(it) { if (!isGun(it)) return it.id; const f = this.fit(it.id); return f.scope || f.muzzle || f.ammo ? `${it.id}~${f.scope || ''}.${f.muzzle || ''}.${f.ammo || ''}` : it.id; },
  // 付けられない理由。付けられるときは空
  no(c, k, it) { const p = PARTS[c][k]; return !p.kinds.includes(it.slot) ? 'この銃には付かない' : p.no?.(it) || ''; },
  // 組み合わせを変えたつもりで f を呼ぶ
  as(id, ch, f) { const was = this.pre; this.pre = { id, f: { ...this.fit(id), ...ch } }; try { return f(); } finally { this.pre = was; } },
  apply(w, it) {
    const f = this.fit(it.id); w.kind0 = it.slot; if (it.opt?.sup) { if (f.muzzle) w.flash = WDEF[it.slot].flash; else w.hush = 1; }
    for (const c in PARTS) { const p = PARTS[c][f[c]]; if (!p) continue; p.fn(w); if (c === 'ammo') { w.cal += '・' + p.name; w.arm = { ...ARMS[it.slot], c: p.t[0], c2: p.t[1] }; } } return w;
  },

  // ---- 弾の効き目 ----
  // 離れるほど威力が落ちる割合。reach: 届く距離の伸び
  fall(w, d) { d /= w.reach || 1; return w.far ? 1 : w.near ? clamp(1.25 - d / 42, .4, 1.1) : w.pellets ? clamp(1.25 - d / 26, .25, 1) : clamp(1.2 - d / 90, .6, 1); },
  // 焼夷弾。当てた威力の一部を、3秒かけて追加で与える
  hit(w, e, n, d) { if (!w.burn || !e.alive) return; const g = e.gen || 0, b = e.burn?.g === g && e.burn.t > 0 ? e.burn : e.burn = { g, n: 0, k: .5 }; b.n += n * w.burn; b.t = 3; b.d = d.clone(); },
  tick(dt) {
    for (const e of G.enemies) {
      const b = e.burn; if (!b) continue; if (!e.alive || (e.gen || 0) !== b.g || b.t <= 0) { e.burn = null; continue; } b.t -= dt; b.k -= dt;
      if (Math.random() < dt * 26) { const p = new V3().lerpVectors(e.hipP, e.headP, Math.random()); p.x += rand(-.2, .2); p.z += rand(-.2, .2); FX.streak.spark(p, new V3(rand(-.5, .5), rand(1, 2.6), rand(-.5, .5)), rand(.2, .5), [6, rand(1.4, 3), .3]); } if (Math.random() < dt * 5) FX.puff(e.chestP.x, e.headP.y, e.chestP.z, [.3, .26, .3], { vx: rand(-.2, .2), vy: rand(.6, 1.2), vz: rand(-.2, .2), s0: .12, s1: .5, a: .3, life: rand(.5, 1), drag: 1, fin: 60 });
      if (b.k <= 0) { b.k += .5; const n = b.n / Math.max(1, Math.ceil(b.t / .5)); b.n -= n; if (n >= .5) G.damage(e, n, b.d, 'body', 'burn'); }
    }
  },
  // 跳弾。はね返った向きの近くに敵がいれば、そちらへ曲がる
  bounce(w, p, d, n, far, i) {
    const o = p.clone().addScaledVector(n, .04), r = d.clone().addScaledVector(n, -2 * d.dot(n)).normalize(); let a = .5, to = null; for (const e of G.enemies) { if (!e.alive || e.pal) continue; const q = e.chestP.clone().sub(o), l = q.length(); if (l > 26 || l < .3) continue; const k = Math.acos(clamp(q.divideScalar(l).dot(r), -1, 1)); if (k < a && World.los(o, e.chestP)) { a = k; to = q; } } if (to) r.copy(to);
    const h = World.ray(o, r, 40); let L = h ? h.t : 40, en = null, part; for (const e of G.enemies) { if (e.pal) continue; const q = e.hit(o, r, L); if (q) { L = q.t; en = e; part = q.part; } } const end = o.clone().addScaledVector(r, L); if (i < 1 || i % 3 === 0) { FX.streak.tracer(o, end, w.arm.c); FX.pops.add(o, POP.flare, .5, .1, [1.2, 2.4, 1.5], { rot: rand(3) }); }
    if (!en) { if (h && !h.b?.ref) FX.impact(end, h.n, h.s, .5, true); return; } if (part === 'shield') { FX.impact(end, r.clone().negate(), 'metal', .6, true); return Foes.chip(en, w.dmg * .7); }
    if (!G.counted) { G.hits++; G.counted = true; } G.damage(en, w.dmg * .7 * this.fall(w, far + L), r, part === 'head' ? 'head' : 'body', w.kind); if (i % 3 === 0) Arms.strike(w, end, r, false, !en.alive);
  },

  // ---- 銃に付いた部品の形 ----
  dress(m, slot, f) {
    const b = new Builder(), g = m.g, col = (c, k) => PARTS[c][k].c, L = CylZ, lens = (y, z, r, c, a, face) => { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide })); q.position.set(0, y, z); (face || g).add(q); };
    if (f.scope) {
      const [y0, z0] = { rifle: [.032, -.02], smg: [.041, -.05], lmg: [.058, -.02], shotgun: [.025, 0], pistol: [.0155, .035], sniper: [.028, -.03], launcher: [.058, -.06] }[slot], c = col('scope', f.scope), k = f.scope, sm = slot === 'pistol' ? .8 : 1, to = slot === 'pistol' ? m.bolt : g, s = new Builder(), h = y0 + { dot: .029, x3: .035, x8: .041, heat: .036 }[k] * sm;
      if (k === 'dot') { s.add('metal', rbox(.03 * sm, .012, .05 * sm, .003), xf(0, y0 + .005, z0), K.gm); for (const q of [-1, 1]) s.add('metal', Box(.004, .042 * sm, .03), xf(q * .02 * sm, h, z0 - .012), K.gm); s.add('metal', Box(.044 * sm, .004, .034), xf(0, h + .021 * sm, z0 - .012), K.gm); s.add('metal', Box(.044 * sm, .005, .016), xf(0, h - .02 * sm, z0 - .012), K.gm); s.add('glow', Box(.03 * sm, .002, .003), xf(0, h + .0238 * sm, z0 - .012), c); lens(h, z0 - .012, .018 * sm, 0x6a90a8, .16, to); lens(h, z0 - .011, .0011, 0xff2020, 1, to); }
      else if (k === 'heat') { s.add('metal', rbox(.05, .05, .1, .006), xf(0, h, z0), K.gm); s.add('poly', rbox(.056, .02, .06, .004), xf(0, h, z0 + .004), K.blk); s.add('metal', rbox(.022, .02, .06, .003), xf(0, y0 + .006, z0), K.gm); s.add('poly', L(.021, .021, .022, 20), xf(0, h, z0 - .058), K.dk); s.add('poly', L(.017, .02, .03, 18), xf(0, h, z0 + .062), K.dk); s.add('glow', Box(.052, .004, .03), xf(0, h + .016, z0 - .028), c); lens(h, z0 - .0695, .018, c, .85); lens(h, z0 + .0775, .014, 0x301008, .9); }
      else { const l = (k === 'x3' ? .062 : .098) * sm, r = (k === 'x3' ? .019 : .021) * sm, R = (k === 'x3' ? .023 : .029) * sm; s.add('metal', L(r * .82, r * .82, l * 2, 20), xf(0, h, z0), K.dk); s.add('metal', L(R, r * .82, l * .3, 24), xf(0, h, z0 - l * .75), K.dk); s.add('metal', L(R, R, l * .36, 24), xf(0, h, z0 - l * 1.05), K.gm); s.add('metal', L(r, r, l * .4, 24), xf(0, h, z0 + l * .85), K.gm); s.add('metal', Cyl(.008, .008, .014, 14), xf(0, h + r, z0), K.gm); s.add('metal', Cyl(.008, .008, .014, 14).rotateZ(Math.PI / 2), xf(r, h, z0), K.gm); for (const q of [-.42, .42]) s.add('metal', rbox(.02 * sm, h - y0, .014, .003), xf(0, (h + y0) / 2 - .004, z0 + q * l), K.gm); s.add('glow', L(R * 1.02, R * 1.02, .004, 24), xf(0, h, z0 - l * 1.1), c); lens(h, z0 - l * 1.235, R * .9, c, .6, to); lens(h, z0 + l * 1.055, r * .85, 0x182838, .85, to); }
      to.add(s.group(GunMats, 26)); m.sight = new V3(0, h, k === 'dot' ? z0 : z0 + .03);
    }
    if (f.muzzle) {
      const k = f.muzzle, c = col('muzzle', k), y = m.muzzle.y, r = { rifle: .0115, smg: .017, lmg: .019, shotgun: .0135, pistol: .0085, sniper: .013, launcher: .029 }[slot], z = m.muzzle.z + .034, len = { sup: slot === 'pistol' ? .12 : .16, comp: .062, long: slot === 'pistol' ? .09 : .15, choke: .06 }[k], C = z - len / 2, tip = z - len;
      if (k === 'sup') { const R = Math.max(.0175, r + .003); b.add('metal', L(R, R, len, 20), xf(0, y, C), K.gm); for (const q of [.12, .5, .88]) b.add('metal', L(R + .001, R + .001, .008, 20), xf(0, y, z - len * q), q === .5 ? c : K.dk); }
      if (k === 'comp') { const R = r + .007; b.add('metal', rbox(R * 2, R * 2, len, .004), xf(0, y, C), K.gm); for (const q of [.3, .55, .8]) { b.add('poly', Box(R * 1.3, .002, .008), xf(0, y + R, z - len * q), K.dk); for (const s of [-1, 1]) b.add('poly', Box(.002, R * 1.2, .008), xf(s * R, y, z - len * q), K.dk); } b.add('glow', Box(R * 2 + .002, .003, .003), xf(0, y + R * .5, tip + .002), c); }
      if (k === 'long') { b.add('metal', L(r + .004, r + .004, .036, 18), xf(0, y, z - .018), K.gm); b.add('metal', L(r * .86, r * .9, len, 18), xf(0, y, C), K.gm); for (const q of [.4, .6]) b.add('metal', L(r + .0015, r + .0015, .006, 18), xf(0, y, z - len * q), K.dk); b.add('metal', L(r + .003, r + .003, .018, 18), xf(0, y, tip + .009), c); }
      if (k === 'choke') { b.add('metal', L(r + .002, r + .006, len, 20), xf(0, y, C), K.gm); for (const q of [.3, .5, .7]) b.add('metal', L(r + .0066, r + .0066, .005, 20), xf(0, y, z - len * q), c); }
      b.add('poly', L(r * .62, r * .62, .002, 14), xf(0, y, tip - .0005), K.dk); g.add(b.group(GunMats, 26)); m.muzzle = new V3(0, y, tip - .014);
    }
    // 弾の種類は、弾倉の光る帯で見分ける
    if (f.ammo && m.mag) { const x = new THREE.Box3().setFromObject(m.mag), a = x.getSize(new V3()), q = x.getCenter(new V3()), s = new Builder(); if (slot === 'pistol') s.add('glow', Box(a.x * .8, .004, .03), xf(q.x, x.min.y + .004, q.z + a.z * .28), col('ammo', f.ammo)); else for (const u of [-1, 1]) s.add('glow', Box(.0025, .012, .03), xf(q.x + u * a.x / 2, q.y - a.y * .06, q.z), col('ammo', f.ammo)); m.mag.add(s.group(GunMats, 26)); }
    return m;
  },

  // ---- 改造の画面。装備（gear）の中と、射撃場の受付で同じものを使う ----
  open(id, direct) { if (G.state !== 'gear') { Home.sel = null; Home.slot = GUNS.find(k => Hunter.s.equip[k] === id) || 'w1'; Home.gear(); } this.on = id; this.direct = !!direct; this.pick(); Sound.ui('uiGo'); this.draw(); },
  // 戻るを押したとき。開いていれば閉じて装備へ。店から直接来たときは、そのまま店へ戻る
  shut() { if (!this.on || G.state !== 'gear') return false; const d = this.direct; this.on = null; $('gear').classList.remove('benching'); if (d) return false; Home.gear(); return true; },
  pick() { if (!this.list().length) this.cat = 'tune'; const f = this.fit(this.gun().id); this.sel = f[this.cat] || this.list()[0]; this.msg = ''; },
  gun() { return Range.on ? Range.gun(Range.slot) : ITEM[this.on]; },
  list(c = this.cat) { return c === 'tune' ? Object.keys(TUNE) : Object.keys(PARTS[c]).filter(k => PARTS[c][k].kinds.includes(this.gun().slot)); },
  def(c, k) { return c === 'tune' ? { ...TUNE[k], ic: PTUNE[k] } : PARTS[c][k]; },
  // 装備の画面に出す、いまの組み合わせ
  chips(id) { const f = this.fit(id); return Object.keys(PSLOT).filter(c => c === 'tune' || ITEM[id].slot !== 'throw').map(c => `<span class="${f[c] ? 'on' : ''}"><small>${PSLOT[c]}</small>${f[c] ? this.def(c, f[c]).name : 'なし'}</span>`).join(''); },
  cost(id, f) { const s = this.saved(id); let n = 0; for (const c in PARTS) if (f[c] && !this.s.own[f[c]]) n += PARTS[c][f[c]].cost; return n + (f.tune && f.tune !== s.tune ? TUNE[f.tune].cost : 0); },
  same(a, b) { return Object.keys(PSLOT).every(c => (a[c] || null) === (b[c] || null)); },
  draw() {
    const R = Range.on, box = $(R ? 'rgbox' : 'bench'); $('gear').classList.toggle('benching', !!this.on && !R); if (!R && !this.on) return; if (R && Range.tab !== 'mod') return; if (!R) Home.purse();
    if (!this.list().length) this.cat = 'tune'; const it = this.gun(), id = it.id, f = this.fit(id), own = Hunter.s.owned[id], c = this.cat, L = this.list(); if (!L.includes(this.sel)) this.sel = f[c] && L.includes(f[c]) ? f[c] : L[0]; const k = this.sel, p = this.def(c, k), on = f[c] === k, why = c === 'tune' ? '' : this.no(c, k, it), y = box.querySelector('.bnc')?.scrollTop || 0;
    const now = Hunter.weapon(it), nx = on || why ? now : this.as(id, { [c]: k }, () => Hunter.weapon(it)), bar = (n, q, max, t, inv) => { const a = q(now), b = q(nx), P = v => clamp(v / max * 100, 3, 100), d = Math.abs(a - b) < max * .002 ? '' : b > a ? 'gain' : 'loss'; return `<div class="bar ${d}"><span>${n}</span><i><u style="width:${P(Math.min(a, b)).toFixed(1)}%"></u>${d ? `<s style="left:${P(Math.min(a, b)).toFixed(1)}%;width:${(P(Math.max(a, b)) - P(Math.min(a, b))).toFixed(1)}%"></s>` : ''}</i><b class="num">${t(nx)}</b></div>`; }, R2 = v => Math.round(v);
    const bars = bar('威力', w => w.dmg * (w.pellets || 1), 260, w => R2(w.dmg) + (w.pellets ? `×${w.pellets}` : '')) + bar('連射', w => w.rpm, 1200, w => w.rpm) + bar('弾数', w => w.mag, 110, w => w.mag) + bar('腰だめ', w => 1 / w.hip, 66, w => R2(1 / w.hip)) + bar('反動の軽さ', w => 1 / w.kick, 160, w => R2(1 / w.kick)) + bar('構える速さ', w => 1 / (w.aim || (it.slot === 'pistol' ? .14 : w.scope ? .28 : .2)), 12, w => `${(w.aim || (it.slot === 'pistol' ? .14 : w.scope ? .28 : .2)).toFixed(2)}秒`);
    const img = this.as(id, on || why ? {} : { [c]: k }, () => Thumb.gun(it)), has = q => c !== 'tune' && this.s.own[q];
    const cards = L.map(q => { const d = this.def(c, q), o = f[c] === q, x = c !== 'tune' && this.no(c, q, it); return `<button data-pp="${q}" class="${o ? 'on' : ''} ${x ? 'out' : ''}" aria-pressed="${q === k}"><svg viewBox="0 0 100 100" style="--c:${c === 'tune' ? '#ffb020' : '#' + d.c.toString(16).padStart(6, '0')}" aria-hidden="true">${d.ic}</svg><span><b>${d.name}</b><em class="num">${x || (o ? R ? '試し中' : '装着中' : has(q) ? '持っている' : yen(d.cost))}</em></span>${d.up ? `<ul>${d.up.map(t => `<li>${t}</li>`).join('')}${d.dn.map(t => `<li class="bad">${t}</li>`).join('')}</ul>` : `<ul><li class="nt">${d.text}</li></ul>`}</button>`; }).join('');
    let ft; if (R) { const sv = this.saved(id), n = this.cost(id, f), df = !this.same(f, sv); ft = `<p role="status">${this.msg || (!own ? '借りた銃でも試せる。買って付けられるのは自分の銃だけ' : df ? '試すのは無料。気に入ったら、この組み合わせのまま買える' : '部品を選ぶと、すぐ付く。試すのは無料')}</p>${df ? `<button data-pa="undo">元に戻す</button>${own ? `<button class="go" data-pa="buy">${n ? `<i class="num">${yen(n)}</i>で決める` : 'この組み合わせにする'}</button>` : ''}` : ''}`; }
    else { const paid = c === 'tune' || !this.s.own[k]; ft = `<p role="status">${this.msg || (c === 'tune' ? '調整は、替えるたびに代金がかかる' : paid ? '一度買えば、ほかの銃にも付け替えられる' : '付け替えは何度でも無料')}</p>` + (why ? `<button class="go" disabled>${why}</button>` : on ? '<button data-pa="off">外す</button>' : `<button class="go" data-pa="fit">${paid ? `<i class="num">${yen(p.cost)}</i>${c === 'tune' ? 'で調整する' : 'で買って付ける'}` : '付ける'}</button>`); }
    const guns = R ? GUNS.map((q, i) => [q, Range.gun(q), i]) : GUNS.map((q, i) => [q, ITEM[Hunter.s.equip[q]], i]);
    box.innerHTML = `<div class="bnl"><nav class="bng">${guns.map(([q, g, i]) => `<button data-pg="${q}" aria-pressed="${g.id === id}"><small>武器${i + 1}</small>${g.name}</button>`).join('')}</nav><div class="bnp"><img src="${img}" alt=""><h3>${it.name}<small>${KINDS[it.slot]}</small></h3></div><div class="bnb">${bars}</div></div><div class="bnr"><nav class="bnt">${Object.keys(PSLOT).filter(q => this.list(q).length).map(q => `<button data-pc="${q}" aria-pressed="${q === c}">${PSLOT[q]}<small>${f[q] ? this.def(q, f[q]).name : 'なし'}</small></button>`).join('')}</nav><div class="bnc">${cards}</div><div class="bnf">${ft}</div></div>`; box.querySelector('.bnc').scrollTop = y;
  },
  // 押されたボタンが改造のものなら true
  click(b) {
    const d = b.dataset, R = Range.on; if (!d.pp && !d.pc && !d.pa && !d.pg) return false; const id = this.gun().id;
    if (d.pg) { if (R) { Range.slot = d.pg; if (G.gun.cur.id !== d.pg) G.gun.set(d.pg); } else this.on = Hunter.s.equip[d.pg]; this.pick(); Sound.ui('uiTap'); } else if (d.pc) { this.cat = d.pc; this.pick(); Sound.ui('uiTab'); }
    else if (d.pp) { this.sel = d.pp; this.msg = ''; if (!R) Sound.ui('uiTap'); else { const f = this.fit(id), no = this.cat !== 'tune' && this.no(this.cat, d.pp, ITEM[id]); if (no) { this.msg = no; Sound.play('dry', { vol: .5 }); } else this.wear(id, { ...f, [this.cat]: f[this.cat] === d.pp ? null : d.pp }); } }
    else if (d.pa === 'undo') this.wear(id, this.saved(id)); else if (d.pa === 'buy') this.pay(id, this.fit(id)); else this.pay(id, { ...this.fit(id), [this.cat]: d.pa === 'off' ? null : this.sel });
    this.draw(); return true;
  },
  // 射撃場で試す。手に持っている銃がその場で変わる
  wear(id, f) { if (this.same(f, this.saved(id))) delete this.trial[id]; else this.trial[id] = { ...f }; Range.arm(Range.slot); Range.zero(); Sound.play('magin', { vol: .6 }); this.msg = ''; },
  // 支払って、組み合わせを保存する
  pay(id, f) {
    const n = this.cost(id, f), S = Hunter.s; if (!S.owned[id]) return; if (S.money < n) { Sound.play('dry', { vol: .6 }); this.msg = `あと ${yen(n - S.money)} 足りません`; return; } S.money -= n; const q = {}; for (const c in PARTS) if (f[c]) { q[c] = f[c]; this.s.own[f[c]] = 1; }
    if (Object.keys(q).length) this.s.fit[id] = q; else delete this.s.fit[id]; if (f.tune) Life.s.tune[id] = f.tune; else delete Life.s.tune[id]; if (this.trial) { delete this.trial[id]; Range.arm(Range.slot); G.loaded = JSON.stringify([S.equip, Life.s.tune, Life.s.parts.fit]); } Life.check(); Hunter.save(); Sound.play(n ? 'coin' : 'bolt', { vol: .6 }); if (n) Sound.play('bolt', { vol: .6, delay: .18 }); this.msg = n ? `${yen(n)} を支払って付けた` : '付け替えた';
  },
};
const PTUNE = {
  light: '<path d="M14 70q24-46 72-54-6 48-52 58z"/><path d="M10 88l50-46M36 56h22" class="a"/>',
  heavy: '<path d="M18 86V44q0-16 9-24 9 8 9 24v42zM42 86V44q0-16 9-24 9 8 9 24v42z"/><path d="M78 74V30M68 42l10-12 10 12" class="a"/>',
  mag: '<path d="M30 10h38l8 78H38z"/><path d="M34 28h36M36 46h36M38 64h36" class="a"/>',
  grip: '<path d="M34 10h32v14l-6 8 4 44q0 14-14 14t-14-14l4-44-6-8z"/><path d="M42 44h16M42 56h16M42 68h16" class="a"/>',
};
document.getElementById('bench').onclick = e => { const b = e.target.closest('button'); if (b) Parts.click(b); };
FEATS.push({ id: 'bench', name: '自分だけの一丁', text: '1つの銃に、スコープ、銃口、弾の種類をすべて付ける', f: () => Object.values(Life.s.parts.fit).some(f => f.scope && f.muzzle && f.ammo) ? 1 : 0, n: 1 });
MSGS.push({ id: 'a19', from: 'ritsu', if: () => Life.n('kills') > 10, t: ['スコープ、銃口、弾。付け替えの部品をそろえた。', 'smile|買う前に、地下の射撃場で試せる。迷うなら撃ってから決めて。'], g: ['equipment', 'w1', '装備を開く'] });
