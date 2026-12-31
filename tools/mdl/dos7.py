# ---- 装甲と装備の7着 ----
def hs(k,name,f,cols,s=.0025,tris=1500,tex=224,bone=2,kd='metal',lo=(-.15,1.56,-.16),hi=(.15,1.95,.20),mir=False):sol(k,name,f,lo,hi,s,tris,cols,kd=kd,bone=bone,tex=tex,low=True,mir=mir)
def headf(q,g=0.):
    d=smin(ell(q,(0,1.782,.002),(.0895,.110,.118)),cone(q,(0,1.700,.040),(0,1.625,.066),.066,.044),.030);d=smin(d,ell(q,(0,1.725,-.030),(.080,.090,.085)),.02);return smin(d,cone(q,(0,1.66,-.01),(0,1.56,-.012),.056,.062),.02)-g
def neckring(k,c,hi=1.555,lo=1.465,a=.088,b=.090,trim=None,th=.0055,kd='cloth'):
    cz=-.010;f=lambda q:ex(np.maximum(q[...,1]-hi+.014*ss(0,.08,q[...,2]),lo-q[...,1]),(np.hypot(q[...,0]/a,(q[...,2]-cz)/b)-1)*a,th,.0025)
    sol(k,'collar',f,(-a-.02,lo-.01,-b-.03),(a+.02,hi+.01,b+.02),.0024,900,[(None,c)]+([(lambda P,N:(P[...,1]>hi-.009-.014*ss(0,.08,P[...,2]))*1.,trim)] if trim else [])+[(lambda P,N:(np.abs(P[...,1]-(hi+lo)/2)<.0009)*.6,'#050506')],kd=kd,bone=1,tex=176)
def torso(k,front=None,y0=.985,cc=None,folds=1.,**q):jacket(y0,front=front,cc=cc,vent=0,folds=folds,lo=(38,56),**q)
sq=lambda x0,x1,y0,y1,c=.004:[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]
def knee(k,c,trim,sp=.6):plates(k,'knee','shl',[dict(a=4,poly=[(-40,-.050),(40,-.050),(54,-.010),(44,.045),(16,.075),(-16,.075),(-44,.045),(-54,-.010)],g=.004,th=.015,c=c,trim=trim,tw=.004,b=.005,ridge=.010,rw=.07,spec=sp),dict(full=(-.036,-.024),g=.0,th=.005,c='#0d0d10'),dict(full=(.040,.052),g=.0,th=.005,c='#0d0d10')],1100,tex=192)
def thigh(k,c,hol=None,R=True):
    plates(k,'tst','thl',[dict(full=(a,a+.016),g=.001,th=.005,c='#101115') for a in(.120,.205)]+[dict(a=88,poly=rect(22,.105,.225,.004),g=.006,th=.022,c=c,b=.005,ln=[([(-18,.140),(18,.140)],.0016,'#050506')])],900,tex=176,kd='leather',mir=True if not hol else False)
    if hol:plates(k,'hol','thl',[dict(full=(.105,.120),g=.002,th=.005,c='#0f1014'),dict(full=(.215,.229),g=.002,th=.005,c='#0f1014'),dict(a=92,poly=[(-26,.075),(24,.075),(20,.250),(-14,.262),(-26,.21)],g=.006,th=.026,c=hol,b=.006),dict(a=92,poly=[(-18,.015),(10,.030),(8,.080),(-14,.080)],g=.014,th=.016,c='#2c2f38',b=.005,ln=[([(-14,.030),(6,.042)],.002,'#0a0a0d'),([(-14,.045),(6,.056)],.002,'#0a0a0d')])],1100,tex=176,kd='leather',mir='R')
def pouches(k,L,c,sil,name='pou',y=None,back=False):
    """腰や胸の小物入れ。L: [x中心, y下, 幅, 高さ]"""
    Q=[]
    for x,y0,w,h in L:Q+=[dict(m=0,poly=sq(x-w/2,x+w/2,y0,y0+h),g=.002,th=.026,c=c,b=.005,o=.004),dict(m=0,poly=sq(x-w/2-.002,x+w/2+.002,y0+h*.52,y0+h+.003),g=.010,th=.022,c=mixc(c,'#ffffff',.10),b=.004,o=.004),dict(m=0,poly=sq(x-.008,x+.008,y0+h*.42,y0+h*.64,.002),g=.030,th=.005,c=sil,o=.004)]
    plate(k,name,Q,back=back,tris=300+240*len(L),tex=192,kd='leather')
gl=lambda f:(lambda P,N:f(P)*1.)
# ---- 03 ENFORCER ----
def bd_enf(k):
    c,hl,RD,RL,A,G_=k['j'],k['jh'],k['red'],k['redl'],k['arm'],k['glow'];lt=mixc(A,'#ffffff',.24)
    def in_(P,t,kk):return t
    jacket(.96,off=-.006,front=in_,name='vest',two=0,lo=(24,44),vent=0,folds=.3,cc='#121115',y1=1.50,pin=0,seam=0)
    op=lambda y:np.interp(y,[.9,1.0,1.12,1.30,1.42,1.52],[.62,.52,.50,.56,.62,.70])
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);n=t.shape[1];e=np.minimum(np.arange(n),n-1-np.arange(n))[None]*np.ones((t.shape[0],1));t=over(t,(e<5)*1.,raw_(RL));m=(z>0)*(psdf(ax,y,[(.118,1.03),(.165,1.05),(.170,1.17),(.128,1.21)])<0);t=over(t,m*1.,raw_(RD));t=over(t,one_(sline(ax,y,[(.118,1.03),(.165,1.05),(.170,1.17),(.128,1.21),(.118,1.03)],.0022))*(z>0),raw_(RL));b=(z<0)*1.;t=over(t,b*(psdf(ax,y,[(0,1.335),(.095,1.345),(.108,1.42),(0,1.44)])<0),raw_(mixc(c,hl,.18)));t=over(t,b*(psdf(ax,y,[(0,1.03),(.014,1.03),(.014,1.325),(0,1.325)])<0),raw_(mixc(c,hl,.30)));g=b*one_(sline(x,y,[(-.062,1.392),(.030,1.392)],.0055));t=over(t,g,raw_(G_));return np.concatenate([t,g[...,None]],-1)
    jacket(.985,front=fr,open_=op,vent=0,cc=c,hl=hl)
    # 胸から腹の装甲
    L=[dict(poly=[(.003,1.440),(.040,1.445),(.082,1.420),(.080,1.330),(.050,1.285),(.003,1.275)],g=.004,th=.016,c=A,trim=lt,tw=.0035,b=.004,o=.0,**{'in':[([(.018,1.415),(.062,1.405),(.060,1.340),(.018,1.318)],RD)]},ln=[([(.018,1.415),(.062,1.405),(.060,1.340),(.018,1.318),(.018,1.415)],.002,RL)])]
    for i in range(5):y=1.262-.045*i;w=.072-.002*i;L.append(dict(poly=[(0,y),(w-.012,y+.006),(w,y-.006),(w-.004,y-.030),(0,y-.036)],g=.002,th=.013,c=mixc(A,'#000000',.05*i),trim=lt,tw=.0028,b=.004,o=.0,ridge=.006,rw=.05))
    L.append(dict(m=0,poly=[(-.0035,1.292),(.0035,1.292),(.0035,1.442),(-.0035,1.442)],g=.006,th=.012,c=G_,glow=[([(0,1.29),(0,1.445)],.012)],o=.0));plate(k,'plate',L,tris=2000,tex=288,kd='metal')
    LPE=[(.060,1.512),(.082,1.505),(.108,1.470),(.140,1.455),(.150,1.418),(.132,1.330),(.108,1.215),(.098,1.10),(.086,1.10),(.090,1.24),(.088,1.36)]
    lapel(k,mixc(c,hl,.14),RL,LPE,g=.005,tw=.0032);neckring(k,'#141317',hi=1.560,trim=mixc(A,'#ffffff',.1))
    beltp(k,'#121216','#c4c8d0',y=1.010,w=.019,off=.006);pouches(k,[(-.112,.965,.034,.052)],'#1c1b20','#8a8e98')
    # 肩、前腕、腿、膝
    plates(k,'sho','ual',[dict(a=84,poly=rect(62,-.020,.058,.010),g=.010,th=.010,c=RD,trim=RL,tw=.0035,flare=.016,fy=(-.03,.058)),dict(a=84,poly=rect(66,-.074,-.016,.010),g=.018,th=.010,c=A,trim=lt,tw=.0035,flare=.012,fy=(-.09,-.02)),dict(a=84,poly=[(-60,-.130),(60,-.130),(66,-.070),(-66,-.070)],g=.010,th=.010,c=RD,trim=RL,tw=.0035)],1700,tex=256)
    plates(k,'arms','ual',[dict(full=(.165,.180),g=-.004,th=.008,c='#3a3338')],260,tex=64,wt=(one(3),one(5)),kd='leather')
    plates(k,'gaunt','fal',[dict(a=66,poly=[(-60,.030),(0,.012),(60,.030),(54,.185),(0,.205),(-54,.185)],g=.004,th=.014,c=A,trim=lt,tw=.0035,ridge=.008,rw=.07,**{'in':[([(-26,.050),(26,.050),(22,.115),(-22,.115)],RD)]},ln=[([(-26,.050),(26,.050),(22,.115),(-22,.115),(-26,.050)],.002,RL)],glow=[([(a_,.140),(a_,.165)],.006) for a_ in(-16,0,16)]),dict(full=(.040,.056),g=-.002,th=.008,c='#17161a'),dict(full=(.160,.176),g=-.002,th=.008,c='#17161a')],1600,tex=256)
    plates(k,'thp','thl',[dict(a=70,poly=[(-40,.080),(34,.070),(38,.215),(0,.245),(-36,.220)],g=.004,th=.013,c=A,trim=lt,tw=.0035,**{'in':[([(-24,.110),(22,.104),(24,.160),(-22,.165)],RD)]}),dict(full=(.105,.118),g=.0,th=.005,c='#121115'),dict(full=(.190,.203),g=.0,th=.005,c='#121115')],900,tex=192,mir=False)
    thigh_=k;plates(k,'hol','thl',[dict(full=(.105,.120),g=.002,th=.005,c='#0f1014'),dict(full=(.205,.219),g=.002,th=.005,c='#0f1014'),dict(a=92,poly=[(-26,.075),(24,.075),(20,.250),(-14,.262),(-26,.21)],g=.006,th=.026,c='#1b1a1f',b=.006),dict(a=92,poly=[(-18,.015),(10,.030),(8,.080),(-14,.080)],g=.014,th=.016,c='#2c2f38',b=.005)],900,tex=160,kd='leather',mir='R')
    knee(k,A,lt);boots(k,'#151418','#9a98a4',top=.26,strap=(.10,.16,.215))
    # かぶと。角ばった面と、赤い細い目
    def base(q,g=0.):
        ax=np.abs(q[...,0]);y=q[...,1];z=q[...,2];d=headf(q,.010);N=[((.0,.35,.94),(0,1.80,.128)),((.0,-.10,.995),(0,1.73,.137)),((.60,-.05,.80),(.050,1.72,.118)),((.62,-.42,.66),(.038,1.640,.100)),((.0,-.62,.78),(0,1.632,.112)),((.93,.05,.36),(.088,1.74,.05)),((.52,.80,.30),(.050,1.878,.03)),((.0,.93,.36),(0,1.886,.045)),((.90,.30,-.30),(.086,1.79,-.05)),((.0,.45,-.89),(0,1.80,-.120))];m=d
        for n_,p_ in N:n_=np.array(n_);n_=n_/np.linalg.norm(n_);m=np.maximum(m,ax*n_[0]+y*n_[1]+z*n_[2]-(np.array(p_)@n_)-g)
        return smax(m,1.598+.05*ss(.03,.09,ax)-y,.004)
    H=lambda q:base(q)
    crest=lambda q:ex(psdf(q[...,2],q[...,1],[(.137,1.790),(.142,1.815),(.095,1.902),(.0,1.918),(-.095,1.885),(-.100,1.868),(.0,1.898),(.085,1.880)]),q[...,0],.0070,.002)
    brow=lambda q:smax(np.abs(base(q,.006))-.004,np.maximum(1.752+.10*np.abs(q[...,0])-q[...,1],q[...,1]-1.800-.35*np.abs(q[...,0])),.002)
    ear=lambda q:np.minimum(cyl(ab(q),(.087,1.735,.004),0,.026,.012,.004),rbx(ab(q),(.092,1.768,-.006),(.006,.040,.012),.003))
    FF=lambda q:smax(H(q),-(np.maximum(np.maximum(np.abs(q[...,1]-1.7435-.06*np.abs(q[...,0]))-.0062,np.abs(q[...,0])-.084),.02-q[...,2])),.001) if 0 else H(q)
    vs=lambda P:(np.abs(P[...,1]-1.7430-.07*np.abs(P[...,0]))<.0055)&(np.abs(P[...,0])<.080)&(P[...,2]>.03)
    vt=lambda P:np.min([np.maximum(np.abs(np.abs(P[...,0])-.030-.002*i)-.0095,np.abs(P[...,1]-(1.700-.0145*i)+.10*(np.abs(P[...,0])-.03))-.0021) for i in range(3)],0)
    hs(k,'helm',lambda q:np.min([H(q),crest(q),brow(q),ear(q)],0),[(None,A),(gl(lambda P:(P[...,1]<1.738)&(P[...,2]>.03)),mixc(A,'#000000',.22)),(near(brow),mixc(A,'#ffffff',.16)),(near(crest),RD),(near(ear),mixc(A,'#000000',.3)),(gl(lambda P:(np.hypot(P[...,1]-1.735,P[...,2]-.004)<.014)&(np.abs(P[...,0])>.0915)),RL),(gl(lambda P:(np.abs(P[...,0])<.0012)&(P[...,1]<1.735)&(P[...,2]>.05)),'#0a090c'),(gl(lambda P:(np.abs(P[...,1]-1.7430-.07*np.abs(P[...,0]))<.0095)&(np.abs(P[...,0])<.085)&(P[...,2]>.03)),'#08070a'),(gl(vs),'glow',1),(gl(lambda P:(vt(P)<.0)&(P[...,2]>.03)),'glow',1)],s=.0024,tris=4200,tex=352)
