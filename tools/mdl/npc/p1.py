from core import *
from xp import ring
BLK='#22242c';PAN='#24262e';INK='#14151b';CY='#22d3f5';WHT='#eceef2';GRY='#7d828f';ORG='#ee7a2c'
def emis(t,m,col=CY):
    t=np.concatenate([t[...,:3],np.zeros(t.shape[:2]+(1,))],-1) if t.shape[-1]==3 else t
    t=t.copy();t[...,:3]=over(t[...,:3],m,col);t[...,3]=np.maximum(t[...,3],m);return t
def flat(shape,c):return np.ones(shape+(3,))*hexc(c)
def path3(A,t):
    A=np.asarray(A,float);return CubicSpline(np.linspace(0,1,len(A)),A)(t)
# ---- 腕の道すじ ----
S,E,W=J['sho'],J['elb'],J['wri'];LA=np.linalg.norm(E-S);LB=np.linalg.norm(W-E);LT=LA+LB
def armc(s):
    s=np.asarray(s,float)[...,None];a=np.where(s<0,S+V(.93,.22,0)*s*1.05,S+(E-S)/LA*s);b=E+(W-E)/LB*(s-LA);k=ss(-.05,.05,s-LA);return a*(1-k)+b*k
def prof(xs,ys):return PchipInterpolator(xs,ys)
def limbloft(c,s,ru,rv,nu,ref=V(0,0,1)):
    d=np.gradient(c,axis=0);return np.stack([ring(c[i],d[i],ref,nu,ru[i],rv[i]) for i in range(len(s))])
def disp_loft(P,h,closed=True):return P+nrm(P,closed)*h[...,None]
def sleeve():
    nv,nu=300,320;s=np.linspace(-.085,LT-.030,nv);c=armc(s);c=np.stack([gaussian_filter(c[:,i],14,mode='nearest') for i in range(3)],-1)
    r=prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.058,.078,.086,.089,.087,.083,.086,.088,.078,.053,.045])(s);P=limbloft(c,s,r*1.0,r*1.0,nu)
    th=np.arange(nu)/nu*2*np.pi;R=.088;X,Y=np.meshgrid(th*R,s);per=2*np.pi*R
    F=Folds();inner=lambda a:.55+.45*np.cos(a-np.pi*.25)
    F.zig(LA-.07,LA+.07,2,.046,R,.0120,.0135,.46,3);F.zig(LT-.165,LT-.050,3,.037,R,.0115,.0120,.36,5);F.zig(.06,LA-.09,2,.066,R,.0070,.0160,.75,8)
    F.add([(1.2*R,.00),(1.6*R,.07),(2.2*R,.12)],.012,.008,.6).add([(4.9*R,.02),(4.4*R,.09)],.014,.006,-.5)
    h=F(X,Y,per)*ss(-.01,.04,s)[:,None]*(1-ss(LT-.055,LT-.04,s))[:,None];h=np.tanh(h/.016)*.016;P=disp_loft(P,h)
    def paint(k):
        c0=flat(k['shape'],BLK);t=tone(c0,k['h'],k['sc'],sheen=.75,edge=.25,hl='#646a79',light=(-.45,1.));px=nu/(2*np.pi)
        for a in (0.05,3.25):  # 縫い目
            m=stroke(k['shape'],[(a*px,0),(a*px+6,nv)],2.2);t=over(t,m*.8,INK);m=stroke(k['shape'],[(a*px+4,0),(a*px+10,nv)],1.);t=over(t,m*.35,'#565b68')
        return t
    return P,h,paint
SL=sleeve()
def cuff():
    nv,nu=64,320;s=np.linspace(LT-.062,LT+.012,nv);c=armc(s);v=np.linspace(0,1,nv);r=.043+.010*np.sin(np.pi*v)**.6+.004*(1-v);P=limbloft(c,s,r,r,nu);th=np.arange(nu)/nu*2*np.pi;h=(np.abs(np.sin(th*17))**.6*.0032)[None]*np.sin(np.pi*v)[:,None]**.5;P=disp_loft(P,h)
    def paint(L):
        def f(k):
            t=tone(flat(k['shape'],'#1b1c22'),k['h'],k['sc'],cav=.9,edge=.5,hl='#4a4e5a')
            if L: # 外側の札
                x=int(nu*.75);m=poly(k['shape'],[(x-34,10),(x+34,10),(x+34,54),(x-34,54)]);t=over(t,m,'#2b2e37');t=emis(t,poly(k['shape'],[(x-28,14),(x-22,14),(x-22,50),(x-28,50)]));
                for q,y in enumerate((20,31,42)):t[...,:3]=over(t[...,:3],text(k['shape'],['A-22','NIGHT','04:20'][q],(x+6,y),8,flipx=True),WHT)
            return t
        return f
    return P,h,paint
