# スキンごとの色の置きかえと、飾りを作る道具
from core import *
raw_=lambda h:np.array([int(h.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)])
GR=dict(jacket='J',sleeveL='J',sleeveR='J',collar='J',hem='R',cuffL='R',cuffR='R',lcuffL='R',lcuffR='R',bag='J2',legL='P',legR='P',pelvis='P',tee='T',lapel='L',sash='L',armor='M',buckle='M',neck='N',shoe='S',hand='G',cape='C')
X_=[.04,.11,.155,.18,.30,.50,.95]
def ramp(line,dark,main,hl,light):
    a=[raw_(c) for c in (line,dark,main,hl,light)];return np.array([a[0]*.8,a[0],a[1],a[2],lerp(a[2],a[3],.45),a[3],a[4]])
def recolor(pal):
    """pal: J など組ごとの5色、glow、acc"""
    R={k:ramp(*v) for k,v in pal.items() if k not in('glow','acc')};g=raw_(pal['glow']);ac=raw_(pal['acc'])
    def f(c,part):
        k=GR.get(part,'J')
        if part.startswith('patch') or part.startswith('har') or part.startswith('cargo') or part in('pouch','hang','tail'):k='B'
        if part.startswith('sock'):k='K'
        r=R.get(k,R.get({'J2':'J','R':'J','B':'P','K':'L','N':'R','S':'S','G':'P','C':'J','M':'J'}.get(k,'J'),R['J']));m=c.max();s=(m-c.min())/max(m,1e-6);o=np.array([np.interp(m,X_,r[:,i]) for i in range(3)])
        if s>.33 and c[2]>=c[0]:return lerp(o,g*(.55+.45*m),min(1,(s-.33)/.35))
        if s>.5:return ac*(.4+.6*m)
        return o
    return f
# ---- 飾り。頭につく物は、顔（js/kao.js）と同じ目盛りで書く ----
XP=[]
def xs(name,f,lo,hi,s,tris,paint,kd='metal',wt=None,tex=192,head=True):
    XP.append(dict(t='solid',name=name,f=f,lo=lo,hi=hi,s=s,tris=tris,paint=paint,kd=K[kd],wt=wt or (w_head if head=='low' else one(2 if head else 1)),tex=tex,mir=False,raw=head))
def metal(c,hi='#ffffff',dark='#000000',spec=.55):
    c=raw_(c);h=raw_(hi)
    def f(k):
        n=k['N'];t=np.ones(k['shape']+(3,))*c;b=.5+.5*n[...,1];t=t*(.62+.45*b)[...,None];band=ss(.35,.5,n[...,1]+.35*n[...,2])*(1-ss(.62,.8,n[...,1]+.35*n[...,2]));t=t+(h-t)*(band*spec)[...,None];return np.clip(t*(1-.6*k['ao'])[...,None],0,1)
    return f
def glowm(c):
    c=raw_(c);return lambda k:np.concatenate([np.ones(k['shape']+(3,))*c,np.ones(k['shape']+(1,))],-1)
def tubep(name,pts,r,paint,wt=None,n=160,m=40,head=False,h=None,kd='cloth',lo=(40,8),closed=True):
    """道すじに沿った丸ひもや毛皮"""
    from scipy.interpolate import CubicSpline
    p=np.array(pts,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t=np.linspace(0,1,n);c=CubicSpline(L/L[-1],p)(t);d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);r=np.interp(t,np.linspace(0,1,len(r)),r) if np.ndim(r) else np.full(n,r)
    up=V(0,1,0) if abs(d[:,1]).mean()<.7 else V(0,0,1);P=[]
    for i in range(n):
        a=up-d[i]*(up@d[i]);a/=np.linalg.norm(a)+1e-9;b=np.cross(d[i],a);th=np.arange(m)/m*2*np.pi;P.append(c[i]+(np.outer(np.cos(th),a)+np.outer(np.sin(th),b))*r[i])
    P=np.array(P);H=np.zeros((n,m)) if h is None else h(t[:,None]*L[-1],np.arange(m)[None]/m*2*np.pi)*np.ones((n,m));N=nrm(P,True);s=np.sign((N*(P-c[:,None])).sum());P=P+N*s*H[...,None]
    XP.append(dict(t='patch',name=name,P=P,paint=paint,kd=K[kd],wt=wt or (w_head if head=='low' else one(2 if head else 1)),closed=True,lo=lo,flip=s<0,tex=0,h=H,two=False,raw=head))
def furp(c,sh,hi):
    def f(k):
        r=np.random.default_rng(5);s=k['shape'];n=gaussian_filter(r.normal(size=s),(1.0,4),mode='wrap');n/=n.std();n2=gaussian_filter(r.normal(size=s),(5,7),mode='wrap');n2/=n2.std();t=np.ones(s+(3,))*raw_(c);t=over(t,ss(.2,1.6,n*.6+n2*.8)*.75,raw_(sh));t=over(t,ss(.9,1.9,n-n2*.4)*.8,raw_(hi));return np.clip(t,0,1)
    return f
def furh(a=.010,seed=1):
    def f(x,th):
        r=np.random.default_rng(seed);h=0
        for i in range(5):h=h+np.abs(np.sin(x*(70+34*i)+th*(1+i)+r.uniform(0,6)))**1.5/(1+i*.5)
        return a*(h/2-.35)
    return f
COLT=[(-.105,1.560,.190),(-.206,1.604,.108),(-.186,1.632,.012),(-.156,1.642,-.080),(-.082,1.648,-.142),(0,1.648,-.156),(.082,1.648,-.142),(.156,1.642,-.080),(.186,1.632,.012),(.206,1.604,.108),(.105,1.560,.190)]
def fur(c,sh,hi,r=.026):tubep('fur',COLT,[r*.7,r,r*1.08,r,r,r,r,r,r*1.08,r,r*.7],furp(c,sh,hi),n=460,m=72,h=furh(),lo=(110,12))
def cordp(c,d):
    def f(k):
        n,m=k['shape'];y,x=np.mgrid[:n,:m];w=np.abs(np.sin((y*.22+x/m*np.pi*2*1)));t=np.ones((n,m,3))*raw_(c);return over(t,(1-ss(.15,.5,w))*.8,raw_(d))
    return f
SHO=lambda sd:(lambda p:[(np.full(p.shape[:-1],1),np.full(p.shape[:-1],.45)),(np.full(p.shape[:-1],3 if sd>0 else 5),np.full(p.shape[:-1],.55))])
def gear2(p,r,n=12,d=.12): # 歯車の輪郭
    a=np.arctan2(p[...,1],p[...,0]);return np.hypot(p[...,0],p[...,1])-r*(1+d*np.tanh(4*np.sin(a*n)))
def ex(d2,z,h,b=.002):
    q=np.stack([d2+b,np.abs(z)-h+b],-1);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-b
def torus(p,c,R,r,ax=1):
    q=p-np.asarray(c,float);o=[i for i in range(3) if i!=ax];return np.hypot(np.hypot(q[...,o[0]],q[...,o[1]])-R,q[...,ax])-r
def em(t,m,c):t=t.copy();t[...,:3]=over(t[...,:3],m,raw_(c) if isinstance(c,str) else c);t[...,3]=np.maximum(t[...,3],m);return t
def pt(t,m,c,k=1.):t=t.copy();t[...,:3]=over(t[...,:3],np.clip(m,0,1)*k,raw_(c));return t
ab=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