# ---- 05 IRONCLAD ----
def bd_iro(k):
    import export
    c=k['ramp'];A,B_,D,Lt,G_=k['a0'],k['a1'],k['a2'],k['a3'],k['glow']
    torso(k,cc='#141519',folds=.4)
    bolt=lambda pts,g=.050:(lambda q:np.min([ell(q,surf(x,y,g)*V(1,1,1),(.0085,.0085,.0060)) for x,y in pts],0))
    BP=[(s*x,y) for x,y in((.135,1.400),(.150,1.290),(.120,1.175),(.050,1.135)) for s in(1,-1)]
    plates(k,'chest','front',[dict(poly=[(0,1.462),(.070,1.470),(.150,1.430),(.172,1.300),(.142,1.160),(.060,1.105),(0,1.100)],g=.006,th=.036,b=.010,c=B_,trim=D,tw=.009,o=.012),dict(poly=[(0,1.430),(.048,1.428),(.066,1.350),(.044,1.250),(0,1.240)],g=.038,th=.018,b=.006,c=D,trim=Lt,tw=.004,ridge=.010,rw=.07,o=.012,glow=[([(0,1.372),(0,1.312)],.010)]),dict(poly=[(.082,1.392),(.140,1.372),(.140,1.300),(.088,1.300)],g=.036,th=.010,b=.004,c=A,trim=D,tw=.003,o=.012,glow=[([(.095,1.350),(.128,1.344)],.008)]),dict(poly=[(.030,1.215),(.086,1.215),(.080,1.150),(.030,1.140)],g=.036,th=.009,b=.004,c=A,trim=D,tw=.003,o=.012,ln=[([(.038,1.200-.014*i),(.078,1.200-.014*i)],.0035,'#070708') for i in range(4)])],2400,s=.0029,tex=320,extra=(bolt(BP),metal(Lt,'#ffffff',spec=.6)))
    plates(k,'belly','front',[dict(poly=[(0,1.092-.032*i),(.125-.006*i,1.100-.032*i),(.132-.006*i,1.074-.032*i),(0,1.064-.032*i)],g=.004+.003*i,th=.020,b=.005,c=B_ if i%2 else A,trim=D,tw=.0035,o=.010) for i in range(3)],900,s=.0029,tex=208)
    # 背の動力。冷却筒を2本
    bp=lambda q:np.minimum(rbx(q,(0,1.290,-.205),(.105,.140,.060),.016),rbx(q,(0,1.290,-.268),(.060,.105,.010),.006));cy_=lambda q:np.minimum(cyl(ab(q),(.115,1.300,-.245),1,.032,.135,.008),np.min([cyl(ab(q),(.115,y,-.245),1,.0365,.007,.002) for y in(1.205,1.290,1.375)],0))
    sol(k,'pack',lambda q:np.minimum(bp(q),cy_(q)),(-.17,1.13,-.30),(.17,1.46,-.10),.0032,1900,[(None,A),(lambda P,N:(np.abs(P[...,0])<.063)*(P[...,2]<-.267),B_),(lambda P,N:(np.abs(P[...,0])<.046)*(P[...,2]<-.270)*(np.abs((P[...,1]-1.20)/.026%1-.5)<.20),'#070708'),(near(cy_),D),(lambda P,N:(cy_(P)<.0012)*(np.min([np.abs(P[...,1]-y) for y in(1.205,1.290,1.375)],0)<.0075),Lt),(lambda P,N:(cy_(P)<.0012)*(P[...,1]>1.408)*(P[...,1]<1.424),'glow',1)],bone=1,tex=288)
    # 肩。軸で回る
    for i,sd in enumerate((1,-1)):
        export.HB.append((1,(sd*.190,1.455,-.006),False))
        CC=V(.205,1.428,0)
        def lay(p,j):
            """半球を4段に重ねた肩当て。下の段ほど内側へ入る"""
            A_=(.128-.004*j,.134-.002*j,.138-.003*j);e=ell(p,CC,A_);sh=np.maximum(e,-(e+.0105));u=(p-CC)@V(.62,.78,0);t0,t1=((.066,.30),(.018,.082),(-.030,.034),(-.078,-.014))[j];w=u+.10*np.abs(p[...,2])*(j>0);return smax(smax(sh,np.maximum(t0-w,u-t1),.003),.118-p[...,0],.004)
        def pf(q,sd=sd):
            p=np.stack([q[...,0]*sd,q[...,1],q[...,2]+.006],-1);d=np.min([lay(p,j) for j in range(4)],0);R_=rot(0,0,-.62);top=rbx(p,(.262,1.549,0),(.050,.010,.066),.006,R_);t2=rbx(p,(.270,1.562,0),(.030,.008,.044),.005,R_);bl=np.min([cyl(p,(.150,1.462,z),2,.022,.010,.004) for z in(-.118,.118)],0);bt=np.min([ell(p,(.262+.030*a,1.560-.021*a,z),(.009,.009,.009)) for a in(-1,1) for z in(-.046,.046)],0);return np.min([d,top,t2,bl,bt],0)
        def pp_(kk,sd=sd):
            q=kk['P'];p=np.stack([q[...,0]*sd,q[...,1],q[...,2]+.006],-1);D_=np.array([lay(p,j) for j in range(4)]);i_=D_.argmin(0);t=np.zeros(kk['shape']+(3,))
            for j in range(4):
                u=(p-CC)@V(.62,.78,0);t0=(.066,.018,-.030,-.078)[j];w=u+.10*np.abs(p[...,2])*(j>0);b_=shade(raw_((B_,mixc(B_,A,.35),mixc(B_,A,.7),A)[j]),kk['N'],kk['ao'],.6);b_=over(b_,(w<t0+.011)*1.,shade(raw_(D),kk['N'],kk['ao'],.8));t=np.where((i_==j)[...,None],b_,t)
            o=D_.min(0)>.0014;t=np.where(o[...,None],shade(raw_(D),kk['N'],kk['ao'],.7),t);t=over(t,(o&(np.abs(p[...,2])>.104))*1.,shade(raw_(Lt),kk['N'],kk['ao']));g=(np.abs(p[...,1]-1.395+.0*p[...,0])<.0045)&(np.abs(p[...,2])<.050)&(i_==2)&(p[...,0]>.25)&(kk['N'][...,0]*sd>.3);t=over(t,g*1.,raw_(G_));return np.concatenate([t,(g*1.)[...,None]],-1)
        xs('paul%d'%i,pf,(.10,1.30,-.165) if sd>0 else(-.36,1.30,-.165),(.36,1.60,.155) if sd>0 else(-.10,1.60,.155),.0030,3200,pp_,'metal',wt=one(44+i),head=False,tex=288)
    plates(k,'arm','ual',[dict(full=(.100+.034*j,.128+.034*j),g=.000,th=.012,b=.005,c=B_ if j%2 else A,trim=D,tw=.003) for j in range(3)],900,tex=160,wt=(one(3),one(5)))
    plates(k,'gaunt','fal',[dict(full=(.004,.190),g=.012,th=.018,b=.006,c=B_,flare=.012,fy=(.060,.190),ln=[([(a,.02),(a,.18)],.0025,'#08080a') for a in(-110,0,70,160)]),dict(full=(.180,.200),g=.022,th=.018,b=.006,c=Lt),dict(full=(-.004,.014),g=.012,th=.016,b=.006,c=D),dict(a=80,poly=rect(34,.040,.155,.012),g=.030,th=.012,c=D,trim=Lt,tw=.003,glow=[([(0,.065),(0,.130)],.008)])],2200,s=.003,tex=288)
    L=[]
    for x,w in((0,.040),(.085,.040)):L.append(dict(poly=[(max(0,x-w),1.030),(x+w,1.030),(x+w+.004,.880),(x+w-.012,.862),(max(0,x-w+.010),.862),(max(0,x-w-.002),.880)],g=.012 if x else .020,th=.014,c=B_ if x else D,trim=Lt if not x else D,tw=.005,b=.004,o=.004))
    plates(k,'tas','front',L,900,s=.0029,tex=208,wt=w_jkp);plates(k,'tasb','back',[dict(L[1],g=.012),dict(L[0],g=.018,c=B_)],900,s=.0029,tex=208,wt=w_jkp)
    plates(k,'tass','thl',[dict(a=90,poly=[(-42,-.050),(42,-.050),(46,.110),(30,.128),(-30,.128),(-46,.110)],g=.016,th=.013,c=B_,trim=D,tw=.006,flare=.016,fy=(-.05,.12))],600,tex=176)
    plates(k,'thp','thl',[dict(a=20,poly=rect(66,.125,.300,.012),g=.006,th=.014,c=A,trim=D,tw=.005)],800,tex=192);knee(k,D,Lt)
    plates(k,'grv','shl',[dict(full=(.085,.400),g=.004,th=.018,b=.006,c=B_,flare=.010,fy=(.24,.400)),dict(a=0,poly=[(-34,.100),(34,.100),(28,.350),(-28,.350)],g=.020,th=.012,c=D,trim=Lt,tw=.004,ridge=.008,rw=.05,glow=[([(0,.150),(0,.270)],.009)]),dict(full=(.388,.408),g=.014,th=.016,b=.006,c=A)],1900,s=.003,tex=288)
    toe=lambda p:(lambda q:np.minimum(smax(ell(q,(0,.026,.112),(.058,.058,.105)),-ell(q,(0,.020,.100),(.047,.046,.096)),.003),rbx(q,(0,.070,.078),(.030,.010,.030),.005,rot(.42,0,0))))((p-suit.FO)@suit.FR)
    sol(k,'toe',lambda p:smax(toe(p),.004-p[...,1],.002),(.03,.0,.0),(.24,.13,.26),.0026,900,[(None,D),(lambda P,N:(P[...,1]<.020)*1.,A)],tex=144,mir=True,wt=(one(11),one(12)),low=False)
    # 頭。太い首当てと、細い窓の兜
    H=lambda q:smax(smin(ell(q,(0,1.780,.000),(.112,.128,.138)),rbx(q,(0,1.700,.005),(.082,.080,.095),.030),.02),1.590-q[...,1],.006)
    dome=lambda q:np.maximum(np.maximum(H(q)-.009,-H(q)),1.790+.10*q[...,2]*-1-q[...,1]);jaw=lambda q:rbx(q,(0,1.672,.100),(.054,.050,.040),.016);cn=lambda q:cyl(ab(q),(.052,1.640,.140),2,.024,.022,.005);rdg=lambda q:rbx(q,(0,1.905,-.010),(.017,.014,.105),.006);slot=lambda q:rbx(q,(0,1.748,.130),(.082,.017,.040),.004)
    HH=lambda q:np.min([smax(np.minimum(H(q),dome(q)),-slot(q),.002),jaw(q),cn(q),rdg(q),rbx(ab(q),(.116,1.745,.0),(.010,.034,.030),.005)],0)
    vis=lambda q:np.maximum(ell(q,(0,1.780,.000),(.106,.122,.131)),np.abs(q[...,1]-1.748)-.018)
    hs(k,'helm',lambda q:np.minimum(HH(q),vis(q)),[(None,B_),(near(dome,.0015),D),(near(rdg),Lt),(near(jaw),A),(near(cn),D),(gl(lambda P:(np.hypot(np.abs(P[...,0])-.052,P[...,1]-1.640)<.016)&(P[...,2]>.158)),'#0a0a0c'),(gl(lambda P:(np.abs(P[...,0])<.030)&(jaw(P)<.0012)&(np.abs((P[...,1]-1.662)/.013%1-.5)<.2)&(P[...,1]>1.662)&(P[...,1]<1.701)),'#070708'),(near(vis,.002),'#050506'),(gl(lambda P:(vis(P)<.0012)&(np.abs(P[...,1]-1.748)<.0055)&(np.abs(P[...,0])<.076)&(P[...,2]>.05)),'glow',1),(gl(lambda P:(vis(P)<.0012)&(np.abs(P[...,1]-1.748)<.0055)&(np.abs(P[...,0]-.022)<.004)&(P[...,2]>.05)),np.array([1.,.9,.85]),1)],s=.0028,tris=4200,tex=352,lo=(-.15,1.57,-.16),hi=(.15,1.94,.19))
    gor=lambda q:np.maximum((np.hypot(q[...,0]/.150,(q[...,2]+.004)/.140)-1)*.140,-(np.hypot(q[...,0]/.128,(q[...,2]+.004)/.118)-1)*.118);sol(k,'gorget',lambda q:smax(gor(q),np.maximum(q[...,1]-1.548+.025*ss(.0,.10,q[...,2]),1.455-q[...,1]),.004),(-.17,1.44,-.16),(.17,1.56,.15),.0030,1100,[(None,D),(lambda P,N:(P[...,1]>1.538-.025*ss(0,.10,P[...,2]))*1.,Lt)],bone=1,tex=192)