CU=cuff();M_=V(-1,1,1)
for sg,L in ((1,True),(-1,False)):
    m=V(sg,1,1)
    patch('sleeve'+'RL'[L],SL[0]*m,SL[2],'cloth',w_arm(L),True,(46,34),not L,disp=SL[1]);patch('cuff'+'RL'[L],CU[0]*m,CU[2](L),'cloth',w_arm(L),True,(8,34),not L,disp=CU[1])
# ---- 胴。y ごとの (横, 前, 後ろ) ----
class Tor:
    def __init__(s,R,n=2.35):R=np.array(R,float);s.f=PchipInterpolator(R[:,0],R[:,1:]);s.n=n;s.lo,s.hi=R[0,0],R[-1,0]
    def at(s,th,y,off=0):
        q=s.f(y);w,f,b=q[...,0]+off,q[...,1]+off,q[...,2]+off;a,c=np.sin(th),np.cos(th);e=2/s.n;return np.stack([np.sign(a)*np.abs(a)**e*w,y+0*a,np.sign(c)*np.abs(c)**e*np.where(c>0,f,b)],-1)
    def z(s,x,y,off=0):q=s.f(y);u=np.clip(np.abs(x)/(q[...,0]+off),0,.995);return (q[...,1]+off)*(1-u**s.n)**(1/s.n)
JK=Tor([(1.02,.148,.112,.118),(1.055,.160,.122,.126),(1.09,.180,.140,.140),(1.15,.186,.146,.144),(1.25,.186,.146,.146),(1.34,.196,.142,.146),(1.41,.200,.126,.138),(1.45,.176,.104,.128),(1.485,.125,.090,.120),(1.52,.098,.082,.108)])
def opening(y,sd): # 前の開き。sd=1 が本人の左
    x=np.interp(y,[1.02,1.1,1.25,1.4,1.52],[.072,.078,.088,.072,.052] if sd>0 else [.078,.088,.098,.085,.055]);q=JK.f(y);return np.arcsin(np.clip((x/q[...,0])**(JK.n/2),0,1))
