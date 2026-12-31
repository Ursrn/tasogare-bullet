# 正月の3着（獅子神楽、金雲の未、必勝だるま）。lim.py から読む
from tailor import *
import lim0 as L0
from lim0 import *
from lim2 import flat,gloss,cone2,SHO2,_ring3,LOCAL,_along
RED='#e02c22';WH='#fff6e4'
def circ(a0,v0,r,n=14,t0=0,t1=6.2832):return [(a0+math.degrees(math.sin(lerp(t0,t1,i/n))*r/R0),v0+math.cos(lerp(t0,t1,i/n))*r) for i in range(n+1)]
def swirl(a0,v0,r,m=1,n=22,turn=8.0):return [(a0+math.degrees(m*math.sin(i/n*turn)*r*(1-i/n*.86)/R0),v0+math.cos(i/n*turn)*r*(1-i/n*.86)) for i in range(n+1)]
def cones(q,L): # 房。L: [点の列, 太さの列]
    d=np.full(q.shape[:-1],9.)
    for P,r in L:
        for i in range(len(P)-1):
            a,b=np.array(P[i]),np.array(P[i+1]);m=(a+b)/2;R=np.linalg.norm(b-a)/2+.02+max(r)
            w=np.linalg.norm(q-m,axis=-1)<R+.02
            if w.any():d[w]=np.minimum(d[w],cone(q[w],a,b,r[i],r[i+1]))
    return d
def cap_x(x0):XP[-1]['f']=(lambda f0:lambda q:smax(f0(q),x0-q[...,0],.006))(XP[-1]['f'])
def fluff(q,L,k=.012): # 羊の毛。玉をなめらかにつなぐ
    d=np.full(q.shape[:-1],9.)
    for p,r in L:
        e=np.linalg.norm(q-np.asarray(p,float),axis=-1)-r;w=e<.05
        if w.any():d[w]=smin(d[w],e[w],k)
        d=np.minimum(d,np.where(w,d,np.maximum(e*.9,.02)))
    return d
def wool(kk):
    n=kk['N'];t=np.ones(kk['shape']+(3,))*raw_('#fff9ee');b=.5+.5*n[...,1];t=lerp(raw_('#d9c3b4'),t,ss(.12,.62,b)[...,None]);return np.clip(t*(1-.70*kk['ao'])[...,None],0,1)