# ---- 08 BLACK OPS ----
def bd_ops(k):
    import export
    c,hl,A,B_,D,G_=k['j'],k['jh'],k['a0'],k['a1'],k['a2'],k['glow'];sil=k['a3']
    torso(k,cc=c);neckring(k,mixc(c,'#ffffff',.05),hi=1.565)
    # 防弾の胴着。横の帯と、弾倉、無線
    L=[dict(poly=[(0,1.420),(.060,1.424),(.098,1.390),(.128,1.330),(.132,1.090),(0,1.080)],g=.002,th=.020,b=.007,c=A,trim=D,tw=.004,o=.006)]
    for i in range(6):y=1.385-.032*i;L.append(dict(poly=[(0,y),(.092+.004*min(i,4),y),(.092+.004*min(i,4),y-.013),(0,y-.013)],g=.020,th=.0045,b=.0015,c=D,o=.006,ln=[([(x,y),(x,y-.013)],.0018,'#0a0b0c') for x in(.012,.036,.060,.084)]))
    for x in(-.072,-.024,.024,.072):L+=[dict(m=0,poly=sq(x-.020,x+.020,1.085,1.185),g=.018,th=.024,b=.005,c=A,trim=D,tw=.003,o=.006),dict(m=0,poly=sq(x-.014,x+.014,1.170,1.212,.003),g=.022,th=.015,b=.003,c='#0e0f10',o=.006,ln=[([(x-.012,1.200),(x+.012,1.200)],.002,sil)])]
    L+=[dict(m=0,poly=sq(-.042,.026,1.325,1.362),g=.024,th=.006,c=sil,o=.006,**{'in':[(sq(-.038,.022,1.329,1.358,.002),D)]}),dict(m=0,poly=sq(.056,.092,1.290,1.392),g=.020,th=.022,b=.004,c='#15171a',o=.006,glow=[([(.066,1.372),(.074,1.372)],.005)],ln=[([(.062,1.352-.010*j),(.086,1.352-.010*j)],.003,'#050505') for j in range(4)])]
    plates(k,'vestp','front',L,4400,s=.0023,tex=352,kd='cloth',extra=(lambda q:cone(q,surf(.082,1.390,.030),surf(.086,1.470,.030)+V(0,.030,-.01),.0024,.0016),metal('#1a1c1e')))
    plates(k,'strap','front',[dict(poly=[(.050,1.420),(.082,1.410),(.112,1.500),(.082,1.508)],g=.004,th=.010,c=D,trim=sil,tw=.002,o=.0)],300,tex=96,kd='cloth')
    pk=lambda q:np.min([rbx(q,(0,1.290,-.195),(.110,.135,.055),.020),rbx(q,(0,1.235,-.258),(.080,.060,.016),.010),rbx(ab(q),(.118,1.255,-.195),(.012,.070,.036),.008)],0)
    sol(k,'pack',pk,(-.15,1.13,-.29),(.15,1.45,-.11),.0030,1300,[(None,A),(lambda P,N:(P[...,2]<-.247)*(P[...,1]<1.298),D),(lambda P,N:(np.abs((P[...,1]-1.316)/.026%1-.5)<.22)*(P[...,1]>1.316)*(P[...,1]<1.42)*(P[...,2]<-.246)*(np.abs(P[...,0])<.085),D),(lambda P,N:(np.abs(P[...,1]-1.262)<.0015)*(P[...,2]<-.26),'#08090a')],kd='cloth',bone=1,tex=256)
    beltp(k,'#0f1012',sil,y=1.010,w=.020,off=.006);pouches(k,[(.112,.960,.044,.060),(-.112,.960,.040,.060)],A,sil)
    plates(k,'sho','ual',[dict(a=84,poly=rect(40,.020,.095,.008),g=.000,th=.006,c=D,trim=sil,tw=.002,**{'in':[(rect(28,.036,.078,.004),A)]})],420,tex=128,kd='cloth')
    plates(k,'elb','fal',[dict(a=170,poly=rect(50,-.040,.045,.014),g=-.002,th=.013,b=.005,c=D,trim=sil,tw=.003),dict(full=(.120,.134),g=-.002,th=.006,c='#0f1012'),dict(full=(.170,.190),g=-.002,th=.007,c=D)],800,tex=160)
    thigh(k,A,hol=k['a0']);knee(k,D,sil);boots(k,'#141517','#8a9094',top=.25,lace=True)
    # 目出し帽とヘルメット、耳当て、口もと
    hel=lambda q:smax(np.maximum(ell(q,(0,1.785,-.002),(.108,.122,.136)),-ell(q,(0,1.785,-.002),(.098,.112,.126))),1.768-.16*ss(.01,-.05,q[...,2])*.55-q[...,1]+.018*ss(.05,.11,q[...,2])*-1,.003);rail=lambda q:rbx(ab(q),(.107,1.800,-.010),(.006,.008,.048),.002);shr=lambda q:rbx(q,(0,1.832,.122),(.022,.024,.012),.004,rot(-.35,0,0));mu=lambda q:np.minimum(rbx(ab(q),(.102,1.728,-.008),(.015,.036,.028),.010),rbx(ab(q),(.118,1.728,-.008),(.004,.024,.018),.003));mic=lambda q:np.minimum(cone(q,(.104,1.704,.010),(.062,1.640,.120),.0030,.0026),ell(q,(.052,1.638,.126),(.012,.008,.008)));mou=lambda q:smax(headf(q,.006),np.maximum(np.abs(q[...,1]-1.652)-.036,np.maximum(np.abs(q[...,0])-.052,.02-q[...,2])),.004)
    hs(k,'head',lambda q:np.minimum(headf(q),mou(q)),[(None,'#141518'),(near(mou),A),(gl(lambda P:(mou(P)<.001)&(np.abs(P[...,0])<.030)&(np.abs((P[...,1]-1.635)/.010%1-.5)<.18)&(np.abs(P[...,1]-1.652)<.018)),'#050506')],s=.0028,tris=1500,tex=224,kd='cloth')
    hs(k,'helm',lambda q:np.min([hel(q),rail(q),shr(q),mu(q),mic(q)],0),[(None,A),(gl(lambda P:(np.abs(P[...,0])<.012)&(P[...,1]>1.80)),mixc(A,'#ffffff',.07)),(near(rail),D),(near(shr),D),(near(mu),D),(gl(lambda P:(mu(P)<.0012)&(np.abs(P[...,0])>.119)),'#0d0e10'),(near(mic),'#0a0b0c')],s=.0026,tris=3000,tex=288)
    export.HB.append((2,(0,1.838,.134),True))
    T=[(s*x,1.742,z,s*a) for x,z,a in((.024,.176,0.),(.070,.160,.42)) for s in(1,-1)]
    def nv(q):
        d=np.minimum(rbx(q,(0,1.800,.150),(.014,.044,.010),.004),rbx(q,(0,1.768,.158),(.062,.010,.016),.005))
        for x,y,z,a in T:
            p=(q-V(x,y,z))@rot(0,a,0);r=np.hypot(p[...,0],p[...,1]);d=np.min([d,ex(r-.0195,p[...,2],.030,.003),ex(r-.0235,p[...,2]-.024,.0085,.002),ex(r-.0215,p[...,2]+.020,.005,.002)],0)
        return d
    def nc(kk):
        P=kk['P'];t=metal(k['a1'],'#ffffff',spec=.6)(kk);e=np.zeros(kk['shape'])
        for x,y,z,a in T:
            p=(P-V(x,y,z))@rot(0,a,0);r=np.hypot(p[...,0],p[...,1]);t=over(t,((r<.0245)&(np.abs(p[...,2]-.024)<.009)&(r>.0190))*1.,shade(raw_(D),kk['N'],kk['ao']));m=(r<.0168)&(p[...,2]>.028);t=over(t,m*1.,lerp(raw_(mixc(G_,'#000000',.62)),raw_(G_),ss(.014,.004,r)[...,None]));t=over(t,m*(np.hypot(p[...,0]+.006,p[...,1]-.006)<.0045),np.ones(3));e=np.maximum(e,m*.95)
        return np.concatenate([t,e[...,None]],-1)
    xs('nvg',nv,(-.115,1.70,.10),(.115,1.86,.225),.0021,2400,nc,'metal',wt=one(44),head='low',tex=256)
