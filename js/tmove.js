// 極光市中央駅の動くもの：改札、ホームドア、エスカレーターの段、昇降機、発光する輪、時計
Object.assign(Term, {
  gates: [], pdoor: {}, fl: null, LINE: { 1: [0xff8a3c, -153.6, -1], 2: [0x9a80ff, -216.5, -1], 3: [0x40e0a0, -228.5, 1] }, // [色, ホームの縁, ホームのある向き]
  // 列車の扉の位置。4両に3つずつで、ホームドアと同じ並びにする
  DOORS: Array.from({ length: 12 }, (_, i) => ((i / 3 | 0) - 1.5) * 19.4 + (i % 3 - 1) * 6),
  inst(n, geo, mat) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; (this.cur.extra ||= []).push(m); return m; },
  mt(name, color, o = {}) { return (this.mtl ||= {})[name] ||= new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .32, ...o }); },

  // ---- 自動改札 ----
  // 南北に通る改札。(x0, z) から東へ n 列、1列の幅 p。in: 改札の内側がある向き、w: 0 広域線、1 市内線と高速鉄道
  gate(G, y, n, p, x0, w) {
    const c = w ? 0x48dcf0 : 0xff8a3c; for (let i = 0; i <= n; i++) { const x = x0 + .15 + i * p; this.B('metal', x, y, G.z, .26, .94, 1.9, 0xeef2f8, 1); this.B('metal', x, y + .94, G.z, .3, .06, 1.96, this.C.navy); this.B('lit', x, y + .12, G.z, .28, .04, 1.7, c); for (const e of [-1, 1]) { this.add('lit', Box(.16, .02, .24), x, y + 1.01, G.z + e * .74, 0x50c8ff); this.add('lit', Box(.16, .16, .02), x, y + .72, G.z + e * .965, i % 3 === 1 ? 0xffb040 : 0x40f090); } this.sol(x - .1, y + 1, G.z - .95, x + .1, y + 1.7, G.z + .95, 1); if (i < n) for (const e of [-1, 1]) this.add('lit', Box(.09, .014, 2.6), x + p / 2, y + .02, G.z + e * 2.6, c); }
    const m = this.inst(n * 2, Box(.5, .5, .05), this.mt('flap' + w, c, { transparent: true, opacity: .82 })); for (let i = 0; i < n; i++) this.gates.push({ x: x0 + .15 + (i + .5) * p, y, z: G.z, in: G.in, m, i, k: 0, on: 0, w }); this.flaps(true);
  },
  flaps(all) { const M = this._m ||= new THREE.Matrix4(); for (const g of this.gates) { if (!all && g.was === g.k) continue; g.was = g.k; for (const s of [-1, 1]) { M.makeRotationY(s * g.k * 1.45).setPosition(g.x + s * lerp(.29, .56, g.k), g.y + .62, g.z + g.k * .22); g.m.setMatrixAt(g.i * 2 + (s > 0), M); } g.m.instanceMatrix.needsUpdate = true; } },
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
  fly(dt) { const t = this.droneT += dt, M = new THREE.Matrix4(); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, a = i * .7 + s * t * (.07 + i % 3 * .025), r = 13 + i % 4 * 2.6, x = 360 + Math.sin(a) * r * 1.35, z = this.CZ + Math.cos(a) * r * .62; this.drones.setMatrixAt(i, M.copy(xf(x, 8.6 + i * 1.25 + Math.sin(t * .9 + i * 2) * .35, z, 0, a + s * Math.PI / 2, 0, 1.25, 1.25, 1.25))); } this.drones.instanceMatrix.needsUpdate = true; },
  ring() {
    const g = this.ringG = new THREE.Group(), LM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    // 光る線と小さな玉は、輪ごとに1つの形へまとめる
    this.rings = [[10.4, 0x48dcf0, 0, .05], [8.4, 0x80f0c8, .3, -.09], [6.6, 0x9a80ff, -.36, .14]].map(([r, c, tilt, sp]) => { const q = new THREE.Group(), b = new Builder(), T = (R, t, n) => new THREE.TorusGeometry(R, t, 8, n).rotateX(Math.PI / 2), k = new THREE.Color(c).multiplyScalar(1.5); b.add('l', T(r, .085, 96), xf(0, -.2, 0), k); b.add('l', T(r - .16, .035, 96), null, 0xffffff); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.2832; b.add('l', new THREE.OctahedronGeometry(.09), xf(Math.sin(t) * (r + .02), .28, Math.cos(t) * (r + .02)), k); } q.add(new THREE.Mesh(T(r + .02, .2, 80), this.mt('ringm', 0xe8eef8)), new THREE.Mesh(b.geometry('l'), LM)); q.rotation.z = tilt; q.sp = sp; g.add(q); return q; });
    // 輪のまわりを巡る小さな案内ドローン
    { const b = new Builder(), w = 0xf4f7fc; b.add('d', new THREE.SphereGeometry(.24, 12, 8), xf(0, 0, 0, 0, 0, 0, 1, .62, 1), w); b.add('d', new THREE.TorusGeometry(.4, .035, 6, 20).rotateX(Math.PI / 2), null, 0x55e4f8); for (const s of [-1, 1]) { b.add('d', Box(.34, .03, .05), xf(s * .4, .02, 0), 0x2a3448); b.add('d', Cyl(.13, .13, .02, 10), xf(s * .58, .05, 0), 0x9ab8d0); } b.add('d', Box(.2, .07, .03), xf(0, .01, .235), 0x18263c); b.add('d', new THREE.ConeGeometry(.12, .16, 8), xf(0, -.2, 0), 0x80f0c8); this.drones = new THREE.InstancedMesh(b.geometry('d'), LM, 9); this.drones.frustumCulled = false; this.droneT = 0; this.fly(0); }
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 10.4, 11.4, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x2a90b8, transparent: true, opacity: .045, side: THREE.DoubleSide, depthWrite: false, fog: false })); beam.position.y = -5.8; g.add(beam); g.position.set(360, 11.6, this.CZ);
    // 路線図：下は円筒の画面、上は光る線と駅の玉
    const t = this.mapT = Tex.canvas([2048, 256], c => this.lineArt(c)); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; const cy = this.cyl = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.2, 1.7, 56, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false })); cy.position.set(360, 16.4, this.CZ); const cap = (y, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 56).rotateX(Math.PI / 2), this.mt('ringm', 0xe8eef8)); m.position.y = y; cy.add(m); }; cap(.88, 4.62); cap(-.88, 4.22);
    // 4面の発車案内と、その上の巨大な時計。中心の柱はなく、屋根から吊る
    const X = 360, Z = this.CZ, c = this.C; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, u = Math.sin(a), v = Math.cos(a); this.Board.put(X + u * 3.05, 6.9, Z + v * 3.05, a, 6, 3); this.add('lit', Box(6.1, .07, .1), X + u * 3.09, 5.28, Z + v * 3.09, 0x48dcf0, 0, a); this.add('lit', Box(6.1, .07, .1), X + u * 3.09, 8.52, Z + v * 3.09, 0x48dcf0, 0, a); }
    this.add('metal', Box(6.3, .24, 6.3), X, 8.7, Z, c.white); this.add('metal', Box(6.3, .24, 6.3), X, 5.12, Z, c.white); this.add('metal', Box(5.6, .04, 5.6), X, 4.98, Z, 0x14203c); for (const r of [2.5, 1.9]) this.add('lit', new THREE.TorusGeometry(r, .05, 6, 40).rotateX(Math.PI / 2), X, 4.95, Z, r > 2 ? 0x48dcf0 : 0x80f0c8); this.add('lit', Cyl(1.1, 1.1, .03, 32), X, 4.95, Z, 0xcfe4f0); this.add('metal', Cyl(1.5, 2.6, .5, 24), X, 9.05, Z, c.white); this.add('metal', Cyl(1.5, 1.5, 5, 24), X, 11.7, Z, c.dark); this.add('metal', Cyl(.5, 2.4, .9, 24), X, 14.6, Z, c.white); for (const y of [9.4, 14.1]) this.add('lit', Cyl(2.05, 2.05, .09, 28), X, y, Z, 0x48dcf0); this.add('metal', Cyl(.12, .12, 21, 10), X, 25.4, Z, c.white);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785; this.cur.b.add('metal', limb([X + Math.sin(a) * 4.2, 8.8, Z + Math.cos(a) * 4.2], [X + Math.sin(a) * 10.6, 34.4, Z + Math.cos(a) * 10.6], .035, .035, 5), xf(0, 0, 0), 0xc2cad8); }
    (this.cur.extra ||= []).push(g, cy, this.drones); this.glow(360, 0, Z, 26, 26, 0x123c48);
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
  clocks: [],
  clock() {
    const g = this.clockG = new THREE.Group(), F = new THREE.CircleGeometry(1.55, 48), M = new THREE.MeshBasicMaterial({ map: Tex.canvas([512, 512], c => { c.scale(2, 2); c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, 256, 256); const r = c.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, 'rgba(120,210,235,0)'); r.addColorStop(1, 'rgba(120,210,235,.4)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); c.fillStyle = '#18264a'; for (let i = 0; i < 60; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 30); c.fillRect(i % 5 ? -1 : -4, -120, i % 5 ? 2 : 8, i % 5 ? 8 : 24); c.restore(); } }), fog: false }), I = new THREE.MeshBasicMaterial({ color: 0x18264a, fog: false }), ring = new THREE.TorusGeometry(1.6, .07, 8, 56), RM = this.mt('ringm', 0xe8eef8), HH = new THREE.PlaneGeometry(.14, .9).translate(0, .38, .02), HM = new THREE.PlaneGeometry(.09, 1.35).translate(0, .57, .03);
    const C = this.clocks = [[...this.clockAt, 0, 1], ...[0, 1, 2, 3].map(i => [360 + Math.sin(i * Math.PI / 2) * 1.95, 11.7, this.CZ + Math.cos(i * Math.PI / 2) * 1.95, i * Math.PI / 2, 1.62])].map(([x, y, z, ry, s]) => xf(x, y, z, 0, ry, 0, s, s, s)), put = (geo, m) => { const q = new THREE.InstancedMesh(geo, m, C.length); C.forEach((c, i) => q.setMatrixAt(i, c)); q.computeBoundingSphere(); g.add(q); return q; }; put(F, M); put(ring, RM); this.hands = [put(HH, I), put(HM, I)]; World.scene.add(g);
  },

  // ---- 昇降機：床ごと動く。乗っているあいだは G.rider ----
  LIFT: [['b', -5], ['c', 0], ['p', 7.8], ['s', 14.2], ['o', 20.6]],
  lift: {
    act: { id: 'liftgo', act: 'none', label: 'エレベーター' },
    mk(s) { const g = new THREE.Group(), b = new Builder(), B = (m, x, y, z, w, h, d, c) => b.add(m, Box(w, h, d), xf(x, y, z), c); B('metal', 0, -.05, 0, 2.5, .1, 2.4, 0x2a3040); B('marble', 0, .006, 0, 2.4, .02, 2.3, 0xf0f2f8); B('metal', 0, 2.6, 0, 2.5, .1, 2.4, 0xf0f3f8); B('lit', 0, 2.54, 0, 1.7, .02, 1.6, 0xeaf6ff); for (const x of [-1.2, 1.2]) for (const z of [-1.15, 1.15]) B('metal', x, 1.3, z, .08, 2.6, .08, 0xc2cad8); B('metal', 0, .95, 1.1, 2.3, .06, .06, 0xc2cad8); B('lit', 0, .06, 1.16, 2.3, .04, .02, 0x48dcf0); for (const k in b.parts) g.add(new THREE.Mesh(b.geometry(k, UVS[k]), World.mats[k])); const d = new THREE.Mesh(Box(1.2, 2.4, .04), Term.glassD ||= new THREE.MeshBasicMaterial({ color: 0xa8dcf4, transparent: true, opacity: .28, depthWrite: false })); d.position.set(0, 1.25, -1.24); const e = d.clone(); g.add(d, e); g.d = [d, e]; g.position.set(360 + s * 26, 0, -176); g.k = 0; g.to = 0; World.scene.add(g); return g; },
    init() { this.cab = [this.mk(-1), this.mk(1)]; },
    // 誰も乗っていないときは、主人公のいる階で待つ
    tick(dt) { const P = G.player.p; for (const g of this.cab) { const near = Math.hypot(P.x - g.position.x, P.z + 178.5) < 2.6; g.visible = Term.fl !== null || Math.hypot(P.x - 360, P.z + 130) < 90; if (G.rider !== this || g !== this.g) { const L = Term.LIFT.reduce((a, b) => Math.abs(b[1] - P.y) < Math.abs(a[1] - P.y) ? b : a)[1]; if (near) { g.position.y = damp(g.position.y, L, 3, dt); } g.k = damp(g.k, near && Math.abs(g.position.y - L) < .1 ? 1 : 0, 6, dt); } g.d.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (.6 + g.k * .62); d.scale.x = 1 - g.k * .7; }); } },
    pick(s) { TUI.lift(s); },
    go(cab, y) { const P = G.player; if (G.rider) return; this.g = this.cab[cab]; this.g.position.y = P.p.y; this.y0 = P.p.y; this.y1 = y; this.t = 0; this.st = 0; this.from = P.p.clone(); G.rider = this; P.v.set(0, 0, 0); P.crT = 0; this.T = 1.6 + Math.abs(y - this.y0) / 5.2; this.act.label = `${Term.floor(Term.LIFT.find(q => q[1] === y)[0]).no} へ`; Sound.play('door', { vol: .5 }); },
    move(dt, lx, ly) {
      const P = G.player, g = this.g, C = G.camera; this.t += dt; const t = this.t, T = this.T, k = clamp((t - .9) / T, 0, 1), y = lerp(this.y0, this.y1, k * k * (3 - 2 * k)); P.yaw -= lx; P.pitch = clamp(P.pitch - ly, -1.1, 1); const inn = clamp(t / .7, 0, 1), out = clamp((t - .9 - T - .3) / .7, 0, 1), X = g.position.x;
      g.k = damp(g.k, t < .6 || t > .9 + T ? 1 : 0, 9, dt); g.position.y = y; P.p.set(lerp(lerp(this.from.x, X, inn), X, out), y, lerp(lerp(this.from.z, -176, inn), -178.5, out)); const w = (t < .7 || out > 0) && out < 1 ? 1.9 : 0; P.v.set(0, 0, out > 0 || t < .7 ? (out > 0 ? -2.2 : 2.2) * (w ? 1 : 0) : 0); if (!this.a && t > .9) { this.a = 1; if (Math.abs(Math.sin(P.yaw)) < 2) P.yaw = Math.round(P.yaw / Math.PI) * Math.PI; Sound.play('lifthum', { vol: .3 }); } if (k >= 1 && this.a === 1) { this.a = 2; Sound.play('liftbell', { vol: .5 }); P.yaw = 0; }
      P.eye.set(P.p.x, P.p.y + 1.65, P.p.z); C.position.copy(P.eye); C.rotation.set(P.pitch, P.yaw, 0); C.fov = damp(C.fov, 70, 8, dt); G.body.root.visible = false; if (out >= 1) this.leave(true);
    },
    leave(f) { if (!f) return; this.a = 0; G.rider = null; G.player.v.set(0, 0, 0); G.cd = undefined; G.body.reset(G.player.yaw + Math.PI); World.last = null; },
  },
});
// 街と同時に、店と設備の区画を予約する。場所の判定は先に登録したものが優先されるので、駅全体より前に入れる
{ const f = Term.build; Term.build = function (W) { this.layout(); this.interiors(); this.zone('ring', 'c', 360, this.CZ, 120, () => this.ring(), { o2: 130, join: 'com' }); f.call(this, W); }; }
{ const f = Term.init; Term.init = function () { this.Board.init(); f.call(this); this.steps(); this.clock(); this.lift.init(); }; }

