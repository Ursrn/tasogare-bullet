// 砂煙・煙・火花・弾痕・薬莢・破片
// 絵のうち、濃さが lev を超える所だけを囲む八角形の表。透明な余白を塗らずに済むので、煙が重なっても軽い（見える絵は同じ）
// d: 濃さ（0-255）を返す関数 (x,y)、n: コマの1辺、cells: コマの数、levs: 濃さの段
function hulls(d, n, cells, levs) {
  const D = new Float32Array(8 * cells * levs.length * 4), r = Math.SQRT1_2, X = [1, r, 0, -r, -1, -r, 0, r], Y = [0, r, 1, r, 0, -r, -1, -r], T = Math.tan(Math.PI / 8);
  for (let c = 0; c < cells; c++) {
    const S = levs.map(() => new Float32Array(8).fill(-9)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = d(c, x, y) / 255; for (let l = levs.length - 1; l >= 0; l--) if (a > levs[l]) { const u = (x + .5) / n - .5, v = (y + .5) / n - .5, s = S[l]; for (let k = 0; k < 8; k++) { const q = u * X[k] + v * Y[k]; if (q > s[k]) s[k] = q; } break; } }
    for (let l = levs.length - 2; l >= 0; l--) for (let k = 0; k < 8; k++) S[l][k] = Math.max(S[l][k], S[l + 1][k]); // 薄い段は、濃い段を含む
    for (let l = 0; l < levs.length; l++) for (let k = 0; k < 8; k++) { const j = (k + 1) & 7, i = ((c * levs.length + l) * 8 + k) * 4, a = S[l][k] < -1 ? 0 : S[l][k] + 1.5 / n, b = S[l][j] < -1 ? 0 : S[l][j] + 1.5 / n, e = (b - a * r) / r; D[i] = X[k] * a - Y[k] * e; D[i + 1] = Y[k] * a + X[k] * e; D[i + 2] = X[k] - Y[k] * T; D[i + 3] = Y[k] + X[k] * T; } // となり合う2辺の交点と、縁を外へ広げる向き
  }
  const t = new THREE.DataTexture(D, 8, cells * levs.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
}
// 八角形の板。頂点の番号 position.z から表を引く。小さく写るときは絵の縁がにじむので、元の四角のまま描く
const HULL = { P: new Float32Array([.5, -.5, 0, .5, .5, 1, .5, .5, 2, -.5, .5, 3, -.5, .5, 4, -.5, -.5, 5, -.5, -.5, 6, .5, -.5, 7]), I: [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7], glsl: 'uniform highp sampler2D hull;vec2 hullP(float row,float px){vec4 h=texelFetch(hull,ivec2(int(position.z+.5),int(row+.5)),0);return px<48.?position.xy:h.xy+h.zw*4./px;}\n' };
class Puffs {
  constructor(max, tex, add) {
    this.max = max; this.a = []; this.add = add;
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(HULL.P, 3)); g.setIndex(HULL.I);
    const at = (n, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
    if (!add) { const d = tex.image.data, w = tex.image.width, h = w / 2; tex.hull = hulls((c, x, y) => d[((y + (c >> 1) * h) * w + x + (c & 1) * h) * 4 + 3], h, 4, Array.from({ length: 24 }, (_, i) => i / 24 * .92)); }
    this.p = at('iPos', 4); this.c = at('iCol', 4); this.m = at('iMisc', 2);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: { map: { value: tex }, hull: { value: tex.hull || null }, sun: { value: new V3() }, fogC: { value: new THREE.Color() }, fogD: { value: .01 } },
      vertexShader: `attribute vec4 iPos,iCol;attribute vec2 iMisc;varying vec2 vU,vQ;varying vec4 vC;varying float vD;${add ? '' : HULL.glsl}
      void main(){vec4 v=viewMatrix*vec4(iPos.xyz,1.);vD=-v.z;vC=iCol;
      ${add ? 'vec2 p=position.xy;' : `if(vD<.9){gl_Position=vec4(2.,2.,2.,1.);return;} // 近すぎて透明になる煙は描かない
      vec2 p=hullP(iMisc.y*24.+min(23.,floor((1.-clamp(iCol.a*1.15,0.,1.))*24.)),iPos.w*projectionMatrix[1][1]/vD*300.);`}
      float c=cos(iMisc.x),s=sin(iMisc.x);vQ=p;vec2 q=mat2(c,s,-s,c)*p;v.xy+=q*iPos.w;vQ=q;
      vU=p+.5;${add ? '' : 'vU=vU*.5+vec2(mod(iMisc.y,2.),floor(iMisc.y/2.))*.5;'}gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform sampler2D map;uniform vec3 sun,fogC;uniform float fogD;varying vec2 vU,vQ;varying vec4 vC;varying float vD;
      void main(){vec4 t=texture2D(map,vU);float a=t.a*vC.a;${add ? 'vec3 col=vC.rgb*exp(-fogD*fogD*vD*vD);' : `float cut=(1.-clamp(vC.a*1.15,0.,1.))*.92;a=smoothstep(cut,cut+.07,t.a)*min(1.,vC.a*1.3+.3)*smoothstep(.9,3.2,vD);float l=dot(vQ,sun.xy)*.9+(t.r-.6)*.7;vec3 col=vC.rgb*(l>.12?1.35:l>-.16?.98:.66);col=mix(col*vec3(.62,.5,.78),col,smoothstep(cut+.07,cut+.16,t.a));col=mix(fogC,col,exp(-fogD*fogD*vD*vD));`}
      if(a<.004)discard;gl_FragColor=vec4(col,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = add ? 6 : 5;
  }
  emit(o) { if (this.a.length >= this.max) this.a.shift(); o.t = 0; o.rot = rand(6.28); o.vr = rand(-.5, .5); o.tex = rand(4) | 0; this.a.push(o); }
  update(dt, wind) {
    const a = this.a, P = this.p.array, C = this.c.array, M = this.m.array; let n = 0;
    for (let i = 0; i < a.length; i++) {
      const o = a[i]; o.t += dt; if (o.t >= o.life) continue; a[n] = o;
      const d = Math.exp(-(o.drag ?? 2) * dt), w = o.wind ?? 1; o.vx = (o.vx - wind.x * w) * d + wind.x * w; o.vz = (o.vz - wind.z * w) * d + wind.z * w; o.vy = o.vy * d - (o.g || 0) * dt;
      o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rot += o.vr * dt;
      const k = o.t / o.life, s = lerp(o.s0, o.s1, 1 - Math.pow(1 - k, 2.4)); if (!this.add && o.y < s * .28) o.y = s * .28;
      P[n * 4] = o.x; P[n * 4 + 1] = o.y; P[n * 4 + 2] = o.z; P[n * 4 + 3] = s; C[n * 4] = o.r; C[n * 4 + 1] = o.gC; C[n * 4 + 2] = o.b; C[n * 4 + 3] = o.a * Math.min(1, o.t * (o.fin || 14)) * Math.pow(1 - k, 1.4); M[n * 2] = o.rot; M[n * 2 + 1] = o.tex; n++;
    }
    a.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; this.p.needsUpdate = this.c.needsUpdate = this.m.needsUpdate = true;
  }
}
// 曳光弾と火花：進行方向に伸びる光の線
class Streaks {
  constructor(max) {
    this.max = max; this.a = []; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.A = at('iA', 3); this.B = at('iB', 3); this.C = at('iC', 4);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 iA,iB;attribute vec4 iC;varying vec3 vC;varying vec2 q;void main(){vec4 a=viewMatrix*vec4(iA,1.),b=viewMatrix*vec4(iB,1.);vec3 d=b.xyz-a.xyz;vec4 p=mix(a,b,position.x);vec3 s=normalize(cross(d,p.xyz)+vec3(1e-6));p.xyz+=s*position.y*max(min(iC.w,.004-p.z*.005),-p.z*.0011);vC=iC.rgb;q=position.xy;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 vC;varying vec2 q;void main(){float y=abs(q.y),k=max(vC.r,max(vC.g,vC.b));gl_FragColor=vec4((y<.38?vec3(k*.75)+vC*.4:vC)*step(y,min(1.,q.x*1.6+.1))*min(1.,q.x*2.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7;
  }
  tracer(from, to, col = [1, 2.6, 5]) { this.push({ k: 2, a: from.clone(), b: to.clone(), t: 0, life: .13, col: col.map(v => v * .5), w: .022 }); const d = to.clone().sub(from), L = d.length(); d.divideScalar(L || 1); this.push({ k: 0, o: from.clone(), d, L, s: 0, v: 230, len: 11, col, w: .034 }); }
  spark(p, v, life, col) { this.push({ k: 1, x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, t: 0, life, col, w: .011 }); }
  push(o) { if (this.a.length >= this.max) this.a.shift(); this.a.push(o); }
  update(dt) {
    let n = 0; const A = this.A.array, B = this.B.array, C = this.C.array;
    for (const o of this.a) {
      let f = 1; const i = n * 3;
      if (o.k === 0) { o.s += o.v * dt; if (o.s - o.len > o.L) continue; const e = Math.min(o.s, o.L), s = Math.max(0, o.s - o.len); for (let j = 0; j < 3; j++) { const c = 'xyz'[j]; A[i + j] = o.o[c] + o.d[c] * s; B[i + j] = o.o[c] + o.d[c] * e; } }
      else if (o.k === 2) { o.t += dt; if (o.t > o.life) continue; f = 1 - o.t / o.life; for (let j = 0; j < 3; j++) { const c = 'xyz'[j]; A[i + j] = o.a[c]; B[i + j] = o.b[c]; } }
      else { o.t += dt; if (o.t > o.life) continue; o.vy -= 9.8 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < .01) { o.y = .01; o.vy *= -.4; } f = 1 - o.t / o.life; A[i] = o.x - o.vx * .022; A[i + 1] = o.y - o.vy * .022; A[i + 2] = o.z - o.vz * .022; B[i] = o.x; B[i + 1] = o.y; B[i + 2] = o.z; }
      C[n * 4] = o.col[0] * f; C[n * 4 + 1] = o.col[1] * f; C[n * 4 + 2] = o.col[2] * f; C[n * 4 + 3] = o.k === 2 ? o.w * f : o.w; this.a[n++] = o;
    }
    this.a.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; this.A.needsUpdate = this.B.needsUpdate = this.C.needsUpdate = true;
  }
}
// 転がる小物（薬莢・破片）
class Bits {
  constructor(geo, mat, max, r) { this.m = new THREE.InstancedMesh(geo, mat, max); this.m.frustumCulled = false; this.m.castShadow = true; this.max = max; this.i = 0; this.r = r; this.a = Array.from({ length: max }, () => ({ t: 99, life: 0, p: new V3(0, -9, 0), v: new V3(), q: new THREE.Quaternion(), w: new V3(), s: 0 })); this.M = new THREE.Matrix4(); this.sc = new V3(); this.dq = new THREE.Quaternion(); for (let i = 0; i < max; i++) { this.m.setColorAt(i, new THREE.Color(1, 1, 1)); this.m.setMatrixAt(i, xf(0, -9, 0, 0, 0, 0, 0)); } }
  add(p, v, s, life, col, snd) { const i = this.i = (this.i + 1) % this.max, o = this.a[i]; o.t = 0; o.life = life; o.p.copy(p); o.v.copy(v); o.s = s; o.snd = snd; o.rest = false; o.q.setFromEuler(new THREE.Euler(rand(6), rand(6), rand(6))); o.w.set(rand(-18, 18), rand(-18, 18), rand(-18, 18)); this.m.setColorAt(i, new THREE.Color(col)); this.m.instanceColor.needsUpdate = true; }
  update(dt) {
    let on = false; for (let i = 0; i < this.max; i++) {
      const o = this.a[i]; if (o.t > o.life + .5) continue; on = true; o.t += dt; const s = o.t > o.life ? 0 : o.s * Math.min(1, (o.life - o.t) * 2);
      if (!o.rest) {
        o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const f = World.floor(o.p.x, o.p.z, o.p.y + .05), r = this.r * o.s;
        if (o.p.y < f + r) { o.p.y = f + r; if (o.snd && o.v.y < -.8) { Sound.play(o.snd, { vol: .35 * Math.min(1, -o.v.y / 3), pos: o.p, ref: 2 }); if (o.v.y > -1.6) o.snd = null; } o.v.y *= -.36; o.v.x *= .55; o.v.z *= .55; o.w.multiplyScalar(.5); if (Math.abs(o.v.y) < .25) { o.rest = true; const e = new THREE.Euler().setFromQuaternion(o.q); o.q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, e.y)); } }
        const l = o.w.length(); if (l > .1) o.q.premultiply(this.dq.setFromAxisAngle(this.sc.copy(o.w).divideScalar(l), l * dt));
      }
      this.m.setMatrixAt(i, this.M.compose(o.p, o.q, this.sc.setScalar(s)));
    }
    this.m.visible = on; if (on) this.m.instanceMatrix.needsUpdate = true; // ひとつも出ていなければ描かない
  }
}
const SURF = { sand: [.50, .42, .58], plaster: [.74, .66, .80], concrete: [.66, .58, .72], wood: [.40, .30, .22], metal: [.28, .26, .29], cloth: [.36, .30, .30] };
const FX = {
  init(scene, sunDir) {
    this.sunDir = sunDir; this.wind = new V3(1.1, 0, .5); this.gust = 0;
    this.dust = new Puffs(420, Tex.puff(), false); this.glow = new Puffs(40, Tex.glow(), true); this.streak = new Streaks(360); this.pops = new Pops(150); scene.add(this.pops.mesh); this.initPetals(scene);
    this.shells = new Bits(Cyl(.0048, .0048, .03, 8), new THREE.MeshStandardMaterial({ metalness: .7, roughness: .35 }), 48, .0048);
    const rk = new THREE.IcosahedronGeometry(1, 0); { const p = rk.attributes.position; for (let i = 0; i < p.count; i++) { const k = .7 + .45 * Math.abs(Math.sin(p.getX(i) * 9 + p.getY(i) * 5 + p.getZ(i) * 7)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .7, p.getZ(i) * k); } rk.computeVertexNormals(); }
    this.rock = rk; this.drops = new Bits(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ roughness: .12 }), 90, 1); this.chips = new Bits(rk, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 110, .5);
    const D = this.decN = 160; this.dec = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: Tex.hole(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 1 }), D); this.dec.frustumCulled = false; this.dec.receiveShadow = true; this.decI = 0; for (let i = 0; i < D; i++) this.dec.setMatrixAt(i, xf(0, -5, 0, 0, 0, 0, 0));
    const B = this.bloodN = 90; this.blood = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: Tex.splat(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, roughness: .5 }), B); this.blood.frustumCulled = false; this.blood.receiveShadow = true; this.bloodI = 0; this.grow = []; for (let i = 0; i < B; i++) this.blood.setMatrixAt(i, xf(0, -5, 0, 0, 0, 0, 0)); scene.add(this.blood);
    this.light = new THREE.PointLight(0xffa850, 0, 16, 1.6); this.lightT = 0;
    scene.add(this.dust.mesh, this.glow.mesh, this.streak.mesh, this.shells.m, this.chips.m, this.drops.m, this.dec, this.light); this.drift = 0;
  },
  // 舞い続ける花びら
  initPetals(scene) { const n = this.petN = 80, g = new THREE.PlaneGeometry(.075, .05); this.pet = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffb0d0, side: THREE.DoubleSide }), n); this.pet.frustumCulled = false; this.petA = Array.from({ length: n }, () => ({ p: new V3(rand(-13, 13), rand(7), rand(-13, 13)), a: rand(6), b: rand(6), s: rand(.6, 1.3) })); scene.add(this.pet); },
  petals(dt, c) { this.pet.visible = !City.here?.light && !Env.rainM.visible && c.y > -.5; if (!this.pet.visible) return; const w = (v, m, r) => m + ((v - m + r) % (2 * r) + 2 * r) % (2 * r) - r, e = this._e ||= new THREE.Euler(), q = this._q ||= new THREE.Quaternion(), M = this._m ||= new THREE.Matrix4(), S = this._s ||= new V3(); this.petA.forEach((o, i) => { o.a += dt * 2.1; o.b += dt * 1.3; o.p.x = w(o.p.x + (this.wind.x * .7 + Math.sin(o.a) * .5) * dt, c.x, 13); o.p.z = w(o.p.z + (this.wind.z * .7 + Math.cos(o.b) * .5) * dt, c.z, 13); o.p.y -= dt * (.55 + Math.sin(o.a * 1.7) * .3); if (o.p.y < .03) o.p.y = rand(5, 7.5); this.pet.setMatrixAt(i, M.compose(o.p, q.setFromEuler(e.set(o.a, o.b, o.a * .7)), S.setScalar(o.s))); }); this.pet.instanceMatrix.needsUpdate = true; },
  flashLight(p, i, t, c) { if (c) { const m = Math.max(...c); this.light.color.setRGB(c[0] / m, c[1] / m, c[2] / m).lerp(this._w ||= new THREE.Color(1, .75, .5), .35); } else this.light.color.set(0xffa850); this.light.position.copy(p); this.light.intensity = this.li = i; this.lightT = this.lightM = t; },
  puff(x, y, z, c, o) { const k = c[0] > 1 ? 1.08 : 1.08 * (G.envL ?? 1); this.dust.emit({ x, y, z, vx: 0, vy: 0, vz: 0, r: c[0] * k, gC: c[1] * k, b: c[2] * k, ...o }); },
  decal(p, n, s) { const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), rand(6.28))); const i = this.decI = (this.decI + 1) % this.decN; this.dec.setMatrixAt(i, new THREE.Matrix4().compose(p.clone().addScaledVector(n, .006), q, new V3(s, s, s))); this.dec.instanceMatrix.needsUpdate = true; },
  impact(p, n, surf, big = 1, quiet) {
    const lit = World.ray(p.clone().addScaledVector(n, .05), this.sunDir, 40, true) ? .6 : 1, c = (SURF[surf] || SURF.sand).map(v => v * lit), sand = surf === 'sand', k = sand ? 1.35 : surf === 'metal' ? .5 : 1;
    // 吹き出す砂の柱 + その場に残る砂煙
    for (let i = 0; i < (sand ? 5 : 4); i++) { const s = rand(1.2, 4.6) * k * big, j = .55; this.puff(p.x + n.x * .05, p.y + n.y * .05, p.z + n.z * .05, c, { vx: (n.x + rand(-j, j)) * s, vy: (n.y + rand(-j, j)) * s + (sand ? .8 : .2), vz: (n.z + rand(-j, j)) * s, s0: .12 * big, s1: rand(.7, 1.5) * k * big, a: rand(.6, .9) * (surf === 'metal' ? .4 : 1), life: rand(.7, 1.7) * k, drag: 4.5, g: .5, wind: .5, fin: 40 }); }
    if (sand) this.puff(p.x, p.y + .15, p.z, c, { vy: 3.6 * big, s0: .16, s1: 1.9 * big, a: .8, life: 1.7, drag: 3, g: 1.5, wind: .4, fin: 40 });
    this.puff(p.x + n.x * .1, p.y + n.y * .1 + .05, p.z + n.z * .1, c, { vx: n.x * .3, vy: .22, vz: n.z * .3, s0: .4 * big, s1: 2.2 * k * big, a: .28, life: rand(2.4, 4.4), drag: 1, fin: 6 });
    for (let i = 0; i < (surf === 'metal' ? 0 : 4 * big); i++) this.chips.add(p, new V3((n.x + rand(-.7, .7)) * rand(1, 3.5), (n.y + rand(-.3, 1)) * rand(1, 3.8), (n.z + rand(-.7, .7)) * rand(1, 3.5)), rand(.008, .024) * big, rand(2, 5), new THREE.Color(c[0] * .8, c[1] * .8, c[2] * .8));
    if (surf === 'metal' || (surf !== 'wood' && Math.random() < .5)) { for (let i = 0; i < 9; i++) { const s = rand(2, 8); this.streak.spark(p, new V3((n.x + rand(-.8, .8)) * s, (n.y + rand(-.6, .9)) * s, (n.z + rand(-.8, .8)) * s), rand(.15, .5), [6, 3.4, 1.2]); } this.glow.emit({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, r: 3, gC: 1.8, b: .7, a: 1, s0: .22, s1: .05, life: .09, fin: 999 }); }
    if (!quiet) { const q = p.clone().addScaledVector(n, .12); this.pops.add(q, POP.star, rand(.55, .85) * big, .12, [1.6, 1.5, 1.3]); this.pops.add(q, POP.ring, 1.5 * big, .24, surf === 'metal' ? [1.6, 1.3, .7] : [1.3, 1.2, 1.5], { ring: 1 }); for (let i = 0; i < 4; i++) { const v = new V3((n.x + rand(-.8, .8)) * rand(2, 5), (n.y + rand(-.5, .9)) * rand(2, 5), (n.z + rand(-.8, .8)) * rand(2, 5)); this.streak.spark(p, v, rand(.15, .35), [5, 3.6, 1.6]); } }
    if (!quiet) { const s = { sand: 'stone', metal: 'ping', wood: 'woodhit', cloth: 'body' }[surf] || 'stone'; Sound.play(s, { vol: .55, pos: p, rev: .1 }); if (!sand && Math.random() < .16) Sound.play('rico', { vol: .5, pos: p, rev: .4, delay: .03 }); }
  },
  // ---- 血 ----
  stain(p, n, s, time = 0) {
    if (!G.opt.blood) return; const i = this.bloodI = (this.bloodI + 1) % this.bloodN, q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), n).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), rand(6.28))), at = p.clone().addScaledVector(n, .05 + rand(.006)); this.grow = this.grow.filter(g => g.i !== i);
    const o = { i, q, at, s, t: 0, time }; if (time) this.grow.push(o); this.setStain(o, time ? .05 : 1);
  },
  setStain(o, k) { const s = o.s * k; this.blood.setMatrixAt(o.i, new THREE.Matrix4().compose(o.at, o.q, new V3(s, s, s))); this.blood.instanceMatrix.needsUpdate = true; },
  // 命中と撃破の決めエフェクト
  strike(p, d, head, kill, m = 1) {
    const c = head ? [1.7, 1.45, .6] : [1.6, 1.25, 1.45], K = this.pops; K.add(p, head ? POP.star : POP.star2, (head ? 1.15 : .8) * (kill ? 1.5 : 1) * m, .15, c); K.add(p, POP.flare, (kill ? 3 : 1.7) * m, .16, [2, 1.9, 2.2], { rot: rand(-.5, .5) }); K.add(p, POP.ring, (kill ? 2.3 : 1.2) * m, .28, head ? [2, 1.5, .4] : [2, .5, 1], { ring: 1 });
    for (let i = 0; i < (kill ? 16 : 6); i++) this.streak.spark(p, new V3(d.x * 4 + rand(-6, 6), rand(-2, 7), d.z * 4 + rand(-6, 6)), rand(.18, .45), i % 2 ? [5, 1.1, 2.4] : [1.4, 3.4, 5]);
    if (kill) { for (let i = 0; i < 9; i++) K.add(p, POP.shard, rand(.2, .5), rand(.4, .8), i % 2 ? [1.8, .5, 1.1] : [.5, 1.5, 1.9], { v: new V3(rand(-4, 4), rand(1, 6), rand(-4, 4)), g: 10, vr: rand(-14, 14) }); this.flashLight(p, 22, .2); }
  },
  bleed(p, d, head, kill) {
    if (!G.opt.blood) { for (let k = 0; k < 3; k++) this.puff(p.x, p.y, p.z, [.42, .38, .4], { vx: -d.x * rand(2), vy: rand(.2, 1), vz: -d.z * rand(2), s0: .06, s1: rand(.3, .6), a: .45, life: rand(.4, .8), drag: 4, fin: 40 }); return; }
    const big = (head ? 1.6 : 1) * (kill ? 1.25 : 1), c = [.15, .003, .006];
    for (let i = 0; i < 5 * big; i++) { const v = rand(1, 5) * big, f = i % 3 ? 1 : -.5; this.puff(p.x, p.y, p.z, c, { vx: d.x * v * f + rand(-.8, .8), vy: rand(-.2, 1.4), vz: d.z * v * f + rand(-.8, .8), s0: .06, s1: rand(.28, .62) * big, a: rand(.6, .9), life: rand(.25, .6), drag: 5, g: 2, wind: .2, fin: 60 }); }
    for (let i = 0; i < 9 * big; i++) this.drops.add(p, new V3(d.x * rand(1, 6) + rand(-1.4, 1.4), rand(.2, 3), d.z * rand(1, 6) + rand(-1.4, 1.4)), rand(.007, .02), rand(.5, 1.1), 0x6a0408);
    const h = World.ray(p, d, 4.5); if (h) this.stain(p.clone().addScaledVector(d, h.t), h.n, rand(.5, .95) * big);
    if (Math.random() < .6 || kill) this.stain(new V3(p.x + d.x * rand(.3, 1.6) + rand(-.3, .3), World.floor(p.x, p.z, p.y), p.z + d.z * rand(.3, 1.6) + rand(-.3, .3)), new V3(0, 1, 0), rand(.35, .8) * big);
    if (Math.random() < .5 || kill) Sound.play('drip', { vol: .5, pos: p, delay: .16 });
  },
  step(p, run) { const c = SURF.sand; for (let i = 0; i < (run ? 3 : 1); i++) this.puff(p.x + rand(-.1, .1), p.y + .05, p.z + rand(-.1, .1), c, { vx: rand(-.5, .5), vy: rand(.1, .5), vz: rand(-.5, .5), s0: .12, s1: rand(.5, .95) * (run ? 1 : .6), a: run ? .16 : .06, life: rand(.7, 1.5), drag: 3 }); },
  // 発砲の衝撃波で地面の砂が舞う
  blast(p, dir, power) { const t = World.ray(p, new V3(dir.x * .5, -1, dir.z * .5).normalize(), 2.4); if (!t) return; const h = p.clone().add(new V3(dir.x * .5, -1, dir.z * .5).normalize().multiplyScalar(t.t)), k = power * (1 - t.t / 2.8); for (let i = 0; i < 2 + power * 2; i++) { const a = rand(6.28); this.puff(h.x + Math.cos(a) * .25, h.y + .06, h.z + Math.sin(a) * .25, SURF.sand, { vx: Math.cos(a) * 1.7 + dir.x * 1.5, vy: rand(.2, .7), vz: Math.sin(a) * 1.7 + dir.z * 1.5, s0: .25, s1: rand(1, 2), a: .3 * k, life: rand(.9, 1.9), drag: 3 }); } },
  smoke(p, d, k = 1) { if (k < 1) return; for (let i = 0; i < 2 * k; i++) this.puff(p.x + d.x * i * .1, p.y, p.z + d.z * i * .1, [.8, .74, .86], { vx: d.x * rand(1, 3.5) + rand(-.2, .2), vy: d.y * 2 + rand(.1, .4), vz: d.z * rand(1, 3.5) + rand(-.2, .2), s0: .05, s1: rand(.3, .6) * k, a: .16, life: rand(.5, 1.1), drag: 4 }); },
  explode(p, hot) {
    Post.shock(p.clone().setY(p.y + .8), hot ? 7 : 9, 1.5, .5); Gfx.kick(-3 * clamp(1.4 - G.camera.position.distanceTo(p) / 22, 0, 1));
    // 榴弾は紫の火の粉が弧を描き、手榴弾は放射状に破片が走る
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rand(.2), v = hot ? rand(3, 8) : rand(12, 22); this.streak.spark(p.clone().setY(p.y + .4), new V3(Math.cos(a) * v, hot ? rand(6, 13) : rand(.5, 4), Math.sin(a) * v), hot ? rand(.8, 1.5) : rand(.2, .45), hot ? (i % 2 ? [3.4, 1.8, 6] : [6, 2.4, 1.4]) : [6, 4.4, 2]); }
    const Q = this.pops, up = p.clone().setY(p.y + .9); Q.add(up, POP.star, 7, .2, [2.2, 1.9, 1.5]); Q.add(up, POP.star2, 9, .14, [2, 1.2, 1]); Q.add(up, POP.flare, 15, .28, [2.2, 1.8, 1.8], { rot: 0 }); Q.add(up, POP.ring, 11, .45, [2.2, 1.3, .6], { ring: 1 }); Q.add(p.clone().setY(.08), POP.ring, 17, .6, [2, 1.6, 2], { ring: 1, flat: 1 }); Q.add(p.clone().setY(.08), POP.puffring, 12, .7, [1.2, .9, 1.4], { ring: 1, flat: 1 }); Post.burst(1);
    for (let i = 0; i < 18; i++) Q.add(up, POP.shard, rand(.3, .9), rand(.5, 1.1), i % 2 ? [2, 1, .3] : [2, .4, .8], { v: new V3(rand(-9, 9), rand(2, 11), rand(-9, 9)), g: 14, vr: rand(-14, 14) });
    const s = SURF.sand; this.flashLight(p.clone().setY(p.y + 1), 160, .28);
    this.glow.emit({ x: p.x, y: p.y + .6, z: p.z, vx: 0, vy: 0, vz: 0, r: 7, gC: 4, b: 1.6, a: 1, s0: 2.5, s1: 6, life: .16, fin: 999 });
    for (let i = 0; i < 9; i++) { const a = rand(6.28), v = rand(1, 5); this.puff(p.x, p.y + .4, p.z, pick([[2.6, 1.5, .35], [2.4, .7, .2], [2.2, .35, .5]]), { vx: Math.cos(a) * v, vy: rand(1, 5), vz: Math.sin(a) * v, s0: .5, s1: rand(2.6, 4.4), a: 1, life: rand(.3, .75), drag: 5, fin: 99 }); }
    for (let i = 0; i < 12; i++) { const a = rand(6.28), v = rand(.5, 4); this.puff(p.x, p.y + .3, p.z, [.17, .11, .22], { vx: Math.cos(a) * v, vy: rand(2, 7.5), vz: Math.sin(a) * v, s0: .8, s1: rand(2.6, 5), a: .85, life: rand(1.8, 4.4), drag: 2.4, wind: .8 }); }
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.28 + rand(.3), v = rand(5, 12); this.puff(p.x + Math.cos(a) * .4, p.y + .2, p.z + Math.sin(a) * .4, s, { vx: Math.cos(a) * v, vy: rand(.3, 1.6), vz: Math.sin(a) * v, s0: .7, s1: rand(3.2, 6), a: rand(.6, .85), life: rand(3.5, 7.5), drag: 2.5 }); }
    for (let i = 0; i < 16; i++) this.puff(p.x, p.y + .3, p.z, s, { vx: rand(-3, 3), vy: rand(3, 12), vz: rand(-3, 3), s0: .5, s1: rand(2.2, 4.4), a: .85, life: rand(2, 4.4), drag: 2, g: 2 });
    for (let i = 0; i < 26; i++) this.chips.add(p, new V3(rand(-8, 8), rand(3, 11), rand(-8, 8)), rand(.02, .08), rand(3, 6), new THREE.Color(.22, .21, .23));
    for (let i = 0; i < 24; i++) this.streak.spark(p, new V3(rand(-12, 12), rand(1, 12), rand(-12, 12)), rand(.3, .9), [7, 3, .8]);
    this.decal(new V3(p.x, .001, p.z), new V3(0, 1, 0), 3.2); Sound.play('boom', { vol: 1.5, pos: p, ref: 12, rev: .6 });
  },
  update(dt, cam) {
    const t = G.time; this.gust = Math.pow(clamp(.5 + .5 * Math.sin(t * .13 + Math.sin(t * .071) * 2), 0, 1), 2.4); this.wind.set(.8 + this.gust * 3.2, 0, .4 + this.gust * 1.5);
    // マンホールから上がる湯気
    this.drift -= dt; if (this.drift <= 0) { this.drift = .11; const v = pick(World.vents); if (Math.hypot(v.x - cam.position.x, v.z - cam.position.z) < 34) this.puff(v.x + rand(-.2, .2), .1, v.z + rand(-.2, .2), [.66, .56, .78], { vx: 0, vy: rand(.6, 1.3), vz: 0, s0: .3, s1: rand(1.3, 2.8), a: .42, life: rand(2, 4), drag: .3, wind: .5, fin: 2 }); }
    if (this.lightT > 0) { this.lightT -= dt; this.light.intensity = Math.max(0, this.li * this.lightT / this.lightM); } else { const h = City.here; if (h?.light) { this.light.color.set(h.light); this.light.position.set(h.x, (Coop.place ? h.y0 : 0) + 2.9, h.z); this.light.intensity = 9; } else this.light.intensity = 0; }
    const s = this.sunDir.clone().transformDirection(cam.matrixWorldInverse); this.dust.mat.uniforms.sun.value.copy(s); const f = G.scene.fog; f.density = (Coop.place ? .002 : G.fogD || .0042) + this.gust * .0015; for (const p of [this.dust, this.glow]) { p.mat.uniforms.fogC.value.copy(f.color); p.mat.uniforms.fogD.value = f.density; }
    this.pops.update(dt); this.petals(dt, cam.position); this.dust.update(dt, this.wind); this.glow.update(dt, this.wind); this.streak.update(dt); this.shells.update(dt); this.chips.update(dt); this.drops.update(dt); for (const g of this.grow) { g.t += dt; this.setStain(g, .05 + .95 * smooth(0, 1, Math.pow(Math.min(1, g.t / g.time), .6))); } this.grow = this.grow.filter(g => g.t < g.time);
  },
  clear() { this.pops.a.length = this.dust.a.length = this.glow.a.length = this.streak.a.length = 0; for (let i = 0; i < this.decN; i++) this.dec.setMatrixAt(i, xf(0, -5, 0, 0, 0, 0, 0)); this.dec.instanceMatrix.needsUpdate = true; this.grow = []; for (let i = 0; i < this.bloodN; i++) this.blood.setMatrixAt(i, xf(0, -5, 0, 0, 0, 0, 0)); this.blood.instanceMatrix.needsUpdate = true; },
};
