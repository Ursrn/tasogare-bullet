# 今あるスキンの色と飾り。仮面、フード、柄は「base」と同じで、色はゲームの Skin.c と同じ決まりで置きかえる
# 使い方: python skins.py k_snow   → out/<id>.png（体の絵）、<id>-c.png（上着）、x_<id>.*（飾り）
import sys
import kit
from sk import *
def T_(r,g,a,m,p,add=None):return dict(ramp=r.split(),glow=g,acc=a,mark=m,plate=p,add=add)
S=dict(
 k_snow=T_('3c4658 b9c4d6 e2e8f2 ffffff','ffb84a','ffb84a','2a3a5c','f4f7fc'),
 k_guren=T_('1c0808 7a1420 b83020 ffc890','ff8a1a','ffd040','ffd84a','3a0c12','horn'),
 k_sakura=T_('4a2a44 d87a9e f4b4c8 fff4f6','ff5a9a','7ac08a','e03a74','fff0f4','flower'),
 k_neko=T_('08060e 1c1628 3a2c54 b89af0','b45aff','ffd040','b88aff','120e1c','cat'),
 k_kikou=T_('10181c 2c5a58 b0843a ffe2a0','4affd0','ffb020','4affd0','8a6424','gear'),
 k_ou=T_('140820 3a1a5c c08a24 ffe9b0','ffb020','ff3f68','ffc840','24103c','crown'),
 k_veil=T_('08080c 1c1c26 3a3440 e8c8a0','e8c078','b03048','e8c078','141418'),
 k_line=T_('2a4a6a 9ab8d0 e8e4dc ffffff','40a8e8','2a6ab0','1c3a6a','f0ece4'),
 k_term=T_('0a1024 18264a 3a5a90 c8f4ff','48dcf0','48dcf0','f0f4ff','c2cad8'))
S.update( # 色違い。形は元の衣装と同じ
 c_snow=T_('05060a 1c1f29 363b48 98a0b0','ff5a4a','ff5a4a','ff6a5a','14161d'),
 c_guren=T_('06101e 123a7a 2080c8 b8f0ff','30c8ff','9af0ff','8af0ff','0a1c3c','horn'),
 c_sakura=T_('241a4a 8f7ce0 b4a6ee f6f2ff','8a5aff','9ac45a','5a3ad0','f4f0ff','flower'),
 c_neko=T_('5a4840 c4b4a6 eee2d4 ffffff','ff7a5a','ffb820','e8704a','faf6f0','cat'),
 c_kikou=T_('180a10 8c2a42 b4bcc8 f4f8ff','ff5a7a','e0e6f0','ff5a7a','8a92a0','gear'),
 c_ou=T_('081a30 2a6ea4 d4dce8 ffffff','8ae8ff','ffc850','f0f8ff','143a5c','crown'),
 c_kin=T_('2a1a04 d2920f e8b83c fff2b8','ffd040','16131a','fff4c8','1a1408','crown'),
 c_makie=T_('0a070a 1c1318 c8902c ffe8a8','ff5030','c82a1c','ffc84a','8a1a14','gear'))
S['c_sakura']['pet']=('#dccfff','#8a5aff','#f8f4ff');GOLD=lambda k:'#'+''.join('%02x'%min(255,int(c*255*1.13)) for c in raw_(k['ramp'][2]))
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srg=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
def look(k):
    R=[lin(raw_(c)) for c in k['ramp']];st=[.04,.28,.58,.97];g,ac,mk,pl=(raw_(k[n]) for n in('glow','acc','mark','plate'))
    def f(c,part):
        m=c.max();sat=(m-c.min())/max(m,1e-6);cy=sat>.45 and c[2]>=c[1]>c[0] and m>.55;og=sat>.55 and c[0]>c[1]>c[2] and m>.6
        if cy:return g*min(1,m/.96)
        if og:return ac*min(1,m/.94)
        if part=='mask':
            if m>.95:return mk
            v=c[0]*255/52;return np.clip(pl*np.clip(v,.35,1.25),0,1) if v<2 else lerp(pl,np.ones(3),.5)
        if part=='tee' and k.get('tee'):m=min(m,.95)*.30
        m=min(1,m+k.get('lift',0)*(m<.5));i=0
        while i<2 and m>st[i+1]:i+=1
        t=np.clip((m-st[i])/(st[i+1]-st[i]),0,1);return srg(R[i]+(R[i+1]-R[i])*t)
    return f