// ---- 毎フレーム ----
Object.assign(Term, {
  near() { const P = G.player.p; return P.x > 262 && P.x < 458 && P.z < -88; },
  tick(dt) {
    this.stream(); const P = G.player, fl = this.at(P.p); if (fl !== this.fl) { this.was = this.fl; this.fl = fl; this.onFloor?.(fl, this.was); } if (!this.near()) { if (this.live) { this.live = false; this.sleep?.(); } this.stepM.visible = this.clockG.visible = false; return; } this.live = true; this.stepM.visible = this.clockG.visible = true;
    // エスカレーターに立っていると運ばれる。自分で歩くとさらに速い
    if (!G.rider && !P.air) { const r = this.on(P.p); if (r && r.v) { const d = r.v * dt * r.dir; if (r.X) P.p.x += d; else P.p.z += d; P.p.y = this.ramp(P.p.x, P.p.z, P.p.y + .4, P.p.y); if (!this.esc) { this.esc = 1; } } else this.esc = 0; }
    this.stepT(); for (const g of this.gates) { if (Math.abs(P.p.y - g.y) < 1 && Math.abs(P.p.x - g.x) < .72 && Math.abs(P.p.z - g.z) < 1.7 && !G.rider) { if (g.on < .1) { this.beep(g); this.gatePass?.(g); } g.on = Math.max(g.on, .5); } g.on = Math.max(0, g.on - dt); g.k = Math.abs(g.k - (g.on > 0 ? 1 : 0)) < .01 ? (g.on > 0 ? 1 : 0) : damp(g.k, g.on > 0 ? 1 : 0, 14, dt); } this.flaps(); for (const k in this.pdoor) this.pleaf(this.pdoor[k]);
    if (this.rings) { for (const r of this.rings) r.rotation.y += r.sp * dt * 2; this.cyl.rotation.y += dt * .09; this.fly(dt); } this.lift.tick(dt); { const m = Life.s.min; if (Math.abs(m - (this.cm ?? -9)) > .1) { this.cm = m; [m / 720, (m % 60) / 60].forEach((u, k) => { const h = this.hands[k], R = new THREE.Matrix4().makeRotationZ(-u * 6.2832), q = new THREE.Matrix4(); this.clocks.forEach((c, i) => h.setMatrixAt(i, q.multiplyMatrices(c, R))); h.instanceMatrix.needsUpdate = true; }); } } if ((this.bT = (this.bT || 0) - dt) < 0) { this.bT = 1; this.Board.draw(); }
    this.more?.(dt);
  },
});
