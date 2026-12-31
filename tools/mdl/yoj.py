# 用心棒。胸をはだけた牡丹の柄シャツ、和彫り、生成りのスラックス、茶の革靴、金の鎖と腕時計。形は gang.py と ran.py から
from machi import *
SK_='#c2946f'
def shirtart():
    A=Art(900,900);A.poly([(0,0),(900,0),(900,900),(0,900)],'#17131b')
    def all9(f):
        for ox in (-900,0,900):
            for oy in (-900,0,900):f(ox,oy)
    def scroll(ox,oy):
        for x,y,r,a,d in ((90,130,95,0,1),(480,60,80,2,-1),(820,420,100,1,1),(120,560,85,4,-1),(520,800,95,3,1),(700,120,60,5,1),(330,420,70,2.5,-1)):
            t=np.linspace(0,1,50);R=r*(1-t*.82);b=a+d*t*8.;A.line(list(zip(ox+x+R*np.cos(b),oy+y+R*np.sin(b))),9,'#b5832c');A.line(list(zip(ox+x+R*np.cos(b),oy+y+R*np.sin(b))),4,'#efc968')
            for k in (6,14,22):A.dot(ox+x+R[k]*1.17*math.cos(b[k]),oy+y+R[k]*1.17*math.sin(b[k]),10,'#b5832c')
    all9(scroll)
    for x,y,r,a in ((250,60,64,2.4),(420,300,66,.3),(60,350,60,-1.9),(640,300,64,3.6),(860,650,66,.2),(560,560,62,-2.4),(330,790,64,1.2),(90,800,58,3.4)):
        def lf(ox,oy,x=x,y=y,r=r,a=a):
            t=np.linspace(0,1,16);w=np.sin(np.pi*t**.8)*r*.34;c,s=math.cos(a),math.sin(a);P=[(ox+x+(q*2-1)*r*c-W*s,oy+y+(q*2-1)*r*s+W*c) for q,W in zip(t,w)]+[(ox+x+(q*2-1)*r*c+W*s,oy+y+(q*2-1)*r*s-W*c) for q,W in zip(t[::-1],w[::-1])];m=np.array([ox+x,oy+y]);A.poly([tuple(m+(np.array(p)-m)*1.10) for p in P],'#c9962f');A.poly(P,'#28504a');A.line([(ox+x-r*c,oy+y-r*s),(ox+x+r*c,oy+y+r*s)],4,'#c9962f')
        all9(lf)
    for i,(x,y,r) in enumerate(((210,240,150),(690,560,165),(250,650,110),(700,150,95))):all9(lambda ox,oy,i=i,x=x,y=y,r=r:peony(A,ox+x,oy+y,r,seed=i,cols=('#7a1020','#b81e34','#e0566a','#f6c6b8') if i%2==0 else ('#8c5a14','#d08a24','#f0c060','#fbeac0')))
    return np.asarray(A.out(),float)[...,:3]/255
SHA=shirtart()
def plaid(a,b,p=.235):
    N=900;u=np.stack([(-b/p%1)*N,(a/p%1)*N]);return np.stack([map_coordinates(SHA[...,i],u,order=1,mode='wrap') for i in range(3)],-1)
# ---- 和彫り ----
def irezumi(W,H,seed):
    A=Art(W,H);A.poly([(0,0),(W,0),(W,H),(0,H)],'#33405a');r=np.random.default_rng(seed)
    for i in range(5):x,y=r.uniform(0,W),r.uniform(0,H);[A.dot(x+math.cos(a)*34,y+math.sin(a)*20,30,'#3f4a5c') for a in np.linspace(0,6.28,7)[:-1]];A.dot(x,y,26,'#566379')
    for i in range(5):
        y=H*(i+.6)/5;x=W*(.25 if i%2 else .75)
        for ox in (-W,0,W):wave(A,x+ox,y+50,58,1 if i%2 else -1,('#c9cfd2','#6f8ea8','#2f4a68','#1c2c42'))
    for i in range(4):
        y=H*(i+.45)/4;x=W*(.72 if i%2 else .26)
        for ox in (-W,0,W):peony(A,x+ox,y,86,('#6e1c22','#a3323a','#c86a62','#e4b8a4'),'#1c2430',i+seed,'#d9b46a')
    for i in range(12):
        x,y,a=r.uniform(0,W),r.uniform(0,H),r.uniform(0,6);[leaf(A,x+ox,y,26,a,'#a8482e') for ox in (-W,0,W)]
    return np.asarray(A.out(),float)[...,:3]/255
IA,IB,IC=irezumi(560,860,1),irezumi(560,860,7),irezumi(760,560,12)
def inkon(t,im,u,v,m,k=.93):
    H,W=im.shape[:2];q=np.stack([np.clip(v,0,1)*(H-1),(u%1)*(W-1)]);c=np.stack([map_coordinates(im[...,i],q,order=1,mode='nearest') for i in range(3)],-1);return t+(c*np.clip(t*1.15+.30,0,1)-t)*(m*k)[...,None]
def armtat(t,T,S_,L):e=.452+.006*np.abs(((T*7/np.pi)%2)-1);return inkon(t,IA if L else IB,T/(2*np.pi),(S_-.06)/.40,1-ss(e-.0008,e+.0008,S_))
def neckchest(t,P,T):
    X,Y=P[...,0],P[...,1];ax=np.abs(X);e=.040+.55*np.maximum(1.30-Y,0)+.012*np.sin(Y*60);m=ss(e-.001,e+.001,ax)*(1-ss(1.438,1.440,Y+.10*np.maximum(.09-ax,0)));return inkon(t,IC,X/.38+.5,(1.45-Y)/.28,m)
