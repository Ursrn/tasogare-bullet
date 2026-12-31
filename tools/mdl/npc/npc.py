# 街の人（東街区）の服。使い方: python npc.py a|h|j|r|s|s2|t|g|w  → out/w<名前>.bin/.json/.webp
import sys,cast;cast.SEG=(7,4)
from cast import *
import npcx
WH=sys.argv[1]
def grab(mod):
    PARTS.clear();__import__(mod);L=list(PARTS);PARTS.clear();return {q['name']:q for q in L}
Z=dict(skin=6)
INKC='#0d0d11'
# ---- 帽子。頭の座標（あごが 0、目が .101、生え際が .17）----
def hsolid(name,f,lo,hi,s,tris,paint,opt,kd='cloth',tex=160,**k):
    solid('raw_'+name,lambda p:f((p-V(0,_h,.012))/1.14)*1.14,tuple(KP(lo)),tuple(KP(hi)),s,tris,lambda k:paint((k['P']-V(0,_h,.012))/1.14,k),kd,HEAD,tex);PARTS[-1].update(opt=opt,**k)
_h=cast._h
def capf(back):
    r=lambda q:q*V(-1,1,-1) if back else q
    def f(p):
        q=r(p);t=rot(-.10 if not back else .06);u=(q-V(0,.150,-.006))@t;d=ell(u,(0,0,0),(.0905,.098,.1085));d=smax(d,-(u[...,1]+.004),.003);x,z=u[...,0],u[...,2];h=np.hypot(x/.082,(z-.060)/.112);y=u[...,1]-.004+4.2*x*x+.10*np.maximum(z-.085,0);b=np.maximum(np.maximum((h-1)*.08,np.abs(y)-.0022),.075-z);return np.minimum(d,b)-.0010*0
    def paint(q,k):
        q=r(q);t=rot(-.10 if not back else .06);u=(q-V(0,.150,-.006))@t;c=flat(k['shape'],'#8a8a90');x,y,z=u[...,0],u[...,1],u[...,2];brim=(z>.074)&(y<.012)&(np.hypot(x/.0905,z/.1085)>.97);c=over(c,brim*1.,'#6d6d74')
        a=np.arctan2(x,z);c=over(c,np.exp(-((np.abs(((a/(np.pi/3)+.5)%1)-.5)*(np.pi/3)*np.hypot(x,z))/.0012)**2)*(~brim)*.6,'#45454c');c=over(c,(np.abs(np.hypot(x/.082,(z-.06)/.112)-.93)<.012)*brim*.5,'#45454c');c=over(c,(np.abs(y-.009)<.0012)*(~brim)*.5,'#45454c')
        f=(~brim)*(z>.06)*1.;e=psdf(x,y-.052,[(-.020,-.016),(.020,-.016),(.024,.014),(.010,.004),(0,.018),(-.010,.004),(-.024,.014)]) if back is not None else 9;c=over(c,f*(e<0)*1.,'#e8e4da');return np.clip(c*(1-.55*ss(.1,.8,k['ao']))[...,None]*(.86+.2*k['N'][...,1])[...,None],0,1)
    return f,paint
def cap(back,opt):f,p=capf(back);hsolid('cap'+opt,f,(-.115,.115,-.19),(.115,.262,.19),.0026,1500,p,opt,tex=176,fk=.2)
def beanie(opt):
    def f(p):
        a=np.arctan2(p[...,0],p[...,2]);d=ell(p,(0,.138,-.010),(.0885,.1140,.1050))-.0009*np.sin(a*46)*(p[...,1]<.24);d=smax(d,-(p[...,1]-.126-.030*ss(-.05,.09,p[...,2])*1.+.02),.003);c=ell(p,(0,.138,-.010),(.0935,.1200,.1105));y=p[...,1]-.128-.030*ss(-.05,.09,p[...,2]);return np.minimum(d,smax(c-.0010*np.sin(a*46),np.maximum(np.abs(y)-.020,-9),.004))
    hsolid('bean'+opt,f,(-.11,.07,-.135),(.11,.27,.125),.0026,1300,lambda q,k:np.clip(flat(k['shape'],'#85858c')*(1-.6*ss(.05,.8,k['ao']))[...,None]*(.84+.10*np.sin(np.arctan2(q[...,0],q[...,2])*46))[...,None]*(1.+.12*k['N'][...,1])[...,None],0,1),opt,tex=160)
def facemask(opt,col='#8a8a90',low_=0):
    # 鼻から下をおおう布
    nv,nu=150,300;v=np.linspace(0,1,nv)[:,None];th=np.linspace(-2.2,2.2,nu)[None];a=np.abs(th);hi=.081-.012*ss(.5,1.8,a)+.007*np.exp(-(th/.28)**2);y=lerp(-.018,hi,v);P=head(th+0*v,np.maximum(y,.002),.006+.006*np.exp(-((y-.03)/.04)**2)*np.exp(-(th/.7)**2)+.010*np.exp(-((y-.062)/.020)**2)*np.exp(-(th/.22)**2));P[...,1]=y;s=np.clip(-y/.018,0,1);P[...,2]-=s*.012*(np.cos(th)>0);h=.0012*np.sin(y*330+np.abs(th)*3)*ss(.2,.9,a)+.0008*np.sin(y*150-th*4);X=th*.075+0*y;P2=KP(P+nrm(P)*h[...,None]);fl=(nrm(P2)*(P2-P2.mean((0,1)))*V(1,0,1)).sum()<0
    patch('raw_mask'+opt,P2,lambda k:cloth(k,lambda P:bandana_col(col,'#e9e4da',zm(X,2),zm(y*1.,2)+.2,zm(hi+0*v-y,2)) if low_ else np.ones(zm(X,2).shape+(1,))*hexc(col),2,cav=.7,edge=.4,hl='#c9c9d0'),'cloth',HEAD,False,(14,34),flip=fl,disp=h,two=.003);PARTS[-1].update(opt=opt,rimonly=2)
# ---- デニムと、だぶだぶのズボン ----
DNK=dict(cav=.58,edge=.45,hl='#9aa6be')
def denim(base,seed=8):
    def f(k,T,y,L):
        s=2;t=cloth(k,base,s,light=(-.45 if L else .45,1.),**DNK);T2,y2=zm(T,s),zm(y,s);r=np.random.default_rng(seed+L);n=gaussian_filter(r.normal(size=T2.shape),(.6,2.5));n/=n.std();x=np.angle(np.exp(1j*T2))*.085;t=t*(1+.05*n)[...,None];fd=np.exp(-(x/.055)**4)*(np.exp(-((y2-.72)/.13)**4)*.6+np.exp(-((y2-.42)/.11)**4)*.45);t=over(t,fd*.40,'#a9b6cc')
        for a in (4.72,1.57):t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a)))/.011)**2)*.7,'#141820');t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a-.05)))/.008)**2)*((y2*330%1)>.4)*.7,'#c08d4a')
        return over(t,np.exp(-((y2-.068)/.0014)**2)*((T2*40%1)>.4)*.8,'#c08d4a')
    return f
def plain(col,line='#141418',hl='#9a9aa6',seam=(4.72,1.57),press=0,stripe=0):
    def f(k,T,y,L):
        s=2;t=cloth(k,col,s,light=(-.45 if L else .45,1.),cav=.55,edge=.35,hl=hl);T2,y2=zm(T,s),zm(y,s)
        for a in seam:t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a)))/.012)**2)*.7,line)
        if stripe:
            for c in (-.105,.105):t=over(t,1-ss(.052,.060,np.abs(np.angle(np.exp(1j*(T2-1.57)))-c)),'#ecebe6')
        return t
    return f
def bagf(seed=11,k=1.):
    F=Folds();R=.088;F.zig(-.60,-.45,2,.060,R,.0110*k,.0170,.46,seed);F.zig(-.27,-.085,2,.040,R,.0150*k,.0150,.30,seed+1);F.zig(-.80,-.66,1,.075,R,.0070*k,.0170,.8,seed+2);F.zig(-.42,-.28,1,.060,R,.0080*k,.0180,.8,seed+3)
    F.add([(1.4*R,-.90),(.7*R,-.84),(.1*R,-.80)],.013,.0075,.6).add([(1.5*R,-.86),(.9*R,-.79),(.3*R,-.73)],.013,.007,.6).add([(1.6*R,-.88),(2.4*R,-.83),(3.2*R,-.80)],.014,.008,.5);return F
