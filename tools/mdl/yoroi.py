# 鎧や板を、服の形に沿わせて作る道具。色は k の ramp から取る（c0〜c3、acc、glow、または #rrggbb）
from sk import *
import p1,p2
from p1 import JK,TE
from p2 import psdf
from scipy.ndimage import map_coordinates,maximum_filter
OPEN=[]  # いま作っているスキン
def col(k,c):
    if isinstance(c,np.ndarray):return c
    if c[0]=='#':return raw_(k.get('x',{}).get(c,c))
    m=k.get('x',{}).get(c)
    if m:return raw_(m)
    return raw_(k['ramp'][int(c[1])]) if c[0]=='c' and c[1:].isdigit() else raw_(k[c])
SEG=dict(ual=('sho','elb'),fal=('elb','wri'),thl=('hip','knee'),shl=('knee','ankle'));R0=.085
def frame(seg):
    a,b=(J[n] for n in SEG[seg]);L=np.linalg.norm(b-a);w=(b-a)/L;e1=V(0,0,1)-w*w[2];e1/=np.linalg.norm(e1);e2=np.cross(e1,w);e2=e2*np.sign(e2[0]);return a,w,e1,e2,L
_fit={}
def fit(seg):
    """袖や裾のふくらみを、軸からの半径の表にする"""
    if seg in _fit:return _fit[seg]
    a,w,e1,e2,L=frame(seg);nm=dict(ual=('sleeveL',),fal=('sleeveL','cuffL'),thl=('legL',),shl=('legL','shinL','lcuffL','sockL'))[seg];P=np.concatenate([q['P'].reshape(-1,3) for q in PARTS if q['name'] in nm]);d=P-a;v=d@w;x=d@e1;y=d@e2;r=np.hypot(x,y);t=np.arctan2(y,x);T=np.zeros((48,72));i=np.round(np.clip((v+.04)/(L+.08),0,1)*47).astype(int);j=np.round((t+np.pi)/(2*np.pi)*72).astype(int)%72;ok=(v>-.05)&(v<L+.05)&(r<.17);np.maximum.at(T,(i[ok],j[ok]),r[ok])
    for _ in range(6):T=np.where(T>0,T,maximum_filter(T,3,mode=('nearest','wrap')))
    T=gaussian_filter(maximum_filter(T,(9,11),mode=('nearest','wrap')),(4.5,7),mode=('nearest','wrap'));_fit[seg]=T;return T
def limbc(seg,p):
    """点 → 軸に沿った距離 v、前から外へ回る角度、服の表面からの高さ"""
    a,w,e1,e2,L=frame(seg);d=p-a;v=d@w;x=d@e1;y=d@e2;r=np.hypot(x,y);t=np.arctan2(y,x);vv=v
    if seg=='ual':c=.030;o=v<c;q=np.maximum(c-v,0);r=np.hypot(r,q);vv=np.where(o,c-np.arctan2(q,np.maximum(np.hypot(x,y),1e-6))*R0*1.2,v)
    T=fit(seg);R=map_coordinates(T,[np.clip((np.maximum(vv,.03 if seg=='ual' else -9)+.04)/(L+.08),0,1)*47,(t+np.pi)/(2*np.pi)*72],order=1,mode='grid-wrap');return vv,t,r-R
def rect(a,v0,v1,c=.0):  # 角を落とした板。a: 半分の角度（度）
    return [(-a+c*600,v0),(a-c*600,v0),(a,v0+c),(a,v1-c),(a-c*600,v1),(-a+c*600,v1),(-a,v1-c),(-a,v0+c)] if c else [(-a,v0),(a,v0),(a,v1),(-a,v1)]
