# ギャング。頭にバンダナ、首にスカーフ、前を開けたチェックのシャツ、白いタンクトップ、金の鎖、腕のタトゥー
from cast import *
SKIN='#b28163';INKT='#1f2530';WINE='#8e1722';PANT='#a78f6c'
def bandz(t,v,a,b,col=INKT,k=.85,w=.0006):return over(t,ss(a-w,a+w,v)*(1-ss(b-w,b+w,v))*k,col)
def rose(N=260):
    """線で描いたバラ"""
    y,x=np.mgrid[:N,:N]/N*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);m=np.zeros((N,N));L=lambda d,w:1-ss(w*.6,w,np.abs(d))
    for i,(R,n,ph,am) in enumerate([(.16,2,.3,.05),(.32,3,1.1,.06),(.50,4,.2,.07),(.70,5,.9,.08)]):
        e=R*(1+am*2*np.abs(np.sin((a*n+ph*n)/2))**.6);m=np.maximum(m,L(r-e,.028));s=((a*n/(2*np.pi)+ph*n/(2*np.pi))%1);m=np.maximum(m,L((s-.06-.35*(R-r))*R*2*np.pi/n,.026)*(r<e)*(r>e-.20));m=np.maximum(m,.65*(r<e)*(r>e-.17)*ss(.5,1,s)*((np.sin(s*70+r*20)>0)*1.))
    m=np.maximum(m,L(r-.05-.02*a/3.14,.022));lf=np.zeros((N,N))
    for q in (.7,2.6,4.4):
        X=x*np.cos(q)+y*np.sin(q);Y=-x*np.sin(q)+y*np.cos(q);d=np.abs(Y)-.17*np.sin(np.pi*np.clip((X-.66)/.34,0,1))**.8;o=(X>.66)*(X<1)*(r>.72);lf=np.maximum(lf,o*np.maximum(L(d,.028),np.maximum(L(Y,.018),.5*(d<0)*(np.sin((X-np.abs(Y))*90)>.2))))
    return gaussian_filter(np.maximum(m,lf),.7)
RO=rose()
def ink(t,mask,u,v,k=.86):return tint(t,mask,u,v,INKT,k)
def armtat(t,T,S_,L):
    # 前腕の外側に文字、内側から手首にバラと帯。外側は sin<0（T=4.71）
    R=.045;dx=lambda c:np.angle(np.exp(1j*(T-c)))*R*-1
    g=glyphs('Ocaso' if L else 'Tinieblas',FRAK,150);W=.17 if L else .185;H=W*g.shape[0]/g.shape[1]
    t=ink(t,g,.5+(S_-.405)/W,.5+dx(5.15)*(-1)/H*(1)) if False else ink(t,g,(S_-(.405-W/2))/W,.5+dx(5.35)/H)
    for c,s,z in ((.55,.375,.080),(2.4,.345,.070),(4.75,.235,.105) if L else (4.6,.215,.120),(1.2,.225,.075),(6.1,.225,.07)):t=ink(t,RO,.5+dx(c)/z,.5+(S_-s)/z)
    for a,b in ((.488,.490),(.4935,.503),(.5065,.5085)):t=bandz(t,S_,a,b)
    w=np.abs(((T*6/np.pi)%2)-1);t=over(t,((S_>.476+.010*w)&(S_<.4775+.010*w+.0015))*.8,INKT);fill=((RO.mean()*0+np.sin(T*9+S_*160)*np.sin(S_*190-T*5))>.86)*(S_>.29)*(S_<.47);return over(t,fill*.35,INKT)
