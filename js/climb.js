// よじ登り：目の前の障害物の上へ上がる。専用のボタンは増やさず、ジャンプで登る。空中で縁に届いたときも、そのままつかまる
const Climb = {
  MAX: 2.75, hot: null, t: 0,
  // 進みたい向き。止まっているときは見ている向き
  dir(x, y) { const P = G.player, s = Math.sin(P.yaw), c = Math.cos(P.yaw); if (Math.hypot(x, y) < .25) return { x: -s, z: -c }; const a = x * c + y * s, b = y * c - x * s, l = Math.hypot(a, b); return { x: a / l, z: b / l }; },
  clear(x, z, y0, y1, r) { let ok = true; World.near4(x - r, z - r, x + r, z + r, b => { if (b.y1 > y0 && b.y0 < y1 && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) ok = false; }); return ok; },
  // 屋根づたいに入りこんだ、出口のない隙間からは、高い所にも登れるようにする
  max(p) { if (p.y > .3 || p.y < -.2 || Pair.boxed(p, 1)) return this.MAX; const c = World.cell(p.x, p.z), n = World.N; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (!World.grid[c + j * n + i]) return this.MAX; return 12; },
  // 登れる縁を探す。lo: これより低い段差は対象にしない
  find(d, lo, hi, reach = 1.05) {
    const p = G.player.p; if ((City.here || Term.fl) && (G.safe || Range.on)) return null; const top = p.y + hi;
    for (let t = .38; t <= reach; t += .11) {
      const x = p.x + d.x * t, z = p.z + d.z * t, L = []; World.near4(x, z, x, z, b => { if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 >= p.y + lo && b.y0 < p.y + 1.7) L.push(b.y1); }); if (!L.length) continue;
      if (z > CITY.z1 - 1.5 || z < CITY.z0 + 1.5 || x < CITY.x0 + 1.5 || x > CITY.x1 - 1.5) return null; // 街の外へは出ない
      World.near4(x, z, x, z, b => { if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 > p.y + 1.7 && b.y0 >= p.y + 1.7) L.push(b.y1); });
      const y = L.sort((a, b) => a - b).find(y => y <= top && this.clear(x, z, y + .03, y + 1.72, .2) && this.clear(p.x, p.z, p.y + 1.72, y + 1.72, .2)); if (y === undefined) return null;
      const thin = World.floor(x + d.x * .3, z + d.z * .3, y + .05) < y - .3; return { x, z, y, h: y - p.y, thin, edge: t };
    } return null;
  },
  start(q, d) {
    const P = G.player, h = q.h; P.climb = { t: 0, T: h < 1.2 ? .34 : lerp(.46, .74, clamp((h - 1.2) / 1.5, 0, 1)), a: P.p.clone(), q, d, yaw: Math.atan2(d.x, d.z) }; P.jumpT = 0; P.vy = 0; P.air = false; P.airT = 0; P.slide = 0; P.v.set(0, 0, 0); if (P.crT) { P.crT = 0; G.crBtn(); }
    Aim.ready(false); G.input.fire = false; Sound.play('swap', { vol: .55, rate: .8 }); Sound.play('step', { vol: .9 }); if (!Hunter.s.climbed) { Hunter.s.climbed = 1; Hunter.save(); }
  },
  // 登っているあいだは true を返す
  tick(dt, live, x, y) {
    const P = G.player, C = P.climb; if (C) {
      C.t += dt; const k = Math.min(1, C.t / C.T), u = smooth(0, .68, k), f = smooth(.5, 1, k), q = C.q; P.p.set(lerp(C.a.x, q.x, f), lerp(C.a.y, q.y, u), lerp(C.a.z, q.z, f)); P.vy = 0; P.air = false; G.gun.draw = Math.max(G.gun.draw, .3); C.k = k;
      if (!C.up && k > .55) { C.up = 1; Sound.play('body', { vol: .4 }); FX.step(q, true); } if (k >= 1 || !live && P.hp > 0) { P.p.set(q.x, q.y, q.z); P.climb = null; const s = y || x ? (q.thin ? 3.4 : 1.6) : 0; P.v.set(C.d.x * s, 0, C.d.z * s); G.gun.draw = .16; } return !!P.climb || k >= 1;
    }
    if (!live) { this.cue(null); return false; } const d = this.dir(x, y), push = y < -.3 || Math.hypot(x, y) > .5;
    if (P.jumpT > 0 && !P.air) { const q = this.find(d, .44, this.max(P.p)); if (q) { this.start(q, d); return true; } }
    if (P.air && push && P.vy < 2.6) { const q = this.find(d, .3, 1.95, .8); if (q && q.y > P.p.y + .3) { this.start(q, d); return true; } }
    if ((this.t -= dt) < 0) { this.t = .1; this.cue(P.air ? null : this.find(d, 1.05, this.max(P.p))); } return false;
  },
  // 登れる場所では、ジャンプボタンの絵が変わる
  cue(q) { const on = !!q; if (on === this.on) return; this.on = on; $('bj').classList.toggle('climb', on); $('bj').querySelector('path').setAttribute('d', on ? 'M3 21h9v-8h9M12 9V2M8.500 5.500L12 2l3.500 3.500' : 'M12 19V6M6 11l6-6 6 6M6 22h12'); $('cue').hidden = !on || G.touch; },
};