ab=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
hp=lambda x,y,z:V(x*.88,1.688+.966*y,z*.81) # もとの頭の部品の位置を、新しいフードの位置へ
def horned(k):
    c=raw_(k['ramp'][3]);a=raw_(k['acc'])
    pts=[V(.056,1.800,.040),V(.086,1.858,.052),V(.108,1.915,.054),V(.114,1.968,.038),V(.106,2.012,.012)];rr=[.0235,.0205,.0155,.0095,.0012]
    def f(q):
        q=ab(q);d=9
        for i in range(4):e=cone(q,pts[i],pts[i+1],rr[i],rr[i+1]);d=e if i==0 else smin(d,e,.005)
        return d-.0011*np.sin(q[...,1]*330+q[...,0]*90)*(q[...,1]<1.965)
    def pa(kk):
        q=ab(kk['P']);y=q[...,1];n=kk['N'];t=lerp(c*.62,c,ss(1.80,1.88,y)[...,None]);t=lerp(t,a,ss(1.905,1.945,y)[...,None]);t=t*(.74+.34*ss(-.5,.7,n[...,1]+n[...,2]*.5))[...,None];t=over(t,ss(.86,.98,np.sin(y*330+q[...,0]*90+3.14))*(y<1.965)*.45,c*.35);return np.clip(over(t,ss(.55,.75,n[...,2]*.7+n[...,1]*.6)*.35,np.ones(3)),0,1)
    xs('horn',f,(-.145,1.77,-.02),(.145,2.03,.09),.0026,1500,pa,'gloss',head='low',tex=224)
    def sp(q):
        q=ab(q);d=smin(cone(q,(.222,1.446,-.004),(.262,1.476,-.004),.040,.030),cone(q,(.262,1.476,-.004),(.318,1.505,-.004),.028,.0015),.006);u=(q-V(.235,1.456,-.004))@V(.8,.6,0);r=np.linalg.norm(np.cross(q-V(.235,1.456,-.004),V(.8,.6,0)),axis=-1);return np.minimum(d,np.hypot(np.maximum(np.abs(u)-.004,0),r-.040)-.006)
    def sa(kk):
        q=ab(kk['P']);u=(q-V(.235,1.456,-.004))@V(.8,.6,0);t=metal('#'+k['acc'],spec=.7)(kk);return over(t,(u<.012)*1.,raw_(k['ramp'][1])*.8)
    for sd in(1,-1):xs('spike%d'%sd,lambda q,sd=sd:np.where(q[...,0]*sd>0,sp(q),.2),(.18,1.39,-.06) if sd>0 else (-.33,1.39,-.06),(.33,1.53,.05) if sd>0 else (-.18,1.53,.05),.0026,420,sa,'metal',wt=SHO(sd),tex=128,head=False)
def flowers(k):
    p1,p2_,p3_=k.get('pet',('#ffc4d8','#ff5c94','#fff4f7'))
    F_=[(hp(.112,.132,.084)+V(.004,.004,.012),1.25,.2),(hp(.138,.068,.072)+V(.0,0,.012),.88,.9),(hp(.072,.178,.095)+V(0,.004,.012),.62,1.3)]
    def fr(q,c,r0,a0):
        R=rot(0,.35,0)@rot(-.12,0,0);return ((q-c)@R)/r0
    def fl(q):
        d=9
        for c,r0,a0 in F_:
            z=fr(q,c,r0,a0)
            for i in range(5):a=i*2*np.pi/5+a0;w=z-V(np.sin(a)*.0225,np.cos(a)*.0225,.003);u=np.stack([w[...,0]*np.cos(a)-w[...,1]*np.sin(a),w[...,0]*np.sin(a)+w[...,1]*np.cos(a),w[...,2]-.16*np.hypot(w[...,0],w[...,1])],-1);e=smax(ell(u,(0,0,0),(.0160,.0185,.0060)),-(np.hypot(u[...,0],u[...,1]-.0205)-.0045),.0012)*r0;d=e if np.isscalar(d) else np.minimum(d,e)
            d=np.minimum(d,ell(z,(0,0,.005),(.0068,.0068,.006))*r0)
        return d
    def fp(kk):
        t=np.ones(kk['shape']+(3,))*raw_(p1)
        for c,r0,a0 in F_:z=fr(kk['P'],c,r0,a0);e=np.hypot(z[...,0],z[...,1]);t=over(t,ss(.028,.006,e)*(e<.043),raw_(p2_));an=np.arctan2(z[...,0],z[...,1])-a0;t=over(t,(e<.043)*(e>.008)*ss(.93,.995,np.cos(an*5))*.5,raw_(p3_));t=over(t,(e<.0074)*1.,raw_('#ffd63a'))
        return t*(1-.4*kk['ao'])[...,None]
    xs('flower',fl,(.02,1.72,.0),(.165,1.91,.12),.0019,3200,fp,'cloth',head='low',tex=256)
