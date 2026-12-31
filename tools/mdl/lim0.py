# 期間限定の6着と正月の3着。体は base の服を部品ごとに染め、飾りを1着ずつ作る。使い方: python lim.py kl_taika [x t c]
import sys
from tailor import *
from tailor import _l2,_tilt
from PIL import Image
from p1 import JK,PV
S=dict(
 kl_taika=T_('0a0816 1c1740 3a2f74 f6e4bc','ffc23c','ff4632','ffd878','141028'),
 kl_kitsune=T_('1c0a14 8c1a2c c83a38 f8ecd8','ffa63c','f4ecdc','c83a38','fbf4e8'),
 kl_shinkai=T_('06141c 17424e 347c8a e2f2ea','48ffd8','d8984a','48ffd8','17424e'),
 kl_toudai=T_('2c1a04 c4860a f4be20 fff4cc','fff2a8','1c3c60','fff0a0','1c2c40'),
 kl_kijutsu=T_('0c0818 281a50 5a3c9c f6f0ff','c88cff','e8d8ff','e0b8ff','181028'),
 kl_douke=T_('200818 a01a58 e43e80 fff0dc','40f4d4','18a89c','40f4d4','f4e8d8'),
 kn_shishi=T_('1c0608 a8141a e02c22 fff6e4','ffd24a','127a4c','ffd24a','a8141a'),
 kn_hitsuji=T_('4a3a48 e6d8c4 f8efe0 ffffff','ffb83c','e0a62c','c8881c','fff8ec'),
 kn_daruma=T_('2a0608 b01418 de2a1e fff0d8','ffd04a','ecb43a','ffd04a','b01418'))
for i,k in S.items():k['id']=i
GO='#f0b83c';NV='#1c3c60'
PIC={}
def pic(n):
    if n not in PIC:PIC[n]=np.asarray(Image.open(f'bdt/lim_{n}.png').convert('RGBA'),float)/255
    return PIC[n]
def samp(n,u,v): # 絵を u,v（0〜1、v は上から）で読む
    a=pic(n);h,w=a.shape[:2];c=[np.clip(v,0,1)*(h-1),np.clip(u,0,1)*(w-1)];return np.stack([map_coordinates(a[...,i],c,order=1) for i in range(4)],-1)
def soft(c,n,ao,a=.40):
    b=.5+.5*n[...,1];return np.clip(c*(1.02-a+a*1.05*b)[...,None]*(1-.55*ao)[...,None],0,1)
def clo(k,c,noise=.05,seed=3): # 布の塗り
    def f(kk):
        return soft(col(k,c)*np.ones(kk['shape']+(3,)),kk['N'],kk['ao'])
    return f
def dyes(k,m): # 部品ごとに色を変える
    b=look(k);M={}
    for ps,r in m.items():
        q=look({**k,'ramp':r.split()})
        for p in ps.split():M[p]=q
    return lambda c,p:M.get(p,b)(c,p)
def rope(name,pts,r,c1,c2,wt,turns=26,n=520,m=36,a=.30,head=False,lo=(90,9),kd='cloth',dark=.45):
    A,B=raw_(c1),raw_(c2);ph=lambda t,th:t*turns*np.pi+th
    def pa(k):
        s=k['shape'];t=np.linspace(0,1,s[0])[:,None];th=np.arange(s[1])[None]/s[1]*2*np.pi;w=np.sin(ph(t,th));o=np.where((w>0)[...,None],A,B)*np.ones(s+(3,));o=o*(1-(1-ss(.0,.38,np.abs(w)))*dark)[...,None];return soft(o,k['N'],np.zeros(s),.34)
    tubep(name,pts,r,pa,wt=wt,n=n,m=m,head=head,h=lambda x,th:np.max(r)*a*(np.abs(np.sin(ph(x/x.max(),th)))**.6-.62),lo=lo,kd=kd)
def waist(y,off,y1=None): # 腰をひと回りする道すじ
    t=np.linspace(0,2*np.pi,25);return [PV.at(np.array(a+np.pi),np.array(min(y+(0 if y1 is None else (y1-y)*(.5-.5*math.cos(a+np.pi)))*1.,1.06)),np.array(off)) for a in t]