def pvplain(col,kw=DNK,line='#141820'):
    def f(k,T,Y):
        t=cloth(k,col,1,light=(-.4,-1),**kw);sh=k['shape'];nu,nv=sh[1],sh[0]
        for x in (3,nu/2):t=over(t,stroke(sh,[(x,0),(x,nv)],2.2)*.8,line)
        for a in (.75,2*np.pi-.75):x=a/(2*np.pi)*nu;d=1 if a<3 else -1;t=over(t,stroke(sh,[(x,nv-20),(x+d*26,nv-90)],2.6)*.9,line)
        return t
    return f
WIDE=[(.040,.112),(.085,.114),(.13,.114),(.17,.110),(.22,.105),(.33,.100),(.48,.101),(.62,.105),(.74,.109),(.85,.107),(.93,.098),(.955,.091)]
CHINO=[(.040,.106),(.085,.106),(.13,.106),(.17,.102),(.22,.094),(.33,.088),(.48,.089),(.62,.094),(.74,.101),(.85,.102),(.93,.095),(.955,.090)]
CZ=[-.040,-.024,.012,.004,-.006]
def bag_legs(paint,rp=WIDE,seed=11):F=bagf(seed);legs(rp,lambda x,y,p:F(x,y,p),paint,y1=.043,cz=CZ,lo=(52,28),ends=.006,amp=.018,two=.005);[q.update(rimonly=2) for q in PARTS[-2:]]
def shoes(a,b,c,sole='#f1efe9',tris=2400):
    SH=recolor(shoe_p,{"'#747986'":repr(a),"'#a9adb8'":repr(b),"'#1f2128'":repr(sole),"'#22242b'":repr(c),"'#d9691f'":repr(c),"'#e06a1c'":repr(c),"'#aeb1bb'":"'#f1efe9'","return emis(t,R(lc-.0014))":"return over(t,R(lc-.0014),'#ffffff')"});SL2=recolor(shoe_l,{'u=np.minimum(u,tab)':'pass'});PARTS.append(dict(BASE['shoe'],f=lambda p:SL2((p-FO)@FR),paint=SH,tris=tris))
def necks(T,w,yb,o,yt=1.43,n=9):
    L=[]
    for t in np.linspace(-1,1,n):x=w*np.sin(t*1.45)/np.sin(1.45);y=yb+(yt-yb)*(1-np.cos(t*1.5))/(1-np.cos(1.5));L.append((x,y,float(T.z(np.array(abs(x)),np.array(min(y,1.42)),o))))
    return L
def sleevef(a=1.):
    F=Folds();F.zig(LA-.07,LA+.07,2,.046,.088,.0120*a,.0135,.46,3);F.zig(LT-.165,LT-.050,3,.037,.088,.0125*a,.0120,.36,5);F.zig(.06,LA-.09,2,.066,.088,.0080*a,.0160,.75,8);F.add([(1.2*.088,.00),(1.6*.088,.07),(2.2*.088,.12)],.012,.008,.6).add([(4.9*.088,.02),(4.4*.088,.09)],.014,.006,-.5);return F
def torsof(seed=6,amp=1.,y=0):
    F=Folds()
    for c,d in ((1.35,1),(4.93,-1)):
        for i in range(4):F.add([((c+d*.05)*.17,1.36-.035*i),((c+d*(.35+.1*i))*.17,1.32-.055*i),((c+d*(.75+.1*i))*.17,1.30-.05*i)],.013,.0075*amp,.5*d)
        for i in range(3):F.add([((c-d*.1)*.17,1.35-.04*i),((c-d*(.38+.08*i))*.17,1.29-.07*i)],.012,.0065*amp,-.5*d)
        F.add([((c+d*.1)*.17,1.22),((c+d*.25)*.17,1.08),((c+d*.2)*.17,.97)],.018,.009*amp,.5).add([((c-d*.45)*.17,1.17),((c-d*.35)*.17,1.05),((c-d*.42)*.17,.98)],.017,.009*amp,-.5)
    for i,yy in enumerate((.985,1.02,1.055)):
        for c in (.0,1.05,2.1,3.14,4.2,5.2):cc=c+.5*(i%2);F.add([((cc-.42)*.17,yy+.012),(cc*.17,yy-.006),((cc+.40)*.17,yy+.010)],.012,.0075*amp,.5)
    for c in (2.7,3.5):F.add([(c*.17,1.34),((c+.10)*.17,1.18),((c-.04)*.17,1.05)],.016,.007*amp,.5)
    return F
RIB=lambda col:(lambda k:tone(flat(k['shape'],col),k['h']*1.4,k['sc'],cav=.95,edge=.5,hl='#c9c9d0',light=(-.4,-1)))
def ribhem(T,y0,y1,col,off=.004,name='hem',wt=w_torso):
    nv,nu=60,620;v=np.linspace(0,1,nv);y=lerp(y0,y1,v);th=np.arange(nu)/nu*2*np.pi;T2,Y=np.meshgrid(th,y);P=T.at(T2,Y,off);h=(.006*np.sin(np.pi*v)**.6)[:,None]+(np.abs(np.sin(th*52))**.6*.0032)[None]*np.sin(np.pi*v)[:,None]**.5;P=P+nrm(P,True)*h[...,None];patch(name,P,RIB(col),'cloth',wt,True,(6,48),disp=h,two=.008);PARTS[-1]['tk']=.6
def cuffs(col):
    for L in (True,False):q=dict(BASE['cuff'+'RL'[L]],paint=RIB(col));q['tk']=.7;PARTS.append(q)
def socks(col='#d9d6d0'):
    for L in (True,False):PARTS.append(dict(BASE['sock'+'RL'[L]],paint=lambda k:tone(flat(k['shape'],col),k['h'],k['sc'],cav=.5,edge=.3,hl='#ffffff')))
def finish(name,zone,opt={},**k):npcx.export('w'+name,PARTS,zone={**{q:6 for q in ('chest','arm','hand')},**zone},opt=opt,**k)
SKIN='#c09474'
if WH=='a': # 前を開けた格子のシャツ、タンクトップ、チノ
    G=grab('gang');PARTS[:]=[q for n,q in G.items() if n not in ('chain','chain2','raw_ear')]
    import gang
    PARTS[:]=[q for q in PARTS if not q['name'].startswith('arm')];arm(SKIN,1.16,gang.armtat,s0=-.085,s=2)
    chain('chain',gang.neckl(.088,1.262,1.43,.013,7),GOLD,one(1),L=.025,r=.0036,push=lambda p:(p[0]*2,.1,1))
    o={**{n:'shirt' for n in ('flannel','fcollar','sleeve','roll')},**{n:'scarf' for n in ('scarf','tri','scT0','scT1','tri')},'chain':'chain','medal':'chain','flag':'flag','raw_band':'band','raw_knot':'band','raw_tail0':'band','raw_tail1':'band'}
    cap(True,'capb')
    for q in PARTS:
        if q['name']=='flannel':q.update(rimonly=5,back=1)
        if q['name']=='tank':q['P']=q['P']+nrm(q['P'],True)*(-1 if q['flip'] else 1)*.0075;q['lk']=1.1
        if q['name']=='chest':q['lk']=1.15
        if q['name'] in('hand','shoe','raw_band'):q['tk']=1.
        if q['name'] in ('scarf','tri'):q['lk']=.8
        if q['name'].startswith('raw_tail'):q['lk']=.7
        if q['t']=='mesh' and q['name']=='chain':q['far']=0
    finish('a',{**{n:1 for n in ('flannel','fcollar','sleeve','roll')},'leg':2,'pelvis':2,'tank':3,'shoe':4,'raw_band':5,'raw_knot':5,'raw_tail0':5,'raw_tail1':5,'flag':5,'raw_capcapb':5,'scarf':7,'tri':7,'scT0':7,'scT1':7},o)