# ---- 09 AFTERBURN ----
def bd_aft(k):
    import export
    c,hl,O_,OD,sil,G_=k['j'],k['jh'],k['acc'],k['accd'],k['a3'],k['glow']
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);side=[(.112,.98),(.150,.98),(.176,1.18),(.160,1.32),(.118,1.44),(.090,1.45),(.122,1.30),(.132,1.16)];m=(psdf(ax,y,side)<0)*1.;t=over(t,m,raw_(O_));t=over(t,one_(sline(ax,y,side+side[:1],.0022)),raw_('#0a0a0c'));f=(z>0)*1.;t=over(t,f*one_(sline(x,y,[(0,.98),(0,1.47)],.009)),raw_('#0c0d10'));zz=(np.floor(y/.0035)%2);t=over(t,f*one_(sline(x,y,[(0,.98),(0,1.47)],.0052))*(.45+.55*zz),raw_(sil));t=over(t,f*(psdf(x,y,sq(.050,.094,1.375,1.396,.002))<0),raw_(sil));t=over(t,(z<0)*(psdf(ax,y,[(0,1.36),(.075,1.36),(.075,1.366),(0,1.366)])<0),raw_(O_));return t
    torso(k,front=fr,cc=c);neckring(k,mixc(c,hl,.10),hi=1.562,trim=O_)
    plate(k,'badge',[dict(m=0,poly=[(-.100,1.392),(-.062,1.378),(-.062,1.330),(-.100,1.344)],g=.002,th=.005,c=O_,o=.0,**{'in':[([(-.094,1.383),(-.068,1.373),(-.068,1.340),(-.094,1.350)],'#101114')]},ln=[([(-.090,1.372),(-.072,1.350)],.003,O_)])],tris=160,tex=80)
    # 胸の計器
    plate(k,'box',[dict(m=0,poly=sq(-.052,.052,1.165,1.290,.008),g=.004,th=.032,b=.007,c=k['a1'],trim=k['a2'],tw=.004,o=.004,**{'in':[(sq(-.038,.038,1.225,1.275,.003),'#07080a')]},glow=[([(-.030,1.262),(.022,1.262)],.0055),([(-.030,1.250),(.004,1.250)],.0045,O_),([(-.030,1.238),(.014,1.238)],.0035)])]+[dict(m=0,poly=[(x+.0085*np.cos(a),1.192+.0085*np.sin(a)) for a in np.arange(8)*np.pi/4],g=.034,th=.007,b=.002,c=O_ if x==0 else sil,o=.004) for x in(-.028,0,.028)],tris=900,tex=208,kd='metal')
    plate(k,'har',[dict(poly=[(.070,1.500),(.094,1.496),(.112,1.36),(.106,1.16),(.090,1.00),(.066,1.00),(.082,1.16),(.088,1.36)],g=.002,th=.005,c='#17181d',o=.0,ln=[([(.082,1.498),(.100,1.36),(.094,1.16),(.078,1.0)],.0014,hl)]),dict(poly=sq(.076,.112,1.090,1.116,.003),g=.005,th=.006,c=sil,o=.0)],tris=700,tex=176,kd='leather')
    pk=lambda q:np.minimum(rbx(q,(0,1.300,-.195),(.108,.115,.055),.018),rbx(q,(0,1.300,-.250),(.085,.090,.006),.004))
    sol(k,'pack',pk,(-.13,1.16,-.275),(.13,1.44,-.11),.0030,900,[(None,mixc(c,hl,.04)),(lambda P,N:(np.min([np.abs(P[...,1]-y) for y in(1.245,1.355)],0)<.0075)*1.,O_),(lambda P,N:(np.abs(P[...,0])<.03)*(np.abs(P[...,1]-1.30)<.012)*(P[...,2]<-.25),sil)],kd='cloth',bone=1,tex=208)
    beltp(k,'#101115',sil,y=1.012,w=.017,off=.006)
    for sd in(1,-1):
        pass
    plates(k,'sstr','ual',[dict(a=88,poly=rect(9,-.010,.255,.004),g=-.003,th=.005,c=O_,b=.0015),dict(a=84,poly=rect(30,.070,.150,.006),g=-.001,th=.006,c=mixc(c,hl,.16),trim=mixc(c,hl,.5),tw=.0022)],700,tex=160,kd='cloth')
    plates(k,'cuf','fal',[dict(full=(.182,.204),g=.000,th=.010,b=.004,c=O_),dict(a=88,poly=rect(9,.020,.176,.003),g=-.003,th=.005,c=O_,b=.0015),dict(a=20,poly=rect(24,.070,.150,.006),g=.000,th=.006,c=mixc(c,hl,.16),ln=[([(a,.082),(a,.138)],.003,O_) for a in(-12,0,12)])],900,tex=176,kd='cloth')
    plates(k,'lst','thl',[dict(a=90,poly=rect(7,-.050,.400,.004),g=-.002,th=.005,c=O_,b=.0015),dict(a=22,poly=rect(44,.130,.265,.008),g=.000,th=.008,c=mixc(c,hl,.14),trim=mixc(c,hl,.45),tw=.0025),dict(full=(.108,.122),g=.001,th=.005,c='#0e0f12'),dict(full=(.275,.289),g=.001,th=.005,c='#0e0f12')],900,tex=208,kd='cloth')
    plates(k,'lst2','shl',[dict(a=90,poly=rect(7,.015,.170,.004),g=-.002,th=.005,c=O_,b=.0015),dict(a=8,poly=rect(34,.055,.140,.006),g=.0,th=.007,c=mixc(c,hl,.14),trim=mixc(c,hl,.45),tw=.0025)],500,tex=144,kd='cloth');boots(k,'#15161a','#a0a4ae',top=.235,lace=True,trim=mixc(c,hl,.3))
    tubep('ltail',[(-.118,1.02,-.110),(-.135,.96,-.140),(-.146,.88,-.150),(-.150,.80,-.146),(-.156,.72,-.140)],[.0070,.0085,.0085,.0085,.0060],lambda kk:np.ones(kk['shape']+(3,))*raw_(OD),wt=one(0),n=60,m=14,lo=(14,7),kd='cloth')
    # 飛行ヘルメット。橙の耳当てと中央の帯
    C_=V(0,1.768,-.008);sh=lambda q:smax(ell(q,C_,(.126,.140,.146)),-np.maximum(np.maximum(np.hypot(q[...,0]/.092,(q[...,1]-1.725)/.082)-1,-9)*.08,.02-q[...,2]),.006);shc=lambda q:smax(sh(q),1.640-.03*ss(.0,-.10,q[...,2])-q[...,1],.006);bandm=lambda q:np.maximum(ell(q,C_,(.131,.145,.151)),np.maximum(np.abs(q[...,0])-.017,1.79-q[...,1]+(q[...,2]<0)*.12));er=lambda q:np.minimum(cyl(ab(q),(.122,1.715,-.006),0,.036,.016,.007),cyl(ab(q),(.138,1.715,-.006),0,.020,.006,.003));pv=lambda q:cyl(ab(q),(.126,1.778,.010),0,.020,.014,.004)
    hs(k,'helm',lambda q:np.min([shc(q),bandm(q),er(q),pv(q)],0),[(None,k['a1']),(gl(lambda P:(np.abs(np.abs(P[...,0])-.052-.10*(P[...,1]-1.8))<.0035)&(P[...,1]>1.80)),sil),(near(bandm),O_),(gl(lambda P:(bandm(P)<.0012)&(np.abs(P[...,0])<.0030)),'#101114'),(near(er),O_),(gl(lambda P:(np.abs(np.hypot(P[...,1]-1.715,P[...,2]+.006)-.0265)<.0035)&(np.abs(P[...,0])>.130)),k['a1']),(gl(lambda P:(np.hypot(P[...,1]-1.715,P[...,2]+.006)<.014)&(np.abs(P[...,0])>.140)),sil),(near(pv),sil)],s=.0027,tris=3600,tex=320,lo=(-.165,1.60,-.17),hi=(.165,1.93,.16),kd='gloss')
    # 酸素マスクと管
    om=lambda q:smin(ell(q,(0,1.660,.112),(.052,.050,.050)),cone(q,(0,1.700,.120),(0,1.725,.128),.024,.016),.02);va=lambda q:np.minimum(cyl(q,(0,1.655,.162),2,.024,.012,.004),cyl(q,(.034,1.632,.142),2,.017,.018,.004));stp=lambda q:np.minimum(cone(ab(q),(.045,1.668,.110),(.118,1.700,.010),.0062,.0062),9)
    hs(k,'omask',lambda q:np.min([headf(q,-.002),om(q),va(q),stp(q)],0),[(None,'#101114'),(near(om),mixc(k['a1'],'#000000',.25)),(near(stp),'#1c1d22'),(near(va),k['a2']),(gl(lambda P:(np.hypot(P[...,0],P[...,1]-1.655)<.015)&(P[...,2]>.166)),sil),(gl(lambda P:(np.abs(np.hypot(P[...,0],P[...,1]-1.655)-.0085)<.0018)&(P[...,2]>.166)),'#0a0a0c')],s=.0026,tris=2200,tex=256,kd='leather')
    hp=[(.034,1.600,.146),(.056,1.560,.176),(.078,1.500,.186),(.086,1.420,.176),(.074,1.340,.166),(.046,1.285,.160)]
    def hpaint(kk):
        n,m=kk['shape'];y=np.arange(n)[:,None]*np.ones(m);w=.5+.5*np.cos(y/n*2*np.pi*26);t=np.ones((n,m,3))*raw_(k['a1']);t=over(t,ss(.55,.85,w)*1.,raw_(k['a2']));return over(t,ss(.35,.05,w)*1.,raw_('#08080a'))
    tubep('hose',hp,.0150,hpaint,wt=lambda p:mix2(1,2,ss(1.42,1.60,p[...,1])),n=320,m=26,h=lambda x,th:.0030*np.cos(x/(x.max())*2*np.pi*26),lo=(110,10),kd='leather')
    # 左右の軸で上がるバイザー
    export.HB.append((2,(0,1.778,.010),True))
    vs=lambda q:np.maximum(np.maximum(ell(q,(0,1.768,-.006),(.136,.150,.164)),-ell(q,(0,1.768,-.006),(.131,.145,.159))),np.maximum(np.maximum(q[...,1]-1.842+.8*np.maximum(np.abs(q[...,0])-.09,0),1.700+.35*np.maximum(np.abs(q[...,0])-.05,0)-.018*ss(.03,.0,np.abs(q[...,0]))*-1-q[...,1]),.026-q[...,2]))
    arm=lambda q:np.minimum(cyl(ab(q),(.141,1.778,.010),0,.017,.006,.003),rbx(ab(q),(.136,1.780,.034),(.004,.011,.026),.003,rot(0,-.18,0)))
    def vp(kk):
        P=kk['P'];x,y=P[...,0],P[...,1];a=np.arctan2(x/.136,(P[...,2]+.006)/.164);t=np.ones(kk['shape']+(3,))*raw_(O_);t=lerp(raw_(OD),t,ss(1.690,1.80,y)[...,None]);X=k['ref'];L=lambda a0,a1,y0,y1,c_:over(t,((a>a0)&(a<a1)&(y>y0+.05*a*0)&(y<y1))*1.,raw_(c_));t=L(-.98,.98,1.812,1.824,X[0]);t=L(-.62,-.20,1.772,1.800,X[1]);t=L(-.12,.02,1.772,1.800,X[1]);t=L(.32,.86,1.738,1.746,X[0]);t=over(t,((arm(P)<.0012)*1.),shade(raw_(k['a2']),kk['N'],kk['ao']));ed=np.minimum(1.842-.8*np.maximum(np.abs(x)-.09,0)-y,y-1.700-.35*np.maximum(np.abs(x)-.05,0)-.018*ss(.03,.0,np.abs(x)));t=over(t,((ed<.0055)&(arm(P)>.0012))*1.,raw_('#15161a'));t=over(t,ss(.6,.95,kk['N'][...,1])*.0,np.ones(3));return np.concatenate([t,(((ed>.0055)&(arm(P)>.0012))*.38)[...,None]],-1)
    xs('visor',lambda q:np.minimum(vs(q),arm(q)),(-.16,1.67,-.02),(.16,1.86,.175),.0025,2200,vp,'gloss',wt=one(44),head='low',tex=288)
