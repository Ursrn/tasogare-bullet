// 回避。倒している向きへ低く跳ぶ（倒していなければ後ろへ）。跳んでいる間は攻撃が当たらず、2回まで続けて使える。空中でも出せて、そのあいだは落ちない
const Dodge = {
  T: .34, MAX: 2, CD: 1.5, n: 2, cd: 0, want: 0, safe: 0, hot: 0,
  reset() { this.n = this.MAX; this.cd = this.want = this.safe = this.hot = 0; if (G.player) G.player.dodge = 0; this.draw(); },
  use() { this.want = .22; }, // 登り終わりの少し前に押しても出る
  tick(dt, live, x, y) {
    const P = G.player; this.want -= dt; this.safe -= dt; this.hot -= dt; if (this.n < this.MAX && (this.cd -= dt) <= 0) { this.n++; this.cd = this.CD; }
    if (!live) P.dodge = 0; P.dodge = Math.max(0, (P.dodge || 0) - dt);
    if (live && this.want > 0 && !P.dodge && !P.climb) { this.want = 0; if (this.n) this.go(x, y); else Sound.play('dry', { vol: .35 }); }
    if (P.dodge) { const q = 4 + 15 * Math.pow(P.dodge / this.T, 1.2); P.v.x = P.dx * q; P.v.z = P.dz * q; } this.draw();
  },
  go(x, y) {
    const P = G.player, l = Math.hypot(x, y), s = Math.sin(P.yaw), c = Math.cos(P.yaw); if (l < .25) { x = 0; y = 1; } else { x /= l; y /= l; }
    if (this.n-- === this.MAX) this.cd = this.CD; P.dx = x * c + y * s; P.dz = y * c - x * s; P.dback = l < .25; P.dodge = this.T; P.slide = 0; if (P.dair = P.air) P.vy = 0; if (P.crT) { P.crT = 0; G.crBtn(); } this.safe = .3; this.hit = false;
    Sound.play('swap', { vol: .8, rate: 1.7 }); Sound.play('whiz', { vol: .35, rate: .7 }); Post.burst(.35); FX.pops.add(P.p, POP.puffring, 2.2, .35, [1.1, 1.3, 1.6], { ring: 1, flat: 1 }); if (!P.dair) for (let i = 0; i < 5; i++) FX.step(P.p, true); // 砂煙は地上だけ
    for (let i = 0; i < 6; i++) FX.streak.spark(new V3(P.p.x + rand(-.3, .3), P.p.y + rand(.3, 1.5), P.p.z + rand(-.3, .3)), new V3(-P.dx * rand(3, 7), rand(0, .6), -P.dz * rand(3, 7)), rand(.15, .3), [.7, 2.4, 3.2]);
  },
  // 跳んでいる間に攻撃が来たら、当たらない。ぎりぎりでかわすと、一瞬だけまわりが遅くなる
  guard() {
    if (this.safe <= 0) return false; if (this.hit) return true; this.hit = true; const P = G.player; this.hot = .5; G.slow = Math.max(G.slow, .4); this.n = Math.min(this.MAX, this.n + 1);
    const p = new V3(P.p.x, P.p.y + 1, P.p.z); FX.pops.add(p, POP.ring, 4.2, .4, [.6, 2, 2.6], { ring: 1 }); FX.pops.add(p, POP.flare, 3, .2, [1.2, 2.2, 2.6], { rot: 0 }); Post.shock(p, 3, .9, .35); Sound.play('mark2', { vol: .6, rate: 1.4 }); G.feed('見切った'); Titan.parry(); return true;
  },
  draw() { const k = this.n < this.MAX ? Math.round((1 - this.cd / this.CD) * 36) : 36, s = this.n * 100 + k; if (s === this.sg) return; this.sg = s; const b = $('bd'); b.style.setProperty('--p', k * 10 + 'deg'); b.classList.toggle('wait', !this.n); $('bdn').textContent = '●'.repeat(this.n) + '○'.repeat(this.MAX - this.n); },
};
