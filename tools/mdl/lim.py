# 期間限定の6着と正月の3着。使い方: python lim.py kl_taika [x t c]
import sys
from lim0 import *
from lim0 import _l2,_tilt
# ---- 大輪 ----
def kl_taika(k):
    dm=dome();cr=[(math.sin((i-4)*.34)*r,1.806+math.cos((i-4)*.34)*r,.136-r*.24) for i in range(9) for r in(.022,.175-abs(i-4)*.017)]
    fan=lambda q:np.min([cone(q,cr[2*i],cr[2*i+1],.0066,.0026) for i in range(9)]+[cyl((q-V(0,1.806,.134))@rot(-.12,0,0),(0,0,0),2,.026,.010,.003)],0);gem=lambda q:np.min([np.linalg.norm((q-V(*cr[2*i+1]))/V(1,1.3,.8),axis=-1)-(.0088 if i%2==0 else .0066) for i in range(9)]+[np.linalg.norm((q-V(0,1.806,.144))/V(1,1,.6),axis=-1)-.014],0)
    rg=lambda q:np.maximum(np.abs(ell(q,(0,1.738,-.012),(.1035,.1355,.1215)))-.003,np.minimum(np.abs(q[...,0])-.006,np.abs(np.abs(q[...,0])-.050)-.003)*1.+0*q[...,0]);rg2=lambda q:np.maximum(rg(q),np.maximum(q[...,2]-.05,1.62-q[...,1]))
    sol(k,'helm',lambda q:np.min([dm(q),fan(q),gem(q),rg2(q)],0),(-.17,1.58,-.15),(.17,2.0,.175),.0026,4200,[(None,'#1c1a30'),(near(rg2),'c2'),(near(fan),GO),(near(gem),'glow',1),(lambda P,N:(gem(P)<.0012)*(P[...,1]>1.9)*(np.sin(np.arctan2(P[...,0],P[...,1]-1.806)*math.pi/.34)**2<0.0),'acc',1)],kd='gloss',tex=420)
    t=np.linspace(0,2*np.pi,21);rope('hachi',[(.1075*np.sin(a),1.800-.022*(1-np.cos(a))*.5,-.010+.1300*np.cos(a)) for a in t],.0150,'#fbf1de','#e8362a',one(2),30,head='low',lo=(76,9))
    rope('knot1',[(.088,1.800,.070),(.112,1.838,.082),(.128,1.880,.078),(.134,1.912,.066)],[.012,.0145,.0125,.006],'#fbf1de','#e8362a',one(2),7,n=160,head='low',lo=(20,8));rope('knot2',[(.092,1.800,.064),(.124,1.808,.076),(.150,1.796,.074),(.172,1.770,.062)],[.012,.0145,.0125,.006],'#e8362a','#fbf1de',one(2),7,n=160,head='low',lo=(20,8))
    collar(k,'acc','#7a1414','#fbf1de',1.662,.86)
    lap(k,'lap','acc',GO,.044,(.082,1.470),(.010,1.075),mid=1,ln=[([(.066,1.42),(.034,1.24),(.012,1.13)],.0022,'#7a1414')])
    plates(k,'sho','ual',[dict(a=78,poly=rect(66,.000,.082,.012),g=.006,th=.007,c='c1',trim='c3',tw=.005,flare=.012,fy=(.0,.082),ln=[([(-70,.052),(70,.052)],.012,'acc')]),dict(a=78,poly=rect(70,-.048,.028,.012),g=.014,th=.007,c='c2',trim='c3',tw=.005,flare=.012,fy=(-.048,.028)),dict(a=78,poly=rect(74,-.135,-.022,.014),g=.022,th=.008,c='c1',trim=GO,flare=.014,fy=(-.1,-.022),ln=[([(-70,-.050),(70,-.050)],.013,'acc'),([(-70,-.036),(70,-.036)],.003,'c3')],glow=rays(9,.007,.017,-.084,0,.0026))],1700,tex=288)
    plates(k,'gaunt','fal',[dict(full=(.030,.200),g=.002,th=.010,b=.003,c='c1',flare=.012,fy=(.20,.03),glow=rays(12,.013,.031,.108,88,.0034)+rays(12,.036,.043,.108,88,.0034,'acc')),dict(full=(.026,.042),g=.015,th=.010,b=.004,c='c3'),dict(full=(.192,.206),g=.002,th=.014,b=.004,c='acc')],1500,tex=288)
    plates(k,'greave','shl',[dict(a=4,poly=[(-48,-.012),(-28,-.058),(28,-.058),(48,-.012),(26,.052),(0,.072),(-26,.052)],g=.010,th=.012,b=.004,c='c3',trim=GO,tw=.004,ridge=.010,rw=.07),dict(full=(.080,.372),g=.002,th=.008,b=.003,c='c1')]+[dict(full=(a,a+.013),g=.007,th=.011,b=.005,c='acc') for a in(.105,.150,.195,.240,.285,.330)]+[dict(full=(.362,.376),g=.006,th=.010,b=.004,c=GO)],2600,tex=300)
    rope('obi',waist(1.012,.016),.0175,GO,'#e8362a',one(0),46,lo=(88,9));rope('obi2',waist(1.043,.012),.0110,'#fbf1de','#e8362a',one(0),60,lo=(80,8))
    A=[(-.016,1.03),(.010,1.03),(.030,.80),(.016,.785),(.000,.80)];B=[(-.030,1.03),(-.006,1.03),(-.010,.845),(-.026,.830),(-.040,.845)];h=lambda q:np.minimum(hang(q,A,.150,.0045,.06),hang(q,B,.144,.0045,.05));kn=lambda q:ell(q,(-.004,1.026,.156),(.030,.024,.018))
    BL=[((.178,.935,.075),.027),((.190,.890,.050),.021),((-.182,.930,.070),.024)];st=lambda q:np.minimum(cone(q,(.150,1.02,.090),(.178,.935,.075),.003,.003),np.minimum(cone(q,(.160,1.02,.060),(.190,.890,.050),.003,.003),cone(q,(-.152,1.02,.085),(-.182,.930,.070),.003,.003)));bl=lambda q:balls(q,BL)
    sol(k,'hang',lambda q:np.min([h(q),kn(q),st(q),bl(q)],0),(-.22,.77,.02),(.22,1.06,.19),.0025,1700,[(None,clo(k,'#fbf1de')),(lambda P,N:(h(P)<.001)*(P[...,1]<.845)*(P[...,1]>.832)+(h(P)<.001)*(P[...,1]<.820)*(P[...,1]>.812),'acc'),(near(bl),'acc'),(lambda P,N:(bl(P)<.001)*(np.abs(np.sin(P[...,1]*150))<.35),GO),(near(kn),GO),(near(st),'c0')],bone=0,tex=256,kd='cloth')
    PART[k['id']]={'tee legL legR pelvis':'070610 15122c 2a2452 f6e4bc','shoe':'0a0816 1c1740 e8452f fbf1de'}
    return BASE+['hood','collar','buckle','gaiter','cargoL','cargoR','hem']