def handtat(t,q,n):
    for i in range(4):
        a=fing(i);c=a[0]*.42+a[1]*.58;z=q[...,2]-c[2];y=q[...,1]-c[1];f=(n[...,0]>.35)
        m=[np.abs(np.abs(z)+np.abs(y)-.0042)<.0010,np.minimum(np.hypot(z,y),np.abs(np.hypot(z,y)-.0042))<.0010,(np.abs(z)<.0009)*(np.abs(y)<.0052)+(np.abs(y)<.0009)*(np.abs(z)<.0045),np.abs(np.abs(z)-y-.001)<.0010][i]*(np.abs(z)<.0055)*(np.abs(y)<.0060);t=over(t,m*f*.85,INKT)
    f=(n[...,0]>.45);r=np.hypot(q[...,2],q[...,1]+.052)
    a=np.arctan2(q[...,1]+.052,q[...,2]);star=r-(.0125+.0055*np.cos(a*8));t=over(t,f*(np.abs(star)<.0010)*.85,INKT);t=over(t,f*(np.abs(r-.0070)<.0010)*.85,INKT);t=over(t,f*(r<.0030)*.85,INKT);return over(t,f*(np.abs(r-.0215)<.0008)*(np.cos(a*16)>-.2)*.8,INKT)
def neckchest(t,P,T):
    X,Y=P[...,0],P[...,1];fr=P[...,2]>0;g=glyphs('Crepusculo',FRAK,170);W=.205;H=W*g.shape[0]/g.shape[1];y0=1.372+.0*X;t=np.where(fr[...,None],ink(t,g,.5-(-X)/W if False else .5+(X)/W,.5-(Y-y0-.35*X*X)/H),t)
    for s in (1,-1):t=np.where(fr[...,None],ink(t,RO,.5+(X-s*.118)/.062,.5-(Y-1.405)/.062),t)
    return t
chest(SKIN,1.25,neckchest,2);arm(SKIN,1.16,armtat,s0=.07,s=2);hands(SKIN,((1,1),(3,0)),draw=handtat,nail='#d3a487')
# 白いタンクトップ
TK=Tor([(.98,.140,.106,.095),(1.05,.146,.110,.1),(1.12,.150,.114,.104),(1.24,.162,.131,.106),(1.31,.167,.141,.110),(1.36,.162,.131,.116),(1.40,.143,.105,.120),(1.43,.110,.072,.118),(1.45,.09,.05,.112)],2.15)
def tkf():
    F=Folds()
    for a,b in (((-.13,1.24),(.00,1.15)),((-.13,1.18),(.02,1.10)),((.13,1.22),(.02,1.13)),((.13,1.15),(0,1.075)),((-.12,1.11),(.02,1.045)),((.12,1.09),(.03,1.04)),((-.055,1.28),(.055,1.275)),((-.12,1.30),(-.04,1.262)),((.12,1.30),(.04,1.262))):F.add([a,((a[0]+b[0])/2,(a[1]+b[1])/2-.012),b],.011,.0058,.5)
    return F
def tktop(th):a=np.abs(np.angle(np.exp(1j*th)));return 1.338+.092*ss(.38,.72,a)-.14*ss(.90,1.25,a)
def tkp(k,th,Y):
    P=k['P'];t=cloth(k,'#d9d9dc',2,cav=.55,edge=.5,hl='#ffffff',light=(-.4,-1));T=zm(th,2);e=zm(tktop(th),2)-zm(Y,2);t=t*(1-.10*(np.sin(T*150)>.55)*ss(.010,.014,e))[...,None]
    return over(over(t,1-ss(.0085,.0095,e),'#eceef2'),np.exp(-((e-.0095)/.0010)**2)*.6,'#8f94a3')
