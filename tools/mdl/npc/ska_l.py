# スカジャンのヤンキー。紺のサテンに生成りの袖、背中に月と鯉と波の刺しゅう、白いTシャツ、ひざの破れた黒デニム
from cast import *
SKIN='#e3c3b0';NAVY='#222126';CREAM='#222126';RED='#222126'
ST=dict(cav=.60,edge=.60,hl='#9a98a4',sheen=1.4);SC_=dict(cav=.60,edge=.60,hl='#9a98a4',sheen=1.4)
# ---- 刺しゅうの絵 ----
Q=3
class Art:
    def __init__(s,W,H):s.W,s.H=W,H;s.im=Image.new('RGBA',(W*Q,H*Q));s.d=ImageDraw.Draw(s.im)
    def poly(s,p,c):s.d.polygon([(x*Q,y*Q) for x,y in p],fill=c)
    def line(s,p,w,c):
        p=[(x*Q,y*Q) for x,y in p];s.d.line(p,fill=c,width=max(1,int(w*Q)),joint='curve');r=w*Q/2
        for x,y in (p[0],p[-1]):s.d.ellipse((x-r,y-r,x+r,y+r),fill=c)
    def dot(s,x,y,r,c,ry=None):ry=ry or r;s.d.ellipse(((x-r)*Q,(y-ry)*Q,(x+r)*Q,(y+ry)*Q),fill=c)
    def out(s):return s.im.resize((s.W,s.H),Image.LANCZOS)
def curve(p,n=80):p=np.array(p,float);return CubicSpline(np.linspace(0,1,len(p)),p)(np.linspace(0,1,n))
def rib(c,w): # 中心線と幅から輪郭
    d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;n=np.stack([-d[:,1],d[:,0]],1);w=np.asarray(w)[:,None];return c+n*w,c-n*w,n,d
