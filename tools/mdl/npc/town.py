# 街の人の服。使い方: python town.py u|v → out/wu.* 男の仕立て（シャツ、ネクタイ、ベスト、上着、コート、前掛け）、out/wv.* 女の働き着
import sys,os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'npc.py')).read().split("SKIN='#c09474'")[0])
SKIN='#c09474';G_='#8a8a90';LN='#3c3c42'
KG=dict(cav=.62,edge=.35,hl='#d0d0d8')
def at(P0,**k):PARTS[-1].update(**k)
def lines(t,m,c=LN,k=.8):return over(t,m*k,c)
def collarS(opt=None,op=.030,col='#d9d9de',nm='col',tall=0):
    """折り返したシャツの襟。首の付け根を回る帯と、外へ倒した布"""
    r=[[(op*.8,1.432,.100),(.052,1.444,.080),(.084,1.462,.018),(.082,1.480,-.052),(.046,1.490,-.098),(0,1.494,-.106)],[(op*.55,1.500+tall,.092),(.050,1.508+tall,.070),(.080,1.520+tall,.012),(.077,1.532+tall,-.050),(.043,1.540+tall,-.090),(0,1.542+tall,-.097)],[(op*1.0,1.488+tall,.106),(.060,1.494+tall,.082),(.092,1.505+tall,.016),(.088,1.517+tall,-.056),(.050,1.524+tall,-.100),(0,1.526+tall,-.108)],[(op*1.0+.024,1.440,.120),(.076,1.462,.090),(.104,1.478,.016),(.098,1.491,-.060),(.054,1.500,-.108),(0,1.502,-.116)]]
    band(nm,r,110,460,lambda k,U,V_:lines(cloth(k,col,2,light=(0,1),**KG),(zm(V_,2)>.95)*(zm(V_,2)<.965)*1.,k=.4),one(1),(9,34),two=.003)
    if opt:PARTS[-1]['opt']=opt
def front(T,x0,x1,ys,off,paint,name,opt,wt=w_torso,nv=260,nu=90,lo=(22,6),h=None,both=True,two=.004,rot_=0):
    """胴の表面に沿う布。x0(y)、x1(y): 前から測った横の位置。左右の両方"""
    y=np.linspace(ys[0],ys[1],nv)
    for s in ((1,-1) if both else (1,)):
        u=np.linspace(0,1,nu)[None];x=(x0(y)[:,None]*(1-u)+x1(y)[:,None]*u);w=T.f(y)[:,0][:,None]+off;th=np.arcsin(np.clip(np.sign(x)*(np.abs(x)/w)**(T.n/2),-1,1));Y=y[:,None]*np.ones((1,nu));P=T.at(th,Y,off);hh=(h(u,Y) if h is not None else 0)+0*Y;P=P+nrm(P)*(np.sign((nrm(P)*V(0,0,1)).sum()))*hh[...,None];P=P*V(s,1,1);N=nrm(P);fl=(N*V(0,0,1)).sum()<0
        patch(name+('' if not both else 'RL'[s>0]),P,lambda k,u=u,Y=Y:paint(k,u+0*Y,Y),'cloth',wt,False,lo,flip=fl,disp=hh,two=two);PARTS[-1]['opt']=opt
def skw(p,y0=.99,y1=.76):
    t=ss(y0,y1,p[...,1])*.98;s=ss(-.11,.11,p[...,0]);kn=ss(.60,.30,p[...,1])*.55;return [(np.full(t.shape,0),1-t),(np.full(t.shape,7),t*s*(1-kn)),(np.full(t.shape,8),t*s*kn),(np.full(t.shape,9),t*(1-s)*(1-kn)),(np.full(t.shape,10),t*(1-s)*kn)]
def skwt(p): # 胴から裾まで1枚でつながる服
    t=ss(1.0,1.14,p[...,1]);q=skw(p);z=np.zeros(t.shape);return [(np.full(t.shape,1),t)]+[(b,w*(1-t)) for b,w in q]
SZ=.110 if WH=='x' else .122
def apron(T,y0,y1,w0,w1,opt,bib=None,seed=0,amp=.006,strap=True,pock=True):
    """前掛け。腰から下の布と、胸当て、肩ひも、腰ひも"""
    nv,nu=220,260;y=np.linspace(y1,y0,nv)[:,None];v=(y1-y)/(y1-y0);t_=np.linspace(-1,1,nu)[None]*lerp(w1,w0,v);P=T.at(t_,y+0*t_,.012+.012*v);h=amp*(np.sin(t_*8+v*2+seed)*.7+.3*np.sin(t_*17-v*3))*ss(.05,.8,v);n=nrm(P);sg=1 if n[...,2].mean()>0 else -1;P=P+n*sg*h[...,None]
    u=t_/lerp(w1,w0,v)
    def pt(k,P=P,h=h):
        t=cloth(dict(k,h=h),G_,2,light=(.4,.5),**KG);U,V2=zm(u,2),zm(v+0*u,2);X=zm(P[...,0],2);Y=zm(P[...,1],2);t=lines(t,(np.abs(np.abs(U)-.955)<.006)|(np.abs(V2-.965)<.004),k=.6)
        if pock:
            d=psdf(np.abs(X),Y,[(.004,y1-.10),(.118,y1-.10),(.118,y1-.245),(.108,y1-.262),(.004,y1-.262)]);t=lines(t,np.exp(-(d/.0014)**2),k=.75);t=lines(t,np.exp(-((d+.006)/.001)**2)*((X+Y)*260%1>.35),'#55555c',.6);t=lines(t,(np.abs(Y-(y1-.114))<.0012)*(d<0),k=.6)
        return t
    patch('apron',P,pt,'cloth',skwt,False,(20,20),flip=sg<0,disp=h,two=.003);PARTS[-1]['opt']=opt
    # 腰ひも
    nv,nu=30,420;yy=lerp(y1-.030,y1+.004,np.linspace(0,1,nv))[:,None];th=(np.arange(nu)/nu*2*np.pi)[None];P=T.at(th+0*yy,yy+0*th,.016);hh=.002*np.sin(np.pi*np.linspace(0,1,nv))[:,None]*np.ones((1,nu));patch('apstr',P,lambda k:lines(cloth(k,'#7d7d84',2,light=(0,1),**KG),np.zeros((nv*2,nu*2))),'cloth',w_torso,True,(3,40),flip=False,disp=hh,two=.002);q=PARTS[-1];q['opt']=opt;n=nrm(P,True);q['flip']=(n*(P*V(1,0,1))).sum()<0
    # うしろの結び目
    B0=T.at(np.array(np.pi),np.array(y1-.012),.022)
    for sx in (1,-1):
        L=[]
        for e,(dx,dy) in enumerate([(0,0),(.030,.022),(.058,.010),(.052,-.018),(.016,-.010)]):L.append(B0+V(sx*dx,dy,-.012-.006*(e%4>0)))
        c=CubicSpline(np.linspace(0,1,5),np.array(L))(np.linspace(0,1,24));P=np.stack([ring(c[i],np.gradient(c,axis=0)[i],V(0,0,1),14,.0085,.0028) for i in range(24)]);patch('apbow',P,lambda k:cloth(k,'#7d7d84',1,light=(0,1),**KG),'cloth',w_torso,True,(12,7),flip=sx<0,disp=np.zeros((24,14)));PARTS[-1]['opt']=opt
        c=np.array([B0+V(sx*.006,-.004,-.012),B0+V(sx*.022,-.075,-.022),B0+V(sx*.030,-.17,-.016)]);c=CubicSpline([0,.5,1],c)(np.linspace(0,1,24));P=np.stack([ring(c[i],np.gradient(c,axis=0)[i],V(0,0,1),14,.0090,.0024) for i in range(24)]);patch('apbow',P,lambda k:cloth(k,'#7d7d84',1,light=(0,1),**KG),'cloth',skwt,True,(9,7),flip=False,disp=np.zeros((24,14)));PARTS[-1]['opt']=opt
    if bib: # 胸当てと肩ひも
        yt,wb=bib;f0=lambda y:0*y;f1=PchipInterpolator([y1-.02,y1+.03,yt-.02,yt],[.165,.142,wb,wb-.004])
        def bp(k,u,Y):
            t=cloth(k,G_,2,light=(-.4,-1),**KG);U,Y2=zm(u,2),zm(Y,2);t=lines(t,(np.abs(U-.95)<.008)|(np.abs(Y2-yt+.016)<.0012),k=.6);return t
        front(T,f0,f1,(y1-.02,yt),.017,bp,'bib',opt,lo=(12,8),two=.003,nu=110)
        for sx in (1,-1):
            a=T.at(np.array(np.arcsin(min(1,(wb-.012)/T.f(yt)[0]))**1.),np.array(yt-.01),.020);p=[V(wb-.012,yt-.012,a[2]),V(.078,1.425,SZ),V(.080,1.492,.040),V(.074,1.497,-.040),V(.060,1.44,-.120),V(.034,1.32,-.148),V(-.010,1.18,-.146),V(-.045,y1,-.150)]
            c=CubicSpline(np.linspace(0,1,len(p)),np.array(p))(np.linspace(0,1,110));n=c-np.stack([0*c[:,0],c[:,1]*.45+.75,0*c[:,0]-.02],-1);d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);n-=d*(n*d).sum(1,keepdims=True);n/=np.linalg.norm(n,axis=1,keepdims=True);b=np.cross(d,n);uu=np.linspace(-1,1,16)[None,:,None];P=c[:,None]+b[:,None]*uu*.0125+n[:,None]*(.006+.0012*(1-uu**4));P=P*V(sx,1,1);N=nrm(P);patch('strap',P,lambda k:cloth(k,'#7d7d84',2,light=(0,1),**KG),'cloth',w_torso,False,(30,3),flip=(N*(n[:,None]*V(sx,1,1))).sum()<0,disp=np.zeros(P.shape[:2]),two=.003);PARTS[-1]['opt']=opt