def jacket():
    nv,nu=330,600;y=np.linspace(1.066,1.52,nv);u=np.linspace(0,1,nu);a=opening(y,1)[:,None];b=2*np.pi-opening(y,-1)[:,None];th=a+(b-a)*u;P=JK.at(th,np.broadcast_to(y[:,None],th.shape));X=th*.17;Y=np.broadcast_to(y[:,None],th.shape);F=Folds();r=np.random.default_rng(4)
    F.zig(1.090,1.155,6,.040,.17,.0105,.0145,.42,2);
    for c,d in ((1.35,1),(4.93,-1)):
        for i in range(5):F.add([((c+d*.05)*.17,1.36-.03*i),((c+d*(.35+.1*i))*.17,1.33-.045*i),((c+d*(.75+.1*i))*.17,1.31-.03*i)],.011,.0065,.5*d)
        for i in range(4):F.add([((c-d*.1)*.17,1.35-.03*i),((c-d*(.38+.08*i))*.17,1.31-.05*i)],.011,.0055,-.5*d)
    F.add([(2.6*.17,1.42),(3.1*.17,1.33),(3.2*.17,1.24)],.014,.006,.5).add([(3.7*.17,1.42),(3.3*.17,1.30)],.014,.005,-.5)
    h=F(X,Y)*ss(1.066,1.085,Y)*(1-ss(1.40,1.47,Y));h=np.tanh(h/.014)*.014;P=P+nrm(P)*h[...,None]
    def paint(k):
        t=tone(flat(k['shape'],BLK),k['h'],k['sc'],sheen=.75,edge=.25,hl='#646a79',light=(-.4,-1.));s=k['shape'];P=k['P']
        for a in (1.28,5.0): # 肩からの切り替え線
            i=np.argmin(np.abs(th-a),1);m=stroke(s,[(i[j],j) for j in range(0,nv,30)],2.4);t=over(t,m*.85,INK)
        t=over(t,stroke(s,[(0,int(nv*.77)),(nu,int(nv*.77))],2.2)*.8,INK)
        # ファスナーと前立て
        for x,d in ((0,1),(nu-1,-1)):
            t=over(t,stroke(s,[(x+d*13,0),(x+d*13,nv)],2),INK);zy=(np.arange(nv)//3%2)[:,None]*np.ones(nu);z=stroke(s,[(x+d*3,0),(x+d*3,nv)],6);t=over(t,z,'#0f1014');t=over(t,z*zy,'#a9aebb')
        # 光る斜めの線（ポケット）
        for sd in (1,-1):
            q=(P[...,2]>0)&(P[...,0]*sd>0);x=P[...,0]*sd;yy=P[...,1];ax,ay,bx,by=(.103,1.225,.150,1.115);dx,dy=bx-ax,by-ay;tt=np.clip(((x-ax)*dx+(yy-ay)*dy)/(dx*dx+dy*dy),0,1);d=np.hypot(x-ax-tt*dx,yy-ay-tt*dy);t=over(t[...,:3],np.where(q,1-ss(.0070,.0085,d),0),INK) if t.shape[-1]==3 else np.concatenate([over(t[...,:3],np.where(q,1-ss(.0070,.0085,d),0),INK),t[...,3:]],-1);t=emis(t,np.where(q,1-ss(.0030,.0040,d),0))
        return t
    return P,h,paint
JKT=jacket();patch('jacket',JKT[0],JKT[2],'cloth',lambda p:sho_w(p),False,(34,60),disp=JKT[1],two=.007)
def sho_w(p): # 肩先だけ、腕に少しついていく
    t=ss(1.0,1.14,p[...,1]);k=.45*ss(.15,.215,np.abs(p[...,0]))*ss(1.30,1.42,p[...,1]);L=p[...,0]>0;return [(np.full(t.shape,0),1-t),(np.full(t.shape,1),t*(1-k)),(np.where(L,3,5),t*k)]
def hem():
    nv,nu=70,700;v=np.linspace(0,1,nv);y=lerp(1.012,1.074,v);a=opening(y,1)[:,None];b=2*np.pi-opening(y,-1)[:,None];th=a+(b-a)*np.linspace(0,1,nu);P=JK.at(th,np.broadcast_to(y[:,None],th.shape),.004);h=(.006*np.sin(np.pi*v)**.6)[:,None]+(np.abs(np.sin(np.linspace(0,1,nu)*62*np.pi))**.6*.0035)[None]*np.sin(np.pi*v)[:,None]**.5;P=P+nrm(P)*h[...,None];return P,h
HM=hem();patch('hem',HM[0],lambda k:tone(flat(k['shape'],'#1b1c22'),k['h']*1.4,k['sc'],cav=.95,edge=.6,hl='#4a4e5a',light=(-.4,-1)),'cloth',w_torso,False,(7,70),disp=HM[1],two=.008)
# ---- 中の白いシャツと首 ----
TE=Tor([(.99,.132,.100,.09),(1.05,.140,.108,.095),(1.12,.142,.112,.1),(1.25,.155,.118,.1),(1.40,.15,.116,.1),(1.48,.10,.085,.09)])
def teep(k):
    P=k['P'];t=tone(flat(k['shape'],'#c2c6d0'),k['h'],k['sc'],cav=.6,edge=.5,hl='#e8eaf0',light=(-.4,-1));y=P[...,1]-.55*np.abs(P[...,0]);m=ss(1.243,1.246,y);t=over(t,ss(1.215,1.244,y)*.45,'#6d7280');w=((P[...,1]+.5*np.abs(P[...,0]))*46)%1;d=lerp(hexc('#17181d'),hexc('#2f323c'),(ss(.1,.5,w)*(1-ss(.75,.85,w)))[...,None]);return t*(1-m[...,None])+d*m[...,None]
def tee():
    nv,nu=230,240;y=np.linspace(1.0,1.42,nv);th=np.linspace(-1.25,1.25,nu);T,Y=np.meshgrid(th,y);P=TE.at(T,Y);F=Folds()
    for a,b in (((-.13,1.22),(.02,1.12)),((-.12,1.16),(.03,1.075)),((.13,1.21),(0,1.10)),((.12,1.13),(-.01,1.05)),((-.11,1.10),(.02,1.03)),((.11,1.075),(.03,1.025)),((-.03,1.24),(.04,1.17))):F.add([a,((a[0]+b[0])/2,(a[1]+b[1])/2-.012),b],.011,.0065,.5)
    h=F(T*.125,Y);P=P+nrm(P)*h[...,None];patch('tee',P,teep,'cloth',w_torso,False,(24,24),disp=h)
tee()
def neck():
    nv,nu=96,160;v=np.linspace(0,1,nv);c=path3([(0,1.40,.0),(0,1.50,.004),(0,1.62,.02)],v);r=np.interp(v,[0,.35,.6,1],[.115,.078,.066,.062]);P=limbloft(c,v,r,r,nu)*1.;h=np.abs(np.sin(v*np.pi*7))[:,None]**.5*.004*np.ones(nu);n=nrm(P,True);
    if (n*(P-c[:,None])).sum()<0:n=-n
    P=P+n*h[...,None];return P,h
NK=neck();patch('neck',NK[0],lambda k:tone(flat(k['shape'],'#191a20'),k['h'],k['sc'],cav=.9,edge=.6,hl='#4b4f5c'),'cloth',w_head,True,(18,20),flip=True,disp=NK[1])
# ---- ズボン ----
H_,Kn,An=J['hip'],J['knee'],J['ankle']
def leg():
    nv,nu=430,340;y=np.linspace(.955,.262,nv);cx=np.interp(y,[.10,.262,.525,.75,.955],[.112,.110,.106,.094,.080]);cz=np.interp(y,[.10,.262,.525,.80,.955],[-.022,-.014,.012,.004,-.006]);c=np.stack([cx,y,cz],-1);c=np.stack([gaussian_filter(c[:,i],20,mode='nearest') for i in range(3)],-1);c[:,1]=y
    r=prof([.262,.285,.33,.40,.48,.54,.62,.74,.85,.93,.955],[.049,.058,.074,.074,.068,.070,.079,.090,.096,.092,.088])(y);P=limbloft(c,y,r*1.04,r*np.interp(y,[.26,.8,.955],[1,1,.92]),nu)
    th=np.arange(nu)/nu*2*np.pi;R=.088;X,Y=np.meshgrid(th*R,-y);per=2*np.pi*R;F=Folds();F.zig(-.60,-.45,2,.052,R,.0100,.0150,.46,11);F.zig(-.385,-.290,3,.038,R,.0120,.0125,.34,12);F.zig(-.80,-.66,1,.075,R,.0060,.0170,.8,13)
    F.add([(1.4*R,-.90),(.7*R,-.84),(.1*R,-.80)],.013,.0075,.6).add([(1.5*R,-.86),(.9*R,-.79),(.3*R,-.73)],.013,.007,.6).add([(1.6*R,-.88),(2.4*R,-.83),(3.2*R,-.80)],.014,.008,.5).add([(1.7*R,-.84),(2.6*R,-.76)],.014,.006,.5)
    h=F(X,Y,per)*(1-ss(-.278,-.264,Y));h=np.tanh(h/.015)*.015;P=disp_loft(P,h)
    def paint(L):
        def f(k):
            t=tone(flat(k['shape'],PAN),k['h'],k['sc'],sheen=.30,cav=.62,edge=.35,hl='#5b606e',light=(-.45 if L else .45,1.));px=nu/(2*np.pi);sh=k['shape'];o=4.72
            t=over(t,stroke(sh,[(o*px+5,0),(o*px+5,nv)],3.4)*.9,'#0f1014');t=over(t,stroke(sh,[(o*px-1,60),(o*px-1,nv)],4)*.95,'#8d93a1');t=over(t,stroke(sh,[(1.57*px,0),(1.57*px,nv)],2)*.7,INK)
            if L: # 膝上の印
                x,y0=.45*px,250
                for a,b in (((x-9,y0),(x,y0-9)),((x,y0-9),(x+9,y0)),((x+9,y0),(x,y0+9)),((x-6,y0+16),(x-6,y0+16.1)),((x+2,y0+18),(x+2,y0+18.1))):t=over(t,stroke(sh,[a,b],4),'#6b7080')
            return t
        return f
    return P,h,paint
LG=leg()
def lcuff():
    nv,nu=64,340;y=np.linspace(.288,.225,nv);v=np.linspace(0,1,nv);c=np.stack([np.full(nv,.1105),y,np.full(nv,-.0145)],-1);r=.047+.012*np.sin(np.pi*v)**.6;P=limbloft(c,y,r*1.05,r,nu);th=np.arange(nu)/nu*2*np.pi;h=(np.abs(np.sin(th*18))**.6*.0034)[None]*np.sin(np.pi*v)[:,None]**.5;return disp_loft(P,h),h
LC=lcuff()
def sock():
    nv,nu=90,160;y=np.linspace(.245,.12,nv);c=np.stack([np.full(nv,.111),y,np.linspace(-.014,-.022,nv)],-1);r=np.interp(y,[.12,.18,.245],[.040,.038,.042]);P=limbloft(c,y,r*1.1,r,nu);th=np.arange(nu)/nu*2*np.pi;h=(np.abs(np.sin(th*11))**.6*.0022)[None]*np.ones((nv,1));return disp_loft(P,h),h
SO=sock()
for sg,L in ((1,True),(-1,False)):
    m=V(sg,1,1);patch('leg'+'RL'[L],LG[0]*m,LG[2](L),'cloth',w_leg(L),True,(54,32),not L,disp=LG[1]);patch('lcuff'+'RL'[L],LC[0]*m,lambda k:tone(flat(k['shape'],'#191a20'),k['h'],k['sc'],cav=.9,edge=.5,hl='#4a4e5a'),'cloth',w_leg(L),True,(8,34),not L,disp=LC[1])
    patch('sock'+'RL'[L],SO[0]*m,lambda k:tone(flat(k['shape'],'#3d404a'),k['h'],k['sc'],cav=.6,edge=.3,hl='#9a9fac'),'cloth',w_leg(L),True,(6,20),not L,disp=SO[1])
PV=Tor([(.835,.060,.045,.060),(.87,.125,.088,.110),(.92,.158,.108,.128),(.98,.156,.108,.122),(1.03,.142,.104,.110),(1.06,.138,.102,.106)],2.3)
def pelvis():
    nv,nu=200,420;y=np.linspace(.835,1.05,nv);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=PV.at(T,Y);F=Folds();R=.13
    for s_ in (1,-1):
        for i in range(3):F.add([(s_*(.25+.1*i)*R,.87+.01*i),(s_*(.62+.15*i)*R,.895+.022*i),(s_*(1.05+.15*i)*R,.90+.035*i)],.010,.006,.5*s_)
        F.add([(np.pi*R-s_*.15*R,.88),(np.pi*R-s_*.9*R,.91)],.012,.006,.5)
    h=F(T*R,Y,2*np.pi*R);P=P+nrm(P,True)*h[...,None]
    def paint(k):
        t=tone(flat(k['shape'],PAN),k['h'],k['sc'],sheen=.25,cav=.62,edge=.3,hl='#5b606e',light=(-.4,-1));sh=k['shape'];t=over(t,stroke(sh,[(3,0),(3,nv)],2.4),INK);t=over(t,stroke(sh,[(nu/2,0),(nu/2,nv)],2.4)*.8,INK)
        for a in (.75,2*np.pi-.75):x=a/(2*np.pi)*nu;d=1 if a<3 else -1;t=over(t,stroke(sh,[(x,nv-20),(x+d*26,nv-90)],2.6)*.9,INK)
        return t
    patch('pelvis',P,paint,'cloth',lambda p:pel_w(p),True,(16,40),disp=h)
def pel_w(p):
    y=p[...,1];h=ss(.83,.97,y);x=p[...,0];s=ss(-.05,.05,x);return [(np.full(y.shape,0),h),(np.full(y.shape,7),(1-h)*s),(np.full(y.shape,9),(1-h)*(1-s))]
pelvis()
def belt():
    nv,nu=40,500;v=np.linspace(0,1,nv);y=lerp(1.005,1.05,v);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=PV.at(T,Y,.006+0*T);P[...,1]+=-.012*np.sin(T)*1.;h=(.004*(1-(2*v-1)**8))[:,None]*np.ones(nu);P=P+nrm(P,True)*h[...,None]
    def paint(k):
        t=tone(flat(k['shape'],'#17181e'),k['h'],k['sc'],cav=.5,edge=.6,hl='#565b68',light=(0,-1));
        for q in (6,33):t=over(t,stroke(k['shape'],[(0,q),(nu,q)],1.2)*((np.arange(nu)//4%2)[None]*np.ones((nv,1)))*.7,'#6b7080')
        return t
    patch('belt',P,paint,'leather',one(0),True,(4,44),disp=h)
belt()
# ---- フード ----
def mirc(h):h=[tuple(p) for p in h];return [(-x,y,z) for x,y,z in h[:0:-1]]+h
def hood():
    L=[[(0,1.846,.118),(.046,1.800,.114),(.079,1.722,.096),(.089,1.640,.078),(.083,1.565,.076),(.066,1.500,.092)],
       [(0,1.876,.088),(.062,1.824,.078),(.100,1.732,.058),(.111,1.638,.040),(.114,1.555,.036),(.112,1.480,.050)],
       [(0,1.893,.022),(.071,1.840,.006),(.110,1.742,-.010),(.119,1.640,-.020),(.124,1.550,-.020),(.130,1.470,-.010)],
       [(0,1.862,-.066),(.063,1.814,-.070),(.098,1.732,-.076),(.107,1.640,-.082),(.112,1.550,-.086),(.120,1.470,-.086)],
       [(0,1.782,-.120),(.042,1.750,-.121),(.064,1.694,-.126),(.072,1.622,-.130),(.077,1.550,-.132),(.082,1.470,-.136)],
       [(0,1.720,-.132),(.0004,1.685,-.136),(.0004,1.645,-.139),(.0004,1.600,-.141),(.0004,1.550,-.142),(.0004,1.470,-.144)]]
    nv,nu=300,420;P=spl([mirc(l) for l in L],nv,nu,kind=PchipInterpolator);P=np.stack([gaussian_filter(P[...,i],(8,3),mode='nearest') for i in range(3)],-1);v=np.linspace(0,1,nv)[:,None];u=np.linspace(-1,1,nu)[None];F=Folds() # 座標: x=u*.45m, y=v*.34m
    for s_ in (1,-1):
        F.add([(s_*.05,.05),(s_*.13,.10),(s_*.27,.10)],.014,.0055,.5*s_).add([(s_*.03,.12),(s_*.14,.19),(s_*.30,.17)],.016,.0060,.5*s_).add([(s_*.30,.04),(s_*.36,.09),(s_*.42,.17)],.012,.0060,-.5*s_).add([(s_*.33,.12),(s_*.40,.20)],.013,.0050,.5).add([(s_*.02,.20),(s_*.12,.27)],.014,.004,.5)
    X=u*.45+0*v;Y=v*.34+0*u;h=F(X,Y)*ss(0,.06,v);h=h+.004*np.exp(-((v-.03)/.022)**2)-.0025*np.exp(-((v-.075)/.012)**2)+.0025*np.exp(-(np.abs(u)*.45/.006)**2);P=P+nrm(P)*h[...,None]
    def paint(k):
        t=tone(flat(k['shape'],'#262830'),k['h'],k['sc'],sheen=.12,cav=.6,edge=.4,hl='#5c6170',light=(-.35,.2));sh=k['shape']
        for a in (0,.30,-.30):x=(a+1)/2*nu;t=over(t,stroke(sh,[(x,14),(x,nv)],2)*.8,INK)
        t=over(t,stroke(sh,[(0,26),(nu,26)],1.6)*.7,INK);return t
    patch('hood',P,paint,'cloth',w_head,False,(26,40),disp=h,two=.007)
hood()
# ---- 立ち襟 ----
def collar():
    R=[[(.030,1.470,.138),(.095,1.480,.108),(.130,1.492,.035),(.122,1.505,-.050),(.065,1.512,-.100),(0,1.512,-.118)],
       [(.068,1.512,.176),(.150,1.535,.128),(.172,1.552,.035),(.150,1.572,-.066),(.078,1.580,-.126),(0,1.580,-.142)],
       [(.112,1.556,.190),(.214,1.606,.108),(.186,1.632,.012),(.158,1.640,-.080),(.082,1.645,-.142),(0,1.645,-.156)]]
    nv,nu=110,560;v=np.linspace(0,1,nv)[:,None];C=[]
    for r in R:C.append([(x,y,z) for x,y,z in r]+[(-x,y,z) for x,y,z in r[-2::-1]])
    # 角を立たせるため、横は区分的に補間する
    a=np.array([0,.17,.3,.5-.1,.5-.05,.5]);a=np.concatenate([a,1-a[-2::-1]]);P=PchipInterpolator(a,np.array(C),axis=1)(np.linspace(0,1,nu));P=PchipInterpolator([0,.5,1],P,axis=0)(np.linspace(0,1,nv));h=.003*np.exp(-((v-.93)/.05)**2)-.002*np.exp(-((v-.82)/.04)**2)+0*P[...,0];N=nrm(P);c=(N*(P-V(0,1.55,0))).sum()
    def paint(k):
        t=tone(flat(k['shape'],BLK),k['h'],k['sc'],sheen=.3,cav=.5,edge=.7,hl='#6d7280',light=(0,-1));sh=k['shape'];z=stroke(sh,[(0,nv-8),(nu,nv-8)],7);t=over(t,z,'#0f1014');t=over(t,z*((np.arange(nu)//3%2)[None]*np.ones((nv,1))),'#a9aebb')
        for x in (6,nu-7):z=stroke(sh,[(x,0),(x,nv)],7);t=over(t,z,'#0f1014');t=over(t,z*((np.arange(nv)//3%2)[:,None]*np.ones(nu)),'#a9aebb')
        return t
    patch('collar',P,paint,'leather',one(1),False,(8,50),flip=c<0,disp=h,two=.007)
collar()
def bag():
    R=[[(0,1.660,-.150),(.080,1.655,-.140),(.145,1.632,-.100),(.180,1.600,-.030)],[(0,1.668,-.205),(.095,1.658,-.192),(.172,1.625,-.130),(.206,1.588,-.040)],[(0,1.590,-.242),(.108,1.582,-.225),(.188,1.555,-.152),(.216,1.532,-.050)],[(0,1.500,-.232),(.098,1.505,-.212),(.166,1.508,-.146),(.198,1.503,-.058)],[(0,1.462,-.170),(.075,1.478,-.160),(.135,1.490,-.120),(.175,1.490,-.060)]]
    nv,nu=230,420;P=spl([mirc(l) for l in R],nv,nu);X,Y=np.meshgrid(np.linspace(-.29,.29,nu),np.linspace(0,.27,nv));F=Folds()
    for s_ in (1,-1):F.add([(s_*.02,.07),(s_*.12,.10),(s_*.24,.09)],.014,.0070,.5).add([(s_*.05,.13),(s_*.15,.155),(s_*.25,.13)],.014,.0075,.5).add([(s_*.02,.18),(s_*.12,.20),(s_*.22,.17)],.013,.006,.5).add([(s_*.10,.04),(s_*.20,.05)],.012,.005,.5)
    h=F(X,Y)+.0025*np.exp(-(X/.006)**2);P=P+nrm(P)*h[...,None]
    def paint(k):
        t=tone(flat(k['shape'],'#282a33'),k['h'],k['sc'],sheen=.15,cav=.6,edge=.4,hl='#5c6170',light=(-.3,1.));
        for a in (-.11,0,.11):x=(a+.29)/.58*nu;t=over(t,stroke(k['shape'],[(x,20),(x*1.,nv)],2)*.8,INK)
        return t
    patch('bag',P,paint,'cloth',one(1),False,(20,34),disp=h,two=.006)
bag()