shell('tank',TK,1.018,1.43,lambda y,sd:np.full(len(y),.0) if sd>0 else np.zeros(len(y)),lambda x,y,p:tkf()(np.where(x>.17*np.pi,x-.34*np.pi,x)*.95,y),tkp,(30,56),240,440,w_torso,ytop=tktop,two=.004,off=.0035,closed=True)
# チェックのシャツ。前は開ける
FL=Tor([(.90,.186,.142,.150),(.96,.190,.146,.152),(1.05,.190,.148,.150),(1.15,.194,.152,.152),(1.25,.198,.156,.154),(1.34,.210,.154,.154),(1.41,.214,.134,.146),(1.45,.186,.106,.134),(1.485,.128,.088,.124),(1.505,.104,.08,.114)])
FO_=opn(FL,[.90,1.05,1.2,1.33,1.42,1.505],[.122,.116,.108,.100,.088,.070])
def plaid(a,b):
    """a,b はメートル。黒、灰、深い赤"""
    q=lambda x,c,w,p=.078:1-ss(w-.0006,w+.0006,np.abs(((x/p-c+.5)%1-.5)*p));c=np.ones(a.shape+(1,))*hexc('#2a2a31');tw=((a+b)*900%1>.5)
    for x in (a,b):
        m=q(x,.25,.0135);c=over(c,m*.55,'#7d1722');c=over(c,q(x,.75,.0085)*.5,'#0f0f13');c=over(c,(q(x,.60,.0014)+q(x,.90,.0014))*.75,'#b9b6b4');c=over(c,q(x,.25,.0011)*.8,'#d8a14a')
    return c*(1-.07*tw)[...,None]
FT=dict(cav=.62,edge=.25,hl='#8a8790')
def flf(x,y,p):
    F=Folds();r=np.random.default_rng(6)
    for c,d in ((1.35,1),(4.93,-1)):
        for i in range(4):F.add([((c+d*.05)*.17,1.36-.035*i),((c+d*(.35+.1*i))*.17,1.32-.055*i),((c+d*(.75+.1*i))*.17,1.30-.05*i)],.013,.007,.5*d)
        for i in range(3):F.add([((c-d*.1)*.17,1.35-.04*i),((c-d*(.38+.08*i))*.17,1.29-.07*i)],.012,.006,-.5*d)
        F.add([((c+d*.1)*.17,1.22),((c+d*.25)*.17,1.08),((c+d*.2)*.17,.93)],.018,.008,.5).add([((c-d*.45)*.17,1.17),((c-d*.35)*.17,1.02),((c-d*.42)*.17,.91)],.017,.008,-.5)
    for c in (2.6,3.14,3.7):F.add([(c*.17,1.30),((c+.08)*.17,1.12),((c-.04)*.17,.92)],.017,.007,.5)
    return F(x,y)
def flp(k,th,Y):
    t=cloth(k,lambda P:plaid(zm(th,2)*.17,zm(Y,2)),2,light=(-.4,-1.),**FT);T,y=zm(th,2),zm(Y,2);nu=T.shape[1];X=np.arange(nu)[None]*np.ones(T.shape)
    for e in (X,nu-1-X):t=over(t,np.exp(-((e-34)/1.3)**2)*.8,'#0d0d10')
    for b in np.arange(.96,1.44,.078):t=over(t,(np.hypot((X-17)/2.0,(y-b)/.0030*2.6)<4.2)*1.,'#c9c2b4') if False else over(t,(np.hypot((X-17),(y-b)*T.shape[0]/.60)<7)*1.,'#d9cfb8')
    t=over(t,np.exp(-((y-1.395)/.0016)**2)*(np.cos(T)<.3)*.8,'#0d0d10');t=over(t,np.exp(-((y-.915)/.0011)**2)*.7,'#0d0d10');P=k['P'];p=zm(P,2)
    # 胸ポケット
    for s in (1,-1):q=(p[...,2]>0)*1.;d=psdf(p[...,0]*s,y,[(.118,1.335),(.172,1.335),(.172,1.27),(.145,1.255),(.118,1.27)]);t=over(t,q*np.exp(-(d/.0009)**2)*.85,'#0d0d10');t=over(t,q*np.exp(-((psdf(p[...,0]*s,y,[(.116,1.337),(.174,1.337),(.174,1.312),(.145,1.304),(.116,1.312)]))/.0009)**2)*.85,'#0d0d10')
    return t
