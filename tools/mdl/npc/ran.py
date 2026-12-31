# 学ランのヤンキー。前を開けた長い学ラン、金の刺しゅう、赤い裏地、さらし、ボンタン、白いエナメルのベルトと靴
from cast import *
SKIN='#dfb898';GB='#1d1d24';RED='#9c1626';CR=dict(cav=.55,edge=.35,hl='#5a5d70',sheen=.35)
def seigaiha(u,v,r=.020): # 青海波。0..1 の線の濃さ
    out=np.zeros(u.shape)
    for k in range(2,-3,-1):
        row=np.floor(v/(r*.5))+k;cy=row*r*.5;cx=(np.floor(u/(2*r)-(row%2)*.5)+.5+(row%2)*.5)*2*r
        d=np.hypot(u-cx,v-cy);m=(d<r)&(v>=cy);ring_=np.zeros(u.shape)
        for q in (.98,.72,.46,.20):ring_=np.maximum(ring_,1-ss(.0007,.0013,np.abs(d-r*q)))
        out=np.where(m,ring_,out)
    return out
def lin(u,v):c=np.ones(u.shape+(1,))*hexc(RED);return over(c,seigaiha(u,v)*.80,'#d59a3a')
def flame(U,V_,n,seed,hgt=.5): # すそから立つ炎。U,V は 0..1、V=0 がすそ
    r=np.random.default_rng(seed);f=np.full(U.shape,-1.)
    for i in range(n):
        c=(i+.5)/n+r.uniform(-.2,.2)/n;w=r.uniform(.55,.95)/n;h=hgt*r.uniform(.45,1.);y=np.clip(V_/h,0,1);x=U-c-.55*w*np.sin(y*3.6+i)*y;e=w*(1-y)**.8*(1+.35*np.sin(y*7+i*2));f=np.maximum(f,np.where(V_<h,1-np.abs(x)/np.maximum(e,1e-4),-1))
    return f
chest(SKIN,1.0,None,2);hands(SKIN,((1,0),),wrap=lambda t,q,n:over(t,((q[...,1]>-.103)&~((q[...,2]>.034)&(q[...,1]<-.045)))*1.,np.clip(hexc('#d9d4c8')*(1-.42*np.exp(-((((q[...,1]*1.+q[...,2]*.45)/.0125)%1-.5)/.10)**2))[...,None],0,1)),metal=SIL,nail='#ecc0ae')
# さらし
SA=Tor([(.98,.141,.105,.10),(1.05,.146,.110,.102),(1.14,.148,.116,.104),(1.22,.156,.129,.106),(1.285,.161,.137,.108),(1.30,.160,.136,.108)],2.15)
def saf(x,y,p):return .0042*np.abs(((y+.018*np.sin(x/.17*2)+.022*np.sin(x/.17+.5))/.030)%1-.5)*2-.002
def sap(k,th,Y):
    t=cloth(k,'#dcd8ce',2,cav=.6,edge=.5,hl='#ffffff',light=(0,-1),warm=.3);x,y=zm(th*.17,2),zm(Y,2);l=((y+.018*np.sin(x/.17*2)+.022*np.sin(x/.17+.5))/.030)%1;t=over(t,np.exp(-((l-.02)/.035)**2)*.75,'#6f6a70');t=over(t,ss(.30,.04,l)*.28,'#8f8a92');return t*(1-.05*(np.sin(x*2600)>.3))[...,None]
shell('sarashi',SA,1.018,1.298,lambda y,sd:np.zeros(len(y)),saf,sap,(30,56),240,440,w_torso,closed=True,two=.004,off=.004,ytop=lambda th:1.298-.012*np.cos(th),amp=.02,fade=(.004,.004))
# 上着。肩を張らせ、胴は細く
GK=Tor([(.985,.1640,.1220,.1290),(1.03,.160,.120,.127),(1.10,.160,.124,.127),(1.18,.168,.133,.132),(1.27,.182,.141,.139),(1.35,.198,.140,.142),(1.41,.204,.122,.140),(1.448,.176,.100,.130),(1.482,.120,.084,.120),(1.505,.098,.078,.110)])
OP=opn(GK,[.985,1.05,1.15,1.28,1.38,1.45,1.505],[.100,.100,.104,.106,.098,.080,.060])
def gkf(x,y,p):
    F=Folds()
    for c,d in ((1.35,1),(4.93,-1)):
        for i in range(4):F.add([((c+d*.05)*.17,1.36-.035*i),((c+d*(.35+.1*i))*.17,1.32-.05*i),((c+d*(.70+.1*i))*.17,1.30-.045*i)],.012,.0055,.5*d)
        for i in range(3):F.add([((c-d*.1)*.17,1.35-.04*i),((c-d*(.38+.08*i))*.17,1.30-.06*i)],.011,.005,-.5*d)
        F.add([((c+d*.2)*.17,1.14),((c+d*.55)*.17,1.10),((c+d*.9)*.17,1.12)],.012,.005,.5).add([((c-d*.1)*.17,1.10),((c-d*.5)*.17,1.07)],.012,.005,.5)
    return F(x,y)