def koi(A,ctrl,W,base='#f3ead8',spots=(),flip=1,edge='#171a2c',gold='#e0a93f',warm='#d8432a'):
    c=curve(ctrl,120);t=np.linspace(0,1,120);w=W*PchipInterpolator([0,.05,.16,.32,.55,.80,.94,1],[.10,.42,.78,1.,.90,.45,.24,.20])(t);L,R,n,d=rib(c,w)
    def fin(i,sd,le,sp,ang,col=base):
        o=c[i]+n[i]*sd*w[i]*.7;D=-d[i]*0+d[i]*math.cos(ang)+n[i]*sd*math.sin(ang);N_=np.array([-D[1],D[0]]);P=[o-d[i]*W*.18]
        for k in np.linspace(-1,1,9):a=k*sp;v=D*math.cos(a)+N_*math.sin(a);P.append(o+v*le*(1-.18*k*k)*(1+.06*((int((k+1)*4))%2)))
        P.append(o+d[i]*W*.22);A.poly([tuple(o+(q-o)*1.09) for q in np.array(P)],edge);A.poly([tuple(q) for q in P],col)
        for k in np.linspace(-.8,.8,8):a=k*sp;v=D*math.cos(a)+N_*math.sin(a);A.line([tuple(o+v*le*.22),tuple(o+v*le*(.95-.18*k*k))],W*.035,gold)
    # 尾びれ
    e=c[-1];D=d[-1];N_=n[-1]
    for sd in (1,-1):
        P=[e-N_*sd*W*.10,e+D*W*.9+N_*sd*W*.35,e+D*W*1.9+N_*sd*W*1.35,e+D*W*1.35+N_*sd*W*.45,e+D*W*.75]
        q=curve(P[:3],14);r=curve([P[2],P[3],P[4]],14);G=np.r_[q,r];m=G.mean(0);A.poly([tuple(m+(z-m)*1.10) for z in G],edge);A.poly([tuple(z) for z in G],warm if sd>0 else base)
        for k in np.linspace(.15,.9,7):A.line([tuple(e+D*W*.2),tuple(q[-1]*(1-k)+r[-1]*k*.5+r[7]*k*.5)],W*.035,gold)
    fin(34,1,W*1.35,.55,.75);fin(34,-1,W*1.15,.5,.8,warm);fin(74,1,W*.75,.5,.6,warm)
    # 背びれ
    k=np.arange(36,84);o=c[k]-n[k]*(w[k]*1.0)[:,None]*1;tp=o-n[k]*(W*.55*np.sin(np.pi*((k-36)/48)**.6)**.7)[:,None]+d[k]*W*.25;A.poly([tuple(z) for z in np.r_[o,(tp-n[k]*W*.05)[::-1]]],edge);A.poly([tuple(z) for z in np.r_[o,tp[::-1]]],base)
    for j in range(2,48,4):A.line([tuple(o[j]),tuple(tp[j])],W*.03,gold)
    E=rib(c,w+W*.055);A.poly([tuple(z) for z in np.r_[E[0],E[1][::-1]]],edge);A.poly([tuple(z) for z in np.r_[L,R[::-1]]],base)
    # 赤い模様。体の座標で塗り分け、うろこを重ねる
    M=Image.new('L',A.im.size,0);md=ImageDraw.Draw(M);md.polygon([(x*Q,y*Q) for x,y in np.r_[L,R[::-1]]],fill=255);S=Image.new('RGBA',A.im.size,(0,0,0,0));sd_=ImageDraw.Draw(S);r=np.random.default_rng(3)
    for a,b,q0,q1 in spots:
        T=np.linspace(a,b,26);i=(T*119).astype(int);env=np.sin(np.pi*np.linspace(0,1,26))**.45;u=c[i]+n[i]*((q0*env+.10*np.sin(T*50))*w[i])[:,None]*1.1;v=c[i]+n[i]*((q1*env+.10*np.cos(T*43))*w[i])[:,None]*1.1;sd_.polygon([(x*Q,y*Q) for x,y in np.r_[u,v[::-1]]],fill=warm)
    S.putalpha(Image.fromarray(np.minimum(np.asarray(S.split()[3]),np.asarray(M))));A.im.alpha_composite(S);A.d=ImageDraw.Draw(A.im)
    s=.20
    while s<.93:
        i=int(s*119);nr=max(1,int(round(w[i]*2/(W*.36))));off=(int(s*100)//4)%2*.5
        for j in np.arange(-nr/2+off,nr/2+.01,1.):
            f=j/(nr/2) if nr else 0
            if abs(f)>.92:continue
            p=c[i]+n[i]*w[i]*f;a=[p+(d[i]*math.cos(z)+n[i]*math.sin(z))*W*.20 for z in np.linspace(-1.35,1.35,9)];A.line([tuple(z) for z in a],W*.035,edge if W<30 else '#7a2a20' if False else '#51405a')
        s+=.040
    # えら、目、ひげ、口
    i=int(.17*119);a=[c[i]+n[i]*w[i]*f+d[i]*W*(.22*(1-f*f)) for f in np.linspace(-.9,.9,14)];A.line([tuple(z) for z in a],W*.06,edge)
    for sd in (1,-1):
        p=c[8]+n[8]*sd*w[8]*.62;A.dot(*p,W*.135,gold);A.dot(*p,W*.075,'#0c0d14');b=c[1]+n[1]*sd*w[1]*.9;q=curve([b,b-d[1]*W*.30+n[1]*sd*W*.42,b-d[1]*W*.10+n[1]*sd*W*.85],16);A.line([tuple(z) for z in q],W*.055,gold)
def wave(A,x,y,r,flip=1,cols=('#e9edf2','#6fa0cf','#2f5fa8','#173066')):
    """渦を巻く波。外から白い泡、水色、青"""
    for k,(f,co) in enumerate(zip((1.,.90,.70,.48,.30,.16),(cols[0],cols[2],cols[1],cols[3],cols[1],cols[0]))):A.dot(x+flip*r*.10*k,y+r*.04*k,r*f,co)
    for i in range(9):a=-math.pi*.95+i*math.pi*.125;A.dot(x+flip*-math.cos(a)*r*1.02*-1,y+math.sin(a)*r*1.02,r*(.17-.010*i),cols[0])
def swell(A,x0,x1,y,h,seed,cols=('#e9edf2','#2f5fa8','#173066','#6fa0cf')):
    X=np.linspace(x0,x1,120);r=np.random.default_rng(seed);ph=r.uniform(0,6);Y=y+np.sin(X/A.W*17+ph)*h*.35+np.sin(X/A.W*31+ph)*h*.12
    for k,(o,co) in enumerate(((0,cols[0]),(h*.10,cols[1]),(h*.42,cols[3]),(h*.52,cols[2]),(h*.85,cols[0]),(h*.92,cols[1]))):A.poly(list(zip(X,Y+o))+[(x1,A.H+9),(x0,A.H+9)],co)
def leaf(A,x,y,r,a,c='#c8322b'):
    P=[]
    for k in range(5):
        b=a+(k-2)*.72;l=r*[.62,.88,1.,.88,.62][k];P+=[(x+math.cos(b-.30)*r*.30,y+math.sin(b-.30)*r*.30),(x+math.cos(b-.13)*l*.72,y+math.sin(b-.13)*l*.72),(x+math.cos(b)*l,y+math.sin(b)*l),(x+math.cos(b+.13)*l*.72,y+math.sin(b+.13)*l*.72)]
    P.append((x-math.cos(a)*r*.20,y-math.sin(a)*r*.20));m=np.array(P);o=np.array([x,y]);A.poly([tuple(o+(q-o)*1.12) for q in m],'#e0a93f');A.poly(P,c);A.line([(x-math.cos(a)*r*.55,y-math.sin(a)*r*.55),(x+math.cos(a)*r*.7,y+math.sin(a)*r*.7)],r*.06,'#e0a93f')
def backart():
    A=Art(1000,1000);A.dot(515,420,330,'#8a5b18');A.dot(515,420,318,'#e6b64e');A.dot(515,420,292,'#f0cd78')
    for x,y,w,h in ((250,330,230,26),(330,380,260,20),(560,250,260,24),(620,300,200,18)):A.poly([(x,y+h/2),(x+h,y),(x+w-h,y),(x+w,y+h/2),(x+w-h,y+h),(x+h,y+h)],'#1f2c5c')
    swell(A,60,960,800,150,1);wave(A,190,770,105,1);wave(A,850,790,92,-1);wave(A,330,850,66,1)
    koi(A,[(610,150),(440,215),(330,380),(450,560),(640,650),(700,800)],104,spots=((.0,.13,-.7,.7),(.22,.44,-.9,.35),(.50,.66,-.3,1.),(.74,.90,-1.,.6)))
    swell(A,60,960,890,120,2);wave(A,720,880,76,-1);wave(A,470,920,58,1)
    for x,y,r,a in ((160,480,62,-.8),(850,560,56,-2.3),(780,150,50,-1.2),(230,170,44,-1.9),(900,380,40,-.5)):leaf(A,x,y,r,a)
    for x,y,r in ((300,700,11),(330,735,7),(790,690,10),(820,660,6),(150,640,8),(880,690,7)):A.dot(x,y,r,'#e9edf2')
    im=np.array(A.out());y,x=np.mgrid[:1000,:1000];return Image.fromarray(im)
BA=backart();BACK=stitch(BA,.6,1.6)
def frontart():
    A=Art(420,420);koi(A,[(270,70),(170,110),(130,200),(200,280),(290,320)],44,base='#e8b84e',warm='#c8322b',spots=((.0,.13,-.7,.7),(.25,.45,-.9,.4),(.55,.72,-.3,1.)));wave(A,130,350,34,1);wave(A,300,372,28,-1);leaf(A,330,190,34,-1.);leaf(A,70,120,28,-2.);return stitch(A.out(),.6,1.6)
def slart():
    A=Art(1200,760);swell(A,-20,1220,640,110,5)
    for i,x in enumerate((90,290,500,690,900,1090)):wave(A,x,645+12*(i%2),(56,46,52,44,54,48)[i],1 if i%2 else -1)
    for x,y,r,a in ((180,150,70,-1.2),(90,310,52,-.4),(305,330,60,-2.4),(190,460,46,-1.5),(420,200,62,-.9),(520,420,50,-2.),(640,170,56,-1.6),(720,360,58,-.6),(860,190,66,-2.2),(930,420,48,-1.1),(1050,280,60,-.8),(1130,470,42,-1.9)):leaf(A,x,y,r,a)
    return stitch(A.out(),.6,1.6)
FRT,SLA=frontart(),slart()
TITLE=emb(glyphs('黄昏',BOKU,200,pad=22),'#f3e6c4','#a3222c',7,2.)
SCR=emb(glyphs('Yuyami',PIRATA,170,pad=18),'#e6b64e','#0f1530',5,2.)
# ---- 体と中の服 ----
chest(SKIN,.8,None,2,1.20);hands(SKIN,((1,1),(2,0)),metal=SIL,nail='#efc7ba')
TS=Tor([(.98,.140,.106,.095),(1.05,.146,.112,.1),(1.12,.149,.117,.104),(1.24,.160,.130,.106),(1.31,.166,.139,.110),(1.37,.160,.125,.118),(1.41,.138,.096,.120),(1.44,.105,.066,.118),(1.462,.084,.050,.112)],2.15)
ttop=lambda th:1.412+.040*(1-np.cos(th))/2
def tsf(x,y,p):
    F=Folds();x=np.where(x>.17*np.pi,x-.34*np.pi,x)*.95
    for a,b in (((-.13,1.22),(.02,1.12)),((-.12,1.16),(.03,1.075)),((.13,1.21),(0,1.10)),((.12,1.13),(-.01,1.05)),((-.11,1.10),(.02,1.03)),((.11,1.075),(.03,1.025)),((-.03,1.24),(.04,1.17)),((-.12,1.32),(-.02,1.27)),((.12,1.32),(.03,1.28)),((-.05,1.385),(.05,1.375))):F.add([a,((a[0]+b[0])/2,(a[1]+b[1])/2-.012),b],.011,.0062,.5)
    return F(x,y)
def tsp(k,th,Y):
    t=cloth(k,'#cfd1d8',2,cav=.6,edge=.5,hl='#ffffff',light=(-.4,-1));P=zm(k['P'],2);g=glyphs('DUSK',PIRATA,200);W=.135;m=(P[...,2]>0)*1.;b=t.copy();t=tint(t,g,.5+P[...,0]/W,.5-(P[...,1]-1.268)/(W*g.shape[0]/g.shape[1]),'#1f2c5c',.92);return np.where(m[...,None]>0,t,b)
shell('tee',TS,1.018,1.462,lambda y,sd:np.zeros(len(y)),tsf,tsp,(30,56),240,440,w_torso,closed=True,two=.004,off=.0035,ytop=ttop,fade=(.004,.03))
ringtube('tcol',[tuple(TS.at(np.array(a),np.array(float(ttop(a))),.0035)) for a in np.linspace(0,2*np.pi,18,endpoint=False)],.0080,.0042,lambda k,a,b:cloth(k,'#dcdde2',1,cav=.6,edge=.4,hl='#ffffff'),one(1),lo=(40,7),disp=lambda a,b:.0007*np.sin(a*2*np.pi*70))
# ---- スカジャン。元の体の上着の形を借りる ----
def bodp(k):
    s=3;t=cloth(k,NAVY,s,light=(-.4,-1.),**ST);nv,nu=k['shape'];y=np.linspace(1.066,1.52,nv);u=np.linspace(0,1,nu);a=opening(y,1)[:,None];b=2*np.pi-opening(y,-1)[:,None];T=zm(a+(b-a)*u,s);Y=zm(np.broadcast_to(y[:,None],(nv,nu))*1.,s);P=zm(k['P'],s);X=np.arange(nu*s)[None]*np.ones(T.shape)
    for q in (1.28,5.0):t=over(t,np.exp(-((T-q)/.007)**2)*.8,'#0f1530');t=over(t,ss(.004,.006,T-q)*(1-ss(.026,.028,T-q)) if q<3 else ss(.004,.006,q-T)*(1-ss(.026,.028,q-T)),CREAM) # 脇のパイピング
    S=.325;t=t if 1 else put(t,BACK,.5+(T-np.pi)*.166/S,.5-(Y-1.262)/S);S2=.215;t=put(t,TITLE,.5+(T-np.pi)*.166/S2,.5-(Y-1.330)/(S2*TITLE[1].shape[0]/TITLE[1].shape[1]))
    f=(P[...,2]>0)*1.;S3=.112;c=t if 1 else put(t,FRT,.5+(P[...,0]-.128)/S3*1.,.5-(Y-1.325)/S3);t=np.where(((f>0)&(P[...,0]>0))[...,None],c,t);S4=.060;c=t if 1 else put(t,SCR,.5+(P[...,0]+.127)/S4,.5-(Y-1.360)/(S4*SCR[1].shape[0]/SCR[1].shape[1]));t=np.where(((f>0)&(P[...,0]<0))[...,None],c,t)
    for sd in (1,-1): # ポケット
        q=f*(P[...,0]*sd>0);m=sline(P[...,0]*sd,Y,[(.116,1.205),(.158,1.118)],.0135);t=over(t,q*m,CREAM);t=over(t,q*sline(P[...,0]*sd,Y,[(.116,1.205),(.158,1.118)],.0030),'#0f1530')
    for x0 in (0,nu*s-1):d=np.abs(X-x0);t=over(t,(d<11)*1.,'#0f1014');t=over(t,(d<11)*((np.arange(nv*s)//6%2)[:,None]),'#c9ced8');t=over(t,((d>=11)&(d<15))*1.,'#0f1530')
    return t
def take(n,paint,**o):q=dict(BASE[n],paint=paint);q.update(o);PARTS.append(q)
take('jacket',bodp,lo=(34,62))
def ribp(axis,cols=(NAVY,CREAM,NAVY,RED,NAVY,CREAM,NAVY),e=(.0,.16,.30,.42,.58,.70,.84,1.01)):
    def f(k):
        nv,nu=k['shape'];v=(np.linspace(0,1,nv)[:,None] if axis==0 else np.linspace(0,1,nu)[None])*np.ones((nv,nu));c=np.zeros((nv,nu,3))
        for i,q in enumerate(cols):c+=((v>=e[i])&(v<e[i+1]))[...,None]*hexc(q)
        z=np.zeros((nv,nu,3));kw=dict(cav=.9,edge=.35,hl='#c7cde0',light=(-.4,-1));B=tone(z,k['h']*1.3,k['sc'],**kw);A=tone(z+1,k['h']*1.3,k['sc'],**kw)-B;return np.clip(c*A+B*.6,0,1)
    return f
take('hem',ribp(0))
def slp(k,T,S_,L):
    if 1:
        s=2;t=cloth(k,CREAM,s,light=(-.45,1.),**SC_);T,S_=zm(T,s),zm(S_,s)
        for a in (0.05,3.25):t=over(t,np.exp(-((T-a)/.014)**2)*.6,'#8d8062')
        H=.553*760/1200;t=t if 1 else put(t,SLA,(T/(2*np.pi)+.12)%1,(S_-.085)/H)
        return t
SFF=Folds();SFF.zig(LA-.07,LA+.07,2,.046,.088,.0110,.0135,.46,3);SFF.zig(LT-.165,LT-.050,3,.037,.088,.0115,.0120,.36,5);SFF.zig(.06,LA-.09,2,.066,.088,.0070,.0160,.75,8);SFF.add([(1.2*.088,.00),(1.6*.088,.07),(2.2*.088,.12)],.012,.008,.6).add([(4.9*.088,.02),(4.4*.088,.09)],.014,.006,-.5)
slv(-.085,LT-.030,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.052,.066,.075,.0815,.083,.081,.085,.088,.078,.053,.045]),0,slp,folds=SFF,lo=(46,34),amp=.016,nv=300,nu=320,two=False)
def cup(k):return ribp(0)(k)
for L in (True,False):take('cuff'+'RL'[L],cup)
# 低いリブの襟
band('rcol',[[(.054,1.452,.092),(.084,1.462,.064),(.101,1.480,.004),(.096,1.494,-.06),(.056,1.502,-.112),(0,1.504,-.122)],[(.064,1.474,.104),(.094,1.486,.072),(.111,1.504,.004),(.102,1.518,-.064),(.059,1.526,-.117),(0,1.528,-.127)],[(.070,1.490,.106),(.098,1.502,.073),(.112,1.520,.004),(.101,1.534,-.063),(.058,1.542,-.113),(0,1.544,-.123)]],80,600,lambda k,U,V_:ribp(0,(NAVY,CREAM,NAVY,RED,NAVY),(0,.22,.40,.58,.76,1.01))(k),one(1),(8,46),two=.007,disp=lambda U,V_:.0028*np.abs(np.sin(U*np.pi*56))**.6)
# ---- 黒いデニム。細身で、ひざが破れている ----
CF=Folds();R_=.088
CF.zig(-.60,-.45,2,.040,R_,.0060,.0110,.42,11);CF.zig(-.34,-.165,3,.028,R_,.0085,.0095,.28,12);CF.zig(-.82,-.68,1,.060,R_,.0050,.0130,.8,13)
CF.add([(1.4*R_,-.90),(.7*R_,-.84),(.1*R_,-.80)],.010,.0060,.6).add([(1.5*R_,-.86),(.9*R_,-.79),(.3*R_,-.73)],.010,.0055,.6).add([(1.6*R_,-.88),(2.4*R_,-.83),(3.2*R_,-.80)],.011,.006,.5)
DN=dict(cav=.55,edge=.45,hl='#6f7484')
def dnp(k,T,y,L):
    s=2;t=cloth(k,'#2a3040',s,light=(-.45 if L else .45,1.),**DN);T2,y2=zm(T,s),zm(y,s);r=np.random.default_rng(8 if L else 5);n=r.normal(size=T2.shape);n1=gaussian_filter(n,(.6,2.5));n1/=n1.std();x=np.angle(np.exp(1j*T2))*.075;t=t*(1+.05*n1)[...,None]
    fd=np.exp(-(x/.045)**4)*(np.exp(-((y2-.70)/.13)**4)*.55+np.exp(-((y2-.40)/.10)**4)*.35);t=over(t,fd*.42,'#7d8496')
    for yy,w,h in (((.548,.040,.017),(.500,.034,.009),(.700,.022,.006)) if L else ((.560,.036,.010),(.515,.041,.020),(.660,.020,.006),(.735,.026,.007))):
        j=gaussian_filter(n,(1,3));j/=j.std();d=np.maximum(np.abs(x-.004)-w-.0016*j,np.abs(y2-yy+.12*x*(1 if L else -1))-h*(1-(x/w)**2*.5)-.0009*j);t=over(t,ss(.0045,.0,d)*.85,'#b9bdc9');m=ss(.0008,-.0008,d);t=over(t,m,SKIN);t=over(t,m*ss(-.010,.0,d)*.45,'#8c5a50');th_=(np.sin((y2+.004*np.sin(x*60+yy*90))*2*np.pi/.0042)>.62)*(gaussian_filter(r.normal(size=(T2.shape[0],1))*np.ones(T2.shape),(2,0))>-.02);t=over(t,m*th_*.95,'#d6d8df')
    for a in (4.72,1.57):t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a)))/.011)**2)*.7,'#0c0d12');t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a-.05)))/.007)**2)*((y2*330%1)>.4)*.7,'#b98a4a')
    return over(t,np.exp(-((y2-.138)/.0011)**2)*((T2*40%1)>.4)*.8,'#b98a4a')