def flw(p):t=ss(.90,1.12,p[...,1]);k=.45*ss(.15,.215,np.abs(p[...,0]))*ss(1.30,1.42,p[...,1]);L=p[...,0]>0;return [(np.full(t.shape,0),1-t),(np.full(t.shape,1),t*(1-k)),(np.where(L,3,5),t*k)]
shell('flannel',FL,.902,1.505,FO_,flf,flp,(40,64),380,600,flw)
band('fcollar',[[(.062,1.452,.080),(.088,1.462,.052),(.101,1.480,.0),(.095,1.494,-.06),(.056,1.503,-.110),(0,1.505,-.120)],[(.078,1.484,.084),(.101,1.494,.055),(.112,1.512,.0),(.104,1.526,-.066),(.061,1.534,-.120),(0,1.536,-.130)],[(.108,1.448,.118),(.128,1.470,.075),(.135,1.490,.0),(.122,1.504,-.076),(.070,1.508,-.134),(0,1.510,-.145)],[(.138,1.392,.142),(.156,1.440,.088),(.152,1.468,.0),(.134,1.482,-.083),(.076,1.480,-.144),(0,1.480,-.155)]],120,420,
    lambda k,U,V_:over(over(cloth(k,lambda P:plaid(zm(U,2)*.55,zm(V_,2)*.12),2,light=(-.3,1.),**FT),np.exp(-((zm(V_,2)-.93)/.012)**2)*.8,'#0d0d10'),np.exp(-((np.minimum(zm(U,2),1-zm(U,2))-.018)/.003)**2)*.8*(zm(V_,2)>.4),'#0d0d10'),one(1),(10,40),two=.005)
SF=Folds();SF.zig(.09,.20,2,.045,.088,.0095,.0150,.5,8);SF.add([(1.2*.088,.00),(1.6*.088,.07),(2.2*.088,.12)],.012,.008,.6).add([(4.9*.088,.02),(4.4*.088,.09)],.014,.006,-.5)
slv(-.085,.225,prof([-.09,-.03,.03,.10,.17,.23],[.054,.070,.079,.085,.088,.087]),0,lambda k,T,S_,L:over(cloth(k,lambda P:plaid(zm(T,2)*.088,zm(S_,2)),2,light=(-.45,1.),**FT),np.exp(-((zm(T,2)-.05)/.02)**2)*.7,'#0d0d10'),folds=SF)
def roll():
    nv,nu=70,300;v=np.linspace(0,1,nv);s=lerp(.190,.238,v);c=armc(s);r=.0885+.0085*np.sin(np.pi*v)**.45;P=limbloft(c,s,r,r,nu);th=np.arange(nu)/nu*2*np.pi;T,V_=np.meshgrid(th,v);h=.0022*np.sin(T*5+V_*3)*np.sin(np.pi*V_)+.0016*np.sin(T*11-V_*5)-.0028*np.exp(-((V_-.5-.06*np.sin(T))/.05)**2);P=disp_loft(P,h)
    for sg,L in ((1,True),(-1,False)):patch('roll'+'RL'[L],P*V(sg,1,1),lambda k:cloth(k,lambda P:plaid(zm(T,2)*.088+.02,zm(V_,2)*.05+.01)*.92,2,light=(-.45,1.),**FT),'cloth',w_arm(L),True,(8,32),not L,disp=h,two=.012)