if WH=='h': # 大きいパーカーと、だぶだぶのデニム
    chest(SKIN,.9,None,1,1.36);hands(SKIN,((1,1),),metal=SIL,nail='#d8b09a',tris=2400)
    HD=Tor([(.86,.178,.137,.150),(.93,.196,.152,.163),(1.02,.204,.158,.166),(1.15,.206,.162,.162),(1.28,.208,.166,.160),(1.36,.214,.158,.156),(1.42,.208,.134,.146),(1.46,.172,.106,.132),(1.49,.120,.090,.122),(1.505,.100,.082,.112)])
    F=torsof();G_='#8a8a90';HK=dict(cav=.66,edge=.35,hl='#d0d0d8')
    def hp(k,th,Y):
        t=cloth(k,G_,2,light=(-.4,-1.),**HK);T,y,P=zm(th,2),zm(Y,2),zm(k['P'],2);x=P[...,0];f=(P[...,2]>0)*1.
        d=psdf(np.abs(x),y,[(-.01,1.150),(.080,1.150),(.150,1.060),(.150,.975),(-.01,.975)]);t=over(t,f*np.exp(-(d/.0016)**2)*.85,'#3c3c42');t=over(t,f*np.exp(-((d+.007)/.0010)**2)*.4,'#4c4c52');t=over(t,f*ss(.012,.0,np.abs(d-.003))*(d>0)*.25,'#3c3c42')
        for a in (1.571,4.712):t=over(t,np.exp(-((T-a)/.008)**2)*.6,'#45454b')
        # 胸と背の柄。白い王冠と線
        for s,c,S in ((1,1.285,1.),(-1,1.27,1.5)):
            u=x/S;w=(y-c)/S;e=psdf(u,w,[(-.052,-.030),(.052,-.030),(.062,.030),(.030,.004),(0,.040),(-.030,.004),(-.062,.030)]);q=(P[...,2]*s>0);t=over(t,q*(e<0)*.9,'#e9e5da');t=over(t,q*(np.abs(w+.044)<.005)*(np.abs(u)<.052)*.9,'#e9e5da');t=over(t,q*(np.hypot(u,w+.012)<.008)*.9,'#55555c')
        return t
    shell('body',HD,.915,1.498,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),hp,(40,58),380,600,closed=True,two=.007,ytop=lambda th:1.498-.030*np.maximum(np.cos(th),0)**4,fade=(.01,.05),off=0);PARTS[-1]['rimonly']=2
    ribhem(HD,.872,.922,'#74747b',.0);cuffs('#74747b')
    F2=sleevef(1.15);slv(-.085,LT-.030,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.056,.076,.086,.094,.094,.092,.095,.097,.084,.055,.045]),0,lambda k,T,S_,L:over(cloth(k,G_,2,light=(-.45,1.),**HK),np.exp(-((zm(T,2)-3.25)/.012)**2)*.6,'#45454b'),folds=F2,lo=(46,32),amp=.017,nv=300,nu=320,two=False)
    HP=lambda hl:(lambda k:cloth(k,G_,2,cav=.62,edge=.4,hl='#d0d0d8',light=(-.35,.2)))
    PARTS.append(dict(BASE['bag'],paint=HP(0),opt='down'));_hd=BASE['hood'];_P=_hd['P'].copy();_y=_P[...,1];_k=ss(_y.min()+.03,_y.min()+.16,_y);print('hood',_y.min(),_y.max(),_P[...,2].min(),_P[...,2].max(),np.abs(_P[...,0]).max())
    _P[...,1]+=_k*(_y-(_y.min()+.03))*.13;_P[...,0]*=1+.20*_k;_P[...,2]=(_P[...,2]+.02)*(1+.20*_k)-.02+.012*_k
    PARTS.append(dict(_hd,P=_P,paint=HP(0),opt='up',rimonly=4))
    band('hcol',[[(.020,1.440,.112),(.085,1.468,.072),(.108,1.488,.0),(.100,1.502,-.06),(.058,1.510,-.112),(0,1.512,-.122)],[(.018,1.462,.128),(.090,1.494,.088),(.120,1.514,.004),(.108,1.528,-.062),(.062,1.536,-.118),(0,1.538,-.128)],[(.024,1.478,.122),(.088,1.512,.082),(.114,1.530,.004),(.102,1.542,-.058),(.058,1.550,-.110),(0,1.552,-.120)]],90,460,lambda k,U,V_:cloth(k,G_,2,light=(0,1),**HK),one(1),(8,34),two=.006,disp=lambda U,V_:.004*np.sin(np.pi*V_));PARTS[-1]['opt']='down'
    for s in (1,-1):
        ribbon('cord%d'%(s>0),[(s*.022,1.462,.130),(s*.026,1.42,.158),(s*.030,1.36,.176),(s*.028,1.29,.180)],np.full(100,.0085),lambda k:flat(k['shape'],'#dedad0'),lambda q:V(0,0,1),one(1),n=100,m=10,lo=(9,3),kd='cloth')
    bag_legs(denim('#35445f'));pelvis2(pvplain('#35445f'))
    shoes('#e4e2dc','#c8c5bd','#b9b6ae')
    chain('chain',necks(HD,.098,1.235,.012,1.452,7),SIL,one(1),L=.026,r=.0038,push=lambda p:(p[0]*2,.1,1));PARTS[-1]['opt']='chain'
    cap(False,'capf');cap(True,'capb');facemask('mask','#8a1722',1);beanie('bean')
    finish('h',{'body':1,'hem':1,'cuff':1,'sleeve':1,'bag':1,'hood':1,'hcol':1,'leg':2,'pelvis':2,'shoe':4,'raw_capcapf':5,'raw_capcapb':5,'raw_beanbean':5,'raw_maskmask':7})