legs([(.105,.053),(.14,.053),(.20,.055),(.28,.062),(.40,.071),(.50,.069),(.58,.075),(.68,.085),(.78,.093),(.87,.096),(.93,.092),(.955,.088)],lambda x,y,p:CF(x,y,p),dnp,y1=.112,lo=(56,30),amp=.012)
def pvp(k,T,Y):
    t=cloth(k,'#2a3040',1,light=(-.4,-1),**DN);sh=k['shape'];nu,nv=sh[1],sh[0]
    for x in (3,nu/2):t=over(t,stroke(sh,[(x,0),(x,nv)],2.2)*.8,'#0c0d12')
    for a in (.75,2*np.pi-.75):x=a/(2*np.pi)*nu;d=1 if a<3 else -1;t=over(t,stroke(sh,[(x,nv-20),(x+d*26,nv-90)],2.6)*.9,'#0c0d12');t=over(t,stroke(sh,[(x+d*4,nv-20),(x+d*30,nv-90)],1.2)*.8,'#b98a4a')
    return t
pelvis2(pvp,beltp('#1b1718','#8a8f9c'))
def bk(p):q=p-V(0,1.026,.120);d=box(q,(0,0,0),(.030,.0245,.006),.006);return smax(d,-box(q,(0,0,.004),(.021,.0155,.02),.004),.001)
solid('buckle',bk,(-.05,.98,.10),(.05,1.07,.145),.0018,360,lambda k:flat(k['shape'],'#b4b9c6')*(1-.5*k['ao'])[...,None],'metal',one(0),64)
def bxy(a,o=.018,y=1.0):return tuple(PV.at(np.array(a),np.array(y),o))
_a=bxy(-.55,.020,1.004);_b=bxy(-1.75,.026,.995);LW=lambda p:[(np.zeros(p.shape[:-1]),ss(.80,.99,p[...,1])),(np.full(p.shape[:-1],9),1-ss(.80,.99,p[...,1]))]
chain('wchain',[_a,(_a[0]-.034,.925,_a[2]+.004),(-.140,.862,.108),(-.182,.842,.050),(-.194,.880,-.008),_b],SIL,LW,L=.0175,r=.0024)
chain('wchain2',[_a,(_a[0]-.030,.950,_a[2]+.002),(-.142,.905,.104),(-.184,.888,.046),(-.192,.920,-.006),_b],SIL,LW,L=.0110,r=.0016,seg=(7,4))
def nk(w,yb,o,yt=1.425,n=9):
    L=[]
    for t in np.linspace(-1,1,n):x=w*np.sin(t*1.45)/np.sin(1.45);y=yb+(yt-yb)*(1-np.cos(t*1.5))/(1-np.cos(1.5));L.append((x,y,float(TS.z(np.array(abs(x)),np.array(min(y,1.43)),o))))
    return L