def tube1(q,P,r): # 折れ線の丸棒
    r=np.ones(len(P))*r;return np.min([cone(q,P[i],P[i+1],r[i],r[i+1]) for i in range(len(P)-1)],0)
def dome(y0=1.775,z0=.030,r=(.102,.134,.120),c=(0,1.738,-.012)):
    return lambda q:np.maximum(smax(ell(q,c,r),-np.maximum(y0-q[...,1],z0-q[...,2]),.004)*1.,1.590-q[...,1]) if 0 else np.maximum(smax(ell(q,c,r),-np.maximum(q[...,1]-y0,z0-q[...,2]),.004),1.590-q[...,1])
def collar(k,co,ci,ct,y1=1.655,gap=.95,a1=.165,b1=.148,y0=1.448,dip=.0,tw=.007,kd='cloth',tex=280):
    A=lambda y:lerp(.108,a1,ss(1.45,1.68,y));B=lambda y:lerp(.100,b1,ss(1.45,1.68,y))
    def g(q):y=q[...,1];t=np.abs(np.arctan2(q[...,0]/A(y),(q[...,2]+.012)/B(y)));e=np.maximum(np.maximum(y0-y,y-y1+dip*ss(2.0,gap,t)),(gap-t)*.13);return t,e
    f=lambda q:ex(g(q)[1],(np.hypot(q[...,0]/A(q[...,1]),(q[...,2]+.012)/B(q[...,1]))-1)*.12,.005,.002)
    sol(k,'coll',f,(-a1-.03,y0-.02,-b1-.04),(a1+.03,y1+.02,b1+.02),.0028,1500,[(None,clo(k,co)),(lambda P,N:(N[...,0]*P[...,0]+N[...,2]*(P[...,2]+.012))<0,clo(k,ci)),(lambda P,N:ss(-tw,-tw+.001,g(P)[1])*1.,ct,.0)],kd=kd,bone=1,tex=tex)
def lap(k,name,c,trim,w=.036,top=(.072,1.462),bot=(.004,1.085),g=.004,th=.010,tw=.006,kd='cloth',mid=None,**kw): # V の襟
    a,b=np.array(top),np.array(bot);d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);n=n*np.sign(n[0]);m=a+(b-a)*.35+n*.012
    P=[tuple(a-n*w*.5),tuple(m-n*w*.6),tuple(b-n*w*.5),tuple(b+n*w*.5),tuple(m+n*w*.75),tuple(a+n*w*.75)];P=[(max(x,0),y) for x,y in P]
    plates(k,name,'front',[dict(poly=P,g=g,th=th,c=c,trim=trim,tw=tw,o=.010,spec=.12,b=.003,**kw)],1100,tex=256,kd=kd)
def hang(q,P,z,t=.004,tilt=0):return ex(psdf(q[...,0],q[...,1],P),q[...,2]-z-tilt*(1.0-q[...,1]),t,.002)
def balls(q,L):return np.min([np.linalg.norm(q-np.asarray(p,float),axis=-1)-r for p,r in L],0)
rays=lambda n,r0,r1,v0=.115,a0=90,w=.0035,c='glow':[([(a0+math.degrees(math.sin(i/n*6.2832)*r0/R0),v0+math.cos(i/n*6.2832)*r0),(a0+math.degrees(math.sin(i/n*6.2832)*r1/R0),v0+math.cos(i/n*6.2832)*r1)],w,c) for i in range(n)]
PART={}
from tailor import _l2,_tilt,grd,cloth
def cl(c,hi=None,sp=.0): # 布の塗り
    def f(kk):
        n=kk['N'];b=.5+.5*n[...,1];t=np.ones(kk['shape']+(3,))*raw_(c);t=t*(.72+.36*b)[...,None];g=n[...,1]+.35*n[...,2]
        if hi:t=over(t,ss(.45,.60,g)*(1-ss(.75,.9,g))*sp,raw_(hi))
        return np.clip(t*(1-.55*kk['ao'])[...,None],0,1)
    return f
