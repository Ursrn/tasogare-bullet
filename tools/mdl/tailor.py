# 「仕立屋の夜」の6着。体は base の服を染め、鎧、兜、裾を1着ずつ作る。使い方: python tailor.py k_ame [x t c]
import sys
from yoroi import *
from skins import look,T_
raw=raw_
S=dict(
 k_ame=T_('081230 1a4e92 3478bc d4e2ee','62dcff','b6c6d6','62dcff','9fb0c2'),
 k_hoshi=T_('0c0c30 222a7e 5a54c4 dcd6ff','b48cff','7adcff','b48cff','222a7e'),
 k_denno=T_('080b14 1a2436 36507a 9cc4ec','2f9cff','7af0ff','2f9cff','1a2030'),
 k_tetsu=T_('101512 3a5044 66826a c2d2c2','86f08a','4f7a3c','86f08a','5a6660'),
 k_sajin=T_('1c150c 886838 caa66c f4e6c4','ffc46a','2c241c','ffc46a','3a3026'),
 k_shinku=T_('08060a 1b1820 38323e f6f2f2','ff3246','f0ecec','ffffff','15121a'))
S['k_ame']['lift']=.07;S['k_hoshi']['tee']='c1';S['k_tetsu']['tee']='c1';S['k_shinku']['lift']=.0;OF={}
def dye(id_,of,r,g,a,m=None,p=None,x={}):
    S[id_]=T_(r,g,a,m or S[of]['mark'],p or S[of]['plate']);S[id_]['x']=x;S[id_].update({n:S[of][n] for n in('lift','tee') if n in S[of]});OF[id_]=of
dye('c_ame','k_ame','2a1c08 c88a10 ecb830 f4ecd8','ffe88a','5a4020','ffd84a','b8a888')
dye('c_hoshi','k_hoshi','240a10 8a2a20 e0803a fff0dc','ffb04a','ff6a4a',x={'#0a0c34':'#2a0818','#33208a':'#8a2030','#7a3ac8':'#e06a2a','#122a7a':'#5a1420','#5abeff':'#ffe08a','#ff78dc':'#ffb060'})
dye('c_denno','k_denno','050f0a 14301f 2c6a44 a8f0bc','3aff8a','d0ff7a','3aff8a','10241a')
dye('c_tetsu','k_tetsu','160c08 6a3420 b0643a f0c8a4','ffa040','8a3018','ffb050','7a4a34')
dye('c_sajin','k_sajin','121a26 5a789a b0c6da f4faff','8adcff','24303e','8adcff','2c3848')
dye('c_shinku','k_shinku','2c3650 dde4ee f3f6fb d8a840','3ab4ff','dcac44','2a6ae0','eef2f8',{'#7c0c1e':'#123a8c','#b4162c':'#1e5cc8','#e0283c':'#3a8cf0','#1a070c':'#061024','#4a0c18':'#0c2a60','#8a1426':'#1a4aa0','#14101a':'#f0ead8','#4a0612':'#0a2458'})
dye('c_kinran','k_shinku','120820 2e1650 5a3490 f4cc6a','3affc0','e0ac48','3affc0','24123c',{'#7c0c1e':'#0a6a50','#b4162c':'#18a880','#e0283c':'#3ae0b0','#1a070c':'#0c0618','#4a0c18':'#083c30','#8a1426':'#107a5e','#14101a':'#f4cc6a','#4a0612':'#083828'})
BASE=['lapel','bag','sash','hang','tail','patchL','patchR','pouch','harL','harR']
HEAD=['hood','mask','skull','gaiter']
ellz=lambda q,a,b,c=0:np.hypot(q[...,0]/a,(q[...,2]-c)/b)
def band(q,a,b,y0,y1,th,ang=None,cz=0,bev=.002,back=False): # 頭を巻く帯。ang: 前から何度まで
    r=ellz(q,a,b,cz);d=(r-1)*min(a,b);y=q[...,1];e=np.abs(y-(y0+y1)/2)-(y1-y0)/2
    if ang is not None:
        t=np.abs(np.arctan2(q[...,0]/a,(q[...,2]-cz)/b));k=(t-math.radians(ang))*(a+b)/2;e=np.maximum(e,-k if back else k)
    return ex(e,d,th/2,bev)
def tri(q,a,b,c,t): # 三角の刃。3点を通る板で、ふちへ薄くなる
    a,b,c=(np.asarray(v,float) for v in(a,b,c));n=np.cross(b-a,c-a);n/=np.linalg.norm(n);g=(a+b+c)/3;m=-9
    for u,v in((a,b),(b,c),(c,a)):
        o=np.cross(v-u,n);o/=np.linalg.norm(o);o=o if (g-u)@o<0 else -o;m=np.maximum(m,(q-u)@o)
    h=np.abs((q-a)@n);return np.maximum(m,h-np.minimum(t,-m*.45+.0008))
def cyl(q,c,ax,r,h,b=.002):
    d=q-np.asarray(c,float);o=[i for i in range(3) if i!=ax];return ex(np.hypot(d[...,o[0]],d[...,o[1]])-r,d[...,ax],h,b)
def rbx(q,c,h,r=.008,R=None):return box(q,c,h,r,R)
near=lambda f,w=.0012:(lambda P,N:ss(w,0,f(P)))
# ---- 1着ずつ。返り値: 外す部品 ----
def k_ame(k):
    sil='c3'
    plates(k,'chest','front',[dict(poly=[(0,1.445),(.045,1.440),(.098,1.410),(.092,1.300),(.050,1.235),(0,1.205)],g=.004,th=.016,c=sil,trim='acc',tw=.008,ridge=.010,rw=.09,o=.010),dict(poly=[(0,1.408),(.058,1.398),(.055,1.312),(.026,1.262),(0,1.246)],g=.021,th=.006,c='c2',trim='c0',tw=.004,ridge=.010,rw=.09,o=.010,glow=[([(0,1.385),(0,1.285)],.012),([(.034,1.372),(.034,1.330),(.018,1.296)],.0035)])],2000,tex=288)
    plates(k,'strap','front',[dict(poly=[(.060,1.450),(.082,1.446),(.150,1.300),(.146,1.090),(.126,1.090),(.130,1.290)],g=.002,th=.006,c='c0',ln=[([(.071,1.448),(.140,1.295),(.136,1.09)],.0025,'acc')],o=.010),dict(poly=[(.120,1.225),(.152,1.225),(.152,1.190),(.120,1.190)],g=.006,th=.008,c=sil,o=.010)],700,tex=128)
    plates(k,'sho','ual',[dict(a=78,poly=rect(64,.000,.075,.012),g=.006,th=.006,c=sil,trim='acc',flare=.010,fy=(.0,.075)),dict(a=78,poly=rect(68,-.045,.022,.012),g=.013,th=.006,c='c2',trim=sil,tw=.004,flare=.010,fy=(-.045,.022)),dict(a=78,poly=rect(72,-.130,-.025,.014),g=.020,th=.007,c=sil,trim='acc',flare=.012,fy=(-.1,-.025),glow=[([(-40,-.045),(40,-.045)],.004)])],1500,tex=256)
    plates(k,'arm','ual',[dict(full=(.205,.222),g=.000,th=.012,c=sil)],260,tex=64,wt=(one(3),one(5)))
    plates(k,'gaunt','fal',[dict(a=62,poly=[(-58,.040),(0,.018),(58,.040),(50,.200),(0,.222),(-50,.200)],g=.002,th=.009,c=sil,trim='acc',ridge=.008,rw=.07,glow=[([(0,.055),(0,.185)],.005)]),dict(full=(.060,.082),g=.0,th=.007,c='c0'),dict(full=(.170,.186),g=.0,th=.007,c='c0')],1200,tex=192)
    plates(k,'greave','shl',[dict(a=8,poly=[(-62,.075),(-30,.040),(0,.018),(30,.040),(62,.075),(56,.330),(0,.352),(-56,.330)],g=.004,th=.010,c=sil,trim='acc',ridge=.010,rw=.08,glow=[([(0,.095),(0,.300)],.005)],ln=[([(-34,.110),(-34,.300)],.002,'c2'),([(34,.110),(34,.300)],.002,'c2')])],1100,tex=224)
    bk=lambda q:np.minimum(ex(psdf(np.abs(q[...,0]),q[...,1],[(0,1.062),(.036,1.052),(.044,1.030),(.034,1.004),(0,.988)]),q[...,2]-.136,.012,.003),np.minimum(rbx(ab(q),(.150,1.000,.055),(.018,.040,.030),.008,rot(0,.7,0)),rbx(ab(q),(.150,1.022,.055),(.021,.016,.033),.006,rot(0,.7,0))))
    sol(k,'buck',bk,(-.2,.94,-.02),(.2,1.08,.16),.0026,900,[(None,'c0'),(lambda P,N:(np.abs(P[...,0])<.05)*(P[...,2]>.09),'c3'),(lambda P,N:(np.abs(P[...,0])<.016)*(np.abs(P[...,1]-1.026)<.005)*(N[...,2]>.5),'glow',1),(lambda P,N:(np.abs(P[...,0])>.06)*(P[...,1]<1.004),'c1')],bone=0,tex=160,kd='leather')
    v=lambda q:band(q,.0945,.1420,1.690,1.768,.014,66,-.002,.004);g=lambda q:band(q,.0970,.1455,1.702,1.756,.012,59,-.002,.002)
    br=lambda q:np.maximum(ell(q,(0,1.800,.022),(.088,.098,.118))-.004,np.maximum(-(ell(q,(0,1.800,.022),(.088,.098,.118))+.010),np.maximum(1.835-.35*np.abs(q[...,0])-q[...,1],.055-q[...,2]+.6*np.abs(q[...,0]))))
    sol(k,'visor',lambda q:np.minimum(np.minimum(v(q),g(q)),br(q)),(-.115,1.68,-.01),(.115,1.915,.165),.0022,1900,[(None,'c3'),(near(g,.0008),'glow',1),(lambda P,N:(g(P)<.0008)*(np.abs(P[...,1]-1.742)<.0035)*(P[...,0]<-.01)*(P[...,0]>-.07),'#e8fbff',1),(lambda P,N:(g(P)<.0008)*(np.abs(P[...,1]-1.711)<.0022),'c1',.4),(lambda P,N:(P[...,1]>1.80)*(np.abs(P[...,0])<.0035)*(N[...,2]+N[...,1]>.5),'c2')],tex=256)
    return BASE