# ---- 10 BLACK MARKET ----
def bd_mkt(k):
    import export
    c,hl,A,B_,sil,G_=k['j'],k['jh'],k['a0'],k['a1'],k['acc'],k['glow']
    PY=[1.02,1.095,1.17,1.245,1.32,1.395,1.455]
    # 綿の入った上着。横の縫い目でふくらむ
    def quilt():
        T0=dict(SJ.__dict__);nv,nu=430,620;y=np.linspace(.955,1.485,nv);th=.004+(2*np.pi-.008)*np.linspace(0,1,nu);T,Y=np.meshgrid(th,y);P=SJ.at(T,Y,.010);d=np.min([np.abs(Y-q) for q in PY+[.965]],0);h=.0125*np.sqrt(np.clip(d/.037,0,1))-.004*np.exp(-(d/.003)**2);F=Folds();r=np.random.default_rng(8)
        for q in PY:
            for i in range(26):a=(i+r.uniform(-.3,.3))/26*2*np.pi*.17;F.add([(a,q-.022*r.uniform(.6,1)),(a+.006*r.normal(),q),(a+.004*r.normal(),q+.024*r.uniform(.6,1))],.006,.0030,.4*(-1)**i)
        h=h+F(T*.17,Y,2*np.pi*.17);P=P+nrm(P)*h[...,None]
        def pa(kk):
            t=tone(np.ones((nv,nu,3))*raw_(c),kk['h'],kk['sc'],sheen=.9,cav=.7,edge=.35,hl=hl,light=(-.4,-1));t=over(t,(d<.0012)*.9,raw_('#060608'));x=P[...,0];z=P[...,2];t=over(t,(z>0)*(np.abs(x)<.0065)*1.,raw_('#0b0b0e'));t=over(t,(z>0)*(np.abs(np.abs(x)-.0085)<.0016)*1.,raw_(sil));t=over(t,(z>0)*(np.abs(x)<.0032)*(.35+.65*(np.floor(Y/.0035)%2)),raw_(sil));return t
        XP.append(dict(t='patch',name='quilt',P=P,paint=pa,kd=0,wt=w_jkp,closed=False,lo=(46,64),flip=False,tex=0,h=h,two=.010,raw=False))
    quilt();sh_=[]
    plates(k,'psl','ual',[dict(full=(-.075+.072*j,-.006+.072*j),g=-.006,th=.024,b=.0115,c=c,spec=.35) for j in range(5)],1700,s=.003,tex=224,kd='cloth',wt=((lambda p:[(np.full(p.shape[:-1],1),1-ss(-.05,.05,armparam(p,True)[0])),(np.full(p.shape[:-1],3),ss(-.05,.05,armparam(p,True)[0]))]),(lambda p:[(np.full(p.shape[:-1],1),1-ss(-.05,.05,armparam(p,False)[0])),(np.full(p.shape[:-1],5),ss(-.05,.05,armparam(p,False)[0]))])))
    plates(k,'psf','fal',[dict(full=(.030+.062*j,.090+.062*j),g=-.008,th=.022,b=.0105,c=c,spec=.35) for j in range(2)]+[dict(full=(.158,.190),g=-.004,th=.010,b=.004,c=mixc(c,'#000000',.25))],900,s=.003,tex=176,kd='cloth')
    neckring(k,c,hi=1.572,a=.104,b=.106,th=.012,lo=1.455)
    pouches(k,[(-.082,1.270,.062,.072),(.082,1.270,.062,.072),(-.088,1.085,.066,.076),(.088,1.085,.066,.076)],B_,sil)
    for q in XP[-1:]:
        f0=q['f'];q['f']=lambda p,f0=f0:f0(p-V(0,0,.014));p0=q['paint'];q['paint']=lambda kk,p0=p0:p0(dict(kk,P=kk['P']-V(0,0,.014)));q['hi']=tuple(V(*q['hi'])+V(0,0,.02))
    # 銀の鎖を二重に
    g=.028
    chain('ch1',[surf(-.085,1.470,.018),surf(-.076,1.40,g),surf(-.042,1.325,g+.006),surf(0,1.292,g+.008),surf(.042,1.325,g+.006),surf(.076,1.40,g),surf(.085,1.470,.018)],.0043,sil,n=36)
    chain('ch2',[surf(-.092,1.470,.018),surf(-.092,1.38,g),surf(-.060,1.270,g+.008),surf(0,1.215,g+.010),surf(.060,1.270,g+.008),surf(.092,1.38,g),surf(.092,1.470,.018)],.0036,sil,n=48)
    dg=surf(0,1.190,g+.012);xs('tag',lambda q:ex(psdf(q[...,0]-dg[0],q[...,1]-dg[1],[(-.011,.020),(.011,.020),(.012,-.012),(0,-.024),(-.012,-.012)]),q[...,2]-dg[2],.0032,.001),tuple(dg-V(.02,.032,.01)),tuple(dg+V(.02,.028,.01)),.0014,160,metal(sil,'#ffffff',spec=.9),'metal',head=False,tex=64)
    chain('wch',[(-.120,1.005,.100),(-.150,.945,.105),(-.176,.905,.062),(-.180,.950,.0)],.0036,sil,wt=one(0),n=20)
    thigh(k,B_);plates(k,'cg','thl',[dict(a=88,poly=rect(3,-.02,.36,.004),g=-.001,th=.003,c=mixc(c,hl,.4),b=.001)],160,tex=48,kd='cloth');boots(k,'#17171b','#b4b8c0',top=.225,lace=True)
    # ニット帽
    bn=lambda q:smax(ell(q,(0,1.790,-.004),(.1020,.124,.130))+.0012*np.cos(np.arctan2(q[...,0],q[...,2]+.004)*34)*ss(.02,.05,np.hypot(q[...,0],q[...,2])),1.790-.030*ss(.05,-.08,q[...,2])-q[...,1],.004);cf=lambda q:np.maximum(np.abs((np.hypot(q[...,0]/.1075,(q[...,2]+.004)/.1365)-1)*.1075+.0022*np.cos(np.arctan2(q[...,0],q[...,2]+.004)*38))-.0065,np.abs(q[...,1]-1.804+.030*ss(.05,-.08,q[...,2]))-.024);cf2=lambda q:cf(q)-.003;lb=lambda q:rbx(q,(.034,1.803,.131),(.013,.009,.005),.002,rot(0,.25,0))
    hs(k,'beanie',lambda q:np.min([bn(q),cf2(q),lb(q)],0),[(None,A),(near(cf2,.0015),B_),(gl(lambda P:(np.cos(np.arctan2(P[...,0],P[...,2]+.004)*np.where(cf2(P)<.0015,38,34))>.35)),mixc(A,'#000000',.45)),(near(lb),sil)],s=.0026,tris=3000,tex=320,kd='cloth')
    # 防毒マスク
    fm=lambda q:smin(ell(q,(0,1.668,.106),(.054,.054,.050)),cone(q,(0,1.712,.118),(0,1.735,.128),.022,.014),.02);pl=lambda q:rbx(q,(0,1.668,.156),(.022,.026,.007),.006,rot(.05,0,0));ca=lambda q:(lambda p:np.minimum(ex(np.hypot(p[...,0],p[...,1])-.031,p[...,2],.016,.004),ex(np.hypot(p[...,0],p[...,1])-.0265,p[...,2]-.018,.005,.002)))((ab(q)-V(.066,1.640,.112))@rot(.12,.72,0));st=lambda q:cone(ab(q),(.050,1.690,.105),(.092,1.735,-.01),.0062,.0062)
    cp=lambda P:(ab(P)-V(.066,1.640,.112))@rot(.12,.72,0)
    hs(k,'resp',lambda q:np.min([headf(q,-.002),fm(q),pl(q),ca(q),st(q)],0),[(None,'#121216'),(near(fm),'#23242a'),(near(st),'#1b1c21'),(near(pl),mixc(B_,'#ffffff',.22)),(gl(lambda P:(pl(P)<.0012)&(np.abs(P[...,0])<.014)&(np.abs((P[...,1]-1.652)/.011%1-.5)<.2)&(np.abs(P[...,1]-1.668)<.017)),'#08080a'),(near(ca),B_),(gl(lambda P:(ca(P)<.0012)&(np.hypot(cp(P)[...,0],cp(P)[...,1])<.0215)&(cp(P)[...,2]>.020)),'#0a0a0c'),(gl(lambda P:(ca(P)<.0012)&(np.abs(np.hypot(cp(P)[...,0],cp(P)[...,1])-.024)<.0022)&(cp(P)[...,2]>.018)),sil)],s=.0025,tris=3000,tex=288,kd='leather')
    # かけ直すゴーグル
    export.HB.append((2,(0,1.800,.0),True));goggles(k,sil,'#26272d',k['lens'],y=1.822,bone=44,rx=.1150,rz=.1440,tilt=-.12)
