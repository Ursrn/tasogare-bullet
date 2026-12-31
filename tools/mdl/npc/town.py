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
            a=T.at(np.array(np.arcsin(min(1,(wb-.012)/T.f(yt)[0]))**1.),np.array(yt-.01),.020);p=[V(wb-.012,yt-.012,a[2]),V(.078,1.425,.122),V(.080,1.492,.040),V(.074,1.497,-.040),V(.060,1.44,-.120),V(.034,1.32,-.148),V(-.010,1.18,-.146),V(-.045,y1,-.150)]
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
