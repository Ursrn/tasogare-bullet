# スケーター。大きいパーカーに落書きの柄、だぶだぶのデニム、ニット帽、首のヘッドホン、背中の板。形は npc/npc.py の h から
from machi import *
town(globals())
SKIN='#e2bda4';MI='#5fb7a4';INK='#17202a';PK='#e8688a';YL='#f2c94a'
def spray(W,H,fn):A=Art(W,H);fn(A);return np.asarray(A.out(),float)/255
def backart(A):
    # 夕日、ビル、板に乗る骸骨の影
    A.dot(500,470,400,PK);A.dot(500,470,372,YL)
    for i in range(6):y=560+i*52;A.poly([(90,y),(910,y),(910,y+10+i*5),(90,y+10+i*5)],PK)
    r=np.random.default_rng(3);x=120
    while x<880:w=int(r.uniform(40,84));h=r.uniform(90,260)*(1-.5*abs(x-500)/400);A.poly([(x,700),(x,700-h),(x+w,700-h),(x+w,700)],INK);[A.poly([(x+a,700-h+b),(x+a+9,700-h+b),(x+a+9,700-h+b+13),(x+a,700-h+b+13)],YL) for a in range(8,w-12,18) for b in range(16,int(h)-20,28) if r.random()<.6];x+=w+4
    # 骸骨の顔
    A.dot(500,400,176,INK,166);A.dot(500,400,158,'#f3efe4',148);A.poly([(412,470),(588,470),(574,590),(426,590)],INK);A.poly([(428,468),(572,468),(560,574),(440,574)],'#f3efe4')
    for s in (1,-1):A.dot(500+s*66,410,48,INK,54);A.dot(500+s*66,404,16,PK)
    A.poly([(500,452),(482,492),(518,492)],INK)
    for i in range(5):A.line([(452+i*24,520),(452+i*24,572)],7,INK)
    A.line([(440,520),(560,520)],7,INK);A.poly([(318,350),(330,270),(400,215),(500,196),(600,215),(670,270),(682,350)],INK);A.poly([(332,340),(344,278),(410,230),(500,212),(590,230),(656,278),(668,340)],MI)
    A.poly([(310,340),(690,340),(690,372),(310,372)],INK);A.poly([(320,346),(680,346),(680,366),(320,366)],'#f3efe4')
    # 板
    A.poly([(180,720),(230,768),(770,768),(820,720),(842,734),(784,800),(216,800),(158,734)],INK);[A.dot(x,824,30,INK) or A.dot(x,824,17,YL) for x in (290,710)]