def forearm(opt):
    arm(SKIN,1.02,None,s0=.19,s=2)
    for q in PARTS[-2:]:q['opt']=opt
def rolled(opt,rf,y1,F,pt,zone='sroll',cuffc='#7e7e85',rr=.056):
    slv(-.085,y1,rf,0,pt,name=zone,folds=F,lo=(24,28),amp=.013,nv=220,nu=300,two=.004)
    for q in PARTS[-2:]:q['opt']=opt
    slv(y1-.036,y1+.008,prof([y1-.04,y1-.012,y1+.01],[rr,rr*1.05,rr]),0,lambda k,T,S_,L:lines(cloth(k,cuffc,2,light=(-.45,1.),**KG),(np.abs(zm(S_,2)-y1+.014)<.0012)*1.,k=.7),name=zone+'c',folds=lambda X,Y,W:.003*np.sin(X*60+Y*90),lo=(5,24),nv=40,nu=260,two=.004)
    for q in PARTS[-2:]:q['opt']=opt
if WH=='u':
    PARTS[:]=list(BASE.values());import suit;from suit import C,SJ,XP
    C.update(j=G_,jh='#d0d0d8',ln='#3c3c42',cr='#a8a8b0',t='#7c7c84',th='#c0c0ca',cuff='#d9d9de',shoe='#5a5a60',shoeh='#c8c8d0',sole='#1a1a1c',btn='#3a3a40')
    S={}
    for q in PARTS:S.setdefault(q['name'],q)
    PARTS.clear();XP.clear();chest(SKIN,.3,None,1,1.38);hands(SKIN,(),nail='#d8b09a',tris=2400)
    for n in ('legL','legR','shinL','shinR','pelvis'):PARTS.append(S[n])
    PARTS.append(dict(S['shoe'],tris=2600,kd=K['leather']))
    IN=Tor([(y,w-.012,f-.010,b-.010) for y,w,f,b in ((.93,.176,.128,.140),(1.00,.164,.120,.128),(1.06,.156,.118,.120),(1.11,.156,.122,.120),(1.18,.164,.130,.126),(1.27,.180,.138,.136),(1.34,.192,.134,.140),(1.41,.198,.116,.134),(1.452,.192,.096,.122),(1.476,.172,.085,.113),(1.494,.132,.080,.108),(1.51,.098,.078,.103))])
    F=torsof(3,.55)
    # シャツ（いつも着ている）
    def shp(k,th,Y):
        t=cloth(k,'#d9d9de',2,light=(-.4,-1.),cav=.55,edge=.3,hl='#ffffff');X=zm(k['P'],2);f=(X[...,2]>0)*1.;x,y=X[...,0],X[...,1];t=lines(t,f*(np.abs(np.abs(x)-.016)<.0011),k=.45)
        for b in np.arange(1.0,1.41,.075):t=over(t,f*(np.hypot(x,y-b)<.0052),'#f2f2f4');t=lines(t,f*(np.abs(np.hypot(x,y-b)-.0056)<.0008),k=.6)
        return t
    shell('shirt',IN,.955,1.505,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),shp,(34,48),340,560,w_torso,closed=True,two=.005,ytop=lambda th:1.505-.052*np.maximum(np.cos(th),0)**3,fade=(.004,.03));PARTS[-1]['rimonly']=1
    collarS('open');collarS('stand',nm='colB',op=.010,tall=.002)
    # シャツの長い袖と、ひじまでまくった袖
    shs=lambda k,T,S_,L:cloth(k,'#d9d9de',2,light=(-.45,1.),cav=.55,edge=.3,hl='#ffffff')
    slv(-.085,LT-.030,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.026,.042,.057,.062,.063,.062,.062,.060,.056,.047,.040]),0,shs,name='ssl',folds=sleevef(.85),lo=(40,28),amp=.013,nv=300,nu=300,two=False)
    for q in PARTS[-2:]:q['opt']='ssl'
    slv(LT-.040,LT+.004,prof([LT-.05,LT-.02,LT+.01],[.0450,.0455,.0440]),0,lambda k,T,S_,L:lines(shs(k,T,S_,L),(np.abs(zm(S_,2)-LT+.030)<.001)|(np.abs(zm(S_,2)-LT)<.001),k=.5),name='sslc',folds=lambda X,Y,W:0*X,lo=(5,24),nv=40,nu=240,two=.003)
    for q in PARTS[-2:]:q['opt']='ssl'
    rolled('roll',prof([-.09,-.03,.03,.10,.18,.24,.29],[.026,.042,.057,.062,.064,.063,.058]),.265,sleevef(.8),shs,zone='sro',cuffc='#d2d2d8',rr=.0565);forearm('roll')
    # ネクタイ
    tw=PchipInterpolator([1.045,1.085,1.30,1.445,1.46],[.0008,.034,.022,.0125,.0125])
    def tp(k,u,Y):
        t=cloth(k,G_,2,light=(-.4,-1.),cav=.5,edge=.4,hl='#e8e8f0');U=zm(np.linspace(-1,1,k['shape'][1])[None]*np.ones(k['shape']),2);Y2=zm(Y,2);q=((U*.03*1.+Y2)*22%1);return over(t,(q<.16)*.55,'#d4d4dc')
    front(IN,lambda y:-tw(y),tw,(1.048,1.456),.009,tp,'tie','tie',both=False,lo=(20,5),nu=70,h=lambda u,Y:.004*(1-(2*u-1)**4)*np.ones(Y.shape),two=.003)
    KC=IN.at(np.array(0.),np.array(1.464),.020);solid('knot',lambda p:smax(ell(p,KC,(.0215,.024,.0155)),(np.abs(p[...,0])-(.0125+(p[...,1]-KC[1])*.42)),.004),tuple(KC-V(.03,.035,.03)),tuple(KC+V(.03,.035,.03)),.0012,320,lambda k:np.clip(over(flat(k['shape'],G_),np.exp(-((k['P'][...,0]+.25*(k['P'][...,1]-KC[1]))/.0016)**2)*.35,'#55555c')*(1-.5*ss(.2,.9,k['ao']))[...,None]*(.86+.26*k['N'][...,1])[...,None],0,1),'cloth',one(1),64);PARTS[-1].update(opt='tie',fk=.4)
    # ベスト
    VT=Tor([(y,w-.005,f-.002,b-.003) for y,w,f,b in ((.90,.186,.134,.152),(.94,.178,.129,.142),(1.00,.166,.121,.130),(1.06,.157,.119,.121),(1.11,.157,.124,.121),(1.18,.166,.133,.128),(1.27,.182,.141,.138),(1.34,.194,.138,.143),(1.41,.199,.120,.138),(1.452,.194,.100,.127),(1.476,.176,.089,.118),(1.492,.138,.084,.113))])
    vo=opn(VT,[.90,.955,1.0,1.17,1.22,1.34,1.43,1.49],[.042,.012,.0015,.0015,.018,.052,.070,.078])
    def vp(k,th,Y):
        t=cloth(k,G_,2,light=(-.4,-1.),**KG);P=zm(k['P'],2);x,y=P[...,0],P[...,1];f=(P[...,2]>0)*1.;nu=t.shape[1];e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(t.shape[:2]);t=lines(t,np.exp(-((e-16)/2)**2),k=.6)
        for b in np.arange(.985,1.18,.046):t=over(t,f*(np.hypot(x-.014,y-b)<.0058),'#33333a');t=over(t,f*(np.hypot(x-.013,y-b-.001)<.0018),'#9a9aa4')
        for yy,x0,x1 in ((1.035,.060,.125),(1.300,.070,.122)):d=np.maximum(np.abs(np.abs(x)-(x0+x1)/2)-(x1-x0)/2,np.abs(y-yy-.10*(np.abs(x)-x0))-.0055);t=lines(t,f*np.exp(-(d/.0013)**2),k=.75);t=over(t,f*(d<-.001)*.25,'#c4c4cc')
        t=lines(t,f*np.exp(-((np.abs(x)-.088-.10*(y-1.1))/.0013)**2)*(y<1.27),k=.55);return t
    FV=torsof(9,.45);sv=lambda p:mix2(0,1,ss(1.0,1.14,p[...,1]))
    for nm_,o_,tz in (('vest','vest',0),('vestf','vf',1)):
     vq=vo if not tz else vo
     shell(nm_,VT,.905,1.488,vo,lambda x,y,p:FV(x,y),vp,(38,52),360,560,sv,closed=False,two=.006,fade=(.01,.04));at(0,opt=o_,rimonly=4)
     if tz: # 上着の下では、前だけを着せる
        q=PARTS.pop()
        for a,b,x in ((0,125,'R'),(435,560,'L')):PARTS.append(dict(q,name='vestf'+x,P=q['P'][:,a:b],h=q['h'][:,a:b],lo=(34,12),paint=lambda k,q=q,a=a,b=b:q['paint'](dict(P=q['P'],h=q['h'],sc=k['sc'],N=nrm(q['P']),shape=q['P'].shape[:2]))[:,2*a:2*b]))
    # 上着とコート。同じ袖と襟を使う
    JT=Tor([(.78,.200,.148,.164),(.86,.196,.146,.164),(.94,.186,.139,.152),(1.00,.172,.130,.139),(1.06,.161,.124,.129),(1.11,.160,.127,.128),(1.18,.168,.136,.135),(1.27,.184,.144,.145),(1.34,.196,.141,.150),(1.41,.204,.124,.144),(1.452,.198,.104,.132),(1.478,.178,.093,.123),(1.497,.138,.086,.116),(1.52,.098,.083,.107)])
    JO=opn(JT,[.78,.88,1.0,1.1,1.2,1.33,1.42,1.50],[.150,.112,.076,.062,.060,.066,.072,.074])
    import inspect
    _s=inspect.getsource(suit.sleeve);assert '[.050,.069,.073,.071,.070' in _s;exec(_s.replace('[.050,.069,.073,.071,.070','[.028,.047,.0635,.0695,.070'),suit.__dict__);SV=suit.sleeve()
    for sg,L in((1,True),(-1,False)):patch('jsl'+'RL'[L],SV[0]*V(sg,1,1),SV[2],'cloth',w_arm(L),True,(42,30),not L,disp=SV[1],two=.004);PARTS[-1]['opt']='js'
    def jp(y0,long=0):
        def f(k,th,Y):
            t=cloth(k,G_,2,light=(-.4,-1.),**KG);P=zm(k['P'],2);x,y,z=P[...,0],P[...,1],P[...,2];f_=(z>0)*1.;T=zm(th,2);nu=t.shape[1];e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(t.shape[:2]);t=lines(t,np.exp(-((e-10)/1.8)**2),k=.5);t=lines(t,np.exp(-((y-y0-.022)/.0012)**2),k=.5)
            for a in (1.45,2*np.pi-1.45):t=lines(t,np.exp(-((T-a)/.007)**2),k=.6)
            t=lines(t,np.exp(-((T-np.pi)/.005)**2),k=.6)
            yp=.955 if not long else .93;d=np.maximum(np.abs(np.abs(x)-.133)-.040,np.abs(y-yp)-.016);t=lines(t,f_*np.exp(-(d/.0014)**2),k=.85);t=over(t,f_*(d<0)*.12,'#e0e0e6')
            d=np.maximum(np.abs(x-.112)-.030,np.abs(y-1.318-.12*(x-.112))-.007);t=lines(t,f_*np.exp(-(d/.0013)**2),k=.75)
            for b in ((1.075,1.0) if not long else (1.12,1.0,.88)):
                bx=.012+np.interp(b,[.78,.88,1.0,1.1,1.2],[.150,.112,.076,.062,.060]) if not long else .020+np.interp(b,[.42,.80,1.0,1.12],[.110,.082,.076,.068])
                t=over(t,f_*(np.hypot(x-bx,y-b)<.0085),'#2c2c33');t=over(t,f_*(np.hypot(x-bx+.002,y-b-.002)<.0028),'#a0a0aa')
            return t
        return f
    FJ=torsof(12,.7);shell('jacket',JT,.845,1.500,JO,lambda x,y,p:FJ(x,y),jp(.845),(44,60),420,620,closed=False,two=.007,fade=(.01,.05));at(0,opt='jk',rimonly=5,back=1)
    CO=Tor([(.40,.300,.232,.262),(.60,.258,.196,.224),(.78,.218,.160,.184),(.86,.204,.150,.170),(.94,.190,.140,.154),(1.00,.176,.130,.140),(1.06,.165,.126,.132),(1.11,.163,.128,.131),(1.18,.170,.137,.136),(1.27,.186,.146,.147),(1.34,.198,.143,.152),(1.41,.206,.126,.146),(1.452,.200,.106,.134),(1.478,.180,.095,.125),(1.497,.140,.088,.118),(1.52,.099,.084,.108)])
    KO=opn(CO,[.40,.80,1.0,1.1,1.2,1.33,1.42,1.50],[.120,.086,.074,.066,.064,.070,.076,.078])
    def cof(x,y,p):th=x/.17;return FJ(x,y)+.020*(np.sin(th*7+1.2)*.6+.4*np.sin(th*12+y*4))*ss(.92,.45,y)
    shell('coat',CO,.41,1.500,KO,cof,jp(.41,1),(56,64),560,640,lambda p:(lambda t,q,z:[(b,w*(1-t)) for b,w in q]+[(b,w*t) for b,w in z])(ss(1.0,1.12,p[...,1]),skw(p),sho_w(p)),closed=False,two=.007,fade=(.005,.05),amp=.026);at(0,opt='co',rimonly=6,back=1)
    # 返し襟
    lw=PchipInterpolator([1.085,1.16,1.27,1.355,1.375,1.392,1.400,1.43,1.47,1.497],[.002,.030,.054,.068,.070,.045,.058,.060,.050,.040]);l0=PchipInterpolator([1.08,1.2,1.33,1.42,1.50],[.058,.056,.062,.068,.071])
    def lp(k,u,Y):
        t=cloth(k,'#94949a',2,light=(-.4,-1.),**KG);U,Y2=zm(u,2),zm(Y,2);t=lines(t,np.exp(-((U-.93)/.012)**2),k=.4);t=lines(t,np.exp(-((Y2-1.398+.02*(U-.5))/.0016)**2),k=.9);return t
    front(CO,l0,lambda y:l0(y)+lw(y),(1.085,1.497),.007,lp,'lapel','lp',wt=sho_w,lo=(26,6),nv=300,h=lambda u,Y:.006*np.sin(np.pi*np.clip(u,0,1)**.7)+.002,two=.004)
    band('jcol',[[(.070,1.470,.082),(.104,1.480,.030),(.112,1.490,-.030),(.082,1.498,-.092),(.040,1.502,-.118),(0,1.503,-.122)],[(.062,1.500,.074),(.090,1.512,.026),(.094,1.522,-.036),(.070,1.532,-.084),(.034,1.536,-.104),(0,1.537,-.108)],[(.070,1.494,.084),(.102,1.506,.030),(.106,1.516,-.038),(.079,1.526,-.093),(.039,1.530,-.115),(0,1.531,-.119)],[(.104,1.448,.096),(.150,1.480,.032),(.150,1.487,-.042),(.100,1.486,-.110),(.044,1.488,-.130),(0,1.489,-.134)]],90,420,lambda k,U,V_:cloth(k,'#94949a',2,light=(0,1),**KG),one(1),(8,32),two=.004);at(0,opt='lp')
    # 腰だけの長い前掛け（酒場、料理人）
    AP=Tor([(q[0],q[1]+.006,q[2]+.012,q[3]) for q in ((.34,.246,.196,.23),(.65,.214,.172,.198),(.82,.200,.156,.172),(.93,.186,.140,.152),(1.0,.170,.128,.134),(1.05,.164,.122,.126),(1.2,.170,.136,.130),(1.34,.192,.142,.142),(1.45,.180,.106,.128))],2.2)
    apron(AP,.36,1.045,1.15,1.35,'wa',pock=False);apron(AP,.42,1.045,1.1,1.25,'ba',bib=(1.33,.100),seed=2)
    # 襟巻き
    sp=[(.098*np.sin(a),1.478+.030*(1-np.cos(a))/2-.014*max(0,np.cos(a)),-.022+(.102 if np.cos(a)>0 else .104)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
    ringtube('scarf',sp,.034,.024,lambda k,a,b:cloth(k,G_,2,light=(.4,-.9),**KG),one(1),lo=(40,12),disp=lambda a,b:.0070*np.sin(b*6.283*3+a*6.283*2)+.0040*np.sin(b*6.283*5-a*6.283*5));at(0,opt='scarf')
    # 上着の上に巻く襟巻き。前に片方の端を垂らす
    sp=[(.118*np.sin(a),1.500+.032*(1-np.cos(a))/2-.020*max(0,np.cos(a)),-.020+(.126 if np.cos(a)>0 else .122)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
    ringtube('scarf2',sp,.040,.031,lambda k,a,b:cloth(k,G_,2,light=(.4,-.9),**KG),one(1),lo=(40,12),disp=lambda a,b:.0080*np.sin(b*6.283*3+a*6.283*2)+.0045*np.sin(b*6.283*5-a*6.283*5));at(0,opt='sco')
    def st(k,u,Y):
        t=cloth(k,G_,2,light=(.2,-.9),**KG);U,Y2=zm(u,2),zm(Y,2);return lines(lines(t,np.exp(-((Y2-1.150)/.0015)**2),k=.6),np.exp(-((Y2-1.140)/.0015)**2),k=.6)
    front(CO,lambda y:.012+0*y,lambda y:.088+.010*(1.45-y),(1.115,1.470),.018,st,'sctail','sco',lo=(24,6),nv=260,both=False,h=lambda u,Y:.006*np.sin(np.pi*u)+.004*np.sin(u*9+Y*14),two=.005)
    finish('u',{'jacket':1,'jsl':1,'lapel':1,'jcol':1,'coat':1,'leg':2,'shin':2,'pelvis':2,'shirt':3,'col':3,'colB':3,'ssl':3,'sslc':3,'sro':3,'sroc':3,'shoe':4,'vest':5,'vestf':5,'apron':5,'apstr':5,'apbow':5,'bib':5,'strap':5,'tie':7,'knot':7,'scarf':7,'scarf2':7,'sctail':7},W=2048,H=1024,q=84)

if WH=='v': # 女の働き着。前を開けた作業シャツ、襟つきの制服、タンクトップ、細いズボン、前掛け、三角巾、はちまき
    chest(SKIN,.2,None,1,1.33);hands(SKIN,(),nail='#e2a898',tris=2200)
    _c=PARTS[0];_k=1-.15*ss(1.43,1.49,_c['P'][...,1]);_c['P'][...,0]*=_k;_c['P'][...,2]*=_k
    TT=Tor([(.93,.174,.124,.146),(1.00,.152,.109,.126),(1.06,.130,.100,.108),(1.11,.126,.102,.102),(1.18,.138,.122,.106),(1.262,.156,.153,.112),(1.31,.163,.147,.115),(1.37,.172,.116,.118),(1.415,.176,.092,.115),(1.446,.168,.076,.108),(1.466,.146,.069,.102),(1.486,.106,.066,.096),(1.505,.080,.064,.090)],2.15)
    F=torsof(4,.5);sh=lambda col:(lambda k,th,Y:cloth(k,col,2,light=(-.4,-1.),cav=.6,edge=.35,hl='#ffffff'))
    # タンクトップ。肩と胸元が開く
    ty=lambda th:1.392+.062*np.exp(-((np.abs(np.angle(np.exp(1j*th)))-.92)/.30)**4)+.062*np.exp(-((np.abs(np.angle(np.exp(1j*th)))-2.35)/.32)**4)+.03*(np.cos(th)<0)
    shell('tank',TT,.955,1.44,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),lambda k,th,Y:lines(sh('#8a8a90')(k,th,Y),(np.abs(np.linspace(0,1,k['shape'][0]*2)-.965)<.004)[:,None]*np.ones((1,k['shape'][1]*2)),k=.6),(34,56),300,520,w_torso,closed=True,two=.003,off=.002,ytop=ty,fade=(.004,.02));at(0,opt='tank',rimonly=1)
    shell('under',TT,1.30,1.50,lambda y,sd:np.zeros(len(y)),None,lambda k,th,Y:skintone(k,SKIN,1),(14,40),120,360,w_torso,closed=True,off=-.003);at(0,opt='tank');PARTS[-1]['kd']=K['skin']
    # 制服。襟つきの半袖。前立てと、胸のポケットと名札、袖口と裾の線
    def pp(k,th,Y):
        t=sh(G_)(k,th,Y);P=zm(k['P'],2);x,y=P[...,0],P[...,1];f=(P[...,2]>0)*1.;t=lines(t,f*(np.abs(np.abs(x)-.0155)<.0011)*(y>1.02),k=.55)
        for b in np.arange(1.06,1.41,.066):t=over(t,f*(np.hypot(x,y-b)<.0050),'#efeff2');t=lines(t,f*(np.abs(np.hypot(x,y-b)-.0055)<.0008),k=.6)
        d=psdf(x,y,[(.050,1.345),(.112,1.345),(.112,1.285),(.081,1.272),(.050,1.285)]);t=lines(t,f*np.exp(-(d/.0014)**2),k=.6);t=lines(t,np.exp(-((y-.965)/.0012)**2),k=.6);return t
    shell('polo',TT,.945,1.498,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),pp,(36,48),340,560,w_torso,closed=True,two=.004,off=.006,ytop=lambda th:1.498-.046*np.maximum(np.cos(th),0)**3,fade=(.004,.03));at(0,opt='polo',rimonly=1)
    collarS('polo',nm='pcol',op=.022)
    P0=TT.at(np.array(-.62),np.array(1.325),.016);nv,nu=30,60;X,Y=np.meshgrid(np.linspace(-.112,-.058,nu),np.linspace(1.315,1.347,nv));thx=np.arcsin(np.clip(np.sign(X)*(np.abs(X)/(TT.f(Y)[...,0]+.012))**(TT.n/2),-1,1));P=TT.at(thx,Y,.012);N=nrm(P)
    patch('tag',P,lambda k:over(over(flat(k['shape'],'#f3f2ee'),((np.abs(np.linspace(0,1,k['shape'][0])-.55)<.10)[:,None]*(np.abs(np.linspace(-1,1,k['shape'][1]))<.7)[None])*1.,'#33333a'),((np.linspace(0,1,k['shape'][0])>.80)[:,None]*np.ones(k['shape'][1])[None])*1.,'#e0803a'),'gloss',w_torso,False,(3,4),flip=(N[...,2]).mean()<0,disp=0*X);PARTS[-1]['opt']='tag'
    slv(-.085,.150,prof([-.09,-.03,.03,.09,.15],[.016,.030,.044,.051,.056]),0,lambda k,T,S_,L:lines(cloth(k,G_,2,light=(-.45,1.),cav=.6,edge=.35,hl='#ffffff'),(np.abs(zm(S_,2)-.128)<.0012),k=.6),name='ssl',folds=sleevef(.6),lo=(16,24),amp=.009,nv=180,nu=260,two=.004)
    for q in PARTS[-2:]:q['opt']='ss'
    arm(SKIN,.62,None,s0=.06,s=2)
    for q in PARTS[-2:]:q['opt']='ss';q['P']=q['P']
    # 作業シャツ。前を開け、ひじまでまくる
    WS=Tor([(y,w+.012,f+.012,b+.011) for y,w,f,b in ((.86,.190,.136,.160),(.93,.175,.125,.146),(1.00,.154,.111,.127),(1.06,.134,.103,.111),(1.11,.131,.105,.106),(1.18,.141,.124,.108),(1.262,.158,.154,.114),(1.31,.165,.148,.117),(1.37,.174,.118,.120),(1.415,.177,.094,.117),(1.446,.168,.078,.110),(1.466,.146,.071,.104),(1.486,.108,.068,.098),(1.505,.084,.068,.094))],2.15)
    WO=opn(WS,[.86,1.0,1.2,1.33,1.42,1.5],[.104,.082,.080,.082,.074,.060]);FW=torsof(8,.8)
    def wp(k,th,Y):
        t=sh(G_)(k,th,Y);P=zm(k['P'],2);x,y=P[...,0],P[...,1];f=(P[...,2]>0)*1.;nu=t.shape[1];e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(t.shape[:2]);t=lines(t,np.exp(-((e-34)/2)**2),k=.6)
        for b in np.arange(.92,1.40,.075):t=over(t,(np.hypot(e-17,(y-b)/.64*t.shape[0])<7)*1.,'#e9e6de')
        for s in (1,-1):d=psdf(s*x,y,[(.092,1.345),(.146,1.345),(.146,1.275),(.119,1.262),(.092,1.275)]);t=lines(t,f*np.exp(-(d/.0014)**2),k=.7);t=lines(t,f*(np.abs(y-1.325)<.001)*(d<0),k=.6)
        t=lines(t,(P[...,2]<0)*np.exp(-((y-1.375)/.0013)**2),k=.6);return lines(t,np.exp(-((y-.886)/.0012)**2),k=.6)
    shell('wshirt',WS,.862,1.500,WO,lambda x,y,p:FW(x,y),wp,(42,54),380,560,closed=False,two=.005,fade=(.01,.05));at(0,opt='wsh',rimonly=5,back=1)
    r=[[(.052,1.440,.094),(.074,1.462,.072),(.088,1.482,.016),(.084,1.496,-.052),(.046,1.504,-.098),(0,1.506,-.106)],[(.050,1.462,.098),(.070,1.492,.070),(.084,1.514,.010),(.080,1.528,-.050),(.044,1.536,-.090),(0,1.538,-.097)],[(.068,1.452,.110),(.088,1.482,.080),(.098,1.502,.012),(.092,1.514,-.058),(.052,1.522,-.102),(0,1.524,-.110)],[(.112,1.398,.104),(.118,1.444,.082),(.116,1.476,.012),(.104,1.490,-.062),(.056,1.500,-.112),(0,1.502,-.120)]]
    band('wcol',r,110,460,lambda k,U,V_:lines(cloth(k,G_,2,light=(0,1),**KG),np.exp(-((zm(V_,2)-.95)/.008)**2),k=.6),one(1),(9,34),two=.004);at(0,opt='wsh')
    rolled('wsl',prof([-.09,-.03,.03,.10,.18,.24,.29],[.017,.031,.046,.053,.054,.054,.051]),.262,sleevef(.75),lambda k,T,S_,L:cloth(k,G_,2,light=(-.45,1.),cav=.6,edge=.35,hl='#ffffff'),zone='wsl',cuffc='#9a9aa0',rr=.0515);arm(SKIN,.62,None,s0=.19,s=2)
    for q in PARTS[-2:]:q['opt']='wsl'
    # ズボン、帯革、靴
    CF=bagf(61,.38);legs([(.075,.056),(.12,.057),(.20,.059),(.30,.064),(.42,.069),(.52,.070),(.64,.083),(.76,.097),(.86,.104),(.93,.100),(.955,.094)],lambda x,y,p:CF(x,y,p),plain('#7c7c84','#33333a','#c0c0ca'),y1=.072,lo=(48,26),amp=.011)
    pelvis2(pvplain('#7c7c84',KG,'#33333a'))
    AP=Tor([(q[0],q[1]+.012,q[2]+.016,q[3]) for q in ((.34,.230,.182,.21),(.65,.206,.160,.186),(.82,.194,.148,.166),(.93,.180,.130,.150),(1.0,.157,.114,.130),(1.05,.137,.106,.113),(1.11,.131,.107,.106),(1.18,.142,.126,.108),(1.262,.160,.156,.114),(1.32,.168,.147,.118),(1.37,.174,.122,.120),(1.45,.168,.082,.110))],2.15)
    apron(AP,.50,1.075,1.10,1.28,'ba',bib=(1.325,.088),seed=1);apron(AP,.36,1.075,1.25,1.40,'la',bib=(1.325,.092),seed=3,pock=False)
    # 三角巾、はちまき
    def kf(p):
        r_=np.arctan2(p[...,0],p[...,1]-.09);d=ell(p,(0,.146,-.012),(.0900,.1060,.1090));e=.156-.085*ss(.03,-.085,p[...,2]);d=smax(d,e-p[...,1],.003);d=d-.0021*np.sin(r_*17)*ss(.05,-.07,p[...,2])-.0012*np.sin(p[...,2]*110+np.abs(p[...,0])*60)*ss(-.02,.05,p[...,2]);k=ell(p,(0,.082,-.112),(.020,.014,.014));d=smin(d,k,.006)
        for s in (1,-1):d=np.minimum(d,smax(ell(p,(s*.030,.050,-.122),(.020,.036,.0075)),-9.+0*d,.001))
        return d
    hsolid('ker',kf,(-.10,-.01,-.145),(.10,.26,.115),.0026,1500,lambda q,k:np.clip(over(over(flat(k['shape'],G_),((np.abs(((q[...,0]/.030)%1)-.5)<.17)&(np.abs(((q[...,2]/.030+q[...,1]/.030)%1)-.5)<.17))*1.,'#efeeea'),(np.abs(q[...,1]-(.166-.075*ss(.02,-.085,q[...,2])))<.0013)*.6,'#4a4a50')*(1-.55*ss(.1,.8,k['ao']))[...,None]*(.86+.2*k['N'][...,1])[...,None],0,1),'ker',tex=176,fk=.25)
    def hf(p):
        a=.158-.050*ss(.06,-.10,p[...,2]);d=np.abs(ell(p,(0,.142,-.008),(.0865+.004,.115,.1065+.004)))-.0022;d=smax(d,np.abs(p[...,1]-a)-.0125,.002);k=ell(p,(0,.108,-.118),(.016,.013,.012));d=smin(d,k,.005)
        for s in (1,-1):d=np.minimum(d,ell(p,(s*.020+0*0,.066,-.128),(.0110,.048,.0045)))
        return d
    hsolid('hat',hf,(-.12,-.04,-.15),(.12,.20,.125),.0024,1100,lambda q,k:np.clip(flat(k['shape'],G_)*(1-.55*ss(.1,.8,k['ao']))[...,None]*(.88+.2*k['N'][...,1])[...,None],0,1),'hatch',tex=144,fk=.25)
    shoes('#9a9aa2','#8a8a92','#55555c','#efece4',2000);socks('#b9b2a6')
    finish('v',{'polo':1,'pcol':1,'ssl':1,'wshirt':1,'wcol':1,'wsl':1,'wslc':1,'leg':2,'pelvis':2,'tank':3,'shoe':4,'apron':5,'apstr':5,'apbow':5,'bib':5,'strap':5,'raw_ker':7,'raw_hat':7,'under':6},W=2048,H=1024,q=84)

if WH=='x': # 女のよそゆき。ブラウス、ネクタイ、リボン、上着、コート、パーカー、ひだスカート、長いスカート、ズボン、長靴、襟巻き、前掛け
    chest(SKIN,.2,None,1,1.38);hands(SKIN,(),nail='#e2a898',tris=2200)
    _c=PARTS[0];_k=1-.15*ss(1.43,1.49,_c['P'][...,1]);_c['P'][...,0]*=_k;_c['P'][...,2]*=_k
    _B=[(.86,.186,.130,.156),(.93,.172,.122,.144),(1.00,.151,.108,.125),(1.06,.130,.100,.108),(1.11,.126,.102,.102),(1.18,.138,.122,.106),(1.262,.156,.150,.112),(1.31,.163,.146,.115),(1.37,.172,.116,.118),(1.415,.176,.092,.115),(1.446,.168,.076,.108),(1.466,.146,.069,.102),(1.486,.106,.066,.096),(1.505,.080,.064,.090)]
    grow=lambda dx,df,db,ex=():Tor([(y,w+dx,f+df,b+db) for y,w,f,b in ex]+[(y,w+dx,f+df,b+db) for y,w,f,b in _B],2.15)
    W_=lambda col,hl='#d0d0d8':(lambda k,T,S_,L:cloth(k,col,2,light=(-.45,1.),cav=.6,edge=.35,hl=hl))
    # ブラウス
    TT=grow(.003,.003,.003);F=torsof(4,.5)
    def bp_(k,th,Y):
        t=cloth(k,'#d9d9de',2,light=(-.4,-1.),cav=.55,edge=.3,hl='#ffffff');P=zm(k['P'],2);x,y=P[...,0],P[...,1];f=(P[...,2]>0)*1.;t=lines(t,f*(np.abs(np.abs(x)-.014)<.0010),k=.45)
        for b in np.arange(1.03,1.41,.062):t=over(t,f*(np.hypot(x,y-b)<.0046),'#f4f4f6');t=lines(t,f*(np.abs(np.hypot(x,y-b)-.0050)<.0008),k=.6)
        return t
    shell('blouse',TT,.945,1.500,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),bp_,(34,46),340,560,w_torso,closed=True,two=.004,off=.002,ytop=lambda th:1.500-.046*np.maximum(np.cos(th),0)**3,fade=(.004,.03));at(0,opt='bl',rimonly=1)
    collarS('bl',nm='bcol',op=.012)
    slv(-.085,LT-.030,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.017,.031,.046,.052,.053,.051,.050,.050,.050,.045,.036]),0,W_('#d9d9de','#ffffff'),name='bsl',folds=sleevef(.85),lo=(38,26),amp=.012,nv=300,nu=280,two=False)
    for q in PARTS[-2:]:q['opt']='bsl'
    slv(LT-.042,LT+.004,prof([LT-.05,LT-.02,LT+.01],[.0400,.0410,.0395]),0,lambda k,T,S_,L:lines(W_('#d9d9de','#ffffff')(k,T,S_,L),(np.abs(zm(S_,2)-LT+.030)<.001)*1.,k=.5),name='bslc',folds=lambda X,Y,W:0*X,lo=(5,22),nv=40,nu=240,two=.003)
    for q in PARTS[-2:]:q['opt']='bsl'
    # 襟と袖口。色つき（bc）と、白（bw）
    for q in list(PARTS):
        if q['name'] in ('bcol',) or q['name'].startswith('bslc'):
            q['opt']='bc';PARTS.append(dict(q,name='w'+q['name'],opt='bw'))
    # ネクタイとリボン
    tw=PchipInterpolator([1.09,1.125,1.32,1.440,1.456],[.0008,.028,.018,.0105,.0105])
    front(TT,lambda y:-tw(y),tw,(1.092,1.452),.011,lambda k,u,Y:cloth(k,G_,2,light=(-.4,-1.),cav=.5,edge=.4,hl='#e8e8f0'),'tie','tie',both=False,lo=(18,5),nu=70,h=lambda u,Y:.004*(1-(2*u-1)**4)*np.ones(Y.shape),two=.003)
    KC=TT.at(np.array(0.),np.array(1.458),.020)
    def ks(sc):return lambda k:np.clip(flat(k['shape'],G_)*(1-.5*ss(.2,.9,k['ao']))[...,None]*(.86+.26*k['N'][...,1])[...,None],0,1)
    solid('knot',lambda p:smax(ell(p,KC,(.0185,.021,.014)),(np.abs(p[...,0])-(.0110+(p[...,1]-KC[1])*.42)),.004),tuple(KC-V(.03,.035,.03)),tuple(KC+V(.03,.035,.03)),.0012,280,ks(1),'cloth',one(1),64);PARTS[-1].update(opt='tie',fk=.4)
    RC=TT.at(np.array(0.),np.array(1.430),.018)
    def rf(p):
        X=np.abs(p[...,0]);q=p-RC;r=np.stack([X,q[...,1]+.10*X,q[...,2]+.25*X],-1);d=ell(r,(.036,0,0),(.034,.0225,.0095));d=smin(d,ell(q,(0,0,.004),(.0105,.0125,.0095)),.0015)
        t=np.stack([X-.010-(-q[...,1])*.28,q[...,1]+.050,q[...,2]+.012],-1);return np.minimum(d,smax(ell(t,(0,0,0),(.0145,.052,.0042)),-(q[...,1]+.088),.001))
    solid('ribbon',rf,tuple(RC-V(.085,.11,.05)),tuple(RC+V(.085,.035,.03)),.0016,760,ks(1),'cloth',one(1),96);PARTS[-1].update(opt='rib',fk=.35)
    # 腰まで絞った上着と、すその広がるコート。袖と襟は同じ
    def opened(k,t,P,m=10):
        nu=t.shape[1];e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(t.shape[:2]);return lines(t,np.exp(-((e-m)/1.8)**2),k=.5)
    def jp(y0,long=0):
        def f(k,th,Y):
            t=cloth(k,G_,2,light=(-.4,-1.),**KG);P=zm(k['P'],2);x,y,z=P[...,0],P[...,1],P[...,2];f_=(z>0)*1.;T=zm(th,2);t=opened(k,t,P);t=lines(t,np.exp(-((y-y0-.022)/.0012)**2),k=.5)
            for a in (1.45,np.pi,2*np.pi-1.45):t=lines(t,np.exp(-((T-a)/.006)**2),k=.6)
            t=lines(t,f_*np.exp(-((np.abs(x)-.082-.10*(y-1.1)**2)/.0012)**2)*(y>.96)*(y<1.26),k=.5)
            yp=.945 if not long else .925;d=np.maximum(np.abs(np.abs(x)-.122)-.034,np.abs(y-yp)-.013);t=lines(t,f_*np.exp(-(d/.0014)**2),k=.85)
            for b in ((1.085,1.015) if not long else (1.13,1.02,.91)):
                bx=.014+np.interp(b,[.42,.86,1.0,1.1,1.2],[.110,.082,.058,.050,.052]);t=over(t,f_*(np.hypot(x-bx,y-b)<.0080),'#2c2c33');t=over(t,f_*(np.hypot(x-bx+.002,y-b-.002)<.0026),'#a0a0aa')
            return t
        return f
    FJ=torsof(12,.65);JT=grow(.014,.015,.014);JO=opn(JT,[.84,.90,1.0,1.1,1.2,1.33,1.42,1.50],[.110,.080,.052,.046,.050,.058,.062,.058])
    shell('jacket',JT,.868,1.500,JO,lambda x,y,p:FJ(x,y),jp(.868),(44,56),420,600,closed=False,two=.006,fade=(.01,.05));at(0,opt='jk',rimonly=5,back=1)
    CO=grow(.018,.020,.018,((.38,.262,.202,.232),(.60,.234,.176,.204),(.76,.208,.150,.178)));KO=opn(CO,[.38,.78,1.0,1.1,1.2,1.33,1.42,1.50],[.110,.080,.056,.050,.054,.062,.066,.060])
    def cof(x,y,p):th=x/.16;return FJ(x,y)+.020*(np.sin(th*7+1.2)*.6+.4*np.sin(th*12+y*4))*ss(.94,.45,y)
    cw=lambda p:(lambda t,q,z:[(b,w*(1-t)) for b,w in q]+[(b,w*t) for b,w in z])(ss(1.0,1.12,p[...,1]),skw(p),w_torso(p))
    shell('coat',CO,.40,1.500,KO,cof,jp(.40,1),(54,60),560,620,cw,closed=False,two=.006,fade=(.005,.05),amp=.026);at(0,opt='co',rimonly=6,back=1)
    slv(-.085,LT-.004,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.48,.51,.53],[.022,.040,.0555,.0605,.0605,.0590,.0570,.0555,.0540,.0520,.0505]),0,lambda k,T,S_,L:lines(W_(G_)(k,T,S_,L),(np.abs(zm(S_,2)-LT+.040)<.0012)*1.,k=.5),name='jsl',folds=sleevef(.8),lo=(40,28),amp=.012,nv=300,nu=290,two=.004)
    for q in PARTS[-2:]:q['opt']='js'
    lw=PchipInterpolator([1.10,1.17,1.27,1.355,1.375,1.392,1.400,1.43,1.465,1.490],[.002,.026,.046,.058,.060,.040,.050,.052,.044,.036]);l0=PchipInterpolator([1.09,1.2,1.33,1.42,1.49],[.046,.044,.052,.056,.056])
    def lp(k,u,Y):
        t=cloth(k,'#94949a',2,light=(-.4,-1.),**KG);U,Y2=zm(u,2),zm(Y,2);t=lines(t,np.exp(-((U-.93)/.012)**2),k=.4);return lines(t,np.exp(-((Y2-1.398+.02*(U-.5))/.0016)**2),k=.9)
    front(CO,l0,lambda y:l0(y)+lw(y),(1.10,1.488),.007,lp,'lapel','lp',wt=w_torso,lo=(26,6),nv=300,h=lambda u,Y:.005*np.sin(np.pi*np.clip(u,0,1)**.7)+.002,two=.004)
    band('jcol',[[(.058,1.464,.080),(.092,1.476,.028),(.100,1.486,-.030),(.076,1.496,-.088),(.038,1.500,-.112),(0,1.501,-.116)],[(.054,1.492,.074),(.080,1.508,.024),(.086,1.519,-.034),(.065,1.529,-.080),(.032,1.533,-.100),(0,1.534,-.104)],[(.062,1.486,.084),(.092,1.501,.028),(.097,1.512,-.036),(.073,1.523,-.089),(.037,1.527,-.110),(0,1.528,-.114)],[(.094,1.444,.094),(.134,1.468,.030),(.134,1.478,-.040),(.092,1.482,-.104),(.042,1.485,-.128),(0,1.486,-.132)]],90,420,lambda k,U,V_:cloth(k,'#94949a',2,light=(0,1),**KG),one(1),(8,32),two=.004);at(0,opt='lp')
    # パーカー。大きめの身ごろ、前のチャック、おなかのポケット、下ろした頭巾
    HT=grow(.030,.024,.026);HT=Tor([(y,(w+.030)*(1 if y>1.2 or y<.93 else 1.10),f+.026,b+.026) for y,w,f,b in _B],2.15);FH=torsof(17,1.0)
    def hp(k,th,Y):
        t=cloth(k,G_,2,light=(-.4,-1.),**KG);P=zm(k['P'],2);x,y=P[...,0],P[...,1];f=(P[...,2]>0)*1.;t=lines(t,f*(np.abs(np.abs(x)-.0045)<.0012),k=.8);t=lines(t,f*(np.abs(np.abs(x)-.0125)<.0008),k=.45)
        d=psdf(np.abs(x),y,[(.016,1.085),(.085,1.085),(.125,.985),(.125,.915),(.016,.915)]);t=lines(t,f*np.exp(-(d/.0015)**2),k=.8);r=(y<.900)*(.5+.5*np.sin(x*900));t=over(t,(y<.900)*.30,'#5a5a62');t=lines(t,np.exp(-((y-.900)/.0012)**2),k=.7)
        return over(t,r*.18,'#55555c')
    shell('hoodie',HT,.862,1.492,lambda y,sd:np.zeros(len(y)),lambda x,y,p:FH(x,y),hp,(42,52),400,560,w_torso,closed=True,two=.005,ytop=lambda th:1.492-.050*np.maximum(np.cos(th),0)**3,fade=(.004,.03));at(0,opt='hd',rimonly=1)
    sp=[((.098+.014*(1-np.cos(a))/2)*np.sin(a),1.476+.026*(1-np.cos(a))/2-.040*max(0,np.cos(a))**2,-.030+(.112 if np.cos(a)>0 else .104)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
    ringtube('hoodr',sp,.036,.030,lambda k,a,b:cloth(k,G_,2,light=(.4,-.9),**KG),one(1),lo=(38,11),disp=lambda a,b:.0045*np.sin(b*6.283*2+a*6.283*2));at(0,opt='hd')
    solid('hoodb',lambda p:smin(ell(p,(0,1.445,-.150),(.098,.074,.050)),ell(p,(0,1.375,-.158),(.050,.050,.034)),.03),(-.13,1.30,-.23),(.13,1.54,-.06),.004,900,ks(1),'cloth',one(1),110);PARTS[-1].update(opt='hd',fk=.35)
    for s in (1,-1): # 頭巾のひも
        a=TT.at(np.array(s*.24),np.array(1.435),.048);b=TT.at(np.array(s*.26),np.array(1.34),.040);c=np.array([a,(a+b)/2+V(0,0,.004),b]);c=CubicSpline([0,.5,1],c)(np.linspace(0,1,24));P=np.stack([ring(c[i],np.gradient(c,axis=0)[i],V(0,0,1),12,.0032,.0032) for i in range(24)]);patch('hstr',P,lambda k:cloth(k,'#e8e8ec',1,light=(0,1),**KG),'cloth',w_torso,True,(5,6),flip=False,disp=np.zeros((24,12)));PARTS[-1]['opt']='hd'
    # ひだスカート、長いスカート
    ST=Tor([(.52,.262,.226,.246),(.60,.244,.208,.230),(.72,.220,.178,.206),(.82,.202,.154,.180),(.90,.186,.136,.160),(.96,.166,.122,.142),(1.00,.151,.112,.128),(1.04,.142,.108,.118)],2.1)
    tri=lambda a:np.abs(((a/np.pi)%2)-1)*2-1
    def skirt(nm,T,y0,opt,n,am,pl):
        nv,nu=300,720;y=np.linspace(1.035,y0,nv)[:,None];th=(np.arange(nu)/nu*2*np.pi)[None];v=(1.035-y)/(1.035-y0);h=am*(tri(th*n) if pl else (.62*np.sin(th*n+.6)+.38*np.sin(th*(n+5)+v*2)))*ss(.10,.55 if pl else .9,v);P=T.at(th+0*y,y+0*th,.010+h+.004*(1-ss(.0,.10,v)))
        def pt(k):
            t=cloth(dict(k,h=h),G_,2,light=(.2,.6),**KG);V2=zm(v+0*th,2);A=zm(th+0*y,2);t=lines(t,np.exp(-((V2-.965)/.004)**2),k=.5);t=lines(t,np.exp(-((V2-.095)/.004)**2),k=.7)
            if pl:t=lines(t,np.exp(-((((A*n/np.pi+.0)%2)-1)/.09)**2)*ss(.10,.2,V2),k=.75)
            return t
        patch(nm,P,pt,'cloth',lambda p:skw(p,.99,.70),True,((18 if pl else 22),(72 if pl else 48)),flip=False,disp=h,two=.004);q=PARTS[-1];q['opt']=opt;N=nrm(P,True);q['flip']=(N*(P*V(1,0,1))).sum()<0
    skirt('pskirt',ST,.60,'ps',18,.0075,True)
    LTo=Tor([(.20,.300,.262,.286),(.40,.268,.228,.254),(.60,.236,.192,.218),(.76,.212,.162,.188),(.90,.186,.136,.160),(.96,.166,.122,.142),(1.00,.151,.112,.128),(1.04,.142,.108,.118)],2.1);skirt('lskirt',LTo,.27,'ls',9,.020,False)
    # 着物。前で合わせた身ごろと襟、広い袖、帯、細い裾。巫女の袴は、ひだの深い長い裾
    KT=Tor([(y,(w+.018)*(1 if y>1.2 or y<.95 else 1.06),f+.014,b+.014) for y,w,f,b in _B],2.15);FK=torsof(23,.5)
    shell('kimono',KT,.93,1.497,lambda y,sd:np.zeros(len(y)),lambda x,y,p:FK(x,y),lambda k,th,Y:cloth(k,G_,2,light=(-.4,-1.),**KG),(38,50),360,540,w_torso,closed=True,two=.005,ytop=lambda th:1.497-.150*np.maximum(np.cos(th),0)**7,fade=(.004,.02));at(0,opt='km',rimonly=2)
    KF=grow(.020,.018,.016)
    for nm_,of,c0,wd,yb in (('kerii',.004,.002,.030,1.08),('keri',.009,.016,.040,1.06)):
        front(KF,lambda y,c0=c0:np.interp(y,[1.06,1.25,1.40,1.485],[-.075,-.018,.030,.056])+c0,lambda y,c0=c0,wd=wd:np.interp(y,[1.06,1.25,1.40,1.485],[-.075,-.018,.030,.056])+c0+wd,(yb,1.482),of,lambda k,u,Y:lines(cloth(k,'#94949a',2,light=(-.4,-1.),**KG),np.exp(-((zm(u,2)-.95)/.02)**2),k=.4),nm_,'km',lo=(24,5),nv=280,h=lambda u,Y:.003*np.sin(np.pi*u),two=.004)
    band('kerib',[[(.060,1.464,.080),(.090,1.478,.026),(.094,1.488,-.032),(.070,1.492,-.092),(.036,1.490,-.120),(0,1.489,-.126)],[(.056,1.486,.078),(.080,1.504,.022),(.082,1.512,-.036),(.062,1.514,-.088),(.032,1.512,-.110),(0,1.511,-.116)],[(.092,1.462,.088),(.112,1.482,.026),(.110,1.490,-.040),(.082,1.492,-.104),(.040,1.488,-.134),(0,1.486,-.140)]],80,420,lambda k,U,V_:cloth(k,'#94949a',2,light=(0,1),**KG),one(1),(6,30),two=.004);at(0,opt='km')
    slv(-.085,LT-.050,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.47,.49],[.024,.044,.062,.074,.090,.100,.108,.114,.117,.117]),0,lambda k,T,S_,L:lines(W_(G_)(k,T,S_,L),np.exp(-((zm(S_,2)-LT+.062)/.0014)**2),k=.6),name='kmsl',folds=sleevef(1.1),lo=(36,30),amp=.016,nv=300,nu=300,two=.006)
    for q in PARTS[-2:]:q['opt']='km'
    OT=grow(.020,.022,.022);yy=lerp(1.020,1.165,np.linspace(0,1,70))[:,None];th=(np.arange(420)/420*2*np.pi)[None];P=OT.at(th+0*yy,yy+0*th,.004);hh=.0022*np.sin(yy*170+np.sin(th*3)*1.4)*np.ones((1,420));patch('obi',P,lambda k:lines(lines(cloth(k,G_,2,light=(0,1),**KG),np.exp(-((zm(yy+0*th,2)-1.092)/.0045)**2),'#e8e2d2',.7),np.zeros((140,840))),'cloth',w_torso,True,(8,40),flip=False,disp=hh,two=.004);q=PARTS[-1];q['opt']='ob';N=nrm(P,True);q['flip']=(N*(P*V(1,0,1))).sum()<0
    solid('obib',lambda p:smin(smax(np.abs(p[...,0])-.085,np.maximum(np.abs(p[...,1]-1.105)-.062,np.abs(p[...,2]+.158)-.018),.018),ell(p,(0,1.105,-.182),(.034,.040,.014)),.008),(-.12,1.02,-.22),(.12,1.19,-.12),.003,420,ks(1),'cloth',one(1),96);PARTS[-1].update(opt='obb',fk=.4)
    KS=Tor([(.09,.196,.176,.186),(.30,.196,.172,.184),(.60,.198,.164,.184),(.76,.200,.156,.178),(.90,.184,.136,.158),(.96,.166,.122,.142),(1.00,.151,.112,.128),(1.04,.142,.108,.118)],2.2);skirt('kskirt',KS,.12,'ks',3,.006,False)
    skirt('hskirt',LTo,.16,'hk',11,.017,True)
    # ズボンと、スカートの下のタイツ。靴と長靴
    CF=bagf(61,.34);n0=len(PARTS);legs([(.075,.052),(.12,.053),(.20,.055),(.30,.061),(.42,.066),(.52,.068),(.64,.081),(.76,.096),(.86,.103),(.93,.100),(.955,.094)],lambda x,y,p:CF(x,y,p),plain('#7c7c84','#33333a','#c0c0ca'),y1=.072,lo=(48,26),amp=.009);pelvis2(pvplain('#7c7c84',KG,'#33333a'))
    for q in PARTS[n0:]:q['opt']='pt'
    n0=len(PARTS);legs([(.075,.039),(.12,.041),(.20,.049),(.30,.057),(.42,.055),(.52,.058),(.64,.072),(.76,.086),(.86,.094),(.93,.094),(.955,.090)],lambda x,y,p:0*x,plain('#33313a','#26252c','#54525e'),y1=.072,lo=(34,18),amp=.01)
    for q in PARTS[n0:]:q['opt']='tg';q['name']='tight'+q['name']
    n0=len(PARTS);legs([(.085,.050),(.12,.049),(.20,.056),(.28,.065),(.345,.066),(.36,.064)],lambda x,y,p:.0022*np.sin(y*70+x*20)*ss(.26,.12,y),plain('#6a6a72','#33333a','#c8c8d0'),y0=.36,y1=.078,lo=(22,20),amp=.004)
    for q in PARTS[n0:]:q['P']=q['P'];q['opt']='bo';q['name']='boot'+q['name']
    shoes('#7a7a82','#6a6a72','#3c3c44','#d8d4cc',2000)
    # 襟巻きと前掛け
    sp=[(.108*np.sin(a),1.490+.032*(1-np.cos(a))/2-.020*max(0,np.cos(a)),-.022+(.122 if np.cos(a)>0 else .114)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
    ringtube('scarf2',sp,.038,.029,lambda k,a,b:cloth(k,G_,2,light=(.4,-.9),**KG),one(1),lo=(40,12),disp=lambda a,b:.0080*np.sin(b*6.283*3+a*6.283*2)+.0045*np.sin(b*6.283*5-a*6.283*5));at(0,opt='sco')
    front(CO,lambda y:.012+0*y,lambda y:.080+.010*(1.45-y),(1.135,1.460),.018,lambda k,u,Y:lines(cloth(k,G_,2,light=(.2,-.9),**KG),np.exp(-((zm(Y,2)-1.170)/.0015)**2),k=.6),'sctail','sco',lo=(24,6),nv=260,both=False,h=lambda u,Y:.006*np.sin(np.pi*u)+.004*np.sin(u*9+Y*14),two=.005)
    AP=Tor([(q[0],q[1]+.012,q[2]+.016,q[3]) for q in ((.34,.262,.214,.24),(.65,.232,.186,.212),(.82,.210,.160,.180),(.93,.186,.136,.156),(1.0,.160,.118,.134),(1.05,.140,.110,.116),(1.11,.131,.107,.106),(1.18,.142,.126,.108),(1.262,.160,.156,.114),(1.32,.168,.147,.118),(1.37,.174,.122,.120),(1.45,.168,.082,.110))],2.15)
    apron(AP,.50,1.075,1.05,1.20,'ba',bib=(1.325,.088),seed=1);apron(AP,.665,1.075,1.02,1.12,'sa',bib=(1.300,.082),seed=2)
    finish('x',{'blouse':3,'bcol':3,'bsl':3,'bslc':3,'tie':7,'knot':7,'ribbon':7,'jacket':1,'coat':1,'jsl':1,'lapel':1,'jcol':1,'hoodie':1,'hoodr':1,'hoodb':1,'pskirt':2,'lskirt':2,'kskirt':2,'hskirt':2,'kimono':1,'kmsl':1,'keri':1,'kerib':1,'kerii':3,'obi':7,'obib':7,'leg':2,'pelvis':2,'bootleg':4,'shoe':4,'scarf2':7,'sctail':7,'apron':5,'apstr':5,'apbow':5,'bib':5,'strap':5},W=2048,H=1024,q=84)
