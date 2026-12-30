// トレイル：走った跡にのびる光。改造（tune.js）で選ぶ。帯も粒も、1台につき1つの板の集まりにまとめて1回で描く
// 街では世界の座標に跡を残す。展示や写真のように車体がその場で回るとき（R.flow）は、車体の座標の中で跡を後ろへ流す
const WAKE = {
  // 帯。w: 太さ、life: 残る秒数、s: 帯ごとの [横, 高さ, 太さの倍率]、sh: 描きかた（0 帯、1 虹、6 地面のにじみ）、flat: 地面に寝かせる
  // 粒。n: 1メートルに出す数、cap: 出せる数
  1: { c: 0x2fb8ff, w: .1, life: .62, s: [[0, .74, 1]], sh: 0 },
  2: { c: 0xff2a3c, w: .036, life: .85, s: [[-.2, .66, 1], [.2, .66, 1]], sh: 0 },
  3: { c: 0xff6a14, w: .17, life: .7, s: [[0, .04, 1]], sh: 6, flat: 1, bit: 'fire', n: 5, cap: 60 },
  4: { c: 0x8a6cff, w: .06, life: .42, s: [[0, .62, 1], [0, .62, .5]], sh: 0, jag: .3 },
  5: { c: 0xf58ab4, bit: 'petal', n: 5, cap: 84, life: .85 },
  6: { c: 0xffd86a, bit: 'star', n: 5, cap: 70, life: .65 },
  7: { c: 0xb8bfd0, bit: 'puff', n: 4, cap: 56, life: .6 },
  8: { c: 0xffffff, w: .2, life: .75, s: [[0, .7, 1]], sh: 1 },
  // 競売品（9 は「なし」）。sh 8 は筆の跡、9 は星の流れる夜空の帯。10 の札は、緑のほかの色にも染まる
  10: { c: 0x7ac08a, bit: 'bill', n: 4.5, cap: 70, life: 1.05 },
  11: { c: 0x0c0a12, w: .17, life: .95, s: [[0, .62, 1]], sh: 8 },
  12: { c: 0x7a5cff, w: .21, life: 1.05, s: [[0, .72, 1]], sh: 9, bit: 'star', bc: [1.5, 1.4, 1.7], bs: .62, n: 4, cap: 44 },
  // 車種だけの純正のトレイル（鍵は車種の id。改造では買えない）。bc: 粒の色、bx: 粒を左右へ離す幅、bs: 粒の大きさの倍率
  // v_pikes: 赤地に白い線、上下に市松の旗。足もとから雲がわく
  v_pikes: { c: 0xe01420, w: .2, life: .95, s: [[0, .8, 1]], sh: 7, bit: 'puff', bc: [.8, .86, .95], bx: [.2, .4], bs: .72, n: 6, cap: 64 },
  // REAL MACHINEの3台（real.js）。mark: 走ったあとに一定の間隔で残る跡。k 11 は立った空気の輪、12 は路面の爪あと、13 は溶岩の割れ目。gap: 間隔、w: 幅の半分、len: 長さ、x: 左右のずれ。at: 粒の出る所 [横, 高さ]
  // v_h2r「過給」: 太い筒から青い炎がのび、圧縮された空気の輪がはじける
  v_h2r: { c: 0x2a86ff, w: .06, life: .62, s: [[.25, .59, 1]], sh: 0, bit: 'fire', at: [.25, .59], bc: [.14, .5, 2.2], bs: .62, n: 7, cap: 48, mark: { k: 11, gap: 3.4, w: 1.05, life: .55, y: .72, max: 8 } },
  // v_sf4「引っかき」: 路面に赤い三本の爪あとが、左右交互に残る
  v_sf4: { c: 0xff1a26, w: .03, life: .5, s: [[-.34, .72, 1], [.34, .72, 1]], sh: 0, mark: { k: 12, gap: 2.1, w: .62, len: 1.75, life: 1.25, x: .34, max: 16 } },
  // v_vmax「地割れ」: 路面が割れて、溶岩が光る
  v_vmax: { c: 0xff5a10, w: .42, life: 1.1, s: [[0, .035, 1]], sh: 6, flat: 1, mark: { k: 13, gap: 1.25, w: .82, len: 1.9, life: 1.7, max: 20 } },
};
class Wake {
  constructor(kind, col) {
    this.k = WAKE[kind]; const c = new THREE.Color(col ?? this.k.c), l = c.r * .3 + c.g * .59 + c.b * .11; Object.assign(this, { kind, L: [], B: [], N: [], nd: 0, d: 0, e: 0, t: 0, zz: 0, u: 0 }); this.dark = l < .03; this.c = this.dark ? c : c.multiplyScalar(this.k.bit === 'petal' || this.k.bit === 'puff' || this.k.bit === 'bill' ? 1 : 1.5 / Math.max(.55, Math.max(c.r, c.g, c.b)));
    const n = this.max = 120, g = this.g = new THREE.BufferGeometry(), at = (k, s) => { const b = new THREE.BufferAttribute(new Float32Array(n * 4 * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b.array; }, I = new Uint16Array(n * 6); this.P = at('position', 3); this.D = at('dir', 3); this.O = at('off', 2); this.Q = at('quv', 2); this.C = at('tint', 4); this.S = at('kind', 1);
    for (let i = 0; i < n; i++) I.set([0, 1, 2, 2, 1, 3].map(v => v + i * 4), i * 6); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0); const m = this.mesh = new THREE.Mesh(g, Wake.mat ||= Wake.shade()); m.frustumCulled = false; m.renderOrder = 6;
  }
  // 色は光として足し、暗い色と花びらと煙は下の絵をおおう
  static shade() {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 dir;attribute vec2 off,quv;attribute vec4 tint;attribute float kind;varying vec2 q;varying vec4 c;varying float k,z;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);if(dot(dir,dir)>.5){vec3 d=(modelViewMatrix*vec4(dir,0.)).xyz;p.xyz+=normalize(cross(d,p.xyz)+vec3(1e-6))*off.x*max(1.,-p.z*.0016/max(.001,abs(off.x)));}else p.xy+=off;q=quv;c=tint;k=kind;z=-p.z;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 q;varying vec4 c;varying float k,z;
      void main(){float m=0.,o=.25;vec3 col=c.rgb;float y=abs(q.y),r=length(q),b=max(c.r,max(c.g,c.b));
      if(k<.5){m=y<.42?1.:.62*smoothstep(1.,.86,y);col=y<.42?mix(col,vec3(b),.55):col;}
      else if(k<1.5){float h=(q.y*.5+.5)*5.98;col=clamp(vec3(abs(floor(h)-3.)-1.,2.-abs(floor(h)-2.),2.-abs(floor(h)-4.)),0.,1.)*1.25+.06;m=smoothstep(1.,.94,y);o=.55;}
      else if(k<2.5){float t=q.y*.5+.5,x=q.x+sin(t*5.+c.a*9.)*.22*t,w=.95*pow(max(0.,1.-t),.8)*sqrt(min(1.,t*5.));float h=w-abs(x);m=smoothstep(0.,.1,h);float i=smoothstep(.0,.12,w*.55-abs(x)-t*.34);col=mix(col*vec3(1.,.8,.8),col*vec3(1.15,1.5,1.3)+b*.16,i);o=.55;}
      else if(k<3.5){float w=.62*sqrt(max(0.,1.-q.y*q.y))*(1.-.3*q.y);m=step(abs(q.x),w)*step(.16,abs(q.x)*1.4+(1.-q.y));col*=q.x>0.?1.:.82;o=1.;}
      else if(k<4.5){float s=max(0.,1.-r)*(1./(1.+22.*abs(q.x*q.y))-.12)*1.7;m=clamp(s,0.,1.);col=mix(col,vec3(b),smoothstep(.45,.9,s));}
      else if(k<5.5){float n=r+.05*sin(atan(q.y,q.x)*7.+c.a*4.);m=smoothstep(.92,.86,n);col*=length(q-vec2(-.18,.3))<.78?1.:.8;o=1.;}
      else if(k>10.5){float sd=floor((q.x+2.)/4.),as=floor((q.y+2.)/4.);vec2 p=vec2(q.x-sd*4.,q.y-as*4.);r=length(p);
        if(k<11.5){float e=abs(r-.84);m=smoothstep(.13,.0,e)+.16*smoothstep(.84,.3,abs(r-.45))*step(r,.84);float g=.75+.25*sin(atan(p.y,p.x)*9.+sd);m*=g;col=mix(col,vec3(b),smoothstep(.05,.0,e));o=.15;}
        else if(k<12.5){float t=p.y*.5+.5,h=0.,x=p.x+sin(t*2.6+sd)*.13;for(int i=0;i<3;i++){float f=float(i)-1.,l=.86+.14*cos(f*2.+sd),u=clamp((t-.04-abs(f)*.07)/l,0.,1.),w=.125*pow(max(0.,sin(3.1416*pow(u,.62))),.75)*(.94+.06*sin(t*47.+f*9.+sd*3.));h=max(h,(w-abs(x-f*.5+f*t*.1))/.125);}m=smoothstep(0.,.1,h);float ht=clamp(c.a*1.7-.35,0.,1.);col=mix(col*.16,mix(col,vec3(b,b*.62,b*.5),smoothstep(.35,.75,h)),max(ht,smoothstep(.3,.0,h)*.6));o=.92;}
        else{vec2 g=vec2(p.x,p.y*as)*2.3+sd*vec2(3.7,8.1),i=floor(g),f=fract(g);float a1=9.,a2=9.;for(int y1=-1;y1<2;y1++)for(int x1=-1;x1<2;x1++){vec2 n=vec2(float(x1),float(y1)),h=fract(sin(vec2(dot(i+n,vec2(127.1,311.7)),dot(i+n,vec2(269.5,183.3))))*43758.5);float d=length(n+h*.86+.07-f);if(d<a1){a2=a1;a1=d;}else a2=min(a2,d);}
          float ed=1.-max(abs(p.x)*(1.05+.18*sin(p.y*7.+sd)),smoothstep(.72,1.,abs(p.y))),d=a2-a1,w=.2*clamp(ed*1.7,0.,1.),cr=smoothstep(w,w*.55,d)*step(.01,w),ht=clamp(c.a*1.8-.25,0.,1.),gl=.42*smoothstep(.5,0.,d)*clamp(ed*1.5,0.,1.)*ht;m=max(cr,gl);col=mix(col*.55,mix(vec3(.05,.03,.03),mix(col,vec3(b*1.25,b*.95,b*.45),smoothstep(w*.6,w*.1,d)),ht),cr);o=mix(.2,1.,cr);}}
      else if(k>9.5){float x=abs(q.x),e=max(x/.98,y/.52);m=step(e,1.);float r2=length(vec2(q.x*1.7,q.y*1.5));col=mix(col*.62,col*1.05+.12,step(e,.86));col=mix(col,vec3(b)*1.1+.1,step(r2,.52));col=mix(col,c.rgb*.4,step(r2,.4)*step(.27,r2));o=1.;}
      else if(k>8.5){float g=1.-y;vec2 p=vec2(q.x*7.,q.y*3.);vec2 i=floor(p),f=fract(p)-.5;float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),s=smoothstep(.34,.0,length(f+vec2(h-.5,fract(h*7.)-.5)*.5))*step(.45,h);float n=.5+.5*sin(q.x*5.+q.y*4.+sin(q.x*2.3)*2.);col=mix(vec3(.03,.03,.14),col*.55,n*g)+vec3(1.3,1.25,1.5)*s;m=smoothstep(0.,.3,g);o=.95;}
      else if(k>7.5){float s=fract(sin(floor(q.y*17.)*12.9898)*43758.5),d=c.a;m=smoothstep(1.,.93,y)*step(s*.95,d*1.5+(1.-y)*.35);col*=.7+.6*s;o=.97;}
      else if(k>6.5){m=smoothstep(1.,.95,y);float e=step(.52,y),h=mod(floor(q.x*8.)+floor((y-.52)/.241)+step(0.,q.y),2.),l=step(.14,y)*step(y,.3);col=mix(mix(col,vec3(1.05),l),vec3(mix(.02,1.05,h)),e);o=1.;}
      else{m=smoothstep(1.,0.,y);m*=m;o=.2;}
      float a=m*c.a*smoothstep(.7,2.4,z);if(k>4.5&&k<5.5)a=m*smoothstep(0.,.35,c.a)*min(1.,c.a*1.4)*smoothstep(.7,2.4,z);if(k>11.5)a=m*min(1.,c.a*2.6)*smoothstep(.7,2.4,z);if(b<.12)o=.9;if(a<.004)discard;gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*a,a*o);}` });
  }
  quad(n, P, D, O, Q, c, a0, a1, k) { for (let j = 0; j < 4; j++) { const v = n * 4 + j, a = j < 2 ? a0 : a1; this.P.set(P[j], v * 3); this.D.set(D, v * 3); this.O.set(O[j], v * 2); this.Q.set(Q[j], v * 2); this.C.set([c[0], c[1], c[2], a], v * 4); this.S[v] = k; } }
  tick(R, dt) {
    const K = this.k, flow = !!R.flow, v = Math.abs(R.v), M = R.g, to = flow ? M : M.parent && (() => { let o = M; while (o.parent) o = o.parent; return o; })(); if (!to) return; if (this.mesh.parent !== to) { to.add(this.mesh); this.L = []; this.B = []; this.N = []; this.o = null; }
    this.mesh.onBeforeRender = () => { let o = M, s = !!M.parent; while (o) { if (!o.visible) s = false; o = o.parent; } this.g.setDrawRange(0, s ? this.n * 6 : 0); }; // 車体が消えているときは、跡も出さない
    this.t += dt; if (flow !== this.flow) { this.flow = flow; this.L = []; this.B = []; this.N = []; this.o = null; }
    const z = this.z ??= (() => { const w = Object.keys(R.p).filter(k => /^rw/.test(k)).map(k => R.p[k].at?.z || 0); return w.length ? Math.max(...w) + .16 : R.K.hover ? 1.15 : .75; })(), up = R.K.hover || 0, pt = (x, y, dz = 0) => { const p = new V3(x, y, z + dz); if (flow) { p.y -= up * (y < .2 ? 1 : 0); return p; } if (y < .2) { const a = M.rotation.y, c = Math.cos(a), s = Math.sin(a); return p.set(M.position.x + c * x + s * p.z, M.position.y - up + y, M.position.z - s * x + c * p.z); } return p.applyMatrix4(R.sus.matrixWorld); };
    const now = pt(0, .3), on = smooth(3, 11, v), step = K.jag ? .5 : Math.max(.4, v * (K.life || 1) / 20); let go = flow ? v * dt : this.o ? this.o.distanceTo(now) : 0; if (go > 5) { this.L = []; this.B = []; this.N = []; go = 0; } this.o = now; const back = flow ? v * dt : 0;
    // 帯
    if (K.s) {
      const head = K.s.map(s => pt(s[0], s[1])); for (const q of this.L) { q.t += dt; if (back) for (const p of q.p) p.z += back; } while (this.L.length && this.L[this.L.length - 1].t > K.life) this.L.pop(); if (this.L.length > 26) this.L.length = 26;
      if ((this.d += go) >= step || !this.L.length) { this.d = 0; if (on > 0) this.L.unshift({ p: head, t: 0, a: on, j: [0, 0] }); } this.head = { p: head, t: 0, a: on, j: [0, 0] };
      if (K.jag && (this.zz -= dt) <= 0) { this.zz = .05; for (const q of this.L) q.j = [rand(-1, 1), rand(-1, 1)]; }
    }
    // 一定の間隔で残る跡。速いほど間をあけ、長くのばして、枚数をおさえる
    if (K.mark) {
      const Q = K.mark, gap = Math.max(Q.gap, v * Q.life / Q.max); for (const q of this.N) { q.t += dt; if (back) for (const p of q.p) p.z += back; } this.N = this.N.filter(q => q.t < Q.life);
      if (on > 0 && (this.nd += go) >= gap) { this.nd %= gap; const s = this.sg = -(this.sg || -1), x = (Q.x || 0) * s, l = (Q.len || 0) * gap / Q.gap / 2, y = Q.y || .03; this.N.push({ t: 0, a: on, sd: Math.random() * 12 | 0, as: Math.max(1, Math.round(l / Q.w)), p: Q.len ? [pt(x - Q.w, y, -l), pt(x + Q.w, y, -l), pt(x - Q.w, y, l), pt(x + Q.w, y, l)] : [pt(0, y), pt(1, y)] }); }
    }
    // 粒
    if (K.bit) {
      for (const b of this.B) { b.t += dt; const f = Math.exp(-dt * 1.6); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt + back; b.vx *= f; b.vz *= f; b.r += b.w * dt; if (b.k === 3 || b.k === 10) { b.vy -= dt * .7; b.x += Math.sin(b.t * 5 + b.w) * dt * .4; } } this.B = this.B.filter(b => b.t < b.l);
      const cap = Gfx.lite ? K.cap * .55 : K.cap; if (on > 0) this.e = Math.min(9, this.e + Math.min(go * K.n, dt * cap / K.life) * on); for (; this.e >= 1; this.e--) {
        if (this.B.length >= cap) this.B.shift(); const F = { fire: 2, petal: 3, star: 4, puff: 5, bill: 10 }[K.bit], h = K.bit === 'fire' ? .16 : K.bit === 'puff' ? .22 : rand(.25, .95), w = K.bit === 'fire' ? .1 : K.bit === 'puff' ? .1 : .5, p = pt(K.bx ? rand(...K.bx) * (this.sd = -(this.sd || 1)) : rand(-w, w), Math.max(.21, h), -rand(0, go)); if (K.at) p.copy(pt(K.at[0] + rand(-.05, .05), K.at[1] + rand(-.04, .04), -rand(0, go))); else if (K.bit === 'fire') p.y = pt(0, .04).y + .17;
        this.B.push({ k: F, x: p.x, y: p.y, z: p.z, vx: rand(-.5, .5), vy: F === 2 ? rand(.5, 1.1) : F === 5 ? .5 : rand(-.1, .55), vz: rand(-.5, .5), t: 0, l: K.life * rand(.7, 1.1) * (F === 2 ? .75 : 1), s: { 2: rand(.15, .27), 3: rand(.07, .115), 4: rand(.12, .27), 5: rand(.22, .34), 10: rand(.085, .115) }[F] * (K.bs || 1), r: F === 2 ? rand(-.2, .2) : F === 4 ? 0 : rand(6.28), w: F === 2 || F === 4 ? 0 : rand(-4, 4) });
      }
    }
    // 板へ書きこむ
    let n = 0; const c = [this.c.r, this.c.g, this.c.b], cap = this.max, Z = [0, 0, 0];
    for (const m of this.N) { const Q = K.mark, u = m.t / Q.life, X = m.sd * 4, Y = m.as * 4, a = m.a * (1 - u); if (n >= cap) break; let P = m.p; if (!Q.len) { const [o, e] = P, s = Q.w * (.34 + .66 * Math.sqrt(u)), d = e.clone().sub(o).multiplyScalar(s); P = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => new V3(o.x + d.x * x, o.y + s * y, o.z + d.z * x)); } this.quad(n++, P.map(p => p.toArray()), Z, [[0, 0], [0, 0], [0, 0], [0, 0]], [[X - 1, Y - 1], [X + 1, Y - 1], [X - 1, Y + 1], [X + 1, Y + 1]], c, a, a, Q.k); }
    if (K.s && this.L.length) { const A = [this.head, ...this.L]; K.s.forEach(([, , ws], i) => { for (let j = 0; j + 1 < A.length && n < cap; j++) {
      const a = A[j], b = A[j + 1], f = q => q.a * clamp(1 - q.t / K.life, 0, 1), J = (q, e) => { const p = q.p[i]; if (!K.jag || !e) return p; const s = K.jag * (i ? .7 : 1), m = i ? -1 : 1; return new V3(p.x + q.j[0] * s * m, p.y + q.j[1] * s * .7 * m, p.z + q.j[1] * .1); }, p0 = J(a, j), p1 = J(b, 1), d = p1.clone().sub(p0); if (d.lengthSq() < 1e-5) continue; d.normalize(); const w = K.w * ws, fa = f(a), fb = f(b), wa = w * (.3 + .7 * fa), wb = w * (.3 + .7 * fb);
      if (K.flat) { const x = -d.z, y = d.x, l = Math.hypot(x, y) || 1, e = (p, s) => [p.x + x / l * s, p.y, p.z + y / l * s]; this.quad(n++, [e(p0, -w), e(p0, w), e(p1, -w), e(p1, w)], Z, [[0, 0], [0, 0], [0, 0], [0, 0]], [[0, -1], [0, 1], [1, -1], [1, 1]], c, fa, fb, K.sh); }
      else this.quad(n++, [p0, p0, p1, p1].map(p => p.toArray()), d.toArray(), [[-wa, 0], [wa, 0], [-wb, 0], [wb, 0]], [[0, -1], [0, 1], [1, -1], [1, 1]], c, fa, fb, K.sh);
    } }); }
    for (const b of this.B) { if (n >= cap) break; const u = b.t / b.l, bc = K.bc || c, s = b.s * (b.k === 5 ? .6 + u * 1.9 : b.k === 2 ? 1 - u * .45 : 1) * Math.min(1, b.t * 14 + .3), a = b.k === 4 ? (1 - u) * (.55 + .45 * Math.sin(b.t * 22 + b.x * 9)) : b.k === 5 ? 1 - u : Math.min(1, (1 - u) * 2.4), C = Math.cos(b.r), S = Math.sin(b.r), hh = b.k === 2 ? 1.7 : 1, q = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; this.quad(n++, [0, 1, 2, 3].map(() => [b.x, b.y, b.z]), Z, q.map(([x, y]) => [(x * C - y * S * hh) * s, (x * S + y * C * hh) * s]), q, bc, a, a, b.k); }
    this.n = n; for (const k of ['position', 'dir', 'off', 'quv', 'tint', 'kind']) this.g.attributes[k].needsUpdate = true;
  }
  free() { this.mesh.removeFromParent(); this.g.dispose(); }
  // 車体に付いたトレイルを1コマ進める。純正のままなら、その車種だけのトレイルを使う。無ければ作り、選びなおしていれば取りかえる
  static run(R, dt) {
    const c = R.code, n = c ? parseInt(c[8], 36) : 0, k = n || R.id, t = k + '/' + (c ? c[9] : ''); if (!WAKE[k]) return this.drop(R); if (R.wk?.key !== t) { this.drop(R); R.wk = new Wake(k, n ? BTUNE.color[parseInt(c[9], 36)]?.[1] : undefined); R.wk.key = t; } R.wk.tick(R, dt);
  }
  static drop(R) { if (R?.wk) { R.wk.free(); R.wk = null; } }
}