BA=spray(1000,1000,backart);BA=(BA[...,:3],BA[...,3])
WD=emb(glyphs('NIGHT WIND',PIRATA,190,pad=26),'#f3efe4',INK,9,2.);FW=emb(glyphs('夜風',BOKU,220,pad=26),PK,INK,10,2.)
s=src('npc/npc.py',"    chest(SKIN,.9,None,1,1.36)","    finish('h'")
s='\n'.join(l[4:] if l.startswith('    ') else l for l in s.split('\n'))
i,j=s.index('def hp(k,th,Y):'),s.index("shell('body',HD")
s=s[:i]+'''def hp(k,th,Y):
    s=3;t=cloth(k,G_,s,light=(-.4,-1.),**HK);T,y,P=zm(th,s),zm(Y,s),zm(k['P'],s);x=P[...,0];f=(P[...,2]>0)*1.
    d=psdf(np.abs(x),y,[(-.01,1.150),(.080,1.150),(.150,1.060),(.150,.975),(-.01,.975)]);t=over(t,f*np.exp(-(d/.0016)**2)*.85,'#1f5a52');t=over(t,f*np.exp(-((d+.007)/.0010)**2)*.5,'#2a6e64');t=over(t,f*ss(.012,.0,np.abs(d-.003))*(d>0)*.25,'#1f5a52')
    for a in (1.571,4.712):t=over(t,np.exp(-((T-a)/.008)**2)*.6,'#1f5a52')
    S=.300;t=put(t,BA,.5+(T-np.pi)*.185/S,.5-(y-1.215)/S);W=.250;t=put(t,WD,.5+(T-np.pi)*.185/W,.5-(y-1.400)/(W*WD[1].shape[0]/WD[1].shape[1]))
    W=.105;b=put(t,FW,.5+(x+.075)/W,.5-(y-1.225)/(W*FW[1].shape[0]/FW[1].shape[1]));return np.where((f>0)[...,None],b,t)
'''+s[j:]
i=s.index("_hd=BASE['hood']");j=s.index("band('hcol'");s=s[:i]+'pass\n'+s[j:]
s=swap(s,[("G_='#8a8a90';HK=dict(cav=.66,edge=.35,hl='#d0d0d8')","G_=MI;HK=dict(cav=.60,edge=.40,hl='#c4f0e4')"),("'#74747b'","INK"),("'#45454b'","'#1f5a52'"),("hl='#d0d0d8'","hl='#c4f0e4'"),(",opt='down'",""),("PARTS[-1]['opt']='down'","pass"),("denim('#35445f')","cargo"),("pvplain('#35445f')","pvplain('#6f8cba')"),("shoes('#e4e2dc','#c8c5bd','#b9b6ae')","shoes('#f0ede6',PK,INK)"),("'#dedad0'","YL"),("nail='#d8b09a'","nail='#5fb7a4'")])
s=s[:s.index("chain('chain'")]
s=s.replace("lambda k,T,S_,L:over(cloth(k,G_,2,light=(-.45,1.),**HK),np.exp(-((zm(T,2)-3.25)/.012)**2)*.6,'#1f5a52')","slpt")
def slpt(k,T,S_,L):
    t=cloth(k,G_,2,light=(-.45,1.),**HK);T2,s2=zm(T,2),zm(S_,2);t=over(t,np.exp(-((T2-3.25)/.012)**2)*.6,'#1f5a52')
    for a,b,c in ((.170,.196,INK),(.204,.230,'#f3efe4'),(.238,.264,PK)):t=t+(cloth(k,c,2,light=(-.45,1.),cav=.6,edge=.4,hl='#ffffff')-t)*(ss(a-.0006,a+.0006,s2)*(1-ss(b-.0006,b+.0006,s2)))[...,None]
    return t
_dn=denim('#6f8cba',21)
def cargo(k,T,y,L):
    t=_dn(k,T,y,L);T2,y2=zm(T,2),zm(y,2);x=np.angle(np.exp(1j*T2))*.085
    # ひざの当て布。格子と花
    for yy,xx,w,h,c in ((.56,.004,.040,.052,PK),(.33,-.030,.030,.034,YL)) if L else ((.60,-.006,.036,.040,YL),(.40,.020,.040,.048,MI)):
        d=np.maximum(np.abs(x-xx)-w,np.abs(y2-yy)-h);m=ss(.0008,-.0008,d);b=np.ones(t.shape)*hexc(c);b=over(b,((((x/.016)%1)<.5)^(((y2/.016)%1)<.5))*.75,INK if c!=INK else PK);t=t+(b*(.55+.75*t.mean(-1,keepdims=True)/.6)-t)*(m*.95)[...,None];t=over(t,(np.abs(d+.004)<.0009)*((((x+y2)*260)%1)>.4)*.9,'#f3efe4')
    return t
assert 'lambda x,y,p:F(x,y),hp' in s;s=s.replace('lambda x,y,p:F(x,y),hp','lambda x,y,p:F(x,y,p),hp')
exec(s)
beanie('bean');q=PARTS[-1];q.pop('opt');b0=q['paint'];q['tris']=2200;q['tex']=288
def bp(k):
    t=b0(k);P=(k['P']-V(0,_h,.012))/1.14;y=P[...,1]-.128-.030*ss(-.05,.09,P[...,2]);l=t/.52*1.;c=np.where((y<.022)[...,None],hexc(INK),hexc('#2b3440'));r=np.clip(c*l*1.15,0,1);x=P[...,0];d=np.maximum(np.abs(x+.000)-.021,np.abs(y+.001)-.013);r=over(r,(d<0)*(P[...,2]>0)*1.,YL);g=glyphs('YORU',PIRATA,90,pad=4);m=(P[...,2]>0);z=tint(r,g,.5+x/.036,.5-(y+.001)/.017,INK);return np.where(m[...,None],z,r)