# ---- 宵宮の狐 ----
def kl_kitsune(k):
    W='#fbf4e8';R_='#cf2a26';hd=dome(1.80,.045,(.104,.136,.124));a=ab
    def mk(q):
        d=smin(ell(q,(0,1.716,.034),(.092,.126,.096)),cone(q,(0,1.690,.100),(0,1.664,.196),.043,.0165),.030);d=smax(d,-(ell(a(q),(.040,1.733,.150),(.030,.012,.034))),.010);d=smax(d,.030-q[...,2]+.25*np.abs(q[...,0]),.004);d=smax(d,1.700-.105-q[...,1]+.6*np.abs(q[...,0])*0,.01);return smin(d,ell(a(q),(.052,1.676,.090),(.030,.026,.030)),.022)
    e0,e1,e2=(.030,1.822,.020),(.098,1.770,.000),(.092,1.985,-.012)
    er=lambda q:smax(ell(a(q)@rot(0,0,0)-V(0,0,0),(.070,1.850,-.004),(.050,.140,.034)),tri(a(q),(.022,1.79,.0),(.112,1.76,.0),(.096,1.990,-.012),.05),.006);er_in=lambda P:tri(a(P),(.040,1.812,0),(.098,1.795,0),(.092,1.955,0),9.)
    cd=lambda q:np.minimum(cone(a(q),(.110,1.752,.022),(.132,1.585,.040),.0050,.0055),torus(a(q),(.110,1.752,.022),.010,.0045,0));bl=lambda q:np.linalg.norm(a(q)-V(.133,1.566,.041),axis=-1)-.0195
    bow=lambda q:np.minimum(cone(a(q),(.0,1.735,-.140),(.052,1.758,-.150),.010,.020),cone(a(q),(.004,1.735,-.138),(.030,1.640,-.160),.007,.011))
    L2=lambda P,p,r,w0,w1:(lambda t:np.hypot(np.abs(P[...,0])-p[0]-t*(r[0]-p[0]),P[...,1]-p[1]-t*(r[1]-p[1]))-lerp(w0,w1,t))(np.clip(((np.abs(P[...,0])-p[0])*(r[0]-p[0])+(P[...,1]-p[1])*(r[1]-p[1]))/((r[0]-p[0])**2+(r[1]-p[1])**2),0,1))
    M=lambda p,r,w0,w1:(lambda P,N:ss(.0007,-.0007,L2(P,p,r,w0,w1))*(mk(P)<.0015)*(P[...,2]>.03))
    sol(k,'mask',mk,(-.105,1.58,.0),(.105,1.86,.225),.0021,3600,[(None,W),
        (M((.012,1.716),(.066,1.750),.0100,.0050),'#1a1018'),(M((.018,1.7175),(.056,1.742),.0052,.0030),'glow',1),(M((.030,1.7255),(.036,1.7290),.0034,.0034),'#1a1018'),(M((.010,1.728),(.080,1.773),.0040,.0014),R_),(M((.052,1.733),(.084,1.728),.0046,.0010),R_),
        (M((.0,1.800),(.0,1.772),.0065,.0012),R_),(M((.012,1.790),(.030,1.826),.0020,.0055),R_),(M((.012,1.788),(.013,1.762),.0036,.0010),R_),
        (M((.034,1.690),(.078,1.700),.0036,.0010),R_),(M((.034,1.676),(.074,1.678),.0034,.0010),R_),(M((.032,1.663),(.062,1.655),.0030,.0010),R_),
        (lambda P,N:(np.linalg.norm((P-V(0,1.673,.211))/V(1.25,.85,1),axis=-1)<.0125)*1.,'#1a1018'),(lambda P,N:ss(.0016,.0006,np.abs(P[...,1]-(1.648+.10*np.abs(P[...,0]))))*(np.abs(P[...,0])<.034)*(P[...,2]>.125),'#7a2a24')],kd='gloss',tex=460)
    sol(k,'ears',er,(-.125,1.765,-.05),(.125,2.0,.05),.0024,1300,[(None,W),(lambda P,N:(er_in(P)<0)*(N[...,2]>.15),R_),(lambda P,N:ss(1.945,1.955,P[...,1]),'#1a1018')],kd='hair',tex=224)
    def hair_(kk):P=kk['P'];an=np.arctan2(P[...,0],P[...,2]);t=soft(raw_('#1c141c')*np.ones(kk['shape']+(3,)),kk['N'],kk['ao']);s=np.sin(an*46+P[...,1]*22)*.5+np.sin(an*29-P[...,1]*31)*.5;return np.clip(t*(1+.35*s)[...,None]+(ss(1.80,1.83,P[...,1])*(1-ss(1.84,1.865,P[...,1]))*ss(-.2,.6,s)*.22)[...,None],0,1)
    sol(k,'head',lambda q:np.min([hd(q),cd(q),bl(q),bow(q)],0),(-.165,1.54,-.185),(.165,1.89,.13),.0027,2500,[(None,hair_),(near(cd),R_),(near(bow),R_),(near(bl),GO),(lambda P,N:(bl(P)<.001)*(np.abs(P[...,1]-1.562)<.0024),'#3a1c08')],kd='cloth',tex=360)
    collar(k,W,W,'#1a1018',1.545,1.15,.128,.120,1.44,tw=.006)
    lap(k,'lap',W,'#1a1018',.052,(.078,1.468),(.004,1.080))
    zz=[dict(full=(.222,.246),g=.030,th=.008,b=.002,c=W)];Z=[(a_*(180/9),(.176 if i%2 else .224)) for i,a_ in enumerate(range(-9,10))]
    sl=dict(full=(-.150,.236),g=.005,th=.008,b=.003,c='c2',flare=.030,fy=(-.02,.236),spec=.10)
    def zin():return [([(i*40-20-180,.226),(i*40+20-180,.226),(i*40-180,.180)],W) for i in range(10)]
    sl['in']=zin()+[(rect(182,.222,.24),W)];sl['ln']=[([(-181,.170),(181,.170)],.0022,W)]
    plates(k,'sho','ual',[sl],2200,tex=330,kd='cloth');XP[-1]['f']=(lambda f0:lambda q:smax(f0(q),.110-q[...,0],.006))(XP[-1]['f'])
    plates(k,'arm','fal',[dict(full=(.018,.200),g=.001,th=.006,b=.002,c='#2a1420',spec=.1)]+[dict(full=(a_,a_+.012),g=.004,th=.009,b=.004,c=c_) for a_,c_ in((.030,GO),(.060,'c2'),(.090,'c2'),(.120,'c2'),(.150,'c2'),(.186,GO))],1500,tex=224,kd='cloth')
    pt_=[JK.at(np.array(t),np.array(y),np.array(.030 if abs(t)<2 else .022)) for t,y in((.62,1.462),(.40,1.395),(.12,1.320),(-.20,1.250),(-.62,1.175),(-1.05,1.110),(-1.57,1.082),(-2.2,1.120),(-2.75,1.215),(-3.25,1.320),(-3.75,1.415))];pt_=[*pt_,V(.105,1.500,-.085),V(.118,1.522,-.010),V(.108,1.500,.070),pt_[0]]
    rope('tasuki',pt_,.0165,W,'#e0342c',one(1),44,n=620,lo=(96,9))
    B_=[pt_[1]+V(.012,-.020,.014),pt_[2]+V(0,-.030,.016),pt_[3]+V(-.004,-.030,.014)];be=lambda q:balls(q,[(p,.0215) for p in B_]);sol(k,'bells',be,(-.12,1.15,.10),(.16,1.44,.22),.0022,500,[(None,GO),(lambda P,N:np.any([np.abs(P[...,1]-p[1]+.004)<.0026 for p in B_],0)*(N[...,2]>.1)*(np.any([np.linalg.norm(P-p,axis=-1)<.024 for p in B_],0)),'#3a1c08')],bone=1,tex=160)
    ob=lambda q:_ring2(q,1.020,.062,.012);ob2=lambda q:_ring2(q,1.022,.010,.021);gm=lambda q:(lambda u:(np.abs(u[...,0])/.018+np.abs(u[...,1])/.024+np.abs(u[...,2])/.012-1)*.009)(q-V(0,1.022,.150))
    sol(k,'obi',lambda q:np.min([ob(q),ob2(q),gm(q)],0),(-.20,.97,-.17),(.20,1.075,.175),.0028,1500,[(None,clo(k,'#1a1018')),(near(ob2),GO),(near(gm),'glow',1)],bone=0,tex=224,kd='cloth')
    def bw(q):
        u=q-V(0,1.050,-.165);x=np.abs(u[...,0]);v=np.stack([x,u[...,1],u[...,2]],-1);d=np.minimum(ell(v,(.072,.022,-.006),(.074,.046,.026)),ell(v,(0,.0,-.010),(.022,.028,.026)));pl=.004*np.sin(np.arctan2(v[...,1]-.01,v[...,0])*26);d=np.where(x>.022,d+pl,d);tl=ex(psdf(x,u[...,1],[(.004,.0),(.030,.0),(.076,-.190),(.050,-.165),(.026,-.200)]),u[...,2]+.012+.10*u[...,1]*-1*.6,.0045,.002);return np.minimum(d,tl)
    sol(k,'bow',bw,(-.155,.835,-.235),(.155,1.13,-.115),.0026,1500,[(None,clo(k,'#1a1018')),(lambda P,N:(np.abs(P[...,0])>.024)*(P[...,1]>1.0)*(np.abs(np.sin(np.arctan2(P[...,1]-1.06,np.abs(P[...,0]))*13))<.22),'#3a2a36'),(lambda P,N:(P[...,1]<.905)*(P[...,1]>.892),GO)],bone=0,tex=224,kd='cloth')
    plates(k,'wrap','shl',[dict(full=(.058,.372),g=.002,th=.009,b=.003,c=W,spec=.1,cut=[([(-181,a_),(0,a_+.012),(181,a_)],.0022) for a_ in(.10,.145,.19,.235,.28,.325)])]+[dict(full=(.052,.064),g=.004,th=.013,b=.005,c=R_),dict(full=(.364,.378),g=.003,th=.013,b=.005,c=R_)],1200,tex=256,kd='cloth')
    for i,(s_,c_) in enumerate(((1,0),(-1,0))):
        plates(k,'cord%d'%i,'shl',[dict(full=(a_,a_+.0085),g=.009,th=.008,b=.0035,c=R_) for a_ in(.115,.185,.255,.325)],700,tex=96,kd='cloth');_tilt(XP[-1],'shl',.30*s_)
    PART[k['id']]={'tee neck gaiter':'0c060a 1a1018 2e1c28 f8ecd8','legL legR pelvis':'14060c 4a1020 6e1c2c f8ecd8','hand':'14080e 24121c 3a1c28 f8ecd8','shoe':'1c0a14 8c1a2c f0e4d4 ffffff'}
    return BASE+['hood','collar','buckle','mask','skull','gaiter','cargoL','cargoR','hem']
