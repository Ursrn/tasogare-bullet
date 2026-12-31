// BLACK DOSSIER の素顔。6人の顔と髪。数字の意味は js/kao2.js と同じ
// mark の負の数はこの6人だけの印。x: -1 整えた口ひげとあごひげ、-2 うすい無精ひげ。y: -1 目もとのしわ。z: -1 左まゆからほおへの刀傷
Object.assign(Kao.ST, {
  // GODFATHER：渋い年長者。彫りの深い目、整えたひげ、こめかみに白髪
  dgod: { hat: .05, neck: -.045, skin: 0xd2a88a, iris: '#6a5a3a', browc: '#2a2624', eye: [.012, .0086, .0044, .92], brow: [1.22, -.0016, .0010, 1], mark: [-1, -1, 0, 0], calm: [.10, 0, .55, .22], cut: 'hairDgod', hair: '#1b1a1d', tip: '#9a9ca4', shine: [.10, .10, .115],
    shape: { W: [0, .0200, .004, .0300, .012, .0385, .022, .0446, .035, .0522, .05, .0588, .07, .0645, .09, .0676, .115, .0704, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0], J: [0, 0, .35, .0004, .7, .0028, 1.0, .0112, 1.22, .0224, 1.42, .0350, 1.6, .0498, 1.9, .0555, 3.1416, .050], NW: [.058, .0090, .066, .0082, .075, .0066, .09, .0060, .12, .0078] } },
  // 義侠：いちばん鋭い目。太いまゆ、まゆからほおへの傷、赤い毛先
  dgik: { neck: -.045, skin: 0xd9b092, iris: '#8a2a18', browc: '#17120f', eye: [.055, .0098, .0044, .92], brow: [1.32, -.0018, .0030, 1], mark: [0, 0, -1, 0], calm: [-.20, 0, .95, .12], cut: 'hairDgik', hair: '#121116', tip: '#a01c20', shine: [.075, .080, .100],
    shape: { W: [0, .0185, .004, .0280, .012, .0365, .022, .0425, .035, .0512, .05, .0580, .07, .0640, .09, .0674, .115, .0704, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0] } },
  // FIELD MARSHAL：冷たい美形。白金の髪、氷の青の目、細いあご
  dmar: { hat: .05, neck: -.030, skin: 0xe9cdbd, iris: '#4a8ac0', browc: '#5a5a64', eye: [.030, .0108, .0050, 1.02], brow: [.84, .0004, .0004, 1], mark: [0, 0, 0, 0], calm: [-.25, 0, .25, .16], cut: 'hairDmar', hair: '#b9b7bd', tip: '#e6e6ee', shine: [.98, .98, 1.0], root: [.27, .26, .30, .45],
    shape: { W: [0, .0150, .004, .0238, .012, .0316, .022, .0375, .035, .0466, .05, .0543, .07, .0614, .09, .0659, .115, .0698, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0], NW: [.058, .0078, .066, .0072, .075, .0056, .09, .0052, .12, .0070] } },
  // EXECUTOR：影のある青年。目にかかる長めの黒髪、紫の目、泣きぼくろ
  dexe: { neck: -.045, skin: 0xe0c4b8, iris: '#6a4a9a', browc: '#1b1822', eye: [.018, .0100, .0052, 1.02], brow: [.92, -.0002, -.0012, 1], mark: [0, 0, 0, 1], calm: [-.10, 0, .10, .26], cut: 'hairDexe', hair: '#15131b', tip: '#3a3052', shine: [.105, .095, .155],
    shape: { W: [0, .0152, .004, .0240, .012, .0318, .022, .0378, .035, .0470, .05, .0547, .07, .0617, .09, .0661, .115, .0699, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0] } },
  // FIXER：知的で余裕のある顔。栗色の髪を横で分け、細い金縁のめがねを残す
  dfix: { neck: -.045, skin: 0xdfbb9f, iris: '#4a6a44', browc: '#3a2618', eye: [.030, .0100, .0050, 1.0], brow: [.95, .0002, .0008, 1], mark: [0, 0, 0, 0], calm: [.55, 0, .05, .18], cut: 'hairDfix', hair: '#663312', tip: '#8c4e24', shine: [.44, .25, .13], root: [.10, .052, .030, .25] },
  // BLACK MARKET：人なつこい悪い顔。長い金髪を帽子にまとめ、襟足と後れ毛だけが出る
  dmkt: { hat: .15, neck: -.050, skin: 0xe0b896, iris: '#2a8a8a', browc: '#7a5a2c', eye: [.050, .0106, .0050, 1.0], brow: [.90, .0002, .0018, 1], mark: [-2, 0, 0, 0], calm: [.75, 0, .10, .14], cut: 'hairDmkt', hair: '#cba868', tip: '#f2dfae', shine: [1.0, .92, .70], root: [.36, .22, .09, .45] },
});
Kao.MORE += `if(kA.x<-.5){vec3 bc=vec3(.006,.005,.006);float n=.5+.5*sin(p.x*5200.+sin(p.y*2300.)*2.),k=step(-1.5,kA.x);
    float ed=.0006*n,q1=ax/.0205,f2=smoothstep(-.45,.0,kN.z)*step(kNk,.02)*step(-.5,kNk),lp=length(vec2(ax/.0165,(p.y-.0402)/.0068)),
    mu=smoothstep(.0,.0014,(.0538-.0028*exp(-ax*ax/.0000060)-.0080*q1*q1-ed)-p.y)*smoothstep(.0,.0010,p.y-(.0446-.0070*q1*q1*q1+ed*.6))*(1.-smoothstep(.96,1.04,q1)),
    ck=.0440+.0024*sin(clamp((ax-.018)/.045,0.,1.)*3.1416)*-1.+.52*max(0.,ax-.030)-.0095*exp(-pow((ax-.0185)/.0045,2.)),be=smoothstep(.0,.0030,ck-p.y+ed)*smoothstep(-.006,.001,p.y)*smoothstep(1.0,1.16,lp);
    c=mix(c,bc,mix(.12*be,max(mu*.985,be*mix(.985,.995,1.-smoothstep(.010,.026,length(vec2(ax,p.y-.018))))),k)*(.985+.015*n)*f2);}
   if(kA.y<-.5){float d=abs(p.y-(.0905-.20*(ax-.030))),e=abs(length(vec2(ax-.0480,p.y-.101)/vec2(.0110,.0130))-1.);c=mix(c,c*vec3(.70,.56,.52),.55*(1.-smoothstep(.0002,.0011,d))*seg(.018,.042,ax,.004)*fr);c=mix(c,c*vec3(.72,.58,.53),.60*(1.-smoothstep(.03,.09,abs(p.y-.0985+.0030*sin((ax-.053)*500.))/.0100))*seg(.0555,.0640,ax,.0015)*fr);
    float f=abs(ax-.0165-(.058-p.y)*.46);c=mix(c,c*vec3(.76,.62,.57),.60*(1.-smoothstep(.0002,.0014,f))*seg(.043,.058,p.y,.004)*fr);}
   if(kA.z<-.5){float x0=.0300+(p.y-.105)*.30,d=abs(p.x-x0-.0006*sin(p.y*420.)),s=seg(.062,.140,p.y,.005)*(1.-seg(.0905,.1125,p.y,.0008));c=mix(c,diffuseColor.rgb*vec3(.92,.60,.52),(1.-smoothstep(.0012,.0024,d))*s*fr);c=mix(c,diffuseColor.rgb*vec3(1.20,1.06,.98),(1.-smoothstep(.0003,.0010,abs(d-.0002)))*s*.85*fr);}`;