if WH=='j': # 袖なしのバスケットの上着と、大きいデニム
    def tat(t,T,S_,L):
        import gang as g_
        return g_.armtat(t,T,S_,L)
    PARTS.clear()
    chest(SKIN,1.25,None,2,1.20);arm(SKIN,1.18,None,s0=-.085,s=2);hands(SKIN,((1,1),(2,0)),metal=SIL,nail='#d8b09a',tris=2400)
    JT=Tor([(.84,.176,.136,.146),(.92,.184,.142,.152),(1.02,.182,.142,.146),(1.12,.178,.142,.140),(1.24,.180,.148,.134),(1.31,.182,.152,.132),(1.36,.176,.142,.134),(1.40,.158,.116,.134),(1.43,.124,.082,.130),(1.45,.10,.06,.122)],2.2)
    def jt(th):a=np.abs(np.angle(np.exp(1j*th)));return 1.345+.090*ss(.36,.70,a)-.185*ss(.92,1.30,a)+.185*ss(1.84,2.2,a)-.030*ss(2.5,3.0,a)
    F=Folds()
    for a,b in (((-.13,1.24),(.00,1.13)),((-.14,1.16),(.03,1.05)),((.13,1.22),(.02,1.10)),((.14,1.12),(-.02,1.02)),((-.12,1.06),(.04,.97)),((.12,1.02),(-.02,.93)),((-.05,1.29),(.055,1.285)),((.34,1.2),(.52,1.1)),((.70,1.2),(.55,1.08)),((.40,1.05),(.62,.96))):F.add([a,((a[0]+b[0])/2,(a[1]+b[1])/2-.014),b],.013,.0085,.5)
    FN='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    n1,n2=glyphs('24',FN,300,pad=20),glyphs('24',FN,300,pad=20);nm=glyphs('CROWNS',FN,150,pad=14)
    def jp(k,th,Y):
        t=cloth(k,'#8a8a90',3,light=(-.4,-1),cav=.62,edge=.45,hl='#dcdce4',sheen=.25);T,y=zm(th,3),zm(Y,3);P=zm(k['P'],3);e=zm(jt(th),3)-y;x=P[...,0]
        t=t*(1-.10*((np.sin(T*330)*np.sin(y*1900))>.35))[...,None];side=np.minimum(np.abs(T-1.571),np.abs(T-4.712))*.17;t=over(t,1-ss(.030,.032,side),'#d9a441');t=over(t,(np.abs(side-.034)<.0022)*1.,'#ece8de')
        t=over(t,1-ss(.0150,.0156,e),'#d9a441');t=over(t,(np.abs(e-.0175)<.0022)*1.,'#ece8de');hb=y-.855;t=over(t,(hb<.012)*1.,'#d9a441');t=over(t,(np.abs(hb-.016)<.002)*1.,'#ece8de')
        for s,g,c,H in ((1,n1,1.165,.125),(-1,n2,1.185,.190)):
            W=H*g.shape[1]/g.shape[0];m=(P[...,2]*s>0);G2=Image.fromarray((g*255).astype('u1')).filter(ImageFilter.MaxFilter(17));G2=np.asarray(G2)/255.;b=tint(tint(t,G2,.5+x*s/W,.5-(y-c)/H,'#d9a441'),g,.5+x*s/W,.5-(y-c)/H,'#ece8de');t=np.where(m[...,None],b,t)
        H=.030;W=H*nm.shape[1]/nm.shape[0];return np.where((P[...,2]>0)[...,None],tint(t,nm,.5+x/W,.5-(y-1.262-.25*x*x)/H,'#ece8de'),t)
    shell('body',JT,.850,1.435,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(np.where(x>.17*np.pi*1.72,x-.34*np.pi,x),y),jp,(38,60),340,560,w_torso,closed=True,two=.005,off=.006,ytop=jt,fade=(.006,.03),amp=.016);PARTS[-1]['rimonly']=3
    bag_legs(denim('#3c4f70',21),seed=31);pelvis2(pvplain('#3c4f70'));shoes('#e9e7e0','#8a8a90','#8a8a90')
    chain('chain',necks(JT,.092,1.215,.013,1.43,7),SIL,one(1),L=.026,r=.0040,push=lambda p:(p[0]*2,.1,1))
    s=np.linspace(LT-.075,LT-.035,30);c=armc(s);P=limbloft(c,s,np.full(30,.0365)+.003*np.sin(np.linspace(0,np.pi,30)),np.full(30,.0345)+.003*np.sin(np.linspace(0,np.pi,30)),120);patch('wrist',P,RIB('#ece8de'),'cloth',w_arm(True),True,(5,18),False,disp=np.zeros((30,120)))
    cap(False,'capf');cap(True,'capb');[q.update(opt='chain') for q in PARTS if q['name']=='chain']
    finish('j',{'body':1,'leg':2,'pelvis':2,'shoe':4,'raw_capcapf':5,'raw_capcapb':5,'wrist':3})
if WH=='r': # 長ランと特攻服。すそは骨についていく布
    G=grab('ran');import ran;PARTS[:]=[q for n,q in G.items() if n not in ('wchain','neckc','raw_ear')]
    H_,W_=560,1400
    ran.coattex() if 0 else None
    CT=Tor([(.40,.300,.225,.285),(.60,.268,.200,.250),(.80,.226,.166,.205),(.93,.190,.142,.162),(1.0,.166,.126,.136),(1.03,.162,.122,.130)],2.2)
    nv,nu=300,700;y=np.linspace(1.012,.42,nv)[:,None];u=np.linspace(0,1,nu)[None];v=(1.012-y)/.592;a0=lerp(.62,.80,v);th=a0+(2*np.pi-2*a0)*u;P=CT.at(th,y+0*u);fw=np.sin(th*7+1.2*np.sin(th*2))*.5+np.sin(th*12-v*2)*.3;h=fw*.016*ss(.05,.9,v)
    P=P+nrm(P)*h[...,None]*(1 if (nrm(P)*(P-V(0,1,0))*V(1,0,1)).sum()>0 else -1);P[...,1]+=.018*np.sin(th*3)*ss(.7,1,v)
    def cp(k):
        s=2;U,V_=zm(u+0*v,s),zm(v+0*u,s);t=cloth(dict(k,h=h),ran.GB,s,cav=.55,edge=.35,hl='#5a5d70',light=(.4,.6));fl=ran.flame(U,1-V_,15,4,.52);g=ran.flame(U,1-V_,21,9,.34);m=lambda a,e:ss(e-.05,e+.05,a)
        t=over(t,m(fl,.02),'#5d0d18');t=over(t,m(fl,.16),ran.RED);t=over(t,m(fl,.50),'#c4502a');t=over(t,m(g,.10)*m(fl,.02),'#d9a441');t=over(t,m(g,.45)*m(fl,.02),'#f3d27a');t=over(t,((V_>.985)|(np.minimum(U,1-U)<.004))*1.,'#b98a2f');t=t*(1+.10*zm(fw,s)*ss(.02,.5,V_))[...,None];return t
    def cw(p):
        t=ss(.96,.62,p[...,1])*.80;s=ss(-.10,.10,p[...,0]);kn=ss(.62,.42,p[...,1])*.35;return [(np.full(t.shape,0),1-t),(np.full(t.shape,7),t*s*(1-kn)),(np.full(t.shape,8),t*s*kn),(np.full(t.shape,9),t*(1-s)*(1-kn)),(np.full(t.shape,10),t*(1-s)*kn)]
    n=nrm(P);fl=(n*(P-V(0,.8,0))*V(1,0,1)).sum()<0;patch('coat',P,cp,'cloth',cw,False,(24,60),flip=fl,disp=h,two=.004);PARTS[-1].update(back=1,tk=1.15)
    U_,V__=np.meshgrid(np.linspace(0,1,300),np.linspace(0,1,190));nl=len(PARTS) # 裏地の絵は、小さな部品として入れておく
    def order(q):return q
    chain('neckc',[(.080,1.432,.030),(.045,1.366,.128),(0,1.346,.142),(-.045,1.366,.128),(-.080,1.432,.030)],SIL,one(1),L=.020,r=.0030,push=lambda p:(p[0]*2,.1,1))
    facemask('mask','#d8d6d0')
    for q in PARTS:
        if q['name']=='gakuran':q.update(rimonly=5,tk=1.1)
    finish('r',{**{n:1 for n in ('gakuran','gcol','sleeve','coat')},'leg':2,'pelvis':2,'sarashi':3,'shoe':4,'raw_maskmask':5})
if WH in('s','s2'): # 刺しゅうの上着、革の上着
    if WH=='s2':
        src=open('ska.py').read()
        for a,b in (("NAVY='#1f2c5c'","NAVY='#222126'"),("CREAM='#d9cfb4'","CREAM='#222126'"),("S=.325;t=put(t,BACK,","S=.325;t=t if 1 else put(t,BACK,"),("t=put(t,TITLE,.5+(T-np.pi)*.166/S2,.5-(Y-1.450)","t=put(t,TITLE,.5+(T-np.pi)*.166/S2,.5-(Y-1.330)"),("S3=.112;c=put(t,FRT,","S3=.112;c=t if 1 else put(t,FRT,"),("S4=.060;c=put(t,SCR,","S4=.060;c=t if 1 else put(t,SCR,"),("H=.553*760/1200;t=put(t,SLA","H=.553*760/1200;t=t if 1 else put(t,SLA"),("RED='#a3222c'","RED='#222126'"),("S2=.150","S2=.215"),("'#24262f'","'#2a3040'"),("ST=dict(cav=.60,edge=.45,hl='#8fa3e0',sheen=1.)","ST=dict(cav=.60,edge=.60,hl='#9a98a4',sheen=1.4)"),("SC_=dict(cav=.45,edge=.35,hl='#fff8e2',sheen=.9,warm=.7)","SC_=dict(cav=.60,edge=.60,hl='#9a98a4',sheen=1.4)"),("GLYPH","GLYPH")):
            assert a in src or a=='GLYPH',a;src=src.replace(a,b)
        open('ska_l.py','w').write(src)
    G=grab('ska' if WH=='s' else 'ska_l');PARTS[:]=[q for n,q in G.items() if n not in ('wchain','wchain2','neckc','raw_ear')];import importlib;m_=sys.modules['ska' if WH=='s' else 'ska_l']
    chain('wchain',[m_._a,(m_._a[0]-.034,.925,m_._a[2]+.004),(-.140,.862,.108),(-.182,.842,.050),(-.194,.880,-.008),m_._b],SIL,m_.LW,L=.030,r=.0040)
    chain('neckc',m_.nk(.080,1.345,.012,n=7),SIL,one(1),L=.022,r=.0032,push=lambda p:(p[0]*2,.1,1));facemask('mask','#d8d6d0')
    if WH=='s2': # 襟と前の折り返し
        pass
    finish(WH,{'jacket':1,'sleeve':7,'leg':2,'pelvis':2,'tee':3,'shoe':4,'raw_maskmask':5},texonly=WH=='s2')
