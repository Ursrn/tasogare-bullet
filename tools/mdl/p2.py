from p1 import *
def psdf(x,y,pts):
    """多角形までの符号つき距離"""
    P=np.array(pts,float);d=np.full(np.broadcast(x,y).shape,1e9);s=np.ones(d.shape)
    for i in range(len(P)):
        a,b=P[i],P[i-1];ex,ey=b-a;wx,wy=x-a[0],y-a[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1);d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=y>=a[1];c2=y<b[1];c3=ex*wy>ey*wx;s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
def ext(d2,z,h,b=.003): # 押し出し。角を落とす
    q=np.stack([d2+b,np.abs(z)-h+b],-1);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-b
def pp(P,poly_,w=.0006): # 正面から多角形を写す
    return 1-ss(-w,w,psdf(P[...,0],P[...,1],poly_))
def sline(X,Y,pts,w,aa=.0006):
    D=np.full(X.shape,1e9)
    for a,b in zip(pts[:-1],pts[1:]):
        a=np.array(a,float);d=np.array(b,float)-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/max(d@d,1e-12),0,1);D=np.minimum(D,np.hypot(X-a[0]-t*d[0],Y-a[1]-t*d[1]))
    return 1-ss(w/2-aa,w/2+aa,D)
# ---- 仮面 ----
def mask():
    R=[(1.842,[(0,.058),(.012,.056),(.024,.047),(.034,.030)]),(1.806,[(0,.092),(.022,.088),(.038,.074),(.048,.048)]),(1.770,[(0,.114),(.030,.108),(.054,.086),(.066,.042)]),(1.718,[(0,.123),(.033,.116),(.061,.089),(.0725,.034)]),(1.678,[(0,.127),(.031,.120),(.059,.090),(.071,.034)]),(1.640,[(0,.135),(.026,.124),(.051,.091),(.064,.034)]),(1.604,[(0,.133),(.019,.121),(.038,.092),(.051,.040)]),(1.578,[(0,.118),(.012,.109),(.024,.090),(.034,.050)])]
    nv,nu=420,330;P=spl([mirc([(x,y+(-.004 if x>.05 else 0),z) for x,z in r]) for y,r in R[::-1]],nv,nu,kind=PchipInterpolator);P=np.stack([gaussian_filter(P[...,i],(5,4),mode='nearest') for i in range(3)],-1)
    X,Y=P[...,0],P[...,1];ax=np.abs(X);h=.0016*(psdf(ax,Y,[(0,1.80),(.026,1.80),(.030,1.735),(0,1.690)])<0)-.0012*sline(ax,Y,[(0,1.690),(.030,1.735),(.027,1.81)],.003)-.0014*sline(ax,Y,[(.016,1.60),(.030,1.640),(.075,1.672)],.0032)-.0012*sline(ax,Y,[(.030,1.64),(.018,1.655),(0,1.632)],.0026);h=gaussian_filter(h,1.0);P=P+nrm(P)*h[...,None]
    f=lambda q:[(x*.80,1.7135+y*.93) for x,y in q];Z=f([(0,-.050),(.017,-.002),(.023,-.014),(.033,.004),(.063,.080),(.086,.066),(.077,.040),(.053,-.012),(.047,-.002),(.036,-.054),(.028,-.034),(0,-.086)]);C=f([(.055,-.040),(.092,-.012),(.090,-.052),(.052,-.084)])
    def paint(k):
        P=k['P'];Y=P[...,1];ax=np.abs(P[...,0]);g=ss(1.60,1.80,Y);t=lerp(hexc('#20232c'),hexc('#4a5468'),g[...,None]);t=over(t,ss(.0,1,(1-np.abs(ax-.020)/.012))*ss(1.70,1.74,Y)*.35,'#93a3bd') # 額のつや
        t=over(t,1-ss(-.001,.001,psdf(ax,Y,[(0,1.690),(.030,1.735),(.027,1.81),(0,1.82)]))-0,lerp(hexc('#2b303c'),hexc('#5d6a82'),g[...,None])) if False else t
        t=tone(t,k['h']*2.2,k['sc'],cav=.8,edge=.9,hl='#a4b0c6',light=(0,-1));t=over(t,ss(.052,.062,ax)*.55,'#12141a');t=over(t,sline(ax,Y,[(.012,1.592),(.022,1.612)],.0022)*.8,'#0c0d11');t=over(t,sline(ax,Y,[(.006,1.598),(.013,1.617)],.0022)*.8,'#0c0d11')
        t=over(t,pp(np.stack([ax,Y],-1),[(x*1.0,y-.0035) for x,y in Z])*.8,'#0d0f14');t=emis(t,pp(np.stack([ax,Y],-1),C),CY);t=emis(t,pp(np.stack([ax,Y],-1),Z),'#f6fbff');return t
    patch('mask',P,paint,'gloss',one(2),False,(34,30),disp=h)