chain('neckc',nk(.080,1.345,.012),SIL,one(1),L=.0125,r=.0020,seg=(8,4),push=lambda p:(p[0]*2,.1,1))
TG=V(0,1.312,float(TS.z(np.array(0.),np.array(1.312),.012)))
solid('tag',lambda p:np.minimum(box(p-TG,(0,0,0),(.0095,.0185,.0016),.0015),np.hypot(np.hypot(p[...,0],p[...,1]-TG[1]-.022)-.004,p[...,2]-TG[2])-.0013),tuple(TG-.035),tuple(TG+.035),.0012,260,lambda k:over(flat(k['shape'],'#b4b9c6')*(1-.4*k['ao'])[...,None],((np.abs(k['P'][...,0])<.006)&(np.abs(k['P'][...,1]-TG[1])<.014)&(((k['P'][...,1]-TG[1])/.006%1)<.35))*.8,'#41454f'),'metal',one(1),64)
# 生成りと紺と赤のハイカット
SH=recolor(shoe_p,{"'#747986'":"'#e9e6dc'","'#a9adb8'":"'#1f2c5c'","'#1f2128'":"'#e4e0d2'","'#22242b'":"'#1f2c5c'","'#d9691f'":"'#a3222c'","'#e06a1c'":"'#a3222c'","'#aeb1bb'":"'#f1efe9'","return emis(t,R(lc-.0014))":"return over(t,R(lc-.0014),'#ffffff')"})
PARTS.append(dict(BASE['shoe'],paint=SH,tris=3000))
for L in (True,False):take('sock'+'RL'[L],lambda k:tone(flat(k['shape'],'#d9d6d0'),k['h'],k['sc'],cav=.5,edge=.3,hl='#ffffff'))
M=[]
for s in (1,-1):M+=[orient(torus(KP((s*.0735,.060,-.006)),(1,0,.15),.0075,.0016,16,6)),orient(ball(KP((s*.0795,.076,-.013)),.0028,8,6)),orient(ball(KP((s*.0815,.100,-.021)),.0026,8,6))]
M+=[orient(torus(KP((.0790,.118,-.010)),(.4,1,.2),.0070,.0014,14,5))]
add_mesh('raw_ear',*join(M),SIL,HEAD)
if __name__=='__main__':
    import sys
    if 'art' in sys.argv:
        for i,(c,a) in enumerate((BACK,FRT,SLA)):Image.fromarray(((c*a[...,None]+hexc(NAVY)*(1-a[...,None]))*255).clip(0,255).astype('u1')).save(f'/tmp/w/art{i}.png')
    else:import export;export.export('ska',PARTS,fit=True,keep=('hand','jacket'))
