# 期間限定の残り（灯台守、奇術師、道化）。lim.py から読む
from tailor import *
from tailor import _tilt
import lim0 as L0
from lim0 import *
LOCAL={}
def flat(c,a=.40):return lambda kk:soft(raw_(c)*np.ones(kk['shape']+(3,)),kk['N'],kk['ao'],a)
def gloss(c,hi='#ffffff',a=.55): # ゴム引きの布。つやの帯が入る
    def f(kk):
        n=kk['N'];t=soft(raw_(c)*np.ones(kk['shape']+(3,)),n,kk['ao'],.46);g=n[...,1]+.45*n[...,2];b=ss(.52,.62,g)*(1-ss(.74,.86,g));return over(t,b*a*.6,raw_(hi))
    return f
def hatf(rx,rz,h,top,brim,O,R,tw=.0,dro=lambda x,z:0*x,wall=0):
    """帽子。rx,rz: かぶり口、h: 高さ、top: 上の細り、brim: つばの幅"""
    L=lambda P:(P-O)@R
    def cr(q):t=np.clip(q[...,1]/h,0,1);s=lerp(1,top,t)-wall*np.sin(t*np.pi);rr=(np.hypot(q[...,0]/(rx*s),q[...,2]/(rz*s))-1)*rx;return smax(smax(rr,q[...,1]-h,.012),-q[...,1]-.004,.002)
    def br(q):x,z=q[...,0],q[...,2];r=np.hypot(x/(rx+brim),z/(rz+brim));y=q[...,1]-dro(x,z);return np.minimum(ex((r-1)*rx,y,.0036,.003),np.hypot((r-1)*rx,y)-.0052)
    return L,cr,br
