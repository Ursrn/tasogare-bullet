// 街の人の新しい体と顔。服は mdl/wu.*（男の仕立て）と mdl/wv.*（女の働き着）、作る道具は tools/mdl/npc/town.py
// 仕組みは東街区の人（fwbody.js の WBody と WKao、fwar.js の姿勢）を使う。読めるまでと超軽量では、今までの体（folk.js）のまま
Object.assign(WKao.CUT,{
 bangs({D,j,lk},L){for(const [t,y1,o,w,k] of L)lk([[t*.55+.03,.2275,.013],[t*.82,.212,o*.95],[t,lerp(.2,y1,.35),o*1.1],[t+k*.5,lerp(.2,y1,.7),o],[t+k,y1,o*.75]],w,w*.5,.4,{r:.5,e:2,sw:.35,n:16});},
 // 左右の高い所で結んだ長い髪。前髪つき
 twin(T){const {H,D,j,lk}=T;this.cap(H,.0070);for(const s of [1,-1]){for(const [p0,n,w] of [[1.30,7,.0165],[.72,7,.0145]])for(let i=0;i<n;i++){const al=s*lerp(.02,1.45,i/(n-1))+j(.02),p1=Math.max(p0,lerp(.50,1.02,smooth(.15,1.45,Math.abs(al)))),e=new V3(s*.078,.172,-.052);lk([D(al,p1,.004),D(lerp(al,s*.9,.4),lerp(p1,1.85,.4),.012),D(lerp(al,s*.95,.8),lerp(p1,1.85,.8),.012),e],w,.0065,0,{r:.7,e:4,sw:.02,n:14});}
  for(let i=0;i<5;i++){const t=s*lerp(2.0,3.1,i/4);lk([[t,.052,.004],[t*.94,.10,.013],[t*.86,.145,.014],[t*.74,.168,.012]],.0150,.007,0,{r:.8,e:4,sw:.02,n:12});}
  for(let i=0;i<9;i++){const u=lerp(-1,1,i/8);lk([new V3(s*(.082),.172,-.056),new V3(s*(.112+.010*(1-u*u)),.180,-.060+u*.018),new V3(s*(.128+.012*(1-u*u)),.120,-.062+u*.030),new V3(s*(.126+.014*(1-u*u)),.030,-.056+u*.032+j(.004)),new V3(s*(.112+j(.008)),-.050+j(.022),-.046+u*.016)],0.0175,.0125,.85,{r:.55,e:2.2,sw:.9,n:22});}}
  this.CUT.bangs.call(this,T,[[.95,.060,.014,.0115,.10],[.66,.112,.020,.0125,.10],[.38,.124,.023,.0135,.06],[.10,.126,.024,.0130,-.05],[-.18,.124,.024,.0130,.05],[-.46,.120,.022,.0130,-.08],[-.72,.106,.019,.0125,-.10],[-1.0,.056,.014,.0115,-.10],[1.22,.066,.013,.0120,.05],[-1.22,.066,.013,.0120,-.05],[1.42,.082,.011,.0110,.03],[-1.42,.082,.011,.0110,-.03]]);},
 // 高く結んだ髪に、横へ流した前髪
 ponyf(T){const {lk,j}=T;this.CUT.pull.call(this,T);for(let i=0;i<14;i++){const a=i/14*6.283,c=Math.cos(a),s=Math.sin(a);lk([new V3(c*.008,.190+s*.006,-.104),new V3(c*.022,.206+s*.014,-.132),new V3(c*.032+j(.003),.150+s*.010,-.152+s*.018),new V3(c*.034+j(.005),.060+j(.01),-.142+s*.022),new V3(c*.020+j(.008),-.055+j(.025),-.118+s*.014)],.0140,.0105,.8,{r:.5,e:2.2,sw:.9,n:20});}for(const s of [1,-1])for(const [r,y] of [[1.75,.098],[1.95,.082],[2.15,.070],[2.38,.060],[2.62,.054],[2.86,.050],[3.08,.048]])lk([[s*r,y,.002],[s*(r+.05),y+.05,.012],[s*(r+.12),y+.095,.012],[s*3.0,.182,.008]],.0150,.006,0,{r:.8,e:4,sw:.02,n:12});this.CUT.bangs.call(this,T,[[1.02,.072,.013,.0105,.10],[.74,.110,.018,.0120,.22],[.44,.126,.021,.0125,.28],[.14,.134,.022,.0115,.30],[-.62,.122,.018,.0115,-.22],[-.98,.058,.013,.0110,-.08],[1.24,.076,.011,.0100,.05],[-1.24,.076,.011,.0100,-.05]]);},
 // 肩までの長い髪。頭のてっぺんから後ろを丸くふくらませる
 longr(T){const {H,D,j,lk}=T;for(const [n,a0,y1,o] of [[17,1.50,-.070,.022],[15,1.62,-.030,.030],[13,1.72,.030,.034]])for(let i=0;i<n;i++){const t=lerp(a0,6.2832-a0,i/(n-1))+j(.05),e=j(.012);lk([[t*.98+.06,.222,.012],[t,.178,o],[t+j(.03),.110,o+.003],[t+j(.05),lerp(.09,y1,.55),o*.8],[t+j(.08),y1+e,o*.35]],.0180,.009,.8,{r:.6,e:2.4,sw:.45,n:18});}
  this.cap(H,.0150);for(const [n,a,p0,len,w] of [[9,.92,.70,1.55,.0200],[9,1.02,1.10,1.35,.0210],[9,1.10,1.50,1.15,.0210]])for(let i=0;i<n;i++){const al=lerp(-a,a,i/(n-1))+j(.03),C=[];for(let q=0;q<=5;q++){const v=q/5;C.push(D(al*(1+.05*v),p0+len*v,lerp(.013,.027,Math.sin(v*2.2))*(1-.35*v*v)));}lk(C,w,.0085,0,{r:.6,e:3,sw:.05,n:14});}
  this.CUT.bangs.call(this,T,[[1.0,.040,.016,.0130,.16],[.74,.092,.021,.0130,.22],[.46,.112,.024,.0130,.26],[.16,.120,.025,.0125,.20],[-.28,.124,.024,.0125,-.22],[-.60,.096,.021,.0130,-.26],[-.92,.052,.017,.0130,-.20],[1.24,.0,.015,.0125,.08],[-1.20,.005,.015,.0125,-.08]]);},
 // なでつけた髪に、整えたあごひげと口ひげ
 slickb(T){this.CUT.slick.call(this,T);const {lk,j}=T;for(const [n,a,h,d,o] of [[19,1.46,1,.004,.0045],[13,1.25,.45,-.003,.0065]])for(let i=0;i<n;i++){const t=lerp(-a,a,i/(n-1))+j(.02),q=Math.abs(t),y1=Kao.J(q)+d,y0=lerp(y1,q<.36?.029:lerp(.046,.108,smooth(.75,1.45,q)),h);lk([[t,y0,.0008],[t*.99,lerp(y0,y1,.4),o*(1-.45*smooth(1.1,1.45,q))],[t*.98,lerp(y0,y1,.8),o*1.1*(1-.45*smooth(1.1,1.45,q))],[t*.96,y1-.003,o*.6]],.0125,.0060,.2,{r:.8,e:2.6,sw:.15,n:10});}for(const s of [1,-1])for(let i=0;i<3;i++)lk([[s*(.02+i*.05),.0530-i*.0012,.001],[s*(.13+i*.05),.0520-i*.002,.0042],[s*(.27+i*.05),.0455-i*.003,.0036],[s*(.36+i*.04),.036-i*.003,.0012]],.0062,.0036,0,{r:.8,e:2.2,sw:.05,n:9});},
 // 三角巾の下のおだんご。前と横だけ少し出る
 kerb(T){const {H,j,lk}=T;this.cap(H,.0010);for(const s of [1,-1])for(let i=0;i<4;i++)lk([[s*(.62+i*.13),.160,.001],[s*(.76+i*.13),.150,.006],[s*(.94+i*.11),.136,.007],[s*(1.18+i*.06),.118-i*.004,.003]],.0110,.0055,0,{r:.7,e:3,sw:.05,n:12});for(const s of [1,-1])lk([[s*1.24,.140,.004],[s*1.28,.108,.007],[s*1.31,.076,.004]],.0065,.004,.4,{r:.8,e:2,sw:.4});const c=new V3(0,.088,-.118);for(let i=0;i<9;i++){const a=i/9*6.283,q=(r,b,z)=>new V3(c.x+Math.cos(b)*r,c.y+Math.sin(b)*r,c.z+z);lk([q(.012,a,.010),q(.030,a+.5,-.002),q(.030,a+1.3,-.018),q(.016,a+2.1,-.030),q(.003,a+2.6,-.032)],.0125,.0080,0,{r:.8,e:3,sw:.1,n:14});}},
});
// 街の人の輪郭。b 男、w 女。東街区の形より幅を広く取り、あごを短くする
WKao.SHAPE.b={W:[0,.0190,.004,.0295,.012,.0395,.022,.0470,.035,.0572,.05,.0652,.07,.0716,.09,.0748,.115,.0766,.14,.0772,.165,.0748,.19,.0645,.21,.0480,.224,.027,.232,0],F:[0,.0640,.006,.0712,.014,.0748,.024,.0750,.033,.0752,.038,.0785,.045,.0803,.052,.0808,.062,.0803,.08,.0815,.1,.0838,.118,.0878,.14,.09,.165,.0875,.19,.0765,.21,.058,.224,.033,.232,0]};
WKao.SHAPE.w={W:[0,.0130,.004,.0225,.010,.0325,.020,.0452,.032,.0562,.045,.0646,.060,.0706,.078,.0744,.100,.0762,.125,.0768,.150,.0755,.175,.0705,.195,.0605,.212,.0455,.225,.0250,.232,0],F:[0,.0585,.006,.0668,.014,.0708,.024,.0716,.033,.0728,.038,.0756,.045,.0772,.052,.0778,.062,.0784,.08,.0800,.1,.0832,.118,.0876,.14,.0905,.165,.0880,.19,.0768,.21,.058,.224,.033,.232,0],NW:[.058,.0072,.066,.0064,.075,.0050,.09,.0046,.12,.0066]};
// 幅を広げた顔に、耳と首を合わせる
{const f0=WKao.face,b0=WKao.bones;WKao.face=function(s){const had=this.geo[s],g=f0.call(this,s);if(!had&&(s==='b'||s==='w')){const A=g.attributes.position,n=A.count,W=this.SHAPE[s].W;Kao.init();const d=Kao.sp(W)(.09)-Kao.W(.09),e=Kao.ear(1).attributes.position.count*2;for(let i=n-e;i<n;i++)A.setX(i,A.getX(i)+Math.sign(A.getX(i))*(d+.0015));if(s==='w')for(let i=0;i<n-e;i++){const y=A.getY(i),k=smooth(.004,-.030,y);if(k>0&&A.getZ(i)<.075){A.setX(i,A.getX(i)*(1-.20*k));A.setZ(i,(A.getZ(i)+.02)*(1-.14*k)-.02);}}}return g;};}
// 見た目の表。b: 服、on: 付ける部品、w: 体の幅、h: 背、tint: 色（1 上着、2 ズボン、3 シャツ、4 靴、5 前掛けやベスト、7 ネクタイや布）
// f: 顔。s 輪郭、kx ky 頭の幅と高さ、cut 髪型、g 骨格。ほかの値は fwbody.js の表と同じ
const TOWN = {
gonzo:{b:'u',on:'js lp jk vf tie stand',w:1.12,h:1.02,tint:{1:'#5a3628',2:'#2a2830',3:'#dfd5c4',4:'#33211b',5:'#3d2f2b',7:'#7a1f29'},skin:0xcb9672,f:{s:'b',kx:1.03,ky:.97,cut:'slickb',hair:'#7f7983',tip:'#aca6af',bc:'#5d575d',iris:'#6a4a2a',eye:[-.03,.0080,.0052,.88],brow:[1.9,-.003,-.005,1.9],beard:2,old:1,calm:[-.35,0,.2,.26],lash:[.4,.9,.7,0],skin:[0,.3,.8,0],g:{jw:.13,ft:.05,cw:.30,ch:-.003,cz:.002,nw:.40,nz:.003,nb:.003,nl:.002,mw:.16,ew:-.02,br:.005}}},
shion:{b:'u',on:'roll vest tie wa stand',w:.97,h:1.04,tint:{1:'#221d2c',2:'#1d1a24',3:'#e4deea',4:'#17151b',5:'#241f2e',7:'#52207a'},skin:0xe6bda6,f:{s:'b',kx:1.02,ky:.95,cut:'longr',hair:'#46306e',tip:'#8a62c4',bc:'#2a2040',iris:'#8a5ac0',eye:[.03,.0088,.0044,.96],brow:[.75,.001,.002,1.2],calm:[.05,0,0,.22],lash:[1,.9,0,0],skin:[.25,.05,0,0],g:{jw:-.06,ck:.02,ch:-.004,cw:-.10,cz:.002,nw:-.05,nz:.0025,nl:-.001,mw:.02,ew:.14,et:.02}}},
jin:{b:'u',on:'js lp co open',w:1.0,h:1.03,tint:{1:'#1f3c78',2:'#2b2b34',3:'#19191f',4:'#201d22'},skin:0xdfb08d,f:{s:'b',kx:1.03,ky:.95,cut:'spiky',hair:'#c99b30',tip:'#efd27a',bc:'#7a5c20',iris:'#3f86d8',eye:[.05,.0108,.0050,1.04],brow:[1.1,.001,.006,.9],scar:1,calm:[.05,0,.4,.10],lash:[.7,1,0,0],skin:[0,0,0,0],g:{jw:.02,ch:-.004,cw:.06,cz:.002,nw:.06,nz:.0015,nb:.002,nl:-.002,mw:.14,ew:.10,br:.002}}},
ritsu:{b:'v',on:'tank wsh wsl ba hatch',w:.91,h:.98,tint:{1:'#94301f',2:'#33303a',3:'#1c1a20',4:'#3b2a22',5:'#4a352b',7:'#d29a2a'},skin:0xdfa884,f:{s:'w',kx:1.05,ky:.96,cut:'ponyf',hair:'#8c2216',tip:'#c8482a',bc:'#4a1512',iris:'#c8662a',eye:[.06,.0158,.0062,1.34],brow:[.75,.002,.006,1.3],calm:[.1,0,.5,.08],lash:[1.1,1,0,0],skin:[.45,0,0,.5],lip:.2,g:{jw:-.02,ck:.03,ch:-.004,cw:-.05,cz:.002,nw:-.10,nz:-.002,nl:-.002,mw:.08,ew:.18,eh:.05,ey:-.002,et:.05}}},
aoi:{b:'v',on:'polo ss tag ba',w:.86,h:.94,tint:{1:'#17806a',2:'#333a4c',4:'#c9c6bf',5:'#0f5a4b'},skin:0xecc2ac,f:{s:'w',kx:1.07,ky:.94,cut:'twin',hair:'#3f5ab0',tip:'#84a8f0',bc:'#2c3e80',iris:'#4a78e0',eye:[-.01,.0190,.0082,1.55],brow:[.55,.004,.000,1.3],calm:[.55,0,-.25,.03],lash:[1.1,1.1,0,0],skin:[.3,0,.35,0],lip:.1,g:{jw:.0,ft:.05,ch:-.010,cw:-.10,cz:.001,nw:-.05,nz:-.004,nl:-.005,mw:-.10,ew:.22,eh:.10,ey:-.0045,es:.003}}},
tome:{b:'v',on:'polo wsl la ker',w:.99,h:.88,tint:{1:'#dcd7cd',2:'#363644',4:'#4a4440',5:'#24395e',7:'#b3322c'},skin:0xd9aa88,f:{s:'w',kx:1.08,ky:.94,cut:'kerb',hair:'#b9b4bd',tip:'#dcd8df',bc:'#8f8a92',iris:'#6a4a32',eye:[-.05,.0112,.0060,1.1],brow:[.9,.002,-.006,1.4],old:1.2,calm:[.75,0,-.45,.20],lash:[.5,1,.5,0],skin:[.15,.2,.6,0],g:{jw:.08,ft:.07,ch:-.006,cw:.15,cz:.002,nw:.18,nz:0,nl:.001,mw:.10,ew:-.02}}},
};
// 表情。口もとの笑み、口の開き、まゆの寄せ、まぶた
const TMOOD = { smile: [1.75, .16, -.5, .16], angry: [-1.1, 0, 1.7, .16], surprise: [-.15, .75, -1.4, -.14], sad: [-.95, 0, -1.5, .30], shut: [.6, 0, -.1, 1] };
const Town = {
  // 腕組みと、腰に手を当てる形。手首の位置と手の向き
  X: [[.062, .158, .176], [-.050, .116, .196], [.55, -1.7, 0], [.55, 1.7, 0], [.20, .04, 0], [0, 1.4, .6]],
  get on() { return WBody.on && !this.bad; },
  want() { return this.w ||= Promise.all(['wu', 'wv'].map(n => WBody.load(n))).then(() => { this.ready = true; }).catch(e => { console.warn('town', e); this.bad = true; }); },
  // 1人に着せる。骨と足もとの計算はそのまま使い、形と顔だけを替える
  dress(p) {
    const n = TOWN[p.id]; if (!n || p.nb || !this.ready) return; const L = p.look; p.look = L.n ? L : (this.looks ||= {})[p.id] ||= { ...L, n, h: n.h }; const old = p.face; Object.assign(p, { no: Object.keys(TOWN).indexOf(p.id), armed: false, own: 1, ax: n.b === 'v' ? .206 : .222 }, this.F); WBody.wear(p); old.material?.dispose(); p.tex.dispose(); p.cv.width = p.cv.height = 2;
    p.rig = { ...p.rig, hd: [0, n.b === 'v' ? .430 : .444, 0] }; const H = p.bones[BONE.head].scale; H.x *= n.f.kx || 1; H.y *= n.f.ky || 1; for (const id in Thumb.img) if (id.startsWith('por_' + p.id)) delete Thumb.img[id];
  },
  F: {
    pose() { Fighter.prototype.pose2.call(this); }, seen(s, d) { Fighter.prototype.seen.call(this, s, d); }, paint() {}, wake() {}, sleep() {},
    feel(k) { const U = this.U, f = this.look.n.f, m = TMOOD[this.mood] || f.calm; U.kS.value = m[0]; U.kM.value = m[1]; U.kW.value = m[2]; U.kB.value = this.kq = m[3]; U.kG.value.set(0, 0); U.hL.value.set(0, 0, 0); },
    blinking(dt, open = 0) {
      const U = this.U, t = G.time, m = this.scare > 0 ? TMOOD.surprise : TMOOD[this.mood] || this.look.n.f.calm, e = 1 - Math.exp(-10 * dt); if ((this.nb1 -= dt) < 0) { this.nb1 = Math.random() < .2 ? .25 : rand(2, 5); this.kb = 0; } this.kb = Math.min(1, this.kb + dt / .2); this.kq = lerp(this.kq ?? m[3], m[3], e);
      U.kB.value = Math.max(this.kq, this.kb < 1 ? Math.sin(Math.min(1, this.kb * 1.25) * Math.PI) : 0); U.kS.value = lerp(U.kS.value, m[0], e); U.kM.value = lerp(U.kM.value, Math.max(m[1], open * .7), 1 - Math.exp(-24 * dt)); U.kW.value = lerp(U.kW.value, m[2], e); U.hT.value = t; const k = Math.abs(this.turn) > .05 ? 0 : 1; U.kG.value.set(Math.sin(t * .7 + this.no * 2) * Math.sin(t * .31) * .5 * k, 0); U.hL.value.set(0, 0, -Math.min(this.walk, 4) * .004);
    },
  },
  tick() { if (!this.on) return; if (!this.ready) return void this.want(); for (const k in TOWN) { const p = Folk.cast[k]; if (p && !p.nb) return this.dress(p); } },
  shot(p, mood) {
    const keep = [p.p.clone(), p.yaw, p.y0, p.walk, p.post, p.mood, p.root.visible, p.turn, p.nod, p.reach, p.crouch, p.scare], S = Thumb.stage(), par = p.root.parent, tool = p.tool?.visible; S.children[0].intensity = 2.5; S.children[1].intensity = 1.9; if (p.tool) p.tool.visible = false; p.p.set(0, 0, 0); p.y0 = p.walk = p.turn = p.nod = p.reach = p.crouch = p.scare = 0; p.hl = p.ws = 0; p.yaw = .34; p.post = 'idle'; p.mood = mood; p.root.visible = true; p.seen(true, 0); p.feel(); p.pose(); S.add(p.root);
    const y = p.headP.y, url = Thumb.shoot(300, 300, a => { const c = new THREE.PerspectiveCamera(24, a, .05, 600); c.position.set(p.headP.x, y + .06, 1.36); c.lookAt(p.headP.x, y - .005, 0); Post.render(G.R, S, c); }); par?.add(p.root); p.p.copy(keep[0]);[, p.yaw, p.y0, p.walk, p.post, p.mood, p.root.visible, p.turn, p.nod, p.reach, p.crouch, p.scare] = keep; if (p.tool) p.tool.visible = tool; p.feel(); p.pose(); return url;
  },
};
{
  const tick = Folk.tick, anim = Folk.anim, por = Folk.portrait; Folk.tick = function (dt) { Town.tick(); tick.call(this, dt); };
  // 低負荷では、5メートルほど離れたら軽い形にする
  Folk.anim = function (p, dt, d, s) { if (p.own && !Gfx.q && p !== Talk.p) d += 5.5; anim.call(this, p, dt, d, s); if (p.own && p.root.visible) p.seen(s, p === Talk.p ? 0 : d); };
  Folk.portrait = function (k, mood = 'n') { const p = this.cast[k]; if (Town.on && TOWN[k] && p && !p.nb && Town.ready) Town.dress(p); return p?.own ? Thumb.img['por_' + k + mood] ||= Town.shot(p, mood) : por.call(this, k, mood); };
}