q['paint']=bp
# 首に掛けたヘッドホン
HC=V(0,1.462,.0)
def hpf(p):
    x=np.abs(p[...,0]);q=np.stack([x,p[...,1],p[...,2]],-1);c=V(.098,1.478,.118);n=V(.42,.22,.88);n/=np.linalg.norm(n);u=q-c;h=u@n;r=np.linalg.norm(u-h[...,None]*n,axis=-1);d=smax(r-.047,np.abs(h)-.014,.006);d=np.minimum(d,smax(np.abs(r-.030)-.013,np.abs(h+.019)-.010,.006));d=np.minimum(d,smax(r-.027,np.abs(h-.015)-.004,.003))
    a=np.arctan2(x,-p[...,2]-.0+.02);R=np.hypot(x/.150,(p[...,2]-.0+.0)/.150)
    pts=[V(.128,1.484,.095),V(.166,1.496,.020),V(.150,1.510,-.060),V(.080,1.512,-.140),V(0,1.520,-.162)]
    for i in range(4):d=np.minimum(d,cone(q,pts[i],pts[i+1],0.0105,.0105))
    return d
def hpp(k):
    p=k['P'];q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);n=V(.42,.22,.88);n/=np.linalg.norm(n);u=q-V(.098,1.478,.118);h=u@n;r=np.linalg.norm(u-h[...,None]*n,axis=-1);t=flat(k['shape'],'#f0ede6');near=r<.056;t=over(t,near*(h<-.010)*1.,INK);t=over(t,near*(h>.012)*(r<.032)*1.,PK);t=over(t,near*(h>.012)*(np.abs(r-.017)<.002)*1.,'#ffffff');t=over(t,near*(np.abs(h)<.0025)*(r>.036)*1.,PK);return np.clip(t*(1-.55*ss(.1,.8,k['ao']))[...,None]*(.88+.18*k['N'][...,1])[...,None],0,1)
solid('hphone',hpf,(-.175,1.38,-.185),(.175,1.54,.150),.0020,3400,hpp,'gloss',one(1),400)
# 背中に斜めに掛けた板。絵の面を外へ向ける
BC=V(0,1.205,-.262);_a=.62;BR=np.stack([V(math.cos(_a),math.sin(_a),0),V(-math.sin(_a),math.cos(_a),0),V(0,0,1)],1)
def bd(p):
    q=(p-BC)@BR;x,y,z=q[...,0],q[...,1],q[...,2];L=.385;ay=np.maximum(np.abs(y)-(L-.105),0);o=np.hypot(np.maximum(np.abs(x)*1.,0),ay)-.105;zz=z-.75*np.maximum(np.abs(y)-.255,0)**1.35*2.2-1.1*x*x;return o,zz,q
def boardf(p):
    o,zz,q=bd(p);d=smax(o,np.abs(zz)-.0068,.003)
    for s in (1,-1):
        c=q-V(0,s*.205,0);d=np.minimum(d,box(c,(0,0,-.018),(.026,.036,.014),.005));d=np.minimum(d,cone(c,(-.070,0,-.038),(.070,0,-.038),.0095,.0095))
        for sx in (1,-1):h=c-V(sx*.082,0,-.040);r=np.hypot(h[...,1],h[...,2]);d=np.minimum(d,smax(r-.0265,np.abs(h[...,0])-.0175,.006))
    return d