def cat(k):
    R=rot(-.10,0,-.42);C=hp(.088,.150,-.018)
    def ear(q):
        w=(ab(q)-C)@R;h=np.clip(w[...,1]/.098,0,1);r=lerp(.046,.003,h**.9)*(1+.10*np.sin(h*3.1));d=np.maximum(np.hypot(w[...,0],w[...,2]*1.7)-r,np.maximum(-w[...,1]-.012,w[...,1]-.100));return smax(d*.72,-(np.hypot(w[...,0]/.80,(w[...,2]-.030)*1.15)-r*.86),.003)
    def ep(kk):
        w=(ab(kk['P'])-C)@R;n=kk['N'];t=np.ones(kk['shape']+(3,))*raw_(k['ramp'][1])*1.25*(.75+.45*ss(-.1,.9,n[...,1]))[...,None];h=np.clip(w[...,1]/.098,0,1);m=(np.abs(w[...,0])<lerp(.033,.0,h))*(w[...,2]>-.004)*(n[...,2]>.1);r=np.random.default_rng(3);t=np.concatenate([t,np.zeros(kk['shape']+(1,))],-1);g=raw_(k['glow']);t[...,:3]=over(t[...,:3],m*1.,lerp(g*.45,g,(1-h)[...,None]));t[...,3]=m*(1-h)*.75;return t
    xs('ears',ear,(-.17,1.79,-.07),(.17,1.96,.045),.0025,1500,ep,'cloth',head='low',tex=224)
    B_=V(0,1.436,.166);bell=lambda q:np.minimum(smax(ell(q,B_,(.0255,.0255,.0255)),-np.minimum(box(q,B_+V(0,-.016,0),(.0135,.0016,.06),.001),np.maximum(np.hypot(q[...,0]-B_[0],q[...,1]-B_[1]+.0125)-.0045,-(q[...,2]-B_[2]))),.001),torus(q,B_+V(0,.003,0),.0252,.0026));xs('bell',bell,(-.035,1.40,.13),(.035,1.475,.20),.0017,900,metal('#'+k['acc'],'#fffbe0',spec=.9),'metal',tex=160,head=False)
    def tp(kk):n,m=kk['shape'];y=np.arange(n)[:,None]/n*np.ones(m);r=np.random.default_rng(5);z=gaussian_filter(r.normal(size=(n,m)),(5,1.2),mode='wrap');z/=z.std();t=np.ones((n,m,3))*lerp(raw_(k['ramp'][1])*1.1,raw_(k['ramp'][2])*1.3,ss(.72,.82,y)[...,None]);return over(t,ss(.6,1.8,z)*.4,raw_(k['ramp'][3])*.7)
    tubep('tail',[(0,.985,-.120),(.035,.885,-.235),(.115,.800,-.330),(.225,.860,-.395),(.285,1.010,-.400),(.262,1.075,-.392)],[.022,.024,.0245,.0235,.021,.004],tp,wt=one(0),n=200,m=48,lo=(30,10),h=lambda x,th:.0016*np.sin(th*9+x*60)*np.sin(x*70))
