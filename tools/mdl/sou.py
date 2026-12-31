# 特攻服の総長。白い長ランに紫と金の刺しゅう、さらし、白いボンタン、黒い靴、鉢巻き。形は ran.py から
from machi import *
WH='#dcd8d2';PU='#43217a';LN='#8d8798'
s=src('ran.py',"SKIN='#dfb898'","# 耳：輪を2つと")
s=swap(s,[("GB='#1d1d24';RED='#9c1626';CR=dict(cav=.55,edge=.35,hl='#5a5d70',sheen=.35)","GB=WH;RED=PU;CR=dict(cav=.60,edge=.45,hl='#ffffff',warm=.15)"),("hl='#e8707a'","hl='#a583e0'"),("'#3c060e'","'#170a30'"),("'#7d1420'","'#d9a441'"),("'#e8b84e'","PU"),("'黄昏上等'","'夜露死苦'"),
 ("'#0b0b0f'","LN"),("'#1f1f27'","WH"),(".008,.0075,.7)",".009,.0014,.7)"),("LGF=dict(cav=.62,edge=.35,hl='#565a6c',sheen=.25)","LGF=dict(cav=.62,edge=.45,hl='#ffffff',warm=.15)"),("beltp('#e3e1dc','#ffffff')","beltp(PU,'#d9a441')"),
 ("flat(k['shape'],'#e6e3dc')","flat(k['shape'],'#1b1a22')"),("'#77727a'","'#55536a'"),
 (",wrap=lambda t,q,n:over(t,((q[...,1]>-.103)&~((q[...,2]>.034)&(q[...,1]<-.045)))*1.,np.clip(hexc('#d9d4c8')*(1-.42*np.exp(-((((q[...,1]*1.+q[...,2]*.45)/.0125)%1-.5)/.10)**2))[...,None],0,1))",""),
 ("hands(SKIN,((1,0),)","hands(SKIN,((1,1),(3,0))"),("metal=SIL,nail","metal=GOLD,nail")])
i,j=s.index("AB=emb("),s.index("slv(-.085,LT-.036")
SL=[vert(c,190,PU,'#d9a441') for c in ('天上天下','路地裏連合')]
CH=[vert(c,190,'#c9962f','#3a1c6a') for c in ('総長','夕闇連合')]
s=s[:i]+'''def slp(k,T,S_,L):
    s=2;t=cloth(k,GB,s,light=(-.45,1.),**CR);T2,s2=zm(T,s),zm(S_,s);t=over(t,np.exp(-((T2-3.25)/.012)**2)*.7,LN);g=SL[0 if L else 1];H=.30;W=H*g[1].shape[1]/g[1].shape[0];return put(t,g,.5+(-(T2-4.85) if 1 else 0)*.088/W,(s2-.075)/H)
'''+s[j:]
a="    P=zm(k['P'],s);q=(P[...,2]>0)*(P[...,0]>0)";assert a in s
s=s.replace(a,'''    P=zm(k['P'],s)
    for sd,g,H in ((1,CH[0],.080),(-1,CH[1],.150)):W=H*g[1].shape[1]/g[1].shape[0];b=put(t,g,.5+(P[...,0]-sd*.171)/W,(1.372-y)/H);t=np.where(((P[...,2]>0)&(P[...,0]*sd>0))[...,None],b,t)
    q=0*(P[...,2]>0)*(P[...,0]>0)''')
exec(s)
PARTS[:]=[q for q in PARTS if q['name'] not in ('wchain','pring')]
# 鉢巻き。形はギャングのバンダナの帯から
h=src('gang.py','# 頭のバンダナ','# 金の輪の耳飾り')
h=swap(h,[('lerp(.1310,.0930,b)+.004*np.sin(th*3)','lerp(.1430,.1020,b)+.002*np.sin(th*3)'),('lerp(.1880,.1450,b)','lerp(.1700,.1290,b)'),("lambda P:bandana_col(WINE,'#efe7dc',X2+.02,V2*.066+.050,V2*.062)","lambda P:hmc(X2,V2)"),("hl='#c5525a'","hl='#ffffff'"),
 ("t=bandana_col(WINE,'#efe7dc',P[...,0]+.3,P[...,1]+.21)","t=np.ones(P.shape[:2]+(1,))*hexc('#d8d4ce')"),("lambda P:bandana_col(WINE,'#efe7dc',a,b,np.minimum(np.minimum(a,.05-a),.17-b)+.002)","lambda P:over(np.ones(a.shape+(1,))*hexc('#d8d4ce'),((b>.150)&(b<.156)|(b>.160)&(b<.163))*1.,PU)"),
 ("(1,.125,.4),(-1,.098,-.2)","(1,.205,.4),(-1,.170,-.2)")])
