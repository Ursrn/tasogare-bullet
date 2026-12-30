// 画質の設定と、材質が共通で使う光。近くの看板や街灯、空の映り込み、窓の奥行き、カメラの演出
// 画質 G.opt.gfx: -1 超軽量（js/lite.js）、0 低負荷、1 標準、2 高品質
const Gfx = {
  q: 1, lite: false, NL: [0, 2, 4], TEXT: ['落ちる端末や、古い端末向け。絵を小さく、人を少なく、影を簡単にします', '光の映り込みや陰影を減らして、動きの軽さを優先します', 'スマートフォン向けの、きれいさと軽さの釣り合い', '反射、光の筋、背景のぼけまで描きます。重いことがあります'],
  U: { gT: { value: new THREE.Color() }, gA0: { value: new THREE.Color() }, gA1: { value: new THREE.Color() }, gH0: { value: new THREE.Color() }, gH1: { value: new THREE.Color() }, gSC: { value: new THREE.Color() }, gSun: { value: new V3(0, 1, 0) }, gRim: { value: new THREE.Color() }, gNeon: { value: new THREE.Color() }, gTime: { value: 0 }, gWin: { value: 1 }, gTown: { value: 1 }, gLP: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, 1)) }, gLC: { value: Array.from({ length: 4 }, () => new THREE.Color(0, 0, 0)) } },
  lamps: [], cell: new Map(), slot: [], punch: 0, expo: 1, focus: 0, far: 0,
  // 材質の計算で使う関数。gAir: 映り込む空、gSky: 空と街並み、gLamp: 近くの灯り、gPud: 水たまりの形
  glsl(n = this.NL[this.q]) {
    return `uniform vec3 gT,gA0,gA1,gH0,gH1,gSC,gSun,gRim,gNeon;uniform float gTime,gWin,gTown;
    vec3 gAir(vec3 r){float h=max(r.y,0.),w=dot(normalize(r.xz+1e-4),normalize(gSun.xz))*.5+.5;vec3 c=mix(mix(gA0,gA1,w),gT,smoothstep(0.,.75,h));c=mix(c,mix(gH0,gH1,w),exp(-h*5.5));c+=gSC*smoothstep(.95,.985,dot(r,gSun))*.9;
      return c;}
    vec3 gSky(vec3 r){vec3 c=gAir(r);float a=atan(r.x,r.z)*7.,i=floor(a),b=fract(sin(i*91.7)*43758.5)*.34+.05;return mix(c,c*.38+vec3(.02,.02,.05),step(r.y,b*gTown-1.+gTown));}
    ${n ? `uniform vec4 gLP[4];uniform vec3 gLC[4];vec3 gLamp(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${n};i++){vec3 d=gLP[i].xyz-p;float l=length(d),a=max(0.,1.-l/gLP[i].w);s+=gLC[i]*a*a*smoothstep(-.12,.3,dot(n,d/max(l,.01)));}return s;}` : 'vec3 gLamp(vec3 p,vec3 n){return vec3(0.);}'}`;
  },
  PUD: 'float gPud(sampler2D t,vec2 x,float w){float n=texture2D(t,x*.027).r*.72+texture2D(t,x*.13).g*.28;return smoothstep(mix(.622,.47,w),mix(.646,.56,w),n);}',
  // ---- 設定 ----
  init() { Auto.reset(); const o = G.opt; if (![-1, 0, 1, 2].includes(o.gfx)) o.gfx = G.touch ? 1 : 2; this.pick(o.gfx); },
  pick(q) { this.lite = q < 0; this.q = Math.max(0, q); }, // 超軽量は、低負荷からさらに削ったもの
  set(q) { G.opt.gfx = q; this.pick(q); Auto.reset(); Wall.slow = 0; this.apply(); G.save(); },
  // いまの画質を、材質、影、解像度へ反映する
  apply() {
    const q = this.q, R = G.R, t = G.touch; for (const m of Toon.all) m.needsUpdate = true; Post.dry = false; Post.level(q); G.sun.castShadow = !this.lite;
    G.pr = G.prMax = Math.min(devicePixelRatio || 1, this.lite ? 1 : [t ? 1.25 : 1, t ? 1.8 : 1.5, t ? 2.2 : 2][q]); if (!t && q) G.pr = G.prMax = Math.max([1, 1.2, 1.4][q], G.pr);
    const L = G.sun, n = this.lite ? 256 : [1024, t ? 1536 : 2048, t ? 2048 : 3072][q]; if (L.shadow.mapSize.x !== n) { L.shadow.mapSize.set(n, n); L.shadow.map?.dispose(); L.shadow.map = null; } const s = G.shR = [24, 30, 38][q], c = L.shadow.camera; Object.assign(c, { left: -s, right: s, top: s, bottom: -s }); c.updateProjectionMatrix(); R.shadowMap.needsUpdate = true;
    World.quality = this.reach(); this.shade(!!City.here?.light, true); World.last = null; if (Env.cur) Env.apply(); if (G.W) G.resize(); if (G.up) Warm.reset();
  },
  // 小物を描く距離の倍率
  reach() { return this.lite ? .5 : [.72, G.touch ? .85 : 1, 1][this.q]; },
  // 高い建物が道へ落とす影。屋内では天井の影で部屋が暗くならないように切る
  shade(inn, now) { if (inn === this.inn && !now) return; this.inn = inn; for (const m of World.tall) m.castShadow = this.q > 0 && !inn; },
  // ---- 近くの光源 ----
  // 看板や街灯の照り返しを置くときに、光の位置も覚えておく
  mark(x, z, w, h, c, y = 2.6) { const k = c.r + c.g + c.b; if (k < .12) return; const m = Math.max(c.r, c.g, c.b), i = Math.floor(x / 16) + ',' + Math.floor(z / 16), o = { x, y, z, r: clamp(Math.max(w, h) * 1.15, 3.5, 9), c: [c.r / m, c.g / m, c.b / m], k: clamp(.35 + k * .7, .4, 1.3) }; let a = this.cell.get(i); if (!a) this.cell.set(i, a = []); a.push(o); },
  tick(dt, p) {
    const U = this.U, n = this.NL[this.q]; U.gTime.value = G.time; this.punch = damp(this.punch, 0, 6, dt); this.expo = damp(this.expo, 1, 1.7, dt); this.light(dt, p, n); this.shade(!!City.here?.light);
    const talk = Talk.on && Talk.p, C = G.camera, ads = G.gun?.ads > .6 && !G.scoped && G.state === 'play' && this.q > 1; let f = 0, d = 0;
    if (talk) { f = Math.max(.6, C.position.distanceTo(talk.headP)); d = 1; } else if (G.menu()) { f = 3.4; d = .8; } else if (ads && !G.fightNear) { f = 14; d = .28; }
    this.far = damp(this.far, d, d ? 3.5 : 7, dt); if (f) this.focus = this.focus && this.far > .1 ? damp(this.focus, f, 6, dt) : f;
  },
  // プレイヤーのまわりの明るい灯りを選び、入れ替わるときは暗くしてから替える
  light(dt, p, n) {
    if (!n) return; if ((this.lt = (this.lt || 0) - dt) < 0) {
      this.lt = .18; const L = [], ci = Math.floor(p.x / 16), cj = Math.floor(p.z / 16), e = G.camera.matrixWorld.elements, add = (o, y = 0) => { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < 17) L.push([d - o.k * 2.5 + ((-dx * e[8] - dz * e[10]) < -2 ? 4 : 0), o]); };
      if (p.y > -1 && p.y < 3.4) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const o of this.cell.get((ci + i) + ',' + (cj + j)) || []) add(o);
      if (Base.on) for (const o of Base.lampsOn()) add(o);
      if (Roam.on && Env.cur.glow > .4) for (const c of [...Traffic.cars, Drive.car]) if (c && (c.on || c === Drive.car && G.rider === Drive)) { const o = c.beam ||= { y: .7, r: 9, c: [1, .95, .82], k: 1.1 }; o.x = c.x - Math.sin(c.yaw) * 4; o.z = c.z - Math.cos(c.yaw) * 4; add(o); }
      L.sort((a, b) => a[0] - b[0]); const want = []; for (const [, o] of L) { if (want.length >= n) break; if (!want.some(q => Math.hypot(q.x - o.x, q.z - o.z) < 3)) want.push(o); } this.want = want;
    }
    const W = this.want || [], S = this.slot, k = Base.on ? .6 : clamp((Env.cur?.glow ?? 1) * .62, .03, 1) * (City.here?.light ? .25 : 1); for (let i = 0; i < n; i++) { const s = S[i] ||= { a: 0, o: null }, keep = s.o && W.includes(s.o); s.a = damp(s.a, keep ? 1 : 0, 6, dt); if (!keep && s.a < .04) { s.o = W.find(o => !S.some(q => q.o === o)) || null; s.a = 0; } const v = this.U.gLP.value[i], c = this.U.gLC.value[i]; if (s.o) { v.set(s.o.x, s.o.y, s.o.z, s.o.r); c.setRGB(...s.o.c).multiplyScalar(s.o.k * s.a * k * 1.15); } else c.setRGB(0, 0, 0); }
  },
  // 空の色を材質へ渡す。Env.apply から呼ぶ
  sky(c) { const U = this.U; U.gT.value.copy(c.T); U.gA0.value.copy(c.A0); U.gA1.value.copy(c.A1); U.gH0.value.copy(c.H0); U.gH1.value.copy(c.H1); U.gSC.value.copy(c.SC); U.gSun.value.copy(c.dir); U.gRim.value.copy(c.sunC).multiplyScalar(.1 + c.sun * .055).lerp(c.A1, .35); U.gNeon.value.copy(c.neon); U.gWin.value = c.win; },
  // 絵を撮るときは、街の時刻に関係なく、金属に映る空を白っぽい撮影用の色にする。返した値を渡すと元に戻る
  studio(k) { const U = this.U, P = Post.mat.uniforms; if (k) { [P.lift.value, P.gain.value, P.sat.value, P.expo.value] = k.p; } const N = ['gT', 'gA0', 'gA1', 'gH0', 'gH1', 'gSC', 'gRim', 'gNeon']; if (k) return void N.forEach((n, i) => U[n].value.copy(k[i])); const o = N.map(n => U[n].value.clone()); o.p = [P.lift.value, P.gain.value, P.sat.value, P.expo.value]; P.lift.value = new THREE.Color(0, 0, 0); P.gain.value = new THREE.Color(1, 1, 1); P.sat.value = 1.12; P.expo.value = 1.25; N.forEach((n, i) => U[n].value.setRGB(...[[.5, .54, .66], [.8, .82, .9], [.9, .88, .9], [1.1, 1.1, 1.15], [1.25, 1.2, 1.15], [1, 1, 1], [.5, .48, .5], [0, 0, 0]][i])); return o; },
  // ---- カメラ ----
  // 体の動きに少し遅れてついていく視点の土台
  eye(dt, e) {
    const P = G.player, s = this.es ||= e.clone(), a = G.gun.ads, d = s.distanceTo(e); if (d > 2.4 || dt <= 0) s.copy(e); else { const k = lerp(15, 60, a); s.x = damp(s.x, e.x, k, dt); s.z = damp(s.z, e.z, k, dt); s.y = damp(s.y, e.y, P.climb ? 30 : lerp(P.air ? 11 : 13, 60, a), dt); const m = lerp(.42, .04, a), q = s.distanceTo(e); if (q > m) s.lerpVectors(e, s, m / q); }
    return s;
  },
  // 引きの距離。囲まれたら少し引き、屋内では寄る
  back(dt) { const n = G.enemies.reduce((a, e) => a + (e.alive && !e.calm && Math.hypot(e.p.x - G.player.p.x, e.p.z - G.player.p.z) < 18 ? 1 : 0), 0); G.fightNear = n > 0; return this.bk = damp(this.bk || 0, (n > 1 ? Math.min(.5, n * .14) : 0) - (City.here?.light ? .45 : 0), 2.2, dt); },
  // 止まっているときの、手持ちのようなわずかな揺れ
  sway(C, dt) { const P = G.player, i = this.still = Math.hypot(P.v.x, P.v.z) < .3 && !G.gun.ads && !G.input.fire ? Math.min(1, (this.still || 0) + dt * .4) : Math.max(0, (this.still || 0) - dt * 4), t = G.time; if (!G.opt.fxs) return; C.rotation.x += Math.sin(t * .83) * .0022 * i; C.rotation.y += Math.sin(t * .57 + 1) * .0028 * i; const v = P.v.x * Math.cos(P.yaw) - P.v.z * Math.sin(P.yaw); this.lean = damp(this.lean || 0, clamp(v * -.0032, -.02, .02) * (1 - G.gun.ads), 5, dt); C.rotation.z += this.lean; },
  // 場面が替わった直後：明るさに目が慣れるまでと、寄りから引きへの動き
  arrive() { this.expo = City.here?.light ? .55 : 1.55; if (G.opt.fxs) this.punch = -9; this.es = null; },
  kick(v) { if (G.opt.fxs) this.punch = Math.abs(v) > Math.abs(this.punch) ? v : this.punch; },
};
