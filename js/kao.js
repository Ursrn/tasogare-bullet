// 人の顔と髪（見本）。形はその場で作り、目、まゆ、口はシェーダーで描く。単位はメートル、あご先が原点、前が +z
const Kao = {
  // なめらかな折れ線。xs は小さい順
  sp(a) { const n = a.length / 2, X = [], Y = [], m = []; for (let i = 0; i < n; i++) { X.push(a[i * 2]); Y.push(a[i * 2 + 1]); } for (let i = 0; i < n; i++) { const d = i && (Y[i] - Y[i - 1]) / (X[i] - X[i - 1]), e = i < n - 1 && (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]); m.push(!i ? e : i === n - 1 ? d : d * e <= 0 ? 0 : 2 * d * e / (d + e)); } return x => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; }; },
  init() {
    if (this.W) return; const S = this.sp;
    this.W = S([0, .013, .004, .0205, .012, .0290, .022, .0380, .035, .0475, .05, .0555, .07, .0628, .09, .0668, .115, .0702, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0]);
    this.F = S([0, .070, .006, .0775, .014, .0800, .024, .0785, .033, .0768, .043, .0805, .052, .0812, .062, .0805, .08, .0815, .1, .0838, .118, .0878, .14, .0900, .165, .0875, .19, .0765, .21, .0580, .224, .033, .232, .0]);
    this.R = S([0, .03, .04, .062, .07, .079, .1, .0925, .14, .1010, .17, .0970, .2, .0775, .22, .045, .232, 0]);
    this.J = S([0, 0, .35, .0008, .7, .0070, 1.05, .0205, 1.35, .0365, 1.6, .0480, 1.9, .0540, 3.1416, .050]);
    this.NZ = S([.0585, 0, .0625, .0085, .0665, .0142, .0705, .0158, .076, .0138, .088, .0088, .1, .0048, .112, .0018, .122, 0]); this.NW = S([.058, .0085, .066, .0078, .075, .0062, .09, .0056, .12, .0075]);
  },
  // 頭の表面。th は正面が 0
  at(th, y, o = new V3(), off = 0, plain) {
    const w = this.W(y) + off, c = Math.cos(th), s = Math.sin(th), f = c > 0 ? this.F(y) + off : this.R(y) + off, e = 2 / (c > 0 ? 2.25 : 2.1), x = Math.sign(s) * Math.abs(s) ** e * w; let z = Math.sign(c) * Math.abs(c) ** e * f;
    if (c > 0 && !plain) { const ax = Math.abs(x); z += this.NZ(y) * Math.exp(-((ax / this.NW(y)) ** 2)); z -= .0052 * Math.exp(-(((ax - .031) / .017) ** 2) - ((y - .0985) / .0125) ** 2); z -= .0022 * Math.exp(-(((ax - .012) / .008) ** 2) - ((y - .102) / .014) ** 2); z += .0016 * Math.exp(-(((ax - .036) / .016) ** 2) - ((y - .066) / .016) ** 2); z += .0014 * Math.exp(-((x / .013) ** 2) - ((y - .0375) / .0032) ** 2) + .0009 * Math.exp(-((x / .014) ** 2) - ((y - .0455) / .0028) ** 2) - .0012 * Math.exp(-((x / .016) ** 2) - ((y - .0415) / .0016) ** 2) - .0010 * Math.exp(-(((ax - .0165) / .004) ** 2) - ((y - .0415) / .004) ** 2); }
    return o.set(x, y, z);
  },
  geo(P, N, I, extra = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); for (const k in extra) g.setAttribute(k, new THREE.Float32BufferAttribute(extra[k][0], extra[k][1])); return g; },
  face() {
    this.init(); const nu = 68, P = [], N = [], I = [], th = []; for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1; th.push(Math.PI * Math.sign(u) * lerp(Math.abs(u), Math.abs(u) ** 2.1, .72)); }
    const rows = [], v = new V3(), a = new V3(), b = new V3(), ny = 50;
    // 首、あごの裏、顔、頭の順に輪を重ねる
    const nk = (t, h) => [Math.sin(t) * lerp(.0405, .052, h), lerp(.034, -.115, h) - Math.max(0, Math.cos(t)) * .022 * (1 - h), Math.cos(t) * lerp(.043, .050, h) - lerp(.024, .042, h)];
    for (let j = 0; j < 9; j++) rows.push(th.map(t => nk(t, 1 - j / 8))); for (let j = 1; j < 7; j++) rows.push(th.map(t => { const q = nk(t, 0), k = j / 7, e = this.at(t, this.J(Math.abs(t)), a); return [lerp(q[0], e.x, k), lerp(q[1], e.y, Math.sin(k * 1.571) ** 1.5) - .004 * Math.sin(k * 3.14) * Math.max(0, Math.cos(t)), lerp(q[2], e.z, k)]; }));
    for (let j = 0; j <= ny; j++) { const s = j / ny; rows.push(th.map(t => { const y0 = this.J(Math.abs(t)), y = lerp(y0, .2318, s < .02 ? s : s); const p = this.at(t, y, a); return [p.x, p.y, p.z]; })); }
    for (const r of rows) for (const p of r) P.push(...p); const n = nu + 1; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < nu; i++) { const q = j * n + i; I.push(q, q + 1, q + n + 1, q, q + n + 1, q + n); }
    const g = this.geo(P, null, I), G = g.attributes.normal, Q = g.attributes.position;
    // 影がきれいに割れるよう、顔の向きをなめらかな玉に近づける
    for (let i = 0; i < G.count; i++) { v.fromBufferAttribute(G, i); a.fromBufferAttribute(Q, i); const face = smooth(-.01, .03, a.z) * smooth(-.002, .02, a.y); b.set(a.x * 1.15, (a.y - .095) * .42, a.z + .028).normalize(); v.lerp(b, face * .82).normalize(); G.setXYZ(i, v.x, v.y, v.z); }
    for (let j = 0; j < rows.length; j++) { const p = j * n, q = p + nu; for (const k of [p, q]) G.setX(k, 0); } return g;
  },
  ear(sd) {
    const P = [], I = [], n = 20, m = 9, out = new V3(); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const r = j / m, t = i / n * 6.2832, c = Math.cos(t), s = Math.sin(t), ry = s > 0 ? .030 : .0285, rx = (s > 0 ? .0175 : lerp(.0165, .0085, -s)) * (c > 0 ? .75 : 1); const X = c * rx * r, Y = s * ry * r, rim = Math.exp(-(((r - .84) / .13) ** 2)) * smooth(-1.05, -.4, s + (c < 0 ? .4 : 0)), inner = Math.exp(-(((r - .42) / .16) ** 2)) * .55 * smooth(-.4, .5, -c + .3); const h = .0035 + .0050 * rim + .0035 * inner - .010 * r ** 7; const back = -X; out.set(h + back * .34, Y, X); P.push(sd * (.0675 + out.x), .092 + Y + X * .18, -.004 + X * .94); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; sd < 0 ? I.push(q, q + n + 1, q + n + 2, q, q + n + 2, q + 1) : I.push(q, q + n + 2, q + n + 1, q, q + 1, q + n + 2); } return this.geo(P, null, I);
  },
  // 1人ぶんの値。まばたきや視線は人ごとに変わる
  U0: () => ({ kB: { value: .13 }, kG: { value: new THREE.Vector2() }, kS: { value: -.3 }, kM: { value: 0 }, kW: { value: .35 }, kI: { value: new THREE.Color('#ff9a1f') }, kH: { value: new THREE.Color('#2a2c38') } }),
  // 目、まゆ、口、鼻の影。kB まばたき、kG 視線、kS 笑み、kM 口の開き、kW まゆの寄せ
  SK: `uniform float kB,kS,kM,kW;uniform vec2 kG;uniform vec3 kI,kH;varying vec3 kP;varying vec3 kN;
  float seg(float a,float b,float x,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}`,
  PAINT: `{vec2 p=kP.xy;float aa=max(fwidth(p.y),fwidth(p.x))*.75+1e-5,fr=smoothstep(.1,.35,kN.z)*step(0.,kP.z);vec3 c=diffuseColor.rgb;const vec3 LN=vec3(.34,.13,.12);float ax=abs(p.x),sd=sign(p.x);
   c=mix(c,vec3(1.,.50,.42),.20*exp(-pow((ax-.040)/.017,2.)-pow((p.y-.073)/.010,2.))*fr);
   c=mix(c,vec3(.93,.50,.44),.34*exp(-pow(p.x/.0085,2.)-pow((p.y-.0605)/.0024,2.))*fr);c=mix(c,LN,.55*exp(-pow((ax-.0042)/.0017,2.)-pow((p.y-.0600)/.0009,2.))*fr);
   c=mix(c,vec3(1.,.93,.88),.55*exp(-pow((p.x+.0008)/.0016,2.)-pow((p.y-.0715)/.0030,2.))*fr);
   c*=mix(vec3(1.),vec3(.86,.66,.66),smoothstep(.006,-.006,p.y)*step(kP.z,.074)*.9);
   c=mix(c,c*vec3(.74,.50,.52),smoothstep(.158,.172,p.y+.10*max(0.,ax-.040)+.0015*sin(p.x*420.))*fr);
   c=mix(c,c*vec3(.80,.58,.56),.9*smoothstep(.0,.0008,-p.x-.0012-(.0725-p.y)*.09)*smoothstep(.0068,.0030,-p.x+(p.y-.0625)*.12)*seg(.0635,.0800,p.y,.0035)*fr);
   /* 口 */ {float w=.0140+.0020*kS,t=ax/w,my=.0414+(kS*.0040-.0009)*t*t-.0007*cos(t*4.7)*(1.-t),op=kM*.0062*max(0.,1.-t*t);float e=p.y-my;float lip=exp(-pow(t*.95,4.));c=mix(c,vec3(.90,.47,.45),.30*lip*seg(-.0058-op,.0032,e,.0012)*fr);float in1=smoothstep(-aa,aa,op-abs(e+op*.35))*step(.0001,op);c=mix(c,vec3(.36,.08,.10),in1*fr);c=mix(c,vec3(.97),in1*smoothstep(.0,.0006,e+op*.35-op*.45)*fr);float th=mix(.00052,.00016,t*t)+.00030*exp(-pow((t-.96)/.07,2.));c=mix(c,LN*.9,(1.-smoothstep(th-aa*.5,th+aa,min(abs(e-op*.65),abs(e+op*1.35))))*(1.-smoothstep(.98,1.03,t))*fr);c=mix(c,vec3(.82,.46,.43),.45*exp(-pow(p.x/.0070,2.)-pow((p.y-.0330+op*1.2)/.0011,2.))*fr);c=mix(c,vec3(1.,.90,.88),.5*exp(-pow((p.x+.002)/.0035,2.)-pow((p.y-.0383+op*1.2)/.0008,2.))*fr);}
   /* 目 */ {const float EX=.0326,EW=.0210,EY=.0948;vec2 q=vec2(ax-EX,p.y-EY);float t=q.x/EW,a=clamp(t*.5+.5,0.,1.),ti=.185*q.x-.0008+.0012*exp(-pow((t+1.)/.22,2.))*-1.;float U=ti+.0118*2.07*pow(a,.58)*pow(1.-a,.46),L=ti-.0062*2.30*pow(a,.70)*pow(1.-a,.54)+kS*.0011*(1.-t*t),Uo=mix(U,L+.0002,kB);
    float in1=smoothstep(-aa,aa,Uo-q.y)*smoothstep(-aa,aa,q.y-L)*step(abs(t),1.);
    c=mix(c,vec3(.88,.55,.50),.50*exp(-pow((t-.05)/.95,4.))*seg(U,U+.0052,q.y,.0014)*fr);
    if(in1>0.){vec3 s=mix(vec3(.96,.955,.97),vec3(.60,.58,.72),smoothstep(.0052,.0012,Uo-q.y+.0008*t));s=mix(s,vec3(.95,.70,.68),smoothstep(-.80,-.98,t)*.8);
     vec2 g=vec2(kG.x*sd,kG.y),d=(q-vec2(-.0008,.0016)-g*vec2(.0045,.0026))/vec2(.0096,.0118);float r=length(d),an=atan(d.y,d.x);
     float ray=.5+.5*sin(an*23.+sin(an*7.)*2.);vec3 ir=mix(kI*.20,kI*.95,smoothstep(.75,-.85,d.y));ir+=kI*vec3(1.1,1.2,.9)*.75*smoothstep(.95,.45,r)*smoothstep(-.05,-.75,d.y)*(.65+.35*ray);ir*=.86+.14*ray;ir=mix(ir,kI*.12,smoothstep(.80,.93,r));ir=mix(ir,vec3(.035,.02,.03),1.-smoothstep(.34,.40,length(d*vec2(1.12,.95))));ir=mix(ir,kI*.55,.7*seg(.40,.47,r,.02));ir*=mix(.42,1.,smoothstep(.0008,.0042,Uo-q.y));
     s=mix(s,ir,1.-smoothstep(1.-aa*90.,1.+aa*90.,r));vec2 h=vec2(d.x*sd,d.y);s=mix(s,vec3(1.35),1.-smoothstep(.9,1.05,length((h-vec2(-.30,.36))/vec2(.25,.21))));s=mix(s,vec3(1.15,1.1,1.05),(1.-smoothstep(.8,1.1,length((h-vec2(.34,-.42))/vec2(.13,.11))))*.9);c=mix(c,s,in1*fr);}
    float x2=max(q.x-EW,0.),e=q.y-Uo-x2*mix(.42,-.2,kB),T=mix(.00065,.00310,smoothstep(-1.,.75,t))*(1.-smoothstep(1.,1.30,t))*smoothstep(-1.06,-.9,t);T+=.00075*pow(max(0.,sin(t*13.+.6)),6.)*smoothstep(.1,.5,t)*(1.-smoothstep(1.,1.2,t));
    vec3 lc=mix(vec3(.045,.022,.032),vec3(.012,.010,.018),smoothstep(-.6,.6,t));c=mix(c,lc,smoothstep(-aa,aa,T-e)*smoothstep(-aa*1.5,aa,e+.0006+.0004*step(1.,t)*0.)*step(-1.06,t)*step(t,1.32)*fr);
    c=mix(c,LN,.75*(1.-smoothstep(.0002,.0002+aa*1.6,abs(q.y-mix(U,L+.0050,kB)-.0036-.0006*t)))*seg(-.55,.92,t,.12)*fr);
    c=mix(c,vec3(.20,.09,.10),.85*(1.-smoothstep(.00026*(.4+a),.00026+aa*1.4,abs(q.y-L+.0001)))*seg(-.25,1.02,t,.18)*fr);}
   /* まゆ */ {float t=(ax-.0128)/.0470,y0=.1118+.0128*pow(max(t,0.),.85)-.0092*pow(max(t-.42,0.),1.5)-kW*.0040*(1.-t)+kS*.0010,T=mix(.0029,.0023,t)*smoothstep(1.02,.55,t)*smoothstep(-.06,.10,t);float n=0.;float e=abs(p.y-y0-.0006)-T-n;c=mix(c,kH*.10,(1.-smoothstep(-aa,aa,e))*step(-.06,t)*step(t,1.02)*fr);}
   diffuseColor.rgb=c;}`,
  skin(U) { return Toon.mat({}, { flat: 0, rim: .35, lamp: .4, last: 'float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(mx>1.)outgoingLight*=(1.+(mx-1.)*.2)/mx;', kd: KD.skin, key: 'kao', vertexColors: false, color: 0xdfa993, uniforms: U, vary: this.SK, extra: this.PAINT, vs: ['varying vec3 kP;varying vec3 kN;', 'kP=position;kN=normal;'] }); },
  // 頭をひと回り大きくした面。髪の束はこの上を流れて、下では垂れる
  hull(th, y, off, o = new V3()) { const yy = Math.max(y, .118), k = Math.min(1, (.118 - Math.min(y, .118)) / .12); this.at(th, Math.min(yy, .2315), o, 0, 1); const r = Math.hypot(o.x, o.z) || 1e-6, c = off * lerp(1, .70, Math.sin(th) ** 2) * (1 - smooth(.19, .232, yy) * .75); o.x += Math.sin(th) * c; o.z += Math.cos(th) * c; if (Math.cos(th) < 0) o.z += k * .030 * -Math.cos(th); o.x *= 1 - k * .10; o.y = y + (off * 1.15 + .004) * smooth(.15, .225, yy); return o; },
  // 髪の束。c: [横の角度, 高さ, 浮き] の並び。w: 幅、tk: 厚み、tint: 毛先の色の強さ
  lock(H, c, w, tk = .0045, tint = 0, o = {}) {
    const n = o.n || 12, m = 7, P3 = c.map(q => q.isVector3 ? q : this.hull(q[0], q[1], q[2])), cu = new THREE.CatmullRomCurve3(P3, false, 'centripetal'), base = H.P.length / 3, id = H.id++, T = new V3(), A = new V3(), B = new V3(), N = new V3(), L = cu.getLength(), rnd = (id * .618) % 1;
    for (let j = 0; j <= n; j++) { const v = j / n, p = cu.getPoint(v); cu.getTangent(v, T); N.set(p.x, Math.max(0, p.y - .13) * 1.3, p.z + .012).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N).normalize(); const tw = (o.tw || 0) * v; if (tw) { A.applyAxisAngle(T, tw); N.applyAxisAngle(T, tw); } const W = w * lerp(o.r ?? .55, 1, smooth(0, .3, v)) * Math.pow(Math.max(0, 1 - Math.pow(v, o.e || 2.6)), .8), K = tk * (1 - v * v * .7) * Math.min(1, W / w * 1.6 + .02);
      for (let i = 0; i < m; i++) { const u = i / (m - 1) * 2 - 1, top = 1 - u * u; H.P.push(p.x + A.x * u * W + N.x * K * top, p.y + A.y * u * W + N.y * K * top, p.z + A.z * u * W + N.z * K * top); B.copy(N).addScaledVector(A, u * .95).normalize(); H.N.push(B.x, B.y, B.z); H.a.push(u, v, rnd, tint); H.s.push(v * v * L * (o.sw ?? 1), id * 1.7); }
      const a = base + j * (m + 1); H.P.push(p.x - N.x * K * .35, p.y - N.y * K * .35, p.z - N.z * K * .35); H.N.push(-N.x, -N.y, -N.z); H.a.push(0, v, rnd, tint); H.s.push(v * v * L * (o.sw ?? 1), id * 1.7);
      if (j < n) { const b = a + m + 1; for (let i = 0; i < m - 1; i++) H.I.push(a + i, a + i + 1, b + i + 1, a + i, b + i + 1, b + i); H.I.push(a + m - 1, a + m, b + m, a + m - 1, b + m, b + m - 1, a + m, a, b, a + m, b, b + m); } }
  },
  hair() {
    const H = { P: [], N: [], I: [], a: [], s: [], id: 1 }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77), j = k => (R() - .5) * 2 * k, lk = (...a) => this.lock(H, ...a);
    // 地肌をおおう下地。生え際は額の上、こめかみで少し食い込み、もみあげへ下りる
    const line = a => a < .95 ? lerp(.1725, .168, smooth(0, .35, a)) + .010 * smooth(.35, .72, a) - .004 * smooth(.72, .95, a) : a < 1.42 ? lerp(.174, .100, smooth(.95, 1.36, a)) : a < 1.9 ? lerp(.100, .112, smooth(1.42, 1.6, a)) : lerp(.112, .030, smooth(1.9, 2.4, a));
    { const b = H.P.length / 3, nu = 96, nv = 16, v = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), y = lerp(line(a), .2315, (i / nv) ** .8); this.at(t, y, v, .0012 + .0035 * smooth(0, .25, i / nv), 1); H.P.push(v.x, y + .004 * smooth(.2, .23, y), v.z); v.set(v.x, y - .12, v.z).normalize(); H.N.push(v.x, v.y, v.z); H.a.push(((k * .37) % 1) * 1.6 - .8, .3, .3, 0); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } } }
    // 後ろへ流す束。生え際 (t, y0) から立ち上がり、頭に沿って後ろへ進み、先がとがってはねる
    const back = (t, y0, len, lift, w, up, o = {}) => { const p = this.at(t, y0, new V3(), .001, 1), s = Math.sign(p.x) || 1, C = [p.clone()], q = p.clone(), sd = Math.abs(Math.sin(t)), n = 5; const c = new V3(), nr = new V3(), d = new V3();
      for (let i = 1; i <= n; i++) { const v = i / n; nr.set(q.x * 1.15, (q.y - .125) * 1.05, q.z + .012).normalize(); d.set(p.x * -.16 * (1 - sd), .62 * (1 - v) * (1 - sd * .5) + (o.dy || 0), -1).addScaledVector(nr, -nr.dot(d.clone().set(0, .5 * (1 - v), -1))).normalize(); q.addScaledVector(d, len / n); const l = lift * smooth(0, o.k || .8, v); c.set(q.x, q.y, q.z); const rr = Math.hypot(c.x / .0745, (c.y - .125) / .107, (c.z + .006) / .096); c.sub(V0).sub(new V3(0, .125, -.006)).divideScalar(rr).add(new V3(0, .125, -.006)); q.copy(c); const e = c.clone().addScaledVector(nr, l + .003); if (v > .7) { const k = (v - .7) / .3; e.y += up * k; e.x += s * (o.out || 0) * k; e.z -= .010 * k; } C.push(e); }
      lk(C, w, o.tk || .0050, 0, { r: .55, e: o.e || 1.7, sw: .5, n: 11 }); };
    const V0 = new V3();
    // 襟足と耳の後ろ。短く、先は外へ
    for (let i = 0; i < 13; i++) { const t = lerp(2.0, 4.28, i / 12) + j(.04), l = j(.008); lk([[t, .125, .006], [t, .090, .011], [t + j(.05), .062 + l, .010], [t + j(.1), .036 + l * 1.4, .010 + R() * .010]], .0125, .006, 0, { r: .8, e: 2, sw: .4 }); }
    // 横。こめかみから耳の上を通って後ろへ
    for (const s of [1, -1]) { for (let i = 0; i < 7; i++) { const f = i / 6, t = s * lerp(1.32, .98, f); back(t + j(.03), lerp(.116, .184, f), .138 + R() * .024, .008 + f * .012 + (i % 2) * .004, .0135 + R() * .003, .004 + f * .014, { out: .010 + R() * .014, dy: -.20 * (1 - f) + j(.03), k: 1.1 }); } for (let i = 0; i < 6; i++) back(s * (1.60 + i * .12 + j(.03)), .122 + i * .013, .086 + R() * .02, .010 + (i % 2) * .005, .0115, -.004 - R() * .006, { out: .014 + R() * .010, dy: -.50 + j(.05) });
      lk([[s * 1.30, .140, .004], [s * 1.33, .115, .0045], [s * 1.36, .095, .003], [s * 1.35, .080, .001]], .0062, .003, 0, { r: .9, e: 2, sw: 0 }); }
    // 後頭部。段をずらしながら、先を外へはねさせる
    for (const [n, y1, len, f, w] of [[9, .150, .060, .020, .0130], [8, .175, .062, .026, .0130], [7, .200, .062, .030, .0125]]) for (let i = 0; i < n; i++) { const t = 3.1416 + ((i + .5) / n - .5) * 1.75 + j(.05), l = j(.010); lk([[t, y1 + .022, .006], [t, y1, .018], [t + j(.05), y1 - len * .5, .022], [t + (t - 3.1416) * .10 + j(.05), y1 - len * .85 + l, .024 + f * .5], [t + (t - 3.1416) * .16 + j(.06), y1 - len * 1.05 + l, .030 + f + R() * .012]], w, .008, 0, { r: .55, e: 1.6, sw: .4 }); }
    // 上の段。前ほど高く立ち上がる。3列に分けて、とがった先を重ねる
    for (const [n, a, y0, len, lift, up, w] of [[11, .88, 0, .105, .026, .020, .0112], [9, .74, .012, .112, .032, .026, .0110], [7, .60, .026, .100, .030, .030, .0108]]) for (let i = 0; i < n; i++) { const t = lerp(-a, a, i / (n - 1)) + j(.022), c = 1 - Math.abs(t) / 1.1; back(t, line(Math.abs(t)) + y0, len * (.86 + R() * .3), lift * (.62 + .38 * c) * (.88 + R() * .24), w * (1.05 + R() * .3), up * (.5 + R()), { out: .006 + R() * .010 + Math.abs(t) * .016, tk: .010 }); }
    // てっぺんから後ろの、立った毛先
    for (let i = 0; i < 13; i++) { const x = (i / 12 - .5) * .115 + j(.006), z = -.022 - R() * .050, y = .125 + .107 * Math.sqrt(Math.max(.05, 1 - (x / .0745) ** 2 - ((z + .006) / .096) ** 2)), h = .024 + R() * .016, p = new V3(x, y - .002, z); lk([p, p.clone().add(new V3(x * .10, h * .55, -.012)), p.clone().add(new V3(x * .26, h * .95, -.032)), p.clone().add(new V3(x * .50, h * 1.15 - .004, -.058 - R() * .012))], .0115, .0085, 0, { r: .9, e: 1.5, sw: .5 }); }
    // 額に落ちる細い2本
    lk([[.10, .174, .004], [.12, .180, .016], [.17, .164, .021], [.21, .142, .014], [.18, .124, .008]], .0034, .003, 0, { r: .7, e: 2, sw: .8 }); lk([[.17, .175, .004], [.21, .180, .015], [.28, .166, .019], [.34, .150, .012], [.33, .137, .008]], .0026, .0025, 0, { r: .7, e: 2, sw: .8 });
    const g = this.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] }); return g;
  },
  H0: () => ({ hL: { value: new V3() }, hT: { value: 0 }, hA: { value: new THREE.Color('#1f212a') }, hB: { value: new THREE.Color('#2fd6f2') } }),
  hairMat(U) { return Toon.mat({}, { flat: 0, rim: .1, kd: -1, cool: .85, key: 'kami', vertexColors: false, color: 0xffffff, uniforms: U, vary: 'uniform vec3 hA,hB;varying vec4 hV;varying vec3 hP,hN;', vs: ['attribute vec4 ha;attribute vec2 hs;uniform vec3 hL;uniform float hT;varying vec4 hV;varying vec3 hP,hN;', 'hV=ha;hP=position;hN=normal;vec3 hd=hL*hs.x*4.;float hf=smoothstep(.0,.06,position.z);hd.z*=mix(1.,hL.z<0.?.08:1.,hf);hd.y+=hf*max(0.,-hL.z)*hs.x*1.6;hd.x*=mix(1.,1.-step(hL.x*position.x,0.)*.8,smoothstep(.03,.06,abs(position.x)));transformed+=hd+vec3(sin(hT*1.7+hs.y),0.,cos(hT*1.3+hs.y*1.9))*hs.x*.030;'],
    extra: `{float u=hV.x,v=hV.y,w=fwidth(u);vec3 c=hA*(.80+.34*hV.z);c=mix(c,hB,hV.w*smoothstep(.50,.97,v));float l=0.;l+=smoothstep(.10,.0,abs(u-.42+.10*v))*.5+smoothstep(.07,.0,abs(u+.30-.08*v))*.6+smoothstep(.05,.0,abs(u+.66+.1*v))*.4;c*=1.-.42*l*smoothstep(.02,.2,v)*(1.-smoothstep(.2,.7,w));c*=mix(.62,1.,smoothstep(.0,.35,v));
     vec3 n=normalize(hP-vec3(0.,.128,-.012));float y=v+.10*(hV.z-.5)+.05*u*u;float b=smoothstep(.30,.33,y)*(1.-smoothstep(.40,.46,y+.12*u*u));c=mix(c,c*1.5+vec3(.055,.065,.09),b*smoothstep(.95,.35,abs(u+.15))*.8*step(.3,hV.z)*(.35+.65*smoothstep(.05,.45,hN.y)));diffuseColor.rgb=c;}` }); },
  make() {
    const g = new THREE.Group(), U = g.U = { ...this.U0(), ...this.H0() }, G3 = this.G3 ||= [this.face(), this.ear(1), this.ear(-1), this.hair()], m = this.skin(U), h = this.hairMat(U); m.userData.hero = h.userData.hero = 1;
    G3.forEach((q, i) => { const o = new THREE.Mesh(q, i < 3 ? m : h); o.castShadow = i < 3; o.receiveShadow = true; o.frustumCulled = false; g.add(o); }); return g;
  },
};
// 頭に付けた顔。まばたき、視線、髪の遅れを毎コマ進める
class KaoFace {
  constructor(w) { this.w = w; const g = this.g = Kao.make(); g.position.set(0, .034, .012); g.scale.setScalar(1.14); w.bones[BONE.head].add(g); this.t = 0; this.nb = 1.5; this.b = 1; this.gz = new THREE.Vector2(); this.gt = new THREE.Vector2(); this.ng = 1; this.mood = 'calm'; this.p = new V3(); this.v = new V3(); this.a = new V3(); this.live = false; this.M = new THREE.Matrix4(); }
  removeFromParent() { this.g.removeFromParent(); }
  // [笑み, 口の開き, まゆの寄せ, 目の細め]
  static MOOD = { calm: [-.30, 0, .35, .13], smile: [1, 0, -.2, .16], grin: [1.2, .8, -.3, .30], angry: [-.7, 0, 1, .12], shock: [-.2, .9, -.8, -.12] };
  wave(time) {
    const dt = clamp(time - this.t, 0, .05); this.t = time; const U = this.g.U, w = this.w, k = 1 - Math.exp(-12 * dt); let md = KaoFace.MOOD[this.mood] || KaoFace.MOOD.calm; if (this.mood === 'calm' && w.aim > .5) md = [-.45, 0, .9, .20];
    if ((this.nb -= dt) < 0) { this.b = 0; this.nb = Math.random() < .18 ? .22 : 2 + Math.random() * 3.6; } this.b = Math.min(1, this.b + dt / .20); const bl = this.b < 1 ? Math.sin(Math.min(1, this.b * 1.25) * Math.PI) : 0; this.sq = lerp(this.sq || 0, md[3], k); U.kB.value = Math.max(this.sq, bl);
    if ((this.ng -= dt) < 0) { this.ng = .8 + Math.random() * 2.4; this.gt.set((Math.random() - .5) * 1.1, (Math.random() - .5) * .5); if (Math.random() < .5 || w.aim > .3) this.gt.set(0, 0); } this.gz.lerp(this.gt, 1 - Math.exp(-26 * dt)); U.kG.value.copy(this.gz);
    U.kS.value = lerp(U.kS.value, md[0], k); U.kM.value = lerp(U.kM.value, md[1], k); U.kW.value = lerp(U.kW.value, md[2], k); U.hT.value = time;
    // 髪は、頭から少し遅れてついてくる
    this.g.updateWorldMatrix(true, false); const a = this.a.set(0, .06, -.06).applyMatrix4(this.g.matrixWorld); if (!this.live || a.distanceTo(this.p) > 1) { this.p.copy(a); this.v.set(0, 0, 0); this.live = true; } const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n && dt; i++) { this.v.addScaledVector(this.v, -9 * h); this.v.x += (a.x - this.p.x) * 170 * h; this.v.y += (a.y - this.p.y) * 260 * h; this.v.z += (a.z - this.p.z) * 170 * h; this.p.addScaledVector(this.v, h); }
    const L = U.hL.value.copy(this.p).sub(a); L.y *= .7; const l = L.length(); if (l > 1e-5) L.multiplyScalar(.12 * Math.tanh(l / .12) / l); L.applyMatrix4(this.M.extractRotation(this.g.matrixWorld).transpose());
  }
}