KJ=[emb(glyphs(c,BOKU,300,pad=26),'#e8b84e','#7d1420',9,2.4) for c in '黄昏上等']
def gkp(k,th,Y):
    s=3;t=cloth(k,GB,s,light=(-.4,-1.),**CR);T,y=zm(th,s),zm(Y,s);X=T*.17;nu=T.shape[1]
    for a in (1.42,4.86):t=over(t,np.exp(-((T-a-.10*(y-1.2))/.007)**2)*.8,'#0b0b0f')
    t=over(t,np.exp(-((T-np.pi)/.007)**2)*(y<1.44)*.7,'#0b0b0f')
    for i,g in enumerate(KJ):S=.108;cy=1.392-i*.101;t=put(t,g,.5+(T-np.pi)*.17/S*1.02,.5-(y-cy)/S)
    # 前の端の折り返しと、胸ポケット
    e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(T.shape);t=over(t,np.exp(-((e-52)/2)**2)*.7,'#0b0b0f');t=over(t,(e<5)*1.,'#b98a2f')
    P=zm(k['P'],s);q=(P[...,2]>0)*(P[...,0]>0);d=psdf(P[...,0],y,[(.118,1.318),(.172,1.330),(.172,1.318),(.118,1.306)]);t=over(t,q*np.exp(-(d/.0010)**2)*.9,'#0b0b0f');return t
shell('gakuran',GK,.990,1.505,OP,gkf,gkp,(36,64),350,620,two=.006,fade=(.03,.06))
def ctr(sd,y,off=.006): # 前の端に沿う点
    a=float(OP(np.array([y]),sd)[0]);p=GK.at(np.array(a+.075),np.array(y),off);return V(p[0]*sd,p[1],p[2]),a
def gold(name,L,wt,r=.0105,k=.55):
    M=[]
    for c,n in L:
        n=np.array(n,float);n/=np.linalg.norm(n);u=np.cross([0,1,0],n);u/=np.linalg.norm(u);R=np.stack([u,np.cross(n,u),n],1);M+=[orient(ball(c,r,14,8,(1,1,k),R)),orient(torus(np.array(c)-n*r*.10,n,r*.98,r*.16,14,5))]
    add_mesh(name,*join(M),GOLD,wt)
B1=[]
for y in (1.405,1.315,1.225,1.135,1.045):
    p,a=ctr(-1,y);B1.append((p,(p[0]*3.4,0,p[2])))
gold('btn',B1,sho_w)
# 詰め襟。開いて立ち、白いカラーがのぞく
band('gcol',[[(.052,1.452,.088),(.082,1.462,.062),(.099,1.478,.004),(.094,1.492,-.06),(.055,1.500,-.108),(0,1.502,-.118)],[(.066,1.478,.098),(.094,1.488,.068),(.107,1.504,.004),(.098,1.517,-.062),(.057,1.525,-.110),(0,1.527,-.120)],[(.080,1.502,.106),(.105,1.514,.072),(.114,1.530,.004),(.102,1.542,-.063),(.059,1.550,-.111),(0,1.552,-.121)]],90,460,
    lambda k,U,V_:over(over(over(cloth(k,GB,2,light=(0,1),**CR),(zm(V_,2)>.955)*1.,'#e9e7e2'),(np.minimum(zm(U,2),1-zm(U,2))<.004)*1.,'#0b0b0f'),np.exp(-((zm(V_,2)-.06)/.02)**2)*.8,'#0b0b0f'),one(1),(7,40),two=.005,disp=lambda U,V_:.0015*np.sin(U*19)*V_)
def cbadge():
    M=[]
    for s in (1,-1):c=V(s*.094,1.484,.083);n=V(s*.55,.15,.8);n/=np.linalg.norm(n);M+=[orient(ball(c,.0085,12,6,(1,1,.35),np.stack([np.cross([0,1,0],n)/np.linalg.norm(np.cross([0,1,0],n)),np.cross(n,np.cross([0,1,0],n)/np.linalg.norm(np.cross([0,1,0],n))),n],1)))]
    add_mesh('cbadge',*join(M),GOLD,one(1))