if WH=='t': # 前を閉めた運動着の上下
    chest(SKIN,.8,None,1,1.38);hands(SKIN,(),nail='#d8b09a',tris=2400)
    TJ=Tor([(.90,.168,.128,.140),(.96,.176,.136,.146),(1.06,.180,.142,.146),(1.16,.186,.148,.148),(1.27,.194,.156,.150),(1.35,.204,.152,.150),(1.41,.204,.130,.142),(1.45,.176,.104,.130),(1.485,.120,.088,.120),(1.505,.098,.08,.110)])
    F=torsof(9,.85);TG_='#8a8a90';TK_=dict(cav=.55,edge=.50,hl='#e2e2ec',sheen=.8)
    def tp(k,th,Y):
        t=cloth(k,TG_,2,light=(-.4,-1.),**TK_);T,y,P=zm(th,2),zm(Y,2),zm(k['P'],2);x,f=P[...,0],(P[...,2]>0)*1.
        z=np.abs(x);t=over(t,f*(z<.0085)*1.,'#3a3a40');t=over(t,f*(z<.0042)*((y*330%1)>.5),'#d5d8de');yk=1.345+.10*np.abs(np.sin(T))*0-.32*np.maximum(z-.06,0)
        t=over(t,ss(yk-.001,yk+.001,y)*1.,'#dedcd6');t=over(t,(np.abs(y-yk+.006)<.0022)*1.,'#dedcd6')
        for a in (1.571,4.712):t=over(t,np.exp(-((T-a)/.008)**2)*.6,'#45454b')
        t=over(t,f*np.exp(-((np.abs(sline(z,y,[(.118,1.085),(.150,.985)],.0030)-1))/.35)**2)*.9,'#3a3a40');e=psdf(x-.092,y-1.292,[(-.020,-.012),(0,-.020),(.020,-.012),(.012,.016),(0,.006),(-.012,.016)]);return over(t,f*(e<0)*1.,'#dedcd6')
    shell('body',TJ,.948,1.505,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),tp,(38,56),360,580,closed=True,two=.006,fade=(.01,.05));PARTS[-1]['rimonly']=2
    ribhem(TJ,.905,.955,'#74747b',0);cuffs('#74747b')
    def sp_(k,T,S_,L):
        t=cloth(k,TG_,2,light=(-.45,1.),**TK_);T2,s2=zm(T,2),zm(S_,2)
        for c in (-.115,.115):t=over(t,1-ss(.055,.062,np.abs(np.angle(np.exp(1j*(T2-4.72)))-c)),'#dedcd6')
        return t
    slv(-.085,LT-.030,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.53],[.052,.066,.075,.080,.079,.077,.080,.082,.074,.053,.045]),0,sp_,folds=sleevef(.95),lo=(46,32),amp=.015,nv=300,nu=320,two=False)
    band('col',[[(.006,1.452,.098),(.082,1.470,.064),(.100,1.484,.002),(.095,1.496,-.06),(.055,1.504,-.110),(0,1.506,-.120)],[(.007,1.490,.104),(.084,1.504,.070),(.104,1.516,.004),(.097,1.526,-.060),(.056,1.532,-.110),(0,1.534,-.120)],[(.010,1.528,.106),(.086,1.540,.072),(.105,1.548,.006),(.098,1.556,-.058),(.057,1.562,-.106),(0,1.564,-.116)]],110,460,lambda k,U,V_:over(over(cloth(k,TG_,2,light=(0,1),**TK_),(zm(V_,2)>.93)*1.,'#dedcd6'),(np.minimum(zm(U,2),1-zm(U,2))<.012)*1.,'#d5d8de'),one(1),(7,36),two=.005)
    def trp(k,T,y,L):
        t=cloth(k,TG_,2,light=(-.45 if L else .45,1.),**TK_);T2=zm(T,2)
        for c in (-.105,.105):t=over(t,1-ss(.050,.057,np.abs(np.angle(np.exp(1j*(T2-4.72)))-c)),'#dedcd6')
        return over(t,np.exp(-(np.angle(np.exp(1j*(T2-.02)))/.012)**2)*.6,'#45454b')
    CF=bagf(41,.85);legs([(.050,.072),(.085,.074),(.13,.078),(.20,.080),(.30,.082),(.42,.084),(.52,.086),(.64,.092),(.76,.099),(.86,.101),(.93,.095),(.955,.090)],lambda x,y,p:CF(x,y,p),trp,y1=.055,cz=CZ,lo=(52,28),ends=.006,amp=.015,two=.005);[q.update(rimonly=2) for q in PARTS[-2:]]
    pelvis2(pvplain(TG_,TK_));shoes('#e9e7e0','#8a8a90','#3a3a40');beanie('bean');cap(False,'capf');facemask('mask','#8a8a90')
    chain('chain',necks(TJ,.080,1.330,.010,1.44,7),SIL,one(1),L=.024,r=.0036,push=lambda p:(p[0]*2,.1,1));PARTS[-1]['opt']='chain'
    finish('t',{'body':1,'hem':1,'cuff':1,'sleeve':1,'col':1,'leg':2,'pelvis':2,'shoe':4,'raw_beanbean':5,'raw_capcapf':5,'raw_maskmask':7})
