// 年越しカウントダウン：大みそかに中央繁華街へ大画面を出し、23:42から除夜の鐘、0時に花火。0時をまたいだ人に称号を渡す
// 時刻は limited.js の Clock（サーバーの時刻、日本時間）、年は newyear.js の NY で決めるので、毎年そのまま動く
const TOSHI = {
  // 大画面の置き場所。[x, y, z, 向き, 幅]。縦は幅の3/4
  SCR: [[-10, 22.4, -36.05, 0, 10], [-35.65, 21, 2.5, Math.PI / 2, 9.4], [35.65, 10.4, 0, -Math.PI / 2, 8.2], [-9.8, 9.6, 35.65, Math.PI, 8.4]],
  N: 12, RAY: 120, TXT: 900, // 花火の玉の数、1玉の光の筋、文字の花火の粒
  COL: [[1, .13, .06], [1, .55, .08], [.1, .45, 1], [1, .14, .45], [.14, 1, .24], [.45, .2, 1]],
};
const Toshi = {
  st: null, bell: 0, sec: -1, done: false, flash: 0, root: null, wait: .4, said: {},
  // 0時までの秒数。過ぎるとマイナス
  get left() { return (NY.open(NY.now.y) - Clock.now()) / 1000; },
  get eve() { const l = this.left; return l < 86400 && l > -NYD.days * 86400; }, // 大画面を出しておく間
  get dark() { const l = this.left; return l < 600 && l > -1200; }, // 花火がきれいに見えるよう、空を夜にしておく間
  get show() { const l = this.left; return l <= 0 && l > -125; }, // 花火の間
  get hold() { const l = this.left; return l < 30 && l > -125; }, // ほかのお知らせを待たせる間
  // 撃ち合いの最中は、数字を小さくして前をふさがない
  get hot() { return G.state === 'play' && (!!Roam.fight || !$('bossbar').hidden || !Roam.on || G.enemies.some(e => e.alive && !e.calm && e.see) || Race.on); },

  // ---- 0.1秒ごと。どの画面にいても動く ----
  tick() {
    if (document.hidden || !Hunter.s || !G.up) return; const l = this.left, y = NY.now.y, st = Life.s.stat, e = $('toshi'); if (l > 1200 || l < -1900) { if (!e.hidden) e.hidden = true; return; }
    // 0時の前後に開いていた人へ称号。直前に読み込み直しても数えられるように、セーブに書いておく
    if (l > 0 && l < 600 && st.toshiw !== y) { st.toshiw = y; Hunter.save(); } let got = false; if (l <= 0 && l > -1800 && st.toshiw === y && st.toshiy !== y) { st.toshiy = y; got = true; }
    this.toll(l); const s = Math.ceil(l); if (l > 0 && s !== this.sec) { this.sec = s; this.count(s, e); } if (l <= 0) { if (this.sec > 0 && l > -3) this.open(y, got, e); this.sec = 0; if (l < -8 && !e.hidden) e.hidden = true; } if (got) { Life.stat('toshi'); Hunter.save(); }
    this.say(l);
  },
  count(s, e) {
    const big = s <= 10 && !this.hot, on = s <= 600 && (s <= 60 || (G.state === 'play' && $('bossbar').hidden && !Link.cur)); e.hidden = !on; if (s === 95) Clock.sync(); if (!on) return; e.className = big ? 'tsB' : s <= 10 ? 'tsL' : '';
    e.innerHTML = big ? `<b class="num n${s % 2}" data-n="${s}">${s}</b>` : `<p><small>年越しまで</small><b class="num">${s > 60 ? mmss(s) : s}</b></p>`; if (s <= 10) Sound.play('tdaiko', { vol: this.hot ? .4 : .8, rate: s <= 3 ? 1.12 : 1 });
  },
  open(y, got, e) {
    const hot = this.hot, t = got ? '<em>称号「百八つめの夜」を手に入れた</em>' : ''; this.flash = 1; e.className = hot ? 'tsL' : 'tsN'; e.hidden = false;
    e.innerHTML = hot ? `<p><b>あけましておめでとう</b><b class="num">${y}</b></p>` : `${NYUI.flakes(G.opt.fxs && !Lite.on ? 34 : 10)}<div><i class="num">${y}</i><b><span>謹</span><span>賀</span><span>新</span><span>年</span></b><p>あけましておめでとうございます</p>${t}</div>`; Sound.play('grand', { vol: hot ? .4 : .8, delay: .15 });
  },
  // 除夜の鐘。10秒に1打、0時ちょうどが百八つめ。神社に近いほど大きい
  toll(l) {
    if (Sound.ctx && !Sound.buf.bonsho) this.make(); const k = clamp(Math.floor(108 - l / 10 + .001), 0, 108); if (k === this.bell) return; const was = this.bell; this.bell = k; if (!k || was > k || l < -3 || !Roam.on && l > 60) return;
    const P = G.player.p, d = Math.hypot(P.x - SHRINE.x, P.z - 60), play = G.state === 'play'; if (!play && l > 60) return; Sound.play('bonsho', { vol: k === 108 ? .95 : Math.max(l <= 60 ? .4 : 0, lerp(.7, .16, clamp(d / 130, 0, 1)) * (this.hot || City.here ? .6 : 1)) });
  },
  make() {
    const T = 6.2832; Sound.gen('bonsho', 7, () => { let n = 0; const F = [[116, 1, .42], [118.2, .7, .5], [233, .55, .8], [311, .42, 1.1], [402, .22, 1.7], [548, .16, 2.6], [760, .1, 4]]; return t => { let s = 0; for (const [f, g, d] of F) s += Math.sin(t * f * T) * g * Math.exp(-t * d); n += .2 * (Math.random() * 2 - 1 - n); return Math.tanh((s * .5 + n * 1.6 * Math.exp(-t * 34)) * Math.min(1, t * 260)) * .8; }; });
    Sound.gen('tdaiko', .8, sr => { let p = 0, l = 0; return t => { p += T * (62 + 74 * Math.exp(-t * 26)) / sr; l += .3 * (Math.random() * 2 - 1 - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 5.5) * 1.5 + l * Math.exp(-t * 60) * 1.6) * .85; }; });
  },
  // ミナトの無線。友達にも同じ時刻に出るので、送らずに自分の画面だけに出す
  say(l) {
    const S = [[600, 540, 'smile', '年越しまで、あと十分。中央の大画面、もう秒読みが始まってますよ。'], [60, 20, 'surprise', 'あと一分！　手を止めて、空を見ててください。'], [-9, -60, 'smile', 'あけましておめでとうございます！　今年も、よろしくお願いしますね。']]; if (G.state !== 'play' || !Roam.on) return;
    for (const [a, b, mood, text] of S) if (l <= a && l > b && !this.said[a]) { this.said[a] = 1; const o = { who: 'minato', pr: 1, mood, text }; Radio.cur ? Radio.q.push(o) : Radio.start(o); }
  },

  // ---- 街の大画面と花火。大みそかになってから組み立て、正月が終わったら片づける ----
  build() {
    const g = this.root = new THREE.Group(), b = new Builder(), k = Lite.on ? .6 : 1, c = this.cv = document.createElement('canvas'); c.width = 640 * k; c.height = 480 * k; const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 4; this.key = ''; const s = new Sheet(t);
    for (const [x, y, z, ry, w] of TOSHI.SCR) { const h = w * .75, D = xf(x, y, z, 0, ry), Q = (m, q, c, ...p) => b.add(m, q, D.clone().multiply(xf(...p)), c); Q('metal', Box(w + .7, h + .7, .44), 0x15121c, 0, 0, -.06); for (const e of [-1, 1]) { Q('lit', Box(w + .5, .16, .08), 0xffc860, 0, e * (h / 2 + .17), .17); Q('lit', Box(.16, h + .5, .08), 0xffc860, e * (w / 2 + .17), 0, .17); Q('metal', Box(.3, .5, .6), 0x2a2634, e * w * .32, -h / 2 - .5, -.1); } s.put(w, h, D.clone().multiply(xf(0, 0, .19)), [0, 0, 1, 1]); }
    this.scr = new THREE.Group(); this.sm = s.mesh(1.2); this.sm.material.fog = false; this.scr.add(b.group(World.mats, 1), this.sm); Matsuri.fix(this.scr); g.add(this.scr); this.fires(g); G.scene.add(g);
  },
  drop() { this.root.traverse(o => { o.geometry?.dispose(); if (o.material && !Object.values(World.mats).includes(o.material)) o.material.dispose(); }); this.tex.dispose(); this.root.removeFromParent(); this.root = this.fire = this.tex = this.cv = null; },
  // 大画面の絵。数字が変わったときだけ描く
  paint(l) {
    const s = Math.ceil(l), y = NY.now.y, key = l > 0 ? s : 'new'; if (key === this.key) return; this.key = key; const g = this.cv.getContext('2d'), k = this.cv.width / 640, W = 640, H = 480, N = 'italic 800', F = '"Barlow Condensed","Zen Kaku Gothic New",sans-serif', J = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif'; g.setTransform(k, 0, 0, k, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    const ink = (t, x, q, f, c, w) => { g.font = f; g.fillStyle = c; g.fillText(t, x, q, w); }, gold = (a, b) => { const q = g.createLinearGradient(0, a, 0, b); [[0, '#fff6cc'], [.42, '#f6c64e'], [.52, '#fff0b0'], [1, '#c8841e']].forEach(([u, v]) => q.addColorStop(u, v)); return q; }, bg = (a, b, w) => { const q = g.createRadialGradient(320, 220, 30, 320, 240, 430); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = w; g.lineWidth = 2; for (let j = 0; j < 14; j++) for (let i = -1; i < 9; i++) for (const r of [40, 27, 14]) { g.beginPath(); g.arc(i * 80 + (j % 2) * 40, 40 + j * 40, r, Math.PI, 0); g.stroke(); } }, rays = (c, n = 24) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, w = 3.1416 / n; g.beginPath(); g.moveTo(320, 240); g.lineTo(320 + Math.cos(a) * 500, 240 + Math.sin(a) * 500); g.lineTo(320 + Math.cos(a + w) * 500, 240 + Math.sin(a + w) * 500); g.fill(); } };
    if (l <= 0) { bg('#e8301e', '#8e0c14', 'rgba(255,206,110,.28)'); g.fillStyle = gold(70, 330); g.beginPath(); g.arc(320, 196, 158, 0, 7); g.fill(); ink('謹賀', 320, 124, `900 124px ${MINCHO}`, '#a80f16'); ink('新年', 320, 256, `900 124px ${MINCHO}`, '#a80f16'); ink(String(y), 320, 408, `${N} 118px ${F}`, '#fff'); ink(`${etoOf(y)}年`, 540, 420, `900 40px ${MINCHO}`, '#ffe08a'); ink('HAPPY', 104, 408, `${N} 44px ${F}`, '#ffe08a'); }
    else if (s <= 10) { const o = s % 2; bg(o ? '#ffd45a' : '#e8301e', o ? '#f0982a' : '#8e0c14', 'rgba(0,0,0,0)'); rays(o ? 'rgba(255,255,255,.35)' : 'rgba(255,150,60,.28)'); g.lineJoin = 'round'; g.font = `${N} 430px ${F}`; g.lineWidth = 26; g.strokeStyle = o ? '#8e0c14' : '#3a0408'; g.strokeText(String(s), 306, 262, 560); g.fillStyle = '#fff'; g.fillText(String(s), 306, 262, 560); }
    else {
      bg('#3a1a6e', '#0c0720', 'rgba(255,206,110,.13)'); ink('年越しカウントダウン', 320, 60, `900 60px ${J}`, gold(28, 92), 600);
      if (s <= 60) { g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(320, 262, 150, 0, 7); g.stroke(); g.strokeStyle = '#ffc83c'; g.beginPath(); g.arc(320, 262, 150, -1.5708, -1.5708 + s / 60 * 6.2832); g.stroke(); ink(String(s), 312, 272, `${N} 236px ${F}`, '#fff'); }
      else { const h = s / 3600 | 0, m = String((s / 60 | 0) % 60), q = String(s % 60).padStart(2, '0'); ink(h ? `${h}:${m.padStart(2, '0')}:${q}` : `${m}:${q}`, 310, 226, `${N} ${h ? 230 : 270}px ${F}`, '#fff', 610); ink(this.bell ? `除夜の鐘　${this.bell}打目` : '0時に花火が上がります', 320, 366, `900 42px ${J}`, '#ffd98a'); }
      ink(`${y - 1}`, 150, 440, `${N} 66px ${F}`, '#a99ad0'); ink(String(y), 490, 440, `${N} 78px ${F}`, '#ffd45a'); g.fillStyle = '#eebb42'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(270 + i * 36, 422); g.lineTo(292 + i * 36, 440); g.lineTo(270 + i * 36, 458); g.fill(); }
    }
    this.tex.needsUpdate = true;
  },

  // ---- 花火。粒の動きはすべてGPUで計算する。P: 位置と経過、Q: 大きさ、上がる秒数、種類、くせ ----
  // 種類: 0 菊（尾を引く）、1 牡丹（二色）、2 しだれ柳（金）、3 土星の輪、4 文字
  fires(g) {
    const { N, RAY, TXT } = TOSHI, n = N * RAY * 3 + TXT, D = new Float32Array(n * 3), A = new Float32Array(n * 4), geo = new THREE.BufferGeometry(); let o = 0; const r = seeded(2027);
    for (let i = 0; i < N; i++) for (let k = 0; k < RAY; k++) { const u = r() * 2 - 1, a = r() * 6.2832, w = Math.sqrt(1 - u * u), z = r(); for (let j = 0; j < 3; j++, o++) { D.set([Math.cos(a) * w, u, Math.sin(a) * w], o * 3); A.set([i, j, k, z], o * 4); } }
    this.txt = o; for (let k = 0; k < TXT; k++, o++) A.set([N, 0, k, r()], o * 4); const at = this.dir = new THREE.BufferAttribute(D, 3); geo.setAttribute('position', at); geo.setAttribute('a', new THREE.BufferAttribute(A, 4)); const v4 = () => Array.from({ length: N + 1 }, () => new THREE.Vector4(0, 0, 0, -1)), v3 = () => Array.from({ length: N + 1 }, () => new V3());
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { P: { value: v4() }, Q: { value: v4() }, C1: { value: v3() }, C2: { value: v3() }, R: { value: new V3(1, 0, 0) }, px: { value: 400 } },
      vertexShader: `attribute vec4 a;uniform vec4 P[${N + 1}],Q[${N + 1}];uniform vec3 C1[${N + 1}],C2[${N + 1}],R;uniform float px;varying vec3 vC;
void main(){int i=int(a.x+.5);vec4 q=Q[i];float t=P[i].w,b=t-q.y,l=0.,s=1.;vec3 c=P[i].xyz,p=c,d=position;
if(t>=0.&&b<0.){float w=a.z*3.+a.y;if(w<26.){float u=clamp(t/q.y-w*.007,0.,1.);p.y=c.y*(1.-(1.-u)*(1.-u));p.x+=sin(w*2.+t*14.)*.12;l=(1.-w/26.)*step(.001,u);s=.7;}vC=vec3(2.4,1.5,.7)*l;}
else if(t>=0.){float ty=q.z,L=ty>3.5?4.6:ty>1.5&&ty<2.5?4.4:2.7,k=ty>1.5&&ty<2.5?1.5:2.5;b-=a.y*(ty>1.5&&ty<2.5?.16:.06);if(b>0.){float e=1.-exp(-b*k),R0=q.x,f=clamp(1.-b/L,0.,1.);
if(ty>3.5){e=1.-exp(-b*4.2);p=c+(R*d.x+vec3(0.,1.,0.)*d.y)*R0*e;p.y-=max(0.,b-2.8)*max(0.,b-2.8)*1.6;p+=vec3(sin(a.w*90.+b*3.),cos(a.w*70.+b*4.),0.)*.12;}
else{if(ty>2.5){if(a.z<78.){float g=a.z/78.*6.2832;d=normalize(vec3(cos(g),sin(g)*.32+cos(g)*.25,sin(g)));}else d*=.46;}else if(ty>.5&&ty<1.5&&mod(a.z,3.)<1.)d*=.5;
p=c+d*R0*(.93+.14*a.w)*e;p.y-=b*b*(ty>1.5&&ty<2.5?1.9:1.1);}
float tw=b>L*.5?step(.4,fract(sin(a.z*12.9+floor(b*16.)*7.3)*437.5)):1.;l=pow(f,1.3)*mix(1.,tw,.8)*(1.-a.y*.33);
vec3 k1=ty>2.5&&ty<3.5?(a.z<78.?C2[i]:C1[i]):mod(a.z,3.)<1.?C2[i]:C1[i];vC=mix(k1,vec3(1.),exp(-b*7.)*.7)*l*(2.6+4.*exp(-b*9.));s=(1.-a.y*.24)*(ty>3.5?.8:1.);}else vC=vec3(0.);}
else vC=vec3(0.);
vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=l>.004?projectionMatrix*v:vec4(2.,2.,2.,1.);gl_PointSize=clamp(2.7*s*px/max(1.,-v.z),1.5,40.);}`,
      fragmentShader: 'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.,k=clamp(1.-d,0.,1.);gl_FragColor=vec4(vC*(k*k+smoothstep(.55,.2,d)*.8),1.);}' });
    const q = this.fire = new THREE.Points(geo, m); q.frustumCulled = false; q.renderOrder = 4; q.matrixAutoUpdate = false; g.add(q); this.shell = Array.from({ length: N + 1 }, () => ({ t: -1 }));
  },
  // 文字の花火の形。向かって読めるように、横はカメラの右へ取る
  word(t) {
    if (this.wd === t) return; this.wd = t; const c = document.createElement('canvas'), w = c.width = 220, h = c.height = 90, g = c.getContext('2d', { willReadFrequently: true }); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px "Barlow Condensed","Arial Narrow",sans-serif'; g.fillStyle = '#fff'; g.fillText(t, w / 2, h / 2 + 4, w - 8); const d = g.getImageData(0, 0, w, h).data, L = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) L.push([x, y]);
    const A = this.dir.array; for (let k = 0; k < TOSHI.TXT; k++) { const [x, y] = L[(k * 0.6180339 % 1) * L.length | 0]; A.set([(x + Math.random() - w / 2) / w * 2, (h / 2 - y - Math.random()) / w * 2, 0], (this.txt + k) * 3); } this.dir.needsUpdate = true;
  },
  // 見ている方の、建物に隠れない空を選んで上げる
  launch(i, p, type) {
    const s = this.shell[i], U = this.fire.material.uniforms, C = G.camera.position, e = G.camera.matrixWorld.elements, h = Math.atan2(-e[10], -e[8]), txt = type === 4, P = U.P.value[i], V = new V3(); s.t = 0; let best = -1;
    for (let n = 0; n < 12; n++) { const a = h + rand(-1, 1) * (txt ? n * .07 : .75), D = txt ? 125 : rand(95, 150), y = txt ? 52 + n * 3 : rand(40, 80), x = p.x + Math.cos(a) * D, z = p.z + Math.sin(a) * D, W = txt ? 24 : 9, ax = -Math.sin(a) * W, az = Math.cos(a) * W; let k = 0; for (const u of [-1, 0, 1]) if (World.los(C, V.set(x + ax * u, y - (txt ? 9 : 5), z + az * u))) k++; if (k > best) { best = k; s.x = x; s.y = y; s.z = z; } if (k === 3) break; }
    P.set(s.x, s.y, s.z, 0); s.up = txt ? 1.2 : rand(1, 1.5); U.Q.value[i].set(txt ? 28 : type === 2 ? rand(26, 34) : rand(22, 36), s.up, type, Math.random()); const c = txt || type === 2 ? [1, .5, .08] : pick(TOSHI.COL), c2 = txt ? [1, .72, .3] : type === 2 ? [1, .66, .2] : pick(TOSHI.COL); U.C1.value[i].set(...c); U.C2.value[i].set(...c2); s.life = s.up + (txt ? 4.6 : type === 2 ? 4.8 : 2.9); s.c = c; if (txt) { const dx = s.x - C.x, dz = s.z - C.z, l = Math.hypot(dx, dz) || 1; U.R.value.set(-dz / l, 0, dx / l); }
  },
  sky(dt, p) {
    const l = this.left, U = this.fire.material.uniforms, out = !City.here && p.y > -1 && !inFugyo(p.x) && !Fz.key && Term.fl == null && !Coop.place && !Kura.on; this.flash = Math.max(0, this.flash - dt * 2.6);
    if (this.show) {
      if (out && this.w0 !== NY.now.y && l < -5.5 && l > -30) { this.w0 = NY.now.y; this.word(String(NY.now.y)); this.launch(TOSHI.N, p, 4); this.w1 = 0; } if (out && !this.w1 && l < -96) { this.w1 = 1; this.word(String(NY.now.y)); this.launch(TOSHI.N, p, 4); } // 0時と、しめくくりに、年の数字。読める間は、ほかの花火を待たせる
      const T = this.shell[TOSHI.N], word = T.t >= 0 && T.t < 3.2; if ((this.wait -= dt) < 0 && l > -118 && !word) { const end = l < -92 || l > -14; this.wait = Lite.on ? rand(.7, 1.3) : end ? rand(.16, .42) : rand(.4, 1); const i = this.shell.findIndex((s, i) => i < (Lite.on ? 4 : TOSHI.N) && s.t < 0); if (i >= 0 && out) this.launch(i, p, l < -112 ? 2 : pick([0, 0, 1, 1, 2, 3])); }
    }
    let on = false; this.shell.forEach((s, i) => { if (s.t < 0) return; const was = s.t; s.t += dt; if (was < s.up && s.t >= s.up) { this.flash = Math.min(1.2, this.flash + (out ? .5 : 0)); Sound.play('hanabi', { vol: (out ? .55 : .2) * clamp(1.5 - Math.hypot(s.x - p.x, s.z - p.z) / 200, .4, 1), delay: .18 }); } if (s.t > s.life) s.t = -1; else on = true; U.P.value[i].w = s.t; }); this.fire.visible = on && out || this.warm-- > 0; U.px.value = Post.rt.height * .5 * G.camera.projectionMatrix.elements[5];
  },
  world(dt, p) {
    if (!Hunter.s) return; const e = this.eve; if (!e) { if (this.root) this.drop(); return; } if (!this.root) { if (!Matsuri.on) return; this.build(); this.warm = 3; } const l = this.left, d = Math.hypot(p.x - 3, p.z + 3); if (this.scr.visible = d < (Gfx.lite ? 75 : 170)) this.paint(l); this.sky(dt, p);
    if ((this.eT = (this.eT || 0) - dt) < 0) { this.eT = 1; if (this.dark && Roam.on && (Env.time !== Life.look() || Env.weather !== 'clear')) Env.set(Life.look(), 'clear'); if (l > 0 && l < 21600 && Life.s.stat.toshin !== NY.now.y && G.state === 'play') { Life.s.stat.toshin = NY.now.y; Link.note('news', '今夜0時、年越しカウントダウン', '中央繁華街の大画面で秒読み。0時をまたぐと称号がもらえます', { k: 'ny', one: 1 }); Hunter.save(); } }
  },
};
FEATS.push({ id: 'toshi', g: 'town', r: 3, name: '百八つめの夜', text: '年越しの0時をまたいで遊ぶ（大みそかの23時50分から、元日の0時まで）', k: 'toshi', n: 1 });
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  { const e = document.createElement('div'); e.id = 'toshi'; e.hidden = true; e.setAttribute('role', 'status'); $('app').append(e); }
  wrap(City, 'tickPlaces', (g, dt, p) => { g(dt, p); Toshi.world(dt, p); });
  wrap(Life, 'look', g => { const t = g(); return Toshi.dark ? 'late' : t; });
  wrap(Env, 'near', g => !Toshi.dark && g());
  wrap(Env, 'set', (g, t, w, ...a) => g(t, w && Toshi.dark && Roam.on ? 'clear' : w, ...a));
  wrap(Env, 'tick', (g, dt, p) => { g(dt, p); if (Toshi.flash > .01) G.hemi.intensity += Toshi.flash * .8; }); // 花火の明かりが街を照らす
  wrap(Link, 'calm', g => !Toshi.hold && g()); // 秒読みと花火の間は、ログインボーナスや通知を待たせる
  setInterval(() => { try { Toshi.tick(); } catch (e) { console.warn(e); } }, 100);
}