# ---- 岬の灯台守 ----
def kl_toudai(k):
    Y='#f4be20';YD='#c4860a';SV='#e8f0f4';NV='#1c3c60';RP='#e8d8b0'
    R=rot(.06,0,0);L,cr,br=hatf(.112,.140,.112,.80,.092,V(0,1.812,-.004),R,dro=lambda x,z:-.060*ss(.75,1.9,np.hypot(x/.112,z/.140))-.050*ss(.02,.22,-z)+.016*ss(.05,.23,z),wall=.0)
    bd=lambda q:ex(np.abs(q[...,1]-.020)-.015,(np.hypot(q[...,0]/(.112*(1-.2*q[...,1]/.112)),q[...,2]/(.140*(1-.2*q[...,1]/.112)))-1)*.112,.0045,.0015);lm=lambda q:np.minimum(rbx(q,(0,.040,.140),(.021,.024,.012),.006),cyl(q,(0,.040,.152),2,.014,.006,.002))
    st=lambda q:cone(ab(q),(.106,1.800,.022),(.084,1.590,.062),.0062,.0062)
    f=lambda P:(lambda q:np.min([smin(cr(q),br(q),.012),bd(q),lm(q)],0))(L(P))
    def seam(P,N):q=L(P);a=np.arctan2(q[...,0],q[...,2]);return ss(.0030,.0012,np.abs(np.sin(a*3))*np.hypot(q[...,0],q[...,2])/3)*(np.minimum(cr(q),br(q))<.002)
    sol(k,'hat',f,(-.235,1.68,-.27),(.235,1.95,.26),.0033,4200,[(None,gloss(Y)),(lambda P,N:N[...,1]<-.35,flat(YD)),(seam,YD),(lambda P,N:(lambda q:(np.hypot(q[...,0]/.204,q[...,2]/.232)>.965)*(cr(q)>.01))(L(P)),flat(YD)),(lambda P,N:near(bd)(L(P),N),flat(NV)),(lambda P,N:near(lm)(L(P),N),SV),(lambda P,N:(lambda q:(np.hypot(q[...,0],q[...,1]-.040)<.0115)*(q[...,2]>.150))(L(P)),'#fff6c0',1)],kd='gloss',tex=460)
    sol(k,'strap',st,(-.125,1.57,-.0),(.125,1.815,.09),.0024,300,[(None,NV)],kd='leather',tex=96)
    collar(k,Y,YD,YD,1.640,.62,.160,.142,1.445,tw=.006);XP[-1]['paint']=XP[-1]['paint']
    P_=[(0,1.452),(.070,1.452),(.118,1.415),(.140,1.300),(.138,1.030),(0,1.030)]
    tg=[]
    for y in(1.385,1.300,1.120):tg+=[y]
    def tog(q):return np.min([np.minimum(cone(q,(-.036,y,.176),(.046,y,.178),.0042,.0042),cone(q,(-.030,y-.018,.182),(-.026,y+.018,.182),.0080,.0080)) for y in tg],0)
    zf=lambda y:.0
    plates(k,'front','front',[dict(poly=P_,g=.006,th=.010,b=.004,c=Y,o=.012,spec=.55,ln=[([(-.14,1.205),(.14,1.205)],.034,SV),([(-.14,1.184),(.14,1.184)],.003,NV),([(-.14,1.226),(.14,1.226)],.003,NV)]),dict(m=0,poly=[(.004,1.448),(.030,1.448),(.030,1.034),(.004,1.034)],g=.013,th=.006,b=.002,c=YD,o=.012,spec=.3),dict(poly=[(.052,1.452),(.074,1.452),(.124,1.412),(.146,1.345),(.120,1.335),(.0,1.362),(0,1.385),(.052,1.405)],g=.012,th=.006,b=.002,c=YD,o=.012,spec=.35)],2200,tex=360,kd='gloss')
    bk_=[dict(poly=[(0,1.452),(.105,1.448),(.150,1.400),(.150,1.030),(0,1.030)],g=.004,th=.010,b=.004,c=Y,o=.008,spec=.5,ln=[([(-.15,1.205),(.15,1.205)],.034,SV),([(-.15,1.184),(.15,1.184)],.003,NV),([(-.15,1.226),(.15,1.226)],.003,NV)]),dict(poly=[(0,1.452),(.105,1.448),(.150,1.400),(.150,1.330),(0,1.290)],g=.013,th=.006,b=.002,c=YD,o=.008,spec=.35)];plates(k,'back','back',bk_,1300,tex=300,kd='gloss')
    from p1 import JK as JK_
    TG=[(y,float(JK_.z(np.array(.0),np.array(y),.012))+.026) for y in tg];tog=lambda q:np.min([np.minimum(cone(q,(-.036,y,z),(.052,y,z),.0042,.0042),cone(q,(-.032,y-.019,z+.004),(-.027,y+.019,z+.004),.0082,.0082)) for y,z in TG],0)
    sol(k,'toggle',tog,(-.05,1.08,.10),(.06,1.42,.24),.0021,700,[(None,NV),(lambda P,N:(P[...,0]<-.018)*np.any([np.abs(P[...,1]-y)<.0275 for y,_ in TG],0)*np.where(np.any([np.abs(P[...,1]-y)<.0044 for y,_ in TG],0),(P[...,0]<-.020)*1.,1.),RP)],bone=1,tex=128,kd='cloth')
    plates(k,'sleeve','ual',[dict(full=(-.150,.262),g=.004,th=.009,b=.003,c=Y,flare=.012,fy=(-.02,.26),spec=.5,ln=[([(-181,.150),(181,.150)],.032,SV),([(-181,.130),(181,.130)],.003,NV),([(-181,.170),(181,.170)],.003,NV)]),dict(full=(-.150,.028),g=.012,th=.006,b=.002,c=YD,spec=.35)],2200,tex=340,kd='gloss',wt=(SHO2(1),SHO2(-1)));XP[-1]['f']=(lambda f0:lambda q:smax(f0(q),.118-q[...,0],.006))(XP[-1]['f'])
    plates(k,'cuff','fal',[dict(full=(-.010,.185),g=.004,th=.009,b=.003,c=Y,flare=.014,fy=(0,.19),spec=.5),dict(full=(.150,.196),g=.014,th=.010,b=.003,c=NV,flare=.014,fy=(0,.19),spec=.3)],1200,tex=256,kd='gloss')
    plates(k,'boot','shl',[dict(full=(.090,.400),g=.005,th=.010,b=.003,c=NV,spec=.55,flare=.010,fy=(.30,.09)),dict(full=(.082,.108),g=.013,th=.011,b=.004,c=Y,spec=.4)],1000,tex=240,kd='gloss')
    bl=lambda q:_ring3(q,1.030,.026,.030);bb=lambda q:rbx(q,(0,1.030,.183),(.026,.021,.006),.004);sol(k,'belt2',lambda q:np.minimum(bl(q),bb(q)),(-.24,.99,-.22),(.24,1.07,.22),.0028,900,[(None,flat(NV)),(near(bb),SV),(lambda P,N:(bb(P)<.001)*(np.abs(P[...,0])<.016)*(np.abs(P[...,1]-1.030)<.011)*(N[...,2]>.5),NV)],bone=0,tex=200,kd='leather')
    O=V(.226,1.548,-.012)
    base=lambda q:np.minimum(cone2(q,O,.064,.052,.020),torus(q,O+V(0,.022,0),.052,.0048,1));ps=[(math.sin(i*1.047)*.046,math.cos(i*1.047)*.046) for i in range(6)];post=lambda q:np.min([cone(q,O+V(x,.02,z),O+V(x,.120,z),.0032,.0032) for x,z in ps],0);roof=lambda q:np.minimum(cone2(q,O+V(0,.144,0),.060,.010,.024),torus(q,O+V(0,.121,0),.054,.0045,1));kn=lambda q:np.linalg.norm(q-O-V(0,.176,0),axis=-1)-.0105
    sol(k,'lamp',lambda q:np.min([base(q),post(q),roof(q),kn(q)],0),(.145,1.51,-.09),(.305,1.745,.065),.0023,1700,[(None,NV),(near(post),SV),(lambda P,N:P[...,1]>1.548+.018,SV),(near(post),SV),(near(roof),'#d23c2c'),(near(kn),SV)],bone=1,tex=224)
    th=np.linspace(0,2*np.pi,25)
    for i in range(3):rope('coil%d'%i,[(-.045+math.sin(a)*(.078+.006*(i%2)),1.285+math.cos(a)*(.078+.006*(i%2)),-.178-.016*i-.10*abs(math.sin(a))**2*.0) for a in th],.0118,RP,'#b89c68',one(1),24,n=300,m=24,lo=(44,7))
    PART[k['id']]={'tee neck gaiter mask':'0c1828 1c2c40 34507a e8f0f4','legL legR pelvis':'0c1828 1c3c60 2c5078 e8f0f4','shoe':'0c1828 1c3c60 2c5078 f4be20','hand':'0c1828 1c3458 34587c e8f0f4','sleeveL sleeveR jacket':'2c1a04 a86c08 d89a14 fff4cc'}
    return BASE+['hood','collar','buckle','armor','cargoL','cargoR','hem']
