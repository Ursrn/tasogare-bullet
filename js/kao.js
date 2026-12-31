// 人の顔と髪（見本）。形はその場で作り、目、まゆ、口はシェーダーで描く。単位はメートル、あご先が原点、前が +z
const Kao = {
  // なめらかな折れ線。xs は小さい順
  sp(a) { const n = a.length / 2, X = [], Y = [], m = []; for (let i = 0; i < n; i++) { X.push(a[i * 2]); Y.push(a[i * 2 + 1]); } for (let i = 0; i < n; i++) { const d = i && (Y[i] - Y[i - 1]) / (X[i] - X[i - 1]), e = i < n - 1 && (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]); m.push(!i ? e : i === n - 1 ? d : d * e <= 0 ? 0 : 2 * d * e / (d + e)); } return x => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; }; },
  // st: 人ごとの違い（js/kao2.js の Kao.ST）。輪郭の数字、肌、目、まゆ、髪の形と色
  init(st = {}) {
    const S = this.sp;
    this.W = S([0, .0165, .004, .0255, .012, .0335, .022, .0392, .035, .0484, .05, .0560, .07, .0628, .09, .0668, .115, .0702, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0]);
    this.F = S([0, .0668, .006, .0740, .014, .0771, .024, .0769, .033, .0766, .038, .0800, .045, .0816, .052, .0816, .062, .0805, .08, .0815, .1, .0838, .118, .0878, .14, .0900, .165, .0875, .19, .0765, .21, .0580, .224, .033, .232, .0]);
    this.R = S([0, .03, .04, .062, .07, .079, .1, .0925, .14, .1010, .17, .0970, .2, .0775, .22, .045, .232, 0]);
    this.J = S([0, 0, .35, .0004, .7, .0036, 1.0, .0135, 1.22, .0250, 1.42, .0370, 1.6, .0510, 1.9, .0560, 3.1416, .050]);
    this.NZ = S([.0585, 0, .0625, .0085, .0665, .0142, .0705, .0158, .076, .0138, .088, .0088, .1, .0048, .112, .0018, .122, 0]); this.NW = S([.058, .0085, .066, .0078, .075, .0062, .09, .0056, .12, .0075]); for (const k in st.shape || {}) this[k] = S(st.shape[k]);
  },
  // 頭の表面。th は正面が 0
  at(th, y, o = new V3(), off = 0, plain) {
    const w = this.W(y) + off, c = Math.cos(th), s = Math.sin(th), f = c > 0 ? this.F(y) + off : this.R(y) + off, e = 2 / (c > 0 ? 2.25 : 2.1), x = Math.sign(s) * Math.abs(s) ** e * w; let z = Math.sign(c) * Math.abs(c) ** e * f;
    if (c > 0 && !plain) { const ax = Math.abs(x); z += this.NZ(y) * Math.exp(-((ax / this.NW(y)) ** 2)); z -= .0052 * Math.exp(-(((ax - .031) / .017) ** 2) - ((y - .1045) / .0125) ** 2); z -= .0022 * Math.exp(-(((ax - .012) / .008) ** 2) - ((y - .108) / .014) ** 2); z += .0016 * Math.exp(-(((ax - .036) / .016) ** 2) - ((y - .066) / .016) ** 2); z += .0014 * Math.exp(-((x / .013) ** 2) - ((y - .0375) / .0032) ** 2) + .0009 * Math.exp(-((x / .014) ** 2) - ((y - .0455) / .0028) ** 2) - .0012 * Math.exp(-((x / .016) ** 2) - ((y - .0415) / .0016) ** 2); }
    return o.set(x, y, z);
  },
  geo(P, N, I, extra = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); for (const k in extra) g.setAttribute(k, new THREE.Float32BufferAttribute(extra[k][0], extra[k][1])); return g; },
  face() {
    const nu = 68, P = [], N = [], I = [], th = []; for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1; th.push(Math.PI * Math.sign(u) * lerp(Math.abs(u), Math.abs(u) ** 2.1, .72)); }
    const rows = [], v = new V3(), a = new V3(), b = new V3(), ny = 50;
    // 首、あごの裏、顔、頭の順に輪を重ねる
    const nk = (t, h) => [Math.sin(t) * lerp(.0405, .052, h), lerp(.034, -.115, h) - Math.max(0, Math.cos(t)) * .022 * (1 - h), Math.cos(t) * lerp(.043, .050, h) - lerp(.024, .042, h)];
    for (let j = 0; j < 9; j++) rows.push(th.map(t => nk(t, 1 - j / 8))); for (let j = 1; j < 7; j++) rows.push(th.map(t => { const q = nk(t, 0), k = j / 7, e = this.at(t, this.J(Math.abs(t)), a); return [lerp(q[0], e.x, k), lerp(q[1], e.y, Math.sin(k * 1.571) ** 1.5) - .004 * Math.sin(k * 3.14) * Math.max(0, Math.cos(t)), lerp(q[2], e.z, k)]; }));
    for (let j = 0; j <= ny; j++) { const s = j / ny; rows.push(th.map(t => { const y0 = this.J(Math.abs(t)), y = lerp(y0, .2318, s < .02 ? s : s); const p = this.at(t, y, a); return [p.x, p.y, p.z]; })); }
    for (const r of rows) for (const p of r) P.push(...p); const n = nu + 1; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < nu; i++) { const q = j * n + i; I.push(q, q + 1, q + n + 1, q, q + n + 1, q + n); }
    const g = this.geo(P, null, I, { nk: [rows.flatMap((r, j) => r.map(() => j < 15 ? 1 : 0)), 1] }), G = g.attributes.normal, Q = g.attributes.position;
    // 影がきれいに割れるよう、顔の向きをなめらかな玉に近づける
    for (let i = 0; i < G.count; i++) { v.fromBufferAttribute(G, i); a.fromBufferAttribute(Q, i); const face = smooth(-.035, .0, a.z) * smooth(-.004, .004, a.y) * (i >= 15 * n ? 1 : 0); b.set(a.x * 1.15, (a.y - .095) * .42, a.z + .028).normalize(); v.lerp(b, face * .82).normalize(); G.setXYZ(i, v.x, v.y, v.z); }
    for (let j = 0; j < 15; j++) for (let i = 0; i <= nu; i++) { const k = smooth(13.5, 8, j); v.fromBufferAttribute(G, j * n + i); b.set(Math.sin(th[i]), -.12 * (1 - k), Math.cos(th[i])).normalize(); v.lerp(b, .92).normalize(); G.setXYZ(j * n + i, v.x, v.y, v.z); }
    for (let j = 0; j < rows.length; j++) { const p = j * n, q = p + nu; for (const k of [p, q]) G.setX(k, 0); } return g;
  },
  ear(sd) {
    const P = [], I = [], n = 20, m = 9, out = new V3(); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const r = j / m, t = i / n * 6.2832, c = Math.cos(t), s = Math.sin(t), ry = s > 0 ? .030 : .0285, rx = (s > 0 ? .0175 : lerp(.0165, .0085, -s)) * (c > 0 ? .75 : 1); const X = c * rx * r, Y = s * ry * r, rim = Math.exp(-(((r - .84) / .13) ** 2)) * smooth(-1.05, -.4, s + (c < 0 ? .4 : 0)), inner = Math.exp(-(((r - .42) / .16) ** 2)) * .55 * smooth(-.4, .5, -c + .3); const h = .0035 + .0050 * rim + .0035 * inner - .010 * r ** 7; const back = -X; out.set(h + back * .34, Y, X); P.push(sd * (.0675 + out.x), .092 + Y + X * .18, -.004 + X * .94); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; sd < 0 ? I.push(q, q + n + 1, q + n + 2, q, q + n + 2, q + 1) : I.push(q, q + n + 2, q + n + 1, q, q + 1, q + n + 2); } return this.geo(P, null, I, { nk: [new Array(P.length / 3).fill(-1), 1] });
  },
  // 1人ぶんの値。まばたきや視線は人ごとに変わる
  U0: st => ({ kE: { value: new THREE.Vector4(...(st.eye || [.035, .0096, .0050, 1])) }, kJ: { value: new THREE.Vector4(...(st.brow || [1, 0, 0, 1])) }, kA: { value: new THREE.Vector4(...(st.mark || [0, 0, 0, 0])) }, kB: { value: .16 }, kG: { value: new THREE.Vector2() }, kS: { value: -.12 }, kM: { value: 0 }, kW: { value: .35 }, kI: { value: new THREE.Color(st.iris || '#30323f') }, kH: { value: new THREE.Color(st.browc || '#2a2c38') } }),
  // 目、まゆ、口、鼻の影。kB まばたき、kG 視線、kS 笑み、kM 口の開き、kW まゆの寄せ
  SK: `uniform float kB,kS,kM,kW;uniform vec2 kG;uniform vec3 kI,kH;uniform vec4 kE,kJ,kA;varying vec3 kP;varying vec3 kN;varying float kX,kNk;
  float seg(float a,float b,float x,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}`,
  PAINT: `{vec2 p=kP.xy;float aa=max(fwidth(p.y),fwidth(p.x))*.75+1e-5,fr=smoothstep(.1,.35,kN.z)*step(0.,kP.z);vec3 c=diffuseColor.rgb;const vec3 LN=vec3(.16,.070,.060);float ax=abs(p.x),sd=sign(p.x);
   c=mix(c,vec3(1.,.50,.42),.05*exp(-pow((ax-.040)/.017,2.)-pow((p.y-.073)/.010,2.))*fr);
   c=mix(c,c*vec3(.74,.55,.50),.75*exp(-pow(p.x/.0085,2.)-pow((p.y-.0605)/.0024,2.))*fr);c=mix(c,LN,.55*exp(-pow((ax-.0042)/.0017,2.)-pow((p.y-.0600)/.0009,2.))*fr);
   c=mix(c,vec3(1.,.93,.88),.55*exp(-pow((p.x+.0008)/.0016,2.)-pow((p.y-.0715)/.0030,2.))*fr);
   if(kNk>.02){float nk=smoothstep(.45,.55,kNk),e=-.040+.55*max(0.,ax-.012)-.10*p.x,sh=smoothstep(e-aa,e+aa,p.y),m=mix(.0065,.0480,smoothstep(-.112,.030,p.y)),d=ax-m,w=smoothstep(-.115,-.09,p.y)*smoothstep(-.034,-.012,kP.z)*(1.-smoothstep(-.012,.004,p.y));
    c*=mix(vec3(1.),vec3(.57,.53,.55),nk*sh);c=mix(c,c*vec3(.70,.62,.62),nk*w*(1.-sh)*smoothstep(-.0085,-.0005,d)*(1.-smoothstep(0.,aa*1.5,d)));c=mix(c,LN*.9,nk*w*.55*(1.-smoothstep(.0003,.0003+aa*1.4,abs(d))));
    float ap=length((p-vec2(0.,-.052))/vec2(.0062,.0080));c=mix(c,c*vec3(.74,.66,.66),nk*(1.-sh)*step(0.,kP.z)*smoothstep(1.,.92,ap)*smoothstep(.62,.70,length((p-vec2(.0012,-.0495))/vec2(.0062,.0080))));}
   if(kNk<-.5){vec2 q=vec2((kP.z+.004)/.94,p.y-.092);float u=length((q-vec2(0.,.001))/vec2(.0150,.0268)),b=length((q-vec2(.0025,-.0035))/vec2(.0068,.0135)),t=atan(q.y,q.x);c=mix(c,c*vec3(.74,.60,.56),smoothstep(1.,.93,u)*smoothstep(.70,.76,length((q-vec2(.0012,-.003))/vec2(.0150,.0268))));c=mix(c,c*vec3(.60,.46,.43),smoothstep(1.,.90,b)*.9);
    c=mix(c,LN*.8,.8*(1.-smoothstep(.030,.030+aa*70.,abs(u-.80)))*smoothstep(-.012,-.004,q.y)*smoothstep(.013,.006,q.x));c=mix(c,LN*.8,.75*(1.-smoothstep(.05,.05+aa*110.,abs(b-1.)))*step(q.x,.004)*step(q.y,.008));}
   {float g=fwidth(kNk)+1e-5;c=mix(c,LN*.7,(1.-smoothstep(.8,1.9,abs(kNk-.5)/g))*step(kP.z,.090)*step(.0,kP.z+.004)*.85);}
   c=mix(c,c*vec3(.76,.64,.61),smoothstep(.158,.172,p.y+.10*max(0.,ax-.040)+.0015*sin(p.x*420.))*fr);
   c=mix(c,c*vec3(.78,.66,.63),.95*smoothstep(.0,.0008,-p.x-.0012-(.0725-p.y)*.09)*smoothstep(.0068,.0030,-p.x+(p.y-.0625)*.12)*seg(.0635,.0800,p.y,.0035)*fr);
   {float s=-sign(kX+.001),k=smoothstep(.12,.40,abs(kX))*(1.-smoothstep(.75,.95,abs(kX))),y=p.y,x=p.x*s,nx=mix(.0026,.0024,smoothstep(.064,.090,y))+.0030*smoothstep(.092,.104,y);c=mix(c,c*vec3(.76,.62,.59),k*step(nx,x)*smoothstep(.0085,.0070,x-(y-.066)*.10)*seg(.0635,.1010,y,.0015)*fr);c=mix(c,LN*.35,k*(1.-smoothstep(.00042,.00042+aa*1.5,abs(x-nx)))*seg(.0635,.0940,y,.005)*fr);float ny=.0596+.35*max(0.,.0062-x)*.35;c=mix(c,LN*.55,(.35+.65*k)*(1.-smoothstep(.00026,.00026+aa*1.4,abs(y-ny)))*seg(.0006,.0060,x,.0008)*fr);}
   /* 口 */ {float w=.0136+.0022*max(kS,0.),t=ax/w,my=.0402+(kS*.0042-.0002)*t*t*t+.00022*exp(-t*t*9.)*-1.,op=kM*.0062*max(0.,1.-t*t);float e=p.y-my;float lip=exp(-pow(t*.95,4.));c=mix(c,vec3(.90,.47,.45),.12*lip*seg(-.0058-op,.0032,e,.0012)*fr);float in1=smoothstep(-aa,aa,op-abs(e+op*.35))*step(.0001,op);c=mix(c,vec3(.36,.08,.10),in1*fr);c=mix(c,vec3(.97),in1*smoothstep(.0,.0006,e+op*.35-op*.45)*fr);float th=mix(.00070,.00042,t*t);c=mix(c,LN*.35,(1.-smoothstep(th-aa*.5,th+aa,min(abs(e-op*.65),abs(e+op*1.35))))*(1.-smoothstep(.98,1.03,t))*fr);c=mix(c,vec3(.36,.24,.20),.95*exp(-pow(p.x/.0062,4.)-pow((p.y-.0318+op*1.2)/.0011,2.))*fr);c=mix(c,vec3(1.,.90,.88),.18*exp(-pow((p.x+.002)/.0035,2.)-pow((p.y-.0383+op*1.2)/.0008,2.))*fr);}
   /* 目 */ {const float EX=.0326,EW=.0200,EY=.1010;vec2 q=vec2(ax-EX,p.y-EY);float t=q.x/EW,a=clamp(t*.5+.5,0.,1.),ti=kE.x*q.x+.0012*exp(-pow((t+1.)/.22,2.))*-1.;float U=ti+kE.y*pow(a,.44)*pow(1.-a,.29),L=ti-kE.z*2.60*pow(a,.80)*pow(1.-a,.60)+kS*.0011*(1.-t*t),Uo=mix(U,L+.0002,kB);
    float in1=smoothstep(-aa,aa,Uo-q.y)*smoothstep(-aa,aa,q.y-L)*step(abs(t),1.);
    c=mix(c,c*vec3(.72,.58,.54),.75*exp(-pow((t-.05)/.98,4.))*seg(U,U+.0036,q.y,.0005)*fr);c=mix(c,c*vec3(.70,.56,.52),.65*exp(-pow((ax-.0165)/.0065,2.)-pow((p.y-.1085)/.0050,2.))*fr);
    if(in1>0.){vec3 s=mix(vec3(.90,.90,.92),vec3(.42,.42,.52),smoothstep(.0052,.0012,Uo-q.y+.0008*t));s=mix(s,vec3(.95,.70,.68),smoothstep(-.80,-.98,t)*.8);
     vec2 g=vec2(kG.x*sd,kG.y),d=(q-vec2(-.0002,.0019)-g*vec2(.0045,.0026))/(vec2(.0080,.0088)*kE.w);float r=length(d),an=atan(d.y,d.x);
     float ray=.5+.5*sin(an*23.+sin(an*7.)*2.);vec3 ir=mix(kI*.20,kI*.95,smoothstep(.75,-.85,d.y));ir+=kI*vec3(1.1,1.2,.9)*.75*smoothstep(.95,.45,r)*smoothstep(-.05,-.75,d.y)*(.65+.35*ray);ir*=.86+.14*ray;ir=mix(ir,kI*.12,smoothstep(.80,.93,r));ir=mix(ir,vec3(.010,.011,.016),1.-smoothstep(.34,.40,length(d*vec2(1.12,.95))));ir=mix(ir,kI*.55,.7*seg(.40,.47,r,.02));ir*=mix(.42,1.,smoothstep(.0008,.0042,Uo-q.y));
     s=mix(s,ir,1.-smoothstep(1.-aa*90.,1.+aa*90.,r));vec2 h=vec2(d.x*sd,d.y);s=mix(s,vec3(1.35),1.-smoothstep(.9,1.05,length((h-vec2(-.30,.36))/vec2(.15,.13))));s=mix(s,vec3(1.15,1.1,1.05),0.);c=mix(c,s,in1*fr);}
    float x2=max(q.x-EW,0.),e=q.y-Uo-x2*mix(-.10,-.3,kB),T=mix(.00165,.00330,smoothstep(-1.,.75,t))*(1.-smoothstep(.98,1.12,t))*smoothstep(-1.06,-.9,t);T+=.00020*pow(max(0.,sin(t*13.+.6)),6.)*smoothstep(.1,.5,t)*(1.-smoothstep(1.,1.2,t));
    vec3 lc=mix(vec3(.045,.022,.032),vec3(.012,.010,.018),smoothstep(-.6,.6,t));c=mix(c,lc,smoothstep(-aa,aa,T-e)*smoothstep(-aa*1.5,aa,e+.0006+.0004*step(1.,t)*0.)*step(-1.06,t)*step(t,1.10)*fr);
    c=mix(c,LN*.8,.92*(1.-smoothstep(.00028,.00028+aa*1.6,abs(q.y-mix(U,L+.0050,kB)-.0034+.0004*t)))*seg(-.70,.80,t,.10)*fr);
    c=mix(c,vec3(.20,.09,.10),.85*(1.-smoothstep(.00026*(.4+a),.00026+aa*1.4,abs(q.y-L+.0001)))*seg(-.25,1.02,t,.18)*fr);}
   /* まゆ */ {float t=(ax-.0122)/.0480,y0=.1152+kJ.y+kJ.z*t+.0080*pow(max(t,0.),.9)-.0110*pow(max(t-.45,0.),1.5)-kW*.0036*(1.-t)+kS*.0010,T=mix(.0037,.0027,t)*kJ.x*smoothstep(1.02,.55,t)*smoothstep(-.06,.10,t);float n=0.;float e=abs(p.y-y0-.0006)-T-n;c=mix(c,kH*.10,(1.-smoothstep(-aa,aa,e))*step(-.06,t)*step(t,1.02)*fr);}
   /*個性*/diffuseColor.rgb=c;}`, MORE: '',
  skin(U, st) { return Toon.mat({}, { flat: 0, rim: .35, lamp: .4, last: 'float mx=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(mx>1.)outgoingLight*=(1.+(mx-1.)*.2)/mx;', kd: -1, key: 'kao', vertexColors: false, color: st.skin || 0xdab8a0, uniforms: U, vary: this.SK, extra: this.PAINT.replace('/*個性*/', this.MORE), vs: ['attribute float nk;varying vec3 kP;varying vec3 kN;varying float kX,kNk;', 'kNk=nk;kP=position;kN=normal;{vec3 kc=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-vec3(0.,.08,.08);kX=kc.x/length(kc);}'] }); },
  // 頭をひと回り大きくした面。髪の束はこの上を流れて、下では垂れる
  hull(th, y, off, o = new V3()) { const yy = Math.max(y, .118), k = Math.min(1, (.118 - Math.min(y, .118)) / .12); this.at(th, Math.min(yy, .2315), o, 0, 1); const r = Math.hypot(o.x, o.z) || 1e-6, c = off * lerp(1, .70, Math.sin(th) ** 2) * (1 - smooth(.19, .232, yy) * .75); o.x += Math.sin(th) * c; o.z += Math.cos(th) * c; if (Math.cos(th) < 0) o.z += k * .030 * -Math.cos(th); o.x *= 1 - k * .10; o.y = y + (off * 1.15 + .004) * smooth(.15, .225, yy); return o; },
  // 髪の束。c: [横の角度, 高さ, 浮き] の並び。w: 幅、tk: 厚み、tint: 毛先の色の強さ
  lock(H, c, w, tk = .0045, tint = 0, o = {}) {
    const n = this.lo ? Math.ceil((o.n || 12) * .6) : o.n || 12, m = this.lo ? 5 : 7, P3 = c.map(q => q.isVector3 ? q : this.hull(q[0], q[1], q[2])), cu = new THREE.CatmullRomCurve3(P3, false, 'centripetal'), base = H.P.length / 3, id = H.id++, T = new V3(), A = new V3(), B = new V3(), N = new V3(), L = cu.getLength(), rnd = (id * .618) % 1;
    for (let j = 0; j <= n; j++) { const v = j / n, p = cu.getPoint(v); cu.getTangent(v, T); N.set(p.x, Math.max(0, p.y - .13) * 1.3, p.z + .012).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); A.crossVectors(T, N).normalize(); const tw = (o.tw || 0) * v; if (tw) { A.applyAxisAngle(T, tw); N.applyAxisAngle(T, tw); } const W = w * lerp(o.r ?? .55, 1, smooth(0, .3, v)) * Math.pow(Math.max(0, 1 - Math.pow(v, o.e || 2.6)), .8), K = tk * (1 - v * v * .7) * Math.min(1, W / w * 1.6 + .02);
      for (let i = 0; i < m; i++) { const u = i / (m - 1) * 2 - 1, top = 1 - u * u; H.P.push(p.x + A.x * u * W + N.x * K * top, p.y + A.y * u * W + N.y * K * top, p.z + A.z * u * W + N.z * K * top); B.copy(N).addScaledVector(A, u * .95).normalize(); H.N.push(B.x, B.y, B.z); H.a.push(u, v, rnd, tint); H.s.push(v * v * L * (o.sw ?? 1), id * 1.7); }
      const a = base + j * (m + 1); H.P.push(p.x - N.x * K * .35, p.y - N.y * K * .35, p.z - N.z * K * .35); H.N.push(-N.x, -N.y, -N.z); H.a.push(0, v, rnd, tint); H.s.push(v * v * L * (o.sw ?? 1), id * 1.7);
      if (j < n) { const b = a + m + 1; for (let i = 0; i < m - 1; i++) H.I.push(a + i, a + i + 1, b + i + 1, a + i, b + i + 1, b + i); H.I.push(a + m - 1, a + m, b + m, a + m - 1, b + m, b + m - 1, a + m, a, b, a + m, b, b + m); } }
  },
  hair() {
    const H = { P: [], N: [], I: [], a: [], s: [], id: 1 }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77), j = k => (R() - .5) * 2 * k, lk = (...a) => this.lock(H, ...a);
    // 地肌をおおう下地。生え際は額の上、こめかみで少し食い込み、もみあげへ下りる
    const line = a => a < .95 ? lerp(.1725, .168, smooth(0, .35, a)) + .010 * smooth(.35, .72, a) - .004 * smooth(.72, .95, a) : a < 1.42 ? lerp(.174, .100, smooth(.95, 1.36, a)) : a < 1.9 ? lerp(.100, .112, smooth(1.42, 1.6, a)) : lerp(.112, .030, smooth(1.9, 2.4, a));
    { const b = H.P.length / 3, nu = 216, nv = 14, v = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), zg = i ? 0 : [0, .30, .72, 1, .38, .10][k % 6] * (.0030 + .0120 * ((Math.floor(k / 6) * .618 + .2) % 1) ** 1.6) * (1 - smooth(1.36, 1.5, a)) - .0015, y = lerp(line(a) - zg, .2315, (i / nv) ** .8); this.at(t, y, v, .0012 + .0085 * smooth(.08, .55, i / nv) * (1 - .5 * smooth(1.9, 2.4, a) * (1 - smooth(.1, .5, i / nv))), 1); H.P.push(v.x, y + .004 * smooth(.2, .23, y), v.z); v.set(v.x, y - .12, v.z).normalize(); H.N.push(v.x, v.y, v.z); H.a.push(((k * (96 / 216) * .37) % 1) * 1.6 - .8, .3, .1, 0); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } } }
    // 後ろへ流す太い束。al: 頭のてっぺんを 0、耳の上を ±1.5 とした横の角度、ps: 前から後ろへの角度
    const at = (al, ps, off) => { const x = Math.sin(ps) * Math.sin(al), y = Math.sin(ps) * Math.cos(al), z = Math.cos(ps), k = smooth(1.45, 2.7, ps); return new V3(x * (.0745 + off), .125 + y * (.107 + off) - k * .060, -.006 + z * (.096 + off) + k * .006); };
    const root = a => { a = Math.abs(a); return lerp(.475, 1.03, smooth(.15, 1.45, a)) + .10 * Math.exp(-(((a - .72) / .26) ** 2)) - .03 * Math.exp(-((a / .16) ** 2)); };
    const flow = (al, p0, len, o0, o1, w, hook, o = {}) => { const C = [], s = Math.sign(al) || 1, sk = o.sk || 0, fl = 1 - .92 * smooth(.75, 1.35, Math.abs(al)); o0 = lerp(Math.min(o0, .003), o0, fl); for (let i = 0; i <= 4; i++) { const v = i / 4; C.push(at(al + sk * v * v, p0 + len * v, lerp(o0, o1, Math.sin(v * 1.5708)))); }
      // 毛先は外へ出てから、上へ巻いてはねる
      const a = C[3], b = C[4], d = b.clone().sub(a).normalize(), nr = b.clone().sub(new V3(0, .120, -.012)).normalize(); C.push(b.clone().addScaledVector(d, hook * .75).addScaledVector(nr, hook * .22 * fl)); C.push(b.clone().addScaledVector(d, hook * 1.55).addScaledVector(nr, hook * .62 * fl).add(new V3(s * (o.out || 0) * fl, (o.up ?? .3) * hook * fl, 0))); lk(C, w, (o.tk || .0105) * lerp(.6, 1, fl), 0, { r: o.r ?? .4, e: 3.8, sw: .35, n: 16 }); };
    // 襟足
    for (let i = 0; i < 11; i++) { const t = lerp(1.98, 4.30, i / 10) + j(.04), l = j(.007); lk([[t, .125, .008], [t, .090, .012], [t + j(.03), .060 + l, .009], [t + j(.08), .030 + l * 1.4, .008 + R() * .006]], .0150, .007, 0, { r: .8, e: 2.2, sw: .3 }); }
    // 後ろから前の順に、段を重ねる
    for (const [n, a, p0, len, o0, o1, w, hk] of [[9, 1.45, 1.98, .72, .012, .026, .0185, .026], [10, 1.55, 1.62, .84, .014, .031, .0185, .028], [9, 1.50, 1.28, .80, .014, .035, .0180, .030], [9, 1.36, .92, .84, .010, .036, .0165, .030]]) for (let i = 0; i < n; i++) { const al = lerp(-a, a, (i + (n % 2 ? .0 : .5) * 0) / (n - 1)) + j(.06), q = Math.abs(al), sd = smooth(.6, 1.5, q); flow(al, Math.max(p0 + j(.08), root(al) + .10), len * (.9 + R() * .25), o0, o1 * lerp(1, .26, sd), w * lerp(1, .85, sd) * (.92 + R() * .22), hk * (.7 + R() * .55) * lerp(1, .75, sd), { out: .006 + R() * .006, up: lerp(.22, .02, sd), sk: j(.10) }); }
    // 生え際の段。根元は細く分かれ、すぐ太くまとまって立ち上がる
    for (let i = 0; i < 13; i++) { const al = lerp(-1.16, 1.16, i / 12) + j(.035), q = Math.abs(al), sd = smooth(.5, 1.4, q); flow(al, root(al) + lerp(-.02, .07, sd), lerp(.98, .90, sd) * (.92 + R() * .2), lerp(.002, -.003, sd), lerp(.036, .009, sd), .0150 * (.92 + R() * .22), .026 * (.7 + R() * .5), { out: .005, up: lerp(.25, 0, sd), sk: j(.08), r: lerp(.55, .12, sd), tk: .0085 }); }
    for (let i = 0; i < 22; i++) { const al = lerp(-1.22, 1.22, i / 21) + j(.03); flow(al, root(al) - .02 - R() * .035 + .07 * smooth(.8, 1.3, Math.abs(al)), .46, .0015, .018, .0062, .006, { r: .12, tk: .003 }); }
    // もみあげと、耳の後ろ
    for (const s of [1, -1]) { lk([[s * 1.26, .158, -.006], [s * 1.30, .120, .0055], [s * 1.345, .096, .004], [s * 1.36, .076, .001]], .0098, .004, 0, { r: .9, e: 1.9, sw: 0 }); for (let i = 0; i < 3; i++) lk([[s * (1.72 + i * .14), .150, -.008], [s * (1.78 + i * .14), .134, .006], [s * (1.86 + i * .14), .110, .016], [s * (1.90 + i * .14), .074, .012], [s * (1.92 + i * .15), .040 - i * .004, .010 + i * .003]], .0125, .007, 0, { r: .7, e: 2, sw: .3 }); }
    // 額に落ちる束。左は眉まで、右はこめかみの外へ
    lk([at(.36, .50, .002), at(.36, .56, .017), new V3(.030, .176, .1015), new V3(.036, .158, .1010), new V3(.0385, .140, .0965), new V3(.0365, .124, .0915)], .0050, .004, 0, { r: .7, e: 2.4, sw: .7, n: 16 });
    lk([at(-.95, .80, .002), at(-.98, .84, .015), new V3(-.073, .168, .058), new V3(-.082, .150, .062), new V3(-.0855, .132, .062), new V3(-.0915, .116, .060)], .0052, .004, 0, { r: .7, e: 2.2, sw: .7, n: 16 });
    lk([at(-.80, .74, .002), at(-.82, .78, .012), new V3(-.063, .172, .071), new V3(-.0725, .156, .070), new V3(-.0750, .142, .067)], .0034, .003, 0, { r: .7, e: 2.2, sw: .7, n: 14 });
    const g = this.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] }); return g;
  },
  H0: st => ({ hS: { value: new THREE.Color().setRGB(...(st.shine || [.060, .082, .120])) }, hC: { value: new THREE.Vector4(...(st.root || [0, 0, 0, 0])) }, hL: { value: new V3() }, hT: { value: 0 }, hA: { value: new THREE.Color(st.hair || '#15171e') }, hB: { value: new THREE.Color(st.tip || '#2fd6f2') } }),
  hairMat(U) { return Toon.mat({}, { flat: 0, rim: 0, kd: -1, cool: .85, key: 'kami', vertexColors: false, color: 0xffffff, uniforms: U, vary: 'uniform vec3 hA,hB,hS;uniform vec4 hC;varying vec4 hV;varying vec3 hP,hN;', vs: ['attribute vec4 ha;attribute vec2 hs;uniform vec3 hL;uniform float hT;varying vec4 hV;varying vec3 hP,hN;', 'hV=ha;hP=position;hN=normal;vec3 hd=hL*hs.x*4.;float hf=smoothstep(.0,.06,position.z);hd.z*=mix(1.,hL.z<0.?.08:1.,hf);hd.y+=hf*max(0.,-hL.z)*hs.x*1.6;hd.x*=mix(1.,1.-step(hL.x*position.x,0.)*.8,smoothstep(.03,.06,abs(position.x)));transformed+=hd+vec3(sin(hT*1.7+hs.y),0.,cos(hT*1.3+hs.y*1.9))*hs.x*.030;'],
    extra: `{float u=hV.x,v=hV.y,w=fwidth(u);vec3 c=hA*(.80+.34*hV.z);c=mix(c,hC.rgb,hC.a*(1.-smoothstep(.06,.34,v+.1*(hV.z-.5))));c=mix(c,hB,hV.w*smoothstep(.50,.97,v));float l=0.;l+=smoothstep(.10,.0,abs(u-.42+.10*v))*.5+smoothstep(.07,.0,abs(u+.30-.08*v))*.6+smoothstep(.05,.0,abs(u+.66+.1*v))*.4;c*=1.-.42*l*smoothstep(.02,.2,v)*(1.-smoothstep(.2,.7,w));c*=mix(.62,1.,smoothstep(.0,.35,v));
     vec3 n=normalize(hP-vec3(0.,.128,-.012));float y=v+.12*(hV.z-.5)+.05*u*u,st=smoothstep(.15,.75,sin(u*8.+hV.z*31.)*.6+sin(u*19.+hV.z*17.)*.45);float b=smoothstep(.24,.30,y+.03*st)*(1.-smoothstep(.36,.48,y+.05*(1.-st)));c=mix(c,hS,b*st*smoothstep(.98,.6,abs(u))*step(.22,hV.z)*(1.-smoothstep(.055,.074,abs(hP.x))*smoothstep(-.02,.03,hP.z+.03))*(.3+.7*smoothstep(.0,.45,hN.y)));diffuseColor.rgb=c;}` }); },
  G3: {}, ST: { hito: {} },
  make(name = 'hito') {
    const st = this.ST[name]; const lo = Gfx.q < 1 ? 1 : 0, g = new THREE.Group(), U = g.U = { ...this.U0(st), ...this.H0(st) }, G3 = this.G3[name + lo] ||= (this.lo = lo, this.init(st), [this.face(), this.ear(1), this.ear(-1), this[st.cut || 'hair']()].concat(this.init() || [])), m = this.skin(U, st), h = this.hairMat(U); m.userData.hero = h.userData.hero = 1;
    G3.forEach((q, i) => { const o = new THREE.Mesh(q, i < 3 ? m : h); o.castShadow = i < 3; o.receiveShadow = true; o.frustumCulled = false; g.add(o); }); return g;
  },
};
// 頭に付けた顔。まばたき、視線、髪の遅れを毎コマ進める
class KaoFace {
  constructor(w, n = 'hito') { this.w = w; this.st = Kao.ST[n]; const g = this.g = Kao.make(n); g.position.set(0, .034, .012); g.scale.setScalar(1.14); w.bones[BONE.head].add(g); this.t = 0; this.nb = 1.5; this.b = 1; this.gz = new THREE.Vector2(); this.gt = new THREE.Vector2(); this.ng = 1; this.mood = 'calm'; this.p = new V3(); this.v = new V3(); this.a = new V3(); this.live = false; this.M = new THREE.Matrix4(); }
  removeFromParent() { this.g.removeFromParent(); }
  // [笑み, 口の開き, まゆの寄せ, 目の細め]
  static MOOD = { calm: [-.12, 0, .30, .16], smile: [1, 0, -.2, .16], grin: [1.2, .8, -.3, .30], angry: [-.7, 0, 1, .12], shock: [-.2, .9, -.8, -.12] };
  wave(time) {
    const dt = clamp(time - this.t, 0, .05); this.t = time; const U = this.g.U, w = this.w, k = 1 - Math.exp(-12 * dt); let md = (this.mood === 'calm' && this.st.calm) || KaoFace.MOOD[this.mood] || KaoFace.MOOD.calm; if (this.mood === 'calm' && w.aim > .5) md = [-.45, 0, .9, .20];
    if ((this.nb -= dt) < 0) { this.b = 0; this.nb = Math.random() < .18 ? .22 : 2 + Math.random() * 3.6; } this.b = Math.min(1, this.b + dt / .20); const bl = this.b < 1 ? Math.sin(Math.min(1, this.b * 1.25) * Math.PI) : 0; this.sq = lerp(this.sq || 0, md[3], k); U.kB.value = Math.max(this.sq, bl);
    if ((this.ng -= dt) < 0) { this.ng = .8 + Math.random() * 2.4; this.gt.set((Math.random() - .5) * 1.1, (Math.random() - .5) * .5); if (Math.random() < .5 || w.aim > .3) this.gt.set(0, 0); } this.gz.lerp(this.gt, 1 - Math.exp(-26 * dt)); U.kG.value.copy(this.gz);
    U.kS.value = lerp(U.kS.value, md[0], k); U.kM.value = lerp(U.kM.value, md[1], k); U.kW.value = lerp(U.kW.value, md[2], k); U.hT.value = time;
    // 髪は、頭から少し遅れてついてくる
    this.g.updateWorldMatrix(true, false); const a = this.a.set(0, .06, -.06).applyMatrix4(this.g.matrixWorld); if (!this.live || a.distanceTo(this.p) > 1) { this.p.copy(a); this.v.set(0, 0, 0); this.live = true; } const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n && dt; i++) { this.v.addScaledVector(this.v, -9 * h); this.v.x += (a.x - this.p.x) * 170 * h; this.v.y += (a.y - this.p.y) * 260 * h; this.v.z += (a.z - this.p.z) * 170 * h; this.p.addScaledVector(this.v, h); }
    const L = U.hL.value.copy(this.p).sub(a); L.y *= .7; const l = L.length(); if (l > 1e-5) L.multiplyScalar(.12 * Math.tanh(l / .12) / l); L.applyMatrix4(this.M.extractRotation(this.g.matrixWorld).transpose());
  }
}