mask()
solid('skull',lambda p:smin(ell(p,(0,1.72,-.012),(.082,.105,.092)),cone(p,(0,1.66,-.01),(0,1.52,-.012),.058,.075),.03),(-.12,1.44,-.13),(.12,1.85,.12),.006,340,lambda k:flat(k['shape'],'#0e0f13'),'cloth',w_head,64)
# 口もとの、段になった黒い布
def gait():
    nv,nu=150,200;v=np.linspace(0,1,nv);th=np.linspace(-1.35,1.35,nu);T,Vv=np.meshgrid(th,v);r=lerp(.070,.092,Vv);P=np.stack([np.sin(T)*r*.95,lerp(1.612,1.452,Vv)+.018*np.abs(np.sin(T)),np.cos(T)*r*1.05+lerp(.030,.052,Vv)],-1);w=(Vv*5.2-.35*np.abs(T))%1;h=.0065*(np.exp(-((w-.45)/.30)**2)-.4)
    P=P-nrm(P)*h[...,None] if (nrm(P)[...,2].mean()<0) else P+nrm(P)*h[...,None];fl=nrm(P)[...,2].mean()<0
    patch('gaiter',P,lambda k:tone(flat(k['shape'],'#1a1b21'),k['h'],k['sc'],cav=1,edge=.7,hl='#565b69'),'cloth',w_head,False,(26,18),flip=fl,disp=h)
gait()
# ---- 胸の装甲 ----
ARM=[([(0,1.418),(.026,1.432),(.066,1.424),(.056,1.392),(.030,1.372),(.013,1.330),(0,1.318)],.019),([(0,1.408),(.020,1.412),(.012,1.352),(0,1.338)],.027),([(.034,1.362),(.080,1.392),(.092,1.364),(.042,1.332)],.015),([(.024,1.322),(.076,1.350),(.088,1.322),(.032,1.290)],.017),([(.012,1.284),(.058,1.308),(.070,1.278),(.020,1.248)],.014),([(.046,1.436),(.072,1.430),(.100,1.482),(.072,1.496)],.012),([(0,1.300),(.014,1.292),(.010,1.246),(0,1.238)],.021)]
def arm_f(p):
    x=np.abs(p[...,0]);y=p[...,1];z=p[...,2]-TE.z(np.minimum(x,.125),np.clip(y,1.0,1.47))-.004;d=np.full(x.shape,1.)
    for i,(q,h) in enumerate(ARM):
        e=ext(psdf(x,y,q),z-0,h,.0045);d=np.minimum(d,e)
    for a,b,r in (((.060,1.378),(.060,1.379),.0075),((.056,1.322),(.056,1.323),.007),((.0,1.27),(.0,1.271),.006)):
        dd=np.hypot(x-a[0],y-a[1])-r;d=np.minimum(d,ext(dd,z,.021,.002))
    for q in ([(.034,1.40),(.050,1.408)],[(.052,1.36),(.075,1.374)],[(.045,1.318),(.068,1.330)]):
        a,b=map(np.array,q);dv=b-a;t=np.clip(((x-a[0])*dv[0]+(y-a[1])*dv[1])/(dv@dv),0,1);g=np.hypot(x-a[0]-t*dv[0],y-a[1]-t*dv[1])-.0028;d=smax(d,-np.maximum(g,.0105-z),.002)
    return d
