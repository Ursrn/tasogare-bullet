// 仕立屋の夜の演出：布をかけた着姿に光る糸が巻きつき、はさみを入れると布が落ちる。糸の色が当たりの重さを知らせ、途中で「昇格」することがある
// 結果は Skin.pull が先に決めて保存する。ここは見せるだけなので、飛ばしても中身は変わらない
const Tailor = {
  C: { 4: [168, 132, 255], 5: [255, 186, 54], 6: [255, 40, 70] }, on: false,
  $(q) { return this.el.querySelector(q); },
  // L: 糸が1周するごとの色、cut: はさみを入れたあとに昇格する先。色は上がることはあっても、結果より上を見せて下げることはしない
  plan(b, r = Math.random) {
    const q = r(); if (b === 4) return { L: [4, 4, 4], cut: [] }; if (b === 6) return q < .5 ? { L: [4, 4, 5], cut: [6] } : { L: [4, 4, 4], cut: [5, 6] }; return q < .2 ? { L: [5, 5, 5], cut: [] } : q < .45 ? { L: q < .32 ? [4, 5, 5] : [4, 4, 5], cut: [] } : { L: [4, 4, 4], cut: [5] };
  },
  // 10連の札で、低い色から始めて上げていくときの順番。null なら初めから本当の色
  ups(b, r = Math.random) { const q = r(); return b === 5 && q < .55 ? [4] : b === 6 && q < .85 ? q < .6 ? [4, 5] : [5] : null; },

  // ---- 支度：まだ描いていない着姿の絵を、1コマに1枚ずつ描く ----
  prep(L, go) {
    const e = this.el; e.hidden = false; this.$('.tlload').hidden = false; this.$('.tlup').hidden = true; this.$('.tlskip').hidden = true; this.$('.tlsay').textContent = ''; const W = [...new Set(L)].filter(k => !Thumb.img['sk_' + k.id]), run = () => { const k = W.shift(); if (k) { Skin.img(k); return requestAnimationFrame(run); } this.$('.tlload').hidden = true; go(); }; requestAnimationFrame(() => requestAnimationFrame(run));
  },
  play(out, done) {
    this.sounds(); this.prep(out.map(r => r.it), async () => {
      const b = Math.max(...out.map(r => r.it.star)), n = out.length; this.cv = this.$('canvas'); this.x = this.cv.getContext('2d'); this.resize(); const F = this.F = this.line(out); await Promise.all(F.map(f => this.shade(f))); if (this.el.hidden) return;
      Object.assign(this, { on: true, t: 0, b, n, done, p: this.plan(b), tier: this.base || 4, lap: 0, sew: 0, stage: 'sew', at: 0, sh: 0, fl: 0, dark: 0, leak: 0, lift: 0, beat: 0, up1: 0, bits: [], last: 0 }); this.p.cut = [...this.p.cut]; this.el.classList.toggle('ten', n > 1); this.$('.tlskip').hidden = false; Sound.play('tlCloth', { vol: .5 }); Music.duck(true);
      const run = q => { if (!this.on) return; if (!this.last) this.last = q - 34; const dt = Math.min(.05, (q - this.last) / 1000); if (dt < .012 || (Gfx.lite && dt < .03)) return requestAnimationFrame(run); this.last = q; this.step(dt); if (this.on) requestAnimationFrame(run); }; requestAnimationFrame(run);
    });
  },
  end() {
    if (this.el.hidden) return; this.on = false; Music.duck(false); this.el.hidden = true; for (const c of [this.cv, this.room, this.cloth, ...(this.F || []).map(f => f.sil)]) if (c) c.width = c.height = 0; this.room = this.cloth = this.F = null; this.bits = []; const d = this.done; this.done = null; d?.();
  },
  // 立つ場所。1着なら中央、10着ならいちばん重い当たりを中央にして、左右の奥へ並べる
  line(out) { const L = [...out].sort((a, b) => b.it.star - a.it.star), one = L.length === 1, tall = this.W < this.H, u = this.H * (one ? .78 : .66); return L.map((r, i) => { const k = Math.ceil(i / 2), s = i % 2 ? -1 : 1, z = one ? 1 : 1 - k * .085; return { r, x: this.W / 2 + s * k * this.W * (tall ? .088 : .087), y: this.H * (.95 - (one ? 0 : k * .028)), h: (tall ? Math.min(u, this.W * (one ? 1.25 : .66)) : u) * z, ph: i * 1.7, d: k * .07 }; }).reverse(); },
  // 影だけの着姿。ふちに★の色の光を付ける
  async shade(f) {
    const im = new Image(); im.src = Thumb.img['sk_' + f.r.it.id]; try { await im.decode(); } catch (e) { return; } const c = f.sil = document.createElement('canvas'), h = Math.min(720, Math.round(f.h * this.k)); c.height = h; c.width = h * .75; const g = c.getContext('2d'), t = document.createElement('canvas'); t.width = c.width; t.height = h; const q = t.getContext('2d'); q.drawImage(im, 0, 0, t.width, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a0512'; q.fillRect(0, 0, t.width, h); g.shadowColor = `rgb(${this.C[f.r.it.star]})`; g.shadowBlur = h * .035; for (let i = 0; i < 3; i++) g.drawImage(t, 0, 0); t.width = t.height = 0;
  },
  resize() { const k = this.k = Math.min(Gfx.lite ? 1 : 1.5, devicePixelRatio || 1); this.W = G.W; this.H = G.H; this.cv.width = G.W * k; this.cv.height = G.H * k; this.draw0(); },
  tap() { if (this.stage === 'aim') this.snip(); else if (this.stage === 'sew') this.t += .3; },
  go(s) { this.stage = s; this.at = this.t; },
  hue(s) { if (s <= this.tier) return false; this.tier = s; this.fl = .7; this.sh = 1; return true; },

  // ---- 1コマ ----
  step(dt) {
    this.t += dt; const t = this.t, q = () => this.t - this.at; this.sh = Math.max(0, this.sh - dt * 2.2); this.fl = Math.max(0, this.fl - dt * 2.4);
    if (this.stage === 'sew') {
      this.sew = clamp((t - .9) / .78, 0, 3); const n = Math.min(3, Math.floor(this.sew + 1e-6)); if (this.sew > 0 && !this.first) { this.first = 1; Sound.play('tlThread', { vol: .6 }); }
      while (this.lap < n) { const s = this.p.L[this.lap++]; Sound.play('heart', { vol: .55 + this.lap * .1, rate: 1 + this.lap * .05 }); if (this.hue(s)) this.call(s, 1); else Sound.play('lamp', { vol: .6, rate: .8 + this.lap * .12 }); if (this.lap < 3) Sound.play('tlThread', { vol: .6, rate: 1 + this.lap * .1 }); }
      if (this.lap >= 3 && t > .9 + 3 * .78 + .45) { this.first = 0; this.beat = 0; this.go('aim'); this.$('.tlsay').textContent = this.alley ? 'タップで、布を切り裂く' : 'タップで、はさみを入れる'; Sound.play('bolt', { vol: .6 }); }
    } else if (this.stage === 'aim') { if (q() > 2.6) this.snip(); else if (q() > this.beat) { this.beat += .62; Sound.play('heart', { vol: .8, rate: 1.1 }); } }
    else if (this.stage === 'snip') { if (q() > (this.p.cut.length ? .5 : .28)) this.p.cut.length ? this.hush() : this.open(); }
    // 暗転して鼓動だけになり、布の内側から次の色の光がもれる
    else if (this.stage === 'hush') { this.dark = damp(this.dark, .9, 9, dt); const k = q() / this.wait; this.leak = clamp((k - .35) / .65, 0, 1) * .5; if (q() > this.beat) { this.beat += .42; this.sh = .25; Sound.play('heart', { vol: 1, rate: 1.05 + k * .3 }); } if (k >= 1) { const s = this.p.cut.shift(); this.dark = 0; this.leak = 1; this.hue(s); this.sh = 1.5; this.fl = 1; this.call(s); this.scrap(s === 6 ? 60 : 36, s); this.go('rise'); } }
    else if (this.stage === 'rise') { this.leak = 1 + Math.sin(t * 16) * .12; if (q() > 1.35) this.p.cut.length ? this.hush() : this.open(); }
    else if (this.stage === 'open') { this.lift = q(); if (q() > (this.b === 6 ? 2.7 : this.b === 5 ? 2.2 : 1.75)) return this.end(); }
    for (const p of this.bits) { p.t += dt; p.vy += dt * p.g; p.vx *= Math.exp(-dt * 1.4); p.vy *= Math.exp(-dt * .9); p.x += (p.vx + Math.sin(p.t * 5 + p.a) * 24) * dt; p.y += p.vy * dt; p.a += p.w * dt; } this.bits = this.bits.filter(p => p.t < p.d); this.draw();
  },
  snip() { this.go('snip'); this.$('.tlsay').textContent = ''; this.fl = .8; this.sh = 1; Sound.play('tlSnip', { vol: 1 }); this.scrap(14, this.tier); },
  hush() { this.go('hush'); this.beat = .1; this.wait = this.tier === 5 ? 1.35 : 1.05; this.$('.tlup').hidden = true; this.$('.tlsay').textContent = this.tier === 5 ? 'まだ、終わらない' : '………'; Sound.play('lamp', { vol: .5, rate: .45 }); },
  open() { this.go('open'); this.$('.tlup').hidden = true; this.$('.tlsay').textContent = ''; this.leak = 0; this.fl = .9; this.sh = 1.2; Sound.play('tlCloth', { vol: 1 }); Sound.play(this.b >= 5 ? 'grand' : 'rare', { vol: this.b >= 5 ? .9 : .7 }); if (this.b >= 5) Sound.play('down', { vol: .8 }); this.scrap(this.b === 6 ? 90 : this.b === 5 ? 60 : 26, this.b); },
  // 「昇格」の名乗り。small: 糸の色が変わっただけの小さい知らせ
  call(s, small) { const e = this.$('.tlup'); e.hidden = true; void e.offsetWidth; e.className = `tlup s${s} ${small ? 'small' : ''}`; e.innerHTML = `<i></i><b><u>昇</u><u>格</u></b><p><s>${stars(s - 1)}</s>${stars(s)}</p>`; e.hidden = false; this.$('.tlsay').textContent = ''; Sound.play('promo', { vol: s === 6 ? 1 : .85 }); Sound.play('down', { vol: small ? .5 : .9 }); if (!small) { Sound.play('rare', { vol: .6, delay: .12 }); if (s === 6) Sound.play('rise', { vol: .7, delay: .2 }); } if (small) { clearTimeout(this.ut); this.ut = setTimeout(() => { if (this.stage === 'sew' || this.stage === 'aim') e.hidden = true; }, 950); } },
  // 布の切れはし
  scrap(n, s) { if (Gfx.lite) n = n * .5 | 0; const C = this.C[s], W = this.W, H = this.H; for (let i = 0; i < n; i++) { const a = rand(6.283), v = rand(.3, 1.5) * H, m = rand(); this.bits.push({ x: W / 2 + rand(-.12, .12) * W * (this.n > 1 ? 2.6 : 1), y: H * rand(.35, .65), vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v - H * .5, g: H * .9, a, w: rand(-7, 7), s: rand(3, 9), t: 0, d: rand(1.1, 2.4), c: C.map(q => Math.round(lerp(q, m < .3 ? 255 : 30, m < .3 ? .6 : m * .4))) }); } },

  // ---- 絵 ----
  mk(w, h, f) { const c = document.createElement('canvas'); c.width = w * this.k; c.height = h * this.k; const g = c.getContext('2d'); g.scale(this.k, this.k); f(g); return c; },
  // 動かない部屋と布は、最初に1度だけ描く
  draw0() {
    const W = this.W, H = this.H, r = seeded(23), fy = H * .8; this.moon = { x: W * .5 + Math.min(W * .46, H * 1.02) * .3, y: H * .24, r: Math.min(H, W) * .075 };
    this.room = this.mk(W, H, g => {
      let q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#0c0818'); q.addColorStop(.8, '#1d1230'); q.addColorStop(1, '#0a0612'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.018)'; for (let x = 0; x < W; x += 26) g.fillRect(x, 0, 12, fy);
      // 大きな丸窓のある奥の壁。窓の中は透かして、夜空と月をあとから敷く
      const ww = Math.min(W * .46, H * 1.02), wx = W / 2 - ww / 2, wy = H * .04, wh = fy - wy - H * .06; const arch = () => { g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww * .32); g.quadraticCurveTo(wx, wy, W / 2, wy); g.quadraticCurveTo(wx + ww, wy, wx + ww, wy + ww * .32); g.lineTo(wx + ww, wy + wh); g.closePath(); }; this.win = { x: wx, y: wy, w: ww, h: wh }; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; arch(); g.fill(); g.restore();
      g.save(); arch(); g.clip(); g.fillStyle = '#0b0a1e'; for (let x = wx - 6; x < wx + ww;) { const w = 14 + r() * 26, h = H * (.08 + r() * .2); g.fillRect(x, wy + wh - h, w, h); g.fillStyle = 'rgba(255,196,110,.55)'; for (let n = 0; n < 5; n++) if (r() < .5) g.fillRect(x + 3 + r() * (w - 8), wy + wh - h + 5 + r() * (h - 10), 2.4, 3.4); g.fillStyle = '#0b0a1e'; x += w + 1; } g.restore();
      g.strokeStyle = '#2f1f45'; g.lineWidth = 9; arch(); g.stroke(); g.strokeStyle = '#4c3568'; g.lineWidth = 2; arch(); g.stroke(); g.strokeStyle = '#2f1f45'; g.lineWidth = 4; for (const a of [.25, .5, .75]) { g.beginPath(); g.moveTo(wx + ww * a, wy + (a === .5 ? 0 : ww * .05)); g.lineTo(wx + ww * a, wy + wh); g.stroke(); } g.beginPath(); g.moveTo(wx, wy + wh * .56); g.lineTo(wx + ww, wy + wh * .56); g.stroke();
      // 両側の棚に、反物を積む
      for (const s of [0, 1]) { const sw = wx - 26, x0 = s ? W - sw : 0; for (let i = 0; i < 4; i++) { const y = H * (.2 + i * .165), R = H * .032; g.fillStyle = '#2a1a3a'; g.fillRect(x0, y + R * 1.05, sw, 5); for (let x = x0 + R * 1.4; x < x0 + sw - R; x += R * 2.15) { const hue = [262, 330, 200, 28, 348][r() * 5 | 0], l = 14 + r() * 13; if (r() < .13) continue; for (const [d, a] of [[1, 0], [.72, 5], [.4, -4]]) { g.fillStyle = `hsl(${hue} 38% ${l + a}%)`; g.beginPath(); g.arc(x, y, R * d, 0, 7); g.fill(); } } } }
      // 床板
      q = g.createLinearGradient(0, fy, 0, H); q.addColorStop(0, '#1a1024'); q.addColorStop(1, '#2c1a34'); g.fillStyle = q; g.fillRect(0, fy, W, H - fy); g.strokeStyle = 'rgba(8,4,14,.7)'; g.lineWidth = 1.5; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * .045, fy); g.lineTo(W / 2 + i * W * .13, H); g.stroke(); } g.fillStyle = '#0c0714'; g.fillRect(0, fy - 5, W, 6);
    });
    // かけてある布。頭と肩の形に落ちて、すそが床に広がる
    const h = Math.min(H * .82, 460), w = h * .72; this.cloth = this.mk(w, h, g => {
      g.translate(w / 2, h * .985); g.scale(h * .97, h * .97); const P = () => { g.beginPath(); g.moveTo(-.33, -.01); g.quadraticCurveTo(-.225, -.42, -.205, -.72); g.quadraticCurveTo(-.195, -.835, -.085, -.868); g.quadraticCurveTo(-.1, -1, 0, -1); g.quadraticCurveTo(.1, -1, .085, -.868); g.quadraticCurveTo(.195, -.835, .205, -.72); g.quadraticCurveTo(.225, -.42, .33, -.01); for (let i = 0; i < 6; i++) { const x = .33 - i * .11; g.quadraticCurveTo(x - .055, i % 2 ? -.035 : .025, x - .11, -.01); } g.closePath(); };
      let q = g.createLinearGradient(-.33, 0, .33, 0); q.addColorStop(0, '#4a3c66'); q.addColorStop(.3, '#b9accf'); q.addColorStop(.52, '#e9e0f2'); q.addColorStop(.75, '#9a8bb6'); q.addColorStop(1, '#3c3054'); g.fillStyle = q; P(); g.fill(); g.save(); P(); g.clip(); q = g.createLinearGradient(0, -1, 0, 0); q.addColorStop(0, 'rgba(40,24,64,0)'); q.addColorStop(1, 'rgba(40,24,64,.62)'); g.fillStyle = q; g.fillRect(-.4, -1, .8, 1.1);
      for (let i = 0; i < 11; i++) { const u = (i - 5) / 5, x0 = u * .14, x1 = u * .32 + (r() - .5) * .03, y0 = -.8 + Math.abs(u) * .06 + r() * .16; g.lineCap = 'round'; for (const [c, o, l] of [['rgba(38,24,62,.42)', 0, .02], ['rgba(255,250,255,.3)', .014, .009]]) { const f = g.createLinearGradient(0, y0, 0, y0 + .3); f.addColorStop(0, c.replace(/[.\d]+\)$/, '0)')); f.addColorStop(1, c); g.strokeStyle = f; g.lineWidth = l * (1 + r() * .6); g.beginPath(); g.moveTo(x0 + o, y0); g.bezierCurveTo(x0 + o + u * .04, y0 + .25, x1 + o - u * .05, -.32, x1 + o, .02); g.stroke(); } } g.strokeStyle = 'rgba(38,24,62,.35)'; g.lineWidth = .014; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .078, -.87); g.quadraticCurveTo(s * .03, -.8, s * -.05, -.74); g.stroke(); } g.restore();
    });
  },
  glow(x, y, r, c, a) { const g = this.x, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); },
  // 体を巻く糸。half: 1 手前、-1 奥
  loops(half) {
    const g = this.x, W = this.W, H = this.H, one = this.n === 1, rx = one ? H * .36 : W * .44, C = this.C[this.tier], cx = W / 2; if (this.stage === 'open' || !this.sew) return; const cut = this.stage !== 'sew' && this.stage !== 'aim' ? clamp((this.t - this.cutAt) / .5, 0, 1) : 0; if (cut >= 1) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const p = clamp(this.sew - i, 0, 1); if (!p) continue; const y = H * (.42 + i * .13), ry = rx * (one ? .16 : .09), N = 48, a0 = -.5; for (const [w, al] of [[10, .16], [2.6, .95]]) { g.strokeStyle = `rgba(${C},${al * (1 - cut)})`; g.lineWidth = w; g.beginPath(); let pen = 0; for (let j = 0; j <= N * p; j++) { const a = a0 + j / N * 6.283, s = Math.sin(a); if (s * half < -.02) { pen = 0; continue; } const k = 1 + cut * (.5 + i * .2), x = cx + Math.cos(a) * rx * k, yy = y + s * ry + Math.sin(a * 3 + this.t * 4 + i) * 3 + cut * cut * H * .3 * Math.abs(Math.cos(a)); pen ? g.lineTo(x, yy) : g.moveTo(x, yy); pen = 1; } g.stroke(); }
      // 針
      if (p < 1) { const a = a0 + p * 6.283, s = Math.sin(a); if (s * half >= -.02) { const x = cx + Math.cos(a) * rx, yy = y + s * ry, dx = -Math.sin(a) * rx, dy = Math.cos(a) * ry, l = Math.hypot(dx, dy) || 1; this.glow(x, yy, 34, C, .9); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + dx / l * 30, yy + dy / l * 30); g.stroke(); } } }
    g.restore();
  },
  scissors() {
    const s = this.stage, q = this.t - this.at; if (s !== 'aim' && s !== 'snip') return; const g = this.x, H = this.H, W = this.W, L = H * .62, inn = s === 'aim' ? 1 - Math.pow(1 - clamp(q / .4, 0, 1), 3) : 1 - Math.pow(clamp((q - .16) / .3, 0, 1), 2), a = s === 'aim' ? .3 + Math.sin(this.t * 5) * .03 : .3 * (1 - clamp(q / .07, 0, 1)); g.save(); g.translate(lerp(W * 1.35, W * .5 + L * .74, inn), H * .56); g.rotate(-.1);
    for (const d of [1, -1]) { g.save(); g.rotate(a * d); g.scale(1, d); let k = g.createLinearGradient(0, -L * .05, 0, L * .05); k.addColorStop(0, '#f6f8ff'); k.addColorStop(.5, '#a4aecb'); k.addColorStop(1, '#4d5674'); g.fillStyle = k; g.strokeStyle = '#120a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(L * .06, -L * .035); g.lineTo(-L * .5, -L * .035); g.lineTo(-L, 0); g.lineTo(-L * .5, L * .012); g.lineTo(L * .06, L * .03); g.closePath(); g.fill(); g.stroke(); for (const [c, w] of [['#120a1e', L * .075], ['#c99a45', L * .05]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(L * .04, 0); g.lineTo(L * .2, L * .06); g.stroke(); g.beginPath(); g.ellipse(L * .34, L * .12, L * .14, L * .085, .35, 0, 7); g.stroke(); } g.restore(); }
    g.fillStyle = '#c99a45'; g.strokeStyle = '#120a1e'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, L * .03, 0, 7); g.fill(); g.stroke(); g.restore();
  },
  draw() {
    const g = this.x, W = this.W, H = this.H, t = this.t, C = this.C[this.tier], M = this.moon, w = this.win, op = this.stage === 'open' ? this.lift : 0, rev = smooth(0, .5, op), hot = this.tier > 4; if (this.stage === 'snip' && this.at !== this.cutAt) this.cutAt = this.at; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.save(); const z = 1.04 + .05 * smooth(0, 4, t) + .05 * rev; g.translate(W / 2, H * .6); g.scale(z, z); if (G.opt.fxs) g.translate(rand(-7, 7) * this.sh, rand(-6, 6) * this.sh); g.translate(-W / 2, -H * .6);
    // 窓の外。月は、いまの色に染まる
    let q = g.createLinearGradient(0, w.y, 0, w.y + w.h); q.addColorStop(0, '#0c0e2c'); q.addColorStop(1, hot ? `rgb(${C.map(v => v * .5 | 0)})` : '#3a2a68'); g.fillStyle = q; g.fillRect(w.x - 4, w.y - 4, w.w + 8, w.h + 8); this.glow(M.x, M.y, M.r * 3.4, hot ? C : '190,200,255', .55); g.fillStyle = hot ? `rgb(${C.map(v => Math.min(255, v + 40))})` : '#eef0ff'; g.beginPath(); g.arc(M.x, M.y, M.r, 0, 7); g.fill(); g.drawImage(this.room, 0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; this.glow(W / 2, H * .55, H * (.75 + .1 * Math.sin(t * 2)), C, .16 + .1 * this.lap / 3 + rev * .35);
    // 光の筋。もれ出すときは細く、布が落ちると広がる
    const ray = Math.max(this.leak * .8, rev); if (ray > .01) { g.save(); g.translate(W / 2, H * .5); g.rotate(t * .22); const N = 14; for (let i = 0; i < N; i++) { g.rotate(6.283 / N); const l = W * .8, e = l * (.035 + .05 * ray) * (i % 2 ? 1 : .5), s = g.createLinearGradient(0, 0, 0, -l); s.addColorStop(0, `rgba(${C},${.5 * Math.min(1, ray)})`); s.addColorStop(1, `rgba(${C},0)`); g.fillStyle = s; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-e, -l); g.lineTo(e, -l); g.lineTo(3, 0); g.fill(); } g.restore(); }
    g.globalCompositeOperation = 'source-over'; this.loops(-1);
    for (const f of this.F) {
      const s = f.r.it.star, cw = f.h * .72, a = smooth(f.d, .55 + f.d, op), sw = Math.sin(t * 1.5 + f.ph) * .012; g.fillStyle = 'rgba(4,2,8,.5)'; g.beginPath(); g.ellipse(f.x, f.y, f.h * .27, f.h * .035, 0, 0, 7); g.fill();
      if (op && f.sil?.width) { g.globalCompositeOperation = 'lighter'; this.glow(f.x, f.y - f.h * .5, f.h * .62, this.C[s], (s > 4 ? .7 : .35) * a); g.globalCompositeOperation = 'source-over'; const y = 1 + .04 * (1 - a), hh = f.h * 1.08 * y; g.drawImage(f.sil, f.x - hh * .375, f.y - hh * .97, hh * .75, hh); }
      if (a < 1) { const u = clamp((op - f.d) / .55, 0, 1), e = u * u; g.save(); g.globalAlpha = 1 - e; g.translate(f.x + e * W * .1 * Math.sign(f.x - W / 2 + .1), f.y - e * H * 1.05); g.rotate(e * .7 * Math.sign(f.x - W / 2 + .1)); g.transform(1 + e * .5, 0, sw, 1 - e * .25, 0, 0); g.drawImage(this.cloth, -cw / 2, -f.h, cw, f.h); if (this.leak) { g.globalCompositeOperation = 'lighter'; this.glow(0, -f.h * .5, f.h * .3 * (.7 + this.leak * .5), C, .85 * Math.min(1, this.leak)); } g.restore(); }
    }
    this.loops(1); this.scissors();
    // はさみの軌跡
    if (this.stage === 'snip') { const k = clamp(1 - (t - this.at) / .4, 0, 1); g.save(); g.translate(W / 2, H * .53); g.rotate(-.1); g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.moveTo(-W, 0); g.lineTo(0, -5 * k - 1); g.lineTo(W, 0); g.lineTo(0, 5 * k + 1); g.fill(); g.restore(); }
    for (const p of this.bits) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 1.7)); g.globalAlpha = Math.min(1, (p.d - p.t) * 2); g.fillStyle = `rgb(${p.c})`; g.fillRect(-p.s, -p.s * .7, p.s * 2, p.s * 1.4); g.restore(); }
    // 手前の幕。はじめに左右へ開く
    const cu = 1 - smooth(0, .85, t); if (this.alley) Roji.gate(g, W, H, cu); else for (const s of [0, 1]) { const cw = W * (.05 + .47 * cu); for (let i = 0; i < 7; i++) { const x = cw / 7 * i, e = cw / 7 + 1, X = s ? W - x - e : x; q = g.createLinearGradient(X, 0, X + e, 0); q.addColorStop(0, '#2a0a24'); q.addColorStop(.45, '#7a1c4c'); q.addColorStop(1, '#1e0619'); g.fillStyle = q; g.fillRect(X - 20 * (s ? 0 : i === 0), -H * .1, e + 20 * (i === 0), H * 1.2); } }
    g.restore(); if (this.dark > .01) { g.fillStyle = `rgba(3,1,7,${this.dark})`; g.fillRect(0, 0, W, H); if (this.leak) { g.globalCompositeOperation = 'lighter'; const n = this.C[this.p.cut[0]] || C; this.glow(W / 2, H * .55, H * (.2 + this.leak * .5), n, this.leak * 1.3 * (.7 + .3 * Math.sin(t * 15))); g.fillStyle = `rgba(${n},${this.leak})`; for (let i = 0; i < 7; i++) { const a = i * .9 + .4, l = H * (.15 + this.leak * .55); g.save(); g.translate(W / 2, H * .55); g.rotate(a); g.beginPath(); g.moveTo(0, -2.4); g.lineTo(l * .4, 5); g.lineTo(l, 0); g.lineTo(l * .4, 1); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over'; } }
    if (this.fl) { g.fillStyle = `rgba(${C.map(n => Math.min(255, n + 110))},${this.fl * .75})`; g.fillRect(0, 0, W, H); } const V = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.max(W, H) * .64); V.addColorStop(0, 'rgba(5,2,10,0)'); V.addColorStop(1, 'rgba(5,2,10,.72)'); g.fillStyle = V; g.fillRect(0, 0, W, H);
  },

  // ---- 10連の札。低い色で伏せておき、めくる直前に上げる ----
  promo(c, r, next, alive) {
    const L = [...r.up.slice(1), r.it.star]; const go = () => { if (!alive()) return next(); const s = L.shift(); if (!s) { c.classList.remove('charge', 'rose'); return setTimeout(next, 260); } c.classList.remove('rose'); void c.offsetWidth; c.classList.add('charge'); Sound.play('heart', { vol: 1 }); Sound.play('heart', { vol: 1, delay: .32, rate: 1.15 }); setTimeout(() => { if (!alive()) return next(); this.dye(c, s); c.classList.remove('charge'); c.classList.add('rose'); c.querySelector('.bk').dataset.up = '昇格'; Sound.play('promo', { vol: s === 6 ? 1 : .8 }); Sound.play('down', { vol: .7 }); setTimeout(go, L.length ? 620 : 520); }, 680); }; go();
  },
  dye(c, s) { c.classList.remove('s4', 's5', 's6'); c.classList.add('s' + s); },

  // ---- 名乗り。着姿を立体で近くから写し、引いたところで名前を出す ----
  SH: { feet: [{ a: .7, h: .3, d: 1.9, y: .32 }, { a: .35, h: .4, d: 1.8, y: .55 }], back: [{ a: 2.7, h: 1.5, d: 2.7, y: 1.2 }, { a: 2.2, h: 1.3, d: 2.5, y: 1.25 }], body: [{ a: -.8, h: 1.0, d: 2, y: 1.05 }, { a: -.45, h: 1.3, d: 1.9, y: 1.35 }], face: [{ a: .4, h: 1.7, d: 1.7, y: 1.7 }, { a: .1, h: 1.74, d: 1.4, y: 1.73 }] },
  cut(r, next) {
    const { it, isNew } = r, e = $('gcut'), all = Skin.all(), at = all.indexOf(it), hx = n => '#' + n.toString(16).padStart(6, '0'), s = it.star; Show.nx = next; Show.ct = performance.now(); e.className = `tlc s${s} pre`; e.style.cssText = `--a:${hx(it.ramp[0])};--b:${hx(it.ramp[1])};--c:${hx(it.glow)}`;
    e.innerHTML = `<div class="wv"></div><b class="gh" aria-hidden="true">${it.name}</b><div class="mdl"></div><div class="fl"></div><div class="tx"><p class="no">${SkLim.from(it)}${at < 0 ? it.lim ? `　${SkLim.when(it.id).t}` : `　${it.sub || ''}` : `　${at + 1}着目／全${all.length}着`}</p><p class="ss">${'★'.repeat(s).split('').map((q, i) => `<i style="animation-delay:${.15 + i * .09}s">${q}</i>`).join('')}</p><h3 style="--n:${Math.max(5, it.name.length)}">${it.name}</h3><p class="k">${isNew ? '<b>初入手</b>' : `<b class="dup">かぶり　欠片 +${r.frag}個</b>`}</p><p class="nt">${it.note}</p></div><small>タップで次へ</small>`; e.hidden = false; Sound.play('rise', { vol: .6 });
    // 絵を1度出してから、重い支度をする
    this.cu = { L: s === 6 ? ['feet', 'back', 'body', 'face'] : s === 5 ? ['feet', 'body', 'face'] : ['face'], i: -1, d: s === 6 ? .85 : .62, it }; const me = this.cu; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { if (this.cu !== me) return; Fitting.stop(); Fitting.cine = (c, dt) => this.film(c, dt); Fitting.mount(e.querySelector('.mdl'), it); Fitting.yaw = 0; }, 20)));
  },
  film(c, dt) {
    const q = this.cu; if (!q) return; q.t = (q.t || 0) + dt; const i = q.full ? q.L.length : Math.min(q.L.length, Math.floor(q.t / q.d)), e = $('gcut'); if (i !== q.i) { q.i = i; q.t0 = q.t; const f = e.querySelector('.fl'); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; if (i < q.L.length) Sound.play('swap', { vol: .7, rate: .8 + i * .12 }); else { q.full = 1; e.classList.remove('pre'); Show.ct = performance.now(); const m = Fitting.m; if (m) { m.idT = 9; m.it = 0; } Sound.play('down', { vol: .8 }); Sound.play(q.it.star >= 5 ? 'grand' : 'promo', { vol: .8 }); for (let k = 0; k < q.it.star; k++) Sound.play('lamp', { vol: .5, delay: .15 + k * .09, rate: 1 + k * .12 }); } }
    const tall = Fitting.W < Fitting.H, full = i >= q.L.length, [A, B] = full ? [{ a: -.3, h: 1.1, d: tall ? 6.6 : 3.7, y: tall ? .55 : 1.12 }, { a: 0, h: 1.3, d: tall ? 7.6 : 5, y: tall ? .45 : 1.16 }] : this.SH[q.L[i]], u = clamp((q.t - q.t0) / (full ? .9 : q.d), 0, 1), k = full ? 1 - Math.pow(1 - u, 3) : u, v = n => lerp(A[n], B[n], k), a = v('a'), d = v('d'), W = Fitting.W, H = Fitting.H;
    c.position.set(Math.sin(a) * d, v('h'), Math.cos(a) * d); c.fov = 27.5; full && !tall ? c.setViewOffset(W, H, W * .22, 0, W, H) : c.clearViewOffset(); c.updateProjectionMatrix(); c.lookAt(0, v('y'), 0);
  },
  // タップされた。寄りの途中なら引きの絵へ進め、true を返す
  hold() { const q = this.cu; if (!q) return false; if (!q.full) { q.full = 1; return true; } this.cu = null; Fitting.stop(); Fitting.cine = null; Fitting.cam?.clearViewOffset(); $('gcut').style.cssText = ''; return false; },

  sounds() {
    if (!Sound.ctx || Sound.buf.tlSnip) return; const N = () => Math.random() * 2 - 1, T = 6.283185;
    Sound.gen('tlSnip', .9, () => { let l = 0; return t => { const n = N(); l += .4 * (n - l); return (n - l) * (Math.exp(-t * 60) * .5 + Math.exp(-Math.abs(t - .09) * 70) * .9) + [3120, 4710, 6890].reduce((a, f) => a + Math.sin(t * f * T) * Math.exp(-Math.max(0, t - .09) * 9) * (t > .09 ? 1 : 0), 0) * .1; }; });
    Sound.gen('tlThread', .8, () => { let l = 0; return t => { const k = Math.sin(Math.min(1, t / .8) * Math.PI), n = N(); l += .25 * (n - l); return (n - l) * k * k * .22 + Math.sin(t * T * (900 + 1500 * t)) * k * .06; }; });
    Sound.gen('tlCloth', 1.1, () => { let l = 0, m = 0; return t => { const k = Math.exp(-Math.abs(t - .22) * 5) * (.75 + .25 * Math.sin(t * 60)), n = N(); l += (.06 + .3 * k) * (n - l); m += .03 * (n - m); return (l - m) * k * 1.5 * Math.min(1, t * 20); }; });
  },
  init() {
    const e = this.el = Object.assign(document.createElement('div'), { id: 'tl', hidden: true, innerHTML: '<canvas></canvas><div class="tlup" hidden></div><p class="tlsay" role="status"></p><button class="tlskip">スキップ</button><button class="gall">まとめて飛ばす</button><div class="tlload" hidden><i></i>針に糸を通しています</div>' }); $('show2').after(e); e.onclick = q => { if (!this.on) return; if (q.target.closest('.gall')) return Home.rush(); if (q.target.closest('.tlskip')) { Sound.ui('uiTap'); return this.end(); } this.tap(); };
  },
};