def boardart(A):
    A.poly([(0,0),(420,0),(420,1540),(0,1540)],PK)
    for i in range(16):A.poly([(0,i*120-200),(420,i*120-60),(420,i*120),(0,i*120-140)],'#f08aa4')
    A.dot(210,520,190,INK);A.dot(210,520,172,YL);wave(A,80,760,90,1,('#f3efe4',MI,'#2a7a70',INK));wave(A,330,800,80,-1,('#f3efe4',MI,'#2a7a70',INK));A.poly([(0,820),(420,820),(420,1540),(0,1540)],MI)
    for i in range(6):swell(A,-10,430,860+i*110,60,i,('#f3efe4','#2a7a70',INK,MI))
    for x,y,r,a in ((90,200,40,.4),(330,140,34,2),(250,300,30,4),(60,1300,38,1),(330,1240,40,3)):petal(A,x,y,r,a,'#f3efe4')
BD=spray(420,1540,boardart)[...,:3];BT=glyphs('夕闇',BOKU,300,vert=True,pad=20)
def boardp(k):
    o,zz,q=bd(k['P']);x,y,z=q[...,0],q[...,1],q[...,2];t=flat(k['shape'],'#23252b');u=np.stack([np.clip(.5-y/.77,0,1)*1539,np.clip(.5-x/.21,0,1)*419]);c=np.stack([map_coordinates(BD[...,i],u,order=1,mode='nearest') for i in range(3)],-1);face=(o<.002)*(np.abs(zz)<.010);H=.30;W=H*BT.shape[1]/BT.shape[0];c=tint(c,BT,.5-x/W,.5-(y-.0)/H,'#f3efe4');t=over(t,face*1.,'#c99a62');t=np.where((face*(zz<-.004)>0)[...,None],c,t);tr=(~(face>0));w=tr*(np.abs(np.abs(x)-.082)<.020);t=over(t,tr*1.,'#9aa0ae');t=over(t,w*1.,'#f3efe4');h=np.hypot(np.abs(y)-.205,z+.040);t=over(t,w*(h<.012)*1.,'#4a4d58');return np.clip(t*(1-.45*ss(.1,.8,k['ao']))[...,None],0,1)
solid('board',boardf,tuple(BC-V(.33,.42,.10)),tuple(BC+V(.33,.42,.13)),.0030,3000,boardp,'gloss',one(1),420)
# 板を掛けるひも。右の肩から左の脇へ
def strap():
    HD_=Tor([(.86,.178,.137,.150),(.93,.196,.152,.163),(1.02,.204,.158,.166),(1.15,.206,.162,.162),(1.28,.208,.166,.160),(1.36,.214,.158,.156),(1.42,.208,.134,.146),(1.46,.172,.106,.132),(1.49,.120,.090,.122),(1.505,.100,.082,.112)])
    pts=[(-.150,1.42,-.135),(-.160,1.488,-.040),(-.158,1.455,.075)];
    for t in np.linspace(.12,1,7):x=lerp(-.156,.196,t);y=lerp(1.45,1.10,t);pts.append((x,y,float(HD_.z(np.array(min(abs(x),.19)),np.array(min(y,1.44)),.012))*(1-.75*ss(.75,1.,t))))
    pts+=[(.200,1.06,-.06),(.150,1.03,-.160)]
    ribbon('strap',pts,np.full(200,.030),lambda k:tone(over(flat(k['shape'],INK),((np.arange(k['shape'][1])[None]/k['shape'][1]-.5)**2<.010)*np.ones(k['shape']),PK),k['h'],k['sc'],cav=.4,edge=.3),lambda q:V(q[0]*1.2,.5 if q[1]>1.44 else .0,q[2]+.02),one(1),n=200,m=24,lo=(34,3),kd='cloth')
strap()
M=[]
for sd in (1,-1):M+=[orient(torus(KP((sd*.0735,.060,-.006)),(1,0,.15),.0070,.0015,14,6))]
add_mesh('raw_ear',*join(M),SIL,HEAD)
widen(PARTS,1.075)
if __name__=='__main__':import export;[q.pop('opt',0) for q in PARTS];export.export('skt',PARTS,fit=True,keep=('hand','body','raw_beanbean'))
