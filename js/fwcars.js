// 侵入禁止区域 東街区を走る車：政府軍の見回りの車と、組織の車。形は fwprops.js の WCar、道は WARD の格子を使う
// 車体は当たりの箱を持ち、弾も体も、主人公のバイクも止まる。前に人がいれば止まり、政府軍の車は戦いの近くで兵を降ろす
const WRoad = {
  V: [1290, 1380], H: [-120, -12, 55, 134], HALF: { 1290: 6, 1380: 7, '-120': 5, '-12': 7, 55: 5, 134: 4 }, E: null,
  // 交差点どうしを結ぶ道を、向きごとに調べる。停めた車や柱をよけて通れる横位置を、1mごとに決めておく
  build() {
    const E = this.E = {}, N = []; for (const x of this.V) for (const z of this.H) N.push([x, z]); const clear = (x, z, ver) => { const a = ver ? 1.18 : 3.0, b = ver ? 3.0 : 1.18; let ok = !World.low(x, z); World.near4(x - a, z - b, x + a, z + b, q => { if (q.y1 > .3 && q.y0 < 2.4 && !q.car && q.x1 > x - a && q.x0 < x + a && q.z1 > z - b && q.z0 < z + b) ok = false; }); return ok; };
    for (const a of N) for (const b of N) { const ver = a[0] === b[0], i = this.V.indexOf(a[0]) - this.V.indexOf(b[0]), j = this.H.indexOf(a[1]) - this.H.indexOf(b[1]); if (Math.abs(i) + Math.abs(j) !== 1) continue; const d = Math.sign(ver ? b[1] - a[1] : b[0] - a[0]), l = Math.abs(ver ? b[1] - a[1] : b[0] - a[0]), o = [], side = ver ? -d : d; let last = 1.7, ok = true; for (let k = 0; k <= l; k++) { const at = w => ver ? [a[0] + side * w, a[1] + d * k] : [a[0] + d * k, a[1] + side * w]; let f = null; for (const w of [1.7, 1.2, 2.2, .6, 2.7, 0, 3.2, -.8, 3.8, -1.6, 4.4, -2.4, -3.2]) if (clear(...at(w), ver) && (f === null || Math.abs(w - last) < Math.abs(f - last) - .9)) { f = w; if (Math.abs(w - last) < .7) break; } if (f === null) { if (k < 4 || k > l - 4) f = last; else { ok = false; break; } } o.push(last = f); }
      if (!ok) continue; for (let r = 0; r < 14; r++) for (let k = 1; k < o.length - 1; k++) o[k] = (o[k - 1] + o[k] * 2 + o[k + 1]) / 4; const h = this.HALF[ver ? b[1] : b[0]], h0 = this.HALF[ver ? a[1] : a[0]], p = []; for (let k = h0; k <= l - h; k++) p.push(ver ? [a[0] + side * o[k], a[1] + d * k] : [a[0] + d * k, a[1] + side * o[k]]); (E[a] ||= []).push({ p, to: b, from: a }); }
    // 行き止まりへ向かう道は使わない
    for (let c = 1; c;) { c = 0; for (const k in E) for (const e of E[k].slice()) if (!(E[e.to] || []).some(q => q.to + '' !== e.from + '')) { E[k].splice(E[k].indexOf(e), 1); c = 1; } }
  },
  bend(a, b) { const n = 9, c = Math.abs(a[a.length - 1][0] - a[a.length - 3][0]) > .5 ? [b[0][0], a[a.length - 1][1]] : [a[a.length - 1][0], b[0][1]], s = a[a.length - 1], e = b[0]; return Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]; }); },
};
Object.assign(War, {
  FLEET: [['wasuv', 'G', 0x626a50], ['wsuv', 'B', 0x2a1c3a], ['warm', 'G', 0x59614a], ['wpick', 'A', 0x7a2a24], ['wsedan', 'D', 0x23303e], ['wapick', 'G', 0x626a50], ['wsuv', 'C', 0xe8e2d4]],
  body(k, col) { const [fn, , , , o] = WCARS[k], b = new Builder(), c = { add: (m, g, q, k) => b.add(m === '*metal' ? 'metal' : m, g, q, m === '*metal' ? col : k) }; WCar[fn](c, o); const g = new THREE.Group(); for (const m in b.parts) { const q = new THREE.Mesh(slim(b.geometry(m, UVS[m])), World.mats[m]); q.castShadow = m === 'metal' && !Lite.on; q.receiveShadow = true; g.add(q); } return g; },
  rides: [], cT: 0,
  cars(n) { if (!n) for (const c of this.rides) this.park(c); },
  park(c) { c.on = false; c.g.visible = false; if (c.box) { World.unsolid(c.box); c.box = null; } },
  // 走る車を増やす。体は使う分だけ作る
  drive() {
    if (!WRoad.E) WRoad.build(); const P = G.player.p, max = Lite.on || Gfx.lite ? 1 : 2, on = this.rides.filter(c => c.on); if (on.length >= max) return; const f = on.some(c => c.fac === 'G') || (max > 1 && this.lastG) ? 0 : 1, L = this.FLEET.map((q, i) => [q, i]).filter(([q, i]) => (q[1] === 'G') == !!f && !on.some(c => c.i === i)); if (!L.length) return; const [[k, fac, col], i] = pick(L);
    const S = Object.values(WRoad.E).flat(); if (!S.length) return; for (let n = 0; n < 10; n++) { const e = pick(S), j = 2 + (Math.random() * (e.p.length - 8) | 0), [x, z] = e.p[j]; if (Math.hypot(x - P.x, z - P.z) > 98 || !this.hid(x, z, 36) || this.rides.some(c => c.on && Math.hypot(c.x - x, c.z - z) < 14)) continue; let c = this.rides.find(c => c.i === i); if (!c) { c = { i, k, fac, g: this.body(k, col), hw: WCARS[k][1], hl: WCARS[k][2], h: WCARS[k][3] }; G.scene.add(c.g); this.rides.push(c); } this.lastG = f; const q = e.p[j + 1]; Object.assign(c, { on: true, e, p: e.p, j, x, z, yaw: Math.atan2(x - q[0], z - q[1]), v: 6, box: null, hold: 0, wait: 0, drop: null, sT: 0, trip: 0 }); return; }
  },
  move(dt) {
    if ((this.cT -= dt) < 0) { this.cT = 2.4; this.drive(); } const P = G.player.p; for (const c of this.rides) {
      if (!c.on) continue; const d = Math.hypot(c.x - P.x, c.z - P.z); if (d > 122 || (d > 80 && this.hid(c.x, c.z)) || (c.wait > 24 && this.hid(c.x, c.z, 30))) { this.park(c); continue; }
      // 前に人や車がいれば止まる。戦いの場所へは近づきすぎない
      const S = G.rider ? 2.6 : 1.9, far = 4.6 + c.hl + c.v * .5; if ((c.hold -= dt) < 0) { c.hold = .12; let s = Traffic.ahead(c, P.x, P.z, far + 3, S) && P.y < 2; for (const u of this.live) if (!s && u.alive && Traffic.ahead(c, u.p.x, u.p.z, far, 1.6)) s = true; const o = Drive.car; if (!s && o && G.rider !== Drive && Traffic.ahead(c, o.x, o.z, far + 1, 1.7)) s = true; for (const q of this.rides) if (!s && q !== c && q.on && Traffic.ahead(c, q.x, q.z, far + 4, 2.4)) s = true; for (const f of this.fights) if (!s && c.fac !== 'G' && Traffic.ahead(c, f.x, f.z, 26, 16)) s = true; c.stop = s; }
      if (c.drop) { const l = Math.hypot(c.drop.x - c.x, c.drop.z - c.z); c.trip += dt; if (l < 27 || c.trip > 16) { c.park = 1; if (c.v < .3) { const at = c.drop; c.drop = null; c.sT = 13; for (const s of [-1, 1]) { const x = c.x + Math.cos(c.yaw) * s * (c.hw + .7), z = c.z - Math.sin(c.yaw) * s * (c.hw + .7), q = World.pos(World.near(World.cell(x, z))); this.put('G', q.x, q.z, Math.atan2(at.x - q.x, at.z - q.z), 'raid', { to0: at, alarm: G.time + 30 }); } Sound.play('door', { vol: .8, pos: new V3(c.x, 1, c.z), ref: 8 }); } } } if (c.sT > 0 && (c.sT -= dt) <= 0) c.park = 0;
      const stop = c.stop || c.park, top = c.p.length < 12 ? 3.8 : c.drop ? 9.5 : c.fac === 'G' ? 5.6 : 7.4; c.v = stop ? Math.max(0, c.v - 11 * dt) : Math.min(top, c.v + (c.v > top ? -9 * dt : 2.8 * dt)); c.wait = c.v < .2 && !c.park ? c.wait + dt : 0;
      let m = c.v * dt; while (m > 0) { const b = c.p[c.j + 1]; if (!b) { // 次の道。行き先があれば、そちらへ曲がる
          const k = c.e; if (c.bend) { c.bend = 0; c.p = k.p; c.j = 0; continue; } const L = WRoad.E[k.to].filter(e => e.to + '' !== k.from + ''), t = c.drop, e = t ? L.reduce((a, b) => Math.hypot(a.to[0] - t.x, a.to[1] - t.z) < Math.hypot(b.to[0] - t.x, b.to[1] - t.z) ? a : b) : pick(L); c.p = [c.p[c.p.length - 1], ...WRoad.bend(c.p, e.p), e.p[0]]; c.e = e; c.bend = 1; c.j = 0; continue; }
        const x = b[0] - c.x, z = b[1] - c.z, l = Math.hypot(x, z); if (l <= m) { c.x = b[0]; c.z = b[1]; c.j++; m -= l; } else { c.x += x / l * m; c.z += z / l * m; m = 0; } }
      const q = c.p[Math.min(c.j + 3, c.p.length - 1)], x = c.x - q[0], z = c.z - q[1]; if (Math.hypot(x, z) > .8) { const w = Math.atan2(x, z) - c.yaw; c.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * (1.2 + c.v * .55)); }
      c.g.visible = d < 110; c.g.position.set(c.x, 0, c.z); c.g.rotation.set(damp(c.g.rotation.x, stop && c.v > .4 ? -.02 : 0, 8, dt), c.yaw, 0, 'YXZ'); for (const o of c.g.children) if (o.material === World.mats.metal) o.castShadow = d < 34 && !Lite.on;
      if (!c.box || Math.hypot(c.x - c.bx, c.z - c.bz) > .22) { if (c.box) World.unsolid(c.box); const s = Math.abs(Math.sin(c.yaw)), t = Math.abs(Math.cos(c.yaw)), a = c.hw * t + c.hl * s, b = c.hw * s + c.hl * t; c.bx = c.x; c.bz = c.z; c.box = World.solid(c.x - a, 0, c.z - b, c.x + a, c.h, c.z + b, 'metal'); c.box.car = 1; this.shove(c, a, b); }
      if (c.v > .5 && d < 70 && (c.snd = (c.snd || 0) - dt) < 0) { c.snd = 1.05; Sound.play('car', { vol: c.k === 'warm' ? .8 : .5, rate: c.k === 'warm' ? .62 : .82 + c.v * .02, pos: new V3(c.x, 1, c.z), ref: 7 }); }
    }
  },
  // 箱が主人公に重なったら、近い側へ出す
  shove(c, a, b) { const p = G.player.p; if (p.y > c.h || G.rider) return; const x = p.x - c.x, z = p.z - c.z, r = .36, u = a + r - Math.abs(x), v = b + r - Math.abs(z); if (u <= 0 || v <= 0) return; const s = c.box; c.box = null; World.unsolid(s); if (u < v) World.move(p, Math.sign(x || 1) * u, 0, .34, 1.7); else World.move(p, 0, Math.sign(z || 1) * v, .34, 1.7); c.box = World.solid(s.x0, s.y0, s.z0, s.x1, s.y1, s.z1, s.s); c.box.car = 1; },
  // 近くを走っている政府軍の車に、駆けつけさせる
  carAid(at) { const c = this.rides.find(c => c.on && c.fac === 'G' && !c.drop && !c.park && Math.hypot(c.x - at.x, c.z - at.z) < 90); if (!c || !this.free('G')) return false; c.drop = at; c.trip = 0; return true; },
});
