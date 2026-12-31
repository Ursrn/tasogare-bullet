# スーツの体。細身の袖、折り目のあるスラックス、革靴。手、仮面、首は p1、p2 の物を使う
import p1,p2
from core import *
from p1 import Tor,armc,LA,LB,LT,prof,limbloft,disp_loft,path3,flat,pel_w,PV
from p2 import psdf,sline,w_hand
from sk import ex,XP
KEEP={q['name']:q for q in PARTS if q['name'] in('mask','skull','neck','hand')};PARTS[:]=[KEEP[n] for n in('mask','skull','neck','hand')]
# 色。スキンごとに dos.py が替える
C=dict(j='#1d1e25',jh='#5c6272',t='#1b1c23',th='#565c6b',ln='#0d0e12',cr='#3c404c',cuff='#c4c3c9',shoe='#17181d',shoeh='#8b92a2',sole='#0b0b0e',glove='#17181d',neck='#111218',pin=None,sleeve=None,lea=0,hair='#17171c')
SJ=Tor([(.78,.190,.136,.152),(.86,.186,.134,.152),(.94,.176,.126,.140),(1.00,.160,.114,.126),(1.06,.147,.107,.115),(1.11,.145,.110,.113),(1.18,.154,.120,.121),(1.27,.172,.131,.133),(1.34,.186,.130,.139),(1.41,.192,.114,.133),(1.45,.174,.097,.123),(1.485,.124,.084,.113),(1.52,.094,.078,.101)])
def pins(t,x,k,c): # 細い縞
    return over(t,ss(.86,.97,np.cos(x*2*np.pi/k))*.30,c)
def sleeve():
    nv,nu=300,300;s=np.linspace(-.088,LT-.012,nv);c=armc(s);c=np.stack([gaussian_filter(c[:,i],14,mode='nearest') for i in range(3)],-1)
    r=prof([-.09,-.04,.02,.09,.18,.27,.34,.42,.49,.53],[.050,.069,.073,.071,.070,.0665,.064,.058,.0525,.0500])(s);P=limbloft(c,s,r,r,nu);th=np.arange(nu)/nu*2*np.pi;R=.07;X,Y=np.meshgrid(th*R,s);per=2*np.pi*R;F=Folds()
    F.zig(LA-.060,LA+.055,2,.036,R,.0085,.0085,.42,3);F.zig(.10,LA-.09,1,.080,R,.0060,.0120,.8,8);F.zig(LT-.12,LT-.04,1,.045,R,.0040,.0100,.5,5)
    F.add([(1.2*R,.00),(1.7*R,.07),(2.3*R,.13)],.012,.006,.6).add([(4.9*R,.02),(4.4*R,.10)],.013,.005,-.5)
    h=F(X,Y,per)*ss(-.01,.04,s)[:,None]*(1-ss(LT-.045,LT-.025,s))[:,None];h=np.tanh(h/.012)*.012;h=h+.0022*ss(LT-.018,LT-.013,s)[:,None];P=disp_loft(P,h)
    def paint(k):
        cc=C['sleeve'] or C['j'];t=tone(flat(k['shape'],cc),k['h'],k['sc'],sheen=.95 if C['lea'] else .45,edge=.4 if C['lea'] else .22,hl=C['jh'] if not C['sleeve'] else '#ffffff',cav=.6 if not C['sleeve'] else .42,light=(-.45,1.));px=nu/(2*np.pi)
        if C['pin']:t=pins(t,np.broadcast_to(X,k['shape']),.0155,C['pin'])
        for a in(.05,3.25):t=over(t,stroke(k['shape'],[(a*px,0),(a*px+6,nv)],1.8)*.8,C['ln'])
        if not C['sleeve'] and C.get('btn',1):
            for i in range(4):t=over(t,stroke(k['shape'],[(4.35*px,nv-16-i*13),(4.35*px+.1,nv-16-i*13)],8),C.get('btn','#8d939e')) # 袖のボタン
        t=over(t,stroke(k['shape'],[(0,nv-5),(nu,nv-5)],1.4)*.7,C['ln']);return t
    return P,h,paint
SL=sleeve()
def cuff():
    nv,nu=40,200;s=np.linspace(LT-.030,LT+.008,nv);c=armc(s);v=np.linspace(0,1,nv);r=np.full(nv,.0465);P=limbloft(c,s,r,r,nu);h=np.zeros((nv,nu));return P,h,lambda k:over(tone(flat(k['shape'],C['cuff']),k['h'],k['sc']),stroke(k['shape'],[(0,nv-4),(nu,nv-4)],1.4)*.5,'#77747c')