roll()
# チノパン。太く、すそがたまる
CF=Folds();_R=.088
CF.zig(-.60,-.45,2,.060,_R,.0100,.0170,.46,11);CF.zig(-.26,-.085,2,.038,_R,.0150,.0150,.30,12);CF.zig(-.80,-.66,1,.075,_R,.0060,.0170,.8,13);CF.zig(-.42,-.28,1,.060,_R,.0070,.0180,.8,14)
CF.add([(1.4*_R,-.90),(.7*_R,-.84),(.1*_R,-.80)],.013,.0075,.6).add([(1.5*_R,-.86),(.9*_R,-.79),(.3*_R,-.73)],.013,.007,.6).add([(1.6*_R,-.88),(2.4*_R,-.83),(3.2*_R,-.80)],.014,.008,.5)
PF=dict(cav=.42,edge=.30,hl='#d9c7a2',warm=1.,sharp=.55)
def chp(k,T,y,L):
    t=cloth(k,PANT,1,light=(-.45 if L else .45,1.),**PF);t=over(t,np.exp(-(np.angle(np.exp(1j*(T-4.72)))/.012)**2)*.7,'#5f4e37');t=over(t,np.exp(-(np.angle(np.exp(1j*(T-1.57)))/.012)**2)*.6,'#5f4e37');t=over(t,np.exp(-(np.angle(np.exp(1j*(T-.02)))/.020)**2)*ss(.95,.8,y)*.55,'#d9c7a2')
    return over(t,np.exp(-((y-.066)/.0014)**2)*.7,'#5f4e37')
legs([(.040,.106),(.085,.106),(.13,.106),(.17,.102),(.22,.094),(.33,.088),(.48,.089),(.62,.094),(.74,.101),(.85,.102),(.93,.095),(.955,.090)],lambda x,y,p:CF(x,y,p),chp,y1=.043,cz=[-.040,-.024,.012,.004,-.006],lo=(58,34),ends=.006,amp=.017,two=.005)
def pvp(k,T,Y):
    t=cloth(k,PANT,1,light=(-.4,-1),**PF);sh=k['shape'];nu,nv=sh[1],sh[0]
    for x in (3,nu/2):t=over(t,stroke(sh,[(x,0),(x,nv)],2.2)*.8,'#5f4e37')
    for a in (.75,2*np.pi-.75):x=a/(2*np.pi)*nu;d=1 if a<3 else -1;t=over(t,stroke(sh,[(x,nv-20),(x+d*26,nv-90)],2.6)*.9,'#4d3f2c')
    return t
pelvis2(pvp,beltp('#1c1512','#7a6650'))
# 金のバックル：夕日と鷲の翼
def bkl(p):
    q=p-V(0,1.026,.122);d=ell(q,(0,0,0),(.040,.027,.010));r=np.hypot(q[...,0]/.040,q[...,1]/.027);d=np.maximum(d,-(q[...,2]-.002)) if False else d;return d-.0012*(np.abs(r-.82)<.06)-.0012*((np.cos(np.arctan2(q[...,1]+.008,q[...,0])*14)>.2)&(r<.68)&(q[...,1]>-.004))
def bklp(k):
    q=k['P']-V(0,1.026,.122);r=np.hypot(q[...,0]/.040,q[...,1]/.027);t=flat(k['shape'],GOLD);t=over(t,((r>.70)&(r<.76)|(r>.90))*.8,'#5b3b12');ray=(np.cos(np.arctan2(q[...,1]+.008,q[...,0])*14)<.2)&(r<.68)&(q[...,1]>-.004);t=over(t,ray*.75,'#6b4413');t=over(t,((r<.68)&(q[...,1]<-.006)&((q[...,1]*420%1)>.5))*.7,'#6b4413');return over(t,(np.hypot(q[...,0],q[...,1]+.006)<.008)*(q[...,1]>-.006)*1.,'#f7dd92')