def goggles(k,rim,body,lens,y=1.738,bone=2,rx=.0985,rz=.140,tilt=0.,brk=False,strapc='#17181c'):
    zf=rz+.004;E=lambda q:(ab(q)-V(.040,y,zf-.004))@rot(tilt,.28,0)
    bd_=lambda q:(lambda p:np.minimum(ex(np.hypot(p[...,0],p[...,1])-.0325,p[...,2]-.004,.0150,.004),ex(np.abs(np.hypot(p[...,0],p[...,1])-.0315)-.0040,p[...,2]-.020,.0050,.002)))(E(q));br=lambda q:rbx(q,(0,y,zf+.006),(.012,.007,.007),.003);sp=lambda q:np.maximum(np.maximum(np.abs((np.hypot(q[...,0]/rx,(q[...,2]+.004)/(rz-.006))-1)*rx)-.0030,np.abs(q[...,1]-y+.10*(q[...,2]-.10)*tilt)-.0135),q[...,2]-rz*.72)
    def p(kk):
        P=kk['P'];q=E(P);r=np.hypot(q[...,0],q[...,1]);t=metal(body,'#ffffff',spec=.25)(kk);t=over(t,(sp(P)<.0012)*1.,shade(raw_(strapc),kk['N'],kk['ao']));t=over(t,((np.abs(r-.0315)<.0050)&(q[...,2]>.0150))*1.,metal(rim,'#ffffff',spec=.85)(kk));m=(r<.0278)&(q[...,2]>.012);L=lerp(raw_(lens)*.55,raw_(lens),ss(-.02,.02,q[...,1])[...,None]);t=over(t,m*1.,L);u=q[...,0]*np.sign(P[...,0])*.72+q[...,1]*.70;t=over(t,m*((np.abs(u-.004)<.0036)|(np.abs(u+.0075)<.0014))*.75,raw_(mixc(lens,'#ffffff',.75)))
        if brk:
            cr=(P[...,0]<0)&m;a=np.arctan2(q[...,1]+.006,q[...,0]-.004);t=over(t,cr*(np.min([np.abs(np.angle(np.exp(1j*(a-b))))*np.hypot(q[...,0]-.004,q[...,1]+.006) for b in(.3,1.5,2.6,3.9,5.1)],0)<.0008)*.9,np.ones(3)*.85)
        return t
    xs('gog',lambda q:np.min([bd_(q),br(q),sp(q)],0),(-rx-.02,y-.05,-rz-.02),(rx+.02,y+.05,zf+.05),.0023,2400,p,'gloss',wt=one(bone),head='low',tex=256)