def mirL(L):return L+[((-p[0],p[1],p[2]),r) for p,r in L]
# ---- 獅子神楽 ----
def kn_shishi(k):
    GR='#127a4c';BK='#140a0c';DR='#a8141a';a=ab
    sk=lambda q:np.maximum(smax(ell(q,(0,1.748,-.012),(.106,.134,.122)),-np.maximum(q[...,1]-1.80,.050-q[...,2]),.004),1.600-q[...,1])
    def up(q): # 上あご、鼻すじ、額
        p=a(q);d=rbx(q,(0,1.742,.098),(.078,.026,.078),.022,rot(.05,0,0));d=smin(d,ell(p,(.046,1.752,.128),(.040,.028,.048)),.018);d=smin(d,rbx(q,(0,1.775,.128),(.026,.024,.036),.014,rot(.35,0,0)),.016);return smin(d,ell(q,(0,1.822,.058),(.092,.048,.070)),.020)
    jaw=lambda q:smin(rbx(q,(0,1.632,.092),(.070,.0135,.074),.011,rot(.16,0,0)),rbx(a(q),(.066,1.660,.055),(.0085,.034,.040),.007),.012)
    mo=lambda q:rbx(q,(0,1.684,.078),(.066,.036,.062),.010);tg=lambda q:ell(q,(0,1.655,.118),(.040,.0095,.050))
    TT=[(x*.0205,1.7075,.166-abs(x)**2*.0016) for x in(-3,-2,-1,0,1,2,3)];TB=[(x*.0190,1.6600,.158-abs(x)**2*.0014) for x in(-3,-2,-1,0,1,2,3)]
    tt=lambda q:np.min([rbx(q,p,(.0092,.0105,.0070),.0028) for p in TT]+[rbx(q,p,(.0086,.0095,.0065),.0028) for p in TB]+[rbx(a(q),(.072,y,z),(.0065,.0095,.0085),.0028) for y in(1.7075,1.660) for z in(.128,.104,.080)],0)
    no=lambda q:smin(ell(q,(0,1.768,.176),(.030,.021,.018)),ell(a(q),(.023,1.762,.168),(.015,.014,.015)),.008)
    E=V(.049,1.802,.108);ed=V(.36,.02,.93);ed/=np.linalg.norm(ed)
    ey=lambda q:np.linalg.norm(a(q)-E,axis=-1)-.0275
    def er(q):d=a(q)-E-ed*.010;h=d@ed;r=np.linalg.norm(d-h[...,None]*ed,axis=-1);return np.hypot(r-.0275,h)-.0062
    BR=[((.018,1.836,.128),.0165),((.043,1.848,.122),.0185),((.070,1.845,.108),.0175),((.093,1.830,.086),.0150),((.108,1.810,.064),.0115)];br=lambda q:balls(a(q),BR)
    sw=lambda q:np.minimum(torus(a(q)@rot(0,0,0)-0,(.084,1.742,.108),.017,.0048,0),torus(a(q),(.081,1.690,.108),.011,.0042,0))
    ea=lambda q:np.maximum(tri(a(q),(.088,1.795,.012),(.092,1.850,.0),(.192,1.868,-.018),.030),-ell(a(q),(.128,1.838,.024),(.044,.016,.016)));gm=lambda q:(lambda u:(np.abs(u[...,0])/.013+np.abs(u[...,1])/.022+np.abs(u[...,2])/.010-1)*.008)((q-V(0,1.868,.112))@rot(-.5,0,0));gb=lambda q:np.linalg.norm(q-V(0,1.862,.098),axis=-1)-.0195
    pe=lambda P:np.linalg.norm(np.cross(a(P)-E,np.broadcast_to((ed+V(-.16,-.05,0))/np.linalg.norm(ed+V(-.16,-.05,0)),P.shape)),axis=-1)
    sol(k,'head',lambda q:np.min([sk(q),up(q),jaw(q),mo(q),tg(q),ea(q)],0),(-.20,1.585,-.14),(.20,1.90,.20),.0026,4600,[(None,gloss(RED)),(near(sk),flat(DR)),(near(mo),flat(BK)),(near(tg),flat('#d8485a')),(lambda P,N:(up(P)<.0015)*ss(.0032,.0020,np.abs(P[...,1]-1.7205))*(P[...,2]>.03),GO),(lambda P,N:(jaw(P)<.0015)*ss(.0030,.0018,np.abs(P[...,1]-1.6440+.0*P[...,2]))*(P[...,2]>.10),GO),(lambda P,N:(ea(P)<.0015)*(N[...,2]>.1)*(ell(a(P),(.128,1.838,.024),(.050,.021,.030))<.003),GO)],kd='gloss',tex=460)
    sol(k,'gold',lambda q:np.min([tt(q),no(q),er(q),br(q),sw(q),gb(q)],0),(-.125,1.64,.035),(.125,1.885,.20),.0020,4200,[(None,GO),(lambda P,N:(no(P)<.001)*(np.hypot(a(P)[...,0]-.014,(P[...,1]-1.760)*1.1)<.0062)*(P[...,2]>.17),BK),(lambda P,N:(br(P)<.001)*(np.any([np.abs(np.linalg.norm(a(P)-np.array(p)-V(0,0,r),axis=-1)-r*.62)<.0013 for p,r in BR[:4]],0)),'#a8641c')],kd='metal',tex=400)
    sol(k,'eyes',lambda q:np.minimum(ey(q),gm(q)),(-.085,1.765,.07),(.085,1.90,.15),.0018,700,[(None,flat('#fff6dc',.2)),(lambda P,N:(ey(P)<.001)*(pe(P)<.0135),'#c8281e'),(lambda P,N:(ey(P)<.001)*(pe(P)<.0105),BK),(lambda P,N:(ey(P)<.001)*(np.linalg.norm(a(P)-E-V(.004,.012,.024),axis=-1)<.0048),'#ffffff',1),(near(gm),'glow',1)],kd='gloss',tex=224)
    rs=np.random.default_rng(12);MA=[]
    for row,(n,z0,l0,R) in enumerate(((13,.010,.150,.108),(12,-.045,.185,.104),(9,-.090,.200,.080))):
        for i in range(n):
            t=lerp(-2.05,2.05,i/(n-1));l=l0*(.88+.26*rs.random());o=V(math.sin(t),math.cos(t),0);p0=V(0,1.748,z0)+o*V(R,R*1.22,0)*.92;p1=p0+o*V(.052,.030,0)+V(0,0,-l*.36);p2=p1+o*V(.028,.0,0)+V(0,-l*.26,-l*.42);p3=p2+o*V(-.006,-.0,0)+V(0,-l*.42,-l*.12+.02);MA.append(([p0,p1,p2,p3],[.021,.0235,.017,.0022],(i+row*2)%5==2))
    BD=[([(s*(.018+.024*j),1.622,.152-.022*j),(s*(.022+.030*j),1.588,.150-.024*j),(s*(.018+.036*j),1.552+.010*j,.130-.02*j)],[.0125,.0100,.0018],False) for s in(1,-1) for j in range(3)]
    g_=[(p,r) for p,r,c in MA if c];w_=[(p,r) for p,r,c in MA+BD if not c];mg=lambda q:cones(q,g_);mw=lambda q:cones(q,w_)
    def hc(c1,c2):
        def f(kk):P=kk['P'];an=np.arctan2(P[...,0],P[...,1]-1.748);s=np.sin(an*58+P[...,2]*40)*.5+np.sin(an*33-P[...,2]*70)*.5;return np.clip(soft(lerp(raw_(c1),raw_(c2),ss(-.1,.7,s)[...,None]),kk['N'],kk['ao'],.5),0,1)
        return f
    sol(k,'mane',lambda q:np.minimum(mg(q),mw(q)),(-.215,1.50,-.31),(.215,1.965,.19),.0036,6000,[(None,hc('#fffaf0','#e6d6c0')),(near(mg,.002),hc('#f6c44c','#c8881c'))],kd='hair',tex=512)
    collar(k,WH,WH,GO,1.535,1.10,.130,.122,1.44,tw=.006);lap(k,'lap',WH,GO,.050,(.080,1.468),(.004,1.080))
    zc=float(JK.z(np.array(0.),np.array(1.300),.012));O=V(0,1.300,zc+.020);dk_=lambda q:cyl(q,O,2,.050,.011,.004);bz=lambda q:np.min([np.linalg.norm(q-O-V(math.sin(i*.6283)*.053,math.cos(i*.6283)*.053,.004),axis=-1)-.0095 for i in range(10)],0);mr=lambda q:cyl(q,O+V(0,0,.010),2,.039,.005,.002);R_=lambda P:np.hypot(P[...,0],P[...,1]-1.300);st=lambda P:(lambda x,y:np.minimum(x/.030+y/.009,x/.009+y/.030)-1)(np.abs(P[...,0]),np.abs(P[...,1]-1.300))
    sol(k,'mirror',lambda q:np.min([dk_(q),bz(q),mr(q)],0),(-.07,1.23,zc-.005),(.07,1.37,zc+.045),.0018,1100,[(None,GO),(lambda P,N:(R_(P)<.0365)*(N[...,2]>.5),'#fff2c0',.55),(lambda P,N:(R_(P)<.0365)*(N[...,2]>.5)*(st(P)<0),'#ff7a2a',1),(lambda P,N:(np.abs(R_(P)-.0445)<.0012)*(N[...,2]>.5),'#a8641c')],bone=1,tex=192)
    # 肩：赤い漆の椀、金の渦、白い房
    fr=[(-86+172*i/16,(.112 if i%2 else .060)) for i in range(17)]
    plates(k,'sho','ual',[dict(a=78,poly=rect(82,-.135,.058,.012),g=.020,th=.011,b=.004,c=RED,trim=GO,tw=.007,flare=.014,fy=(-.10,.058),spec=.6,ln=[(swirl(-34,-.004,.024),.0042,GO),(swirl(34,-.004,.024,-1),.0042,GO),(swirl(0,-.050,.022),.0040,GO)]),dict(a=78,poly=[(-86,-.02)]+fr+[(86,-.02)],g=.010,th=.009,b=.003,c=WH,flare=.020,fy=(-.02,.10),spec=.1,ln=[([(-86+172*(i+.5)/16,.03),(-86+172*(i+.5)/16,.10)],.0016,'#d8c4a4') for i in range(16)])],1900,tex=340,kd='gloss')
    plates(k,'slv','ual',[dict(full=(.060,.236),g=.003,th=.008,b=.003,c=DR,flare=.012,fy=(.06,.236),spec=.15),dict(full=(.222,.246),g=.016,th=.009,b=.004,c=GO)],900,tex=224,kd='cloth',wt=(SHO2(1),SHO2(-1)));cap_x(.118)
    plates(k,'arm','fal',[dict(full=(-.006,.196),g=.003,th=.010,b=.003,c=WH,flare=.020,fy=(.0,.196),spec=.1,ln=[([(-181,v),(181,v)],.0085,RED) for v in(.030,.068,.106,.144,.180)]),dict(a=70,poly=[(-34,.050),(34,.050),(40,.130),(0,.172),(-40,.130)],g=.022,th=.010,b=.004,c=GO,trim='#fff0c0',tw=.004,ridge=.006,glow=[([(0,.082),(0,.130)],.010)])],1700,tex=320,kd='cloth')
    # 緑の唐草の短い袴、白い脚絆に赤いひも
    kr=[(swirl(a_,v_,.026,m_),.0046,'#f6f4e4') for a_,v_,m_ in((-150,.10,1),(-75,.075,-1),(0,.12,1),(75,.080,-1),(150,.115,1),(-115,.185,-1),(-38,.205,1),(38,.200,-1),(112,.190,1),(178,.200,1))]
    plates(k,'haka','thl',[dict(full=(.045,.285),g=.008,th=.010,b=.003,c=GR,flare=.026,fy=(.05,.285),spec=.12,ln=kr),dict(full=(.262,.290),g=.032,th=.010,b=.004,c=GO)],1700,tex=380,kd='cloth')
    kc=J['knee']+V(0,-.004,.060);kn=lambda q:np.maximum(ell(q,kc,(.064,.070,.050)),-.02-(q[...,2]-kc[2]));kr_=lambda P:np.hypot(P[...,0]-kc[0],P[...,1]-kc[1])
    sol(k,'knee',kn,(.02,.43,.02),(.19,.62,.15),.0026,600,[(None,gloss(RED)),(lambda P,N:kr_(P)>.056,GO),(lambda P,N:np.abs(kr_(P)-.026)<.0055,GO)],bone=8,tex=160,mir=True,wt=(one(8),one(10)),low=False)
    X=[];
    for i in range(4):
        v=.110+.066*i;X+=[([(-181,v),(-90,v+.033),(0,v+.066),(90,v+.033),(181,v)],.0070,RED),([(-181,v+.066),(-90,v+.033),(0,v),(90,v+.033),(181,v+.066)],.0070,RED)]
    plates(k,'wrap','shl',[dict(full=(.085,.388),g=.004,th=.010,b=.003,c=WH,spec=.1,ln=X),dict(full=(.078,.098),g=.008,th=.012,b=.005,c=RED),dict(full=(.372,.392),g=.006,th=.012,b=.005,c=GO)],1300,tex=300,kd='cloth')
    ob=lambda q:_ring3(q,1.000,.075,.014);sol(k,'obi',ob,(-.23,.95,-.21),(.23,1.05,.21),.003,700,[(None,flat(DR)),(lambda P,N:np.abs(P[...,1]-.968)<.0035,GO)],bone=0,tex=200,kd='cloth')
    rope('shime',waist(1.026,.036),[.0200,.0185,.0175,.0165,.0160,.0160,.0160,.0165,.0175,.0185,.0200][::-1][:1]*1 and .0195,'#f6e6b8','#d8ba78',one(0),34,lo=(96,9))
    def zz(q,x0,s,z):x=(q[...,0]-x0)/s;y=(q[...,1]-1.004)/s;p=[(-.017,0),(.017,0),(.017,-.034),(.036,-.034),(.036,-.074),(.014,-.074),(.014,-.112),(-.020,-.112),(-.020,-.070),(.000,-.070),(.000,-.038),(-.017,-.038)];return ex(psdf(x,y,p)*s,q[...,2]-z+.16*(q[...,1]-1.0)*1.,.0022,.001)
    Z=[(0,1.05,.206),(.088,.95,.178),(-.088,.95,.178)];sd=lambda q:np.min([zz(q,*z) for z in Z],0);TS=[(.046,.196),(-.046,.196)];ts=lambda q:np.min([np.minimum(cone(q,(x,1.010,z),(x*1.06,.958,z+.006),.0062,.0085),cone(q,(x*1.06,.952,z+.006),(x*1.12,.895,z+.010),.0085,.0165)) for x,z in TS],0)
    sol(k,'shide',lambda q:np.minimum(sd(q),ts(q)),(-.15,.86,.145),(.15,1.03,.245),.0021,1300,[(None,flat('#ffffff',.25)),(near(ts),flat('#e0c684')),(lambda P,N:(ts(P)<.001)*(np.abs(P[...,1]-.955)<.0065),RED)],bone=0,tex=224,kd='cloth')
    PART[k['id']]={'legL legR':'1c0608 7a1014 c0241c fff6e4','pelvis':'06301c 0c5a38 127a4c f6f4e4','shoe':'1c0608 a8141a e02c22 f2ba3e','hand':'3a080a 8a1216 cc261e fff6e4','tee neck gaiter':'2a0608 5a0a0e 8a1418 d8342a','jacket sleeveL sleeveR hem':'6a0c10 b8181a e8342a fff6e4'}
    return BASE+['hood','collar','buckle','mask','skull','cargoL','cargoR','hem']