CU=cuff()
for sg,L in((1,True),(-1,False)):
    m=V(sg,1,1);patch('sleeve'+'RL'[L],SL[0]*m,SL[2],'cloth',w_arm(L),True,(42,30),not L,disp=SL[1],two=.004);patch('cuff'+'RL'[L],CU[0]*m,CU[2],'cloth',w_arm(L),True,(4,26),not L,disp=CU[1],two=.003)
def w_jk(p): # 肩先は腕に少し、裾は腿についていく
    y=p[...,1];x=p[...,0];t=ss(1.0,1.14,y);k=.42*ss(.145,.205,np.abs(x))*ss(1.30,1.42,y);L=x>0;b=.62*ss(1.00,.80,y);s=ss(-.06,.06,x);return [(np.full(t.shape,0),(1-t)*(1-b)),(np.full(t.shape,7),(1-t)*b*s),(np.full(t.shape,9),(1-t)*b*(1-s)),(np.full(t.shape,1),t*(1-k)),(np.where(L,3,5),t*k)]
def jacket(y0=.90,gap=.0,cut=.0,folds=1.,front=None,vent=1,off=0.,name='jacket',cc=None,hl=None,y1=1.52,two=.006,kd=None,lo=(40,60),pin=1,seam=1,dart=1,open_=None):
    """y0 裾、gap 前の開き（角度）、cut 裾で前が丸く開く量。front(X,Y,t) で前身頃の絵を足す"""
    nv,nu=430,620;y=np.linspace(y0,y1,nv);u=np.linspace(0,1,nu);a=(open_(y) if open_ else gap+cut*ss(1.06,y0,y)**1.5)[:,None]*np.ones(1)+.004;th=a+(2*np.pi-2*a)*u;Y=np.broadcast_to(y[:,None],th.shape);P=SJ.at(th,Y,off);X=(th-np.pi)*.165;F=Folds()
    for s_ in(1,-1):
        o=lambda q:(np.pi-q)*s_*.165 # q: 前からの角度
        F.add([(o(.10),1.11),(o(.55),1.135),(o(1.2),1.20)],.010,.0048,.5*s_).add([(o(.12),1.095),(o(.60),1.085),(o(1.25),1.055)],.010,.0045,.5*s_).add([(o(.30),1.15),(o(.85),1.20),(o(1.3),1.29)],.011,.0040,.5*s_)
        for i in range(3):F.add([(o(1.10-.02*i),1.36-.035*i),(o(1.40),1.32-.045*i),(o(1.85+.08*i),1.30-.03*i)],.010,.0055,.5*s_)
        F.add([(o(2.0),1.13),(o(2.5),1.10),(o(3.0),1.115)],.011,.0045,.5).add([(o(1.9),1.40),(o(2.4),1.34),(o(2.7),1.24)],.013,.0045,.5*s_)
        F.add([(o(1.2),1.02),(o(1.35),.94),(o(1.4),.86)],.013,.0045,.5*s_).add([(o(2.2),1.02),(o(2.35),.93),(o(2.4),.84)],.014,.0045,.5*s_)
    h=F(X,Y)*ss(y0,y0+.03,Y)*(1-ss(1.42,1.48,Y))*folds
    if vent and y0<.97:h=h-.006*np.exp(-(X/.0045)**2)*ss(1.0,.96,Y)
    h=np.tanh(h/.011)*.011+.0018*ss(y0+.012,y0+.006,Y);P=P+nrm(P)*h[...,None]
    def paint(k):
        s=k['shape'];P=k['P'];t=tone(flat(s,cc or C['j']),k['h'],k['sc'],sheen=.95 if C['lea'] else .45,edge=.4 if C['lea'] else .22,hl=hl or C['jh'],light=(-.4,-1.));x,yy,z=P[...,0],P[...,1],P[...,2]
        if C['pin'] and pin:t=pins(t,X,.0165,C['pin'])
        for a_ in(1.32,2*np.pi-1.32,np.pi) if seam else ():t=over(t,(1-ss(.0006,.0014,np.abs(th-a_)*.165))*.8,C['ln'])
        t=over(t,(np.abs(yy-y0-.012)<.0008)*.5,C['cr'])
        return front(P,t,k) if front else t
    patch(name,P,paint,kd or('leather' if C['lea'] else 'cloth'),w_jk,False,lo,disp=h,two=two);q=PARTS.pop();q['raw']=False;XP.append(q)