if WH=='g': # 政府軍。戦闘服、防弾の上着、鉄帽、弾入れ、膝当て、長靴
    CC=['#5c6048','#41472f','#7b7455','#2f3226']
    def camo(sh,seed,px): # 迷彩。px: 1画素の大きさ(m)
        r=np.random.default_rng(seed);H,W=sh;f=max(1,int(.0016/px));h,w=H//f+1,W//f+1;q=px*f;c=np.ones((h,w,1))*hexc(CC[0])
        for i,(s,t) in enumerate(((.024,.35),(.020,.55),(.013,.95))):
            n=gaussian_filter(r.normal(size=(h,w)),(s*.55/q,s/q),mode='wrap');n+=.35*n.std()/1*gaussian_filter(r.normal(size=(h,w)),.004/q,mode='wrap')/gaussian_filter(r.normal(size=(h,w)),.004/q).std();n/=n.std();c=over(c,(n>t)*1.,CC[i+1])
        return np.kron(c,np.ones((f,f,1)))[:H,:W]
    UK=dict(cav=.58,edge=.30,hl='#a5a68a')
    def cam(k,seed,s=2,light=(-.4,-1.)):px=k['sc'][0]/s;return cloth(k,lambda P:camo(P.shape[:2],seed,px),s,light=light,**UK)
    PARTS.append(dict(BASE['hand'],paint=lambda k:(lambda q:np.clip((over(flat(k['shape'],'#3b3d33'),((q[...,0]>.010)|(np.abs(q[...,1]+.0)<.012))*1.,'#23251f'))*(1-.6*ss(.15,.8,k['ao']))[...,None],0,1))((k['P']-HW)@HR),tris=2200,name='glove'))
    chest(SKIN,.8,None,1,1.40)
    SHT=Tor([(.93,.166,.128,.138),(1.0,.170,.132,.138),(1.12,.170,.134,.134),(1.25,.180,.142,.140),(1.35,.200,.146,.144),(1.41,.204,.128,.138),(1.45,.174,.102,.126),(1.485,.116,.084,.116),(1.505,.096,.078,.108)])
    F=torsof(3,.8);shell('body',SHT,.940,1.505,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),lambda k,th,Y:cam(k,1),(34,48),320,560,closed=True,two=.006,fade=(.01,.05));PARTS[-1]['rimonly']=1
    def sp_(k,T,S_,L):
        t=cam(k,5+L,2,(-.45,1.));T2,s2=zm(T,2),zm(S_,2);d=np.angle(np.exp(1j*(T2-4.80)))*.085
        m=(np.abs(d)<.030)&(s2>.085)&(s2<.165);t=over(t,m*1.,'#4d523b');t=over(t,((np.abs(np.abs(d)-.030)<.0016)&(s2>.085)&(s2<.165)|(np.abs(d)<.030)&(np.abs(s2-.125)<.0405)&(np.abs(s2-.125)>.0375))*.8,'#23251b')
        if L:t=over(t,(np.abs(d)<.024)&(np.abs(s2-.115)<.015),'#2f5f94') if 0 else over(over(t,((np.abs(d)<.024)&(np.abs(s2-.115)<.016))*1.,'#2f5f94'),((np.abs(d)<.024)&(np.abs(s2-.115)<.005))*1.,'#e6e6e0')
        return t
    slv(-.085,LT-.016,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.54],[.050,.064,.073,.078,.076,.073,.074,.070,.062,.050,.046]),0,sp_,folds=sleevef(.85),lo=(44,30),amp=.014,nv=300,nu=320,two=False)
    band('col',[[(.030,1.448,.098),(.084,1.466,.064),(.100,1.482,.002),(.095,1.494,-.06),(.055,1.502,-.110),(0,1.504,-.120)],[(.034,1.480,.106),(.086,1.496,.072),(.104,1.510,.004),(.097,1.520,-.060),(.056,1.526,-.110),(0,1.528,-.120)],[(.040,1.508,.108),(.088,1.524,.074),(.105,1.536,.006),(.098,1.544,-.058),(.057,1.550,-.106),(0,1.552,-.116)]],90,460,lambda k,U,V_:cam(k,9),one(1),(6,32),two=.005)
    def gl(k,T,y,L):
        t=cam(k,11+L,2,(-.45 if L else .45,1.));T2=zm(T,2)
        for a in (4.72,1.57):t=over(t,np.exp(-(np.angle(np.exp(1j*(T2-a)))/.012)**2)*.6,'#22241a')
        return t
    CF=bagf(51,.95);legs([(.185,.066),(.215,.082),(.26,.092),(.34,.090),(.44,.088),(.52,.089),(.64,.096),(.76,.103),(.86,.104),(.93,.097),(.955,.090)],lambda x,y,p:CF(x,y,p),gl,y1=.190,cz=[-.024,-.014,.012,.004,-.006],lo=(48,28),ends=.006,amp=.016,two=.005);[q.update(rimonly=1) for q in PARTS[-2:]]
    pelvis2(lambda k,T,Y:cam(k,15,1),beltp('#2c2e24','#8a8a70'))
    # 長靴
    nv,nu=120,200;y=np.linspace(.245,.055,nv);c=np.stack([np.full(nv,.1115),y,np.linspace(-.014,-.020,nv)],-1);r=np.interp(y,[.055,.12,.18,.235,.245],[.050,.050,.053,.060,.058]);P=limbloft(c,y,r*1.02,r*1.12,nu);th=np.arange(nu)/nu*2*np.pi;h=(.0022*np.abs(np.sin(y*150)))[:,None]*np.exp(-(np.angle(np.exp(1j*th))/.45)**4)[None];P=disp_loft(P,h)
    def bt(k):
        t=tone(flat(k['shape'],'#3a3327'),k['h'],k['sc'],cav=.8,edge=.5,hl='#8d8468');x=np.angle(np.exp(1j*th))[None]*np.ones((nv,1));t=over(t,(np.abs(x)<.42)*(((y*78)%1)<.35)[:,None]*1.,'#1a1812');return t
    for sg,L in ((1,True),(-1,False)):patch('boot'+'RL'[L],P*V(sg,1,1),bt,'leather',w_leg(L),True,(9,18),not L,disp=h);PARTS[-1]['tk']=.6
    shoes('#3a3327','#2c271e','#1c1914','#17150f',2000)
    # 防弾の上着
    VT=Tor([(1.04,.186,.150,.156),(1.12,.190,.156,.158),(1.22,.194,.164,.162),(1.31,.200,.170,.164),(1.36,.196,.162,.162),(1.40,.172,.136,.152),(1.43,.140,.104,.142),(1.455,.112,.080,.132)],2.7)
    def vt(th):a=np.abs(np.angle(np.exp(1j*th)));return 1.385+.058*ss(.30,.50,a)-.215*ss(.80,1.10,a)+.215*ss(2.04,2.34,a)-.040*ss(2.6,2.9,a)
    VC='#4b5038'
    def vp(k,th,Y):
        t=cloth(k,VC,2,cav=.6,edge=.4,hl='#a5a68a',light=(-.4,-1));T,y=zm(th,2),zm(Y,2);e=zm(vt(th),2)-y;t=t*(1+.05*np.sin(T*900)*np.sin(y*3000))[...,None];b=(y-1.05)/.0385;m=(np.abs(b%1-.5)>.30)*(y<1.335)*(e>.02);t=over(t,m*.55,'#33372a');t=over(t,m*((T*.17/.036%1)<.07)*.8,'#1e2018');t=over(t,m*(np.abs(np.abs(b%1-.5)-.31)<.03)*.6,'#23261b');return over(t,(np.abs(e-.008)<.0018)*.9,'#23261b')
    shell('vest',VT,1.045,1.455,lambda y,sd:np.zeros(len(y)),lambda x,y,p:0*x,vp,(26,56),260,560,one(1),closed=True,two=.016,off=.002,ytop=vt,fade=(.004,.01));PARTS[-1]['rimonly']=2
    vz=lambda x,y:float(VT.z(np.array(abs(x)),np.array(y),.002))
    BX=[((x,1.118,vz(x,1.118)+.017),(.034,.066,.021),.008,0) for x in (-.078,0,.078)]+[((x,1.150,vz(x,1.15)+.022),(.027,.050,.018),.006,1) for x in (-.078,0,.078)]+[((-.070,1.262,vz(.07,1.262)+.012),(.036,.036,.014),.006,0),((.062,1.285,vz(.062,1.285)+.016),(.026,.052,.019),.007,2),((.150,1.120,.085),(.030,.062,.045),.012,0),((-.150,1.120,.085),(.030,.062,.045),.012,0)]
    def pf(p):
        d=np.full(p.shape[:-1],9.)
        for c,h,r,_ in BX:d=np.minimum(d,box(p,c,h,r))
        d=np.minimum(d,cone(p,(.078,1.335,vz(.062,1.3)+.016),(.086,1.50,vz(.062,1.3)-.010),.0040,.0032));return d
    def ppnt(k):
        p=k['P'];D=np.stack([box(p,c,h,r) for c,h,r,_ in BX],-1);i=D.argmin(-1);g=np.array([q[3] for q in BX])[i];cs=np.array([c for c,_,_,_ in BX])[i];hs=np.array([h for _,h,_,_ in BX])[i];q=(p-cs)/hs;t=flat(k['shape'],'#5a5d43');t=over(t,(g==1)*1.,'#22241f');t=over(t,(g==2)*1.,'#1c1e1c');t=over(t,(g==0)*(np.abs(q[...,1]-.42)<.05)*.9,'#2a2d20');t=over(t,(g==0)*(np.abs(q[...,0])<.22)*(q[...,1]>.42)*(k['N'][...,2]>.4)*.8,'#3c402d');t=over(t,(g==1)*((q[...,1]*5%1)<.3)*.6,'#3d4038');t=over(t,(p[...,1]>1.345)*1.,'#141512');return np.clip(t*(1-.62*ss(.1,.8,k['ao']))[...,None]*(.9+.2*k['N'][...,1])[...,None],0,1)
    solid('pouch',pf,(-.20,1.03,.02),(.20,1.52,.26),.0026,3600,ppnt,'cloth',one(1),256)
    # 背負い袋
    BB=[((0,1.235,-.215),(.128,.158,.056),.030),((0,1.155,-.278),(.096,.072,.022),.016),((.146,1.165,-.200),(.020,.080,.038),.014),((-.146,1.165,-.200),(.020,.080,.038),.014)]
    def bf(p):
        d=box(p,*BB[0]);[d:=np.minimum(d,box(p,*b)) for b in BB[1:]];return d
    def bpp(k):
        p=k['P'];t=camo(k['shape'],21,.0016);t=flat(k['shape'],'#565a41');t=over(t,(np.abs(p[...,1]-1.335)<.003)*.9,'#1f2118');t=over(t,(np.abs(np.abs(p[...,0])-.062)<.010)*(p[...,2]<-.25)*.9,'#34382a');t=over(t,(np.abs(((p[...,1]-1.05)/.036)%1-.5)>.34)*(p[...,2]<-.26)*(p[...,1]<1.34)*.45,'#2a2d20');return np.clip(t*(1-.62*ss(.1,.8,k['ao']))[...,None]*(.88+.2*k['N'][...,1])[...,None],0,1)
    solid('pack',bf,(-.19,1.05,-.32),(.19,1.42,-.13),.004,1500,bpp,'cloth',one(1),200);PARTS[-1]['opt']='pack'
    # 腰の弾入れ、膝当て、ももの銃入れ
    HB=[((s*.158,.975,z),(.030,.050,.036),.012) for s in (1,-1) for z in (.035,-.055)]+[((s*.075,.985,-.142),(.040,.045,.024),.012) for s in (1,-1)]
    def hbf(p):
        d=box(p,*HB[0]);[d:=np.minimum(d,box(p,*b)) for b in HB[1:]];return d
    solid('hipp',hbf,(-.21,.90,-.19),(.21,1.05,.10),.0036,1500,lambda k:np.clip(over(flat(k['shape'],'#5a5d43'),(np.abs(k['P'][...,1]-.992)<.003)*.9,'#23261b')*(1-.6*ss(.1,.8,k['ao']))[...,None],0,1),'cloth',one(0),128)
    KN_=J['knee']+V(0,-.005,.096)
    def kf(p):q=(p-KN_)@rot(.10);d=box(q,(0,0,-.010),(.050,.074,.020),.018);d=smax(d,-ell(q,(0,0,-.075),(.075,.13,.066)),.004);return np.minimum(d,box(q,(0,.008,.006),(.034,.040,.010),.009))
    def w_kn(L):
        a,b=(7,8) if L else (9,10)
        return lambda p:mix2(a,b,np.full(p.shape[:-1],.55))
    solid('knee',kf,tuple(KN_-V(.07,.10,.06)),tuple(KN_+V(.07,.10,.05)),.0026,760,lambda k:np.clip(over(flat(k['shape'],'#3a3e2e'),(((k['P']-KN_)[...,2]>.008))*1.,'#23251f')*(1-.6*ss(.1,.8,k['ao']))[...,None]*(.9+.25*k['N'][...,1])[...,None],0,1),'leather',(w_kn(True),w_kn(False)),96,mir=True)
    HO=V(-.196,.790,.012);solid('holster',lambda p:np.minimum(box(p,HO,(.016,.080,.042),.010),box(p,HO+V(.004,.078,-.006),(.014,.034,.020),.006)),tuple(HO-V(.04,.12,.08)),tuple(HO+V(.04,.14,.08)),.0026,520,lambda k:np.clip(over(flat(k['shape'],'#2b2d26'),(k['P'][...,1]>HO[1]+.070)*1.,'#161715')*(1-.6*ss(.1,.8,k['ao']))[...,None],0,1),'leather',lambda p:[(np.full(p.shape[:-1],0),np.full(p.shape[:-1],.25)),(np.full(p.shape[:-1],9),np.full(p.shape[:-1],.75))],96)
    # 鉄帽と、耳当て、あごひも、暗視装置の台
    def ed(p):return .148-.012*ss(.0,.08,p[...,2])*-1-.052*ss(.03,-.035,p[...,2])+.012*ss(-.05,-.10,p[...,2])
    def hf(p):
        d=ell(p,(0,.140,-.008),(.1010,.1235,.1190));d=smax(d,-(p[...,1]-ed(p)),.004);r=smax(ell(p,(0,.140,-.008),(.1040,.1265,.1225)),np.abs(p[...,1]-ed(p)-.004)-.0035,.002);d=np.minimum(d,r);x=np.abs(p[...,0]);q=np.stack([x,p[...,1],p[...,2]],-1)
        d=np.minimum(d,box(q,(.099,.168,-.010),(.006,.010,.055),.004));d=np.minimum(d,box(p,(0,.210,.092),(.019,.022,.012),.005,rot(-.75)));d=np.minimum(d,box(p,(0,.205,-.112),(.030,.018,.014),.006,rot(.7)))
        d=np.minimum(d,box(q,(.082,.096,-.010),(.013,.030,.024),.011));d=np.minimum(d,cone(q,(.078,.070,.010),(.030,.004,.074),.0036,.0036));d=np.minimum(d,cone(q,(.030,.004,.074),(0,.000,.082),.0052,.0060));return d
    def hpn(q,k):
        r=np.random.default_rng(4);P=q;c=np.ones(k['shape']+(1,))*hexc(CC[0])
        for i,(f,t) in enumerate(((26,.55),(34,.75),(48,1.05))):
            n=np.sin(P[...,0]*f*1.7+i*2+2*np.sin(P[...,1]*f))+np.sin(P[...,2]*f*1.5+i+1.7*np.sin(P[...,0]*f*1.3));c=over(c,(n>t)*1.,CC[i+1])
        x=np.abs(P[...,0]);hard=(x>.0965)&(P[...,1]>.150)|(P[...,2]>.085)&(P[...,1]>.185)&(x<.024)|(P[...,2]<-.108)&(P[...,1]>.18)&(x<.034);ear=(P[...,1]<ed(P)-.004);c=over(c,(hard|ear)*1.,'#20221c');c=over(c,(np.abs(P[...,1]-ed(P)-.004)<.004)*1.,'#2f3226');return np.clip(c*(1-.6*ss(.1,.8,k['ao']))[...,None]*(.86+.22*k['N'][...,1])[...,None],0,1)
    hsolid('helm',hf,(-.13,-.02,-.15),(.13,.285,.14),.0028,3400,hpn,'',tex=256)
    def gf(p):q=(p-V(0,.182,.110))@rot(-.35);d=box(q,(0,0,0),(.078,.026,.016),.014);return smax(d,-ell(p,(0,.140,-.008),(.100,.122,.117)),.002)
    hsolid('gog',gf,(-.10,.13,.04),(.10,.24,.16),.0026,560,lambda q,k:np.clip(over(flat(k['shape'],'#1b1c1a'),((np.abs(q[...,0])<.066)&(k['N'][...,2]>.5)&(np.abs(q[...,1]-.182)<.018))*1.,'#7a5a26')*(1-.5*ss(.1,.8,k['ao']))[...,None],0,1),'gog',kd='gloss',tex=96)
    facemask('mask','#34372c')
    finish('g',{},lk=.60,sk=.42)
