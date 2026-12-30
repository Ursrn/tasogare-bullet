// 武器を立体のまま見せる：ガチャ画面で指で回す表示と、★5の専用カットイン
// 描くのはゲームと同じ描画器ひとつだけ。大きさを武器の絵（Thumb）とそろえ、描いた結果を2Dの画面へ写す。形は見せている1丁だけを作り、替えるときに手放す
const Spin = {
  W: 480, H: 220, it: null, m: null, host: null, on: false, cut: null, pts: new Map(),
  get cv() { return this._c ||= Object.assign(document.createElement('canvas'), { className: 'spcv' }); },
  // ---- 1丁ぶんの用意と片づけ ----
  build(it) {
    const k = Parts.key(it), m = buildGun(it.slot, it, k === it.id ? null : Parts.fit(it.id)), S = Thumb.stage(), piv = new THREE.Group(); m.show?.(); for (const o of [m.hand, m.rh, m.rh2, m.shell]) if (o) o.visible = false; const b = new THREE.Box3(); m.g.updateMatrixWorld(true); m.g.traverseVisible(o => { if (o.isMesh) b.union(new THREE.Box3().setFromObject(o)); });
    const c = b.getCenter(new V3()); m.g.position.copy(c).negate(); piv.add(m.g); S.add(piv); this.box = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) this.box.push(new V3(x, y, z).sub(c)); Object.assign(this, { m, S, piv, cam: this.cam || new THREE.PerspectiveCamera(20, this.W / this.H, .012, 12), empty: this.empty || new THREE.Scene() });
  },
  free() { if (!this.m) return; this.piv.traverse(o => { o.geometry?.dispose(); if (o.material && !Object.values(GunMats).includes(o.material)) o.material.dispose(); }); this.m = this.S = this.piv = this.box = null; },
  // host の中に it を出す。同じ物なら向きを保ったまま置き直す
  mount(host, it) {
    if (!host) return this.stop(); const same = this.it === it && this.on; this.host = host; this.cut = null; if (!same) { this.free(); this.it = it; Object.assign(this, { yaw: -1.2, pitch: .1, vy: 0, vp: 0, zoom: 1, z: 1, t: 0, held: false, touched: false, drawn: false, dist: 0 }); }
    if (!isGun(it)) { this.free(); host.classList.add('flat'); host.innerHTML = `<div class="spcard">${Thumb.of(it)}</div>`; } else { const c = this.cv, s = Gfx.lite ? 1 : 2; if (c.width !== this.W * s) { c.width = this.W * s; c.height = this.H * s; this.drawn = false; } c.style.opacity = this.drawn ? 1 : 0; host.replaceChildren(c); }
    this.dirty = true; if (!this.on) { this.on = true; this.last = 0; requestAnimationFrame(n => this.loop(n)); }
  },
  stop() { if (!this.on && !this.m) return; this.on = false; this.it = this.host = this.cut = null; this.pts.clear(); this.free(); if (this._c) { this._c.width = this._c.height = 0; this._c.remove(); } if (G.state === 'gacha' || ['forge', 'auction'].includes(G.state)) Thumb.back(); },
  loop(n) { if (!this.on) return; requestAnimationFrame(q => this.loop(q)); if (document.hidden || !this.host?.isConnected || !(Link.solid || ['forge', 'auction'].includes(G.state))) { this.last = 0; return; } const ms = this.last ? n - this.last : 33; if (ms < (this.held || this.cut ? 10 : 30)) return; this.last = n; this.step(Math.min(.05, ms / 1000)); },
  // 触るまでは、ゆっくり1周だけ回って見せる。止まっている間は描かない
  step(dt) {
    this.t += dt; if (this.cut) return this.stepCut(dt); const auto = !this.touched && this.t < 8.5 && G.opt.fxs && !Gfx.lite; if (auto) this.yaw += dt * .74; if (!this.held) { this.yaw += this.vy * dt; this.pitch += this.vp * dt; const k = Math.exp(-dt * 3.4); this.vy *= k; this.vp *= k; if (Math.hypot(this.vy, this.vp) < .03) this.vy = this.vp = 0; }
    this.pitch = clamp(this.pitch, -1.45, 1.45); const dz = this.zoom - this.z; this.z = Math.abs(dz) < .004 ? this.zoom : damp(this.z, this.zoom, 12, dt); if (!auto && !this.dirty && !this.held && !this.vy && !this.vp && !dz && this.still) return; this.dirty = false;
    if (!isGun(this.it)) { this.still = true; this.host.firstElementChild.style.transform = `perspective(700px) rotateX(${(-this.pitch * 40).toFixed(1)}deg) rotateY(${((this.yaw + 1.2) * 57.3).toFixed(1)}deg) scale(${this.z.toFixed(3)})`; return; }
    if (!this.m) this.build(this.it); this.piv.rotation.set(this.pitch, this.yaw, 0, 'XYZ'); this.draw(dt);
  },
  // 向きに合わせて、全体が入る距離まで近づく
  draw(dt, near = 1) {
    const T = Math.tan(Math.PI / 18), a = this.W / this.H, v = new V3(); this.piv.updateMatrixWorld(true); let d = 0; for (const p of this.box) { v.copy(p).applyEuler(this.piv.rotation); d = Math.max(d, v.z + Math.max(Math.abs(v.x) / a, Math.abs(v.y) * 1.12) / T * 1.08); } const min = Math.max(.17, this.box[7].z * .8) / a / T; d = Math.max(d, min);
    this.dist = this.dist ? damp(this.dist, d, 9, dt) : d; this.still = Math.abs(this.dist - d) < .003; const c = this.cam; c.position.set(0, 0, this.dist * near / this.z); c.lookAt(0, 0, 0); c.updateMatrixWorld(); const s = Gfx.lite ? 1 : 2; Thumb.frame(this.W, this.H, s, () => Post.render(G.R, this.empty, c, this.S, c), this.cv.getContext('2d')); Thumb.off = 1; if (!this.drawn) { this.drawn = true; this.cv.style.opacity = 1; }
  },
  // ---- 指とマウス ----
  init() {
    const at = e => { const p = G.pt(e); return { x: p.x, y: p.y, t: e.timeStamp }; }, gap = () => { const [a, b] = [...this.pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    for (const box of [$('show'), $('forge'), $('auction')]) {
    box.addEventListener('pointerdown', e => { if (!e.target.closest('.spin') || !this.on || this.pts.size > 1) return; this.pts.set(e.pointerId, at(e)); this.held = this.touched = true; this.vy = this.vp = 0; try { box.setPointerCapture(e.pointerId); } catch (x) {} if (this.pts.size === 2) this.g0 = gap() / this.zoom; });
    box.addEventListener('pointermove', e => {
      const o = this.pts.get(e.pointerId); if (!o || !this.on) return; const p = at(e), dt = Math.max(4, p.t - o.t) / 1000, k = .0115; this.pts.set(e.pointerId, p); if (this.pts.size === 2) { this.zoom = clamp(gap() / this.g0, 1, 2.6); this.dirty = true; return; } const x = (p.x - o.x) * k, y = (p.y - o.y) * k; this.yaw += x; this.pitch += y; this.vy = lerp(this.vy, x / dt, .4); this.vp = lerp(this.vp, y / dt, .4); this.dirty = true; this.mt = p.t;
    });
    const up = e => { if (!this.pts.delete(e.pointerId)) return; if (!this.pts.size) { this.held = false; if (e.timeStamp - (this.mt || 0) > 90) this.vy = this.vp = 0; this.vy = clamp(this.vy, -9, 9); this.vp = clamp(this.vp, -4, 4); } this.dirty = true; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => { if (!this.on || !e.target.closest('.spin')) return; e.preventDefault(); this.touched = true; this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * .0016), 1, 2.6); }, { passive: false });
    box.addEventListener('dblclick', e => { if (this.on && e.target.closest('.spin')) Object.assign(this, { yaw: -1.2, pitch: .1, vy: 0, vp: 0, zoom: 1, dirty: true }); });
    }
  },

  // ---- ★5の専用カットイン。ばらばらの部品が飛んできて組み上がり、構えて名乗る ----
  T: 1.35,
  playCut(host, it) {
    this.stop(); this.mount(host, it); const C = CUTS[it.id], m = this.m || (this.build(it), this.m), P = [], body = m.g.children[0], put = (o, at, x, y, z, s) => { if (o) P.push({ o, at, off: new V3(x, y, z), p: o.position.clone(), r: o.rotation.clone(), s }); }, by = k => body.children.filter(o => o.material === GunMats[k]), D = C.from;
    // 骨組み、外側、弾倉、遊底の順。向きは銃ごとに変える
    for (const o of by('metal')) put(o, .1, D[0], D[1], D[2]); for (const o of by('poly')) put(o, .34, -D[0], D[1] * .6, -D[2], 'swap'); put(m.mag, .62, 0, -.5, .06, 'magin'); put(m.pump, .62, 0, -.12, -.7, 'magin'); put(m.bolt, .9, .4, .08, .2, 'bolt'); this.glows = []; m.g.traverse(o => { if (o.isMesh && o.material === GunMats.glow) { this.glows.push(o); o.visible = false; } });
    for (const o of m.g.children) if (o !== body && ![m.mag, m.bolt, m.pump, m.hand, m.rh, m.rh2, m.shell].includes(o)) put(o, .78, 0, .5, -.1, 'swap'); this.cut = { t: 0, C, P, slam: false }; this.yaw = C.to[0] + C.spin; this.pitch = C.to[1]; this.cv.style.opacity = 1;
  },
  stepCut(dt) {
    const q = this.cut, C = q.C; q.t += dt; const t = q.t, T = this.T; for (const o of q.P) { const k = clamp((t - o.at) / .34, 0, 1), e = Math.pow(1 - k, 3); o.o.visible = k > 0; o.o.position.copy(o.p).addScaledVector(o.off, e); o.o.rotation.set(o.r.x + e * 2.4 * Math.sign(o.off.y || 1), o.r.y, o.r.z + e * 1.6); if (k >= 1 && !o.done) { o.done = true; if (o.s) Sound.play(o.s, { vol: .8 }); } }
    if (t >= T && !q.slam) { q.slam = true; for (const g of this.glows) g.visible = true; $('gcut').classList.add('slam'); Sound.play('down', { vol: .9 }); Sound.play('grand', { vol: .85 }); Sound.play({ launcher: 'launch' }[this.it.slot] || this.it.slot, { vol: .75, rev: .6 }); for (let i = 0; i < 5; i++) Sound.play('lamp', { vol: .5, delay: .2 + i * .1, rate: 1 + i * .12 }); }
    const k = clamp(t / T, 0, 1), e = 1 - Math.pow(1 - k, 3), s = Math.max(0, t - T), rc = Math.exp(-s * 7) * (s > 0 ? 1 : 0); this.piv.rotation.set(C.to[1] + (1 - e) * C.tip + rc * .16, 0, (1 - e) * C.roll, 'XYZ'); this.piv.rotation.y = C.to[0] + (1 - e) * C.spin + Math.sin(s * .8) * .16; this.piv.position.x = rc * .07 * Math.sign(Math.sin(C.to[0])); if (Gfx.lite && s > 1.2 && (q.odd = !q.odd)) return; this.draw(dt, (1.02 - .1 * e) * (1 + (1 - e) * .35) - rc * .06);
  },
};
// c: 色（奥、主、光）、en: 英字、mo: 背景の印（100×100）、to: 構えの向き（横、縦）、spin/tip/roll: 登場の回り方、from: 部品が飛んでくる向き
const CUTS = {
  r4: { c: ['#38101c', '#ff6a28', '#ffe07a'], en: 'AFTERGLOW', mo: 'M10 62h80M18 72h64M30 82h40M50 20a30 30 0 0 1 30 30v4H20v-4a30 30 0 0 1 30-30z', to: [-1.2, .1], spin: -3.4, tip: .3, roll: 0, from: [.5, .3, 0] },
  n3: { c: ['#0c1a4a', '#2f6ae0', '#8ae8ff'], en: 'COMET', mo: 'M72 20a10 10 0 1 0 .1 0M64 36L8 92M58 28L20 60M74 44L44 82', to: [-1.15, .12], spin: 1.6, tip: -.7, roll: .7, from: [0, .2, 1.1] },
  m3: { c: ['#141048', '#7a3ae0', '#ffd84a'], en: 'METEOR SHOWER', mo: 'M30 10L10 50M54 8L26 64M78 6L42 78M92 24L62 84M20 66l-6 12M88 60l-10 22', to: [-1.25, .16], spin: 4.2, tip: .9, roll: -.4, from: [.3, .8, 0] },
  l3: { c: ['#1a1030', '#c04820', '#ffb84a'], en: 'NIGHT EXPRESS', mo: 'M30 10L6 94M70 10l24 84M24 30h52M18 50h64M12 72h76', to: [-1.3, .08], spin: -1.2, tip: 0, roll: 0, from: [0, 0, 1.3] },
  k2: { c: ['#2c0a30', '#e0307a', '#ffc84a'], en: 'GRAND FINALE', mo: 'M50 38V6M50 62v32M38 50H6M62 50h32M41 41L18 18M59 59l23 23M59 41l23-23M41 59L18 82', to: [-1.1, .14], spin: 6.28, tip: .2, roll: 0, from: [.4, -.4, .4] },
  s3: { c: ['#30081a', '#d8303a', '#ffb060'], en: 'GHOST LANTERN', mo: 'M50 8v10M28 24q22-14 44 0 16 26 0 56-22 12-44 0-16-30 0-56zM50 18v68M34 22q-8 30 2 60M66 22q8 30-2 60', to: [-1.2, .1], spin: -2.4, tip: -.5, roll: .9, from: [0, -.6, 0] },
  p3: { c: ['#102a44', '#20a8a0', '#ffe48a'], en: 'MORNING STAR', mo: 'M50 4l8 36 36 10-36 10-8 36-8-36-36-10 36-10z', to: [-1.15, .16], spin: 9.4, tip: 0, roll: 0, from: [.4, 0, .3] },
  r6: { c: ['#081a48', '#0a8ae0', '#7af4ff'], en: 'IDATEN', mo: 'M4 30h60l-12-12M4 50h88L74 30M92 50L74 70M4 70h60l-12 12', to: [-1.25, .1], spin: -5.2, tip: 0, roll: -.3, from: [0, .1, 1.4] },
  n4: { c: ['#0a1030', '#4a5ab8', '#e4e8ff'], en: 'HAZY MOON', mo: 'M62 10a40 40 0 1 0 28 62A34 34 0 0 1 62 10zM6 60h40M54 72h40M16 84h50', to: [-1.15, .14], spin: 1.1, tip: .5, roll: 0, from: [0, .7, .1] },
  m4: { c: ['#06281e', '#10a078', '#b8ffd8'], en: 'PLOVER', mo: 'M6 30q14-16 24 0 10-16 24 0M44 54q14-16 24 0 10-16 24 0M14 80q12-14 20 0 8-14 20 0', to: [-1.2, .18], spin: 3.1, tip: -.9, roll: 1.2, from: [.6, .4, 0] },
  l4: { c: ['#2a0a04', '#e04010', '#ffc040'], en: 'WILDFIRE', mo: 'M50 94Q12 86 18 52q8 8 16 4Q30 28 56 6q-2 24 14 38 6-6 6-16 16 22 10 42-6 22-36 24zM50 94q-16-8-10-24 6 4 10-10 14 12 12 24-2 8-12 10z', to: [-1.25, .1], spin: -1.8, tip: .8, roll: 0, from: [0, -.7, .2] },
  k3: { c: ['#04143c', '#1068d0', '#80e8ff'], en: 'MAELSTROM', mo: 'M50 50q6-8 12 0 4 14-12 16-22 0-22-18 2-24 24-24 30 2 30 28-2 32-34 34-38-2-40-38Q10 10 50 6q44 2 46 44', to: [-1.1, .16], spin: 7.4, tip: .5, roll: 1.6, from: [.5, .5, .5] },
  s5: { c: ['#1a0c44', '#6a3ae0', '#fff06a'], en: 'SPRING THUNDER', mo: 'M58 4L22 54h22L34 96l44-56H54z', to: [-1.2, .1], spin: .7, tip: -.2, roll: -.2, from: [.1, 1, 0] },
  p5: { c: ['#26040e', '#c01038', '#ffd870'], en: 'TRUMP CARD', mo: 'M50 4l34 46-34 46-34-46zM50 24l20 26-20 26-20-26z', to: [-1.1, .16], spin: 12.56, tip: 0, roll: 0, from: [-.5, 0, 0] },
};