# ---- 11 GHOST PROTOCOL ----
def bd_gho(k):
    c,hl,A,B_,sil,G_=k['j'],k['jh'],k['a0'],k['a1'],k['acc'],k['glow']
    ZL=[(.030,.98),(.034,1.14),(.012,1.235),(.026,1.33),(.020,1.47)]
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];f=(z>0)*1.;xl=np.interp(y,[b for _,b in ZL],[a for a,_ in ZL]);m=f*(x>xl);t=over(t,m*.8,raw_(mixc(c,hl,.13)));t=over(t,f*(np.abs(x-xl)<.0058),raw_('#08090b'));g=f*(np.abs(x-xl)<.0019);t=over(t,g,raw_(G_));e=g*1.
        for i in range(3):yy=1.325-.060*i;t=over(t,f*(psdf(x,y,sq(-.108,-.030,yy,yy+.018,.002))<0),raw_('#0a0b0e'));t=over(t,f*(psdf(x,y,sq(-.108,-.030,yy+.018,yy+.0205,.001))<0),raw_(mixc(c,hl,.6)))
        q=[(.082,1.345),(.082,1.375),(.100,1.375),(.100,1.350),(.116,1.350)];g=f*np.maximum(one_(sline(x,y,q,.0024)),one_(sline(x,y,[(.092,1.330),(.108,1.330)],.0024)));t=over(t,g,raw_(G_));e=np.maximum(e,g*.9);b=(z<0)*1.;t=over(t,b*one_(sline(np.abs(x),y,[(0,1.42),(.12,1.40)],.002)),raw_('#08090b'));return np.concatenate([t,e[...,None]],-1)
    torso(k,front=fr,cc=c,y0=.985)
    plate(k,'clip',[dict(m=0,poly=sq(-.040,-.012,1.322,1.350,.003),g=.003,th=.008,c=sil,o=.0),dict(m=0,poly=sq(.066,.126,1.315,1.392,.004),g=-.001,th=.003,c='#0d0e11',b=.001,o=.0,glow=[([(.080,1.340),(.080,1.375),(.098,1.375),(.098,1.352),(.114,1.352)],.0030),([(.090,1.328),(.108,1.328)],.0030)],ln=[])],tris=260,tex=128,kd='metal')
    # 大きなフード
    O=V(0,1.760,-.012)
    ho=lambda q,g=0.:smin(smin(ell(q,(0,1.785,-.010),(.140+g,.168+g,.172+g)),ell(q,(0,1.700,-.030),(.136+g,.170+g,.140+g)),.04),cone(q,(0,1.900,.020),(0,1.915,-.080),.060+g,.045+g),.05)
    op=lambda q:np.maximum((np.hypot(q[...,0]/(.090+.0*q[...,1]),(q[...,1]-1.755)/.150)-1)*.09,.030-q[...,2])
    def hf(q):
        x,y,z=q[...,0],q[...,1],q[...,2];d=np.maximum(ho(q),-ho(q,-.010));d=smax(d,-op(q),.006);d=smax(d,1.560+.05*ss(-.02,-.12,z)*-1-y,.006);zc=.150-.35*np.maximum(1.80-y,0)*.35;d=smax(d,z-zc,.004);return d
    rimd=lambda P:op(P)
    def seam(P):return np.abs(np.abs(P[...,0])-.030-.05*np.clip(1.93-P[...,1],0,1))
    hs(k,'hood',lambda q:hf(q)+.0016*np.cos(np.hypot(q[...,0]*1.2,(q[...,1]-1.60))*70+q[...,2]*30)*ss(1.80,1.62,q[...,1]),[(None,A),(gl(lambda P:(ho(P,-.010)<.0035)),'#08090b'),(gl(lambda P:(op(P)<.017)&(ho(P)>-.004)&(P[...,2]>.02)),B_),(gl(lambda P:(np.abs(op(P)-.0185)<.0014)&(ho(P)>-.004)&(P[...,2]>.02)),'#060709'),(gl(lambda P:(np.abs(op(P)-.0095)<.0019)&(ho(P)>-.004)&(P[...,2]>.02)&(P[...,1]<1.86)),'glow',1),(gl(lambda P:(np.abs(P[...,0])<.0011)&(P[...,2]<.12)&(ho(P)>-.004)),'#060709')],s=.0032,tris=3800,tex=384,lo=(-.17,1.53,-.21),hi=(.17,1.99,.18),kd='cloth')
    cape_=lambda q:(lambda t:np.maximum(np.abs((np.hypot(q[...,0]/lerp(.105,.185,t**1.3),(q[...,2]+.012)/lerp(.105,.158,t**1.3))-1)*lerp(.105,.158,t))-.0050,np.maximum(1.425+.030*np.cos(np.arctan2(q[...,0],q[...,2])*2)-q[...,1],q[...,1]-1.585)))(np.clip((1.585-q[...,1])/.16,0,1))
    sol(k,'mantle',lambda q:cape_(q)*.75,(-.215,1.38,-.19),(.215,1.60,.17),.0032,1500,[(None,B_),(lambda P,N:(np.abs(P[...,1]-1.440-.030*np.cos(np.arctan2(P[...,0],P[...,2])*2))<.0018)*1.,mixc(B_,'#ffffff',.3))],kd='cloth',bone=1,tex=256,low=False)
    fr2=lambda q:np.maximum(np.maximum(np.abs((np.hypot(q[...,0]/.1010,q[...,2]/.1390)-1)*.101)-.0045,np.maximum(np.abs(np.abs(q[...,1]-1.733)-.099)-.0055,.028-q[...,2])),-9);bkp=lambda q:smax(headf(q,.004),1.59-q[...,1],.004)
    hs(k,'face',lambda q:np.minimum(fr2(q),bkp(q)),[(None,'#060709'),(near(fr2),sil)],s=.0027,tris=1500,tex=176)
    # 背の装置
    pk=lambda q:np.minimum(rbx(q,(0,1.270,-.190),(.088,.120,.040),.014),rbx(q,(0,1.270,-.230),(.066,.096,.006),.003))
    sol(k,'pack',pk,(-.11,1.13,-.25),(.11,1.41,-.12),.0028,800,[(None,B_),(lambda P,N:(np.abs(P[...,0])<.067)*(P[...,2]<-.2305),'#0a0b0e'),(lambda P,N:(P[...,2]<-.2305)*(np.abs(np.abs(P[...,0])-.054)<.0018)*(np.abs(P[...,1]-1.27)<.082),'glow',1)]+[(lambda P,N,i=i:(P[...,2]<-.2305)*(np.abs(P[...,1]-1.325+.022*i)<.0024)*(P[...,0]>-.036)*(P[...,0]<(-.004,.030,.014,.034,.006)[i]),'glow',1) for i in range(5)],bone=1,tex=224)
    plates(k,'sho','ual',[dict(a=84,poly=rect(46,.015,.125,.010),g=-.002,th=.008,c=B_,trim=mixc(B_,'#ffffff',.25),tw=.0025)],420,tex=128,kd='cloth')
    plates(k,'cuf','fal',[dict(full=(.140,.200),g=-.002,th=.013,b=.005,c=B_),dict(full=(.150,.154),g=.010,th=.004,c='glow',glow=[([(-179,.152),(179,.152)],.006)]),dict(a=70,poly=rect(30,.030,.120,.008),g=.000,th=.012,c='#0d0e11',trim=sil,tw=.0025,glow=[([(-16,.048+.016*j),(8+8*(j%2),.048+.016*j)],.0035) for j in range(4)])],1100,tex=208)
    plates(k,'thp','thl',[dict(a=74,poly=[(-46,.060),(40,.050),(44,.235),(-38,.250)],g=.004,th=.009,c=B_,trim=mixc(B_,'#ffffff',.22),tw=.0025),dict(full=(.120,.132),g=.0,th=.005,c='#0b0c0f')],600,tex=160,kd='cloth')
    plates(k,'shp','shl',[dict(a=6,poly=[(-46,-.030),(46,-.030),(50,.130),(20,.165),(-20,.165),(-50,.130)],g=.004,th=.010,c=B_,trim=mixc(B_,'#ffffff',.22),tw=.0028,ridge=.006,rw=.06,ln=[([(-30,.03),(30,.03)],.002,'#08090b')])],600,tex=176);boots(k,'#121317','#98a2b0',top=.235,trim=B_)
    for x,l,cc,ph in((.075,.50,B_,0),(-.075,.42,sil,1)):
        tubep('st%d'%ph,[(x,1.16,-.205),(x*1.05,1.02,-.218),(x*1.12,.90,-.225),(x*1.15,1.16-l,-.222)],[.0085,.0085,.0085,.0075],lambda kk,cc=cc:np.ones(kk['shape']+(3,))*raw_(cc),wt=lambda p:mix2(0,1,ss(.95,1.12,p[...,1])),n=60,m=14,lo=(14,7),kd='cloth')
