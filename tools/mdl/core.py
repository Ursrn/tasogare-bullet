from kit import *
from scipy.interpolate import CubicSpline,PchipInterpolator
from scipy.ndimage import gaussian_filter,distance_transform_edt
PARTS=[]
K=dict(cloth=0,leather=1,metal=2,skin=3,hair=4,gloss=5)
BN=dict(hips=0,chest=1,head=2,ual=3,fal=4,uar=5,far=6,thl=7,shl=8,thr=9,shr=10,ftl=11,ftr=12,gun=13,hal=14,har=29) # 指: 手+1+3*i(人差し,中,薬,小) と親指 手+13,+14
CTX=dict(part='',f=None) # f: 色の置きかえ。スキンごとに skins.py が入れる
def hexc(h):
    h=h.lstrip('#');c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]);return CTX['f'](c,CTX['part']) if CTX['f'] else c
def spl(ctrl,nv,nu,close=False,kind=CubicSpline):
    """制御点の網[行][列][3]をなめらかな面にする"""
    C=np.asarray(ctrl,float);a=np.linspace(0,1,C.shape[1]);b=np.linspace(0,1,C.shape[0]);C=kind(a,C,axis=1)(np.linspace(0,1,nu));return kind(b,C,axis=0)(np.linspace(0,1,nv))
def nrm(P,closed=False):
    du=(np.roll(P,-1,1)-np.roll(P,1,1)) if closed else np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
    n=np.cross(du,dv);l=np.linalg.norm(n,axis=-1,keepdims=True);return n/np.maximum(l,1e-12)
class Folds:
    def __init__(s):s.L=[]
    def add(s,pts,w=.012,amp=.006,skew=.5):s.L.append((np.array(pts,float),w,amp,skew));return s
    def zig(s,y0,y1,n,step,R,amp,w,slope=.5,seed=0,side=None):
        """互い違いの斜めじわ。y0からy1まで step ごと、まわりに n 本"""
        r=np.random.default_rng(seed);k=0;y=y0;sg=1 if y1>y0 else -1
        while (y1-y)*sg>0:
            for i in range(n):
                c=(i+.5*(k%2)+r.uniform(-.12,.12))/n*2*np.pi*R;L=2*np.pi*R/n*r.uniform(.42,.62);d=1 if (i+k)%2 else -1;f=r.uniform(.6,1.15)
                if side is not None:f*=side(c/R)
                b=L*slope*d;s.add([(c-L*.9,y-b),(c-L*.1,y+b*.12+.004*r.normal()),(c+L*.9,y+b)],w*r.uniform(.8,1.25),amp*f,.5*d)
            k+=1;y+=sg*step*r.uniform(.8,1.2)
        return s
    def __call__(s,x,y,per=None):
        h=np.zeros(np.broadcast(x,y).shape)
        for P,w,A,sk in s.L:
            best=None
            seg=np.linalg.norm(np.diff(P,axis=0),axis=1);tot=seg.sum();acc=0
            D=np.full(h.shape,1e9);T=np.zeros(h.shape);SG=np.zeros(h.shape)
            for i in range(len(P)-1):
                a,b=P[i],P[i+1];d=b-a;px=x-a[0]
                if per:px=px-per*np.round((px-d[0]*.5)/per)
                py=y-a[1];t=np.clip((px*d[0]+py*d[1])/(d@d),0,1);ex=px-t*d[0];ey=py-t*d[1];q=np.hypot(ex,ey);m=q<D;D=np.where(m,q,D);T=np.where(m,(acc+t*seg[i])/tot,T);SG=np.where(m,np.sign(d[0]*py-d[1]*px),SG);acc+=seg[i]
            tp=np.sin(np.pi*np.clip(T,0,1))**.7;z=D/w;ridge=np.exp(-(np.sqrt(z*z+.06)-.245)*1.5)
            val=np.exp(-((z*SG-1.7*np.sign(sk))/.8)**2)*abs(sk)
            h+=A*tp*(ridge-.75*val)
        return h
# ---- 部品の登録 ----
def patch(name,P,paint,kd='cloth',wt=None,closed=False,lo=(24,24),flip=False,tex=256,shade=None,disp=None,aspect=None,two=False,cap=None):
    """P: 高精細の面[nv,nu,3]。lo: 実際に使う網の細かさ(v,u)。shade: 塗りに使う高さ"""
    PARTS.append(dict(t='patch',name=name,P=P,paint=paint,kd=K[kd] if isinstance(kd,str) else kd,wt=wt,closed=closed,lo=lo,flip=flip,tex=tex,h=disp,two=two))
def solid(name,f,lo,hi,s,tris,paint,kd='cloth',wt=None,tex=256,mir=False,nsm=0):
    PARTS.append(dict(t='solid',name=name,f=f,lo=lo,hi=hi,s=s,tris=tris,paint=paint,kd=K[kd] if isinstance(kd,str) else kd,wt=wt,tex=tex,mir=mir))
def one(b):return lambda p:[(np.full(p.shape[:-1],b),np.ones(p.shape[:-1]))]
def mix2(a,b,t):return [(np.full(t.shape,a),1-t),(np.full(t.shape,b),t)]
def w_torso(p):
    t=ss(1.0,1.14,p[...,1]);return mix2(0,1,t)