cbadge()
# 前の端を外へ返して、赤い裏地を見せる
def facing(sd):
    nv,nu=260,70;v=np.linspace(0,1,nv)[:,None];u=np.linspace(0,1,nu)[None];y=lerp(1.468,1.165,v)*np.ones(nu);a=np.array([float(OP(np.array([q]),sd)[0]) for q in y[:,0]])[:,None];w=.36*np.sin(np.pi*np.clip(v*.94+.10,0,1))**.8*(1-v**3);p=GK.at(a+w*u,y,.005+.011*np.sin(np.pi*u*.55));P=p*V(sd,1,1);N=nrm(P);fl=(N*P*V(1,0,1)).sum()<0;h=.0012*np.sin(v*22+u*4)*np.ones(P.shape[:2])
    def paint(k):
        s=3;U,Vv=zm(np.broadcast_to(u,P.shape[:2])*1.,s),zm(np.broadcast_to(v,P.shape[:2])*1.,s);W=zm(np.broadcast_to(w*.17,P.shape[:2])*1.,s);t=cloth(k,lambda _:lin(U*W,Vv*.303),s,cav=.4,edge=.2,hl='#e8707a');t=over(t,(U>.955)*1.,'#b98a2f');return over(t,ss(.10,.0,U)*.35,'#3c060e')
    patch('facing'+'RL'[sd>0],P,paint,'cloth',sho_w,False,(20,6),flip=fl,disp=h,two=.004)
facing(1);facing(-1)
# 袖。左腕に腕章
SF=Folds();R_=.088
SF.zig(LA-.07,LA+.07,2,.046,R_,.0095,.0130,.46,3);SF.zig(LT-.150,LT-.060,2,.040,R_,.0070,.0120,.36,5);SF.zig(.06,LA-.09,2,.066,R_,.0060,.0160,.75,8);SF.add([(1.2*R_,.00),(1.6*R_,.07),(2.2*R_,.12)],.012,.008,.6).add([(4.9*R_,.02),(4.4*R_,.09)],.014,.006,-.5)
AB=emb(np.rot90(glyphs('夕闇',BOKU,190,vert=True,pad=20),0),'#f0c55e',None,0,2.)
def slp(k,T,S_,L):
    s=2;t=cloth(k,GB,s,light=(-.45,1.),**CR);T2,s2=zm(T,s),zm(S_,s);t=over(t,np.exp(-((T2-3.25)/.012)**2)*.7,'#0b0b0f')
    if L:
        m=ss(.0745,.0755,s2)*(1-ss(.1745,.1755,s2));t=t*(1-m[...,None])+cloth(k,RED,s,light=(-.45,1.),cav=.5,edge=.3,hl='#e8707a')*m[...,None]
        for a,b in ((.0775,.0805),(.1695,.1725)):t=over(t,ss(a-.0004,a,s2)*(1-ss(b,b+.0004,s2)),'#d9a441')
        t=put(t,AB,.5-(T2-4.85)*.088/.058,.5+(s2-.125)/.092)
        for a in (.0725,.1775):t=over(t,np.exp(-((s2-a)/.0018)**2)*.6,'#0b0b0f')
    return t
slv(-.085,LT-.036,prof([-.09,-.03,.03,.10,.20,.285,.36,.44,.50,.55],[.050,.063,.071,.0745,.073,.068,.068,.064,.060,.057]),0,slp,folds=SF,lo=(42,32),nv=300)
def cuff2():
    nv,nu=70,300;v=np.linspace(0,1,nv);s=lerp(LT-.094,LT-.026,v);c=armc(s);r=np.full(nv,.0655)+.0035*np.sin(np.pi*v)**.4+.004*(1-v);P=limbloft(c,s,r,r,nu);th=np.arange(nu)/nu*2*np.pi;T,V_=np.meshgrid(th,v);h=.0012*np.sin(T*5+V_*3);P=disp_loft(P,h)
    for sg,L in ((1,True),(-1,False)):
        def paint(k):
            t=cloth(k,lambda _:lin(zm(T,3)*.066,zm(V_,3)*.068),3,cav=.4,edge=.2,hl='#e8707a',light=(-.45,1.));t=over(t,(zm(V_,3)<.045)*1.,'#b98a2f');return t
        patch('cuffx'+'RL'[L],P*V(sg,1,1),paint,'cloth',w_arm(L),True,(6,30),not L,disp=h,two=.009)