def gear(k):
    g0=GOLD(k);G='#'+k['glow']
    def cup(q):
        q=ab(q);c=hp(.142,.03,-.02);u=np.stack([q[...,1]-c[1],q[...,2]-c[2],q[...,0]-c[0]+.004],-1);r=np.hypot(u[...,0],u[...,1]);d=ex(gear2(u,.0455,14,.09),u[...,2],.012,.002);d=np.minimum(d,ex(r-.034,u[...,2]-.012,.009,.003));d=smax(d,-ex(r-.024,u[...,2]-.022,.006,.001),.001);return np.minimum(d,np.hypot(r,u[...,2]-.013)-.0165)
    def cp(kk):
        q=ab(kk['P']);c=hp(.142,.03,-.02);r=np.hypot(q[...,1]-c[1],q[...,2]-c[2]);z=q[...,0]-c[0];t=metal(g0,'#fff2cc',spec=.75)(kk);t=over(t,((r>.0345)&(r<.0385)&(z>.004))*.75,raw_('#3a2814'));t=np.concatenate([t,np.zeros(kk['shape']+(1,))],-1);m=((r<.0175)&(z>.003))*1.;t[...,:3]=over(t[...,:3],m,raw_(G));t[...,3]=m;return t
    xs('cup',cup,(-.165,1.65,-.08),(.165,1.78,.05),.0021,2600,cp,'metal',head='low',tex=256)
    a,b=hp(.142,.06,-.03),hp(.172,.30,-.09)
    def an(q):return np.minimum(np.minimum(cone(q,a,b,.0062,.0036),ell(q,b,(.0135,.0135,.0135))),np.minimum(cone(q,a,lerp(a,b,.22),.010,.0085),np.abs(np.linalg.norm(q-lerp(a,b,.78),axis=-1)-.008)-.002))
    def ap(kk):t=metal(g0,'#fff2cc',spec=.7)(kk);t=np.concatenate([t,np.zeros(kk['shape']+(1,))],-1);m=(np.linalg.norm(kk['P']-b,axis=-1)<.0145)*1.;t[...,:3]=over(t[...,:3],m,raw_(G));t[...,3]=m;return t
    xs('ant',an,tuple(a-V(.02,.02,.10)),tuple(b+V(.03,.03,.08)),.0021,600,ap,'metal',head='low',tex=128)
    for sd in(1,-1):
        O=V(sd*.236,1.440,-.004);R=rot(0,0,-sd*.75)
        def f(q,O=O,R=R):
            w=(q-O)@R;u=np.stack([w[...,0],w[...,2],w[...,1]],-1);r=np.hypot(u[...,0],u[...,1]);d=ex(gear2(u,.078,12,.12),u[...,2]-.040,.011,.003);a5=np.arctan2(u[...,1],u[...,0]);d=smax(d,-ex(np.abs(r-.052)-.010+.006*(np.cos(a5*5)>.72)*2,u[...,2]-.055,.012,.001),.001);d=np.minimum(d,ex(gear2(u,.038,9,.14),u[...,2]-.052,.012,.002));return np.minimum(d,np.hypot(r,u[...,2]-.058)-.0195)
        def pa(kk,O=O,R=R):
            w=((kk['P']-O)@R);r=np.hypot(w[...,0],w[...,2]);t=metal(g0,'#fff2cc',spec=.75)(kk);t=over(t,((r>.043)&(r<.061)&(w[...,1]<.047))*.75,raw_('#3a2814'));t=np.concatenate([t,np.zeros(kk['shape']+(1,))],-1);m=((r<.0200)&(w[...,1]>.055))*1.;t[...,:3]=over(t[...,:3],m,raw_(G));t[...,3]=m;return t
        xs('gear%d'%sd,f,tuple(O-V(.12,.12,.10)),tuple(O+V(.12,.14,.10)),.0026,2600,pa,'metal',wt=SHO(sd),tex=256,head=False)