def leg():
    nv,nu=430,300;y=np.linspace(.955,.074,nv);cx=np.interp(y,[.074,.262,.525,.75,.955],[.112,.111,.106,.094,.080]);cz=np.interp(y,[.074,.262,.525,.80,.955],[-.010,-.012,.010,.004,-.006]);c=np.stack([cx,y,cz],-1);c=np.stack([gaussian_filter(c[:,i],20,mode='nearest') for i in range(3)],-1);c[:,1]=y
    r=prof([.074,.10,.20,.30,.40,.50,.56,.64,.74,.85,.93,.955],[.0640,.0625,.0600,.0605,.0625,.0640,.0665,.0730,.0820,.0905,.0900,.088])(y);P=limbloft(c,y,r*1.0,r*np.interp(y,[.07,.12,.8,.955],[1.16,1.08,1,.92]),nu);th=np.arange(nu)/nu*2*np.pi;R=.075;X,Y=np.meshgrid(th*R,-y);per=2*np.pi*R;F=Folds()
    F.zig(-.58,-.47,1,.040,R,.0070,.0120,.46,11);F.zig(-.17,-.095,2,.034,R,.0065,.0095,.32,12);F.add([(1.4*R,-.90),(.7*R,-.84),(.1*R,-.80)],.012,.006,.6).add([(1.5*R,-.86),(.9*R,-.79),(.3*R,-.73)],.012,.0055,.6).add([(1.6*R,-.88),(2.4*R,-.83),(3.2*R,-.80)],.013,.006,.5).add([(1.7*R,-.84),(2.6*R,-.76)],.013,.0045,.5)
    f0=np.pi/2 # 折り目は前と後ろ
    h=F(X,Y,per)*(1-ss(-.082,-.076,Y));h=np.tanh(h/.011)*.011;return P,h,th,c,X
_lg=leg()
def leg2():
    P,h,th,c,X=_lg;ang=np.arctan2(P[...,0]-c[:,None,0],P[...,2]-c[:,None,2]);cr=np.exp(-(ang/.055)**2)+np.exp(-((np.abs(ang)-np.pi)/.055)**2);y=c[:,1];h=h+cr*.0042*(ss(.86,.78,y)*ss(.080,.12,y))[:,None];P=disp_loft(P,h);nv,nu=h.shape
    def paint(L):
        def f(k):
            t=tone(flat(k['shape'],C['t']),k['h'],k['sc'],sheen=.30,cav=.6,edge=.25,hl=C['th'],light=(-.45 if L else .45,1.))
            if C['pin']:t=pins(t,X,.0155,C['pin'])
            t=over(t,(1-ss(.012,.030,np.abs(ang)))*ss(.90,.80,y)[:,None]*.75*C.get('crease',1),C['cr']);t=over(t,(1-ss(.010,.024,np.abs(np.abs(ang)-np.pi/2)))*.8,C['ln']);return over(t,(np.abs(y-.092)<.0011)[:,None]*np.ones(nu)*.5,C['ln'])
        return f
    m=int(np.argmin(np.abs(y-.335))) # 長靴のスキンは、すねを抜く
    for sg,L in((1,True),(-1,False)):
        for nm,a,b,lo in(('leg',0,m+1,38),('shin',m,nv,17)):
            def pt_(k,f=paint(L),a=a,b=b):return f(dict(k,shape=h.shape,h=h))[a:b]
            patch(nm+'RL'[L],P[a:b]*V(sg,1,1),pt_,'cloth',w_leg(L),True,(lo,28),not L,disp=h[a:b],two=.004)
leg2()
def pelvis():
    nv,nu=200,420;y=np.linspace(.835,1.05,nv);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=PV.at(T,Y);F=Folds();R=.13
    for s_ in(1,-1):
        for i in range(2):F.add([(s_*(.25+.1*i)*R,.87+.01*i),(s_*(.62+.15*i)*R,.895+.022*i),(s_*(1.05+.15*i)*R,.90+.035*i)],.010,.0045,.5*s_)
    h=F(T*R,Y,2*np.pi*R);P=P+nrm(P,True)*h[...,None];patch('pelvis',P,lambda k:over(tone(flat(k['shape'],C['t']),k['h'],k['sc'],sheen=.2,cav=.6,edge=.25,hl=C['th'],light=(-.4,-1)),stroke(k['shape'],[(2,0),(2,nv)],2.2),C['ln']),'cloth',lambda p:pel_w(p),True,(14,36),disp=h)