// 顔の形の後始末。首の下のほうは、襟やシャツの合わせ目からのぞかないよう中へ引く。hat: 帽子に収まるよう、頭の上を細くする
{ const init = Kao.init, face = Kao.face, geo = Kao.geo, squeeze = (g, h) => { const A = g.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i), k = 1 - h * smooth(.138, .178, y); if (k < 1) A.setXYZ(i, A.getX(i) * k, .150 + (y - .150) * (y > .150 ? k : 1), -.008 + (A.getZ(i) + .008) * k); } return g; };
  Kao.init = function (st = {}) { this.cur = st; return init.call(this, st); };
  Kao.face = function () { const g = face.call(this), st = this.cur; if (st.hat) squeeze(g, st.hat); if (st.neck) { const A = g.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i), k = smooth(st.neck, st.neck - .020, y); if (k > 0) A.setXYZ(i, A.getX(i) * (1 - k), Math.max(y, st.neck - .022), lerp(A.getZ(i), -.040, k)); } } return g; };
  Kao.geo = function (P, N, I, e) { const g = geo.call(this, P, N, I, e); return e?.hs && this.cur?.hat ? squeeze(g, this.cur.hat) : g; }; }
// 髪を頭にそって後ろへ流す。hat: 帽子の下に収まるよう、上のほうを薄くする
Kao.comb = function (T, rows, o = {}) { const { R, j, lk } = T, D = this.dome; for (const [n, a, p0, len, o0, o1, w] of rows) for (let i = 0; i < n; i++) { const al = lerp(-a, a, i / (n - 1)) + j(o.j ?? .04), q = Math.abs(al), rt = lerp(.475, 1.03, smooth(.15, 1.45, q)) + .10 * Math.exp(-(((q - .72) / .26) ** 2)), p = Math.max(p0 + j(.03), rt + .02), C = [], f = 1 - .75 * smooth(.8, 1.45, q); for (let k = 0; k <= 5; k++) { const v = k / 5; C.push(D(al * (1 + .05 * v) + (o.sk || 0) * v * v, p + len * v, lerp(o0, o1, Math.sin(v * 2.6)) * f * (1 - .35 * v) + .0012)); } lk(C, w * (.9 + R() * .22), (o.tk || .0070) * lerp(.7, 1, f), typeof o.tint === 'function' ? o.tint(q) : o.tint || 0, { r: o.r ?? .5, e: o.e || 3.2, sw: .06, n: 14 }); } };
Kao.burn = function (T, y, w = .0100, tint = 0) { for (const s of [1, -1]) T.lk([[s * 1.24, .160, .000], [s * 1.29, .124, .0050], [s * 1.335, (y + .13) / 2, .0040], [s * 1.35, y, .0010]], w, .0040, tint, { r: .9, e: 1.9, sw: 0 }); };
// つばや帽子の下に出る分だけの、襟足とうしろ髪
Kao.nape = function (T, y1, n, w, o = {}) { const { R, j, lk } = T; for (let i = 0; i < n; i++) { const t = lerp(1.78, 4.50, i / (n - 1)) + j(.04), l = j(.006); lk([[t, .158 + j(.012), o.in ?? .002], [t, lerp(.150, y1, .4), o.o ?? .013], [t + j(.03), lerp(.150, y1, .75) + l, .010], [t + j(.07), y1 + l * 1.5, (o.out || .006) + R() * .005]], w, w * .46, o.tint || 0, { r: .30, e: 2.3, sw: .25, n: 14 }); } };
// 中折れ帽の下の、なでつけた髪。こめかみだけ白い
Kao.hairDgod = function () {
  const T = this.tool(41); this.cap(T.H, this.line, .0036, .55); this.nape(T, .048, 13, .0150, { tint: .25 });
  this.comb(T, [[12, 1.44, 1.90, .62, .004, .008, .0175], [12, 1.42, 1.45, .72, .004, .009, .0170], [13, 1.40, 1.02, .74, .003, .010, .0155], [14, 1.30, .62, .70, .002, .010, .0125]], { tint: q => .95 * smooth(.95, 1.3, q), e: 4 }); this.burn(T, .062, .0110, .9); return T.end();
};
// 後ろへ流した、量の多い髪。横は短く、前に2本だけ落ちる
Kao.hairDgik = function () {
  const T = this.tool(73), { lk, R, j } = T, D = this.dome; this.cap(T.H, this.line, .0022, .60); this.nape(T, .046, 12, .0155, { out: .010 });
  this.comb(T, [[11, 1.44, 1.92, 1.02, .016, .024, .0190], [11, 1.40, 1.62, 1.05, .018, .029, .0190], [11, 1.32, 1.28, 1.02, .018, .034, .0185]], { r: .40, e: 1.9, tk: .0095, tint: .12, j: .07 });
  // 前の髪。根元から高く持ち上がって、後ろへ倒れる
  for (const [n, a, p0, len, h, w] of [[9, 1.12, .92, .92, .042, .0185], [10, 1.04, .62, .96, .046, .0165], [11, .98, .50, .72, .036, .0130]]) for (let i = 0; i < n; i++) { const al = lerp(-a, a, i / (n - 1)) + j(.05), q = Math.abs(al), f = 1 - .72 * smooth(.55, 1.1, q), ln = len * (.86 + R() * .34), rt = lerp(.475, .95, smooth(.15, 1.3, q)) + .09 * Math.exp(-(((q - .72) / .26) ** 2)), p = Math.max(p0, rt), C = []; for (let k = 0; k <= 6; k++) { const v = k / 6; C.push(D(al * (1 + .10 * v), p + ln * v, h * f * Math.sin(Math.min(1, v * 1.9) * 1.571) * (1 - .55 * Math.max(0, v - .5) * 2) + .0015)); } lk(C, w * (.9 + R() * .25), .0105, .12, { r: .45, e: 1.55, sw: .14, n: 18 }); }
  lk([D(.26, .50, .003), D(.27, .56, .022), new V3(.026, .180, .108), new V3(.034, .160, .108), new V3(.040, .138, .100), new V3(.041, .116, .092)], .0062, .0045, .9, { r: .6, e: 1.9, sw: .7, n: 16 }); lk([D(.42, .52, .003), D(.44, .58, .018), new V3(.044, .176, .099), new V3(.053, .156, .096), new V3(.0585, .136, .087)], .0050, .0038, .9, { r: .6, e: 1.9, sw: .7, n: 14 }); this.burn(T, .070, .0105); return T.end();
};
// 制帽の下の、白金の髪。横はきれいに流し、片方の前髪だけがつばの下に出る
Kao.hairDmar = function () {
  const T = this.tool(19), { lk, j } = T; this.cap(T.H, this.line, .0040, 0); this.nape(T, .040, 15, .0135, { tint: .6, out: .008 });
  this.comb(T, [[12, 1.46, 1.90, .60, .004, .008, .0165], [12, 1.44, 1.45, .72, .004, .009, .0165], [12, 1.42, 1.02, .74, .003, .009, .0150]], { tint: .3, e: 3 });
  for (const [t, y1, k, w] of [[1.06, .096, .12, .0080], [.94, .106, .12, .0072]]) lk([[t - .08, .142, .000], [t - .05, .138, .003], [t, .130, .006], [t + k * .6, lerp(.133, y1, .55), .011], [t + k, y1, .008]], w, .0046, .7, { r: .6, e: 2, sw: .4, n: 14 });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) lk([[s * (1.40 + i * .15), .160, .003], [s * (1.46 + i * .15), .130, .012], [s * (1.55 + i * .15), .102, .014], [s * (1.62 + i * .16), .074 - i * .006, .010 + j(.002)]], .0120, .0060, .5, { r: .7, e: 2, sw: .25 }); this.burn(T, .078, .0092, .4); return T.end();
};
// まん中より少し横で分けた、長めの黒髪。前髪は目の横まで落ち、襟足は首に触れる
Kao.hairDexe = function () {
  const T = this.tool(67), { lk, R, j } = T; this.cap(T.H, this.line, .0085);
  for (let i = 0; i < 15; i++) { const t = lerp(1.72, 4.56, i / 14) + j(.05), l = j(.008); lk([[t, .165, .009], [t, .105, .019], [t + j(.04), .052 + l, .015], [t + j(.08), .012 + l, .013], [t + j(.12), -.012 + l * 1.4, .020 + R() * .008]], .0155, .0072, .55, { r: .8, e: 2.1, sw: .5, n: 14 }); }
  for (const [n, a0, y1, o, w] of [[11, 1.75, .070, .025, .0190], [11, 1.65, .104, .030, .0190], [10, 1.55, .138, .033, .0180]]) for (let i = 0; i < n; i++) { const t = lerp(a0, 6.2832 - a0, i / (n - 1)) + j(.06); lk([[t + j(.05), .2265, .012], [t, .213, o * .95], [t + j(.03), lerp(.205, y1, .35), o * 1.05], [t + j(.05), lerp(.205, y1, .72), o], [t + j(.10), y1 + j(.008), o * .75]], w * (.9 + R() * .2), w * .5, .25, { r: .5, e: 2.1, sw: .35, n: 16 }); }
  this.comb(T, [[11, 1.10, .80, 1.10, .016, .030, .0185], [9, .80, 1.10, 1.0, .022, .034, .0190]], { r: .5, e: 1.9, tk: .0090, tint: .1 });
  // 前髪。分け目 .22 から左右へ
  const P = .20, fr = (t0, t, y1, o, w, h = 0) => lk([[P + (t0 - P) * .3, .2280, .011], [lerp(P, t0, .62), .2165 + h, o * 1.0], [t0, .196 + h, o * 1.15], [lerp(t0, t, .55), lerp(.190, y1, .55), o * 1.05], [t, y1, o * .62]], w, w * .5, .5, { r: .4, e: 2.0, sw: .5, n: 18 });
  for (const [a, b, y, o, w] of [[.42, .66, .120, .026, .0125], [.60, .86, .106, .024, .0130], [.80, 1.04, .092, .021, .0130], [.98, 1.18, .074, .018, .0125], [1.16, 1.30, .060, .016, .0120], [.02, -.24, .124, .028, .0120], [-.18, -.46, .112, .027, .0130], [-.40, -.68, .100, .025, .0135], [-.62, -.90, .086, .022, .0130], [-.84, -1.08, .072, .019, .0125], [-1.06, -1.25, .056, .017, .0120], [1.30, 1.42, .078, .020, .0140], [1.44, 1.56, .094, .023, .0150], [-1.28, -1.42, .076, .020, .0140], [-1.44, -1.56, .094, .023, .0150]]) fr(a + j(.02), b + j(.02), y + j(.003), o, w, j(.002));
  for (const [a, b, y, o] of [[.10, -.10, .136, .031], [.34, .50, .134, .030], [-.30, -.56, .128, .031], [.70, .92, .122, .028]]) fr(a, b, y, o, .0085, .003); return T.end();
};
// 7対3に分け、前をふわりと上げて横へ流す
Kao.hairDfix = function () {
  const T = this.tool(29), { lk, R, j } = T, D = this.dome; this.cap(T.H, this.line, .0022, .30); this.nape(T, .052, 12, .0155, { tint: .3 });
  this.comb(T, [[11, 1.44, 1.92, .98, .015, .022, .0185], [11, 1.42, 1.62, 1.02, .016, .025, .0185], [10, 1.30, 1.30, 1.0, .016, .027, .0180]], { tint: .5, r: .4, e: 1.9, tk: .0085, j: .07 });
  const PT = .46; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const ps = [.52, .74, 1.04, 1.36][r] + i * .035 + j(.03), v0 = PT - .04 * r, f = i / 8, h = lerp(.036, .020, r / 3) * (1 - .35 * f), e = lerp(-.55, -1.40, f) + j(.05); lk([D(v0 - f * .55, ps, .003), D(lerp(v0, e, .22) - f * .25, ps + .05, h * .85), D(lerp(v0, e, .50) - f * .12, ps + .16 + .12 * f, h * 1.1), D(lerp(v0, e, .78), ps + .34 + .20 * f, h * .70), D(e, ps + .56 + .24 * f, h * .30 + .003)], lerp(.0150, .0175, r / 3) * (.88 + R() * .22), .0092, .7, { r: .45, e: 2.5, sw: .16, n: 16 }); }
  for (let i = 0; i < 9; i++) { const ps = .62 + i * .15; lk([D(PT + .02, ps, .004), D(PT + .30, ps + .08, .015), D(PT + .62, ps + .22, .013), D(1.38 + j(.04), ps + .40, .005)], .0150, .0078, .5, { r: .5, e: 2.6, sw: .10, n: 14 }); }
  lk([D(.10, .50, .003), D(.05, .56, .020), new V3(-.012, .176, .108), new V3(-.026, .158, .108), new V3(-.036, .140, .100)], .0048, .0036, .8, { r: .6, e: 1.9, sw: .7, n: 14 }); this.burn(T, .076, .0100, .2); return T.end();
};
// ニット帽の下。首のうしろに長い襟足、耳の前に後れ毛、額に少しだけ
Kao.hairDmkt = function () {
  const T = this.tool(83), { lk, R, j } = T; this.cap(T.H, this.line, .0030);
  // 帽子から首へ流れ、立てた襟の外へかぶさって、毛先がはねる長い襟足
  for (const [n, a0, y1, w, o0] of [[15, 1.80, -.046, .0140, .000], [13, 1.90, -.020, .0140, .006], [10, 2.05, .006, .0130, .011]]) for (let i = 0; i < n; i++) { const t = lerp(a0, 6.2832 - a0, i / (n - 1)) + j(.05), l = j(.013); lk([[t, .150 + j(.006), .000], [t, .118, .012 + o0], [t + j(.04), .070, .018 + o0], [t + j(.06), .026, .034 + o0], [t + j(.08), lerp(.026, y1, .6) + l * .5, .046 + o0 * .8], [t + j(.14), y1 + l, .050 + o0 + R() * .008], [t + j(.20), y1 - .012 + l * 1.2, .062 + o0 + R() * .014]], w * (.85 + R() * .3), w * .5, .85, { r: .5, e: 1.8, sw: .45, n: 18 }); }
  for (const s of [1, -1]) { lk([[s * 1.10, .152, .000], [s * 1.16, .134, .009], [s * 1.22, .104, .012], [s * 1.20, .070, .009], [s * 1.12, .040, .010]], .0085, .0045, .9, { r: .7, e: 1.8, sw: .6, n: 16 }); lk([[s * 1.24, .152, .000], [s * 1.29, .128, .009], [s * 1.34, .094, .009], [s * 1.34, .062, .010]], .0100, .0050, .7, { r: .8, e: 1.8, sw: .4, n: 14 }); for (let i = 0; i < 4; i++) lk([[s * (1.62 + i * .12), .150, .004], [s * (1.72 + i * .12), .118, .013], [s * (1.82 + i * .12), .080, .016], [s * (1.86 + i * .13), .034 - i * .006, .030], [s * (1.84 + i * .14), -.004 - i * .010, .046]], .0125, .0062, .85, { r: .7, e: 1.9, sw: .5, n: 16 }); }
  for (const [t, y1, k, w] of [[.66, .108, .12, .0086], [.40, .122, .11, .0078], [-.46, .118, -.13, .0086], [-.74, .100, -.12, .0088], [.12, .130, .08, .0060]]) lk([[t, .156, .000], [t + k * .2, .149, .008], [t + k * .6, lerp(.149, y1, .6), .011], [t + k, y1, .008]], w, w * .5, .8, { r: .6, e: 1.8, sw: .6, n: 12 }); return T.end();
};
// 素顔に掛けるめがね。目の高さと顔の丸みに合わせる。形は [目の中心からの横, 縦]、c: 枠の色、r: 枠の太さ、top/bot: レンズの上と下の色と濃さ（目がうっすら透ける）、s: 光の筋の強さ
const KAOMEG = {
  dgod: { c: 0x4c515c, r: .0021, p: [[-.0225, .0100], [-.0175, .0175], [.0225, .0195], [.0285, .0100], [.0240, -.0110], [.0130, -.0205], [-.0105, -.0205], [-.0205, -.0115]], top: [.005, .005, .007, .988], bot: [.016, .020, .032, .90], s: 1.3 },
  dgik: { c: 0xb98a48, r: .0021, p: [[-.0225, .0115], [-.0160, .0175], [.0235, .0165], [.0290, .0080], [.0235, -.0130], [.0140, -.0200], [-.0110, -.0200], [-.0200, -.0120]], top: [.006, .006, .008, .985], bot: [.030, .010, .008, .86], s: 1.3 },
  dmar: { c: 0xe6ebf4, r: .0017, soft: 1, p: [[-.0235, .0085], [-.0170, .0150], [.0190, .0155], [.0275, .0085], [.0240, -.0110], [.0110, -.0235], [-.0070, -.0225], [-.0200, -.0100]], top: [.035, .065, .15, .96], bot: [.14, .24, .46, .74], s: 2.2 },
  dexe: { c: 0xc4cad8, r: .0018, p: [[-.0235, .0065], [-.0180, .0120], [.0235, .0165], [.0300, .0095], [.0225, -.0085], [.0120, -.0140], [-.0110, -.0140], [-.0205, -.0085]], top: [.005, .005, .010, .97], bot: [.024, .014, .050, .80], s: 1.2 },
  dfix: { c: 0xe0b450, r: .00115, soft: 1, p: [[-.0205, .0135], [-.004, .0150], [.0205, .0140], [.0235, .0085], [.0190, -.0110], [.0110, -.0150], [-.0110, -.0150], [-.0185, -.0095], [-.0220, .0060]], top: [1, 1, 1, .015], bot: [1, 1, 1, .015], s: 1 },
};
class KaoPoly extends THREE.Curve { constructor(P) { super(); this.P = P; } getPoint(t, o = new V3()) { const P = this.P, n = P.length, q = (t % 1 + 1) % 1 * n, i = q | 0; return o.copy(P[i]).lerp(P[(i + 1) % n], q - i); } } // 角の立った枠
// 名前の後ろに + を付けると、めがねを掛けた顔になる
for (const n in KAOMEG) Kao.ST[n + '+'] = Kao.ST[n];
{ const make = Kao.make; Kao.make = function (n) { const o = n.endsWith('+') ? n.slice(0, -1) : n, g = make.call(this, o); if (o !== n) g.add(this.glass(o)); g.traverse(q => { if (q.isMesh) for (const u of [q.geometry, ...[q.material].flat()]) u.userData.dyed = 1; }); return g; }; // 色違いの服でも、顔と髪は染めない
  Kao.glass = function (n) {
    const G0 = this.gl ||= {}, K = KAOMEG[n], v4 = a => `vec4(${a.map(x => x.toFixed(4))})`; if (!G0[n]) {
      const z = x => .0965 - 5.2 * x * x + .002 * smooth(.03, 0, x), b = new Builder(), M = KD.metal, gn = [], far = K.p.reduce((a, q) => q[0] > a[0] ? q : a), x1 = .0335 + far[0] - .0010, y1 = .0985 + far[1], t = K.r * .92, tube = (c, m, r) => b.add('m', new THREE.TubeGeometry(c, m, r, 6), null, K.c, 0, M), sp = P => new THREE.CatmullRomCurve3(P.map(q => new V3(...q)));
      for (const s of [1, -1]) {
        const L = K.p.map(([x, y]) => new V3(s * (.0335 + x), .0985 + y, z(.0335 + x))), c = K.soft ? new THREE.CatmullRomCurve3(L, true, 'centripetal') : new KaoPoly(L), q = Array.from({ length: 40 }, (_, i) => c.getPoint(i / 40)), P = [], I = []; b.add('m', new THREE.TubeGeometry(c, K.soft ? 48 : 80, K.r, 6, true), null, K.c, 0, M);
        const o = new V3(); q.forEach(p => o.add(p)); o.divideScalar(40); P.push(o.x, o.y, o.z); q.forEach(p => P.push(p.x, p.y, p.z)); for (let i = 0; i < 40; i++) I.push(0, 1 + i, 1 + (i + 1) % 40); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); gn.push(g);
        tube(sp([[s * x1, y1, z(x1)], [s * .0690, .1070, .062], [s * .0745, .1060, .030], [s * .0760, .1030, -.004], [s * .0740, .0930, -.020]]), 20, t); // つる
      }
      const x0 = .0335 + K.p[0][0] + .0005, y0 = .0985 + K.p[0][1] * .5; tube(sp([[-x0, y0, z(x0)], [0, y0 + .0027, .1005], [x0, y0, z(x0)]]), 10, t); G0[n] = { b, gn };
    }
    const L = G0[n], g = L.b.group({ m: Wear.mat() }, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){float u=(abs(p.x)-.0335)*sign(p.x)+(p.y-.0985)*.8,a=.17*${K.s.toFixed(2)}*(smoothstep(.0062,.0058,abs(u-.004))*.6+smoothstep(.0016,.0012,abs(u+.0062))*.5);vec4 c=mix(${v4(K.bot)},${v4(K.top)},smoothstep(.081,.115,p.y));gl_FragColor=vec4(mix(c.rgb,vec3(1.),a),c.a+a*(1.-c.a));}` }); m.userData.hero = 1;
    for (const G of L.gn) { const o = new THREE.Mesh(G.clone(), m); o.renderOrder = 3; g.add(o); } g.traverse(o => { o.frustumCulled = false; }); return g;
  }; }