def arm_p(k):
    p=k['p'] if 'p' in k else k['P'];x=np.abs(p[...,0]);y=p[...,1];t=flat(k['shape'],'#3b3f4b');t=over(t,(psdf(x,y,ARM[1][0])<.001)*1.,'#565c6b');t=over(t,((y<1.335)|(y>1.434))*1.,'#2c2f39');n=k['N'];t=t*(1-.55*ss(.1,.75,k['ao']))[...,None]*(.86+.22*ss(-.2,.8,n[...,1]))[...,None];e=ss(.35,.75,np.abs(n[...,1]))*ss(.35,.8,n[...,2])*(n[...,1]>0);t=over(t,e*.45,'#a2aabb');t=emis(t,sline(x,y,[(.0,1.396),(.0,1.366)],.004)*(n[...,2]>.7));return t
solid('armor',arm_f,(-.12,1.20,.02),(.12,1.52,.19),.0024,3000,arm_p,'metal',one(1),256)
# ---- 帯、ひも、札 ----
def ribbon(name,pts,w,paint,nrmf,wt,n=120,m=24,kd='leather',th=.004,lo=(12,3),bulge=.0015):
    pts=np.array(pts,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];c=CubicSpline(L/L[-1],pts)(np.linspace(0,1,n));d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);N=np.stack([nrmf(q) for q in c]);sd=np.cross(d,N);sd/=np.linalg.norm(sd,axis=1,keepdims=True);N=np.cross(sd,d);t=np.linspace(-1,1,m);w=np.asarray(w)*np.ones(n);P=c[:,None]+sd[:,None]*(t[None,:,None]*w[:,None,None]/2)+N[:,None]*((1-t*t)*bulge)[None,:,None];h=np.zeros((n,m));fl=(nrm(P)*N[:,None]).sum()<0;patch(name,P,paint,kd,wt,False,lo,flip=fl,disp=h,two=th)