HM=glyphs('夕闇',BOKU,220,pad=10);HK=[HM[:,:HM.shape[1]//2],HM[:,HM.shape[1]//2:]]
def hmc(X,V_):
    c=np.ones(X.shape+(1,))*hexc('#dedad4');c=over(c,((np.abs(V_-.07)<.02)|(np.abs(V_-.93)<.02))*1.,PU);d=np.hypot(X,(V_-.5)*.027);c=over(c,1-ss(.0100,.0106,d),'#b3182a')
    for g,x in zip(HK,(-.030,.030)):H=.021;W=H*g.shape[1]/g.shape[0];c=tint(c,g,.5+(X-x)/W,.5-(V_-.5)*.027/H,'#1a1622')
    return c
exec(h)
M=[]
for sd in (1,-1):M+=[orient(torus(KP((sd*.0735,.060,-.006)),(1,0,.15),.0085,.0018,16,6))]
add_mesh('raw_ear',*join(M),GOLD,HEAD)
def coattex():
    H,W=560,1400;A=Art(W//2*1,H//2);K_=1.
    A=Art(1400,560)
    for i in range(5):A.poly(list(zip(np.linspace(0,1400,160),300+i*42+26*np.sin(np.linspace(0,1400,160)/1400*(13+3*i)+i*1.7)+0*np.linspace(0,1,160)))+[(1400,570),(0,570)],['#cbb8e6','#9a78cc','#6b45a6','#43217a','#2a1254'][i])
    for i,x in enumerate(np.linspace(40,1360,11)):wave(A,x,440+30*math.sin(i*2.1),46+12*math.sin(i*1.3),1 if i%2 else -1,('#f3e7c8','#d9a441','#6b45a6','#2a1254'))
    swell(A,-10,1410,500,70,3,('#f3e7c8','#43217a','#2a1254','#d9a441'));r=np.random.default_rng(4)
    for i in range(90):y=520*r.uniform(0,1)**.6;petal(A,r.uniform(0,1400),y,r.uniform(6,13),r.uniform(0,6.28),['#e58aa6','#c9557e','#d9a441'][i%3])
    c,a=stitch(A.out(),.6,1.6);U,V_=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H));t=np.ones((H,W,1))*hexc(WH);f=np.sin(U*47+V_*2)*.5+np.sin(U*29-V_*3)*.5;t=over(t,ss(-.1,-.9,f)*ss(.02,.5,V_)*.45,'#8f88a6');t=t+(c-t)*(a*.98)[...,None];t=t*(1+.10*np.clip(f,-1,1)*ss(.02,.5,V_))[...,None]
    t=over(t,(V_>.985)*1.,'#b98a2f');t=over(t,np.minimum(np.abs(U-.5)*W<3,V_<.30)*.8,LN);t=over(t,(np.minimum(U,1-U)*W<6)*1.,'#b98a2f');b=lin(U*.94,V_*.655)*(1+.10*np.clip(f,-1,1)*ss(.02,.5,V_))[...,None]*(.80+.20*V_)[...,None]
    o=np.concatenate([t,b],0);o=np.concatenate([np.clip(o,0,1),np.ones(o.shape[:2]+(1,))],-1);Image.fromarray((o*255+.5).astype('u1')).resize((1024,1024),Image.LANCZOS).save('out/sou-coat.png')
widen(PARTS,1.06)
if __name__=='__main__':import export;coattex();export.export('sou',PARTS,fit=True,keep=('hand','gakuran','shoe'))