def _ring2(q,y,h,off,th=.010,tilt=0):
    f=PV.f(np.clip(q[...,1],.9,1.055));r=np.hypot(q[...,0]/f[...,0],q[...,2]/np.where(q[...,2]>0,f[...,1],f[...,2]));return ex(np.abs(q[...,1]-y-tilt*q[...,0])-h/2,(r-1)*.125-off,th/2,.003)
# ---- 深海の潜り手 ----
def kl_shinkai(k):
    BR='#d8984a';BD='#9a5c24';BL='#f2c77e';C=V(0,1.722,-.004)
    sp=lambda q:np.maximum(ell(q,C,(.142,.152,.146)),1.585-q[...,1]);seam=lambda q:np.minimum(torus(q,C+V(0,.0,0),.143,.0045,0)*1.,9) if 0 else np.maximum(np.abs(ell(q,C,(.1445,.1545,.1485)))-.003,np.minimum(np.abs(q[...,0])-.007,np.abs(q[...,1]-1.800)-.006))
    F=V(0,1.722,.118);rf=lambda q:np.hypot(q[...,0],q[...,1]-F[1]);tubeF=lambda q:ex(np.abs(rf(q)-.083)-.010,q[...,2]-.116,.040,.004);rim=lambda q:np.hypot(rf(q)-.086,q[...,2]-.157)-.0125;gl=lambda q:np.maximum(ell(q,(0,1.722,.100),(.080,.080,.050)),.06-q[...,2])
    bars=lambda q:np.min([np.maximum(np.hypot(q[...,0]-x,q[...,2]-.168)-.0052,np.abs(q[...,1]-1.722)-math.sqrt(.084**2-x*x)) for x in(-.034,.034)]+[np.maximum(np.hypot(q[...,1]-1.722,q[...,2]-.170)-.0046,np.abs(q[...,0])-.084)],0);bt=lambda q:balls(q,[((.086*math.cos(a),1.722+.086*math.sin(a),.168),.0078) for a in np.arange(8)*math.pi/4+.39])
    sd=lambda q:np.minimum(ex(np.abs(np.hypot(q[...,1]-1.725,q[...,2]+.012)-.045)-.009,np.abs(q[...,0])-.138,.022,.004),np.hypot(np.hypot(q[...,1]-1.725,q[...,2]+.012)-.046,np.abs(q[...,0])-.160)-.0085);sg=lambda q:np.maximum(ell(ab(q),(.136,1.725,-.012),(.024,.042,.042)),.12-np.abs(q[...,0]))
    top=lambda q:np.min([cyl(q,(0,1.876,-.010),1,.034,.014,.004),cyl(q,(0,1.900,-.010),1,.016,.016,.003),cone(q,(-.040,1.914,-.010),(.040,1.914,-.010),.0075,.0075)],0);nk=lambda q:np.minimum(band(q,.128,.124,1.545,1.600,.022,None,0,.006),np.hypot((ellz(q,.142,.138)-1)*.14,q[...,1]-1.572)-.013)
    pipe=lambda q:tube1(q,[V(-.10,1.655,-.115),V(-.115,1.60,-.165),V(-.095,1.50,-.20)],.0135)
    G=[sp,seam,tubeF,rim,gl,bars,bt,sd,sg,top,nk]
    def face(kk):P=kk['P'];o=samp('shinkai_h2',.5+P[...,0]/.150,.5-(P[...,1]-1.722)/.150);return o[...,:3]
    sol(k,'helm',lambda q:np.min([f(q) for f in G],0),(-.185,1.525,-.17),(.185,1.93,.195),.0028,6200,[(None,BR),(lambda P,N:(sp(P)<.001)*(np.sin(P[...,1]*90+np.sin(P[...,0]*70)*2)*np.sin(P[...,2]*80+P[...,0]*50)>.72),'#e2a656'),(near(seam),BD),(near(tubeF),BD),(near(rim),BR),(near(bars),BL),(near(bt),'#fff0cc'),(near(sd),BR),(near(sg),'glow',1),(near(top),BL),(near(nk),BR),(lambda P,N:(nk(P)<.001)*(np.abs(P[...,1]-1.552)<.003),BD),(near(gl),face,1)],kd='metal',tex=512)
    cs=lambda q:np.maximum(smin(ell(q,(0,1.360,-.004),(.232,.215,.176)),ell(q,(0,1.42,-.004),(.15,.17,.14)),.02),np.maximum(1.372-q[...,1]+.30*np.maximum(np.abs(q[...,0])-.12,0)-.06*(1-np.clip(np.abs(q[...,0])/.12,0,1)),q[...,1]-1.560));
    cd=lambda y,x:0
    def edge(q):return 1.372+.30*np.maximum(np.abs(q[...,0])-.12,0)*-1*-1-.06*(1-np.clip(np.abs(q[...,0])/.12,0,1))
    fl=lambda q:np.maximum(np.minimum(ell(q,(0,1.360,-.004),(.240,.223,.184)),9),np.abs(q[...,1]-edge(q)-.008)-.011);NB=[(x*.86+.0,1.420-.0*abs(x),s) for x in(-.18,-.09,0,.09,.18) for s in(1,-1)]
    def bp(q):
        L=[]
        for x,y,s in NB:z=s*.176*math.sqrt(max(0,1-(x/.232)**2-((y-1.36)/.215)**2))-.004;L.append(((x,y,z),.0105))
        return balls(q,L)
    sol(k,'corse',lambda q:np.min([cs(q),fl(q),bp(q)],0),(-.255,1.29,-.20),(.255,1.575,.20),.0032,2600,[(None,BR),(near(fl),BL),(near(bp),'#fff0cc'),(lambda P,N:(cs(P)<.001)*(np.abs(P[...,1]-1.500)<.0028),BD)],bone=1,tex=360)
    dial=lambda q:np.minimum(cyl(q,(0,1.215,.176),2,.050,.016,.004),np.hypot(np.hypot(q[...,0],q[...,1]-1.215)-.048,q[...,2]-.192)-.0075)
    def dp(kk):
        P=kk['P'];x,y=P[...,0],P[...,1]-1.215;e=np.hypot(x,y);t=np.concatenate([shade(col(k,BR),kk['N'],kk['ao']),np.zeros(kk['shape']+(1,))],-1);m=(e<.0405)*(kk['N'][...,2]>.4)*1.;t[...,:3]=over(t[...,:3],m,raw_('#0c5a62'));t[...,3]=m*.55;an=np.arctan2(y,x);t[...,:3]=over(t[...,:3],m*(e>.030)*(np.abs(((an*180/np.pi)%30)-15)>12)*((an>-.6)|(an<-2.5)),raw_('#9ffff0'))
        d=_l2(x,y,(0,0),(.018,.024));t[...,:3]=over(t[...,:3],m*(d<.0025),np.ones(3));t[...,3]=np.maximum(t[...,3],m*(d<.0025));return t
    plates(k,'chest','front',[dict(poly=[(0,1.325),(.095,1.325),(.090,1.160),(.050,1.105),(0,1.095)],g=.004,th=.018,b=.005,c=BR,trim=BL,tw=.006,o=.010,glow=[([(0,1.300),(0,1.275)],.006),([(-.060,1.150),(-.030,1.125)],.0)][:1])],1500,tex=300,extra=(dial,dp))
    tk=lambda q:np.min([cyl(ab(q),(.064,1.270,-.205),1,.052,.125,.02),ell(ab(q),(.064,1.392,-.205),(.052,.042,.052)),ell(ab(q),(.064,1.150,-.205),(.052,.036,.052)),cyl(ab(q),(.064,1.445,-.205),1,.018,.018,.004)],0);tb=lambda q:np.min([torus(ab(q),(.064,y,-.205),.053,.0065,1) for y in(1.350,1.190)]+[rbx(q,(0,1.270,-.165),(.10,.10,.020),.01)],0);gs=lambda q:rbx(ab(q),(.064,1.270,-.256),(.009,.055,.004),.002);hs=lambda q:np.minimum(tube1(ab(q),[V(.064,1.455,-.205),V(.120,1.500,-.185),V(.150,1.560,-.120),V(.128,1.600,-.075)],.0115),tube1(ab(q),[V(.110,1.200,-.18),V(.185,1.190,-.09),V(.188,1.230,.04),V(.120,1.270,.150)],.0120))
    pack(k,'bpack',lambda q:np.min([tk(q),tb(q),gs(q),hs(q)],0),(-.215,1.09,-.27),(.215,1.625,.175),[(None,BR),(near(tb),BD),(near(gs),'glow',1),(near(hs),'#1a2a32'),(lambda P,N:(hs(P)<.0012)*(np.sin((P[...,0]*np.sign(P[...,0])+P[...,1]-P[...,2])*420)>.3),'#2c4450'),(lambda P,N:(tk(P)<.001)*(P[...,1]>1.425),BL)],3000,330)
    ch=[dict(full=(a_,a_+.026),g=.004+.004*(i%2)*0,th=.018,b=.008,c=('c1','c2')[i%2],spec=.25) for i,a_ in enumerate(np.arange(-.075,.215,.0285))]
    plates(k,'ribs','ual',ch,2400,tex=300,kd='leather');XP[-1]['f']=(lambda f0:lambda q:smax(f0(q),.150-q[...,0],.006))(XP[-1]['f'])
    plates(k,'gaunt','fal',[dict(full=(a_,a_+.024),g=.001,th=.014,b=.006,c=('c1','c2')[i%2],spec=.25) for i,a_ in enumerate((.020,.048,.076))]+[dict(full=(.106,.210),g=.002,th=.012,b=.003,c=BR,flare=.014,fy=(.21,.106)),dict(full=(.102,.118),g=.016,th=.012,b=.005,c=BL),dict(full=(.150,.156),g=.010,th=.008,c='glow'),dict(full=(.200,.214),g=.001,th=.014,b=.005,c=BD)],2200,tex=300)
    plates(k,'thigh','thl',[dict(full=(.150,.172),g=.002,th=.010,b=.004,c='c0'),dict(a=78,poly=rect(26,.125,.225,.012),g=.006,th=.026,b=.006,c=BR,trim=BD,tw=.004,glow=[([(-16,.150),(16,.150)],.005)]),dict(full=(.300,.326),g=.001,th=.014,b=.006,c='c2',spec=.25),dict(full=(.330,.356),g=.001,th=.014,b=.006,c='c1',spec=.25)],1300,tex=224,kd='leather')
    kc=J['knee']+V(0,-.004,.060);kn=lambda q:np.minimum(np.maximum(ell(q,kc,(.064,.070,.050)),-.02-(q[...,2]-kc[2])),np.maximum(torus(q,kc+V(0,0,-.010),.066,.0075,2),-9))
    sol(k,'knee',kn,(.02,.43,.02),(.19,.62,.15),.0026,700,[(None,BR),(lambda P,N:(np.hypot(P[...,0]-kc[0],P[...,1]-kc[1])>.058),BL),(lambda P,N:(np.hypot(P[...,0]-kc[0],P[...,1]-kc[1])<.016),BD)],bone=8,tex=160,mir=True,wt=(one(8),one(10)),low=False)
    plates(k,'boot','shl',[dict(full=(a_,a_+.026),g=.001,th=.014,b=.006,c=('c1','c2')[i%2],spec=.25) for i,a_ in enumerate((.120,.150,.180,.210))]+[dict(full=(.244,.395),g=.004,th=.012,b=.003,c=BR,flare=.012,fy=(.30,.395)),dict(full=(.240,.258),g=.010,th=.012,b=.005,c=BL)],1700,tex=256)
    bb=lambda q:_ring2(q,1.012,.034,.010);bx=[(.0,.030),(.55,.026),(1.10,.026),(1.62,.026),(-.55,.026),(-1.10,.026),(-1.62,.026),(2.35,.026),(-2.35,.026)]
    def B1(i):a_,w=bx[i];p=PV.at(np.array(a_),np.array(1.010),np.array(.024));Rr=rot(0,a_,0);return lambda q:rbx(q,p,(w,.026,.013),.005,Rr)
    BB=[B1(i) for i in range(len(bx))];sol(k,'belt2',lambda q:np.min([bb(q)]+[f(q) for f in BB],0),(-.23,.965,-.20),(.23,1.055,.20),.0028,1900,[(None,'c0')]+[(near(f),BR) for f in BB]+[(lambda P,N:(np.abs(P[...,1]-1.010)<.004)*(np.min([f(P) for f in BB],0)<.001),BD)],bone=0,tex=256)
    BRR='3a1c08 9a5c24 d8984a fbe6bc';PART[k['id']]={'shoe':BRR,'hand':'06141c 143038 23505c e2f2ea','tee':'06141c 17424e 347c8a a8c8c8'}
    return BASE+HEAD+['collar','armor','buckle','cargoL','cargoR']