def cone2(q,c,r0,r1,h,b=.002): # 上下で太さの変わる台
    p=q-np.asarray(c,float);r=np.hypot(p[...,0],p[...,2]);y=p[...,1];return smax((r-lerp(r0,r1,np.clip((y+h)/(2*h),0,1)))*.92,np.abs(y)-h,b)
SHO2=lambda sd:(lambda p:(lambda u:[(np.full(p.shape[:-1],1),.45*(1-u)),(np.full(p.shape[:-1],3 if sd>0 else 5),1-.45*(1-u))])(ss(.17,.235,np.abs(p[...,0]))))
def _ring3(q,y,h,off,th=.010):
    f=PV.f(np.clip(q[...,1],.9,1.055));r=np.hypot(q[...,0]/f[...,0],q[...,2]/np.where(q[...,2]>0,f[...,1],f[...,2]));return ex(np.abs(q[...,1]-y)-h/2,(r-1)*.125-off,th/2,.003)
# ---- 月下の奇術師 ----
def kl_kijutsu(k):
    PU='#6a3cc0';PD='#281a50';W='#f6f0ff';BK='#120c24';GL='#c88cff';GD='#f0c860'
    R=rot(.05,0,-.13);L,cr,br=hatf(.103,.130,.176,1.04,.064,V(-.006,1.794,-.002),R,dro=lambda x,z:.030*np.minimum(1,(np.abs(x)/.167))**2.4-.012*np.clip(np.abs(z)/.19,0,1)**2,wall=.055)
    bd=lambda q:ex(np.abs(q[...,1]-.026)-.018,(np.hypot(q[...,0]/.0985,q[...,2]/.1255)-1)*.1,.0065,.0015)
    mn=lambda q:ex(smax(np.hypot(q[...,0]-.012,q[...,1]-.100)-.034,-(np.hypot(q[...,0]-.026,q[...,1]-.108)-.029),.001),q[...,2]-.121,.010,.0015);gm=lambda q:(np.abs(q[...,0]-.030)/.0095+np.abs(q[...,1]-.098)/.014+np.abs(q[...,2]-.126)/.008-1)*.006
    fe=lambda q:np.min([ell((q-V(.108,.085+i*.012,-.028-i*.030))@rot(.35+i*.22,0,-.42-.12*i),(0,.040,0),(.0065,.074-.010*i,.022)) for i in range(3)],0)
    f=lambda P:(lambda q:np.min([smin(cr(q),br(q),.006),bd(q),mn(q),gm(q),fe(q)],0))(L(P));W_=lambda g:(lambda P,N:near(g)(L(P),N))
    sol(k,'hat',f,(-.205,1.745,-.25),(.215,2.03,.20),.0030,4300,[(None,cl(PD,'#8a6ad8',.6)),(lambda P,N:(lambda q:(np.hypot(q[...,0]/.167,q[...,2]/.194)>.955)*(cr(q)>.01))(L(P)),W),(W_(bd),flat(PU)),(lambda P,N:(lambda q:(bd(q)<.001)*((np.abs(q[...,1]-.0425)<.0020)|(np.abs(q[...,1]-.0095)<.0020)))(L(P)),W),(W_(mn),'#ffe9a0',.6),(W_(gm),GL,1),(W_(fe),flat(W)),(lambda P,N:(lambda q:(fe(q)<.001)*ss(.13,.19,q[...,1]))(L(P)),GL),(lambda P,N:(lambda q:(fe(q)<.001)*(np.abs(np.sin((q[...,1]*1.0+np.abs(q[...,2]+.05))*260))<.16)*.6)(L(P)),PU)],kd='cloth',tex=460)
    collar(k,PU,'#3a2478',W,1.700,.88,.172,.150,tw=.007)
    ap=[(0,1.452),(.034,1.452),(.052,1.380),(.040,1.240),(0,1.100)]
    bw=lambda q:np.minimum(ex(psdf(np.abs(q[...,0]),q[...,1],[(.004,1.4365),(.050,1.462),(.054,1.408),(.004,1.4275)]),q[...,2]-.139+.25*np.abs(q[...,0]),.0085,.004),ell(q,(0,1.432,.146),(.0125,.0145,.011)))
    plates(k,'shirt','front',[dict(poly=ap,g=.003,th=.007,b=.002,c=W,o=.008,spec=.2,ln=[([(x,1.42),(x*.7,1.16)],.0011,'#b8a8d8') for x in(.012,.022,.032)])],700,tex=224,kd='cloth')
    sol(k,'bow',bw,(-.065,1.395,.10),(.065,1.475,.165),.0021,500,[(None,flat(PU)),(lambda P,N:np.abs(P[...,0])<.0125,W),(lambda P,N:(np.abs(P[...,0])>.044),W)],bone=1,tex=160,kd='cloth')
    bt=lambda q:np.min([(np.abs(q[...,0])/.0085+np.abs(q[...,1]-y)/.0125+np.abs(q[...,2]-float(JK.z(np.array(0.),np.array(y),.021)))/.007-1)*.0055 for y in(1.360,1.300,1.240)],0);sol(k,'stud',bt,(-.02,1.21,.10),(.02,1.39,.20),.0018,180,[(None,GL,1)],bone=1,tex=64)
    LP=[(.036,1.452),(.078,1.455),(.112,1.402),(.120,1.348),(.092,1.340),(.108,1.318),(.060,1.190),(.014,1.082),(.004,1.090),(.040,1.240),(.052,1.372)]
    plates(k,'lap','front',[dict(poly=LP,g=.006,th=.010,b=.003,c=PU,trim=W,tw=.0045,o=.010,spec=.5),dict(poly=[(0,1.105),(.012,1.088),(.060,1.040),(.030,1.018),(0,1.046)],g=.004,th=.009,b=.003,c=PD,trim=W,tw=.004,o=.010)],1500,tex=300,kd='gloss')
    ch=lambda q:np.min([torus((q-c)@r_,(0,0,0),.0068,.0019,2) for c,r_ in _links([(.108,1.205),(.090,1.160),(.060,1.140),(.030,1.150),(.012,1.182)],15)],0);sol(k,'chain',ch,(-.01,1.12,.09),(.125,1.225,.19),.0016,900,[(None,GD)],bone=1,tex=128)
    plates(k,'sho','ual',[dict(a=78,poly=rect(76,-.150,.062,.016),g=.010,th=.010,b=.004,c=PU,trim=W,tw=.007,flare=.016,fy=(-.06,.062),spec=.4,ln=[([(-52,.030),(52,.030)],.0022,GL)])],900,tex=224,kd='cloth')
    dm=lambda x,y,s:[(x-s*800,y),(x,y+s*1.5),(x+s*800,y),(x,y-s*1.5)]
    plates(k,'cuff','fal',[dict(full=(.085,.200),g=.004,th=.010,b=.003,c=PU,trim=None,flare=.030,fy=(.09,.20),spec=.4,ln=[([(-181,.098),(181,.098)],.004,W),([(-181,.176),(181,.176)],.0022,GL)],glow=[([(90,.128),(90,.152)],.012)]),dict(full=(.176,.216),g=.001,th=.007,b=.0025,c=W,flare=.022,fy=(.09,.216),spec=.2)],1400,tex=256,kd='cloth')
    plates(k,'dia','thl',[dict(a=88,poly=dm(0,y,.026),g=.002,th=.006,b=.002,c=(W,PU)[i%2],spec=.35) for i,y in enumerate((.055,.140,.225,.310))],700,tex=160,kd='cloth')
    plates(k,'boot','shl',[dict(full=(.012,.392),g=.004,th=.009,b=.003,c='#1a1230',spec=.7),dict(full=(-.018,.070),g=.013,th=.010,b=.003,c=PU,flare=.016,fy=(.07,-.018),spec=.4),dict(full=(-.024,-.008),g=.026,th=.011,b=.004,c=W),dict(a=88,poly=dm(0,.030,.018),g=.026,th=.006,b=.002,c=GL)],1500,tex=288,kd='gloss')
    bl=lambda q:_ring3(q,1.022,.058,.014);gm2=lambda q:(np.abs(q[...,0])/.018+np.abs(q[...,1]-1.022)/.027+np.abs(q[...,2]-.158)/.012-1)*.009;sol(k,'sashb',lambda q:np.minimum(bl(q),gm2(q)),(-.21,.98,-.18),(.21,1.065,.18),.0028,1000,[(None,flat(PU)),(lambda P,N:np.abs(np.abs(P[...,1]-1.022)-.024)<.0022,W),(near(gm2),GL,1)],bone=0,tex=200,kd='cloth')
    PART[k['id']]={'tee':'8a7ab0 c8b8e8 f6f0ff ffffff','legL legR pelvis':'0a0714 171028 2a2044 f6f0ff','shoe':'0c0818 1a1230 5a3c9c f6f0ff','hand':'0c0818 181028 2c2048 f6f0ff','jacket hem sleeveL sleeveR':'0c0818 1e143c 3a2a68 f6f0ff'}
    return BASE+['hood','collar','buckle','armor','gaiter','cargoL','cargoR']
