// 戦いを見やすく、狙いやすくする：敵の赤い輪郭と目印、照準の補助、グレネードの構え、戦闘エリアの赤い壁
const Aim = {
  snap: 0, t: null, i: 0,
  // 赤い枠線。同じ骨で動く裏向きの面を、画面上で一定の太さだけふくらませて描く（裏向きの材質では法線が反転するので引く）。体より奥に置くので、服や顔には線がかからない
  mat() {
    if (this.m) return this.m; const m = this.m = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }); m.color.setRGB(2, .07, .16); this.px = { value: new THREE.Vector2(.006, .012) };
    m.onBeforeCompile = s => { s.uniforms.px = this.px; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 px;').replace('#include <project_vertex>', '#include <project_vertex>\nvec2 on=(projectionMatrix*vec4(transformedNormal,0.)).xy;gl_Position.xy-=on/max(length(on),1e-4)*px*min(gl_Position.w,60.);vec4 far=projectionMatrix*(mvPosition-vec4(0.,0.,.3,0.));gl_Position.z=far.z/far.w*gl_Position.w;'); }; m.customProgramCacheKey = () => 'foeline'; return m;
  },
  dress(e) { const o = e.line = new THREE.SkinnedMesh(e.mesh.geometry, this.mat()); o.boundingSphere = e.mesh.boundingSphere; o.bind(e.mesh.skeleton, e.mesh.bindMatrix); o.frustumCulled = false; o.visible = false; e.mesh.add(o); },
  init(S) {
    for (const e of G.enemies) this.dress(e);
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.lineJoin = 'round'; g.beginPath(); g.moveTo(14, 20); g.lineTo(82, 20); g.lineTo(48, 78); g.closePath(); g.strokeStyle = '#fff'; g.lineWidth = 16; g.stroke(); g.fillStyle = '#ff1f4a'; g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; g.fillStyle = '#ffb400'; g.fill(); const t2 = this.gold = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 96, height: 96 })); t2.image.getContext('2d').drawImage(c, 0, 0); t2.colorSpace = THREE.SRGBColorSpace; g.fillStyle = '#ff1f4a'; g.fill(); this.red = t;
    for (const e of G.enemies) { const s = e.tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, fog: false })); s.material.color.setScalar(1.7); s.renderOrder = 20; s.visible = false; S.add(s); }
    const d = this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, .5), fog: false }), 26); d.frustumCulled = false; d.visible = false; S.add(d); this.b2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .7, .25), transparent: true, opacity: .75, depthWrite: false, fog: false, side: THREE.DoubleSide }); const r = this.land = new THREE.Mesh(new THREE.RingGeometry(4.7, 5, 56).rotateX(-Math.PI / 2), this.b2), q = new THREE.Mesh(new THREE.CircleGeometry(.35, 20).rotateX(-Math.PI / 2), this.b2); r.add(q); r.visible = false; S.add(r); Arena.init(S);
  },
  tick(dt) {
    this.snap = Math.max(0, this.snap - dt); const c = G.camera.position, heat = G.scoped && G.gun.cur.heat, on = (G.opt.mark || heat) && !Field.cine && !G.safe && G.state !== 'talk', n = G.enemies.length, P = G.player.p; this.px.value.set(3.4 / G.W, 3.4 / G.H);
    // 見えているかどうかは、1フレームに2人ずつ調べる
    for (let k = 0; k < 2; k++) { const e = G.enemies[this.i = (this.i + 1) % n]; e.vis = e.alive && !e.veil && e.root.visible && !(e.war && e.un > .5 && e.d > 70) && c.distanceTo(e.chestP) < 95 && (World.los(c, e.headP) || World.los(c, e.chestP)); }
    for (const e of G.enemies) { const l = Math.hypot(e.p.x - P.x, e.p.z - P.z), show = on && e.alive && !e.veil && l < 95 && !(e.war && !War.hates(e)), s = e.tip; e.line.visible = show && !e.D?.over; if (e.line.geometry !== e.mesh.geometry) e.line.geometry = e.mesh.geometry; const kn = show && e.root.visible && (e.vis || e.shown > 0 || (heat && l < 70) || (Arena.shut && l < 60)); s.visible = kn; if (kn) { const m = e.goal ? this.gold : this.red; if (s.material.map !== m) s.material.map = m; s.position.copy(e.headP); s.position.y += .34 + l * .012; s.material.opacity = damp(s.material.opacity, e.vis || heat ? 1 : .38, 10, dt); s.scale.setScalar((e.isBoss && !e.war || e.goal ? .062 : .044) * (e.vis ? 1 : .8)); } }
    const old = G.opt.oldAim; this.t = G.safe ? null : old ? this.target0() : this.target(this.snap > 0 ? .36 : .17); $('cross').classList.toggle('lock', !old && !!this.t && this.t.a < Math.max(.014, .32 / this.t.l) && !G.nadeOn);
    if (G.nadeOn && G.state === 'play') this.arc(); else this.dots.visible = this.land.visible = false;
  },
  // 照準に最も近い、見えている敵。体のうち照準にいちばん近い点を返す
  target(max) {
    let r = null, best = max; const c = G.camera, f = new V3(0, 0, -1).applyQuaternion(c.quaternion), p = new V3(); for (const e of G.enemies) if (e.alive && e.vis && !(e.war && !War.hates(e))) for (const k of [0, .3, .6, .85, 1]) { p.lerpVectors(e.hipP, e.headP, k).sub(c.position); const l = p.length(); if (l > 80) break; const a = Math.acos(clamp(p.divideScalar(l).dot(f), -1, 1)); if (a < best) { best = a; r = { e, a, l, q: p.clone() }; } } return r;
  },
  // 設定の「前のエイムに戻す」：補助を強くする前の動き。胸だけを狭い範囲で探し、弱く寄せる。弾は寄せない
  target0() { let best = .1, r = null; const c = G.camera, f = new V3(0, 0, -1).applyQuaternion(c.quaternion); for (const e of G.enemies) if (e.alive && e.see) { const q = e.chestP.clone().sub(c.position), l = q.length(), a = Math.acos(clamp(q.divideScalar(l).dot(f), -1, 1)); if (a < best) { best = a; r = { e, a, l, q }; } } return r; },
  help0(lx, ly, dt) {
    const t = this.target0(), P = G.player, g = G.gun; if (!t) return [lx, ly]; const s = lerp(.5, 1, smooth(.02, .1, t.a)); lx *= s; ly *= s; if (!(G.input.fire || g.ads > .5) || t.a <= .012) return [lx, ly];
    const dy = Math.atan2(-t.q.x, -t.q.z) - (P.yaw + g.curY); return [lx - Math.atan2(Math.sin(dy), Math.cos(dy)) * Math.min(1, 2.6 * dt), ly - (Math.asin(clamp(t.q.y, -1, 1)) - P.pitch - g.curP) * Math.min(1, 1.6 * dt)];
  },
  // 指の動きに足す分。撃つ・狙う間は敵へ寄せ、照準の近くでは視点をゆっくりにする
  help(lx, ly, dt) {
    if (G.opt.oldAim) return this.help0(lx, ly, dt);
    const t = this.t, I = G.input, P = G.player; if (!t || !t.e.alive) return [lx, ly]; const sl = lerp(.42, 1, smooth(.01, .15, t.a)); lx *= sl; ly *= sl; const free = 1 - smooth(.02, .07, Math.hypot(lx, ly)), k = (this.snap > 0 ? 15 : I.fire || G.gun.ads > .5 ? 7 : t.a < .11 ? 1.5 : 0) * free; if (!k) return [lx, ly];
    const dy = Math.atan2(-t.q.x, -t.q.z) - (P.yaw + G.gun.curY), w = Math.min(1, k * dt); return [lx - Math.atan2(Math.sin(dy), Math.cos(dy)) * w, ly - (Math.asin(clamp(t.q.y, -1, 1)) - P.pitch - G.gun.curP) * w * .8];
  },
  // 照準がわずかに外れていても、体の近くなら弾を寄せる（タッチ操作のときだけ）
  bend(d) { if (!G.touch || !G.opt.assist || G.opt.oldAim) return d; const t = this.target(.05); if (!t) return d; const f = new V3(0, 0, -1).applyQuaternion(G.camera.quaternion), q = new THREE.Quaternion().setFromUnitVectors(f, t.q); return d.applyQuaternion(q); },
  // ---- グレネードの構え。ボタンで構え、「投げる」で放つ ----
  toss() { const c = G.camera; return { p: (G.opt.tps ? G.player.eye : c.position).clone().add(new V3(.12, -.05, -.35).applyQuaternion(c.quaternion)), v: new V3(0, .22, -1).normalize().applyQuaternion(c.quaternion).multiplyScalar(15).add(G.player.v) }; },
  ready(on) {
    if (on && (G.safe || G.gun.throwT > 0)) return; if (on && !G.nadeN) { Sound.play('dry', { vol: .6 }); G.feed('グレネードがない'); return; } on = !!on; if (on === !!G.nadeOn) return; G.nadeOn = on; G.input.fire = G.input.pressed = false; Sound.play('swap', { vol: .45 }); this.btn();
  },
  btn() { document.body.classList.toggle('nade', !!G.nadeOn); $('bn').classList.toggle('on', !!G.nadeOn); },
  arc() {
    const { p, v } = this.toss(), m = new THREE.Matrix4(), dt = .045; let n = 0, hit = null; p.addScaledVector(v, .05); for (let i = 0; i < 50 && !hit; i++) { v.y -= 9.8 * dt; const L = v.length() * dt, d = v.clone().normalize(), h = World.ray(p, d, L + .05); if (h) { p.addScaledVector(d, Math.max(0, h.t - .05)); hit = 1; } else p.addScaledVector(v, dt); if (i % 2 && n < 26) this.dots.setMatrixAt(n++, m.makeTranslation(p.x, p.y, p.z)); }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true; this.dots.visible = true; this.land.visible = true; this.land.position.set(p.x, World.floor(p.x, p.z, p.y + .1) + .07, p.z);
  },
};
// 戦闘エリア：赤い壁で囲む。中に入ると閉じ、敵を倒すか、壁に触れて中断するまで出られない
const Arena = {
  c: null, shut: false, k: 0, ask: 0,
  init(S) {
    const u = this.u = { t: { value: 0 }, r: { value: 50 }, k: { value: 0 }, e: { value: new V3() } }; const m = this.m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;varying vec2 q;uniform float t,r,k;uniform vec3 e;void main(){float a=q.x*6.28318*r,y=max(w.y,0.),dw=distance(w,e),n=1.-smoothstep(2.,11.,dw);
        float s=smoothstep(.46,.5,abs(fract((a+y)*.22-t*.35)-.5)*2.*.75+.12),g=max(step(.965,fract(a*.5)),step(.955,fract(y*.5)));float up=exp(-y*.17);
        float al=(.05+s*.17*(1.-n*.6)+g*.34*(.35+n))*up+(1.-smoothstep(.0,.22,abs(y-.12)))*.9+(1.-smoothstep(.0,.08,abs(y-3.)))*.45;gl_FragColor=vec4(vec3(2.3,.13,.26),clamp(al*k,0.,.92));}` }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 8; S.add(m);
  },
  set(x, z, r, key) { if (this.c?.key === key) return; this.c = { x, z, r, key, ...this.floor(x, z, r) }; this.shut = false; this.ask = this.lost = this.dry = 0; },
  // 壁の内側だけを歩いて行き来できる範囲を調べる。建物で分断されるなら、壁を少し広げて試す
  floor(x, z, r) {
    let best = null; for (const R of [r, r + 7, r + 14, r + 21]) {
      const n = Math.ceil(R) * 2 + 3, i0 = Math.floor(x - CITY.x0) - (n >> 1), j0 = Math.floor(z - CITY.z0) - (n >> 1), ok = new Uint8Array(n * n), all = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i0 + i, b = j0 + j; if (a >= 0 && b >= 0 && a < World.N && b < World.NZ && !World.grid[b * World.N + a] && Math.hypot(a + CITY.x0 + .5 - x, b + CITY.z0 + .5 - z) < R - .6) { ok[j * n + i] = 1; all.push(j * n + i); } }
      let s = -1, d = 1e9, m = 0, edge = 0; for (const c of all) { const l = Math.hypot(c % n + i0 + CITY.x0 + .5 - x, (c / n | 0) + j0 + CITY.z0 + .5 - z); if (l < d) { d = l; s = c; } } if (s < 0) continue; const q = [s]; ok[s] = 2;
      while (q.length) { const c = q.pop(); m++; if (Math.hypot(c % n + i0 + CITY.x0 + .5 - x, (c / n | 0) + j0 + CITY.z0 + .5 - z) > R - 2.2) edge++; for (const e of [c + 1, c - 1, c + n, c - n]) if (ok[e] === 1) { ok[e] = 2; q.push(e); } }
      const k = m / all.length, f = { r: R, n, i0, j0, ok, open: edge > 0 }; if (!best || k > best.k + .04) best = { k, f }; if (k > .93 && edge) break;
    } return best?.f || { open: false };
  },
  // その場所が、壁の内側のひとつながりの範囲に入っているか
  inn(p) { const c = this.c, n = c.n; if (!c.ok) return false; const i = Math.floor(p.x - CITY.x0) - c.i0, j = Math.floor(p.z - CITY.z0) - c.j0; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + a >= 0 && j + b >= 0 && i + a < n && j + b < n && c.ok[(j + b) * n + i + a] === 2) return true; return false; },
  clear() { if (!this.c) return; if (this.shut && G.state === 'play') Sound.play('swap', { vol: .5 }); this.c = null; this.shut = false; this.ask = 0; },
  d(p) { return this.c ? Math.hypot(p.x - this.c.x, p.z - this.c.z) : 0; },
  // 敵の行き先や出てくる場所を、壁の内側に限る
  has(p, m = 1.5) { return !this.c || (this.d(p) < this.c.r - m && this.inn(p)); },
  tick(dt) {
    const c = this.c, m = this.m; this.k = damp(this.k, c ? (this.shut ? 1 : .6) : 0, 5, dt); this.ask = Math.max(0, this.ask - dt); m.visible = this.k > .02 && !G.menu(); this.u.k.value = this.k; this.u.t.value += dt; this.u.e.value.copy(G.player.eye); if (!c) return;
    m.position.set(c.x, -.6, c.z); m.scale.set(c.r, 22, c.r); this.u.r.value = c.r; const l = this.d(G.player.p);
    if (!this.shut && !Duo.out && c.open && l < c.r - 1.6 && G.state === 'play' && G.player.p.y < 1 && this.inn(G.player.p)) { this.shut = true; Sound.play('bolt', { vol: .8 }); Sound.play('gate', { vol: .7 }); if (!Roam.job?.burst && c.key !== 'field') G.banner('戦闘エリア', '赤い壁に触れると、依頼を中断できる'); }
    // 柵などを越えて、行き止まりの側に入りこんだら壁を開ける
    if (this.shut) { const P = G.player.p; if (P.y < .5 && !this.inn(P)) { if ((this.lost += dt) > 2.5) { this.lost = 0; this.shut = false; } } else this.lost = 0; }
    // 戦っているのに相手がずっと見えないときは、近くへ回り込ませる
    if ((this.shut || Duo.out) && !Duo.guest) { const L = G.enemies.filter(e => e.alive && !e.calm && !e.flee); if (!L.length || L.some(e => e.vis || e.see)) this.dry = 0; else if ((this.dry += dt) > 18) { this.dry = 8; this.move(L.sort((a, b) => this.far(b) - this.far(a))[0]); } }
    // 外や行き止まりに残った敵は、内側の見えない所へ回り込ませる
    if ((this.shut || Duo.out) && !Duo.guest) for (const e of G.enemies) if (e.alive && !e.vis && (this.d(e.p) > c.r - .4 || !this.inn(e.p)) && (e.out = (e.out || 0) + dt) > 3) { e.out = 0; this.move(e); }
  },
  far(e) { return Math.hypot(e.p.x - G.player.p.x, e.p.z - G.player.p.z); },
  move(e) { if (e.titan) return e.hop(); const c = this.c, P = G.player.p; for (let i = 0; i < 40; i++) { const q = World.pos(World.around(i < 20 ? P.x : c.x, i < 20 ? P.z : c.z, i < 20 ? 32 : c.r - 3)); if (this.has(q) && Duo.dist(q) > 14 && (i > 34 || !World.los(new V3(q.x, 1.5, q.z), G.player.eye))) { e.p.set(q.x, 0, q.z); e.path = []; e.repath = 0; e.state = e.calm ? e.state : 'move'; if (e.home) { e.home.x = q.x; e.home.z = q.z; } return true; } } return false; },
  // 閉じた壁は越えられない
  hold(P) { if (!this.shut) return; const c = this.c, x = P.x - c.x, z = P.z - c.z, l = Math.hypot(x, z), m = c.r - .45; if (l <= m) return; const k = m / l - 1; World.move(P, x * k, z * k, .3, 1.7); if (!(this.bz > G.time)) { this.bz = G.time + .7; Sound.play('wall', { vol: .5 }); const f = new V3(x / l, 0, z / l); FX.pops.add(new V3(P.x + f.x * .4, P.y + 1.2, P.z + f.z * .4), POP.ring, 1.3, .3, [2.6, .4, .6], { ring: 1 }); } },
  near() { return this.shut && this.c.r - this.d(G.player.p) < 2.6; },
  act() { return this.near() ? { id: this.ask ? 'quit2' : 'quit', act: 'quit', label: this.ask ? '本当に中断する' : this.c.key === 'turf' ? '壁を破って逃げる' : '依頼を中断' } : null; },
  use() {
    if (!this.near()) return; if (!this.ask) { this.ask = 3.5; Sound.ui('uiTap'); return; } this.ask = 0; const k = this.c.key; Sound.ui('uiBack'); if (!Roam.on) return G.finish(false, true); this.leave(k);
  },
  leave(k) {
    if (Duo.guest) return Duo.send('ak', ['quit']); // 2人のときは、2人とも中断になる
    this.clear(); for (const e of G.enemies) if (e.alive) { if (e.vis) { e.calm = true; e.state = 'calm'; e.see = false; e.spot = 0; e.path = []; e.idle = 1; e.home ||= { x: e.p.x, z: e.p.z, r: 9 }; } else { e.alive = false; e.root.visible = false; } } Roam.fight = 0;
    if (Roam.job && k !== 'turf') return Roam.fail('依頼を中断した'); for (const t of TURF) if (t.live) { t.live = false; t.clear = G.time + 90; } G.banner('逃げ切った', '縄張りからは早めに離れよう');
  },
  // 地図の上の円
  draw(c) { if (!this.c) return; c.strokeStyle = '#ff2f55'; c.lineWidth = 1.1; c.beginPath(); c.arc(this.c.x, this.c.z, this.c.r, 0, 7); c.stroke(); },
};