if WH=='w': # 住民の女の人。編み物の上着、長いスカートか細いズボン
    chest(SKIN,.25,None,1,1.375);hands(SKIN,(),nail='#e2a898',tris=2200)
    TT=Tor([(.96,.150,.112,.120),(1.02,.142,.108,.112),(1.10,.136,.108,.106),(1.18,.142,.120,.108),(1.265,.156,.142,.112),(1.31,.160,.138,.114),(1.37,.156,.112,.116),(1.42,.134,.082,.116),(1.445,.10,.060,.112)],2.1)
    tt=lambda th:1.412+.030*(1-np.cos(th))/2;F=torsof(4,.55);shell('tee',TT,.965,1.442,lambda y,sd:np.zeros(len(y)),lambda x,y,p:F(x,y),lambda k,th,Y:cloth(k,'#c9c5bc',1,cav=.55,edge=.4,hl='#ffffff',light=(-.4,-1)),(28,44),240,440,w_torso,closed=True,two=.004,off=.008,ytop=tt,fade=(.004,.03));PARTS[-1]['rimonly']=1
    CJ=Tor([(.80,.208,.160,.178),(.90,.196,.146,.164),(1.02,.158,.122,.130),(1.11,.150,.122,.122),(1.19,.158,.142,.124),(1.27,.168,.160,.126),(1.34,.174,.144,.130),(1.40,.172,.112,.128),(1.44,.146,.088,.122),(1.48,.112,.078,.116),(1.500,.094,.074,.108)],2.2)
    OPC=opn(CJ,[.80,1.0,1.2,1.33,1.42,1.5],[.090,.076,.078,.080,.074,.062]);F3=torsof(5,.75);G_='#8a8a90';KK=dict(cav=.68,edge=.40,hl='#d8d8de')
    def knit(k,w,U,V_):t=cloth(k,G_,2,light=(-.4,-1.),**KK);return t*(1-.13*(np.abs(np.sin(U*w))>.72)-.05*(np.sin(V_*2600)>.2))[...,None]
    def cjp(k,th,Y):
        t=knit(k,75,zm(th,2),zm(Y,2));nu=t.shape[1];e=np.minimum(np.arange(nu),nu-1-np.arange(nu))[None]*np.ones(t.shape[:2]);t=over(t,np.exp(-((e-40)/2)**2)*.8,'#45454b');y=zm(Y,2)
        for b in np.arange(.86,1.36,.085):t=over(t,(np.hypot(np.arange(nu)[None]-20,(y-b)/.72*t.shape[0])<9)*1.,'#4a3a2c')
        return over(t,np.exp(-((y-.835)/.0022)**2)*.7,'#45454b')
    shell('body',CJ,.805,1.500,OPC,lambda x,y,p:F3(x,y),cjp,(40,56),380,560,closed=False,two=.007,fade=(.02,.05));PARTS[-1].update(rimonly=5,back=1)
    slv(-.085,LT-.012,prof([-.09,-.03,.03,.10,.20,.27,.34,.42,.475,.505,.54],[.040,.049,.054,.057,.056,.055,.058,.061,.057,.048,.046]),0,lambda k,T,S_,L:knit(k,18,zm(T,2),zm(S_,2)),folds=sleevef(.8),lo=(40,28),amp=.013,nv=300,nu=320,two=.004);[q.update(rimonly=1) for q in PARTS[-2:]]
    band('col',[[(.050,1.452,.086),(.080,1.464,.056),(.094,1.476,.0),(.090,1.488,-.06),(.052,1.496,-.106),(0,1.498,-.114)],[(.058,1.474,.096),(.090,1.486,.062),(.106,1.500,.0),(.098,1.512,-.062),(.056,1.519,-.112),(0,1.521,-.120)],[(.064,1.464,.106),(.098,1.476,.066),(.114,1.488,.0),(.104,1.498,-.068),(.060,1.504,-.120),(0,1.506,-.128)]],80,440,lambda k,U,V_:knit(k,160,zm(U,2),zm(V_,2)*.1),one(1),(6,32),two=.005,disp=lambda U,V_:.003*np.sin(np.pi*V_))
    # 細いズボン
    CF=bagf(61,.55);legs([(.075,.050),(.12,.052),(.20,.056),(.30,.062),(.42,.068),(.52,.069),(.64,.079),(.76,.091),(.86,.097),(.93,.094),(.955,.090)],lambda x,y,p:CF(x,y,p),denim('#3f4a5e',71),y1=.078,lo=(48,26),amp=.010)
    pelvis2(pvplain('#3f4a5e'))
    # 長いスカート
    SK_=Tor([(.26,.262,.225,.255),(.45,.236,.200,.228),(.65,.210,.172,.198),(.82,.190,.146,.168),(.93,.174,.126,.146),(1.0,.158,.114,.126),(1.04,.150,.110,.118)],2.1);nv,nu=260,640;y=np.linspace(1.03,.285,nv)[:,None];th=(np.arange(nu)/nu*2*np.pi)[None];v=(1.03-y)/.745;P=SK_.at(th+0*v,y+0*th);fw=np.sin(th*13+1.0*np.sin(th*3+v*1.2))*.7+np.sin(th*21-v*2)*.3;h=fw*.017*ss(.05,.8,v);n=nrm(P,True);sg=1 if (n*P*V(1,0,1)).sum()>0 else -1;P=P+n*sg*h[...,None]
    def skw(p):
        t=ss(.99,.76,p[...,1])*.98;s=ss(-.11,.11,p[...,0]);kn=ss(.60,.30,p[...,1])*.55;return [(np.full(t.shape,0),1-t),(np.full(t.shape,7),t*s*(1-kn)),(np.full(t.shape,8),t*s*kn),(np.full(t.shape,9),t*(1-s)*(1-kn)),(np.full(t.shape,10),t*(1-s)*kn)]
    patch('skirt',P,lambda k,h=h,v=v,th=th:over(cloth(dict(k,h=h),'#8a8a90',2,cav=.7,edge=.35,hl='#d8d8de',light=(.4,.5)),(zm(np.abs(v+0*th-.955),2)<.004)*.7,'#45454b'),'cloth',skw,True,(22,64),flip=sg<0,disp=h,two=.004);PARTS[-1].update(opt='skirt',rimonly=5)
    # 前掛け
    AP=Tor([(q[0],q[1]+.022,q[2]+.034,q[3]) for q in ((.40,.246,.208,.23),(.65,.214,.176,.198),(.82,.196,.152,.168),(.93,.182,.142,.146),(1.0,.170,.134,.126),(1.05,.168,.134,.118))],2.1);nv,nu=200,240;y=np.linspace(1.045,.45,nv)[:,None];v=(1.045-y)/.595;t_=np.linspace(-1,1,nu)[None]*lerp(1.05,.95,v);P=AP.at(t_,y+0*t_);h=.007*np.sin(t_*9+v*2)*ss(.1,.8,v);n=nrm(P);sg=1 if n[...,2].mean()>0 else -1;P=P+n*sg*h[...,None]
    patch('apron',P,lambda k,h=h,v=v,t_=t_:over(cloth(dict(k,h=h),'#cfc6b2',2,cav=.6,edge=.35,hl='#ffffff',light=(.4,.5)),((np.abs(zm(t_+0*v,2))>.90)|(zm(v+0*t_,2)>.97)|(np.abs(zm(v+0*t_,2)-.30)<.004)&(np.abs(zm(t_+0*v,2))<.55))*.35,'#6f6654'),'cloth',skw,False,(16,18),flip=sg<0,disp=h,two=.003);PARTS[-1]['opt']='apron'
    # 襟巻き
    sp=[(.088*np.sin(a),1.452+.026*(1-np.cos(a))/2-.014*max(0,np.cos(a)),-.026+(.092 if np.cos(a)>0 else .096)*np.cos(a)) for a in np.linspace(0,2*np.pi,16,endpoint=False)]
    ringtube('scarf',sp,.030,.022,lambda k,a,b:cloth(k,lambda P:np.ones(zm(a,2).shape+(1,))*hexc('#8a8a90')*(1-.18*((zm(b,2)*9%1)>.5))[...,None],2,light=(.4,-.9),cav=.75,edge=.4,hl='#d8d8de'),one(1),lo=(40,12),disp=lambda a,b:.0060*np.sin(b*6.283*3+a*6.283*2)+.0035*np.sin(b*6.283*5-a*6.283*5));PARTS[-1]['opt']='scarf'
    shoes('#77685a','#5a4c40','#4a3d33','#cfc9bd',2000);socks('#b9b2a6')
    finish('w',{'body':1,'sleeve':1,'col':1,'leg':2,'pelvis':2,'skirt':2,'tee':3,'shoe':4,'scarf':7,'apron':5})