def _d2(q,seg,p):
    if seg in SEG:
        v,t,h=limbc(seg,p)
        if q.get('full'):u=t*R0;d=np.abs(v-(q['full'][0]+q['full'][1])/2)-(q['full'][1]-q['full'][0])/2
        else:t=(t-math.radians(q.get('a',0))+np.pi)%(2*np.pi)-np.pi;u=t*R0;d=psdf(u,v,[(math.radians(x)*R0,y) for x,y in q['poly']])
        x,y=u,v
    else:
        x,y=p[...,0],p[...,1];s=1 if seg=='front' else -1
        if q.get('m',1):x=np.abs(x)
        yy=np.clip(y,1.02,1.50)
        if s>0:zz=JK.z(np.minimum(np.abs(x),.150),yy,q.get('o',.012))
        else:
            f=JK.f(yy);u=np.clip(np.abs(x)/f[...,0],0,.93);zz=(f[...,2]+q.get('o',.012))*(1-u**JK.n)**(1/JK.n)
        h=s*p[...,2]-zz;d=psdf(x,y,q['poly'])
    return x,y,d,h
def _dist(q,seg,p):
    x,y,d,h=_d2(q,seg,p);g=q.get('g',.004);t=q.get('th',.010);rd=q.get('ridge',0)
    if rd:h=h-rd*np.clip(1-np.abs(x)/q.get('rw',.04),0,1)
    if q.get('flare'):h=h-q['flare']*np.clip((y-q['fy'][0])/(q['fy'][1]-q['fy'][0]),0,1)**2
    e=ex(d,h-g-t/2,t/2,q.get('b',.003))
    for l in q.get('cut',[]):e=smax(e,-np.maximum(_line(x,y,l[0],l[1],seg),(g+t-.0035)-h),.001)
    return e
def _line(x,y,pts,w,seg):
    P=[(math.radians(a)*R0,b) if seg in SEG else (a,b) for a,b in pts];D=9
    for a,b in zip(P[:-1],P[1:]):
        a=np.array(a);d=np.array(b)-a;t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/max(d@d,1e-12),0,1);D=np.minimum(D,np.hypot(x-a[0]-t*d[0],y-a[1]-t*d[1]))
    return D-w/2
def shade(c,n,ao,spec=.5):
    """金属の板。上は明るく、下は暗く、細いつやを入れる"""
    m=c.max();b=.5+.5*n[...,1];t=np.ones(n.shape)*c;t=t*(.66+.40*b)[...,None];g=n[...,1]+.35*n[...,2];band=ss(.30,.42,g)*(1-ss(.66,.80,g));hi=np.clip(c*1.25+.30,0,1);t=t+(hi-t)*(band*spec*(.35+.65*(1-m)))[...,None];return t*(1-.55*ao)[...,None]