solid('buckle',bkl,(-.05,.99,.10),(.05,1.06,.145),.0016,520,bklp,'metal',one(0),160)
# 首に巻いたスカーフ。輪と、前に垂れる三角
SC='#17171b';SI='#d8d4cc'
sp=[(.090*np.sin(a),1.448+.028*(1-np.cos(a))/2-.020*max(0,np.cos(a)),-.030+(.098 if np.cos(a)>0 else .100)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
def scd(a,b):return .0060*np.sin(b*2*np.pi*3+a*2*np.pi*2)+.0035*np.sin(b*2*np.pi*5-a*2*np.pi*5)+.003*np.sin(a*2*np.pi*9+b*6)
SKC=dict(cav=.7,edge=.35,hl='#8b8894')
ringtube('scarf',sp,.023,.018,lambda k,a,b:cloth(k,lambda P:bandana_col(SC,SI,zm(a,3)*.62,zm(b,3)*.14),3,light=(.4,-.9),**SKC),one(1),lo=(48,12),disp=scd)
def tri():
    nv,nu=240,300;v=np.linspace(0,1,nv)[:,None];u=np.linspace(-1,1,nu)[None];w=lerp(.098,.004,v**1.15);x=u*w;y=lerp(1.452,1.292,v)-.0*u+.030*(u*u)*(1-v)**1.5;z=SKT.z(np.minimum(np.abs(x),.14),np.clip(y,1.17,1.44))+.022*(1-v)+.020+.018*np.sin(np.pi*np.clip(v,0,1))*(1-u*u);z=np.minimum(np.where(y>1.43,.085,9),z) if False else z;P=np.stack([x+0*y,y,z],-1)
    P=np.stack([gaussian_filter(P[...,i],5,mode='nearest') for i in range(3)],-1);F=Folds()
    for i,(a,b) in enumerate(((.02,.030),(.052,.062),(.085,.092),(.115,.118))):F.add([(-.098+.12*a,a-.010),(0,b+.012),(.098-.12*a,a-.010)],.0105,.0075,.6 if i%2 else -.5)
    X,Y=np.broadcast_arrays(x,v*.16);h=F(X,Y);P=P+nrm(P)*h[...,None]*(1 if nrm(P)[...,2].mean()>0 else -1);fl=nrm(P)[...,2].mean()<0
    def paint(k):
        s=3;U,Vv=zm(np.broadcast_to(u,X.shape)*1.,s),zm(np.broadcast_to(v,X.shape)*1.,s);X2=zm(X*1.,s);e=np.minimum((1-np.abs(U))*zm(np.broadcast_to(w,X.shape)*1.,s)*.86,9);c=math.sqrt(.5);return cloth(k,lambda P:bandana_col(SC,SI,(X2+Vv*.16)*c,(X2-Vv*.16)*c+.03,np.where(Vv>.0,e,9)),s,light=(-.2,-1.),**SKC)
    patch('tri',P,paint,'cloth',one(1),False,(26,28),flip=fl,disp=h,two=.004)
tri()
# 首の後ろの結び目
for i,(dx,dy) in enumerate(((.030,-.075),(-.026,-.088))):ribbon('scT%d'%i,[(.004*np.sign(dx),1.468,-.142),(dx*.6,1.462,-.163),(dx,1.44,-.172),(dx*1.6,1.468+dy,-.176)],np.linspace(.022,.046,120),lambda k:cloth(k,lambda P:bandana_col(SC,SI,zm(np.meshgrid(np.linspace(0,.045,k['shape'][1]),np.linspace(0,.14,k['shape'][0]))[0],3),zm(np.meshgrid(np.linspace(0,.045,k['shape'][1]),np.linspace(0,.14,k['shape'][0]))[1],3)),3,**SKC),lambda q:V(.2*np.sign(dx),0,-1),one(1),m=40,kd='cloth',lo=(12,5))
# 金の鎖。太い喜平と、メダル
def cz(x,y,o):return float(TK.z(np.array(abs(x)),np.array(y),o))
def neckl(w,yb,yt,o,n=9):
    L=[]
    for t in np.linspace(-1,1,n):x=w*np.sin(t*1.45)/np.sin(1.45);y=yb+(yt-yb)*(1-np.cos(t*1.5))/(1-np.cos(1.5));L.append((x,y,cz(x,min(y,1.40),o)))
    return L
chain('chain',neckl(.088,1.262,1.43,.013),GOLD,one(1),L=.0165,r=.0030,push=lambda p:(p[0]*2,.1,1))
chain('chain2',neckl(.094,1.196,1.43,.011),GOLD,one(1),L=.0105,r=.0016,seg=(7,4),push=lambda p:(p[0]*2,.1,1))
MC=V(0,1.172,cz(0,1.172,.014))
def med(p):q=p-MC;r=np.hypot(q[...,0],q[...,1]);d=np.maximum(r-.026,np.abs(q[...,2])-.0032);d=np.minimum(d,np.hypot(r-.0258,q[...,2])-.0030);d=np.minimum(d,np.hypot(np.hypot(q[...,0],q[...,1]-.0285)-.005,q[...,2])-.0016);return d
def medp(k):
    q=k['P']-MC;r=np.hypot(q[...,0],q[...,1]);a=np.arctan2(q[...,1],q[...,0]);t=flat(k['shape'],GOLD);f=q[...,2]>.002;t=over(t,f*(r<.0215)*.55,'#7a4d14');rr=.0125+.0070*np.abs(((a*8/np.pi)%2)-1);t=over(t,f*(r<rr)*1.,'#e9bd5c');t=over(t,f*(np.abs(r-.0095)<.0010)*.9,'#6b4413');x,y=np.abs(q[...,0]),q[...,1];t=over(t,f*((np.hypot(x-.0034,(y-.0015)*1.6)<.0018)|(np.abs(y+.004)<.0006)*(x<.0035))*1.,'#4a2d0a');return t
solid('medal',med,tuple(MC-V(.036,.036,.012)),tuple(MC+V(.036,.042,.012)),.0014,620,medp,'metal',one(1),160)
# 後ろのポケットから垂れるバンダナ
ribbon('flag',[(-.092,1.000,-.116),(-.094,.965,-.146),(-.098,.90,-.158),(-.106,.80,-.156),(-.112,.712,-.150)],np.interp(np.linspace(0,1,150),[0,.2,.6,1],[.040,.060,.085,.098]),lambda k:cloth(dict(k,h=k['h']),lambda P:(lambda a,b:bandana_col(WINE,'#ece4da',a,b,np.minimum(np.minimum(a,.098-a),.32-b)))(*np.meshgrid(np.linspace(0,.098,k['shape'][1]*3),np.linspace(0,.32,k['shape'][0]*3))),3)*(1-.35*np.abs(np.sin(np.linspace(0,1,k['shape'][1]*3)*9.4))[None,:,None]**3),lambda q:V(-.35,.1,-1),lambda p:hipw(p) if False else [(np.zeros(p.shape[:-1]),ss(.80,.99,p[...,1])),(np.full(p.shape[:-1],9),1-ss(.80,.99,p[...,1]))],n=150,m=64,kd='cloth',lo=(16,9),bulge=.012)
# スニーカー
SH=recolor(shoe_p,{"'#747986'":"'#e4e2dc'","'#a9adb8'":"'#c8c5bd'","'#1f2128'":"'#efede7'","'#22242b'":"'#7d1722'","'#d9691f'":"'#7d1722'","'#e06a1c'":"'#7d1722'","'#aeb1bb'":"'#f1efe9'","return emis(t,R(lc-.0014))":"return over(t,R(lc-.0014),'#ffffff')"})
SL2=recolor(shoe_l,{'u=np.minimum(u,tab)':'pass'}) # つまみのない靴。すそから突き出さないように
PARTS.append(dict(BASE['shoe'],f=lambda p:SL2((p-FO)@FR),paint=SH,tris=3000))
# 頭のバンダナ。眉の上で帯に折り、後ろで結ぶ
def hb():
    nv,nu=120,900;v=np.linspace(0,1,nv)[:,None];th=np.linspace(-np.pi,np.pi,nu)[None];a=np.abs(th);b=ss(.6,2.9,a);lo_=lerp(.1310,.0930,b)+.004*np.sin(th*3);hi=lerp(.1880,.1450,b);y=lerp(lo_,hi,v);o=lerp(.0065,.0185,ss(.7,1.6,a));o=o-.004*ss(.1885,.17,y)*0;P=head(th+0*v,y,o);P=P+0;X=np.broadcast_to(th*.085,y.shape);h=np.zeros(y.shape);r=np.random.default_rng(5)
    for i,(c,am) in enumerate(((.16,.0024),(.40,.0030),(.62,.0026),(.86,.0022))):cc=c+.07*np.sin(th*2+i*2)+.05*np.sin(th*5+i);z=(v-cc)/.075;h+=am*(np.exp(-z*z)-.8*np.exp(-((z-1.5)/.8)**2))
    h+=.0022*np.sin(np.pi*v)**.5;h+=.0016*np.sin(th*23+v*9)*ss(2.3,3.1,a);P=KP(P+nrm(P)*h[...,None]*(1 if (nrm(P)*P*V(1,0,1)).sum()>0 else -1));fl=(nrm(P)*(P-P.mean((0,1)))*V(1,0,1)).sum()<0
    def paint(k):
        s=2;X2,V2=zm(X*1.,s),zm(np.broadcast_to(v,X.shape)*1.,s);return cloth(k,lambda P:bandana_col(WINE,'#efe7dc',X2+.02,V2*.066+.050,V2*.062),s,light=(0,-1.) if not fl else (0,-1.),cav=.6,edge=.4,hl='#c5525a')
    patch('raw_band',P,paint,'cloth',HEAD,False,(12,72),flip=fl,disp=h,two=.004)
hb()
KN=head(np.array([np.pi]),np.array([.118]),.0265)[0]
def knot(p):q=(p-KP(KN))/1.14;d=ell(q,(0,0,0),(.0145,.0165,.0115));d=smin(d,ell(q,(.018,.006,.001),(.013,.010,.009)),.006);d=smin(d,ell(q,(-.018,.004,.001),(.013,.010,.009)),.006);return d+.0010*np.sin(q[...,1]*420+q[...,0]*260)
def kp(k):P=(k['P']-KP(KN));t=bandana_col(WINE,'#efe7dc',P[...,0]+.3,P[...,1]+.21);return t*(1-.55*k['ao'])[...,None]*(.82+.25*ss(-.3,.6,k['N'][...,1]))[...,None]
_k=KP(KN);solid('raw_knot',knot,tuple(_k-.045),tuple(_k+.045),.0018,420,kp,'cloth',HEAD,128)
for i,(sx,L,b) in enumerate(((1,.125,.4),(-1,.098,-.2))):
    pts=[_k+V(sx*.004,-.004,-.004),_k+V(sx*.016,-.020,-.022),_k+V(sx*.026,-.045,-.030),_k+V(sx*.040,-.045-L*.45,-.032),_k+V(sx*.046,-.050-L,-.040)]
    ribbon('raw_tail%d'%i,pts,np.interp(np.linspace(0,1,140),[0,.25,.8,1],[.018,.036,.050,.044]),lambda k:(lambda a,b:cloth(k,lambda P:bandana_col(WINE,'#efe7dc',a,b,np.minimum(np.minimum(a,.05-a),.17-b)+.002),3)*(1-.35*np.abs(np.sin(a/.05*6.28))**4)[...,None])(*np.meshgrid(np.linspace(0,.05,k['shape'][1]*3),np.linspace(0,.17,k['shape'][0]*3))),lambda q,sx=sx:V(sx*.45,.1,-1),HEAD,n=140,m=48,kd='cloth',lo=(16,7),bulge=.007)
# 金の輪の耳飾り
for s in (1,-1):add_mesh('raw_ear',*orient(torus(KP((s*.0745,.055,-.004)),(1,0,.15),.0115,.0017,18,6)),GOLD,HEAD)
if __name__=='__main__':import export;export.export('gang',PARTS,fit=True,keep=('hand','medal','buckle','raw_band'))
