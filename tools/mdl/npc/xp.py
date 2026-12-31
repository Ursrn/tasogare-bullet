from kit import *
import time
def cloth(P0,P1,pin,rest=None,steps=140,it=14,closed=True,sdf=None,thick=.004,g=6.,press=0.,bend=.25,shear=.5,seed=0,noise=.0015,damp=.97,ramp=.6,dt=.012):
    """P0始点 P1留めた点の行き先 rest:布の寸法を決める形。格子の布を縮めて、しわを自然に出す"""
    rest=P0 if rest is None else rest;rng=np.random.default_rng(seed);x=P0+rng.normal(0,noise,P0.shape)*(1-pin[...,None]);old=x.copy();w=(1-pin)[...,None]
    nv,nu=pin.shape
    def cons(du,dv,k):
        out=[]
        cols=2
        for c in range(cols):
            if du and closed:
                iu=np.arange(nu);jv=np.arange(nv-dv)
                sel=((iu//max(1,du))%2==c) if not dv else np.ones(nu,bool)
                if dv: 
                    jv=jv[(jv//dv)%2==c]
                iu=iu[sel]
                A=np.ix_(jv,iu);Bx=np.ix_(jv+dv,(iu+du)%nu)
            else:
                iu=np.arange(max(0,-du),nu-max(0,du));jv=np.arange(nv-dv)
                if dv:jv=jv[(jv//dv)%2==c]
                else:iu=iu[(iu//max(1,du))%2==c]
                A=np.ix_(jv,iu);Bx=np.ix_(jv+dv,iu+du)
            L=np.linalg.norm(rest[A]-rest[Bx],axis=-1,keepdims=True);out.append((A,Bx,L,k))
        return out
    C=cons(1,0,1)+cons(0,1,1)+cons(1,1,shear)+cons(-1,1,shear)+cons(2,0,bend)+cons(0,2,bend)
    if bend>.3:C+=cons(4,0,bend*.5)+cons(0,4,bend*.5)
    for s in range(steps):
        a=min(1,s/(steps*ramp));a=a*a*(3-2*a);T=P0+(P1-P0)*a
        vel=(x-old)*damp;old=x.copy();x=x+vel*w;x[...,1]-=g*dt*dt*(1-pin)
        if press:
            du=(np.roll(x,-1,1)-np.roll(x,1,1)) if closed else np.gradient(x,axis=1);dv=np.gradient(x,axis=0);n=np.cross(du,dv);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;x+=n*press*dt*dt*w
        for i in range(it):
            for A,Bx,L,k in C:
                d=x[Bx]-x[A];l=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9;wa,wb=w[A],w[Bx];q=d*((l-L)/l*k/np.maximum(wa+wb,1e-6));x[A]+=q*wa;x[Bx]-=q*wb
            if sdf is not None and i%5==4:
                d0=sdf(x);m=(d0<thick)
                if m.any():
                    p=x[m];e=.003;n=np.stack([sdf(p+V(e,0,0))-sdf(p-V(e,0,0)),sdf(p+V(0,e,0))-sdf(p-V(0,e,0)),sdf(p+V(0,0,e))-sdf(p-V(0,0,e))],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;x[m]+=n*(thick-d0[m])[:,None]*w[m];old[m]=old[m]*.4+x[m]*.6
        x=x*(w>0)+T*(w==0) if True else x
    return x
def ring(c,ax,ref,n,ru,rv):
    ax=ax/np.linalg.norm(ax);r=ref-ax*(ref@ax);r/=np.linalg.norm(r);s=np.cross(ax,r);t=np.arange(n)/n*2*np.pi;return c+np.outer(np.cos(t)*ru,r)+np.outer(np.sin(t)*rv,s)
def smooth(P,k=1,closed=True):
    for _ in range(k):
        Q=P.copy();a=np.roll(P,1,1)+np.roll(P,-1,1) if closed else None
        if closed:Q[1:-1]=P[1:-1]*.5+(a[1:-1]+P[:-2]+P[2:])*.125
        else:Q[1:-1,1:-1]=P[1:-1,1:-1]*.5+(P[1:-1,2:]+P[1:-1,:-2]+P[2:,1:-1]+P[:-2,1:-1])*.125
        P=Q
    return P