pelvis()
# ---- 革靴。先の細い内羽根、一文字の切り替え、低いかかと ----
FR=rot(0,.13,0);FO=V(J['ankle'][0],0,J['ankle'][2])
_O=[(-.106,0),(-.101,.022),(-.080,.036),(-.045,.037),(.005,.036),(.055,.043),(.105,.050),(.145,.047),(.180,.034),(.203,.015),(.208,0)]
_o=CubicSpline(np.linspace(0,1,len(_O)),np.array(_O))(np.linspace(0,1,34));SOL=[(x+.004*np.sin((z+.1)*9),z) for z,x in _o]+[(-x*.93+.004*np.sin((z+.1)*9),z) for z,x in _o[-2:0:-1]]
def shoe_l(q,sep=False):
    x,y,z=q[...,0],q[...,1],q[...,2];o=psdf(x,z,SOL);bot=np.interp(z,[-.12,-.045,-.040,-.01,.06,.13,.17,.21],[0,0,.020,.022,.006,0,.004,.014]);top=np.interp(z,[-.12,-.04,.03,.10,.21],[.034,.036,.024,.013,.026]);sl=smax(o-.0035,np.maximum(y-top,bot-y),.002)
    u=ell(q,(.003,.030,.118),(.0445,.040,.088));u=smin(u,cone(q,(.002,.048,.100),(0,.104,.004),.037,.040),.030);u=smin(u,cone(q,(0,.044,-.052),(0,.108,-.044),.039,.037),.02);u=smin(u,cone(q,(0,.09,-.012),(0,.128,-.024),.043,.045),.022);u=smax(u,o+.002,.006);u=smax(u,y-(.118+.018*ss(0,-.09,z)),.006);u=smax(u,-(cone(q,(0,.10,-.022),(0,.22,-.03),.034,.040)),.004)
    cap=np.maximum(-(z-.148-.10*np.abs(x)),y-.07);u=u-.0016*(1-ss(-.0008,.0008,cap));fc=psdf(z,y,[(-.05,.02),(.085,.02),(.092,.066),(.052,.088),(.020,.118),(-.05,.14)]);u=u-.0018*(1-ss(-.0008,.0008,fc))*(np.abs(x)>.007);tg=(q-V(0,.1005,.052))@rot(-.72,0,0);u=np.minimum(u,smin(u,box(tg,(0,0,0),(.017,.034,.0045),.004),.005));lc=9
    for i in range(4):
        zz=lerp(.080,.036,i/3);yy=lerp(.0830,.1135,i/3);lc=np.minimum(lc,cone(q,(-.020,yy-.003,zz),(.020,yy-.003,zz),.0026,.0026))
    if sep:return u,sl,lc,cap,fc,o
    return np.minimum(np.minimum(u,sl),lc)
def shoe_p(k):
    q=(k['P']-FO)@FR;n=k['N']@FR;u,sl,lc,cap,fc,o=shoe_l(q,True);x,y,z=q[...,0],q[...,1],q[...,2];sh=k['shape'];c=hexc(C['shoe']);h=hexc(C['shoeh']);t=np.ones(sh+(3,))*c;b=.5+.5*n[...,1];t=t*(.62+.5*b)[...,None]
    R=lambda d,w=.0006:1-ss(-w,w,d);g=n[...,1]+.35*n[...,2];t=over(t,ss(.52,.66,g)*(1-ss(.82,.95,g))*.55*(sl>.001),h);t=over(t,R(np.abs(cap)-.0010)*.9,C['sole']);t=over(t,R(np.abs(cap-.0035)-.0004)*.6,h*.6);t=over(t,R(np.abs(fc)-.0010)*.9,C['sole']);t=over(t,R(np.abs(fc+.0035)-.0004)*.5,h*.6);t=over(t,(sl<u+.0006)*1.,C['sole']);t=over(t,(sl<u+.0006)*R(np.abs(y-np.interp(z,[-.12,-.04,.03,.10,.21],[.034,.036,.024,.013,.026])+.003)-.0010)*.6,h*.55);t=over(t,R(lc-.0008),C.get('lace','#24262e'));return t*(1-.6*ss(.18,.85,k['ao']))[...,None]
def w_shoe(i,j):return lambda p:mix2(i,j,ss(.10,.19,p[...,1]))
solid('shoe',lambda p:shoe_l((p-FO)@FR),tuple(FO+V(-.08,-.004,-.125)),tuple(FO+V(.10,.16,.225)),.0021,2800,shoe_p,'gloss',(w_shoe(11,8),w_shoe(12,10)),320,mir=True)