s=src('gang.py',"SKIN='#b28163'","# スニーカー")
i,j=s.index('def armtat('),s.index('def handtat(');s=s[:i]+s[j:];i,j=s.index('def neckchest('),s.index('chest(SKIN,1.25');s=s[:i]+s[j:];i,j=s.index('# 白いタンクトップ'),s.index('# チェックのシャツ');TKS=s[i:s.index('def tkf')];s=s[:i]+TKS+s[j:]
i,j=s.index('def plaid('),s.index("FT=dict(");s=s[:i]+s[j:]
s=swap(s,[("SKIN='#b28163'","SKIN=SK_"),("PANT='#a78f6c'","PANT='#cfc5b2'"),("hands(SKIN,((1,1),(3,0)),draw=handtat,nail='#d3a487')","hands(SKIN,((0,1),(3,1)),nail='#d9b094')"),("FT=dict(cav=.62,edge=.25,hl='#8a8790')","FT=dict(cav=.52,edge=.55,hl='#d8c4b0',sheen=.7)"),
 ("[.122,.116,.108,.100,.088,.070]","[.040,.034,.050,.092,.094,.072]"),("hl='#d9c7a2',warm=1.","hl='#ffffff',warm=.6"),("'#5f4e37'","'#8b7f6a'"),("'#4d3f2c'","'#7a6e58'"),("beltp('#1c1512','#7a6650')","beltp('#4a2a1a','#a87a50')"),
 ("(1.05,.190,.148,.150),(1.15,.194,.152,.152),(1.25,.198,.156,.154),(1.34,.210,.154,.154),(1.41,.214,.134,.146)","(1.05,.196,.152,.154),(1.15,.200,.156,.158),(1.25,.206,.160,.160),(1.34,.217,.157,.159),(1.41,.219,.136,.149)")])
i=s.index('chest(SKIN,1.25');s=s[:i]+'chest(SKIN,1.35,neckchest,2,1.02'+s[s.index(')',i+5) if 0 else s.index(',2',i)+2 if ',2' in s[i:i+40] else s.index(')',i):]
s=swap(s,[(s[s.index('legs([(.040,.106)'):s.index('],lambda x,y,p:CF(x,y,p),chp')],"legs([(.040,.092),(.085,.092),(.13,.091),(.17,.089),(.22,.088),(.33,.090),(.48,.095),(.62,.102),(.74,.108),(.85,.107),(.93,.097),(.955,.091)")])
i,j=s.index('def bkl(') if 'def bkl(' in s else s.index('def bkl'),s.index("solid('buckle'")
s=s[:i]+"""def bkl(p):q=p-V(0,1.026,.122);d=ell(q,(0,0,0),(.040,.027,.010));r=np.hypot(q[...,0]/.040,q[...,1]/.027);return d-.0012*(np.abs(r-.82)<.06)
def bklp(k):
    q=k['P']-V(0,1.026,.122);r=np.hypot(q[...,0]/.040,q[...,1]/.027);t=flat(k['shape'],GOLD);t=over(t,((r>.70)&(r<.76)|(r>.90))*.8,'#5b3b12');G_=glyphs('夜',BOKU,160,pad=6);return tint(t,G_,.5+q[...,0]/.034,.5-q[...,1]/.034,'#4a2c0c')
"""+s[j:]
exec(s)
PARTS[:]=[q for q in PARTS if q['name'] not in ('tank','scarf','tri','scT0','scT1','flag','medal','chain2')]
L=src('ran.py','# 白いエナメルの短靴','# 耳：輪を2つと');L=swap(L,[("flat(k['shape'],'#e6e3dc')","flat(k['shape'],'#5a2f1c')"),("'#77727a'","'#2c150c'"),("'#d9d6d0'","'#2a2622'")]);exec(L)
# 腕時計（左）。金の帯と文字盤
def watch():
    s=np.linspace(LT-.040,LT-.018,24);c=armc(s);P=limbloft(c,s,np.full(24,.0345)+.0016*np.sin(np.linspace(0,np.pi,24))**.5,np.full(24,.0325)+.0016*np.sin(np.linspace(0,np.pi,24))**.5,160)
    def wp(k):y,x=np.mgrid[:24,:160];t=np.ones((24,160,1))*hexc(GOLD);t=over(t,((x%8)<1.6)*.8,'#6b4413');return over(t,((np.abs(y-8)<.8)|(np.abs(y-16)<.8))*.7,'#7a4d14')
    patch('watch',P,wp,'metal',w_arm(True),True,(5,26),False,disp=np.zeros((24,160)));m=armc(np.array([LT-.029]))[0];n=V(1,.12,.25);n/=np.linalg.norm(n);u=np.cross([0,1,0],n);u/=np.linalg.norm(u);R=np.stack([u,np.cross(n,u),n],1);o=m+n*.0355;add_mesh('dial',*join([orient(torus(o,n,.0165,.0030,20,6)),orient(ball(o,.0160,18,6,(1,1,.16),R))]),'#f0dfb0',w_arm(True))
watch()
add_mesh('raw_ear',*orient(torus(KP((.0745,.058,-.005)),(1,0,.15),.0075,.0020,16,6)),GOLD,HEAD)
widen(PARTS,1.07)
if __name__=='__main__':import export;export.export('yoj',PARTS,fit=True,keep=('hand','buckle','flannel'))