def _links(P,n):
    from scipy.interpolate import CubicSpline
    p=np.array([(x,y,float(JK.z(np.array(x),np.array(y),.020))) for x,y in P]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];s=CubicSpline(l/l[-1],p);o=[]
    for i,t in enumerate(np.linspace(0,1,n)):
        d=s(t,1);d/=np.linalg.norm(d);u=V(0,0,1)-d*d[2];u/=np.linalg.norm(u);v=np.cross(d,u);o.append((s(t),np.stack([d,v,u] if i%2 else [d,u,-v],-1)))
    return o
def _tails(k): # 燕尾
    def f(s,x,y):t=grd(y,(0,raw_('#1e143c')),(1,raw_('#2e2058')));e=np.minimum(np.minimum(x,900-x),999);t=over(t,(e<16)*1.,raw_('#f6f0ff'));t=over(t,(np.abs(e-24)<2.5)*1.,raw_('#c88cff'));return over(t,(y>.955)*1.,raw_('#f6f0ff'))
    return cloth(k,f,lambda s,x,y:grd(y,(0,raw_('#5a3c9c')),(1,raw_('#a878e8'))))
LOCAL['tail']=_tails
# ---- 綱渡りの道化 ----
def kl_douke(k):
    PK='#e43e80';TL_='#18a89c';W='#fff0dc';GD='#f4c048';DK='#200818';MG='#a01a58'
    sd=lambda P:P[...,0]>0;hd=lambda q:np.maximum(smax(ell(q,(0,1.738,-.014),(.106,.138,.126)),-np.maximum(q[...,1]-1.800,.028-q[...,2]),.004),1.575-q[...,1])
    H=[[(.058,1.838,-.010),(.118,1.925,.004),(.192,1.940,.020),(.232,1.860,.034)],[(-.058,1.838,-.010),(-.118,1.925,.004),(-.192,1.940,.020),(-.232,1.860,.034)],[(0,1.850,-.045),(0,1.950,-.085),(0,1.950,-.170),(0,1.862,-.215)]];rr=[.062,.048,.032,.013]
    def horn(i):
        from scipy.interpolate import CubicSpline
        c=CubicSpline(np.linspace(0,1,4),np.array(H[i]));t=np.linspace(0,1,11);p=c(t);r=np.interp(t,np.linspace(0,1,4),rr)
        def f(q):
            d=9;
            for a,b,ra,rb in zip(p[:-1],p[1:],r[:-1],r[1:]):d=smin(d,cone(q,a,b,ra,rb),.006)
            return d
        def u(q):return t[np.argmin([np.linalg.norm(q-a,axis=-1) for a in p],0)]
        return f,u,p[-1]+(p[-1]-p[-2])*.9
    HN=[horn(i) for i in range(3)];bl=lambda q:balls(q,[(h[2],.0215) for h in HN]);bn=lambda q:np.maximum(np.abs(ell(q,(0,1.738,-.014),(.1085,.1405,.1285)))-.0045,np.abs(q[...,1]-1.806)-.010)
    zz=lambda q:np.maximum(np.abs(ell(q,(0,1.738,-.014),(.110,.142,.132)))-.003,np.maximum(psdf(q[...,0],q[...,1],[(-.088,1.804)]+[p for i in range(4) for p in((-.088+.044*i+.022,1.758),(-.044+.044*i,1.800))]+[(.088,1.812),(-.088,1.812)]),.02-q[...,2]))
    def hue(kk):P=kk['P'];s=sd(P);return np.where(s[...,None],flat(PK)(kk),flat(TL_)(kk))
    cols=[(None,hue)]
    for i,(h,u,e) in enumerate(HN):cols+=[((lambda P,N,h=h:h(P)<.0015),flat((PK,TL_,MG)[i])),((lambda P,N,h=h,u=u:(h(P)<.0015)*np.abs((u(P)*4.0)%1-.5)>.30),flat((W,W,W)[i]))]
    cols[2]=(lambda P,N,h=HN[0][0],q0=np.array(H[0]):(h(P)<.0015)*(np.sin(_along(P,H[0])*np.pi*9)>.35),flat(W));cols[4]=(lambda P,N,h=HN[1][0]:(h(P)<.0015)*(np.sin(_along(P,H[1])*np.pi*9)>.35),flat(W));cols[6]=(lambda P,N,h=HN[2][0]:(h(P)<.0015)*(np.sin(_along(P,H[2])*np.pi*9)>.35),flat(W))
    sol(k,'hood2',lambda q:np.min([hd(q)]+[h[0](q) for h in HN]+[bl(q),bn(q),zz(q)],0),(-.275,1.56,-.255),(.275,2.02,.145),.0032,5400,cols+[(near(bn),flat(W)),(near(zz),lambda kk:np.where((np.floor((kk['P'][...,0]+.088)/.044)%2==0)[...,None],flat(PK)(kk),flat(TL_)(kk))),(near(bl),GD),(lambda P,N:(bl(P)<.001)*np.any([np.abs(P[...,1]-h[2][1]+.004)<.0024 for h in HN],0),'#5a2c08')],kd='cloth',tex=512)
    def ruff(n,r0,r1,y,am,z0=-.010):
        def f(q):x,z=q[...,0],(q[...,2]-z0)*1.06;r=np.hypot(x,z);a=np.arctan2(x,z);t=np.clip((r-r0)/(r1-r0),0,1);w=y+am*np.sin(a*n)*t-.022*t**1.5;return np.maximum(np.abs(q[...,1]-w)*.55-.0030,np.maximum(r0-.03-r,r-(r1+.010*np.sin(a*n))))
        return f
    r1=ruff(15,.085,.176,1.528,.018);r2=ruff(15,.080,.146,1.562,.015)
    sol(k,'ruff',lambda q:np.minimum(r1(q),r2(q)),(-.205,1.475,-.205),(.205,1.595,.195),.0030,3000,[(None,flat(W)),(lambda P,N:(r1(P)<.001)*(np.hypot(P[...,0],(P[...,2]+.010)*1.06)>.166),flat(PK)),(lambda P,N:(r2(P)<.001)*(r1(P)>.001)*(np.hypot(P[...,0],(P[...,2]+.010)*1.06)>.137),flat(TL_))],bone=1,tex=330,kd='cloth')
    dm=lambda x,y,a,b:[(x-a,y),(x,y+b),(x+a,y),(x,y-b)];FP=[(0,1.452),(.080,1.452),(.120,1.405),(.142,1.300),(.136,1.052),(0,1.052)]
    fr=[dict(m=0,poly=[(s*x,y) for x,y in FP],g=.004,th=.010,b=.004,c=(PK,TL_)[s<0],o=.012,spec=.22,**{'in':[(dm(s*(.044+.066*j),1.385-.112*i,.026,.046),W) for i in range(3) for j in range(2)]}) for s in(1,-1)]+[dict(m=0,poly=dm(0,1.330-.112*i,.024,.044),g=.012,th=.005,b=.002,c=DK,o=.012,spec=.2) for i in range(3)]
    zc=lambda y:float(JK.z(np.array(0.),np.array(y),.012));BB=[((0,y,zc(y)+.020),.0130) for y in(1.386,1.274,1.162,1.075)]
    plates(k,'front','front',fr,2000,tex=360,kd='cloth',extra=(lambda q:balls(q,BB),lambda kk:shade(raw_(GD),kk['N'],kk['ao'])))
    plates(k,'back','back',[dict(m=0,poly=[(s*x,y) for x,y in [(0,1.452),(.100,1.448),(.150,1.400),(.150,1.050),(0,1.050)]],g=.004,th=.009,b=.003,c=(TL_,PK)[s<0],o=.008,spec=.22,**{'in':[(dm(s*(.048+.068*j),1.375-.115*i,.027,.047),(W,DK)[j]) for i in range(3) for j in range(2)]}) for s in(1,-1)],1300,tex=300,kd='cloth')
    for s,a,b,m in((1,PK,TL_,False),(-1,TL_,PK,'R')):
        n_='LR'[s<0]
        A,w,e1,e2,l=frame('ual')
        def puff(q,A=A,w=w,e1=e1,e2=e2):p=q-(A+w*.050);x,y,z=p@e1,p@e2,p@w;t=np.arctan2(y,x);u=np.clip(1-(z/.105)**2,0,1);return np.minimum((np.sqrt((x/.118)**2+(y/.114)**2+(z/.108)**2)-1)*.105-.0075*np.abs(np.sin(t*5))*u,np.hypot(np.hypot(x,y)-.076,z-.088)-.0085)
        def pp_(kk,a=a):P=kk['P'];p=P-(A+w*.050);t=np.arctan2(p@e2,p@e1);o=flat(a)(kk);o=over(o,ss(.20,.10,np.abs(np.sin(t*5)))*1.,flat(W)(kk));return over(o,ss(.0785,.0795,p@w)*1.,shade(raw_(GD),kk['N'],kk['ao']))
        plates(k,'puff'+n_,'ual',[dict(full=(.050,.064),g=.0,th=.006,b=.002,c=GD)],1500,tex=300,kd='cloth',mir=m,extra=(puff,pp_))
        tr=[([(i*45-22,.196),(i*45+22,.196),(i*45,.118)],W) for i in range(-4,5)]
        plates(k,'cuffs'+n_,'fal',[dict(full=(.010,.198),g=.004,th=.009,b=.003,c=b,flare=.024,fy=(.05,.20),spec=.2,**{'in':tr}),dict(full=(.188,.208),g=.026,th=.012,b=.005,c=GD)],1200,tex=256,kd='cloth',mir=m)
        plates(k,'shin'+n_,'shl',[dict(full=(.010+.046*i,.056+.046*i),g=.004,th=.010,b=.004,c=(b,W)[i%2],spec=.2) for i in range(8)]+[dict(full=(-.004,.016),g=.010,th=.012,b=.005,c=GD)],1400,tex=256,kd='cloth',mir=m)
        plates(k,'dia'+n_,'thl',[dict(a=48,poly=[(-18,y),(0,y+.040),(18,y),(0,y-.040)],g=.002,th=.006,b=.002,c=W,spec=.2) for y in(.090,.190,.290)],400,tex=112,kd='cloth',mir=m)
        T=V(s*.118,.075,.105);cu=lambda q,s=s:np.min([cone(q,(s*.120,.050,.130),(s*.123,.062,.200),.040,.027),cone(q,(s*.123,.062,.200),(s*.124,.110,.236),.027,.017),cone(q,(s*.124,.110,.236),(s*.124,.155,.222),.017,.009)],0);be=lambda q,s=s:np.linalg.norm(q-V(s*.124,.170,.212),axis=-1)-.0165
        sol(k,'toe'+n_,lambda q,cu=cu,be=be:np.minimum(cu(q),be(q)),(min(s*.07,s*.18),.012,.08),(max(s*.07,s*.18),.195,.265),.0024,600,[(None,flat(a)),(near(be),GD)],bone={1:11,-1:12}[s],tex=128,kd='gloss',low=False)
    bl2=lambda q:_ring3(q,1.024,.046,.016);gm=lambda q:(np.abs(q[...,0])/.019+np.abs(q[...,1]-1.024)/.030+np.abs(q[...,2]-.160)/.012-1)*.009;sol(k,'belt2',lambda q:np.min([bl2(q),_ring3(q,1.046,.007,.021),_ring3(q,1.002,.007,.021),gm(q)],0),(-.215,.98,-.185),(.215,1.065,.185),.0028,1200,[(None,flat(DK)),(lambda P,N:np.abs(np.abs(P[...,1]-1.024)-.022)<.0045,GD),(near(gm),'glow',1)],bone=0,tex=224,kd='cloth')
    PART[k['id']]={'legL':'06302c 108078 18a89c fff0dc','legR pelvis':'400a24 a01a58 e43e80 fff0dc','shoe':'200818 a01a58 e43e80 fff0dc','tee neck gaiter':'140610 200818 4a1838 fff0dc','jacket sleeveL sleeveR':'400a24 a01a58 d03472 fff0dc','hand':'2a0a1c 5a1838 8a3058 fff0dc'}
    return BASE+['hood','collar','buckle','armor','cargoL','cargoR','hem']
def _along(P,H):
    from scipy.interpolate import CubicSpline
    t=np.linspace(0,1,61);c=CubicSpline(np.linspace(0,1,4),np.array(H,float))(t);D=np.stack([np.linalg.norm(P-a,axis=-1) for a in c]);return t[D.argmin(0)]
