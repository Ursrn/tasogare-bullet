// 顔と髪の、人ごとの違い（ギャング、学ラン、スカジャン）。土台は js/kao.js
// skin 肌、iris 目、browc まゆの色、eye [つり上がり, 上まぶた, 下まぶた, 黒目の大きさ]、brow [太さ, 高さ, 傾き, -]、mark [ひげ, ばんそうこう, 傷, ほくろ]、calm ふだんの表情、cut 髪型
Object.assign(Kao.ST, {
  gang: { skin: 0xb28163, iris: '#4a2a16', browc: '#1c1613', eye: [.020, .0088, .0046, .94], brow: [1.35, -.0014, -.0016, 1], mark: [1, 0, 1, 0], calm: [-.35, 0, .85, .20], cut: 'hairGang', hair: '#17130f', tip: '#6b4a35', shine: [.10, .080, .062],
    shape: { W: [0, .0215, .004, .0315, .012, .0400, .022, .0462, .035, .0545, .05, .0610, .07, .0662, .09, .0685, .115, .0706, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0], NW: [.058, .0098, .066, .0090, .075, .0074, .09, .0066, .12, .0082], J: [0, 0, .35, .0004, .7, .0026, 1.0, .0105, 1.22, .0215, 1.42, .0340, 1.6, .0490, 1.9, .0550, 3.1416, .050] } },
  ran: { skin: 0xdfb898, iris: '#9a5a12', browc: '#6b4a1e', eye: [.075, .0104, .0046, .96], brow: [.86, -.0008, .0026, 1], mark: [0, 1, 0, 0], calm: [.12, 0, .95, .06], cut: 'hairRan', hair: '#b78c4a', tip: '#ecd3a0', shine: [.95, .80, .52], root: [.26, .125, .035, .70] },
  ska: { skin: 0xe3c3b0, iris: '#5b5f9a', browc: '#4b4a56', eye: [.040, .0112, .0050, 1.05], brow: [.80, .0008, .0006, 1], mark: [0, 0, 0, 1], calm: [.05, 0, .10, .12], cut: 'hairSka', hair: '#a9abb8', tip: '#5a62c8', shine: [.96, .97, 1.0], root: [.16, .155, .20, .45],
    shape: { W: [0, .0150, .004, .0235, .012, .0312, .022, .0370, .035, .0462, .05, .0540, .07, .0612, .09, .0658, .115, .0698, .14, .0730, .165, .0722, .19, .0632, .21, .0475, .224, .027, .232, .0] } },
});
// ひげ、鼻のばんそうこう、まゆの傷、ほくろ
Kao.MORE = `if(kA.x>0.){vec3 bc=vec3(.020,.013,.011);float n=.5+.5*sin(p.x*5200.+sin(p.y*2300.)*2.),m2=.0508-ax*.10-ax*ax*9.,g=0.;
    c=mix(c,bc,.26*smoothstep(.060,.030,p.y-.25*max(0.,ax-.030))*smoothstep(.0,.012,p.y+.02)*(1.-smoothstep(.0,.6,step(.0135,ax)*0.))*fr*(.75+.25*n));
    vec2 e=vec2(ax,p.y-.0275)/vec2(.0225,.0262),mo=vec2(ax,p.y-.0398)/vec2(.0172,.0078);float ro=length(e)+.05*n+.10*smoothstep(.0,-.02,p.y-.030),rm2=length(vec2(pow(mo.x,1.6),mo.y));
    float mu=smoothstep(.0545+.0010*n,.0520,p.y+ax*.12)*smoothstep(.0440-.0004*n,.0458,p.y+ax*.10)*(1.-smoothstep(.0190,.0215,ax))*smoothstep(.0004,.0016,ax);
    float go=(1.-smoothstep(.93,1.06,ro))*smoothstep(.90,1.06,rm2)*(1.-smoothstep(.046,.050,p.y))*(1.-.75*smoothstep(.0045,.0065,ax)*(1.-smoothstep(.0115,.0135,ax))*smoothstep(.0235,.0275,p.y));
    g=max(mu,go)*(.86+.14*n);c=mix(c,bc,.93*g*fr);}
   if(kA.z>0.){float x0=.0475+(p.y-.110)*-.16,d=abs(p.x-x0),s=seg(.076,.138,p.y,.004)*(1.-seg(.0925,.1105,p.y,.0008));c=mix(c,diffuseColor.rgb*vec3(.98,.68,.58),(1.-smoothstep(.0011,.0021,d))*s*fr);c=mix(c,diffuseColor.rgb*vec3(1.22,1.10,1.02),(1.-smoothstep(.0003,.0008,abs(d-.0003)))*s*.8*fr);}
   if(kA.y>0.){vec2 b=vec2(p.x+(p.y-.0845)*.10,p.y-.0845-p.x*.10);float w=.0215,h=.0060,o=length(max(abs(b)-vec2(w-.0055,h-.0055),0.))-.0055,k=1.-smoothstep(-aa,aa,o);c=mix(c,c*vec3(.72,.55,.50),(1.-smoothstep(.0,.0016,o))*(1.-k)*fr);
    vec3 bn=vec3(.66,.43,.26)*(.94+.10*step(.0,b.y));bn=mix(bn,vec3(.86,.72,.58),1.-smoothstep(-aa,aa,max(abs(b.x)-.0070,abs(b.y)-.0048)));bn=mix(bn,vec3(.60,.42,.29),(1.-smoothstep(.0004,.0008,abs(max(abs(b.x)-.0070,abs(b.y)-.0048))))*.6);vec2 q=mod(vec2(abs(b.x)-.0095,b.y)+vec2(.0,.0012),.0024)-.0012;bn=mix(bn,vec3(.52,.36,.25),(1.-smoothstep(.0003,.0007,length(q)))*step(.0088,abs(b.x))*step(abs(b.x),.0185)*step(abs(b.y),.0042));c=mix(c,bn,k*step(.02,kP.z));}
   if(kA.w>0.)c=mix(c,vec3(.10,.05,.05),(1.-smoothstep(.0008,.0014,length(p-vec2(.0405,.0815))))*.9*fr);`;
