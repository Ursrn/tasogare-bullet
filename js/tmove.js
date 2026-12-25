// 極光市中央駅の動くもの：改札、ホームドア、エスカレーターの段、昇降機、発光する輪、時計
Object.assign(Term, {
  gates: [], pdoor: {}, fl: null, LINE: { 1: [0xff8a3c, -146.5, 1], 2: [0x9a80ff, -153.6, -1], 3: [0x40e0a0, -162.4, 1] }, // [色, ホームの縁, ホームのある向き]
  // 列車の扉の位置。4両に3つずつで、ホームドアと同じ並びにする
  DOORS: Array.from({ length: 12 }, (_, i) => ((i / 3 | 0) - 1.5) * 19.4 + (i % 3 - 1) * 6),
  inst(n, geo, mat) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; (this.cur.extra ||= []).push(m); return m; },
  mt(name, color, o = {}) { return (this.mtl ||= {})[name] ||= new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .32, ...o }); },

  // ---- 自動改札 ----
  gate(G, y, n, p, a0, s) {
    const c = s < 0 ? 0xff8a3c : 0x48dcf0; for (let i = 0; i <= n; i++) { const z = a0 + .15 + i * p; this.B('metal', G.x, y, z, 1.9, .94, .26, 0xeef2f8, 1); this.B('metal', G.x, y + .94, z, 1.96, .06, .3, this.C.navy); this.B('lit', G.x, y + .12, z, 1.7, .04, .28, c); for (const e of [-1, 1]) { this.add('lit', Box(.24, .02, .16), G.x + e * .74, y + 1.01, z, 0x50c8ff); this.add('lit', Box(.02, .16, .16), G.x + e * .965, y + .72, z, i % 3 === 1 ? 0xffb040 : 0x40f090); } this.sol(G.x - .95, y + 1, z - .1, G.x + .95, y + 1.7, z + .1, 1); }
    const m = this.inst(n * 2, Box(.05, .5, .5), this.mt('flap', c, { transparent: true, opacity: .82 })); for (let i = 0; i < n; i++) this.gates.push({ x: G.x, y, z: a0 + .15 + (i + .5) * p, in: G.in, m, i, k: 0, on: 0, w: s < 0 ? 0 : 1 }); this.flaps(true);
  },
  flaps(all) { const M = this._m ||= new THREE.Matrix4(); for (const g of this.gates) { if (!all && g.was === g.k) continue; g.was = g.k; for (const s of [-1, 1]) { M.makeRotationY(s * g.k * 1.45).setPosition(g.x + g.k * .22, g.y + .62, g.z + s * lerp(.29, .56, g.k)); g.m.setMatrixAt(g.i * 2 + (s > 0), M); } g.m.instanceMatrix.needsUpdate = true; } },
  // 改札を通った合図
  beep(g) { if (g.on < .1) Sound.play('gatebeep', { vol: .28, pos: this.v3(g.x, g.y + 1, g.z), ref: 3 }); g.on = 1.1; },
  v3(x, y, z) { return (this._v ||= new V3()).set(x, y, z).clone(); },

  // ---- ホームドア ----
  doors3(k) {
    const [c, z0, s] = this.LINE[k], y = this.Y.p, z = z0 + s * .14, X = this.DOORS.map(d => this.CX + d), a = k === 1 ? this.X0 + .4 : 316.2, b = k === 1 ? this.X1 - .4 : 403.8; let p = a; for (const x of [...X, 1e9]) { const q = Math.min(b, x - 1.05); if (q - p > .1) { this.B('metal', (p + q) / 2, y, z, q - p, 1.02, .22, 0xf0f3f9); this.B('metal', (p + q) / 2, y + 1.02, z, q - p, .06, .28, 0xc2cad8); this.glass((p + q) / 2, y + 1.08, z, q - p, .5, .04); this.B('lit', (p + q) / 2, y + .84, z + s * .115, q - p, .07, .01, c); } p = x + 1.05; if (x < 1e8) { this.add('lit', Box(1.5, .014, .1), x, y + .012, z + s * .5, 0x48dcf0); for (const e of [-1, 1]) this.add('lit', Box(.05, .014, .8), x + e * 1, y + .012, z + s * .75, 0x48dcf0); this.add('lit', Box(.08, .08, .04), x + 1.2, y + 1.18, z + s * .1, 0x40f090); } }
    const m = this.inst(24, Box(1.02, 1.3, .07), this.mt('pdoor', 0xe4ecf8)); this.pdoor[k] = { m, k: 0, X, y: y + .68, z }; this.pleaf(this.pdoor[k], true);
  },
  pleaf(d, all) { if (!all && d.was === d.k) return; d.was = d.k; const M = this._m ||= new THREE.Matrix4(); d.X.forEach((x, i) => { for (const e of [0, 1]) { const s = e ? 1 : -1; M.makeScale(lerp(1, .12, d.k), 1, 1).setPosition(x + s * lerp(.51, 1.0, d.k), d.y, d.z); d.m.setMatrixAt(i * 2 + e, M); } }); d.m.instanceMatrix.needsUpdate = true; },

  // ---- 環状の発光オブジェクトと、空中の立体路線図 ----
  ring() {
    const g = this.ringG = new THREE.Group(), L = (r, t, c, n = 96) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, n).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), fog: false })); return m; }, H = (r, t) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 72).rotateX(Math.PI / 2), World.mats.metal);
    this.rings = [[6.3, 0x48dcf0, 0, .05], [5, 0x80f0c8, .34, -.09], [3.8, 0x9a80ff, -.42, .14]].map(([r, c, tilt, sp]) => { const q = new THREE.Group(), a = L(r, .085, c), h = new THREE.Mesh(new THREE.TorusGeometry(r + .02, .2, 10, 80).rotateX(Math.PI / 2), this.mt('ringm', 0xe8eef8)); a.position.y = -.2; const b = L(r - .16, .035, 0xffffff); q.add(h, a, b); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.2832, s = new THREE.Mesh(this.sg ||= new THREE.OctahedronGeometry(.09), a.material); s.position.set(Math.sin(t) * (r + .02), .28, Math.cos(t) * (r + .02)); q.add(s); } q.rotation.z = tilt; q.sp = sp; g.add(q); return q; });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6, 9, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x2a90b8, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, fog: false })); beam.position.y = -4.6; g.add(beam); g.position.set(360, 23.2, -146.5);
    // 路線図：下は円筒の画面、上は光る線と駅の玉
    const t = this.mapT = Tex.canvas([2048, 256], c => this.lineArt(c)); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; const cy = this.cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.1, 1.7, 56, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false })); cy.position.set(360, 18.35, -146.5); const cap = (y, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 56).rotateX(Math.PI / 2), this.mt('ringm', 0xe8eef8)); m.position.y = y; cy.add(m); }; cap(.88, 3.42); cap(-.88, 3.12);
    const n3 = new THREE.Group(); n3.position.y = 1; cy.add(n3); for (const [c, P] of [[0x40e0a0, [[-2.3, .2, .3], [-1.1, .5, 1.6], [0, .4, 0], [1.4, .7, 1.1], [2.5, .3, -.2], [1.2, .2, -1.6]]], [0xff8a3c, [[-2.8, .9, -.8], [-1.4, .7, -.6], [0, .4, 0]]], [0x9a80ff, [[0, .4, 0], [1, 1.1, -.9], [2.4, 1.5, -1.6]]]]) { const v = P.map(p => new V3(...p)), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.4), fog: false }); n3.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), 28, .035, 5), m)); for (const p of v) { const s = new THREE.Mesh(this.bg ||= new THREE.SphereGeometry(.11, 10, 8), m); s.position.copy(p); n3.add(s); } } const hub = new THREE.Mesh(new THREE.OctahedronGeometry(.32), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); hub.position.set(0, .4, 0); n3.add(hub);
    (this.cur.extra ||= []).push(g, cy); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; this.add('metal', Cyl(.025, .025, 10.6, 5), 360 + Math.sin(a) * 6.3, 29, -146.5 + Math.cos(a) * 6.3, 0xc2cad8); } this.glow(360, this.Y.c, -146.5, 22, 22, 0x1c5668);
  },
  lineArt(g) {
    const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', T = (s, x, y, z, c, a = 'left') => { g.font = `900 ${z}px ${F}`; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); }; g.fillStyle = '#0a1226'; g.fillRect(0, 0, 2048, 256); g.strokeStyle = 'rgba(72,220,240,.14)'; g.lineWidth = 1; for (let x = 0; x < 2048; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.fillStyle = '#eaf6ff'; T('極光市中央駅 路線案内', 24, 34, 30, '#eaf6ff'); T('ROUTE MAP', 400, 36, 20, '#7ff0ff');
    TLines.forEach((l, i) => { const y = 92 + i * 62; g.strokeStyle = g.fillStyle = l.col; g.lineWidth = 12; const n = l.stops.length + (l.plan ? 1 : 0); g.beginPath(); g.moveTo(250, y); g.lineTo(250 + 1700 * (n > 1 || l.stops.length === 6 ? 1 : 1), y); g.stroke(); T(l.name, 24, y, 26, l.col); [{ name: '中央駅' }, ...l.stops, ...(l.plan ? [{ name: l.plan, off: 1 }] : [])].forEach((s, k, A) => { const x = 270 + k * (1600 / Math.max(1, A.length - 1)); g.fillStyle = s.off ? '#46506a' : '#fff'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = l.col; g.lineWidth = 5; g.stroke(); T(s.name, x, y + 29, 21, s.off ? '#8a96b0' : '#dceaf8', k ? k === A.length - 1 ? 'right' : 'center' : 'left'); }); });
  },

  // ---- エスカレーターの段 ----
  steps() {
    const n = this.lanes.reduce((a, r) => a + Math.ceil(r.run / .42) + 1, 0), g = new THREE.BoxGeometry(1, .34, .42), m = this.stepM = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: Tex.canvas([32, 32], c => { c.fillStyle = '#9aa4b4'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#5a6476'; for (let i = 0; i < 32; i += 4) c.fillRect(i, 0, 1.6, 32); c.fillStyle = '#e8c040'; c.fillRect(0, 0, 32, 1.5); }), emissive: 0x606a7a, emissiveIntensity: .5 }), n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); World.scene.add(m); this.stepT();
  },
  stepT() {
    const M = this.stepM, a = M.instanceMatrix.array, C = G.camera.position; let i = 0; for (const r of this.lanes) { const mx = r.X ? r.a + r.dir * r.run / 2 : r.c, mz = r.X ? r.c : r.a + r.dir * r.run / 2; if (Math.abs(mx - C.x) + Math.abs(mz - C.z) > 60 || Math.abs((r.y0 + r.y1) / 2 - C.y) > 13) continue; const p = .42, N = Math.ceil(r.run / p), o = (((G.time * r.v) % p) + p) % p, ca = r.X ? 0 : 1, sa = r.X ? 1 : 0; for (let k = 0; k <= N; k++) { const s = Math.min(r.run, k * p + o), q = i * 16; if (k === N && o > r.run - N * p + p) break; const w = 1.05, h = r.y0 + (r.y1 - r.y0) * (s - p / 2) / r.run - .135, u = r.a + r.dir * (s - p / 2); a[q] = ca * w; a[q + 1] = 0; a[q + 2] = -sa * w; a[q + 3] = 0; a[q + 4] = 0; a[q + 5] = 1; a[q + 6] = 0; a[q + 7] = 0; a[q + 8] = sa; a[q + 9] = 0; a[q + 10] = ca; a[q + 11] = 0; a[q + 12] = r.X ? u : r.c; a[q + 13] = h; a[q + 14] = r.X ? r.c : u; a[q + 15] = 1; i++; } } M.count = i; M.instanceMatrix.needsUpdate = true;
  },

  // ---- 大時計 ----
  clock() { const g = this.clockG = new THREE.Group(), f = new THREE.Mesh(new THREE.CircleGeometry(1.55, 40), new THREE.MeshBasicMaterial({ map: Tex.canvas([256, 256], c => { c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#18264a'; for (let i = 0; i < 60; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 30); c.fillRect(i % 5 ? -1 : -4, -120, i % 5 ? 2 : 8, i % 5 ? 8 : 24); c.restore(); } }) })), H = (w, l, c, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).translate(0, l * .42, 0), new THREE.MeshBasicMaterial({ color: c })); m.position.z = z; g.add(m); return m; }; g.add(f); this.hh = H(.14, .9, 0x18264a, .02); this.hm = H(.09, 1.35, 0x18264a, .03); g.position.set(...this.clockAt); World.scene.add(g); },

  // ---- 昇降機：床ごと動く。乗っているあいだは G.rider ----
  LIFT: [['b', -5], ['g', 0], ['p', 7.8], ['c', 12.4], ['s', 18.6], ['o', 24.8]],
  lift: {
    act: { id: 'liftgo', act: 'none', label: 'エレベーター' },
    mk(s) { const g = new THREE.Group(), b = new Builder(), B = (m, x, y, z, w, h, d, c) => b.add(m, Box(w, h, d), xf(x, y, z), c); B('metal', 0, -.05, 0, 2.5, .1, 2.4, 0x2a3040); B('marble', 0, .006, 0, 2.4, .02, 2.3, 0xf0f2f8); B('metal', 0, 2.6, 0, 2.5, .1, 2.4, 0xf0f3f8); B('lit', 0, 2.54, 0, 1.7, .02, 1.6, 0xeaf6ff); for (const x of [-1.2, 1.2]) for (const z of [-1.15, 1.15]) B('metal', x, 1.3, z, .08, 2.6, .08, 0xc2cad8); B('metal', 0, .95, 1.1, 2.3, .06, .06, 0xc2cad8); B('lit', 0, .06, 1.16, 2.3, .04, .02, 0x48dcf0); for (const k in b.parts) g.add(new THREE.Mesh(b.geometry(k, UVS[k]), World.mats[k])); const d = new THREE.Mesh(Box(1.2, 2.4, .04), Term.glassD ||= new THREE.MeshBasicMaterial({ color: 0xa8dcf4, transparent: true, opacity: .28, depthWrite: false })); d.position.set(0, 1.25, -1.24); const e = d.clone(); g.add(d, e); g.d = [d, e]; g.position.set(360 + s * 38, 0, -135.8); g.k = 0; g.to = 0; World.scene.add(g); return g; },
    init() { this.cab = [this.mk(-1), this.mk(1)]; },
    // 誰も乗っていないときは、主人公のいる階で待つ
    tick(dt) { const P = G.player.p; for (const g of this.cab) { const near = Math.hypot(P.x - g.position.x, P.z + 138) < 2.6; g.visible = Term.fl !== null || Math.hypot(P.x - 360, P.z + 130) < 90; if (G.rider !== this || g !== this.g) { const L = Term.LIFT.reduce((a, b) => Math.abs(b[1] - P.y) < Math.abs(a[1] - P.y) ? b : a)[1]; if (near) { g.position.y = damp(g.position.y, L, 3, dt); } g.k = damp(g.k, near && Math.abs(g.position.y - L) < .1 ? 1 : 0, 6, dt); } g.d.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (.6 + g.k * .62); d.scale.x = 1 - g.k * .7; }); } },
    pick(s) { TUI.lift(s); },
    go(cab, y) { const P = G.player; if (G.rider) return; this.g = this.cab[cab]; this.g.position.y = P.p.y; this.y0 = P.p.y; this.y1 = y; this.t = 0; this.st = 0; this.from = P.p.clone(); G.rider = this; P.v.set(0, 0, 0); P.crT = 0; this.T = 1.6 + Math.abs(y - this.y0) / 5.2; this.act.label = `${Term.floor(Term.LIFT.find(q => q[1] === y)[0]).no} へ`; Sound.play('door', { vol: .5 }); },
    move(dt, lx, ly) {
      const P = G.player, g = this.g, C = G.camera; this.t += dt; const t = this.t, T = this.T, k = clamp((t - .9) / T, 0, 1), y = lerp(this.y0, this.y1, k * k * (3 - 2 * k)); P.yaw -= lx; P.pitch = clamp(P.pitch - ly, -1.1, 1); const inn = clamp(t / .7, 0, 1), out = clamp((t - .9 - T - .3) / .7, 0, 1), X = g.position.x;
      g.k = damp(g.k, t < .6 || t > .9 + T ? 1 : 0, 9, dt); g.position.y = y; P.p.set(lerp(lerp(this.from.x, X, inn), X, out), y, lerp(lerp(this.from.z, -135.8, inn), -138.3, out)); const w = (t < .7 || out > 0) && out < 1 ? 1.9 : 0; P.v.set(0, 0, out > 0 || t < .7 ? (out > 0 ? -2.2 : 2.2) * (w ? 1 : 0) : 0); if (!this.a && t > .9) { this.a = 1; if (Math.abs(Math.sin(P.yaw)) < 2) P.yaw = Math.round(P.yaw / Math.PI) * Math.PI; Sound.play('lifthum', { vol: .3 }); } if (k >= 1 && this.a === 1) { this.a = 2; Sound.play('liftbell', { vol: .5 }); P.yaw = 0; }
      P.eye.set(P.p.x, P.p.y + 1.65, P.p.z); C.position.copy(P.eye); C.rotation.set(P.pitch, P.yaw, 0); C.fov = damp(C.fov, 70, 8, dt); G.body.root.visible = false; if (out >= 1) this.leave(true);
    },
    leave(f) { if (!f) return; this.a = 0; G.rider = null; G.player.v.set(0, 0, 0); G.cd = undefined; G.body.reset(G.player.yaw + Math.PI); World.last = null; },
  },
});
// 街と同時に、店と設備の区画を予約する。場所の判定は先に登録したものが優先されるので、駅全体より前に入れる
{ const f = Term.build; Term.build = function (W) { this.layout(); this.interiors(); this.zone('ring', 'c', 360, -146.5, 90, () => this.ring(), { o2: 95 }); f.call(this, W); }; }
{ const f = Term.init; Term.init = function () { this.Board.init(); f.call(this); this.steps(); this.clock(); this.lift.init(); }; }

// ---- 毎フレーム ----
Object.assign(Term, {
  near() { const P = G.player.p; return P.x > 262 && P.x < 458 && P.z < -88; },
  tick(dt) {
    this.stream(); const P = G.player, fl = this.at(P.p); if (fl !== this.fl) { this.was = this.fl; this.fl = fl; this.onFloor?.(fl, this.was); } if (!this.near()) { if (this.live) { this.live = false; this.sleep?.(); } this.stepM.visible = this.clockG.visible = false; return; } this.live = true; this.stepM.visible = this.clockG.visible = true;
    // エスカレーターに立っていると運ばれる。自分で歩くとさらに速い
    if (!G.rider && !P.air) { const r = this.on(P.p); if (r && r.v) { const d = r.v * dt * r.dir; if (r.X) P.p.x += d; else P.p.z += d; P.p.y = this.ramp(P.p.x, P.p.z, P.p.y + .4, P.p.y); if (!this.esc) { this.esc = 1; } } else this.esc = 0; }
    this.stepT(); for (const g of this.gates) { if (Math.abs(P.p.y - g.y) < 1 && Math.abs(P.p.z - g.z) < .72 && Math.abs(P.p.x - g.x) < 1.7 && !G.rider) { if (g.on < .1) { this.beep(g); this.gatePass?.(g); } g.on = Math.max(g.on, .5); } g.on = Math.max(0, g.on - dt); g.k = Math.abs(g.k - (g.on > 0 ? 1 : 0)) < .01 ? (g.on > 0 ? 1 : 0) : damp(g.k, g.on > 0 ? 1 : 0, 14, dt); } this.flaps(); for (const k in this.pdoor) this.pleaf(this.pdoor[k]);
    if (this.rings) { for (const r of this.rings) r.rotation.y += r.sp * dt * 2; this.cyl.rotation.y += dt * .09; } this.lift.tick(dt); { const m = Life.s.min; this.hh.rotation.z = -m / 720 * 6.2832; this.hm.rotation.z = -(m % 60) / 60 * 6.2832; } if ((this.bT = (this.bT || 0) - dt) < 0) { this.bT = 1; this.Board.draw(); }
    this.more?.(dt);
  },
});