cuff2()
# ボンタン。太ももは広く、すそは細い
CF=Folds();CF.zig(-.60,-.45,2,.060,R_,.0120,.0170,.46,11);CF.zig(-.30,-.165,3,.036,R_,.0130,.0125,.32,12);CF.zig(-.82,-.66,2,.075,R_,.0080,.0190,.8,13)
CF.add([(1.4*R_,-.90),(.7*R_,-.84),(.1*R_,-.80)],.013,.0085,.6).add([(1.5*R_,-.86),(.9*R_,-.79),(.3*R_,-.73)],.013,.008,.6).add([(1.6*R_,-.88),(2.4*R_,-.83),(3.2*R_,-.80)],.014,.009,.5).add([(1.7*R_,-.84),(2.6*R_,-.76)],.014,.008,.5)
for q in (-.35,.0,.35):CF.add([(q*R_,-.93),(q*R_*1.1,-.80),(q*R_*1.3,-.62)],.008,.0075,.7) # タック
LGF=dict(cav=.62,edge=.35,hl='#565a6c',sheen=.25)
def ltp(k,T,y,L):t=cloth(k,'#1f1f27',1,light=(-.45 if L else .45,1.),**LGF);t=over(t,np.exp(-(np.angle(np.exp(1j*(T-4.72)))/.013)**2)*.8,'#0b0b0f');return over(t,np.exp(-((y-.152)/.0014)**2)*.8,'#0b0b0f')
legs([(.120,.062),(.150,.064),(.20,.074),(.28,.096),(.40,.106),(.52,.111),(.64,.114),(.76,.113),(.86,.108),(.93,.098),(.955,.090)],lambda x,y,p:CF(x,y,p),ltp,y1=.122,lo=(56,34),amp=.018)
def pvp(k,T,Y):
    t=cloth(k,'#1f1f27',1,light=(-.4,-1),**LGF);sh=k['shape'];nu,nv=sh[1],sh[0]
    for x in (3,nu/2):t=over(t,stroke(sh,[(x,0),(x,nv)],2.2)*.8,'#0b0b0f')
    return t
pelvis2(pvp,beltp('#e3e1dc','#ffffff'))
def bk(p):q=p-V(0,1.026,.120);d=box(q,(0,0,0),(.036,.0265,.007),.004);d=smax(d,-box(q,(0,0,.008),(.026,.0165,.006),.002),.001);return np.minimum(d,box(q,(-.012,0,.002),(.004,.018,.006),.002))
solid('buckle',bk,(-.05,.98,.10),(.05,1.07,.145),.0018,420,lambda k:flat(k['shape'],GOLD)*(1-.5*k['ao'])[...,None],'metal',one(0),96)
def bxy(a,o=.018,y=1.0):p=PV.at(np.array(a),np.array(y),o);return tuple(p)
_a=bxy(.36,.020,1.004);_b=bxy(1.22,.002,.985)
chain('wchain',[_a,(_a[0]+.016,.935,_a[2]+.016),(.092,.880,.140),(.130,.868,.122),(.150,.900,.090),_b],SIL,lambda p:[(np.zeros(p.shape[:-1]),np.full(p.shape[:-1],1.)*ss(.80,.99,p[...,1])),(np.full(p.shape[:-1],7),1-ss(.80,.99,p[...,1]))],L=.0185,r=.0026)
chain('neckc',[(.080,1.432,.030),(.074,1.405,.085),(.045,1.366,.128),(0,1.346,.142),(-.045,1.366,.128),(-.074,1.405,.085),(-.080,1.432,.030)],SIL,one(1),L=.0110,r=.0017,seg=(7,4),push=lambda p:(p[0]*2,.1,1))
def ringp(p):q=p-V(0,1.326,.146);return np.hypot(np.hypot(q[...,0],q[...,1])-.0125,q[...,2])-.0030
solid('pring',ringp,(-.03,1.30,.12),(.03,1.36,.165),.0014,260,lambda k:flat(k['shape'],GOLD)*(1-.3*k['ao'])[...,None],'metal',one(1),64)
# 白いエナメルの短靴。つま先は細め
SO2=[(x*.90,z*1.04+.004) for x,z in SOL]
def loaf(q,sep=False):
    x,y,z=q[...,0],q[...,1],q[...,2];o=psdf(x,z,SO2);top=np.interp(z,[-.12,-.05,0,.05,.13,.21],[.030,.030,.026,.018,.016,.020]);bot=np.interp(z,[-.12,-.058,-.050,.02,.07,.15,.215],[.0,.0,.010,.009,.0,.0,.012]);sl=smax(o,np.maximum(y-top,bot-y),.003)
    u=ell(q,(.002,.026,.128),(.043,.038,.082));u=smin(u,cone(q,(0,.045,.085),(0,.086,.010),.037,.036),.030);u=smin(u,cone(q,(0,.040,-.058),(0,.082,-.052),.041,.036),.022);u=smin(u,cone(q,(0,.06,-.02),(0,.090,-.024),.040,.041),.02);u=smax(u,o+.004,.005);u=smax(u,y-(.092+.014*ss(-.02,-.09,z)+.010*ss(.0,.045,z)),.005);u=smax(u,-cone(q,(0,.082,-.022),(0,.16,-.026),.033,.038),.005)
    st=np.maximum(np.abs(z-.052+.35*(y-.07))-.016,-(y-.045));u=u-.0030*(1-ss(-.001,.001,st));cap=-(z-.128-.9*np.abs(x));u=u-.0018*(1-ss(-.001,.001,cap));return (u,sl,st,cap) if sep else np.minimum(u,sl)