// 髪の土台。生え際 line、横の刈り上げの薄さ fade
Kao.cap = function (H, line, off, fade = 0) {
  const b = H.P.length / 3, nu = 96, nv = 16, v = new V3(); for (let i = 0; i <= nv; i++) for (let k = 0; k <= nu; k++) { const t = k / nu * 6.2832 - 3.1416, a = Math.abs(t), y = lerp(line(a), .2315, (i / nv) ** .8); this.at(t, y, v, .0012 + off * smooth(.08, .55, i / nv), 1); H.P.push(v.x, y + .004 * smooth(.2, .23, y), v.z); v.set(v.x, y - .12, v.z).normalize(); H.N.push(v.x, v.y, v.z); const f = fade * (1 - smooth(.075, .150, y)) * smooth(.9, 1.3, a); H.a.push(((k * .37) % 1) * 1.6 - .8, lerp(.3, .86, Math.min(1, f * 1.4)), .1, f); H.s.push(0, 0); if (i < nv && k < nu) { const q = b + i * (nu + 1) + k; H.I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } }
};
Kao.line = a => a < .95 ? lerp(.1725, .168, smooth(0, .35, a)) + .010 * smooth(.35, .72, a) - .004 * smooth(.72, .95, a) : a < 1.42 ? lerp(.174, .100, smooth(.95, 1.36, a)) : a < 1.9 ? lerp(.100, .112, smooth(1.42, 1.6, a)) : lerp(.112, .030, smooth(1.9, 2.4, a));
// 頭のまわりの点。al: 頭のてっぺんを 0、耳の上を ±1.5 とした横の角度、ps: 前から後ろへの角度
Kao.dome = (al, ps, off) => { const x = Math.sin(ps) * Math.sin(al), y = Math.sin(ps) * Math.cos(al), z = Math.cos(ps), k = smooth(1.45, 2.7, ps); return new V3(x * (.0745 + off), .125 + y * (.107 + off) - k * .060, -.006 + z * (.096 + off) + k * .006); };
Kao.tool = function (seed) { const H = { P: [], N: [], I: [], a: [], s: [], id: 1 }, R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed); return { H, R, j: k => (R() - .5) * 2 * k, lk: (...a) => this.lock(H, ...a), end: () => this.geo(H.P, H.N, H.I, { ha: [H.a, 4], hs: [H.s, 2] }) }; };
// ギャング：後ろへなでつけた短い髪と、横の刈り上げ。帯の上に出る分だけ作る
Kao.hairGang = function () {
  const { H, R, j, lk, end } = this.tool(31), D = this.dome; this.cap(H, a => Math.max(this.line(a), a < 1 ? .1700 : 0), .0040, .85);
  for (const [n, a, p0, len, o0, o1, w] of [[11, 1.35, 1.95, .60, .0060, .0100, .0180], [9, 1.05, 1.52, .62, .0070, .0110, .0170], [10, 1.12, 1.18, .70, .0080, .0135, .0165], [10, 1.10, .86, .74, .0060, .0150, .0150], [11, 1.05, .70, .52, .0040, .0140, .0120]]) for (let i = 0; i < n; i++) { const al = lerp(-a, a, i / (n - 1)) + j(.05), C = []; for (let q = 0; q <= 5; q++) { const v = q / 5; C.push(D(al * (1 + .06 * v), p0 + j(.01) + len * v * (.95 + R() * .02), lerp(o0, o1, Math.sin(v * 2.6)) * (1 - .3 * v))); } lk(C, w * (.9 + R() * .25), .0062, 0, { r: .6, e: 3.4, sw: .06, n: 14 }); }
  return end();
};
// 学ラン：根元の暗い金髪を、つんつんに逆立てる
Kao.hairRan = function () {
  const { H, R, j, lk, end } = this.tool(91), D = this.dome; this.cap(H, this.line, .0085);
  const root = a => { a = Math.abs(a); return lerp(.475, 1.03, smooth(.15, 1.45, a)) + .10 * Math.exp(-(((a - .72) / .26) ** 2)); };
  const spike = (al, ps, L, w, o = {}) => { const p = D(al, ps, .001), n = p.clone().sub(new V3(0, .110, -.012)).normalize(), up = new V3(0, 1, 0), bk = new V3(0, 0, -1), sd = new V3(Math.sign(al) || 1, 0, 0), f = o.f ?? 0, d1 = n.clone().multiplyScalar(.62).addScaledVector(bk, .45 - f).addScaledVector(up, .35).normalize(), d2 = n.clone().multiplyScalar(.45).addScaledVector(up, o.up ?? .75).addScaledVector(bk, (o.bk ?? .45) - f * .6).addScaledVector(sd, o.out ?? .1).normalize(); d2.x += j(.16); d2.z += j(.14); const C = [p, p.clone().addScaledVector(d1, L * .20), p.clone().addScaledVector(d1, L * .42).addScaledVector(d2, L * .06), p.clone().addScaledVector(d1, L * .46).addScaledVector(d2, L * .36), p.clone().addScaledVector(d1, L * .44).addScaledVector(d2, L * .66)]; lk(C, w, o.tk || w * .62, 1, { r: o.r ?? .62, e: 1.55, sw: .16, n: 14 }); };
  // 襟足は短く、外へはねる
  for (let i = 0; i < 12; i++) { const t = lerp(1.95, 4.33, i / 11) + j(.05), l = j(.006); lk([[t, .140, .007], [t, .100, .014], [t + j(.05), .066 + l, .016], [t + j(.12), .042 + l * 1.6, .024 + R() * .010]], .0150, .008, 1, { r: .8, e: 1.8, sw: .25 }); }
  // 後ろから前へ。上ほど長い
  for (const [n, y, L, w, up] of [[9, .110, .050, .0170, -1.0], [10, .140, .062, .0190, -.62], [10, .167, .076, .0200, -.16], [9, .188, .090, .0200, .36], [8, .208, .094, .0200, .58]]) for (let i = 0; i < n; i++) { const t = lerp(1.72, 4.56, (i + (y > .15 ? 0 : .5) * .5) / (n - .75)) + j(.08), p = this.hull(t, y + j(.007), .001), q = new V3(Math.sin(t), 0, Math.cos(t)), l = L * (.75 + R() * .5), d1 = q.clone().addScaledVector(new V3(0, 1, 0), up * .4).normalize(), d2 = q.clone().multiplyScalar(lerp(.42, .7, smooth(.13, .19, y))).add(new V3(j(.18), up + j(.12), -.62)).normalize(); lk([p, p.clone().addScaledVector(d1, l * .16).add(new V3(0, .004, 0)), p.clone().addScaledVector(d1, l * .34).addScaledVector(d2, l * .06), p.clone().addScaledVector(d1, l * .38).addScaledVector(d2, l * .36), p.clone().addScaledVector(d1, l * .36).addScaledVector(d2, l * .70)], w * (.9 + R() * .25), w * .6, 1, { r: .7, e: 1.55, sw: .16, n: 12 }); }
  for (const [n, a, ps, L, w, o] of [[12, 1.40, 1.82, .088, .0205, { up: .42, bk: .90, out: .20 }], [12, 1.42, 1.52, .092, .0200, { up: .58, bk: .75, out: .18 }], [11, 1.34, 1.24, .090, .0190, { up: .72, bk: .55, out: .16 }], [10, 1.22, .98, .084, .0175, { up: .85, bk: .32, out: .14 }]]) for (let i = 0; i < n; i++) { const al = lerp(-a, a, i / (n - 1)) + j(.09), q = Math.abs(al), s = smooth(.75, 1.45, q); spike(al, Math.max(ps + j(.10), root(al) + .06), L * lerp(1, .70, s) * (.72 + R() * .56), w * lerp(1, .85, s) * (.9 + R() * .25), { ...o, up: o.up * lerp(1, .1, s), bk: lerp(o.bk, .95, s) }); }
  // 生え際。立ち上がってから、毛先が前や横へ少し倒れる
  for (let i = 0; i < 12; i++) { const al = lerp(-1.22, 1.22, i / 11) + j(.06), q = Math.abs(al), s = smooth(.6, 1.2, q); spike(al, root(al) + .01, lerp(.070, .046, s) * (.75 + R() * .60), .0145 * (.9 + R() * .3), { f: .30 * (1 - s), up: lerp(.85, .2, s), bk: lerp(.35, .95, s), r: .5 }); }
  // 額とこめかみに落ちる、細くとがった束
  const E = (al, ps, x, y, z, w, dx) => lk([D(al, ps, .002), D(al, ps - .10, .016), new V3(lerp(x, D(al, ps, 0).x, .45), .170, z + .006), new V3(x, y + .018, z + .004), new V3(x + dx, y, z)], w, w * .55, 1, { r: .7, e: 1.7, sw: .6, n: 14 });
  E(.30, .56, .026, .132, .100, .0085, .006); E(.12, .54, .007, .140, .106, .0070, .005); E(-.34, .58, -.030, .128, .099, .0090, -.008); E(-.60, .64, -.050, .124, .088, .0080, -.007); E(.62, .66, .053, .126, .087, .0078, .007);
  for (const s of [1, -1]) { lk([[s * 1.20, .168, .008], [s * 1.27, .135, .012], [s * 1.31, .105, .008], [s * 1.30, .076, .004]], .0115, .006, 1, { r: .8, e: 1.7, sw: .1 }); for (let i = 0; i < 4; i++) lk([[s * (1.66 + i * .15), .150, .012], [s * (1.76 + i * .15), .124, .020], [s * (1.86 + i * .15), .100, .026], [s * (1.98 + i * .16), .080, .036]], .0130, .008, 1, { r: .7, e: 1.7, sw: .2 }); }
  return end();
};
// スカジャン：銀髪のウルフ。前髪は片側へ流し、てっぺんは軽く立て、襟足を長く残す。毛先の内側に青を差す
Kao.hairSka = function () {
  const { H, R, j, lk, end } = this.tool(57), D = this.dome; this.cap(H, this.line, .0085);
  for (let i = 0; i < 15; i++) { const t = lerp(1.80, 4.48, i / 14) + j(.05), l = j(.010), b = Math.cos(t); lk([[t, .160, .008], [t, .100, .018], [t + j(.05), .045 + l, .014], [t + j(.08), .005 + l, .016], [t + j(.14), -.030 + l * 1.5 - b * .006, .030 + R() * .012]], .0155, .007, .9, { r: .8, e: 2.0, sw: .5, n: 14 }); }
  // かぶさる段。つむじから放射に落ちる
  const fall = (t, y1, o, w, k, tint, ex = 0) => lk([[t * .55 + ex * .4, .2275, .012], [t * .82 + ex * .2, .216, o * .95], [t, lerp(.200, y1, .30), o * 1.1], [t + k * .4, lerp(.200, y1, .68), o], [t + k, y1, o * .75 + .002]], w, w * .48, tint, { r: .5, e: 2.0, sw: .42, n: 16 });
  for (const [n, a0, y1, o, w] of [[9, 2.05, .078, .026, .0190], [10, 1.95, .110, .032, .0185], [9, 1.80, .142, .036, .0175]]) for (let i = 0; i < n; i++) { const t = lerp(a0, 6.2832 - a0, i / (n - 1)) + j(.06), tt = t > 3.1416 ? t - 6.2832 : t; const T0 = t; lk([[T0 + j(.05), .2265, .012], [T0, .212, o * .95], [T0 + j(.04), lerp(.205, y1, .35), o * 1.05], [T0 + j(.06), lerp(.205, y1, .72), o], [T0 + j(.12), y1 + j(.010), o * .9 + .010 + R() * .008]], w * (.9 + R() * .2), w * .5, 0, { r: .5, e: 1.9, sw: .35, n: 16 }); }
  for (const s of [1, -1]) for (const [t, y1, o, w, k] of [[1.62, .070, .024, .0165, .10], [1.38, .058, .020, .0150, .03], [1.80, .098, .030, .0170, .12], [1.50, .108, .030, .0160, .06], [1.20, .072, .017, .0120, .02]]) fall(s * (t + j(.04)), y1 + j(.006), o, w, s * k, t < 1.45 ? .5 : 0);
  // 前髪。本人の右から左へ流す
  for (const [t, y1, o, w, k] of [[.98, .096, .018, .0125, .10], [.76, .106, .021, .0130, .13], [.54, .114, .024, .0130, .15], [.32, .118, .026, .0125, .16], [.10, .121, .027, .0120, .15], [-.12, .126, .026, .0115, .10], [-.34, .121, .024, .0115, -.05], [-.56, .112, .021, .0120, -.10], [-.80, .100, .018, .0120, -.09], [-1.0, .088, .015, .0110, -.06]]) fall(t + j(.02), y1 + j(.003), o, w, k, 0, .10);
  for (const [t, y1, o, w, k] of [[.66, .138, .028, .0110, .18], [.20, .146, .031, .0105, .18], [-.24, .144, .030, .0105, -.10], [-.68, .134, .026, .0110, -.14]]) fall(t, y1, o, w, k, 0, .10);
  // てっぺんの、軽く立つ束
  for (let i = 0; i < 16; i++) { const al = lerp(-.62, .62, (i % 8) / 7) + j(.08), ps = (i < 8 ? 1.75 : 1.30) + j(.12), p = D(al, ps, .008), n = p.clone().sub(new V3(0, .11, -.01)).normalize(), d = new V3(j(.35) + n.x * .5, .55, -.55 + j(.2)).normalize(), L = .046 + R() * .026; lk([p, p.clone().addScaledVector(n, L * .35).addScaledVector(d, L * .12), p.clone().addScaledVector(n, L * .50).addScaledVector(d, L * .50), p.clone().addScaledVector(n, L * .45).addScaledVector(d, L * 1.0)], .0125, .0070, 0, { r: .6, e: 1.6, sw: .25 }); }
  return end();
};