from lim2 import *
from lim3 import *
FN2={n:globals()[n] for n in S if n in globals()}
CT=dict(kl_taika=['taika'],kl_kitsune=['kitsune'],kl_toudai=['toudai'],kl_kijutsu=['kijutsu','tail'],kl_douke=['douke'],kn_shishi=['shishi'],kn_hitsuji=['hitsuji','wool'],kn_daruma=['daruma'])
def coat2(k,n):
    g=lambda j:(lambda s,x,y:samp(f'{n}_{j}',x/899,y)[...,:3])
    if n in LOCAL:return LOCAL[n](k)
    return cloth(k,g(0),g(1))
if __name__=='__main__':
    ID=sys.argv[1];only=sys.argv[2:] or ['x','c','t'];k=S[ID];import export,json,p3;drop=None
    if 'x' in only or 't' in only:drop=FN2[ID](k)
    if 'x' in only:json.dump(drop,open(f'out/{ID}.drop','w'));export.export('x_'+ID,XP,2048,0)
    if 'c' in only:
        for i,n in enumerate(CT.get(ID,[])):p3.save_cape(f'out/{ID}-c{"2" if i else ""}.png',lambda n=n:coat2(k,n))
    if 't' in only:CTX['f']=dyes(k,PART.get(ID,{}));export.export('t_'+ID,PARTS)