# ---- 12 WASTED ----
def bd_was(k):
    c,hl,W1,W2,W3,W4,A,B_=k['j'],k['jh'],k['w1'],k['w2'],k['w3'],k['w4'],k['a1'],k['a2']
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];r=np.random.default_rng(4)
        for a,b,w,h,cc in((-.120,1.03,.070,.085,W3),(.070,1.02,.060,.070,W1),(-.030,1.33,.0,.0,W1)):
            if w:
                t=over(t,(z>0)*(psdf(x,y,sq(a,a+w,b,b+h,.003))<0),raw_(cc))
                for i in range(int(w/.008)):t=over(t,(z>0)*np.maximum(one_(sline(x,y,[(a+.004+i*.008,b+.003),(a+.008+i*.008,b+.003)],.0014)),one_(sline(x,y,[(a+.004+i*.008,b+h-.003),(a+.008+i*.008,b+h-.003)],.0014))),raw_(W2))
        t=over(t,(z>0)*one_(sline(x,y,[(.004,.98),(-.006,1.15),(.006,1.32),(.0,1.46)],.0026)),raw_('#0a0807'));return t
    torso(k,front=fr,cc=c,hl=hl)
    rag=lambda cc,d=.0:(lambda kk:(lambda n,m,t:np.clip(over(over(t,ss(.55,.95,np.abs(np.sin(np.arange(m)[None]/m*2*np.pi*4+np.arange(n)[:,None]*.022)))*.25,raw_(cc)*.55),(gaussian_filter(np.random.default_rng(3).normal(size=(n,m)),(3,1.2))>.17)*.25,raw_(W2)),0,1))(*kk['shape'],tone(np.ones(kk['shape']+(3,))*raw_(cc),kk['h'],kk['sc'],cav=.7,edge=.4,sheen=0,hl=W2,light=(-.5,.8))))
    rh=lambda s_:(lambda x,th:.0030*np.sin(th*5+x*22+s_)+.0022*np.sin(th*9-x*41+s_*2)-.0016)
    def ring(name,y,a,b,r,cc,tilt=0.,tz=0.,cz=-.008,head=False,seed=0,wt=None,rx=1.):
        u=np.linspace(0,2*np.pi,15);pts=[(a*np.sin(t),y+tilt*np.sin(t)+tz*np.cos(t),b*np.cos(t)+cz) for t in u];tubep(name,pts,r,rag(cc),wt=wt or(None if head else one(1)),head=head,n=220,m=40,h=rh(seed),lo=(34,8),kd='cloth')
    # 首に巻いた布
    for i,(y,a,b,r,cc,ti) in enumerate(((1.545,.092,.096,.026,W2,.006),(1.505,.118,.110,.031,W1,-.010),(1.462,.142,.122,.030,W4,.012))):ring('nk%d'%i,y,a,b,r,cc,ti,-.012,seed=i)
    kn=surf(.050,1.438,.040);xs('knot',lambda q:smin(ell(q,kn,(.034,.026,.022)),ell(q,kn+V(.018,-.022,.0),(.018,.026,.012)),.01)+.0018*np.sin(q[...,0]*220+q[...,1]*90),tuple(kn-V(.05,.06,.035)),tuple(kn+V(.05,.04,.035)),.0024,420,cl(W1,W2,.4),'cloth',head=False,tex=112)
    # 垂れる布
    def strip(name,pts,w,cc,wt,z0=0.,flip=False):
        from scipy.interpolate import CubicSpline as CS
        p=np.array(pts,float);n,m=120,40;v=np.linspace(0,1,n);cc_=CS(np.linspace(0,1,len(p)),p)(v);u=np.linspace(-1,1,m);wd=w*(1-.25*v)*(1+.06*np.sin(v*19));P=cc_[:,None]+np.stack([u[None]*wd[:,None],-(.018*np.abs(np.sin(u*7+1))*ss(.8,1,v)[:,None]),.006*np.sin(u[None]*5+v[:,None]*7)],-1);h=.0020*np.sin(u[None]*11+v[:,None]*4);XP.append(dict(t='patch',name=name,P=P,paint=rag(cc),kd=0,wt=wt,closed=False,lo=(16,6),flip=flip,tex=0,h=h*np.ones((n,m)),two=.004,raw=False))
    tw_=lambda p:mix2(0,1,ss(.98,1.16,p[...,1]));strip('st0',[(.074,1.415,.186),(.080,1.33,.198),(.078,1.24,.196),(.082,1.17,.190)],.030,W1,one(1));strip('st1',[(.050,1.470,-.165),(.056,1.30,-.200),(.052,1.08,-.215),(.060,.86,-.225)],.040,W4,tw_,flip=True);strip('st2',[(-.034,1.465,-.165),(-.040,1.33,-.196),(-.048,1.15,-.208),(-.050,1.01,-.212)],.028,W2,tw_,flip=True)
    # 頭に巻いた布と、ひびの入ったゴーグル
    HR=[(1.890,.045,.058,.022,W3),(1.862,.074,.094,.024,W1),(1.828,.090,.114,.023,W2),(1.792,.097,.123,.021,W3),(1.690,.094,.128,.023,W1),(1.652,.082,.118,.025,W2),(1.612,.070,.100,.024,W4)]
    hs(k,'head',lambda q:np.minimum(headf(q,.002),ell(q,(0,1.880,-.004),(.050,.028,.062))),[(None,mixc(W3,'#000000',.4))],s=.0032,tris=900,tex=96,kd='cloth')
    for i,(y,a,b,r,cc) in enumerate(HR):ring('hd%d'%i,y,a,b,r,cc,.010*(-1)**i,.006*(-1)**(i//2),-.002,'low',seed=i*2,wt=one(2))
    goggles(k,k['a3'],'#2a221c',k['lens'],y=1.742,rx=.1130,rz=.1450,brk=True)
    # 拾い集めた胸の板と、弾帯
    scr=lambda pts,cc,**q:dict(m=0,poly=pts,c=cc,b=.003,o=.004,**q)
    plate(k,'scrap',[scr([(-.120,1.405),(-.020,1.420),(-.006,1.330),(-.030,1.268),(-.110,1.290)],A,g=.006,th=.012,trim=B_,tw=.003,ln=[([(-.095,1.385),(-.030,1.292)],.0022,'#0c0a09'),([(-.060,1.40),(-.050,1.372)],.0016,k['rust'])]),scr([(-.128,1.255),(-.072,1.262),(-.066,1.185),(-.120,1.172)],mixc(A,k['rust'],.35),g=.004,th=.009,trim=B_,tw=.0025)]+[scr([(x-.005,y-.005),(x+.005,y-.005),(x+.005,y+.005),(x-.005,y+.005)],k['a3'],g=.016,th=.005) for x,y in((-.108,1.392),(-.032,1.404),(-.100,1.302),(-.034,1.284))],tris=1000,tex=224,kd='metal')
    BD_=[(.124,1.425),(.070,1.320),(.012,1.215),(-.050,1.110),(-.092,1.035)];F_=[surf(x,y,.012) for x,y in BD_]
    def belt_(q):
        d=9.
        for a,b in zip(F_[:-1],F_[1:]):
            D=b-a;l=np.linalg.norm(D);D=D/l;t=np.clip((q-a)@D,0,l);p=q-a-t[...,None]*D;N=V((a+b)[0]*.6,0,(a+b)[2]);N/=np.linalg.norm(N);T=np.cross(D,N);d=np.minimum(d,ex(np.abs(p@T)-.0135,p@N,.0036,.0015)+np.linalg.norm(p-(p@T)[...,None]*T-(p@N)[...,None]*N,axis=-1)*.8)
        return d
    CR=[]
    from scipy.interpolate import CubicSpline as CS;cs=CS(np.linspace(0,1,5),np.array(F_))
    for t in np.linspace(.08,.92,10):p=cs(t);D=cs(t,1);D/=np.linalg.norm(D);N=V(p[0]*.6,0,p[2]);N/=np.linalg.norm(N);T=np.cross(D,N);CR.append((p+N*.0085-T*.019,p+N*.0085+T*.013,p+N*.0085+T*.021))
    crt=lambda q:np.min([np.minimum(cone(q,a,b,.0052,.0052),cone(q,b,c_,.0050,.0022)) for a,b,c_ in CR],0)
    sol(k,'bando',lambda q:np.minimum(belt_(q),crt(q)),(-.13,1.0,.06),(.16,1.46,.20),.0024,1900,[(None,'#3a2a1e'),(near(crt),k['brass'])],kd='leather',bone=1,tex=224)
    beltp(k,'#2a1f17',k['a3'],y=1.012,w=.019,off=.006);pouches(k,[(-.100,.955,.044,.056),(.108,.960,.038,.050)],'#3a2c20',k['a3'])
    # 左右で違う肩当て
    plates(k,'shoL','ual',[dict(a=86,poly=[(-60,-.105),(52,-.120),(66,.030),(20,.062),(-54,.050)],g=.010,th=.010,c=A,trim=B_,tw=.004,flare=.012,fy=(-.1,.05),ln=[([(-40,-.06),(10,.02)],.002,'#0c0a09'),([(-10,-.08),(30,-.02)],.0016,k['rust'])])],700,tex=176,mir=False)
    plates(k,'shoR','ual',[dict(a=86,poly=rect(56,-.020,.052,.008),g=.012,th=.009,c=B_,trim=k['a3'],tw=.003),dict(a=86,poly=rect(60,-.085,-.014,.012),g=.018,th=.010,c=k['a3'],trim=B_,tw=.004,ln=[([(-30,-.07),(20,-.03)],.002,k['rust'])])],800,tex=176,mir='R')
    # 腕と脚に巻いた布
    for sg,L in((1,True),(-1,False)):
        for seg,nm,vs in((('ual','au',(.150,.190,.232) if L else(.205,)),('fal','af',(.030,.066,.102,.138,.172)))):
            a,w,e1,e2,l=frame(seg);m=V(sg,1,1);b=(BN['ual'],BN['fal'])[seg=='fal'] if L else(BN['uar'],BN['far'])[seg=='fal']
            for i,v in enumerate(vs):
                r=(.0665 if seg=='ual' else np.interp(v,[0,.18],[.0625,.0520]));u=np.linspace(0,2*np.pi,11);sl=.010*(-1)**i;tubep('%s%d%d'%(nm,L,i),[tuple((a+w*(v+sl*np.sin(t))+(e1*np.cos(t)+e2*np.sin(t))*r)*m) for t in u],.0125,rag((W1,W2,W4)[i%3]),wt=one(b),n=130,m=24,h=rh(i),lo=(20,7),kd='cloth')
        a,w,e1,e2,l=frame('thl');b=BN['thl'] if L else BN['thr'];
        if L:
            for i,v in enumerate((.225,.262)):u=np.linspace(0,2*np.pi,11);tubep('tw%d'%i,[tuple((a+w*(v+.010*np.sin(t))+(e1*np.cos(t)*1.02+e2*np.sin(t))*.0800)*m) for t in u],.0130,rag((W2,W1)[i]),wt=one(b),n=130,m=24,h=rh(i),lo=(20,7),kd='cloth')
    plates(k,'thp','thl',[dict(a=52,poly=[(-52,.030),(44,.020),(48,.200),(8,.225),(-46,.190)],g=.006,th=.010,c=A,trim=B_,tw=.004,ln=[([(-30,.07),(20,.17)],.002,'#0c0a09')]),dict(full=(.070,.082),g=.0,th=.005,c='#2a1f17')],700,tex=176,mir='R')
    plates(k,'kn','shl',[dict(a=4,poly=[(-44,-.045),(36,-.055),(50,-.005),(38,.055),(-10,.072),(-48,.040)],g=.004,th=.012,c=B_,trim=k['a3'],tw=.0035,ridge=.008,rw=.07)],500,tex=144,mir=False);boots(k,'#241c17','#a89c8c',top=.250,strap=(.09,),lace=True)
S7=dict(
bd_enf=dict(j='#2a262c',jh='#766c78',t='#201d23',th='#5e5662',arm='#38353c',red='#551522',redl='#a8283c',glow='#ff2638',mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_iro=dict(j='#16171b',jh='#565a62',t='#141519',th='#4a4e56',a0='#24262b',a1='#363940',a2='#4c5058',a3='#868c96',glow='#ff2a2a',mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_ops=dict(j='#202326',jh='#666e72',t='#24282b',th='#626a6e',a0='#2c3033',a1='#24272a',a2='#3e4448',a3='#7d8589',glow='#48e08a',mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_aft=dict(j='#21232b',jh='#6c7280',t='#22242c',th='#626876',acc='#ff7a14',accd='#a8440a',a1='#2c2f38',a2='#4e535f',a3='#b8bdc6',glow='#ffb040',ref=('#ffb050','#ffd28a'),mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_mkt=dict(j='#212128',jh='#7a7c8a',t='#1f1f25',th='#5e606c',a0='#26262d',a1='#34353e',acc='#c4c8d0',glow='#8a94a8',lens='#3a4a68',mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_gho=dict(j='#1e2129',jh='#6e7888',t='#1c1f26',th='#5a6270',a0='#262a33',a1='#363c48',acc='#7c8a9c',glow='#dff4ff',mask=('#16181e','#5c6474','#7f93ac','#741627')),
bd_was=dict(j='#3a312a',jh='#8a7c6c',t='#332b25',th='#7a6e60',w1='#64503a',w2='#7e694c',w3='#4a3a2a',w4='#57422f',a1='#5e554b',a2='#74675a',a3='#8e8272',rust='#b8602a',brass='#c08a3c',lens='#6a3c1c',mask=('#16181e','#5c6474','#7f93ac','#741627')))
for _q in S7.values():_q.setdefault('pin',None);_q['C']=dict(crease=0,btn=None,cuff=mixc(_q['j'],'#000000',.35));_q['ramp']=['#0a0a0c',_q['j'],_q['t'],_q['jh']]
FN7=dict(bd_enf=(bd_enf,lambda k:coat_plain(k['j'],k['redl'],k['red'])(k)),bd_iro=(bd_iro,None),bd_ops=(bd_ops,None),bd_aft=(bd_aft,None),bd_mkt=(bd_mkt,None),bd_gho=(bd_gho,lambda k:coat_plain(k['j'],mixc(k['j'],k['jh'],.5),mixc(k['j'],k['jh'],.15))(k)),bd_was=(bd_was,lambda k:coat_was(k)))
def coat_was(k):
    def o(s,x,y):
        t=np.ones(s+(3,))*raw_(k['j'])*1.05;r=np.random.default_rng(6)
        for i in range(70):a,b=r.uniform(0,900),r.uniform(20,610);t=over(t,stroke(s,[(a,b),(a+r.uniform(-14,14),b+r.uniform(20,90))],2)*.35,raw_((k['jh'],'#120e0b')[i%2]))
        for a,b,w,h,cc in((140,220,150,170,k['w3']),(560,330,130,150,k['w4'])):
            t=over(t,poly(s,[(a,b),(a+w,b+8),(a+w-6,b+h),(a+4,b+h-6)]),raw_(cc))
            for i in range(9):
                for yy in(b+8,b+h-10):t=over(t,stroke(s,[(a+8+i*w/9,yy),(a+15+i*w/9,yy)],3),raw_(k['w2']))
        return over(t,(y>.975)*1.,raw_(k['w2']))
    return TL.cloth(k,o,lambda s,x,y:np.ones(s+(3,))*raw_(k['j'])*.6)