# ---- 金雲の未 ----
def kn_hitsuji(k):
    G2='#c88a22';CR='#f8efe0';rs=np.random.default_rng(27);H=[];n=64
    for i in range(n):
        v=i/n;y=1-v*1.55;an=i*2.39996;c=math.sqrt(max(0,1-y*y));x,z=math.sin(an)*c,math.cos(an)*c
        if z>.30 and y<.50 or z>.62 and y<.62:continue
        H.append(((x*.104,1.752+y*.128,-.016+z*.122),.026+.008*rs.random()))
    H+=mirL([((.090,1.690,.052),.024),((.082,1.655,.056),.021),((.100,1.735,.055),.025),((.078,1.800,.088),.024),((.040,1.822,.108),.024)])+[((0,1.832,.112),.025)]
    hf=lambda q:fluff(q,H,.010);er=lambda q:smax(ell((ab(q)-V(.120,1.700,.020))@rot(0,-.35,-.50),(.022,0,0),(.050,.021,.012)),-9+0*q[...,0],.002);ei=lambda P:ell((ab(P)-V(.120,1.700,.030))@rot(0,-.35,-.50),(.024,0,.004),(.036,.012,.012))
    sol(k,'wool',lambda q:np.minimum(hf(q),er(q)),(-.20,1.61,-.18),(.20,1.93,.165),.0029,6200,[(None,wool),(near(er),flat('#fff4e4')),(lambda P,N:(er(P)<.001)*(ei(P)<.001)*(N[...,2]>.1),'#f4a8a0')],kd='cloth',tex=460)
    U=np.linspace(0,1,23);HP=[]
    for u in U:an=u*7.2-.45;d=lerp(.084,.024,u);HP.append(V(.112+u*.070,1.782+math.cos(an)*d-.012,-.030-math.sin(an)*d))
    HR=[lerp(.0300,.0050,u**1.15) for u in U]
    def ho(q):
        p=ab(q);return np.min([cone(p,HP[i],HP[i+1],HR[i],HR[i+1]) for i in range(len(U)-1)],0)
    def hu(P):p=ab(P);D=np.stack([np.linalg.norm(p-a,axis=-1) for a in HP]);i=np.clip(D.argmin(0),1,len(U)-2);A=np.array(HP);d=A[i+1]-A[i-1];return U[i]+((p-A[i])*d).sum(-1)/np.maximum((d*d).sum(-1),1e-9)*(2/(len(U)-1))
    sol(k,'horn',lambda q:ho(q)-.0016*np.abs(np.sin(hu(q)*np.pi*15)),(-.225,1.655,-.150),(.225,1.905,.085),.0027,3600,[(None,GO),(lambda P,N:np.abs(np.sin(hu(P)*np.pi*15))<.24,G2),(lambda P,N:hu(P)>.90,'#fff0c0')],kd='metal',tex=400)
    ge=lambda q:np.min([(np.abs(q[...,0]-x)/w+np.abs(q[...,1]-y)/h+np.abs(q[...,2]-z)/.010-1)*.007 for x,y,z,w,h in((0,1.842,.139,.011,.021),(.032,1.832,.134,.007,.013),(-.032,1.832,.134,.007,.013))],0)
    be=V(0,1.520,.165);bl=lambda q:np.linalg.norm(q-be,axis=-1)-.0250;cd=lambda q:cone(ab(q),(.094,1.670,.058),(.012,1.545,.150),.0058,.0058)
    sol(k,'bell',lambda q:np.min([ge(q),bl(q),cd(q)],0),(-.11,1.48,.04),(.11,1.87,.20),.0021,1000,[(None,'#d8301f'),(near(bl),GO),(lambda P,N:(bl(P)<.001)*(np.abs(P[...,1]-1.518)<.0026),'#5a2c08'),(lambda P,N:(bl(P)<.001)*(np.abs(P[...,0])<.0030)*(P[...,1]<1.518)*(P[...,2]>.165),'#3a1c08'),(near(ge),'glow',1),(lambda P,N:(ge(P)<.001)*(np.abs(P[...,0])>.018),'#ff6a4a',1)],tex=192,bone=2,low=False)
    CW=[]
    for i in range(26):
        an=i/26*6.2832;CW.append(((math.sin(an)*(.142+.012*rs.random()),1.492+.012*rs.random()-.026*math.cos(an),math.cos(an)*.120-.010),.034+.014*rs.random()))
    CW+=mirL([((.172+.030*math.cos(t),1.486-.010*math.cos(t),.070*math.sin(t)-.008),.037+.006*rs.random()) for t in np.linspace(0,5.4,7)]);cf=lambda q:fluff(q,CW,.005)
    sol(k,'collw',cf,(-.27,1.40,-.20),(.27,1.56,.18),.0034,3600,[(None,wool)],bone=1,kd='cloth',tex=360,wt=lambda p:(lambda u:[(np.full(p.shape[:-1],1),1-u),(np.where(p[...,0]>0,3,5),u)])(.45*ss(.15,.23,np.abs(p[...,0]))))
    lap(k,'lap','#d8301f',GO,.046,(.080,1.462),(.004,1.080))
    rg=[(circ(a_,v_,.015),.0042,GO) for a_,v_ in((50,.090),(90,.140),(130,.090))]
    plates(k,'slv','ual',[dict(full=(-.150,.236),g=.005,th=.008,b=.003,c=CR,flare=.030,fy=(-.02,.236),spec=.10,ln=rg+[([(-181,.180),(181,.180)],.0030,GO)],**{'in':[(rect(182,.190,.25),'#d8301f')]})],1700,tex=330,kd='cloth');cap_x(.112)
    A,w,e1,e2,l=frame('fal');WB=[(A+w*(.182+.010*(i%2))+(e1*math.cos(i*.6283)+e2*math.sin(i*.6283))*.074,.0270+.004*(i%3==0)) for i in range(10)];wb=lambda q:fluff(q,WB,.010)
    plates(k,'arm','fal',[dict(full=(-.004,.180),g=.002,th=.008,b=.003,c='c1',flare=.006,fy=(0,.18),spec=.1),dict(full=(.022,.038),g=.006,th=.009,b=.004,c=GO),dict(a=88,poly=[(-14,.088),(0,.066),(14,.088),(0,.112)],g=.010,th=.008,b=.002,c=GO,glow=[([(0,.082),(0,.096)],.007)])],1900,tex=300,kd='cloth',extra=(wb,wool))
    plates(k,'haka','thl',[dict(full=(.045,.300),g=.008,th=.010,b=.003,c='#d8301f',flare=.022,fy=(.05,.30),spec=.12,cut=[([(a_,.08),(a_,.27)],.002) for a_ in(-120,-60,0,60,120)]),dict(full=(.276,.304),g=.028,th=.010,b=.004,c=GO)],1200,tex=256,kd='cloth')
    A2,w2,f1,f2,l2=frame('shl');KB=[(A2+w2*(.060+.012*(i%2))+(f1*math.cos(i*.5236)+f2*math.sin(i*.5236))*.080,.030+.004*(i%3==0)) for i in range(12)];kb=lambda q:fluff(q,KB,.010)
    plates(k,'shin','shl',[dict(full=(.070,.385),g=.003,th=.010,b=.003,c=CR,spec=.1,ln=[([(-181,v),(0,v+.016),(181,v)],.0075,'#d8301f') for v in(.135,.195,.255,.315)]),dict(full=(.368,.390),g=.006,th=.012,b=.005,c=GO)],2100,tex=320,kd='cloth',extra=(kb,wool))
    ob=lambda q:_ring3(q,1.022,.070,.014);o2=lambda q:np.minimum(_ring3(q,1.050,.008,.022),_ring3(q,.994,.008,.022));bu=lambda q:rbx(q,(0,1.022,.166),(.030,.026,.010),.005);gm=lambda q:(np.abs(q[...,0])/.013+np.abs(q[...,1]-1.022)/.018+np.abs(q[...,2]-.177)/.008-1)*.007
    def rr(P):t=np.arctan2(P[...,0],P[...,2])*.16;u=(t+.0275)%.055-.0275;return np.abs(np.hypot(u,P[...,1]-1.022)-.0135)
    sol(k,'obi',lambda q:np.min([ob(q),o2(q),bu(q),gm(q)],0),(-.23,.97,-.21),(.23,1.075,.205),.0028,1500,[(None,flat('#d8301f')),(lambda P,N:rr(P)<.0024,GO),(near(o2),GO),(near(bu),GO),(near(gm),'glow',1)],bone=0,tex=240,kd='cloth')
    PART[k['id']]={'tee neck gaiter':'4a3a48 b8a89c e6d8c4 ffffff','legL legR pelvis':'6a1410 a8241a d8301f fff4e4','shoe':'1a1012 35231f 4a3430 f0b83c','hand':'5a4a50 b8a8a4 e6dcd2 ffffff'}
    return BASE+['hood','collar','buckle','armor','cargoL','cargoR','hem']
