// 被弾の知らせ：自分だけの被弾音、減った分が遅れて縮むバー、一瞬の赤みと画面端のノイズ
// 敵に当てた音（flesh）と似ていると気づけないので、音は別に作り、鳴る間だけほかの音を下げる
// 赤みとノイズは設定の「集中線と決めの一瞬」で消える。音とバーは残る
const PAIN = { gap: .09, duck: .42, hold: .45, fall: 1.1, red: .3, edge: .5, noise: .36, wait: .38 }; // 秒。duck は下げた音量、fall は1秒に縮む割合、wait は全面の赤みを出しなおす間隔（続けて撃たれてもちらつかせない）
const Pain = {
  g: 1, r: 1, hitAt: -9, redAt: -9, sndAt: -9, last: 0, k: 0, old: {},
  now() { return performance.now() / 1000; },
  // n: 実際に減った量、from: 撃ってきた場所
  hit(n, from) {
    const t = this.now(), k = clamp(n / G.maxHp / .3, 0, 1); this.k = t - this.hitAt < PAIN.edge ? Math.max(k, this.k) : k; this.hitAt = t; if (t - this.redAt > PAIN.wait) { this.redAt = t; this.rk = k; } this.nzT = 0;
    if (t - this.sndAt > PAIN.gap) { this.sndAt = t; this.sound(k, from); }
    const h = $('hp'); h.classList.remove('ouch'); void h.offsetWidth; h.classList.add('ouch');
  },
  sound(k, from) {
    const c = Sound.ctx; if (!c || c.state !== 'running' || !Sound.out) return; Sound.n++; const t = c.currentTime, s = c.createBufferSource(), g = c.createGain(), L = Sound.listener, dx = from.x - L.x, dz = from.z - L.z; let e = g;
    s.buffer = pick(Sound.buf[k > .55 ? 'painhv' : 'pain']); s.playbackRate.value = (1.08 - k * .14) * rand(.97, 1.03); g.gain.value = (.8 + k * .3) * Sound.vol; s.connect(g);
    if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = clamp((dx * L.rx + dz * L.rz) / Math.max(Math.hypot(dx, dz), .5), -1, 1) * .55; g.connect(e); } e.connect(Sound.out); s.start();
    const d = Sound.duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(PAIN.duck, t, .006); d.setTargetAtTime(1, t + .1 + k * .1, .1);
  },
  put(id, v) { v = v < .004 ? 0 : +v.toFixed(3); if (this.old[id] !== v) { this.old[id] = v; $(id).style.opacity = v; } },
  tick() {
    const P = G.player, t = this.now(), dt = clamp(t - this.last, 0, .1), r = clamp(P.hp / G.maxHp, 0, 1), a = t - this.hitAt, fx = G.opt.fxs; this.last = t;
    if (r >= this.g || r > this.r + .5) this.g = r; else if (a > PAIN.hold) this.g = Math.max(r, this.g - Math.max(PAIN.fall * .25, (this.g - r) * 5) * dt * PAIN.fall); this.r = r;
    if (this.old.g !== this.g) { this.old.g = this.g; $('hpg').style.transform = `scaleX(${this.g.toFixed(4)})`; }
    const f = (q, T) => { const x = 1 - (t - q) / T; return x > 0 ? x * x : 0; }, k = .45 + this.k * .55; // 当たった瞬間がいちばん濃く、すぐ引く
    this.put('painr', fx ? f(this.redAt, PAIN.red) * (.15 + (this.rk || 0) * .13) : 0); this.put('paine', fx ? f(this.hitAt, PAIN.edge) * k : 0);
    const n = fx && a < PAIN.noise ? (1 - a / PAIN.noise) ** .6 * k : 0; this.put('painn', n); if (n && t > (this.nzT || 0)) { this.nzT = t + .045; this.noise(); }
  },
  // 画面端のノイズ。端ほど濃い横じまと砂を先に数枚作っておき、被弾中は差し替えるだけ
  tiles() {
    const W = 256, H = 118; return Array.from({ length: 4 }, () => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), I = (c.width = W, c.height = H, x.createImageData(W, H)), d = I.data; let run = 0, amp = 0, off = 0;
      for (let j = 0; j < H; j++) {
        if (run-- <= 0) { run = 1 + Math.random() * 6 | 0; amp = Math.random() < .42 ? .55 + Math.random() * .45 : 0; off = Math.random() * 40 - 20; } let on = 0, seg = 0, col = 0;
        for (let i = 0; i < W; i++) {
          const u = Math.min(i, W - 1 - i) / W, v = Math.min(j, H - 1 - j) / H, w = clamp(1 - u / (.13 + off / 500), 0, 1), e = Math.max(w * w, clamp(1 - v / .07, 0, 1) ** 2 * .8);
          if (seg-- <= 0) { seg = 2 + Math.random() * 22; on = Math.random() < .6 ? amp : 0; col = Math.random(); } const s = Math.random() < .22 ? .4 : 0, q = Math.max(on, s) * e, o = (j * W + i) * 4, C = on > s ? col < .6 ? [255, 44, 66] : col < .85 ? [255, 236, 232] : [70, 226, 255] : Math.random() < .5 ? [255, 90, 96] : [20, 6, 14];
          d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; d[o + 3] = q * 255;
        }
      } x.putImageData(I, 0, 0); return c;
    });
  },
  noise() { const T = this.T ||= this.tiles(), c = $('painn'), x = c.getContext('2d'); let i; do i = Math.random() * T.length | 0; while (i === this.ti); this.ti = i; const a = Math.random() < .5 ? -1 : 1, b = Math.random() < .5 ? -1 : 1; x.setTransform(a, 0, 0, b, a < 0 ? c.width : 0, b < 0 ? c.height : 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(T[i], 0, 0); },
  // 低い一撃、布と体の鈍い音、下がる短い音の3つを重ねる。スマートフォンの小さいスピーカーでも聞こえるよう、中くらいの高さを厚くする
  voices() {
    const v = (dur, o) => sr => { let l = 0, m = 0, p = 0, q = 0, q2 = 0; return t => {
      const n = Math.random() * 2 - 1; l += .3 * (n - l); m += .06 * (n - m); p += 6.283 * (o.lo + o.dp * Math.exp(-t * 34)) / sr; const f = o.f1 + (o.f0 - o.f1) * Math.exp(-t * o.g); q += 6.283 * f / sr; q2 += 6.283 * f * 1.414 / sr;
      return Math.tanh((Math.sin(p) * Math.exp(-t * o.bd) * 1.5 + (l - m) * Math.exp(-t * 32) * 2.6 + (n - l) * Math.exp(-t * 260) * .9 + (Math.sin(q) + Math.sin(q2) * .55 + Math.sin(q * 2) * .3) * Math.exp(-t * o.td) * Math.min(1, t * 220) * o.tone) * 1.6) * .92; }; };
    Sound.gen('pain', .4, v(.4, { lo: 88, dp: 380, bd: 15, f0: 980, f1: 330, g: 13, td: 12, tone: .42 }), 3); Sound.gen('painhv', .8, v(.8, { lo: 58, dp: 420, bd: 8.5, f0: 860, f1: 210, g: 8, td: 7, tone: .5 }), 2);
  },
};
{ const m = Sound.make; Sound.make = function () { m.call(this); Pain.voices(); }; }