def pack(k,name,f,lo,hi,cols,tris=1500,tex=224):sol(k,name,f,lo,hi,.0028,tris,cols,bone=1,tex=tex)
def k_hoshi(k):
    C=V(0,1.712,-.002);A=(.146,.156,.150)
    rho=lambda q:np.hypot(q[...,0],(q[...,1]-C[1])/1.03)
    sh=lambda q:np.maximum(smax(ell(q,C,A),-np.maximum(rho(q)-.104,.02-q[...,2]),.004),1.578-q[...,1])
    gl=lambda q:np.maximum(ell(q,C,(.132,.142,.140)),np.maximum(rho(q)-.112,.03-q[...,2]));rim=lambda q:np.hypot(rho(q)-.108,(q[...,2]-.096+.55*np.abs(q[...,0])**2)*.8)-.0115
    bd=lambda q:np.maximum(ell(q,C,(.152,.162,.156)),np.maximum(np.abs(q[...,0])-.017,np.maximum(q[...,2]-.105,1.60-q[...,1])))
    er=lambda q:np.minimum(cyl(ab(q),(.150,1.706,-.012),0,.044,.017,.006),torus(ab(q),(.168,1.706,-.012),.032,.0055,0));an=lambda q:np.minimum(cone(ab(q),(.152,1.740,-.030),(.172,1.862,-.070),.0065,.0032),ell(ab(q),(.172,1.866,-.071),(.010,.013,.010)))
    nk=lambda q:np.minimum(band(q,.112,.108,1.520,1.578,.022,None,0,.006),np.hypot((ellz(q,.120,.116)-1)*.116,q[...,1]-1.572)-.010)
    F=[sh,gl,rim,bd,er,an]
    def sky(kk):
        P=kk['P'];x=P[...,0]/.108;y=(P[...,1]-C[1])/.108;c=lambda h:col(k,h);t=lerp(c('#122a7a'),c('#7a3ac8'),ss(-1,-.25,y)[...,None]);t=lerp(t,c('#33208a'),ss(-.35,.25,y)[...,None]);t=lerp(t,c('#0a0c34'),ss(.2,1,y)[...,None])
        for a,b,r,h,m in((-.40,.25,.55,'#ff78dc',.45),(.35,-.2,.6,'#5abeff',.45),(.0,.55,.4,'#ff78dc',.28)):t=over(t,np.exp(-((x-a)**2+(y-b)**2)/(r*r*.4))*m,c(h))
        r=np.random.default_rng(7)
        for i in range(150):a,b=r.uniform(-1,1,2);s=r.uniform(.006,.016);t=over(t,ss(s,s*.4,np.hypot(x-a,y-b))*r.uniform(.5,1),np.ones(3))
        L=[(-.42,.42),(-.12,-.38),(.34,.02),(.50,.52)]
        for a,b in zip(L[:-1],L[1:]):t=over(t,ss(.011,.004,_l2(x,y,a,b))*.8,raw('#d8e8ff'))
        for a,b in L:e=np.hypot(x-a,y-b);an_=np.arctan2(y-b,x-a);t=over(t,ss(.0,-.02,e-.085*(.18+.82*np.abs(np.cos(2*an_))**8)),np.ones(3))
        t=over(t,ss(.07,.0,np.abs(np.hypot(x+.25,y-.1)-1.02))*(x<-.1)*(y>.0)*.55,np.ones(3));return np.clip(t,0,1)
    sol(k,'helm',lambda q:np.min([f(q) for f in F],0),(-.20,1.565,-.175),(.20,1.895,.175),.0028,5200,[(None,'c2'),(near(bd),'c3'),(near(er),'c1'),(near(an),'c3'),(near(rim),'c3'),(lambda P,N:(er(P)<.0012)*(np.hypot(P[...,1]-1.706,P[...,2]+.012)<.020),'glow',1),(lambda P,N:(er(P)<.0012)*(np.abs(np.hypot(P[...,1]-1.706,P[...,2]+.012)-.032)<.0065)*(np.abs(P[...,0])>.168),'acc'),(lambda P,N:(P[...,1]>1.854)*(np.abs(P[...,0])>.15),'acc',1),(near(gl),sky,1)],kd='gloss',tex=460)
    sol(k,'nring',nk,(-.15,1.50,-.15),(.15,1.60,.15),.0028,900,[(None,'c3'),(lambda P,N:P[...,1]>1.562,'c2'),(lambda P,N:np.abs(P[...,1]-1.540)<.003,'c1')],kd='gloss',tex=160,wt=one(1),low=True)
    plates(k,'chest','front',[dict(poly=[(0,1.440),(.060,1.438),(.108,1.405),(.104,1.260),(.062,1.205),(0,1.200)],g=.002,th=.034,b=.010,c='c3',trim=None,o=.010,**{'in':[([(-.055,1.262),(.055,1.262),(.055,1.222),(-.055,1.222)],'c1')]})],1500,s=.003,tex=256,kd='gloss',extra=(lambda q:np.minimum(cyl(q,(0,1.362,.190),2,.042,.008,.003),np.minimum(ell(q,(0,1.362,.200),(.020,.026,.010)),np.min([rbx(q,(x,1.242,.192),(.010,.006,.010),.003) for x in(-.032,0,.032)],0))),lambda kk:(lambda P,t:np.concatenate([t[...,:3],t[...,3:]],-1))(kk['P'],_hoshi_p(k,kk))))
    bp=lambda q:np.minimum(np.minimum(rbx(q,(0,1.285,-.205),(.105,.125,.045),.022),rbx(q,(0,1.290,-.250),(.070,.085,.012),.008)),np.minimum(np.minimum(cyl(ab(q),(.122,1.270,-.200),1,.036,.110,.012),ell(ab(q),(.122,1.380,-.200),(.036,.030,.036))),torus(ab(q),(.122,1.215,-.200),.0365,.005,1)));hs=lambda q:np.minimum(cone(ab(q),(.128,1.170,-.180),(.186,1.200,-.020),.012,.012),cone(ab(q),(.186,1.200,-.020),(.088,1.235,.150),.012,.012))
    pack(k,'bpack',lambda q:np.minimum(bp(q),hs(q)),(-.22,1.13,-.275),(.22,1.44,.17),[(None,'c3'),(lambda P,N:(np.abs(P[...,0])<.071)*(P[...,2]<-.253),'c1'),(lambda P,N:(np.hypot(np.abs(P[...,0])-.122,P[...,2]+.2)<.0375)*(P[...,2]<-.0),'c2'),(lambda P,N:(np.abs(P[...,1]-1.215)<.006)*(np.abs(P[...,0])>.08)*(P[...,2]<-.1),'glow',1),(near(hs),'c1'),(lambda P,N:(P[...,2]<-.253)*(np.abs(P[...,0])<.045)*(np.abs((P[...,1]-1.29)%.032-.016)<.004),'acc',1)],2600,300)
    plates(k,'sho','ual',[dict(full=(-.19,.050),g=.006,th=.010,c='c3',b=.004,ln=[]),dict(full=(.050,.058),g=.004,th=.008,c='glow')],1300,tex=224,kd='gloss')
    XP[-1]['f']=(lambda f0:lambda q:smax(f0(q),.128-q[...,0],.006))(XP[-1]['f'])
    plates(k,'arm','ual',[dict(full=(a,a+.020),g=-.002,th=.016,b=.007,c='c1') for a in(.135,.168,.201)],700,tex=128,wt=(one(3),one(5)))
    plates(k,'gaunt','fal',[dict(full=(.055,.185),g=.000,th=.012,c='c3',b=.004,flare=.010,fy=(.185,.055),glow=[([(-179,.118),(179,.118)],.005,'acc')]),dict(full=(.186,.206),g=.0,th=.014,b=.006,c='c2')],1100,tex=192,kd='gloss')
    plates(k,'thigh','thl',[dict(a=28,poly=rect(66,.085,.285,.02),g=.004,th=.012,c='c3',trim=None,ln=[([(-60,.115),(60,.115)],.002,'c2'),([(-60,.255),(60,.255)],.002,'c2')])],800,tex=192,kd='gloss')
    plates(k,'knee','shl',[dict(a=4,poly=[(-52,-.02),(-30,-.055),(30,-.055),(52,-.02),(46,.040),(20,.062),(-20,.062),(-46,.040)],g=.006,th=.016,b=.007,c='c3',ridge=.010,rw=.07)]+[dict(full=(a,a+.018),g=-.001,th=.014,b=.006,c='c1') for a in(.115,.145,.175)]+[dict(full=(.215,.392),g=.004,th=.012,c='c3',b=.004,glow=[([(-179,.236),(179,.236)],.005)],flare=.012,fy=(.30,.392))],2200,tex=256,kd='gloss')
    for sg in('front','back'):plates(k,'belt'+sg[0],sg,[dict(poly=[(0,1.066),(.150,1.066),(.150,1.018),(0,1.018)],g=.0,th=.012,c='c3',o=.006,b=.004,glow=[([(-.026,1.042),(.026,1.042)],.014,'acc')] if sg=='front' else [])],500,tex=128,kd='gloss',wt=one(0))
    return BASE+HEAD+['collar','armor','buckle','cargoL','cargoR']