def armparam(p,L=True):
    q=p.copy()
    if not L:q[...,0]*=-1
    S,E,W=J['sho'],J['elb'],J['wri'];u=(E-S)/np.linalg.norm(E-S);w=(W-E)/np.linalg.norm(W-E);return (q-S)@u,(q-E)@w
def w_arm(L=True,sh=(-.05,.075)):
    a,b=(3,4) if L else (5,6)
    def f(p):
        s,e=armparam(p,L);t=ss(sh[0],sh[1],s);k=ss(-.055,.055,e);return [(np.full(t.shape,1),1-t),(np.full(t.shape,a),t*(1-k)),(np.full(t.shape,b),t*k)]
    return f
def w_leg(L=True):
    a,b,c=(7,8,11) if L else (9,10,12)
    def f(p):
        y=p[...,1];h=ss(.86,1.0,y);k=ss(J['knee'][1]-.06,J['knee'][1]+.06,y);an=ss(.10,.17,y);x=p[...,0]*(1 if L else -1);side=ss(-.03,.03,x);o=(9,10) if L else (7,8)
        return [(np.full(y.shape,0),h),(np.full(y.shape,a),(1-h)*k*side),(np.full(y.shape,o[0]),(1-h)*k*(1-side)),(np.full(y.shape,b),(1-k)*an),(np.full(y.shape,c),(1-k)*(1-an))]
    return f
def w_head(p):t=ss(1.50,1.60,p[...,1]);return mix2(1,2,t)
def weights(wt,p):
    W=np.zeros(p.shape[:-1]+(44,),np.float32)
    for i,w in wt(p):
        np.put_along_axis(W,i[...,None].astype(int),np.take_along_axis(W,i[...,None].astype(int),-1)+w[...,None],-1)
    ix=np.argsort(-W,-1)[...,:4];ww=np.take_along_axis(W,ix,-1);ww/=ww.sum(-1,keepdims=True);return ix,ww
# ---- 塗り。高さから、手描き風の影とつやを作る ----
def tone(col,h,sc,sheen=0,cav=.5,edge=.25,hl='#8d93a3',light=(-.5,.8),seed=0,sharp=.35):
    """col[H,W,3] h:高さ(m) sc:(1画素のm v,u)"""
    b1=gaussian_filter(h,1.2);gv,gu=np.gradient(b1,sc[0],sc[1]);lap=gaussian_filter(h,1.5)-gaussian_filter(h,9)
    l=gu*light[0]+gv*light[1] # 面の傾き。上と片側から光
    s=ss(.10,.10+sharp,-l)  # 影
    H=hexc(hl);c=ss(.0006,.0035,-lap)
    if CTX['f']: # 色を置きかえるときは、つやを布の色から作り、明るい布の影は薄く、色をつける
        B=np.median(col.reshape(-1,3),0);m=B.max();H=np.clip(B*(1+.55*(1-m))+.13*(1-m)+.05*m,0,1);cav=cav*lerp(1,.62,ss(.35,.9,m));T=lerp(np.ones(3),CTX['f'](np.array([.05,.05,.05]),'')/max(CTX['f'](np.array([.05,.05,.05]),'').max(),.02),.45*ss(.3,.8,m));w=np.clip(cav*(s+c),0,1)[...,None];col=col*(1-w+w*T)
    out=col*(1-cav*.55*s)[...,None];out*=(1-cav*.6*c)[...,None]
    e=ss(.0010,.0030,lap)*ss(-.1,.35,l);out=out+(H-out)*(edge*e)[...,None]
    if sheen:
        g=ss(.34,.44,l)*ss(.0003,.0016,lap);out=out+(H*1.15-out)*(sheen*g)[...,None]
    return np.clip(out,0,1)
def stroke(shape,pts,w,aa=1.2):
    """画素座標の折れ線からの距離で塗る"""
    y,x=np.mgrid[:shape[0],:shape[1]];D=np.full(shape,1e9)
    for a,b in zip(pts[:-1],pts[1:]):
        a=np.array(a,float);d=np.array(b,float)-a;t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/max(d@d,1e-9),0,1);D=np.minimum(D,np.hypot(x-a[0]-t*d[0],y-a[1]-t*d[1]))
    return np.clip((w*.5-D)/aa+.5,0,1)
def over(c,m,k):return c+(np.asarray(k if not isinstance(k,str) else hexc(k))-c)*m[...,None]
def poly(shape,pts,ss_=3):
    from PIL import Image,ImageDraw
    im=Image.new('L',(shape[1]*ss_,shape[0]*ss_));ImageDraw.Draw(im).polygon([(x*ss_,y*ss_) for x,y in pts],fill=255);return np.asarray(im.resize((shape[1],shape[0]),Image.LANCZOS))/255.
def text(shape,s,xy,size,rot_=0,font=None,flipx=False):
    from PIL import Image,ImageDraw,ImageFont
    f=ImageFont.truetype(font or '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size*2);im=Image.new('L',(shape[1]*2,shape[0]*2));t=Image.new('L',(size*2*max(1,len(s)),size*3));ImageDraw.Draw(t).text((4,0),s,fill=255,font=f);t=t.crop(t.getbbox())
    if flipx:t=t.transpose(Image.FLIP_LEFT_RIGHT)
    if rot_:t=t.rotate(rot_,expand=True)
    im.paste(t,(int(xy[0]*2-t.width/2),int(xy[1]*2-t.height/2)));return np.asarray(im.resize((shape[1],shape[0]),Image.LANCZOS))/255.
