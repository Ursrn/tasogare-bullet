// LINK≡ のホーム画面の背景。黄昏市の夜景を何枚かの層に分けて描き、別々の速さで動かす
// 層は時間帯の色が変わったときだけ塗りなおし、毎フレームは重ねるだけにする。ホームを開いているあいだしか動かない
const Wall = {
  W: 1280, H: 620, M: 60, // M: 視差でずれる分の、左右の余白
  set: {
    dawn: { sky: ['#1d3c78', '#6c8fd0', '#ffd2b4'], far: '#7f94c8', mid: '#465c94', near: '#1c2c56', win: '#ffe9c0', lit: .16, glow: '#ffc89a', sea: ['#8fa8dc', '#2c4478'], orb: [.24, .6, 34, '#fff2d8'], aur: 0, star: 0, cloud: '#fff0ea', cl: .5, neon: .38, air: .25, mote: '#fff0d0' },
    noon: { sky: ['#0f58b4', '#4a9ce4', '#cdeaff'], far: '#90b8e0', mid: '#4c7cb4', near: '#1c4070', win: '#e8f6ff', lit: .1, glow: '#ffffff', sea: ['#8cc8f0', '#1c5088'], orb: [.68, .16, 30, '#ffffff'], aur: 0, star: 0, cloud: '#ffffff', cl: .62, neon: .22, air: .15, mote: '#ffffff' },
    dusk: { sky: ['#1c1450', '#7a2c84', '#ff8a5c'], far: '#8a4a90', mid: '#4a2870', near: '#1e123e', win: '#ffd070', lit: .4, glow: '#ff9a6a', sea: ['#c85c80', '#2a1650'], orb: [.3, .66, 42, '#ffd29a'], aur: .22, star: .25, cloud: '#ff9c94', cl: .34, neon: .82, air: .7, mote: '#ffc890' },
    night: { sky: ['#04071c', '#0c1a4a', '#2c2c80'], far: '#1c2c68', mid: '#101c4a', near: '#060c26', win: '#8fe8ff', lit: .55, glow: '#48c8f0', sea: ['#1c2c70', '#050a20'], orb: [.76, .16, 20, '#e4ecff'], aur: .8, star: 1, cloud: '#5a68b8', cl: .24, neon: 1, air: 1, mote: '#9fe4ff' },
  },
  // 切り替わりの時刻（分）の前後で、少しずつ次の色へ移る。[ここから, ここまで, 前, 次]
  STEP: [[275, 345, 'night', 'dawn'], [540, 640, 'dawn', 'noon'], [925, 1005, 'noon', 'dusk'], [1130, 1215, 'dusk', 'night']],
  t: 0, on: false, cur: null, old: null, fade: 1, K: 1, slow: 0,

  // ---- 色。ゲーム内の時刻から決める。時計と必ず同じ時刻を見る ----
  mix(a, b, k) {
    const h = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), q = (x, y) => { if (typeof x === 'number') return x + (y - x) * k; if (Array.isArray(x)) return x.map((v, i) => q(v, y[i])); const m = h(x), n = h(y); return '#' + m.map((v, i) => Math.round(v + (n[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
    const o = {}; for (const i in a) o[i] = q(a[i], b[i]); return o;
  },
  at(min) { for (const [a, b, p, n] of this.STEP) if (min > a && min < b) return [p, n, Math.round((min - a) / (b - a) * 16) / 16]; const k = min >= 345 && min <= 540 ? 'dawn' : min >= 640 && min <= 925 ? 'noon' : min >= 1005 && min <= 1130 ? 'dusk' : 'night'; return [k, k, 0]; },
  pal(min) { const [a, b, k] = this.at(min), A = this.set[a], B = this.set[b], S = k <= 0 ? { ...A } : k >= 1 ? { ...B } : this.mix(A, B, k); if (a !== b && k > 0 && k < 1) S.orbs = [[A.orb, 1 - k], [B.orb, k]]; else S.orbs = [[S.orb, 1]]; S.key = `${a}${b}${k}`; return S; },

  // ---- 形。どの時間帯でも同じ街並みにするため、最初に一度だけ決める ----
  build() {
    if (this.geo) return this.geo; const { W, H, M } = this, r = seeded(77), e = seeded(3), sea = H * .8, star = [];
    for (let i = 0; i < 42.5; i++) { const a = .25 + r() * .7, s = r() < .1 ? 2.4 : 1.2; star.push([r() * W, r() * sea * .7, s, a, e() * 6.3, .4 + e() * 1.6]); } for (let i = 0; i < 128; i++) star.push([e() * W, e() * sea * .7, e() < .1 ? 2.4 : 1.2, .25 + e() * .7, e() * 6.3, .4 + e() * 1.6]);
    const row = (lo, hi, w0, w1, lit, base) => {
      const L = [], one = (x, r) => { const w = w0 + r() * (w1 - w0), h = lo + r() * (hi - lo), t = r(), b = { x, w, y: base - h, base, t, win: [] }; for (let q = b.y + 22; q < base - 6; q += 9) for (let a = x + 5; a < x + w - 6; a += 8) { const u = r(); b.win.push({ x: a, y: q, u, a: .25 + (u < lit ? r() : e()) * .6 }); } L.push(b); return w; };
      let x = -10; while (x < W) x += one(x, r) + r() * 8; while (x < W + M) x += one(x, e) + e() * 8; x = -10; while (x > -M) { x -= w1; one(x, e); } return L;
    };
    const far = row(60, 190, 26, 64, .14, sea), mid = row(70, 220, 40, 92, .32, sea), near = row(16, 92, 54, 130, .28, sea + 4);
    // 看板。建物の壁や屋上に付ける。縦の看板、横の看板、ビルの角の光る線
    const C = ['#ff4f8a', '#38e0f0', '#ffb43a', '#a97aff', '#4af0b0', '#ff7a4a'], sign = []; const pin = (L, n, z) => { const Q = L.filter(b => b.x > 0 && b.x + b.w < W && b.base - b.y > (z ? 58 : 110)); for (let i = 0; i < n && Q.length; i++) { const b = Q.splice(e() * Q.length | 0, 1)[0], k = i % 3, w = k === 1 ? Math.min(b.w * .7, 46) : k ? 3 : 10, h = k === 1 ? 13 : k ? Math.min(70, (b.base - b.y) * .5) : z ? 34 : 52; sign.push({ z, k, w, h, x: k === 1 ? b.x + (b.w - w) / 2 : k ? b.x + 2 : b.x + b.w - w - 4, y: b.y + 20 + e() * 14, c: C[(i + z * 2) % 6], p: e() * 6.3, s: .5 + e() * 1.3, off: 0, next: 1 + e() * 9, n: 0 }); } };
    pin(mid, 9, 0); pin(near, 7, 1);
    // 雲の形。やわらかい丸を重ねる
    const cloud = [0, 1, 2].map(i => { const c = document.createElement('canvas'), w = c.width = 460, h = c.height = 130, g = c.getContext('2d'); for (let j = 0; j < 34; j++) { const u = e(), R = 16 + e() * 34 * Math.sin(u * 3.1), x = 50 + u * (w - 100), y = h * .62 - e() * 34 * Math.sin(u * 3.1), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.save(); g.translate(0, y * .45); g.scale(1, .55); g.fillRect(x - R, y - R, R * 2, R * 2); g.restore(); } return c; });
    const sky = Array.from({ length: 8 }, (_, i) => ({ i: i % 3, x: e() * (W + 700) - 500, y: 18 + e() * 210, s: .6 + e() * 1.1, v: 2.2 + e() * 7, a: .5 + e() * .5 }));
    // 飛ぶもの。0: 高い空の旅客機、1: 街の上を行く小さな機体、2: 点検の無人機
    const air = Array.from({ length: 7 }, (_, i) => ({ k: i < 2 ? 0 : i < 5 ? 1 : 2, x: 0, y: 0, v: 0, w: i * 2.6, p: e() * 9 }));
    const mote = Array.from({ length: 44 }, () => ({ x: e() * W, y: e() * H, v: 3 + e() * 9, u: 2 + e() * 7, r: 1 + e() * 2.4, a: .12 + e() * .34, p: e() * 6.3, s: .3 + e() * 1.1 }));
    const wave = Array.from({ length: 64 }, () => ({ x: e() * W, y: e() * (H - sea), w: 16 + e() * 60, a: .08 + e() * .22, p: e() * 6.3, s: .5 + e() * 1.4 }));
    return this.geo = { sea, star, far, mid, near, sign, cloud, sky, air, mote, wave, train: { x: W * .16, v: 0, wait: 3 } };
  },
  cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },

  // ---- 時間帯の色で層を塗る ----
  paint(S) {
    const { W, H, M } = this, G0 = this.build(), sea = G0.sea, B = this.cv(W, sea), g = B.getContext('2d'), lin = (g, y0, y1, a) => { const q = g.createLinearGradient(0, y0, 0, y1); a.forEach((v, i) => q.addColorStop(i / (a.length - 1), v)); return q; }, X = v => Math.round(v * 255).toString(16).padStart(2, '0');
    g.fillStyle = lin(g, 0, sea, S.sky); g.fillRect(0, 0, W, sea);
    for (const [[x, y, R, col], k] of S.orbs) { const a = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, R * 6); a.addColorStop(0, col); a.addColorStop(.16, col + '88'); a.addColorStop(1, col + '00'); g.globalAlpha = k; g.fillStyle = a; g.fillRect(0, 0, W, sea); g.fillStyle = col; g.beginPath(); g.arc(x * W, y * H, R, 0, 7); g.fill(); } g.globalAlpha = 1;
    // 夜空の光の帯。ゆっくり横へ流す
    let aur = null; if (S.aur > .02) { aur = this.cv(W / 2, 200); const q0 = aur.getContext('2d'); q0.globalCompositeOperation = 'lighter'; q0.scale(.5, .5); for (const [y, col, p] of [[.2, '72,240,200', 0], [.3, '70,150,255', 2], [.14, '170,90,255', 4]]) for (let x = 0; x < W; x += 4) { const t = x / W, yy = (y + Math.sin(t * 7 + p) * .06 + Math.sin(t * 17 + p) * .015) * H, h = 90 + 60 * Math.sin(t * 23 + p * 2) + 30 * Math.sin(t * 61), a = .17 * (.45 + .55 * Math.sin(t * 11 + p)) * Math.min(1, t * 8, (1 - t) * 8); if (a <= 0) continue; const q = q0.createLinearGradient(0, yy - h, 0, yy + 24); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(.85, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); q0.fillStyle = q; q0.fillRect(x, yy - h, 4, h + 24); } }
    const wins = [], layer = (L, col, k, f) => {
      const c = this.cv(W + M * 2, sea + 6), g = c.getContext('2d'); g.translate(M, 0); f?.(g, 0);
      for (const b of L) { const { x, w, y, base, t } = b; g.fillStyle = col; g.beginPath(); if (t < .3) { g.moveTo(x, base); g.lineTo(x, y + 16); g.lineTo(x + w, y); g.lineTo(x + w, base); } else if (t < .5) { g.moveTo(x, base); g.lineTo(x, y + 14); g.lineTo(x + w * .2, y); g.lineTo(x + w * .8, y); g.lineTo(x + w, y + 14); g.lineTo(x + w, base); } else g.rect(x, y, w, base - y); g.fill(); if (t > .8) g.fillRect(x + w / 2 - 1, y - 24, 2, 24); g.fillStyle = S.win; for (const q of b.win) { const on = q.u < S.lit * k; if (on) { g.globalAlpha = q.a; g.fillRect(q.x, q.y, 4, 5); } if (q.x > -20 && q.x < W + 20) wins.push({ g, q, on, col }); } g.globalAlpha = 1; }
      f?.(g, 1); return c;
    };
    const far = layer(G0.far, S.far, .35, (g, z) => { if (!z) return; g.fillStyle = lin(g, sea - 200, sea, [S.glow + '00', S.glow + '55']); g.fillRect(-M, sea - 200, W + M * 2, 200); });
    const mid = layer(G0.mid, S.mid, .8, (g, z) => {
      if (!z) { // 街の中心に立つ塔。冠の灯りが時間帯の色で光る
        const x = W * .6, y = H * .1; g.fillStyle = S.mid; g.beginPath(); g.moveTo(x - 46, sea); g.lineTo(x - 26, y + 90); g.lineTo(x - 11, y + 26); g.lineTo(x, y - 34); g.lineTo(x + 11, y + 26); g.lineTo(x + 26, y + 90); g.lineTo(x + 46, sea); g.fill(); g.strokeStyle = S.win; g.lineWidth = 2; for (const s of [-1, 1]) { g.globalAlpha = .75; g.beginPath(); g.moveTo(x + s * 7, y + 26); g.lineTo(x + s * 19, y + 92); g.lineTo(x + s * 32, sea); g.stroke(); } g.globalAlpha = .5; for (let i = 0; i < 15; i++) { const b = y + 104 + i * 21, w = 21 + i * .8; g.fillStyle = S.win; g.fillRect(x - w * .6, b, w * 1.2, 2); } g.globalAlpha = 1; for (const [b, w] of [[y + 88, 44], [y + 46, 28]]) { g.strokeStyle = S.win; g.lineWidth = 3; g.beginPath(); g.ellipse(x, b, w, w * .2, 0, 0, 7); g.stroke(); } return;
      }
      const y = sea - 62; g.fillStyle = S.near; g.fillRect(-M, y, W + M * 2, 9); for (let x = 20 - 116; x < W + M; x += 116) g.fillRect(x, y, 13, 70); // 高架の線路
    });
    const near = layer(G0.near, S.near, .7);
    const train = this.cv(334, 22); { const g = train.getContext('2d'); g.fillStyle = '#e8f0fa'; g.beginPath(); g.roundRect(0, 1, 330, 19, [16, 5, 3, 3]); g.fill(); g.fillStyle = S.near; for (let i = 0; i < 17; i++) g.fillRect(26 + i * 17.500, 5, 12, 7); g.fillStyle = S.win; g.globalAlpha = S.air * .7; for (let i = 0; i < 17; i++) g.fillRect(26 + i * 17.500, 5, 12, 7); g.globalAlpha = 1; g.fillStyle = '#35d0dc'; g.fillRect(5, 15, 322, 2.500); }
    const dye = (c, col) => { const o = this.cv(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return o; }, orb = (R, col, k = 1) => { const c = this.cv(R * 2, R * 2), g = c.getContext('2d'), q = g.createRadialGradient(R, R, 0, R, R, R); q.addColorStop(0, col + X(k)); q.addColorStop(.3, col + X(k * .4)); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, R * 2, R * 2); return c; };
    // 水面。上から下への色だけを塗っておく
    const water = this.cv(4, H - sea), w = water.getContext('2d'); w.fillStyle = lin(w, 0, H - sea, S.sea); w.fillRect(0, 0, 4, H - sea);
    return { S, B, aur, far, mid, near, wins, train, water, cloud: G0.cloud.map(c => dye(c, S.cloud)), crown: orb(130, S.glow, .73), haze: orb(200, S.glow, .3), mote: orb(8, S.mote) };
  },
  signs() { // 看板の絵。光のにじみごと、一度だけ描いておく
    for (const s of this.build().sign) { const P = 26, c = s.c0 = this.cv(s.w + P * 2, s.h + P * 2), g = c.getContext('2d'); g.shadowColor = s.c; g.shadowBlur = 18; g.fillStyle = s.c; if (s.k === 0) { for (let y = 0; y < s.h - 7; y += 12) { g.fillRect(P + 1, P + y + 1, s.w - 2, 2); g.fillRect(P + s.w / 2 - 1, P + y + 1, 2, 8); g.fillRect(P + 1, P + y + 6, s.w - 2, 1.600); } g.globalAlpha = .45; g.fillRect(P - 2, P - 3, s.w + 4, s.h + 2); } else if (s.k === 1) { g.globalAlpha = .4; g.fillRect(P, P, s.w, s.h); g.globalAlpha = 1; for (let x = 5; x < s.w - 7; x += 9) { g.fillRect(P + x, P + 3, 6, 1.600); g.fillRect(P + x + 2, P + 3, 1.600, 7); g.fillRect(P + x, P + 8, 6, 1.600); } } else g.fillRect(P, P, s.w, s.h); }
  },

  // ---- 開く、閉じる ----
  low() { const q = Number.isFinite(G.opt.gfx) ? G.opt.gfx : 1; return Math.max(0, Math.min(2, q) - this.slow); }, // 0: 軽い、1: 標準、2: 高品質
  run() { const e = $('lkwall'); this.look(true); if (this.on) return; this.on = true; this.last = 0; this.slow = Math.max(0, this.slow - 1); this.fr = 0; this.gap = 0; /* 自動で軽くした分は、開くたびに1段ずつ戻す */ this.cx = e.getContext('2d'); this.frame(0); const f = n => { if (G.state !== 'home') { this.on = false; if (Gfx.lite) this.drop(); return; } requestAnimationFrame(f); const gap = this.calm ? 1000 : this.low() ? 31 : 48, d = n - (this.last || n - gap); if (d < gap) return; this.last = n; if (d < 400) this.gap = (this.gap || d) * .95 + d * .05; this.frame(Math.min(.1, d / 1000)); }; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; requestAnimationFrame(f); },
  // 超軽量では、閉じたら塗った層を手放す。次に開いたときに塗りなおす
  drop() { for (const P of [this.cur, this.old]) for (const k in P || {}) for (const c of [P[k]].flat()) if (c?.getContext) c.width = c.height = 0; if (this.tmp) this.tmp.width = 0; this.cur = this.old = this.mid = null; this.fade = 1; },
  // いまの時刻の色をそろえる。前に見たときと違えば、前の景色から少しずつ移す
  look() {
    const S = this.pal(Life.s.min); document.body.dataset.wall = this.at(Life.s.min)[1]; if (this.cur?.S.key === S.key) return; if (!this.geo) { this.build(); this.signs(); } this.old = this.cur; this.cur = this.paint(S); this.fade = this.old ? 0 : 1;
  },
  // ---- 毎フレーム ----
  move(dt) {
    const q = this.geo, { W, H } = this, lv = this.low(), S = this.cur.S; this.t += dt;
    for (const c of q.sky) { c.x += c.v * dt; if (c.x > W + 40) { c.x = -560 * c.s; c.y = 18 + Math.random() * 210; c.v = 2.2 + Math.random() * 7; } }
    // 窓明かり。1枚ずつ、ばらばらに点いたり消えたりする
    this.wt = (this.wt || 0) - dt; if (this.wt < 0) { this.wt = .08 + Math.random() * .3; const L = this.cur.wins; for (let i = 0; i < (lv ? 3 : 1); i++) { const w = L[Math.random() * L.length | 0], k = w.q, want = Math.random() < Math.min(.7, S.lit * .62 + .02); if (want === w.on) continue; w.on = want; w.g.fillStyle = w.col; w.g.fillRect(k.x, k.y, 4, 5); if (want) { w.g.globalAlpha = k.a; w.g.fillStyle = S.win; w.g.fillRect(k.x, k.y, 4, 5); w.g.globalAlpha = 1; } } }
    for (const s of q.sign) { if ((s.next -= dt) < 0) { if (s.n > 0) { s.n--; s.off = s.off ? 0 : 1; s.next = .04 + Math.random() * .13; if (!s.n) { s.off = 0; s.next = 5 + Math.random() * 22; } } else { s.n = 3 + (Math.random() * 5 | 0); s.next = 0; } } }
    for (const a of q.air) { if (a.w > 0) { if ((a.w -= dt) <= 0) { const R = Math.random(), d = R < .5 ? 1 : -1; a.d = d; a.x = d > 0 ? -30 : W + 30; a.y = a.k === 0 ? 40 + Math.random() * 90 : a.k === 1 ? 190 + Math.random() * 130 : 150 + Math.random() * 170; a.v = (a.k === 0 ? 13 + Math.random() * 8 : a.k === 1 ? 42 + Math.random() * 46 : 20 + Math.random() * 18) * d; } continue; } a.x += a.v * dt; if (a.x < -60 || a.x > W + 60) a.w = 2 + Math.random() * (a.k === 0 ? 24 : 12); }
    { const r = q.train; if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0 && r.x > W + 80) r.x = -420; } else { r.v = Math.min(150, r.v + 26 * dt); r.x += r.v * dt; if (r.x > W + 90) { r.wait = 6 + Math.random() * 16; r.v = 110; } } }
    for (const m of q.mote) { m.x += (m.v + Math.sin(this.t * m.s + m.p) * 7) * dt; m.y -= m.u * dt; if (m.y < -10) { m.y = H + 8; m.x = Math.random() * W; } if (m.x > W + 10) m.x = -8; }
  },
  // 1組の層を、奥から手前へ重ねる
  city(g, P) {
    const { W, H, M } = this, q = this.geo, S = P.S, t = this.t, sea = q.sea, lv = this.low(), sway = Math.sin(t * .055) + Math.sin(t * .021 + 1) * .6, x1 = sway * 5, x2 = sway * 13, x3 = sway * 30;
    g.globalAlpha = 1; g.drawImage(P.B, 0, 0); if (S.star > .02) { g.fillStyle = '#fff'; const n = 170 * S.star; for (let i = 0; i < n; i++) { const s = q.star[i]; if (!s) break; g.globalAlpha = s[3] * (.72 + .28 * Math.sin(t * s[5] + s[4])); g.fillRect(s[0], s[1], s[2], s[2]); } }
    if (P.aur) { g.globalCompositeOperation = 'lighter'; const a = S.aur; g.globalAlpha = a * (.62 + .22 * Math.sin(t * .21)); g.drawImage(P.aur, Math.sin(t * .05) * 46 - 60, 0, W + 120, 400); g.globalAlpha = a * (.34 + .2 * Math.sin(t * .13 + 2)); g.drawImage(P.aur, Math.sin(t * .037 + 1) * -70 - 90, 16, W + 180, 380); g.globalCompositeOperation = 'source-over'; }
    for (const c of q.sky) { g.globalAlpha = S.cl * c.a; g.drawImage(P.cloud[c.i], c.x + x1 * .4, c.y, 460 * c.s, 130 * c.s); }
    const fly = k => { for (const a of q.air) if (a.w <= 0 && a.k === k) { const x = a.x + x1, y = a.y + (k === 2 ? Math.sin(t * 1.3 + a.p) * 5 : 0), d = a.d, b = (t * (k ? 1.5 : .9) + a.p) % 1; g.fillStyle = k ? S.near : S.mid; g.globalAlpha = k ? .9 : .7; if (k === 0) { g.fillRect(x - 9, y, 18, 2.400); g.fillRect(x - 3, y - 1, 6, 4.500); g.fillRect(x - 9 * d - 1.500, y - 4, 3, 5); } else if (k === 1) { g.beginPath(); g.ellipse(x, y, 11, 3.200, 0, 0, 7); g.fill(); g.fillRect(x - 4 - d, y - 4.500, 8, 3); } else { g.fillRect(x - 7, y - 1, 14, 1.600); g.fillRect(x - 2, y - 2, 4, 5); } g.globalAlpha = .3 + S.air * .7; g.fillStyle = '#fff6d8'; g.fillRect(x + d * (k === 1 ? 10 : 8) - 1, y - .5, 2.400, 2); if (k === 1) { g.globalAlpha = S.air * .3; g.fillStyle = '#7ff0ff'; g.fillRect(d > 0 ? x - 40 : x + 10, y, 30, 1.400); } if (b < .16) { g.globalAlpha = .5 + S.air * .5; g.fillStyle = '#ff4a5a'; g.fillRect(x - 2, y - 2, 4, 4); } } };
    fly(0); g.globalAlpha = 1; g.drawImage(P.far, x1 - M, 0); fly(1);
    g.globalAlpha = 1; g.drawImage(P.mid, x2 - M, 0); // 塔の冠は、ゆっくり明るさが変わり、輪に沿って光がまわる
    { const x = W * .6 + x2, y = H * .1; g.globalAlpha = .78 + .22 * Math.sin(t * .8); g.drawImage(P.crown, x - 130, y - 110); g.fillStyle = '#fff'; for (const [b, w, s] of [[y + 88, 44, .7], [y + 46, 28, -1]]) { const a = t * s; if (Math.sin(a) > -.25) { g.globalAlpha = .9; g.fillRect(x + Math.cos(a) * w - 2, b + Math.sin(a) * w * .2 - 2, 4, 4); } } if (t % 2.2 < .3) { g.fillStyle = '#ff5a6a'; g.globalAlpha = .9; g.fillRect(x - 2, y - 37, 4, 4); } }
    const neon = z => { for (const s of q.sign) if (s.z === z) { const k = (s.off ? .12 : .8 + .2 * Math.sin(t * s.s + s.p)) * S.neon; g.globalAlpha = k; g.drawImage(s.c0, s.x + (z ? x3 : x2) - 26, s.y - 26); } }; neon(0);
    g.globalAlpha = 1; g.drawImage(P.train, q.train.x + x2, sea - 83); g.drawImage(P.near, x3 - M, 0); neon(1);
    // 地平線のかすみ。行き来しながら、濃さも変わる
    if (lv) for (let i = 0; i < 3; i++) { g.globalAlpha = .34 + .16 * Math.sin(t * (.11 + i * .05) + i * 2); g.drawImage(P.haze, W * (.12 + i * .32) + Math.sin(t * (.043 + i * .017) + i) * 120 - 340, sea - 150, 760, 250); }
    g.globalAlpha = 1;
  },
  sheet(P, g) { // 水面まで入れた1枚を描く。街を逆さに映して、横にゆらす。軽い設定では小さめに描いて引きのばす
    const { W, H } = this, sea = this.geo.sea, lv = this.low(), t = this.t, k = this.K, a = this.tmp ||= this.cv(1, 1), G2 = a.getContext('2d'); if (a.width !== Math.round(W * k)) { a.width = Math.round(W * k); a.height = Math.round(sea * k); } G2.setTransform(k, 0, 0, k, 0, 0); this.city(G2, P); g.globalAlpha = 1; g.drawImage(a, 0, 0, W, sea); g.drawImage(P.water, 0, sea, W, H - sea);
    g.globalAlpha = .36; const st = lv > 1 ? 3 : lv ? 4 : 8; for (let y = 0; y < H - sea; y += st) g.drawImage(a, 0, Math.max(0, sea - y * 2.300 - st) * k, W * k, st * k, Math.sin(y * .55 + t * 1.25) * (2 + y * .07) + Math.sin(y * .13 - t * .6) * 2, sea + y, W, st);
    g.fillStyle = P.S.win; for (const w of this.geo.wave) { g.globalAlpha = w.a * (.55 + .45 * Math.sin(t * w.s + w.p)); g.fillRect(w.x + Math.sin(t * .3 + w.p) * 14, sea + w.y, w.w, 1.600); } g.globalAlpha = 1;
  },
  frame(dt) {
    const g = this.cx ||= $('lkwall').getContext('2d'), { W, H } = this, T = performance.now(); this.look(); this.move(dt); const c = g.canvas; this.K = this.low() ? 1 : .6; if (c.width !== W * this.K) { c.width = W * this.K; c.height = H * this.K; } g.setTransform(this.K, 0, 0, this.K, 0, 0);
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / 2.4); const k = this.fade * this.fade * (3 - 2 * this.fade); const o = this.mid ||= this.cv(W, H), q = o.getContext('2d'); this.sheet(this.old, g); this.sheet(this.cur, q); g.globalAlpha = k; g.drawImage(o, 0, 0); g.globalAlpha = 1; if (this.fade >= 1) this.old = this.mid = null; } else this.sheet(this.cur, g);
    // 空気中の細かな光
    const n = [16, 30, 44][this.low()]; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const m = this.geo.mote[i]; g.globalAlpha = Math.max(0, m.a * (.6 + .4 * Math.sin(this.t * m.s * 2 + m.p))); g.drawImage(this.cur.mote, m.x - m.r * 2, m.y - m.r * 2, m.r * 4, m.r * 4); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // 描くのに時間がかかる端末では、自動で軽くする
    this.ms = (this.ms || 4) * .94 + (performance.now() - T) * .06; if (dt && this.fade >= 1 && (this.fr = (this.fr || 0) + 1) > 60) { this.fr = 0; if ((this.ms > 11 || this.gap > 62) && !this.calm && this.low() > 0) { this.slow++; this.ms = 4; this.gap = 0; } }
  },
};