def _l2(x,y,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=np.clip(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);return np.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
def _hoshi_p(k,kk):
    P=kk['P'];t=np.concatenate([shade(col(k,'c1'),kk['N'],kk['ao']),np.zeros(kk['shape']+(1,))],-1);e=np.hypot(P[...,0],P[...,1]-1.362);t[...,:3]=over(t[...,:3],(np.abs(e-.037)<.004)*1.,col(k,'c3'));m=(ell(P,(0,1.362,.200),(.020,.026,.010))<.001)*1.;t[...,:3]=over(t[...,:3],m,lerp(col(k,'glow'),np.ones(3),ss(0,.03,P[...,1]-1.362)[...,None]*.6));t[...,3]=m
    for x,c in((-.032,'acc'),(0,'glow'),(.032,'#ff9ad8')):m=(np.abs(P[...,0]-x)<.0105)*(P[...,1]<1.255)*1.;t[...,:3]=over(t[...,:3],m,col(k,c));t[...,3]=np.maximum(t[...,3],m)
    return t
def k_denno(k):
    dm=lambda q:np.maximum(smax(ell(q,(0,1.735,-.012),(.100,.130,.116)),-np.maximum(1.752-q[...,1],.012-q[...,2]),.004),1.600-q[...,1]);br=lambda q:np.maximum(np.abs(ell(q,(0,1.735,-.010),(.106,.134,.126)))-.004,np.maximum(np.maximum(1.768+.10*np.abs(q[...,0])-q[...,1],q[...,1]-1.832),.015-q[...,2]))
    rl=lambda q:np.maximum(ell(q,(0,1.735,-.012),(.106,.139,.122)),np.maximum(np.abs(np.abs(q[...,0])-.048)-.0055,np.maximum(1.80-q[...,1],q[...,2]-.075)))
    vs=lambda q:band(q,.100,.1440,1.703,1.768,.016,80,-.004,.004);gv=lambda q:band(q,.1035,.1480,1.732,1.750,.012,72,-.004,.0015)
    pod=lambda q:np.minimum(ex(psdf(q[...,2],q[...,1],[(-.040,1.660),(.026,1.672),(.040,1.735),(.014,1.785),(-.036,1.765)]),np.abs(q[...,0])-.104,.011,.004),cyl(ab(q),(.118,1.722,-.010),0,.025,.010,.003))
    an=lambda q:np.minimum(cone(q,(.112,1.745,-.022),(.126,1.930,-.070),.0062,.0030),ell(q,(.126,1.934,-.071),(.0085,.0085,.0085)));bl=lambda q:ex(psdf(q[...,2],q[...,1],[(.010,1.750),(-.034,1.758),(-.052,1.850),(-.024,1.905),(.0,1.830)]),q[...,0]+.122+.12*(q[...,1]-1.75),.0045,.002)
    ng=lambda q:band(q,.092,.098,1.592,1.672,.013,48,-.012,.004,True)
    G=[dm,br,rl,vs,gv,pod,an,bl,ng]
    sol(k,'helm',lambda q:np.min([f(q) for f in G],0),(-.160,1.585,-.150),(.150,1.95,.165),.0025,5200,[(None,'c1'),(near(br),'c2'),(near(rl),'c3'),(near(vs),'c0'),(near(pod),'c2'),(near(an),'c2'),(near(bl),'c2'),(lambda P,N:(np.abs(np.hypot(P[...,1]-1.722,P[...,2]+.010)-.017)<.0032)*(np.abs(P[...,0])>.122),'acc',1),(lambda P,N:P[...,1]>1.924,'acc',1),(lambda P,N:(bl(P)<.001)*(np.abs(P[...,2]+.022+.25*(P[...,1]-1.76))<.0025)*(P[...,1]<1.88),'glow',1),(near(gv,.0008),'glow',1),(lambda P,N:(vs(P)<.001)*(np.abs(P[...,1]-1.716)<.0035)*(((P[...,0]>-.075)&(P[...,0]<-.045))|((P[...,0]>.0)&(P[...,0]<.055))|((P[...,0]>.066)&(P[...,0]<.082))),'acc',1),(lambda P,N:(ng(P)<.001)*(np.abs(P[...,1]-1.66)<.0025),'glow',1)],tex=420)
    plates(k,'chest','front',[dict(m=0,poly=[(-.108,1.440),(.030,1.452),(.052,1.330),(-.012,1.205),(-.095,1.245)],g=.004,th=.012,c='c2',trim='c0',tw=.005,o=.010,glow=[([(.030,1.440),(.040,1.332),(-.010,1.222)],.004),([(-.095,1.350),(-.030,1.350)],.004)],ln=[([(-.085,1.325),(-.02,1.325)],.002,'c3'),([(-.080,1.310),(-.04,1.310)],.002,'c3')]),dict(m=0,poly=[(.052,1.452),(.118,1.420),(.110,1.262),(.066,1.275),(.066,1.335)],g=.003,th=.010,c='c1',trim='c2',tw=.004,o=.010,cut=[([(.078,1.40),(.100,1.32)],.004)]),dict(m=0,poly=[(-.012,1.190),(-.070,1.215),(-.060,1.110),(-.008,1.100)],g=.002,th=.008,c='c1',trim='c2',tw=.003,o=.010),dict(m=0,poly=[(.004,1.195),(.060,1.250),(.066,1.115),(.004,1.100)],g=.002,th=.008,c='c1',trim='c2',tw=.003,o=.010,glow=[([(.014,1.180),(.014,1.112)],.004)])],2400,tex=300)
    bp=lambda q:np.minimum(rbx(q,(0,1.300,-.180),(.078,.100,.030),.012),rbx(q,(0,1.300,-.212),(.056,.074,.006),.004));pack(k,'bpack',bp,(-.10,1.18,-.23),(.10,1.42,-.12),[(None,'c1'),(lambda P,N:P[...,2]<-.2125,'c0')]+[((lambda P,N,i=i:(np.abs(P[...,1]-(1.355-i*.035))<.005)*(np.abs(P[...,0])<.040-i*.006)*(P[...,2]<-.214)),('glow','acc')[i%2],1) for i in range(4)],900,192)
    plates(k,'sho','ual',[dict(a=80,poly=[(-52,-.085),(52,-.085),(58,.0),(40,.075),(0,.092),(-40,.075),(-58,.0)],g=.006,th=.010,c='c2',trim='c0',tw=.005,flare=.006,fy=(0,.09),glow=[([(0,-.03),(0,.070)],.005)])],900,tex=192)
    plates(k,'term','fal',[dict(full=(.030,.205),g=.001,th=.009,c='c1',b=.003,cut=[([(-179,.060),(179,.060)],.003)]),dict(a=40,poly=rect(38,.042,.192,.012),g=.012,th=.016,c='c2',trim='c3',tw=.004,**{'in':[(rect(28,.056,.178,.004),'c0')]},glow=[([(-24,.075),(24,.075)],.006),([(-24,.092),(12,.092)],.004,'acc'),([(-24,.106),(18,.106)],.004,'acc'),([(-24,.120),(4,.120)],.004,'acc'),([(-24,.150),(24,.150)],.022)])],1700,tex=256,mir=False)
    plates(k,'brace','fal',[dict(full=(.045,.080),g=.001,th=.009,c='c2',b=.003,glow=[([(-179,.0625),(179,.0625)],.005)]),dict(a=70,poly=rect(26,.085,.190,.01),g=.001,th=.008,c='c1',trim='c2',tw=.004)],700,tex=128,mir='R')
    plates(k,'greave','shl',[dict(a=6,poly=[(-54,.060),(0,.015),(54,.060),(48,.330),(0,.350),(-48,.330)],g=.003,th=.009,c='c1',trim='c2',tw=.005,ridge=.007,rw=.07,glow=[([(0,.050),(0,.330)],.005)])],900,tex=192)
    plates(k,'hipL','thl',[dict(a=75,poly=[(-62,-.055),(62,-.055),(66,.165),(30,.195),(-66,.150)],g=.010,th=.005,c='c1',trim=None,flare=.012,fy=(0,.19),glow=[([(-62,.140),(30,.183),(62,.153)],.004)])],700,tex=160,kd='cloth',mir=False)
    plates(k,'hol','thl',[dict(a=88,poly=rect(30,.140,.270,.012),g=.004,th=.024,b=.006,c='c2',trim='c0',tw=.005,glow=[([(-14,.165),(14,.165)],.007,'acc')]),dict(full=(.185,.205),g=.0,th=.006,c='c0')],700,tex=160,mir='R')
    plates(k,'line','thl',[dict(a=66,poly=rect(5,.03,.36,.004),g=.0,th=.005,c='glow')],200,tex=48);XP[-1]['paint']=glowm('#'+k['glow'])
    return BASE+['hood','cargoL','cargoR','armor']
def k_tetsu(k):
    n=3.0;N=lambda q,a,b,c=-.006:((np.abs(q[...,0])/a)**n+(np.abs(q[...,2]-c)/b)**n)**(1/n)
    def hl(q):
        y=q[...,1];u=ss(1.780,1.872,y);a=lerp(.112,.060,u)-.016*ss(1.66,1.56,y);b=lerp(.134,.080,u)-.004*ss(1.66,1.56,y);return np.maximum((N(q,1,1)*0+N(q,a[...,None][...,0],b)-1)*.115,np.maximum(1.555-y,y-1.866))
    sl=lambda q:np.minimum(np.maximum(np.abs(q[...,1]-1.722)-.0145,np.abs(q[...,0])-.084),np.maximum(np.abs(q[...,0])-.0125,np.maximum(q[...,1]-1.725,1.600-q[...,1])));vt=lambda q:np.min([np.maximum(np.abs(q[...,1]-y)-.0042,np.maximum(.026-np.abs(q[...,0]),np.abs(q[...,0])-.062)) for y in(1.605,1.628,1.651)],0)
    f0=lambda q:smax(hl(q),-np.maximum(np.minimum(sl(q),vt(q)),np.maximum(.05-q[...,2],-(hl(q)+.016))),.0015)
    bw=lambda q:np.maximum(np.abs(hl(q)-.008)-.006,np.maximum(np.maximum(1.742+.0*q[...,0]-q[...,1],q[...,1]-1.800+.45*np.abs(q[...,0])),-q[...,2]-.01));cr=lambda q:ex(psdf(q[...,2],q[...,1],[(.128,1.800),(.105,1.860),(.020,1.912),(-.075,1.895),(-.128,1.820),(-.120,1.780),(.10,1.76)]),q[...,0],.0125,.004)
    ck=lambda q:np.maximum(np.abs(hl(q)-.006)-.005,psdf(q[...,2],q[...,1],[(-.075,1.590),(.035,1.600),(.060,1.690),(.018,1.745),(-.070,1.725)]));bt=lambda q:cyl(ab(q),(.122,1.722,-.030),0,.018,.012,.003)
    G=[f0,bw,cr,ck,bt]
    sol(k,'helm',lambda q:np.min([f(q) for f in G],0),(-.145,1.545,-.155),(.145,1.925,.155),.0026,5200,[(None,'c2'),(near(ck),'c1'),(near(bw),'acc'),(near(cr),'acc'),(near(bt),'c3'),(lambda P,N:(np.minimum(sl(P),vt(P))<.0005)*(hl(P)<-.003)*(P[...,2]>.05),'c0'),(lambda P,N:(np.abs(P[...,1]-1.722)<.0095)*(np.abs(P[...,0])<.076)*(np.abs(P[...,0])>.018)*(hl(P)<-.010)*(P[...,2]>.05),'glow',1),(lambda P,N:(np.abs(P[...,0])<.006)*(P[...,1]<1.70)*(hl(P)<-.010)*(P[...,2]>.05),'glow',1),(lambda P,N:(f0(P)<.001)*(np.abs(P[...,1]-1.575)<.004),'c3'),(lambda P,N:(bw(P)<.001)*(np.abs(P[...,1]-1.750)<.003),'c3')],tex=440)
    plates(k,'chest','front',[dict(poly=[(0,1.458),(.060,1.455),(.142,1.425),(.138,1.300),(.075,1.222),(0,1.215)],g=.004,th=.022,b=.006,c='c2',trim='c3',tw=.007,ridge=.008,rw=.12,o=.010,glow=[([(.112,1.395),(.052,1.245)],.006)],cut=[([(.028,1.24),(.028,1.30)],.004)]),dict(poly=[(0,1.432),(.072,1.422),(.052,1.338),(0,1.330)],g=.026,th=.008,c='acc',trim='c3',tw=.004,ridge=.008,rw=.12,o=.010)]+[dict(poly=[(0,1.206-i*.044),(.092-i*.008,1.210-i*.044),(.086-i*.008,1.174-i*.044),(0,1.168-i*.044)],g=.002,th=.013,b=.004,c='c1',trim='c2',tw=.004,o=.010) for i in range(3)],3000,s=.0028,tex=330)
    gg=lambda q:band(q,.128,.122,1.455,1.545,.014,None,.004,.004);sol(k,'gorget',lambda q:smax(gg(q),q[...,1]-1.545+.5*np.maximum(q[...,2],0),.003),(-.15,1.44,-.15),(.15,1.56,.15),.0028,900,[(None,'c1'),(lambda P,N:(P[...,1]>1.535-.5*np.maximum(P[...,2],0)),'c3')],tex=160,wt=one(1),low=False)
    bp=lambda q:np.minimum(np.minimum(rbx(q,(0,1.290,-.180),(.125,.125,.036),.016),rbx(q,(0,1.290,-.214),(.090,.090,.010),.006)),np.minimum(cone(ab(q),(.075,1.400,-.190),(.080,1.480,-.215),.022,.022),torus(ab(q),(.080,1.478,-.214),.020,.006,1)));pack(k,'bpack',bp,(-.14,1.15,-.25),(.14,1.52,-.12),[(None,'c2'),(lambda P,N:P[...,2]<-.2185,'c1'),(lambda P,N:P[...,1]>1.408,'c0'),(lambda P,N:P[...,1]>1.468,'c3'),(lambda P,N:(P[...,2]<-.2185)*(np.abs((P[...,1]-1.29)%.036-.018)<.004)*(np.abs(P[...,0])<.06),'c0')],1500,256)
    T3=lambda s:[dict(a=80,poly=rect(76*s,.020,.115,.014),g=.008,th=.010,c='c2',trim='c3',flare=.018,fy=(.02,.115)),dict(a=80,poly=rect(80*s,-.045,.045,.014),g=.020,th=.010,c='acc',trim='c3',flare=.018,fy=(-.045,.045)),dict(a=80,poly=rect(84*s,-.150,-.022,.016),g=.033,th=.012,c='c2',trim='c3',flare=.018,fy=(-.1,-.022),glow=[([(-56,-.048),(56,-.048)],.006)])]
    gd=lambda q:ex(psdf(q[...,2],q[...,1],[(-.085,1.470),(.080,1.470),(.074,1.590),(.020,1.640),(-.070,1.600)]),q[...,0]-.165-.35*(q[...,1]-1.47),.008,.003)
    plates(k,'shoR','ual',T3(1.),2300,s=.003,tex=300,mir='R',extra=(gd,lambda kk:_edge(k,kk,gd,'c2','c3',lambda P:(np.abs(P[...,1]-1.588)<.0035)*(np.abs(P[...,2])<.062))))
    q=XP[-1];q['lo']=(q['lo'][0],q['lo'][1],q['lo'][2]);q['hi']=(-.12,1.66,q['hi'][2])
    plates(k,'shoL','ual',[dict(a=80,poly=rect(66,-.100,.060,.014),g=.008,th=.012,c='c1',trim='c2',flare=.014,fy=(-.05,.06))],700,tex=192,mir=False)
    plates(k,'gaunt','fal',[dict(full=(.028,.205),g=.004,th=.012,b=.003,c='c1',flare=.012,fy=(.205,.028)),dict(full=(.022,.040),g=.014,th=.014,b=.005,c='c3'),dict(full=(.196,.212),g=.003,th=.016,b=.005,c='c3')],1100,tex=192)
    plates(k,'gR','fal',[dict(a=55,poly=rect(60,.045,.190,.014),g=.018,th=.012,c='c2',trim='c3',flare=.012,fy=(.19,.045)),dict(a=55,poly=rect(17,.055,.182,.006),g=.030,th=.009,c='acc',flare=.012,fy=(.19,.045),glow=[([(0,.075),(0,.165)],.007)])],1000,tex=192,mir='R')
    plates(k,'gL','fal',[dict(full=(.082,.090),g=.016,th=.004,c='glow'),dict(full=(.140,.148),g=.014,th=.004,c='glow')]+[dict(a=a,poly=rect(5,.055,.185,.003),g=.016,th=.010,c='c3') for a in(5,33,61,89)],900,tex=128,mir=False)
    bt_=[dict(poly=[(0,1.068),(.152,1.068),(.152,1.014),(0,1.014)],g=.002,th=.013,b=.004,c='c0',o=.006,glow=[([(-.024,1.042),(.024,1.042)],.012)])];plates(k,'beltf','front',bt_,400,tex=112,wt=one(0));plates(k,'beltb','back',[dict(bt_[0],glow=[])],400,tex=96,wt=one(0))
    plates(k,'tas','thl',[dict(a=-14,poly=[(-34,-.040),(34,-.040),(40,.115),(0,.150),(-40,.115)],g=.022,th=.009,c='acc',trim='c3',tw=.005,flare=.014,fy=(-.04,.15)),dict(a=70,poly=[(-52,-.050),(52,-.050),(60,.120),(0,.165),(-60,.120)],g=.014,th=.010,c='c2',trim='c3',tw=.005,flare=.016,fy=(-.05,.165)),dict(a=158,poly=[(-42,-.030),(42,-.030),(46,.100),(-46,.100)],g=.010,th=.008,c='c1',trim='c3',tw=.004,flare=.012,fy=(-.03,.1)),dict(a=18,poly=rect(70,.190,.345,.018),g=.004,th=.010,c='c1',trim='c2',tw=.005)],2400,s=.003,tex=300)
    plates(k,'greave','shl',[dict(a=4,poly=[(-52,-.012),(-32,-.050),(0,-.078),(32,-.050),(52,-.012),(40,.045),(0,.070),(-40,.045)],g=.016,th=.014,b=.005,c='c2',trim='c3',ridge=.012,rw=.07),dict(full=(.060,.372),g=.005,th=.011,b=.003,c='c2',flare=.012,fy=(.24,.372)),dict(full=(.356,.376),g=.016,th=.011,b=.004,c='c3'),dict(a=4,poly=rect(17,.095,.330,.010),g=.015,th=.012,c='acc',trim='c3',tw=.004,ridge=.006,rw=.03,glow=[([(0,.150),(0,.290)],.008)])],2300,s=.003,tex=300)
    return BASE+HEAD+['collar','armor','buckle','cargoL','cargoR','hem']
def _edge(k,kk,f,c,c2,g=None):
    P=kk['P'];t=np.concatenate([shade(col(k,c),kk['N'],kk['ao']),np.zeros(kk['shape']+(1,))],-1);
    if g is not None:m=g(P)*1.;t[...,:3]=over(t[...,:3],m,col(k,'glow'));t[...,3]=m
    return t
def k_sajin(k):
    gg=lambda q:np.minimum(np.minimum(ex(np.hypot(ab(q)[...,0]-.036,(q[...,1]-1.708))-.030,(q[...,2]-.126)+.45*np.maximum(np.abs(q[...,0])-.01,0),.013,.004),np.maximum(band(q,.086,.128,1.696,1.722,.008,88,0,.002),.045-np.abs(q[...,0]))),cone(q,(-.012,1.712,.134),(.012,1.712,.134),.006,.006))
    ln_=lambda P:np.hypot(np.abs(P[...,0])-.036,P[...,1]-1.708)<.0225
    sol(k,'gog',gg,(-.10,1.665,-.01),(.10,1.75,.155),.002,1500,[(None,'c0'),(lambda P,N:(np.abs(np.hypot(np.abs(P[...,0])-.036,P[...,1]-1.708)-.026)<.0028)*(N[...,2]>.5),'c3'),(lambda P,N:ln_(P)*(N[...,2]>.6),'glow',1),(lambda P,N:ln_(P)*(N[...,2]>.6)*(np.abs(np.abs(P[...,0])-.036+(P[...,1]-1.714)*.8)<.004),'#fff6e0',1)],tex=256)
    def clo(q):
        y=q[...,1];x=q[...,0];w=.0022*np.sin(y*170+np.abs(x)*60)+.0012*np.sin(y*90-x*70);b=lerp(.112,.129,ss(1.57,1.66,y))-.030*ss(1.60,1.56,y);bd=.0045*ss(.019,.014,np.abs(y-1.628+.16*x));return np.maximum(np.abs((ellz(q,.080,b)-1)*.085-w-bd*.5)-.004-bd*.5,np.maximum(np.maximum(1.556-y,y-1.690+.55*np.maximum(np.abs(x)-.02,0)),-q[...,2]+.012))
    def cpt(kk):
        P=kk['P'];y=P[...,1];x=P[...,0];s=np.sin(y*170+np.abs(x)*60);t=np.ones(kk['shape']+(3,))*col(k,'c2');t=over(t,ss(.35,.95,-s)*.4,col(k,'c1'));b=ss(.0175,.0165,np.abs(y-1.628+.16*x));t=over(t,b*1.,col(k,'c3'));t=over(t,ss(.003,.0015,np.abs(np.abs(y-1.628+.16*x)-.0172))*.7,col(k,'c1')*.7);return t*(1-.5*kk['ao'])[...,None]*(.80+.25*ss(-.4,.6,kk['N'][...,1]+.4*kk['N'][...,2]))[...,None]
    sol(k,'mouth',clo,(-.095,1.55,.01),(.095,1.70,.155),.0024,900,[(None,cpt)],kd='cloth',tex=224)
    def wrp(a,b,seed):
        def f(kk):
            n,m=kk['shape'];y,x=np.mgrid[:n,:m];g=.5+.5*np.sin(x/m*2*np.pi*4+y*.05+seed);h=gaussian_filter(np.random.default_rng(seed).normal(size=(n,m)),(9,2),mode='wrap');h/=h.std();t=np.ones((n,m,3))*col(k,a);t=over(t,ss(.55,1,1-g)*.55,col(k,b));return np.clip(t*(1+.05*h)[...,None],0,1)
        return f
    fo=lambda s:(lambda x,th:.0055*np.sin(th*4+x*13+s)+.0035*np.sin(th*7-x*29+s*2))
    for i,(r,y,z,w,c,d,tl) in enumerate(((.086,1.560,.022,.026,'c2','c1',.010),(.108,1.520,.022,.031,'c3','c2',-.014),(.130,1.476,.016,.029,'c2','c1',.012))):
        th=np.linspace(0,2*np.pi,17);tubep('sc%d'%i,[(r*np.sin(t),y-.026*np.cos(t)+tl*np.sin(t),z+(r*1.02 if np.cos(t)>0 else r*.92)*np.cos(t)) for t in th],w,wrp(c,d,i+3),wt=one(1),n=260,m=64,lo=(44,12),h=fo(i))
    pc=dict(o=.010);W=[dict(m=0,poly=[(-.150,1.330-i*.058),(.128,1.402-i*.058),(.128,1.356-i*.058),(-.146,1.278-i*.058)],g=.001+.0045*(3-i),th=.006,b=.002,c=('c3','c2')[i%2],o=.010,ln=[([(-.150,1.318-i*.058),(.128,1.391-i*.058)],.0018,'c1')]) for i in range(4)]
    plates(k,'wrap','front',W+[dict(m=0,poly=[(.060,1.452),(.098,1.440),(-.118,1.070),(-.142,1.100)],g=.020,th=.007,c='c0',o=.010,ln=[([(.075,1.445),(-.130,1.087)],.0016,'c1')])],1500,tex=300,kd='cloth')
    plates(k,'chest','front',[dict(m=0,poly=[(-.098,1.440),(.078,1.452),(.092,1.340),(.018,1.245),(-.088,1.285)],g=.016,th=.013,b=.004,c='acc',trim='c0',tw=.006,o=.010),dict(poly=[(0,1.392),(.024,1.358),(0,1.310)],g=.028,th=.008,c='c3',trim='c2',tw=.004,o=.010,glow=[([(0,1.368),(0,1.346)],.012)])],1100,tex=224)
    plates(k,'sho','ual',[dict(a=80,poly=rect(68,.012,.090,.012),g=.006,th=.008,c='acc',trim='c0',flare=.014,fy=(.012,.09)),dict(a=80,poly=rect(72,-.040,.032,.012),g=.015,th=.008,c='c1',trim='c0',flare=.014,fy=(-.04,.032)),dict(a=80,poly=rect(76,-.135,-.018,.014),g=.024,th=.009,c='acc',trim='c0',flare=.014,fy=(-.1,-.018),ln=[([(-50,-.040),(50,-.040)],.003,'c2')])],1500,tex=224,mir='R')
    R_=lambda v,i,n:dict(full=(v,v+.021),g=.0015*(i%2),th=.010,b=.0045,c=('c2','c3')[i%2])
    plates(k,'awrap','fal',[R_(.048+i*.0215,i,7) for i in range(7)],1500,tex=224,kd='cloth');_tilt(XP[-1],'fal',.16)
    plates(k,'aband','ual',[dict(full=(.185,.205),g=.0,th=.009,b=.003,c='c0')],260,tex=64,kd='leather',wt=(one(3),one(5)))
    plates(k,'lwrap','shl',[R_(.130+i*.0225,i,8) for i in range(8)],1500,tex=224,kd='cloth');_tilt(XP[-1],'shl',.14)
    plates(k,'knee','shl',[dict(a=4,poly=[(-46,-.010),(-34,-.052),(34,-.052),(46,-.010),(34,.040),(0,.066),(-34,.040)],g=.006,th=.012,c='acc',trim='c0',ridge=.008,rw=.07)],500,tex=128)
    pou=[(.36,.034,.040,.022,'c1'),(.78,.036,.050,.026,'c2'),(-.42,.034,.042,.022,'c1'),(-.90,.038,.055,.028,'c2'),(2.6,.040,.045,.009,'c1'),(-2.35,.030,.050,.009,'c1')]
    def P2(i):a,w,h,d,c=pou[i];Rr=rot(0,a,0);return PV_at(a),Rr,w,h,d
    B1=lambda i:(lambda q:(lambda c,R,w,h,d:np.minimum(rbx(q,c+R@V(0,-h,d*.6),(w,h,d),.010,R),rbx(q,c+R@V(0,-h*.45,d*.6),(w+.003,h*.52,d+.004),.008,R)))(*P2(i)))
    BB=[B1(i) for i in range(6)];cn=lambda q:cone(q,(.045,.985,-.165),(.135,.962,-.140),.032,.032);bl=lambda q:np.minimum(_ring(q,1.030,.024,.010),_ring(q,1.000,.012,.016,.10))
    cols=[(None,'c0')]+[((lambda P,N,i=i:BB[i](P)<.0012),pou[i][4]) for i in range(6)]
    def flap(P,N):
        o=0
        for i in range(6):c,R,w,h,d=P2(i);u=(P-c)@R;o=np.maximum(o,(np.abs(u[...,0])<w+.006)*(u[...,1]>-h*.97)*(u[...,1]<.02)*(BB[i](P)<.0012))
        return o
    def stud(P,N):
        o=0
        for i in range(6):c,R,w,h,d=P2(i);u=(P-c)@R;o=np.maximum(o,(np.hypot(u[...,0],u[...,1]+h*.78)<.0075)*(BB[i](P)<.0012)*(u[...,2]>d))
        return o
    sol(k,'pou',lambda q:np.min([f(q) for f in BB]+[cn(q),bl(q)],0),(-.23,.88,-.23),(.23,1.07,.21),.0032,3200,cols+[(flap,'c0'),(stud,'c3'),(near(cn),'c3'),(lambda P,N:(cn(P)<.0012)*(P[...,0]>.13),'c0')],bone=0,tex=330,kd='leather')
    return BASE+['mask','gaiter','collar','armor','buckle','cargoL']
def _tilt(q,seg,a): # 巻いた布を、少し斜めにする
    A,w,e1,e2,L=frame(seg);f=q['f'];pa=q['paint'];g=lambda p:p+w*((((p-A)@e1)*a+((p-A)@e2)*a*.6)[...,None]);q['f']=lambda p:f(g(p));q['paint']=lambda kk:pa(dict(kk,P=g(kk['P'])))
def PV_at(a):
    from p1 import PV;return PV.at(np.array(a),np.array(1.015),np.array(.012))
def _ring(q,y,h,th,tilt=0):
    from p1 import PV;f=PV.f(np.clip(q[...,1],.9,1.055));r=np.hypot(q[...,0]/f[...,0],q[...,2]/np.where(q[...,2]>0,f[...,1],f[...,2]))**1.;return ex(np.abs(q[...,1]-y-tilt*q[...,0])-h/2,(r-1)*.125-.004-th/2,th/2,.003)
def k_shinku(k):
    W_='c3'
    dm=lambda q:np.maximum(smax(ell(q,(0,1.738,-.012),(.102,.134,.120)),-np.maximum(1.775-.55*np.abs(q[...,0])*0-q[...,1],.030-q[...,2]),.004),1.590-q[...,1]);kab=lambda q:np.maximum(np.abs(ell(q,(0,1.735,-.010),(.106,.142,.134)))-.004,np.maximum(np.maximum(1.772+1.0*np.abs(q[...,0])-q[...,1]-.0*q[...,2],-q[...,2]+.012),q[...,1]-1.874))
    ck=lambda q:np.maximum(np.abs(ell(q,(0,1.700,-.004),(.094,.150,.130)))-.0045,np.maximum(psdf(np.abs(q[...,0]),q[...,1],[(.066,1.735),(.110,1.745),(.110,1.640),(.040,1.560),(.034,1.588),(.062,1.660)]),-q[...,2]-.01))
    a=ab;B1=lambda q:tri(a(q),(.074,1.775,.075),(.108,1.735,-.030),(.158,1.965,-.205),.0085);B2=lambda q:tri(a(q),(.090,1.700,.040),(.108,1.655,-.060),(.146,1.765,-.200),.0075);B3=lambda q:tri(a(q),(.060,1.830,.040),(.082,1.800,-.040),(.092,1.945,-.130),.006)
    E1=lambda q:np.minimum(cone(a(q),(.074,1.777,.077),(.158,1.965,-.205),.0050,.0016),cone(a(q),(.060,1.832,.042),(.092,1.945,-.130),.0038,.0012));E2=lambda q:np.minimum(cone(a(q),(.100,1.722,.030),(.146,1.765,-.200),.0030,.0012),np.maximum(np.abs(ell(q,(0,1.735,-.010),(.1085,.1445,.1365)))-.004,np.maximum(np.abs(q[...,0])-.0042,np.maximum(.02-q[...,2],1.80-q[...,1]))))
    ed=lambda q:np.maximum(np.abs(ell(q,(0,1.735,-.010),(.1085,.1445,.1365)))-.004,np.maximum(np.abs(1.780+1.0*np.abs(q[...,0])-q[...,1])-.0045,-q[...,2]+.02));gm=lambda q:(lambda u:(np.abs(u[...,0])/.013+np.abs(u[...,1])/.024+np.abs(u[...,2])/.012-1)*.008)((q-V(0,1.806,.122))@rot(-.35,0,0))
    G=[dm,kab,ck,B1,B2,B3,E1,E2,ed,gm]
    sol(k,'helm',lambda q:np.min([f(q) for f in G],0),(-.170,1.55,-.215),(.170,1.98,.150),.0025,6200,[(None,'c1'),(near(kab),'c2'),(near(ck),'c2'),(near(B1),'c2'),(near(B2),'c1'),(near(B3),'c1'),(near(E1),'acc'),(near(E2),'acc'),(near(ed),'acc'),(lambda P,N:(ck(P)<.001)*(np.abs(psdf(np.abs(P[...,0]),P[...,1],[(.066,1.735),(.110,1.745),(.110,1.640),(.040,1.560),(.034,1.588),(.062,1.660)]))<.006)*(np.abs(P[...,0])<.075),'acc'),(near(gm,.001),'glow',1),(lambda P,N:(B2(P)<.001)*(E2(P)>.004)*(E2(P)<.008),'glow',1)],tex=480)
    oc=lambda x,y,r:np.maximum(np.maximum(np.abs(x),np.abs(y)),(np.abs(x)+np.abs(y))*.7071)-r
    core=lambda q:np.minimum(ex(np.abs(oc(q[...,0],q[...,1]-1.345,.050))-.007,q[...,2]-.184,.014,.003),np.minimum(ex(oc(q[...,0],q[...,1]-1.345,.046),q[...,2]-.176,.012,.002),(np.abs(q[...,0])/.030+np.abs(q[...,1]-1.345)/.030+np.abs(q[...,2]-.186)/.016-1)*.011))
    def cp(kk):
        P=kk['P'];t=np.concatenate([shade(col(k,'acc'),kk['N'],kk['ao'],.8),np.zeros(kk['shape']+(1,))],-1);o=oc(P[...,0],P[...,1]-1.345,.0);m=(o<.0425)*1.;e=np.abs(P[...,0])+np.abs(P[...,1]-1.345);t[...,:3]=over(t[...,:3],m,lerp(col(k,'glow'),col(k,'glow')*.35,ss(.012,.042,o)[...,None]));t[...,3]=m*ss(.044,.02,o);t[...,:3]=over(t[...,:3],(e<.027)*m,lerp(col(k,'glow'),np.ones(3),.75));t[...,3]=np.maximum(t[...,3],(e<.027)*m);t[...,:3]=over(t[...,:3],(np.abs(o-.0445)<.0015)*1.,col(k,'c0'));return t
    plates(k,'chest','front',[dict(poly=[(0,1.412),(.040,1.450),(.138,1.462),(.140,1.330),(.090,1.225),(0,1.130)],g=.004,th=.018,b=.005,c='c1',trim=None,ridge=.010,rw=.12,o=.010,ln=[([(.048,1.385),(.118,1.445)],.0075,'acc'),([(.054,1.318),(.112,1.300),(.060,1.215),(0,1.152)],.0075,'acc'),([(.120,1.400),(.122,1.325)],.004,'c2')],cut=[([(.075,1.36),(.115,1.375)],.004)]),dict(poly=[(0,1.118),(.040,1.150),(.030,1.060),(0,1.010)],g=.002,th=.012,c='c3',trim='c2',tw=.003,ridge=.008,rw=.04,o=.012,glow=[([(0,1.100),(0,1.050)],.009)])],3000,tex=340,extra=(core,cp))
    WG=lambda q:np.min([tri(q,(.110,1.470,.100),(.205,1.470,.120),(.352,1.560,.010),.012),tri(q,(.120,1.480,-.100),(.200,1.470,-.120),(.352,1.560,.010),.012),tri(q,(.110,1.470,.100),(.120,1.480,-.100),(.352,1.560,.010),.014),tri(q,(.205,1.450,.115),(.300,1.440,.020),(.268,1.330,.085),.008),tri(q,(.205,1.450,-.115),(.300,1.440,.0),(.268,1.330,-.085),.008),tri(q,(.200,1.466,.122),(.200,1.466,-.122),(.330,1.430,.0),.012)],0);we=lambda q:np.min([cone(q,a_,(.352,1.560,.010),.0052,.0018) for a_ in((.205,1.472,.121),(.200,1.472,-.121),(.112,1.474,.100))]+[cone(q,(.205,1.450,.118),(.268,1.330,.087),.004,.0014),cone(q,(.300,1.440,.022),(.268,1.330,.087),.004,.0014)],0)
    sol(k,'wing',lambda q:np.minimum(WG(q),we(q)),(.095,1.315,-.14),(.365,1.575,.14),.0027,2200,[(None,'c1'),(lambda P,N:P[...,1]<1.44,'c2'),(near(we),'acc')],bone=1,tex=280,mir=True,wt=(SHO(1),SHO(-1)))
    plates(k,'gaunt','fal',[dict(full=(.030,.205),g=.002,th=.009,b=.003,c='c1'),dict(a=60,poly=[(-40,.050),(0,-.020),(40,.050),(34,.190),(0,.218),(-34,.190)],g=.010,th=.012,c='c2',trim='c1',tw=.004,ridge=.012,rw=.05,ln=[([(0,.000),(0,.205)],.004,'acc')]),dict(full=(.186,.200),g=.011,th=.005,c='glow')],1700,tex=224)
    plates(k,'armr','ual',[dict(a=78,poly=rect(44,.070,.215,.016),g=.003,th=.010,c='c1',trim='c2',tw=.005,glow=[([(-30,.180),(30,.180)],.006)],ln=[([(0,.085),(0,.165)],.004,'acc')])],600,tex=160,wt=(one(3),one(5)))
    plates(k,'thigh','thl',[dict(a=22,poly=[(-60,.040),(0,-.005),(60,.040),(54,.300),(0,.340),(-54,.300)],g=.005,th=.010,c='c1',trim='c2',tw=.006,ridge=.008,rw=.08,ln=[([(0,.030),(0,.315)],.0045,'acc')]),dict(a=84,poly=rect(22,.05,.26,.012),g=.004,th=.014,c='c2',trim=None)],1300,tex=240)
    plates(k,'greave','shl',[dict(full=(.060,.360),g=.003,th=.009,b=.003,c='c1',flare=.008,fy=(.25,.36)),dict(a=4,poly=[(-48,.000),(-30,-.045),(0,-.075),(30,-.045),(48,.0),(30,.055),(0,.080),(-30,.055)],g=.012,th=.013,b=.004,c='c2',trim='acc',tw=.0045,ridge=.012,rw=.06),dict(a=4,poly=[(-30,.090),(0,.105),(30,.090),(24,.335),(0,.355),(-24,.335)],g=.012,th=.010,c='c2',ridge=.010,rw=.05,ln=[([(0,.115),(0,.345)],.005,'acc')])],2200,tex=300)
    def cl(q):y=q[...,1];u=ss(1.45,1.68,y);A=lerp(.108,.172,u);B=lerp(.100,.150,u);t=np.abs(np.arctan2(q[...,0]/A,(q[...,2]+.018)/B));return ex(np.maximum(np.maximum(1.448-y,y-1.668+.10*np.abs(np.sin(t*1.0))-.0),(1.02-t)*.13),(np.hypot(q[...,0]/A,(q[...,2]+.018)/B)-1)*.12,.005,.002)
    sol(k,'coll',cl,(-.20,1.43,-.20),(.20,1.70,.12),.0028,1500,[(None,'#b4162c'),(lambda P,N:(N@V(0,0,1)*np.sign(P[...,2]+.02)*0+(N[...,0]*P[...,0]+N[...,2]*(P[...,2]+.018))<0),'#7c0c1e'),(lambda P,N:ss(.007,.005,-cl(P)*0+np.minimum(np.abs(P[...,1]-1.668+.10*np.abs(np.sin(np.abs(np.arctan2(P[...,0]/.172,(P[...,2]+.018)/.150))))),9)),'acc')],kd='cloth',bone=1,tex=280)
    return BASE+['hood','collar','armor','buckle','cargoL','cargoR','gaiter']
# ---- 上着と裾の絵。上が縦0、裾が縦619 ----
def cloth(k,f,g):
    s=(620,900);y=np.linspace(0,1,620)[:,None]*np.ones(900);x=np.ones((620,1))*np.arange(900)[None];w=np.sin(x/900*61+y*3)*.5+np.sin(x/900*37-y*2)*.5;t=np.concatenate([f(s,x,y),np.zeros(s+(1,))],-1) if f(s,x,y).shape[-1]==3 else f(s,x,y);u=g(s,x,y);u=np.concatenate([u,np.zeros(s+(1,))],-1) if u.shape[-1]==3 else u;t[...,:3]*=(1+.13*np.clip(w,-1,1)*ss(.02,.5,y))[...,None];u[...,:3]*=(1+.09*w*ss(.02,.5,y))[...,None];return np.clip(t,0,1),np.clip(u,0,1)
grd=lambda y,*L:np.stack([np.interp(y,[a for a,_ in L],[c[i] for _,c in L]) for i in range(3)],-1)
def coat(id_,k):
    of=OF.get(id_,id_);c=lambda h:col(k,h);rec=lambda t,m,h:over(t,np.asarray(m,float),c(h))
    if of=='k_ame':
        def f(s,x,y):
            t=grd(y,(0,c('c1')),(1,c('c1')*1.12))
            for q in(112,335,565,788):t=rec(t,stroke(s,[(q,0),(q,620)],6),'c0');t=rec(t,stroke(s,[(q+6,0),(q+6,620)],1.5)*.5,'c2')
            t=np.concatenate([t,np.zeros(s+(1,))],-1);o=t[...,:3]
            for yy,w in((556,11),(530,4.5)):o=rec(o,stroke(s,[(0,yy),(900,yy)],w),'c3')
            for xx in(9,891):o=rec(o,stroke(s,[(xx,0),(xx,620)],20),'c3')
            o=rec(o,poly(s,[(366,190),(534,190),(534,292),(450,350),(366,292)]),'c2');o=rec(o,poly(s,[(378,201),(522,201),(522,286),(450,337),(378,286)]),'c1');o=rec(o,poly(s,[(414,220),(486,220),(450,308)]),'c3');t[...,:3]=o
            for xx in(56,844):t=em(t,stroke(s,[(xx,400),(xx,505)],9),c('glow'))
            return t
        return cloth(k,f,lambda s,x,y:grd(y,(0,c('c0')),(.6,c('c1')*.8),(1,lerp(c('c1'),c('glow'),.45))))
    if of=='k_sajin':
        def f(s,x,y):
            t=grd(y,(0,c('c3')),(.42,c('c3')*.96),(.50,c('c2')),(1,c('c1')*1.12));r=np.random.default_rng(5);z=y*620-(250+60*np.abs((x/900*4)%1-.5)*2);t=over(grd(y,(0,c('c2')*.97),(1,c('c1')*1.1)),ss(6,-6,z),c('c3'))
            for i in range(60):a,b=r.uniform(0,860),r.uniform(20,600);t=over(t,stroke(s,[(a,b),(a+r.uniform(30,150),b+r.uniform(-4,4))],2)*.35,c(('c1','c3')[i%2]))
            t=rec(t,stroke(s,[(0,400),(900,400)],20),'c0');t=rec(t,stroke(s,[(0,376),(900,376)],6),'c0');t=rec(t,stroke(s,[(0,424),(900,424)],7),'c3')
            for i in range(20):a=i*46-8;t=rec(t,poly(s,[(a,440),(a+46,440),(a+23,482)]),'c0');t=rec(t,poly(s,[(a+15,446),(a+31,446),(a+23,460)]),'c2')
            for a,b,w in((150,180,86),(640,262,100)):
                t=rec(t,poly(s,[(a,b),(a+w,b),(a+w,b+w*.85),(a,b+w*.85)]),'c1')
                for i in range(9):
                    for p,q in(((a+4+i*w/9,b+5),(a+4+i*w/9+w/16,b+5)),((a+4+i*w/9,b+w*.85-5),(a+4+i*w/9+w/16,b+w*.85-5))):t=rec(t,stroke(s,[p,q],2.4),'c3')
            return t
        return cloth(k,f,lambda s,x,y:grd(y,(0,c('c0')*1.4),(1,c('c1')*.8)))
    if of=='k_shinku':
        def f(s,x,y):
            t=grd(y,(0,c('#7c0c1e')),(.5,c('#b4162c')),(1,c('#e0283c')))
            for q in(175,400,580,755):t=rec(t,stroke(s,[(q,0),(q,620)],12)*.35,'#4a0612')
            X=lambda L:[(450+a*1.55,b*1.21) for a,b in L]
            t=rec(t,poly(s,X([(0,120),(46,192),(0,330),(-46,192)])),'c3');t=rec(t,poly(s,X([(0,146),(31,194),(0,296),(-31,194)])),'#b4162c');t=rec(t,poly(s,X([(0,176),(13,196),(0,250),(-13,196)])),'c3')
            for d in(-1,1):
                for L in([(60,170),(190,110),(110,230)],[(52,240),(150,230),(76,300)],[(44,310),(96,312),(54,372)]):t=rec(t,poly(s,X([(d*a,b) for a,b in L])),'#14101a')
            for q in(8,892):t=rec(t,stroke(s,[(q,0),(q,620)],18),'c3')
            t=rec(t,stroke(s,[(0,560),(900,560)],4)*.8,'c3');return t
        return cloth(k,f,lambda s,x,y:grd(y,(0,c('#1a070c')),(.55,c('#4a0c18')),(1,c('#8a1426'))))
    if of=='k_tetsu':
        def f(s,x,y):
            t=np.ones(s+(3,))*c('c0')*1.1;m=(x>225)&(x<450);t=over(t,m*1.,c('acc'));t=over(t,((x>450)&(x<675))*1.,c('c1'));t=rec(t,stroke(s,[(0,585),(900,585)],10),'c3')
            for q in(12,213,237,438,462,663,687,888):t=rec(t,stroke(s,[(q,0),(q,620)],3)*.6,'c3')
            for q in(337,562):t=rec(t,poly(s,[(q-36,470),(q,420),(q+36,470),(q,520)]),'c3')
            return t
        return cloth(k,f,lambda s,x,y:np.ones(s+(3,))*c('c0'))
FN=dict(k_ame=k_ame,k_hoshi=k_hoshi,k_denno=k_denno,k_tetsu=k_tetsu,k_sajin=k_sajin,k_shinku=k_shinku)
if __name__=='__main__':
    ID=sys.argv[1];only=sys.argv[2:] or ['x','c','t'];k=S[ID];import export,json,p3
    if 'x' in only:drop=FN[OF.get(ID,ID)](k);json.dump(drop,open(f'out/{ID}.drop','w'));export.export('x_'+ID,XP,2048,0)
    if 'c' in only:
        r=coat(ID,k)
        if r:p3.save_cape(f'out/{ID}-c.png',lambda:r)
    if 't' in only:CTX['f']=look(k);export.export('t_'+ID,PARTS)