def loafp(k):
    q=(k['P']-FO)@FR;n=k['N']@FR;u,sl,st,cap=loaf(q,True);x,y,z=q[...,0],q[...,1],q[...,2];t=flat(k['shape'],'#e6e3dc');t=over(t,np.exp(-(cap/.0010)**2)*.8,'#77727a');t=over(t,np.exp(-(st/.0010)**2)*.8,'#77727a');t=over(t,(st<-.001)*(np.abs(x)<.018)*(np.abs(st+.010)<.0045)*(y>.06)*1.,GOLD);t=over(t,(sl<u)*1.,'#1c1a1f');return t*(1-.55*ss(.2,.9,k['ao']))[...,None]
solid('shoe',lambda p:loaf((p-FO)@FR),tuple(FO+V(-.085,-.004,-.140)),tuple(FO+V(.105,.150,.235)),.0022,2400,loafp,'gloss',(w_shoe(11,8),w_shoe(12,10)),320,mir=True)
patch_sock=BASE['sockL'];
for L in (True,False):q=BASE['sock'+'RL'[L]];PARTS.append(dict(q,paint=lambda k:tone(flat(k['shape'],'#d9d6d0'),k['h'],k['sc'],cav=.5,edge=.3,hl='#ffffff')))
# 耳：輪を2つと、つなぐ鎖
M=[]
for s in (1,-1):M+=[orient(torus(KP((s*.0735,.060,-.006)),(1,0,.15),.0085,.0016,16,6)),orient(torus(KP((s*.0800,.112,-.014)),(1,.2,.35),.0065,.0015,14,6))]
add_mesh('raw_ear',*join(M),SIL,HEAD)
def coattex():
    H,W=560,1400;U,V_=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));x=U*.94;y=V_*.655;t=np.ones((H,W,1))*hexc(GB)
    f=np.sin(U*47+V_*2)*.5+np.sin(U*29-V_*3)*.5;t=t*(1+.16*np.clip(f,-1,1)*ss(.02,.5,V_))[...,None];t=over(t,ss(.70,.85,f)*ss(.1,.5,V_)*.25,'#5a5d70')
    fl=flame(U,1-V_,17,4,.62);g=flame(U,1-V_,23,9,.40);m=lambda a,e:ss(e-.05,e+.05,a)
    t=over(t,m(fl,.02),'#5d0d18');t=over(t,m(fl,.16),RED);t=over(t,m(fl,.50),'#c4502a');t=over(t,m(g,.10)*m(fl,.02),'#d9a441');t=over(t,m(g,.45)*m(fl,.02),'#f3d27a')
    th_=np.sin((x*900+y*500))*.5+.5;t=t*(1-.14*th_*m(fl,.02))[...,None]
    for yy in (.985,):t=over(t,(V_>yy)*1.,'#b98a2f')
    t=over(t,np.minimum(np.abs(U-.5)*W<3,V_<.30)*.8,'#0b0b0f');t=over(t,(np.minimum(U,1-U)*W<6)*1.,'#b98a2f')
    b=lin(x,y);b=b*(1+.10*np.clip(f,-1,1)*ss(.02,.5,V_))[...,None]*(.80+.20*V_)[...,None];o=np.concatenate([t,b],0);o=np.concatenate([np.clip(o,0,1),np.ones(o.shape[:2]+(1,))],-1);Image.fromarray((o*255+.5).astype('u1')).resize((1024,1024),Image.LANCZOS).save('out/ran-coat.png')
if __name__=='__main__':import export;coattex();export.export('ran',PARTS,fit=True,keep=('hand','gakuran','shoe'))
