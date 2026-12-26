// 街の空模様：時間帯（朝、夕方、夜、深夜）と天候（晴れ、雨、霧）
const C3 = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
const TIMES = {
  dawn: { name: '朝', dir: [.62, .5, -.42], sunC: C3(1, .84, .64), sun: 4.3, hs: C3(.60, .74, 1), hg: C3(.62, .52, .50), hemi: 2.2, fog: C3(.62, .70, .92), T: C3(.06, .24, .74), A0: C3(.30, .52, 1.02), A1: C3(.80, .76, 1), H0: C3(.72, .84, 1.12), H1: C3(1.35, 1.02, .78), SC: C3(1.5, 1.2, .8), C0: C3(.72, .80, 1.04), C1: C3(1.05, .86, .86), L0: C3(1.2, 1.22, 1.4), L1: C3(1.6, 1.36, 1.2), stars: 0, win: .22, sign: .95, lit: 1.3, glow: .12, gun: 1.05, dust: 1.05 },
  noon: { name: '昼', dir: [-.34, .82, -.3], sunC: C3(1, .95, .84), sun: 4.7, hs: C3(.56, .74, 1.05), hg: C3(.66, .60, .60), hemi: 2.3, fog: C3(.60, .74, .96), T: C3(.03, .20, .80), A0: C3(.16, .46, 1.12), A1: C3(.36, .64, 1.12), H0: C3(.62, .84, 1.2), H1: C3(.92, 1, 1.16), SC: C3(1.3, 1.24, 1.05), C0: C3(.78, .88, 1.12), C1: C3(.92, .94, 1.1), L0: C3(1.4, 1.42, 1.55), L1: C3(1.6, 1.55, 1.5), stars: 0, win: .08, sign: .82, lit: .95, glow: .04, gun: 1.08, dust: 1.1 },
  dusk: { name: '夕方', dir: [-.6, .42, -.5], sunC: new THREE.Color(0xffc090), sun: 4.4, hs: new THREE.Color(0xb0c0ff), hg: new THREE.Color(0xd8a090), hemi: 1.9, fog: new THREE.Color(.62, .36, .52), T: C3(.07, .10, .46), A0: C3(.34, .30, .86), A1: C3(1.05, .36, .52), H0: C3(.62, .36, .80), H1: C3(1.5, .66, .30), SC: C3(1.4, .7, .35), C0: C3(.55, .34, .80), C1: C3(1.05, .42, .52), L0: C3(.95, .66, .98), L1: C3(1.7, 1, .72), stars: 1, win: 1.5, sign: 1.35, lit: 2.6, glow: 1, gun: 1, dust: 1 },
  night: { name: '夜', dir: [.42, .72, -.38], sunC: C3(.42, .52, 1), sun: 1.9, hs: C3(.24, .26, .82), hg: C3(.34, .14, .44), hemi: 1.75, fog: C3(.13, .065, .25), T: C3(.012, .018, .10), A0: C3(.05, .05, .24), A1: C3(.12, .07, .32), H0: C3(.14, .08, .34), H1: C3(.40, .13, .40), SC: C3(.55, .6, .85), C0: C3(.07, .05, .20), C1: C3(.15, .07, .28), L0: C3(.13, .11, .34), L1: C3(.28, .16, .44), stars: 1.8, win: 1.9, sign: 1.5, lit: 2.5, glow: 1.7, gun: .62, dust: .42 },
  late: { name: '夜', dir: [-.3, .8, .36], sunC: C3(.30, .44, .95), sun: 1.5, hs: C3(.14, .19, .62), hg: C3(.16, .10, .30), hemi: 1.6, fog: C3(.045, .045, .14), T: C3(.004, .008, .045), A0: C3(.014, .022, .10), A1: C3(.03, .03, .13), H0: C3(.05, .05, .17), H1: C3(.13, .07, .20), SC: C3(.6, .7, .9), C0: C3(.025, .03, .10), C1: C3(.05, .04, .13), L0: C3(.06, .07, .18), L1: C3(.12, .10, .24), stars: 2.4, win: .62, sign: 1.35, lit: 2.5, glow: 1.45, gun: .48, dust: .3 },
};
// 夕闇市の空。時間が変わっても、いつも日が沈みきる手前の暗さ
TIMES.yami = { name: '夕闇', dir: [-.58, .5, -.42], sunC: C3(1, .42, .3), sun: 2, hs: C3(.34, .24, .56), hg: C3(.52, .2, .18), hemi: 1.8, fog: C3(.2, .075, .115), T: C3(.03, .015, .07), A0: C3(.09, .035, .15), A1: C3(.3, .07, .1), H0: C3(.22, .07, .16), H1: C3(.85, .22, .1), SC: C3(1.2, .3, .15), C0: C3(.1, .045, .13), C1: C3(.32, .09, .12), L0: C3(.2, .1, .2), L1: C3(.62, .2, .16), stars: .5, win: 1.5, sign: 1.65, lit: 2.6, glow: 1.6, gun: .72, dust: .5 };
// 色の仕上げ。aer: 遠くのかすみ、shaft: 光の筋、blm: にじみ、lift: 暗い所の色、gain: 明るい所の色、neon: 街の灯りが壁の下のほうを染める色
const GRADE = {
  dawn: { aer: 1.1, shaft: .9, blm: .5, sat: 1.16, lift: C3(.004, .01, .026), gain: C3(1.02, 1, .985), neon: C3(.05, .035, .03) },
  noon: { aer: .8, shaft: .45, blm: .45, sat: 1.26, lift: C3(.002, .006, .016), gain: C3(1.01, 1.005, .99), neon: C3(.03, .03, .035) },
  dusk: { aer: 1, shaft: 1, blm: .8, sat: 1.24, lift: C3(.008, .004, .026), gain: C3(1.03, .99, .96), neon: C3(.3, .13, .12) },
  night: { aer: .9, shaft: .1, blm: 1, sat: 1.2, lift: C3(.002, .005, .02), gain: C3(1, 1, 1.02), neon: C3(.46, .17, .4) },
  late: { aer: .9, shaft: .1, blm: .95, sat: 1.14, lift: C3(.002, .006, .02), gain: C3(.98, 1, 1.03), neon: C3(.24, .13, .32) },
  yami: { aer: 1.1, shaft: .5, blm: 1.05, sat: 1.16, lift: C3(.014, .002, .01), gain: C3(1.03, .97, .95), neon: C3(.6, .14, .07) },
};
for (const k in GRADE) Object.assign(TIMES[k], GRADE[k]);
const WEATHERS = {
  clear: { name: '晴れ', dens: .0042, sun: 1, hemi: 1, wet: 0, cover: 0, grey: 0, dim: 1 },
  rain: { name: '雨', dens: .0078, sun: .3, hemi: 1.02, wet: 1, cover: .12, grey: .55, dim: .62 },
  fog: { name: '霧', dens: .021, sun: .4, hemi: 1.1, wet: .25, cover: .1, grey: .45, dim: .85 },
};
const Env = {
  time: 'dusk', weather: 'clear', wetU: { value: 0 }, cur: null, k: 1, auto: false, left: 0, wleft: 0,
  init() { this.sky = World.skyM.uniforms; this.cur = this.goal(); this.rain(); this.apply(); },
  goal(last) { // 時間帯の色に、天候の重さを混ぜる
    const t = this.gloom === 'yami' ? TIMES.yami : this.gloom ? fSky(this.gloom, this.time) : TIMES[this.time], w = WEATHERS[this.weather], o = {}, g = c => { const l = (c.r * .3 + c.g * .55 + c.b * .15), q = C3(l * .92, l * .94, l * 1.16); return c.clone().lerp(q, w.grey).multiplyScalar(w.dim); };
    for (const k of ['fog', 'T', 'A0', 'A1', 'H0', 'H1', 'C0', 'C1', 'L0', 'L1']) o[k] = g(t[k]); if (this.weather === 'fog') { for (const k of ['T', 'A0', 'A1', 'H0', 'H1', 'C0', 'C1', 'L0', 'L1']) o[k].lerp(o.fog, .75); } for (const k of ['lift', 'gain', 'neon']) o[k] = t[k].clone(); Object.assign(o, { aer: t.aer * (this.weather === 'clear' ? 1 : 1.35), shaft: this.weather === 'clear' ? t.shaft : 0, blm: t.blm, sat: t.sat }); o.SC = t.SC.clone().multiplyScalar(this.weather === 'clear' ? 1 : .12); o.sunC = t.sunC.clone(); o.hs = t.hs.clone(); o.hg = t.hg.clone();
    o.dir = new V3(...t.dir).normalize(); Object.assign(o, { sun: t.sun * w.sun, hemi: t.hemi * w.hemi, stars: t.stars * (this.weather === 'clear' ? 1 : 0), win: t.win + (this.weather === 'clear' ? 0 : .3), sign: t.sign, lit: t.lit, glow: Math.max(t.glow, w.wet * .6) * (1 + w.wet * .35), gun: t.gun * (w.dim * .4 + .6), dust: t.dust * w.dim, dens: this.gloom ? Math.max(this.gloom === 'f_under' ? 0 : w.dens, t.dens || .0085) : w.dens, wet: w.wet, cover: w.cover });
    const n = this.auto && this.gloom !== 'yami' && !last && this.near(); if (n) { const q = this.time; this.time = n[0]; const b = this.goal(true); this.time = q; return this.mix(o, b, n[1]); } return o;
  },
  mix(a, b, e) { const c = {}; for (const q in b) c[q] = typeof b[q] === 'number' ? lerp(a[q], b[q], e) : b[q].isColor ? a[q].clone().lerp(b[q], e) : a[q].clone().lerp(b[q], e).normalize(); return c; },
  // 次の時間帯が近づくと、少しずつその色へ寄せる。[次の時間帯, 割合]
  near() { const m = Life.s.min, D = [[60, 'late'], [300, 'dawn'], [600, 'noon'], [960, 'dusk'], [1170, 'night'], [1500, 'late']], n = D.find(q => q[0] > m), l = n[0] - m; return l < 50 && [n[1], smooth(0, 1, 1 - l / 50)]; },
  set(time, weather, now) { this.time = time || this.time; this.weather = weather || this.weather; this.from = this.cur; this.to = this.goal(); this.k = now ? 1 : 0; if (now) { this.cur = this.to; this.apply(); } },
  // 街や区域の出入りで空の色を替える。on: 'yami'（夕闇市）か、旧払暁市の区域の鍵。sec: 替わりきるまでの秒数
  shade(on, now, sec) { on = on === true ? 'yami' : on || false; if (on === (this.gloom || false)) return; this.gloom = on; this.set(null, null, now); this.sec = sec || 9; },
  // 自由探索では時間が流れ、天気が変わる
  tick(dt, p) {
    if (this.auto) { if ((this.wleft -= dt) <= 0) { this.wleft = 110 + Math.random() * 130; const w = this.weather === 'clear' ? (Math.random() < .68 ? 'rain' : 'fog') : 'clear'; this.set(null, w); this.said = 1; } }
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / (this.sec || 9)); if (this.k === 1) this.sec = 9; this.cur = this.mix(this.from, this.to, this.k * this.k * (3 - 2 * this.k)); this.apply(); if (this.k === 1 && this.said) this.said = 0; } else if (this.auto && this.gloom !== 'yami' && (this.nT = (this.nT || 0) - dt) < 0) { this.nT = .4; if (this.near()) { this.cur = this.goal(); this.apply(); } }
    // 屋内は外が暗くても灯りで明るい
    const inn = City.here?.light ? 1 : 0; this.inn = damp(this.inn || 0, inn, 6, dt); const c = this.cur; G.hemi.intensity = lerp(c.hemi, Math.max(c.hemi, 2.1), this.inn); if (this.inn > .01) { G.hemi.color.copy(c.hs).lerp(TIMES.dusk.hs, this.inn); G.hemi.groundColor.copy(c.hg).lerp(TIMES.dusk.hg, this.inn); } else { G.hemi.color.copy(c.hs); G.hemi.groundColor.copy(c.hg); }
    // 雨粒。屋根の下では手前の粒を消す
    const m = this.rainM; m.visible = c.wet > .3 && !inn && p.y > -.5; if (m.visible) { if ((this.roofT = (this.roofT || 0) - dt) < 0) { this.roofT = .2; this.roof = !!World.ray(p, UP, 40); } const u = m.material.uniforms; u.time.value += dt; u.cam.value.copy(p); u.near.value = damp(u.near.value, this.roof ? 6 : 0, 8, dt); u.a.value = clamp((c.wet - .3) / .5, 0, 1); if (Math.random() < dt * 26 && !this.roof) { const a = rand(6.28), d = rand(2, 11); FX.pops.add({ x: p.x + Math.cos(a) * d, y: .05, z: p.z + Math.sin(a) * d }, POP.ring, rand(.25, .5), .3, [.7, .72, 1], { ring: 1, flat: 1 }); } }
    Sound.setRain?.(c.wet > .3 ? (inn || p.y < -1 ? .25 : this.roof ? .55 : 1) * clamp((c.wet - .3) / .5, 0, 1) : 0);
  },
  apply() {
    const c = this.cur, S = this.sky, M = World.mats, dens = Gfx.lite ? Math.max(c.dens, .0105) : c.dens; // 超軽量では、近くまでしか描かない分をかすみで隠す
    for (const k of ['T', 'A0', 'A1', 'H0', 'H1', 'SC', 'C0', 'C1', 'L0', 'L1']) S[k].value.copy(c[k]); S.stars.value = c.stars; S.cover.value = c.cover; G.scene.fog.color.copy(c.fog); G.fogD = dens; G.sunDir.copy(c.dir); G.sun.color.copy(c.sunC); G.sun.intensity = c.sun; this.wetU.value = c.wet;
    for (const k of ['tower', 'zak', 'apart']) M[k].emissiveIntensity = c.win; World.signM.color.setScalar(c.sign); M.lit.color.setScalar(c.lit); M.shop.color.setScalar(lerp(.95, 1.5, clamp(c.win, 0, 1))); World.glowM.color.setScalar(c.glow); G.envL = c.dust; G.gunL = c.gun; const s = City.seaM.uniforms; s.fogD.value = dens; s.top.value.copy(c.H0).lerp(c.A1, .5).multiplyScalar(.8); s.deep.value.copy(c.T).multiplyScalar(.7); s.sunC.value.copy(c.SC); { const u = Post.mat.uniforms; u.wet.value = Post.dry ? 0 : c.wet; u.lift.value.copy(c.lift); u.gain.value.copy(c.gain); u.sat.value = c.sat; u.blm.value = c.blm; } Gfx.sky(c); World.reach = Math.min(1, 1.55 / c.dens / 230 + .1) * (Gfx.lite ? .62 : 1);
  },
  rain() {
    const n = G.touch ? 420 : 800, P = [], Q = [], I = [], r = seeded(8); for (let i = 0; i < n; i++) { const a = [r(), r(), r()]; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(...a); Q.push(x, y); } const k = i * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I);
    this.rainM = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, cam: { value: new V3() }, near: { value: 0 }, a: { value: 1 } }, vertexShader: 'attribute vec2 q;uniform float time,near;uniform vec3 cam;varying float f;void main(){vec3 b=vec3(26.,15.,26.),v=vec3(-1.6,-17.,-.8);vec3 p=position*b+v*time*(.85+position.x*.3);p=mod(p-cam+b*.5,b)-b*.5;vec3 w=cam+p-v*q.y*.032;vec4 e=viewMatrix*vec4(w,1.);e.x+=q.x*(.0035-e.z*.0009);float d=length(p.xz);f=smoothstep(13.,8.,d)*smoothstep(near,near+1.,d+.6)*step(.02,w.y);gl_Position=projectionMatrix*e;}', fragmentShader: 'uniform float a;varying float f;void main(){gl_FragColor=vec4(vec3(.82,.86,1.1),.34*f*a);}' })); this.rainM.frustumCulled = false; this.rainM.renderOrder = 8; this.rainM.visible = false; G.scene.add(this.rainM);
  },
};
const UP = new V3(.001, 1, .001).normalize();