def plates(k,name,seg,L,tris=1200,s=.0026,tex=224,kd='metal',wt=None,mir=True,extra=None):
    """L: 板の並び。c 色、trim 縁の色、glow [(折れ線, 太さ, 色)]、cut 溝"""
    if seg in SEG:
        a,w,e1,e2,l=frame(seg);v0=min(min(y for _,y in q['poly']) if 'poly' in q else q['full'][0] for q in L)-.02;v1=max(max(y for _,y in q['poly']) if 'poly' in q else q['full'][1] for q in L)+.02;A,B=a+w*v0,a+w*v1;m=.155 if seg!='shl' else .145;lo=np.minimum(A,B)-m;hi=np.maximum(A,B)+m
        if seg=='ual':hi=hi+V(0,.02,0)
        lo[0]=max(lo[0],.0)
    else:
        X=[abs(x) for q in L for x,_ in q['poly']];Y=[y for q in L for _,y in q['poly']];mm=any(q.get('m',1) for q in L);lo=V(-max(X)-.02 if (mm or 1) else 0,min(Y)-.02,.02 if seg=='front' else -.26);hi=V(max(X)+.02,max(Y)+.02,.24 if seg=='front' else -.02);mir=False
    f=lambda p:np.min([_dist(q,seg,p) for q in L]+([extra[0](p)] if extra else []),0)
    def pa(kk):
        P=kk['P'];D=np.array([_dist(q,seg,P) for q in L]+([extra[0](P)] if extra else []));i=D.argmin(0);t=np.zeros(kk['shape']+(4,))
        for j,q in enumerate(L):
            x,y,d,h=_d2(q,seg,P);c=col(k,q['c']);o=shade(c,kk['N'],kk['ao'],q.get('spec',.5));w=q.get('tw',.007);up=(h>q.get('g',.004)+q.get('th',.010)*.45)
            if 'c2' in q:o=lerp(o,shade(col(k,q['c2']),kk['N'],kk['ao']),ss(*q.get('gr',(min(y.min(),0),y.max())),y)[...,None])
            for pl,cc in q.get('in',[]):o=over(o,(psdf(x,y,[(math.radians(a)*R0,b) if seg in SEG else (a,b) for a,b in pl])<0)*up*1.,shade(col(k,cc),kk['N'],kk['ao']))
            if q.get('trim'):o=over(o,ss(-w-.0008,-w+.0008,d),shade(col(k,q['trim']),kk['N'],kk['ao'],.7));o=over(o,(np.abs(d+w)<.0011)*.7,np.zeros(3))
            else:o=over(o,(np.abs(d+.006)<.0010)*up*.35,np.zeros(3))
            for l in q.get('ln',[]):o=over(o,ss(.0006,-.0006,_line(x,y,l[0],l[1],seg))*up,col(k,l[2]))
            o=np.concatenate([o,np.zeros(kk['shape']+(1,))],-1)
            for l in q.get('glow',[]):
                m=ss(.0006,-.0006,_line(x,y,l[0],l[1],seg))*up;o[...,:3]=over(o[...,:3],m,col(k,l[2] if len(l)>2 else 'glow'));o[...,3]=np.maximum(o[...,3],m)
            t=np.where((i==j)[...,None],o,t)
        if extra:
            o=extra[1](kk);o=o if o.shape[-1]==4 else np.concatenate([o,np.zeros(kk['shape']+(1,))],-1);t=np.where((i==len(L))[...,None],o,t)
        return t
    if seg in SEG:
        b=BN[seg];r={3:5,4:6,7:9,8:10}[b];w_=wt or ((SHO(1),SHO(-1)) if seg=='ual' else (one(b),one(r)));XP.append(dict(t='solid',name=name,f=f,lo=tuple(lo),hi=tuple(hi),s=s,tris=tris,paint=pa,kd=K[kd],wt=w_ if mir==True else w_[0 if mir!='R' else 1],tex=tex,mir=mir==True,raw=False))
        if mir=='R':
            q=XP[-1];ff=f;fl=V(-1,1,1);q['f']=lambda p:ff(p*fl);q['lo']=(-hi[0],lo[1],lo[2]);q['hi']=(-lo[0],hi[1],hi[2]);q['paint']=lambda kk:pa(dict(kk,P=kk['P']*fl,N=kk['N']*fl))
    else:XP.append(dict(t='solid',name=name,f=f,lo=tuple(lo),hi=tuple(hi),s=s,tris=tris,paint=pa,kd=K[kd],wt=wt or one(1),tex=tex,mir=False,raw=False))
def sol(k,name,f,lo,hi,s,tris,cols,kd='metal',bone=2,tex=256,low=None,mir=False,wt=None):
    """自由な形。cols: [(条件(P,N), 色, 光るか)] を順に重ねる"""
    def pa(kk):
        t=np.zeros(kk['shape']+(4,))
        for m,c,*g in cols:
            w=np.ones(kk['shape']) if m is None else np.clip(np.asarray(m(kk['P'],kk['N']),float),0,1);C=col(k,c) if isinstance(c,(str,np.ndarray)) else c(kk);e=g[0] if g else 0;o=C*np.ones(kk['shape']+(3,)) if e else (shade(C,kk['N'],kk['ao']) if C.ndim==1 else C);t[...,:3]=over(t[...,:3],w,o);t[...,3]=t[...,3]*(1-w)+w*e
        return t
    XP.append(dict(t='solid',name=name,f=f,lo=lo,hi=hi,s=s,tris=tris,paint=pa,kd=K[kd],wt=wt or one(bone),tex=tex,mir=mir,raw='low' if (bone==2 if low is None else low) else False))