def onT(T,off):return lambda x,y,b=False:(x,y,float(T.z(np.array(x),np.array(y),off))*(1 if not b else -1))
def web(c='#1c1d24',st='#5b606e',mk=None):
    def f(k):
        s=k['shape'];t=flat(s,c);
        for q in (2.5,s[1]-3.5):t=over(t,stroke(s,[(q,0),(q,s[0])],1)*((np.arange(s[0])//3%2)[:,None]*np.ones(s[1])),st)
        t=over(t,stroke(s,[(0,0),(0,s[0])],1.5)*.6,'#4a4e5b');return mk(t,s) if mk else t
    return f
def sashp(t,s):
    t=flat(s,'#c3c7d1');t=over(t,stroke(s,[(3,0),(3,s[0])],1.6),'#9ba1b0');t=over(t,stroke(s,[(s[1]-4,0),(s[1]-4,s[0])],1.6),'#9ba1b0')
    for y0,y1,x in ((26,48,12),(56,64,18),(70,92,24)):t=over(t,stroke(s,[(x,y0),(x+6,y1)],4),'#24262e')
    t=over(t,poly(s,[(8,98),(30,104),(30,110),(8,104)]),'#24262e');return t
T1=onT(TE,.016);ribbon('sash',[T1(-.128,1.215),T1(-.085,1.258),T1(-.035,1.300),T1(.03,1.345)],.046,web(mk=sashp),lambda q:V(q[0]*3,.1,1),w_torso,n=140,m=36,kd='cloth',lo=(12,4))
def lapel():
    nv,nu=300,170;v=np.linspace(0,1,nv)[:,None];u=np.linspace(0,1,nu)[None];y=lerp(1.500,1.228,v)*np.ones(nu);xi=np.interp(y,[1.02,1.1,1.25,1.4,1.52],[.072,.078,.088,.072,.052])-.004;xo=np.interp(v,[0,.10,.32,1],[.150,.196,.183,.094]);y=y+u*.012*(1-v);x=xi+(xo-xi)*u;P=np.stack([x,y,JK.z(np.minimum(x,.19),np.clip(y,1.02,1.52),.010)+.022*np.sin(np.pi*u*.5)*(1-v*.8)+.004*np.sin(np.pi*u)],-1);h=np.zeros(P.shape[:2]);fl=nrm(P)[...,2].mean()<0
    def paint(k):
        s=k['shape'];t=flat(s,'#cfd2da');X=np.broadcast_to(u*s[1],s);Yy=np.broadcast_to(v*s[0],s);t=over(t,ss(.55,1,v*np.ones(s))*.25,'#b9bfcd')
        t=over(t,poly(s,[(26,40),(150,18),(156,40),(30,64)]),'#22242c');t=over(t,poly(s,[(26,40),(34,38),(38,62),(30,64)]),'#aeb4c2') # 留め具
        for q in ((40,90,42,104),(78,84,80,100),(120,76,122,96),(60,120,72,150),(112,120,96,164),(70,176,62,206),(118,176,112,196)):t=over(t,stroke(s,[(q[0],q[1]),(q[2],q[3])],3.4),'#24262e')
        t=over(t,stroke(s,[(92,150),(62,204),(66,236)],2.4),'#8fb7d6');
        for q in ((130,60),(144,56),(136,108)):t=over(t,stroke(s,[q,(q[0]+.1,q[1])],7),'#24262e')
        t=over(t,stroke(s,[(44,172),(44.1,172)],7),'#e8503a')
        for a,b in (((nu-3,0),(nu-3,nv)),((2,0),(2,nv)),((0,3),(nu,3))):t=over(t,stroke(s,[a,b],3.5)*.9,'#a4aab8')
        return t
    patch('lapel',P,paint,'cloth',one(1),False,(18,10),flip=fl,disp=h,two=.006)
lapel()
def armpatch(L):
    nv,nu=170,130;s=np.linspace(.055,.185,nv);c=armc(s);th=np.linspace(4.71-.62,4.71+.62,nu);d=np.gradient(c,axis=0);P=[]
    for i in range(nv):
        ax=d[i]/np.linalg.norm(d[i]);r=V(0,0,1)-ax*ax[2];r/=np.linalg.norm(r);q=np.cross(ax,r);R=.0985;P.append(c[i]+np.outer(np.cos(th)*R,r)+np.outer(np.sin(th)*R,q))
    P=np.array(P);fl=(nrm(P)*(P-c[:,None])).sum()<0
    def paint(k):
        sh=k['shape'];t=flat(sh,'#262932');t=over(t,stroke(sh,[(6,6),(124,6),(124,164),(6,164),(6,6)],2)*.8,'#4d525f');t=over(t,poly(sh,[(0,0),(130,0),(130,34),(0,34)]),'#1a1b21')
        if L:
            g=lambda *a,**q:text(sh,*a,**q)[:,::-1];t=over(t,g('NIGHTFALL',(68,20),13),WHT);t=over(t,g('22',(84,112),44,font='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'),WHT);t=over(t,poly(sh,[(46,52),(62,60),(78,52),(74,72),(62,80),(50,72)]),'#8b91a0');b=[(129-12,44),(129-20,44),(129-20,128),(129-12,128)];t=emis(t,poly(sh,b))
        else:t=over(t,poly(sh,[(20,60),(110,60),(110,78),(20,78)]),'#3a3e4a');t=over(t,poly(sh,[(20,92),(110,92),(110,104),(20,104)]),'#3a3e4a');t=emis(t,poly(sh,[(20,130),(60,130),(60,136),(20,136)]))
        return t
    m=V(1 if L else -1,1,1);patch('patch'+'RL'[L],P*m,paint,'cloth',w_arm(L),False,(12,10),flip=fl if L else not fl,disp=np.zeros((nv,nu)),two=.006)
armpatch(True);armpatch(False)
# 右腕から流れるひも
_c=armc(np.array([.12]))[0]*V(-1,1,1);ribbon('tail',[_c+V(-.092,.0,.01),_c+V(-.125,-.035,.02),_c+V(-.150,-.095,.025),_c+V(-.190,-.150,.030)],np.linspace(.020,.026,120),web(mk=lambda t,s:emis(t,poly(s,[(0,100),(24,94),(24,112),(0,118)]))),lambda q:V(-.5,.3,1),w_arm(False),lo=(12,3))
# 上着の上のベルトと留め具
JT=onT(JK,.013)
def buck(t,s):t=over(t,poly(s,[(0,44),(24,44),(24,62),(0,62)]),'#9aa0ae');t=over(t,poly(s,[(6,49),(18,49),(18,57),(6,57)]),'#15161b');return t
ribbon('harL',[JT(.158,1.455),JT(.172,1.38),JT(.166,1.28),JT(.170,1.16),JT(.160,1.09)],.022,web(mk=buck),lambda q:V(q[0]*4,.0,1),lambda p:sho_w(p),lo=(14,3))
ribbon('harR',[JT(-.130,1.475),JT(-.150,1.40),JT(-.160,1.28),JT(-.168,1.16),JT(-.160,1.09)],.022,web(mk=buck),lambda q:V(q[0]*4,.0,1),lambda p:sho_w(p),lo=(14,3))
def pouch(c,h,R,name,wt,mk=None,tris=360,flap=.35):
    c=V(*c);h=V(*h)
    def f(p):
        q=(p-c)@R;d=box(q,(0,0,0),h,.007);d=np.minimum(d,box(q,(0,h[1]*(1-flap),.0035),(h[0]+.0015,h[1]*flap+.001,h[2]),.006));return np.minimum(d,box(q,(0,h[1]*(1-2*flap)-.001,h[2]+.004),(h[0]*.30,.009,.003),.002))
    def paint(k):
        q=(k['P']-c)@R;n=k['N']@R;t=flat(k['shape'],'#262932');t=over(t,(q[...,1]>h[1]*(1-2*flap))*1.,'#30343f');t=over(t,(np.abs(q[...,0])<h[0]*.32)*(q[...,2]>h[2]+.002),'#8e94a3');t=t*(1-.5*k['ao'])[...,None];t=over(t,ss(.4,.8,n[...,1])*.5,'#7c8291');return mk(t,q,n) if mk else t
    r=np.linalg.norm(h)+.02;solid(name,f,tuple(c-r),tuple(c+r),.0026,tris,paint,'leather',wt,96)
pouch((-.150,1.352,.115),(.026,.046,.015),rot(0,-.62,0),'pouch',one(1),lambda t,q,n:over(t,((q[...,1]>.026)&(q[...,1]<.034)&(q[...,2]>.012))*1.,'#e6e9ef'))
pouch((-.194,.735,.004),(.040,.066,.013),rot(0,-1.5708,0)@rot(-.03,0,0),'cargoR',w_leg(False));pouch((.194,.735,-.004),(.040,.066,.013),rot(0,1.5708,0)@rot(-.03,0,0),'cargoL',w_leg(True))
# ベルトの留め具と、腰から下がる帯
def bk_f(p):
    q=p-V(.012,1.0275,.118);d=box(q,(0,0,0),(.034,.021,.008),.004);d=smax(d,-box(q,(0,.0,.008),(.022,.011,.004),.002),.001);d=np.minimum(d,box(q,(0,0,.002),(.012,.017,.008),.002));q2=p-V(-.052,1.027,.111);return np.minimum(d,box(q2,(0,0,0),(.012,.022,.007),.003))
solid('buckle',bk_f,(-.08,.99,.08),(.06,1.06,.14),.002,420,lambda k:over(flat(k['shape'],'#4b505d')*(1-.6*k['ao'])[...,None],ss(.3,.8,k['N'][...,1])*.6,'#b4bac8'),'metal',one(0),96)
def hipw(p):
    y=p[...,1];h=ss(.80,.99,y);return [(np.full(y.shape,0),h),(np.full(y.shape,7),1-h)]
def buck2(t,s):
    for a in (30,66):t=over(t,poly(s,[(0,a),(28,a),(28,a+14),(0,a+14)]),'#9aa0ae');t=over(t,poly(s,[(7,a+4),(21,a+4),(21,a+10),(7,a+10)]),'#15161b')
    return over(t,poly(s,[(8,90),(20,90),(20,108),(8,108)]),'#5d626f')
ribbon('hang',[(.048,1.020,.122),(.078,.945,.134),(.112,.868,.126),(.150,.800,.092),(.186,.760,.030),(.196,.790,-.05),(.170,.88,-.095),(.13,.98,-.10)],.024,web(mk=buck2),lambda q:V(q[0]*1.2,.0,q[2]+.03),hipw,m=28,lo=(26,3))
# ---- 手袋。指を1本ずつ作る。手首が原点、-Y が指先、+Z が親指側、左手 ----
FG=[(.031,-.094,(.036,.026,.021),.0116),(.0105,-.098,(.041,.029,.022),.0120),(-.0105,-.095,(.038,.027,.021),.0115),(-.031,-.087,(.030,.021,.019),.0104)] # z, 付け根y, 節の長さ, 太さ
TH=[V(-.004,-.030,.026),V(-.012,-.062,.050),V(-.015,-.096,.062)]
HW=J['wri'];_y=-(W-E)/LB;_z=V(0,0,1)-_y*_y[2];_z/=np.linalg.norm(_z);_x=np.cross(_y,_z);HR=np.stack([_x,_y,_z],1) # 局所→世界
def fing(i):
    z,y,L,r=FG[i];a=[V(0.002,y,z)];s=z*.55
    for l in L:a.append(a[-1]+V(0,-l,s*l))
    return a
def hand_l(q):
    d=box(q,(0,-.058,.0),(.0165,.046,.041),.015);d=smin(d,ell(q,(-.004,-.050,.022),(.019,.036,.026)),.014);d=smin(d,cone(q,(0,.012,0),(0,-.025,0),.027,.030),.018)
    for i in range(4):
        a=fing(i);r=FG[i][3];f=np.minimum(np.minimum(cone(q,a[0]+V(0,.02,0),a[1],r*1.04,r),cone(q,a[1],a[2],r*1.0,r*.94)),cone(q,a[2],a[3]+V(0,r*.8,0),r*.94,r*.84));d=smin(d,f,.0045)
        d=smin(d,ell(q,a[0]+V(.011,-.002,0),(.0075,.012,.0098)),.003);d=smin(d,ell(q,a[1]+V(.0085,0,0),(.005,.0085,.0085)),.002)
    t=np.minimum(cone(q,TH[0],TH[1],.0165,.0132),cone(q,TH[1],TH[2]+V(0,.010,-.003),.0130,.0108));d=smin(d,t,.010)
    d=smin(d,box(q,(.0165,-.052,0),(.0045,.024,.028),.004),.002);d=np.minimum(d,smax(np.abs(np.linalg.norm(q[...,[0,2]]*[1,1],axis=-1)-.0315)-.003,np.abs(q[...,1]-.004)-.012,.003));return d
def hand_f(p):return hand_l((p-HW)@HR)
def hand_p(k):
    q=(k['P']-HW)@HR;n=k['N']@HR;t=flat(k['shape'],'#24262e');t=over(t,(q[...,0]>.0175)*1.,'#3a3e4a');
    for i in range(4):
        a=fing(i)
        for j in (1,2):t=over(t,(np.abs(q[...,1]-a[j][1])<.0011)*(np.abs(q[...,2]-a[j][2])<.013)*.8,'#0f1014')
        t=over(t,(np.linalg.norm((q-a[0]-V(.012,-.002,0))/[1,1.2,1],axis=-1)<.0088)*1.,'#4a4f5d')
        t=over(t,((q[...,1]<a[3][1]+.017)&(np.abs(q[...,2]-a[3][2])<.013))*1.,'#33363f')
    t=over(t,(np.abs(q[...,1]-.004)<.0115)*(np.linalg.norm(q[...,[0,2]],axis=-1)>.031),'#191a20');t=t*(1-.62*ss(.15,.8,k['ao']))[...,None];t=over(t,ss(.55,.9,n[...,0]*.7+n[...,1]*.5)*.28,'#8d93a3');return t
def w_hand(L):
    o=14 if L else 29;f=4 if L else 6
    def g(p):
        q=((p*V(1 if L else -1,1,1))-HW)@HR;hw=ss(.012,-.022,-(-q[...,1])) if False else 1-ss(-.022,.010,q[...,1]);out=[(np.full(q.shape[:-1],f),1-hw)];rest=hw.copy();sc=[]
        D=[]
        for i in range(4):
            a=fing(i);D.append(np.min([np.linalg.norm(q-(a[j]+np.clip(((q-a[j])@(a[j+1]-a[j]))/((a[j+1]-a[j])@(a[j+1]-a[j])),0,1)[...,None]*(a[j+1]-a[j])),axis=-1)/FG[i][3] for j in range(3)],0))
        e=TH[1]-TH[0];e2=TH[2]-TH[1];D.append(np.min([np.linalg.norm(q-(TH[0]+np.clip(((q-TH[0])@e)/(e@e),0,1)[...,None]*e),axis=-1)/.0145,np.linalg.norm(q-(TH[1]+np.clip(((q-TH[1])@e2)/(e2@e2),0,1)[...,None]*e2),axis=-1)/.012],0));D=np.stack(D,-1);w=np.exp(-(D-D.min(-1,keepdims=True))*7);w/=w.sum(-1,keepdims=True);palm=np.zeros(rest.shape)
        for i in range(4):
            a=fing(i);y=-q[...,1];k0=ss(-a[0][1]-.010,-a[0][1]+.009,y)*w[...,i];k1=ss(-a[1][1]-.006,-a[1][1]+.006,y);k2=ss(-a[2][1]-.005,-a[2][1]+.005,y);out+=[(np.full(y.shape,o+1+3*i),hw*k0*(1-k1)),(np.full(y.shape,o+2+3*i),hw*k0*k1*(1-k2)),(np.full(y.shape,o+3+3*i),hw*k0*k1*k2)];palm+=k0
        s=((q-TH[0])@e)/np.linalg.norm(e);s2=((q-TH[1])@e2)/np.linalg.norm(e2);k0=ss(-.008,.016,s)*w[...,4]*(q[...,2]>.012);k1=ss(-.006,.006,s2);out+=[(np.full(s.shape,o+13),hw*k0*(1-k1)),(np.full(s.shape,o+14),hw*k0*k1)];palm+=k0;out.append((np.full(s.shape,o),hw*np.clip(1-palm,0,1)));return out
    return g
_l=HW-V(.09,.24,.10);_h=HW+V(.12,.04,.12);solid('hand',hand_f,tuple(_l),tuple(_h),.0016,2300,hand_p,'leather',(w_hand(True),w_hand(False)),256,mir=True)
J.update({f'f{i}{j}':HW+HR@fing(i)[j] for i in range(4) for j in range(4)});J.update({f't{j}':HW+HR@TH[j] for j in range(3)})
# ---- スニーカー ----
FR=rot(0,.13,0);FO=V(J['ankle'][0],0,J['ankle'][2])
OUT=[(-.112,0),(-.106,.024),(-.085,.040),(-.05,.044),(0,.042),(.05,.047),(.10,.057),(.14,.057),(.175,.044),(.196,.020),(.200,0)]
_o=CubicSpline(np.linspace(0,1,len(OUT)),np.array(OUT))(np.linspace(0,1,34));SOL=[(x+.006*np.sin((z+.1)*9),z) for z,x in _o]+[(-x*.94+.006*np.sin((z+.1)*9),z) for z,x in _o[-2:0:-1]]
def shoe_l(q,sep=False):
    x,y,z=q[...,0],q[...,1],q[...,2];o=psdf(x,z,SOL);top=np.interp(z,[-.12,-.09,-.03,.04,.11,.17,.21],[.060,.056,.046,.036,.040,.052,.062]);bot=np.interp(z,[-.12,-.085,-.05,-.01,.05,.12,.165,.21],[.016,.002,.0,.007,.004,0,.006,.026]);sl=smax(o-.0045*np.sin(np.clip(y/np.maximum(top,.01),0,1)*np.pi)-.003*(1-ss(0,.02,y)),np.maximum(y-top,bot-y),.005)
    for a,b,w in ((-.075,-.040,.0045),(-.028,.010,.004),(.045,.085,.004)): # 側面の切れ込み
        t=np.clip((z-a)/(b-a),0,1);yy=lerp(.012,.034,t);g=np.maximum(np.abs(y-yy)-w*(1-.6*t),np.maximum(a-z,z-b));sl=smax(sl,-np.maximum(g,-o-.007),.002)
    u=ell(q,(.004,.044,.122),(.0505,.046,.074));u=smin(u,cone(q,(.003,.060,.105),(0,.112,.012),.043,.043),.030);u=smin(u,cone(q,(0,.052,-.055),(0,.130,-.048),.043,.041),.02);u=smin(u,cone(q,(0,.105,-.012),(0,.150,-.028),.046,.049),.022);u=smax(u,o+.0025,.006);col=y-(.166+.018*ss(.0,-.09,z)+.0*x);u=smax(u,col,.008);hole=cone(q,(0,.13,-.026),(0,.24,-.036),.037,.043);u=smax(u,-hole,.006)
    tg=box(q@rot(-.42,0,0) if False else (q-V(0,.158,.034))@rot(-.50,0,0),(0,0,0),(.027,.050,.0065),.006);u=np.minimum(u,smin(u,tg,.006))
    tab=np.maximum(np.abs(np.hypot(y-.170,z+.094)-.019)-.0042,np.abs(x)-.0095);u=np.minimum(u,tab)
    # 甲の縁と重ね張り
    cap=np.maximum(-(z-.150-.25*np.abs(x)),y-.075);u=u-.0028*(1-ss(-.001,.001,cap));side=psdf(z,y,[(-.030,.050),(.055,.040),(.100,.052),(.050,.090),(.020,.125),(-.002,.128)]);u=u-.0026*(1-ss(-.001,.001,side));hc=psdf(z,y,[(-.125,.05),(-.045,.045),(-.060,.105),(-.080,.140),(-.125,.150)]);u=u-.0028*(1-ss(-.001,.001,hc))
    d=np.minimum(u,sl);lc=np.full(x.shape,1.)
    for i in range(4):
        t=i/3;zz=lerp(.092,.034,t);yy=lerp(.1015,.1445,t);ax=np.abs(x);
        lc=np.minimum(lc,np.minimum(cone(q,(-.026,yy-.006,zz-.004),(.026,yy+.006,zz-.016),.0036,.0036),cone(q,(.026,yy-.006,zz-.004),(-.026,yy+.006,zz-.016),.0036,.0036)))
    if sep:return u,sl,lc,cap,side,hc,tg,tab,o
    return np.minimum(d,lc)
def shoe_f(p):return shoe_l((p-FO)@FR)
def shoe_p(k):
    q=(k['P']-FO)@FR;n=k['N']@FR;u,sl,lc,cap,side,hc,tg,tab,o=shoe_l(q,True);x,y,z=q[...,0],q[...,1],q[...,2];sh=k['shape'];t=flat(sh,'#747986');R=lambda d,w=.0007:1-ss(-w,w,d);mx=np.maximum;mn=np.minimum;ax=np.abs(x)
    def M(c,col):
        nonlocal t;t=over(t,np.clip(c,0,1),col)
    M(R(mx(mx(ax-.028,-z),.072-y)),'#1b1c23');M(R(side),'#a9adb8');M(R(np.abs(side)-.0012),'#41454f');M(R(np.abs(psdf(z,y,[(.0,.058),(.050,.050),(.066,.062),(.020,.098)]))-.0010),'#5c616d');M(R(cap),'#1f2128');M(R(np.abs(cap)-.0012),'#4a4e5a');M(R(hc),'#22242b');M(R(np.abs(hc)-.0012),'#4a4e5a');M(R(mx(.118-y,z-.024)),'#1b1c22');M(R(np.abs(y-.140)-.0014)*(z<.02),'#3a3d48');M(R(tg-.0015),'#1e2027');M(R(mx(mx(tg-.0015,ax-.013),np.abs(y-.183)-.007)),'#8d93a1');M(R(np.hypot(z+.004,y-.112)-.009),'#d9691f');M(R(np.abs(psdf(z,y,[(-.105,.075),(-.070,.070),(-.076,.098),(-.100,.105)]))-.0010),'#565b68')
    s_=(sl<u+.0008)&(sl<.004);S=s_*1.;t=over(t,S,'#aeb1bb');bt=np.interp(z,[-.12,-.05,.0,.1,.2],[.024,.014,.006,.014,.034]);M(S*R(y-bt-.006)*np.maximum(R(z+.034),R(.088-z)),'#e06a1c');M(S*(n[...,1]<-.6),'#2b2d35');M(S*R(np.abs(y-bt-.010)-.0012),'#5c606c');M(S*R(mx(mx(bt+.016-y,-.030-z),z-.062)),'#5f6470');M(R(tab-.0012)*(z<-.07)*(y>.146),'#e06a1c');t=t*(1-.62*ss(.18,.85,k['ao']))[...,None];t=over(t,ss(.75,.95,n[...,1])*.08,'#ffffff');return emis(t,R(lc-.0014))
def w_shoe(i,j):
    def f(p):t=ss(.10,.19,p[...,1]);return mix2(i,j,t)
    return f
solid('shoe',shoe_f,tuple(FO+V(-.085,-.004,-.135)),tuple(FO+V(.105,.222,.215)),.0022,3600,shoe_p,'cloth',(w_shoe(11,8),w_shoe(12,10)),460,mir=True)