def crown(k):
    G=GOLD(k);J='#'+k['acc'];O=V(0,1.838,.010);Rm=rot(.10,0,0)
    def W(q):return (q-O)@Rm
    def cr(q):
        w=W(q);a=np.arctan2(w[...,0],w[...,2]);y=w[...,1];r=np.hypot(w[...,0]/.0905,w[...,2]/.106);u=np.abs(((a/(2*np.pi)*7+.5)%1)-.5)*2;mid=np.exp(-(a/.42)**2);top=.016+(.050+.038*mid)*np.clip(1-u,0,1)**1.5;d=np.maximum(np.abs(r-1-1.0*np.clip(y,0,1))*.097-.0034,np.maximum(-y-.012,(y-top)*.55));d=np.minimum(d,np.maximum(np.abs(r-1.0)*.097-.0055,np.minimum(np.abs(y+.010),np.abs(y-.012))-.0028))
        for i in range(7):b=i*2*np.pi/7;h=.066+.038*(i==0);R0=1+h;d=np.minimum(d,np.linalg.norm(w-V(np.sin(b)*.0905*R0,h+.002,np.cos(b)*.106*R0),axis=-1)-(.0062+.002*(i==0)))
        return np.minimum(d,ell(w,(0,.026,.1095),(.0105,.0145,.0065)))
    def cp(kk):
        w=W(kk['P']);t=metal(G,'#fff6d0',spec=.85)(kk);y=w[...,1];t=over(t,((y>-.0065)&(y<.0085))*.55,raw_('#7a4c0c'));a=np.arctan2(w[...,0],w[...,2])
        for i in range(14):b=i*2*np.pi/14;e=np.hypot((np.angle(np.exp(1j*(a-b))))*.1,y-.001);t=over(t,(e<.0042)*1.,raw_(J) if i%2 else raw_('#fff2c8'))
        t=np.concatenate([t,np.zeros(kk['shape']+(1,))],-1);m=(ell(w,(0,.026,.1105),(.0095,.0135,.0065))<.0010)*1.;t[...,:3]=over(t[...,:3],m,raw_(J));t[...,3]=m*.8;return t
    xs('crown',cr,(-.13,1.79,-.13),(.13,1.97,.15),.0023,3400,cp,'metal',head='low',tex=320)
    def sp(q):
        q=ab(q);D=V(.75,.66,0);O_=V(.236,1.452,-.004);u=(q-O_)@D;ax=np.cross(q-O_,D);r=np.linalg.norm(ax,axis=-1);a=np.arctan2(q[...,2]-O_[2],(q-O_)@V(-.66,.75,0));return np.minimum(np.maximum(r*(1+.05*np.cos(a*5))-lerp(.058,.0,np.clip((u+.01)/.125,0,1)),-u-.022)*.85,np.hypot(np.maximum(np.abs(u+.004)-.006,0),r-.055)-.0055)
    def sa(kk):t=metal(G,'#fff6d0',spec=.85)(kk);q=ab(kk['P']);u=(q-V(.236,1.452,-.004))@V(.75,.66,0);return over(t,((np.abs(u-.024)<.003)|(np.abs(u-.050)<.002))*.8,raw_('#7a4c0c'))
    for sd in(1,-1):
        xs('spike%d'%sd,lambda q,sd=sd:np.where(q[...,0]*sd>0,sp(q),.2),(.165,1.38,-.075) if sd>0 else (-.345,1.38,-.075),(.345,1.56,.07) if sd>0 else (-.165,1.56,.07),.0027,520,sa,'metal',wt=SHO(sd),tex=128,head=False)
        O_=V(sd*.176,1.452,.108);gm=lambda q,O_=O_:np.minimum(ell(q,O_,(.024,.024,.016)),torus(q,O_,.0255,.0042,2));
        def ga(kk,O_=O_):t=metal(G,'#fff6d0',spec=.8)(kk);e=np.hypot(kk['P'][...,0]-O_[0],kk['P'][...,1]-O_[1]);n=kk['N'];m=(e<.0215)*1.;t=over(t,m,lerp(raw_(J)*.55,raw_(J),ss(-.6,.5,n[...,1])[...,None]));t=over(t,m*(np.hypot(kk['P'][...,0]-O_[0]+.007,kk['P'][...,1]-O_[1]-.008)<.0045),np.ones(3));return np.concatenate([t,(m*.35)[...,None]],-1)
        xs('gem%d'%sd,gm,tuple(O_-V(.036,.036,.026)),tuple(O_+V(.036,.036,.026)),.0019,420,ga,'gloss',tex=128,head=False)
ADD=dict(horn=horned,flower=flowers,cat=cat,gear=gear,crown=crown)
if __name__=='__main__':
    ID=sys.argv[1];only=sys.argv[2:];k=S[ID];import export
    if not only or 'x' in only:
        if k['add']:ADD[k['add']](k);export.export('x_'+ID,XP,1024,0)
    if not only or 'c' in only:
        CTX.update(f=look(k),part='cape');import p3;p3.save_cape(f'out/{ID}-c.png')
    if not only or 't' in only:
        import p1,p2;CTX['f']=look(k);export.export('t_'+ID,PARTS)