def _wool_skirt(k):return cloth(k,lambda s,x,y:samp('hitsuji_0',x/899,.46+.54*y)[...,:3],lambda s,x,y:samp('hitsuji_1',x/899,y)[...,:3])
LOCAL['wool']=_wool_skirt
# ---- 必勝だるま ----
def kn_daruma(k):
    RD='#de2a1e';GD='#ecb43a';C=V(0,1.748,-.006);A=V(.134,.146,.134);sq=lambda q:ell(q,C,A)
    def uv(P):d=P-C;an=np.arctan2(d[...,0]/A[0],d[...,2]/A[2]);v=np.arccos(np.clip(d[...,1]/A[1]/np.maximum(np.linalg.norm(d/A,axis=-1),1e-6),-1,1));return an,v
    # 顔の窓は丸く、少しくぼませる
    fr=lambda P:(lambda t:np.hypot(t[0]/.80,(t[1]-1.55)/.62))(uv(P))
    f=lambda q:np.maximum(np.maximum(sq(q),-(ell(q,C,A-.0075)+0)*1. if 0 else sq(q)+.0060*ss(1.02,.96,fr(q))*(q[...,2]>0)),1.590-q[...,1])
    th=np.linspace(0,2*np.pi,41);RM=[]
    for t in th:
        u=math.sin(t)*.80;v=1.55-math.cos(t)*.62;RM.append(C+A*1.008*V(math.sin(u)*math.sin(v),math.cos(v),math.cos(u)*math.sin(v)))
    rim=lambda q:tube1(q,RM,.0072);nk=lambda q:torus(q,(0,1.622,-.008),.092,.0135,1)
    def face(kk):
        an,v=uv(kk['P']);b=samp('daruma_h2',(an+.76)/1.52,(v-.98)/1.12)[...,:3];return np.clip(b*(.90+.14*kk['N'][...,1])[...,None]*(1-.35*kk['ao'])[...,None],0,1)
    KK=lambda P:(lambda t:np.abs(np.abs(t[0]-0)-1.55-.30*np.sin((t[1]-.8)*1.6))<.030)(uv(P))
    sol(k,'head',lambda q:np.min([f(q),rim(q),nk(q)],0),(-.15,1.585,-.155),(.15,1.905,.145),.0024,4600,[(None,gloss(RD)),(lambda P,N:KK(P)*(P[...,1]>1.63)*(fr(P)>1.08)*1.,GD),(lambda P,N:(fr(P)<1.0)*(P[...,2]>0)*1.,face),(near(rim),GD),(near(nk),GD)],kd='gloss',tex=560)
    t=np.linspace(0,2*np.pi,25);rope('hachi',[(.1195*math.sin(a),1.838-.004*math.cos(a),-.006+.1195*math.cos(a)) for a in t],.0145,'#fffaf0','#e8dccc',one(2),30,lo=(80,9),head='low')
    for i,(s,P_) in enumerate(((1,[(.006,1.836,-.128),(.050,1.866,-.156),(.092,1.890,-.170)]),(-1,[(-.006,1.836,-.128),(-.050,1.866,-.156),(-.086,1.896,-.166)]),(1,[(.006,1.830,-.128),(.030,1.776,-.162),(.052,1.715,-.176)]),(-1,[(-.006,1.830,-.128),(-.036,1.780,-.160),(-.066,1.728,-.172)]))):rope('mz%d'%i,P_,[.0125,.0135,.0075],'#fffaf0','#e8dccc',one(2),6,n=120,head='low',lo=(16,7))
    kb=lambda q:np.minimum(np.linalg.norm(q-V(0,1.835,-.130),axis=-1)-.019,cyl((q-V(0,1.838,.128))@rot(-.15,0,0),(0,0,0),2,.0205,.008,.003))
    sol(k,'knot',kb,(-.03,1.81,-.155),(.03,1.865,.145),.0022,400,[(None,flat('#fffaf0')),(lambda P,N:P[...,2]>.10,'#ff4a30',.6)],kd='cloth',tex=112)
    # 丸い腹。金の筋と福
    B=V(0,1.246,.002);S=V(.214,.236,.190);ba=lambda q:np.maximum(ell(q,B,S),1.030-q[...,1]);rs_=lambda P:np.abs(P[...,0])
    def bd(P):y=(P[...,1]-1.02)/.42;x=rs_(P);g=lambda o:np.abs(x-(.060+o+.085*np.sin(np.clip(y,0,1)*np.pi)));return np.minimum(g(0)-.0044,g(.022)-.0026)
    def fk(kk):P=kk['P'];return samp('daruma_h5',(P[...,0]+.072)/.144,(1.332-P[...,1])/.144)
    FK=lambda P,N:(np.abs(P[...,0])<.071)*(np.abs(P[...,1]-1.260)<.071)*(N[...,2]>.2)*samp('daruma_h5',(P[...,0]+.072)/.144,(1.332-P[...,1])/.144)[...,3]
    sol(k,'belly',ba,(-.225,1.02,-.20),(.225,1.49,.205),.0034,2600,[(None,gloss(RD)),(lambda P,N:ss(.0008,-.0008,bd(P)),GD),(FK,lambda kk:np.clip(fk(kk)[...,:3]*(1-.3*kk['ao'])[...,None],0,1))],bone=1,kd='gloss',tex=512)
    cr=lambda q:np.hypot(np.hypot(q[...,0]/.150,(q[...,2]+.004)/.128)*.139-.139,(q[...,1]-1.500+.10*q[...,2]))-.0245;BS=[(math.sin(i*.3927)*.152,1.525-.10*math.cos(i*.3927)*.13,math.cos(i*.3927)*.130-.004) for i in range(16)];b1=lambda q:balls(q,[(p,.0145) for p in BS[::2]]);b2=lambda q:balls(q,[(p,.0145) for p in BS[1::2]])
    sol(k,'beads',lambda q:np.min([cr(q),b1(q),b2(q)],0),(-.190,1.45,-.17),(.190,1.56,.17),.0027,2000,[(None,flat(WH)),(near(b1),gloss(RD)),(near(b2),GD)],bone=1,kd='cloth',tex=256)
    plates(k,'sho','ual',[dict(full=(-.150,.105),g=.018,th=.011,b=.004,c=RD,flare=-.012,fy=(.03,.105),spec=.6,ln=[([(-181,v),(181,v)],w_,GD) for v,w_ in((-.040,.006),(.010,.009),(.050,.006))]),dict(full=(.092,.112),g=.012,th=.012,b=.005,c=GD),dict(full=(.100,.236),g=.003,th=.008,b=.003,c=WH,flare=.014,fy=(.10,.236),spec=.1),dict(full=(.222,.242),g=.017,th=.009,b=.004,c=RD)],2100,tex=340,kd='gloss');cap_x(.122)
    plates(k,'gaunt','fal',[dict(full=(-.004,.196),g=.003,th=.011,b=.003,c=RD,flare=.008,fy=(.0,.196),spec=.6),dict(full=(-.008,.014),g=.007,th=.013,b=.005,c=GD),dict(full=(.180,.202),g=.009,th=.013,b=.005,c=GD),dict(a=80,poly=[(-20,.095),(0,.060),(20,.095),(0,.134)],g=.018,th=.008,b=.003,c=GD,glow=[([(0,.082),(0,.112)],.010)])],1500,tex=300,kd='gloss')
    plates(k,'mom','thl',[dict(full=(.060,.345),g=.004,th=.010,b=.003,c=WH,flare=.010,fy=(.05,.34),spec=.1,ln=[([(-181,v),(181,v)],.013,RD) for v in(.110,.165,.220,.275,.325)])],1000,tex=280,kd='cloth')
    kc=J['knee']+V(0,-.004,.056);kn=lambda q:np.maximum(ell(q,kc,(.070,.072,.056)),-.02-(q[...,2]-kc[2]))
    sol(k,'knee',kn,(.02,.43,.02),(.19,.62,.15),.0026,600,[(None,GD),(lambda P,N:np.abs(np.hypot(P[...,0]-kc[0],P[...,1]-kc[1])-.040)<.0022,'#a8641c')],bone=8,tex=160,mir=True,wt=(one(8),one(10)),low=False)
    plates(k,'greave','shl',[dict(full=(.070,.392),g=.005,th=.012,b=.003,c=RD,spec=.6,ln=[(swirl(-24,.200,.022),.004,GD),(swirl(24,.200,.022,-1),.004,GD)]),dict(full=(.064,.086),g=.011,th=.013,b=.005,c=GD),dict(full=(.288,.302),g=.010,th=.012,b=.005,c=GD),dict(full=(.376,.398),g=.009,th=.013,b=.005,c=GD)],1400,tex=300,kd='gloss')
    rope('shime',waist(1.020,.036),.0190,WH,RD,one(0),32,lo=(96,9))
    kt=lambda q:np.linalg.norm(q-V(0,1.018,.205),axis=-1)-.0290;C1=[((.012,1.010,.208),(.050,.890,.214)),((-.012,1.010,.208),(-.052,.880,.214))];cd=lambda q:np.min([cone(q,a_,b_,.0082,.0105) for a_,b_ in C1],0);tz=lambda q:np.min([cone(q,b_,V(*b_)+V(b_[0]*.10,-.058,.002),.0150,.0200) for a_,b_ in C1],0)
    sol(k,'tassel',lambda q:np.min([kt(q),cd(q),tz(q)],0),(-.09,.79,.165),(.09,1.055,.245),.0024,900,[(None,flat(RD)),(lambda P,N:(cd(P)<.001)*(P[...,0]<0),flat(WH)),(near(tz),flat(GD)),(lambda P,N:(tz(P)<.001)*(np.abs(P[...,1]-.880)<.005),'#a8641c'),(near(kt),GD),(lambda P,N:(kt(P)<.001)*(np.abs(P[...,1]-1.016)<.0025),'#5a2c08')],bone=0,tex=192,kd='cloth')
    PART[k['id']]={'tee neck gaiter':'5a0a0c a81418 de2a1e fff0d8','legL legR pelvis':'7a1814 c8b8a4 f0e2cc fff0d8','shoe':'2a0608 b01418 de2a1e ecb43a','hand':'4a080a a01418 dc2c20 fff0d8','jacket sleeveL sleeveR hem':'6a0c10 b8181a e23022 fff0d8'}
    return BASE+['hood','mask','skull','collar','buckle','armor','cargoL','cargoR','hem']
LOCAL['daruma']=lambda k:cloth(k,lambda s,x,y:samp('daruma_0',x/899,.01+.54*y)[...,:3],lambda s,x,y:samp('daruma_1',x/899,y)[...,:3])
