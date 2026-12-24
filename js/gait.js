// 歩き方と走り方。接地している足は地面と同じ速さで後ろへ流し、離れた足はかかとを引き上げてから前へ運ぶ
const Gait = {
  // keys: [時刻, 値]。両端の速さを指定して、なめらかにつなぐ
  curve(K, u, v0 = 0, v1 = 0) {
    let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = clamp((u - a[0]) / h, 0, 1), m0 = i ? (b[1] - K[i - 1][1]) / (b[0] - K[i - 1][0]) : v0, m1 = i < K.length - 2 ? (K[i + 2][1] - a[1]) / (K[i + 2][0] - a[0]) : v1, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * m1;
  },
  cycle: s => .75 + .42 * s, // 左右2歩で進む距離
  jog: s => smooth(2.6, 4, s), dash: s => smooth(4.4, 6, s),
  duty(s) { return lerp(lerp(.6, .38, this.jog(s)), .28, this.dash(s)); },
  // p: 0〜1。0で接地。x: 進む向きの位置、y: 足首の高さ、r: つま先の下がり
  leg(p, s, o) {
    p -= Math.floor(p); const j = this.jog(s), q = this.dash(s), d = this.duty(s), tr = d * this.cycle(s), a = .38 * tr, b = -.62 * tr, H = lerp(lerp(.09, .27, j), .44, q), top = lerp(.7, 1, j);
    if (p < d) { const u = p / d, e = smooth(.5, 1, u); o.x = lerp(a, b, u); o.y = .1 + .13 * e * e * top + .015 * (1 - smooth(0, .12, u)); o.r = -.28 * (1 - smooth(0, .18, u)) * (1 - q * .7) + .95 * e * top; return o; }
    const u = (p - d) / (1 - d), v = -tr * (1 - d) / d;
    o.x = this.curve([[0, b], [.24, b - .02 + q * .06], [.5, -.04], [.76, a * lerp(1.02, 1.3, q) + .03], [1, a]], u, v, v * .6); o.y = this.curve([[0, .1 + .13 * top], [.26, .1 + H], [.5, .1 + H * .92], [.76, .1 + H * .58], [1, .115]], u, .5, -.5); o.r = this.curve([[0, .95 * top], [.26, 1.15 * lerp(.6, 1, j)], [.5, .6 * lerp(.4, 1, j)], [.78, -.05], [1, -.28 * (1 - q * .7)]], u); return o;
  },
  // 腰の上下。歩きは足が真下に来たときに高く、走りは低い
  bob(p, s) { const j = this.jog(s); return -lerp(-.016, .036 + this.dash(s) * .012, j) * Math.cos(12.566 * (p - this.duty(s) / 2)); },
};
