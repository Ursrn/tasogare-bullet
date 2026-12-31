# BLACK DOSSIER のスーツの衣装。形と柄は js/bdwear.js の図面を写す
import sys,json
import suit
from suit import C,SJ,PARTS,jacket
import yoroi;from yoroi import *
import tailor as TL
from tailor import band,ellz,cyl,rbx,tri,near
from core import CTX
from scipy.interpolate import PchipInterpolator
from p2 import sline
from PIL import Image
yoroi.JK=SJ
XP.clear()
one_=lambda v:v
hx=lambda c:'#%06x'%c if isinstance(c,int) else c
def mixc(a,b,t):a,b=raw_(a),raw_(b);return '#'+''.join('%02x'%int(round(255*v)) for v in np.clip(a+(b-a)*t,0,1))
# 仮面と手の色。形と柄はそのまま、灰色の濃さと光る所の色だけ替える
def maskc(lo,hi,fang,glow):
    a,b,g,w=raw_(lo),raw_(hi),raw_(glow),raw_(fang)
    def f(c,part):
        m=c.max();s=(m-c.min())/max(m,1e-6)
        if m>.93:return w
        if s>.5 and c[2]>c[0]:return g*(.5+.5*m)
        return a+(b-a)*np.clip((m-.05)/.55,0,1)
    return f
def repaint(names,f,dull=False):
    for q in PARTS:
        if q['name'] in names:
            def w(k,o=q['paint']):
                CTX['f']=f;t=o(k);CTX['f']=None;return t[...,:3] if dull else t
            q['paint']=w
# ---- 小物 ----
def plate(k,name,L,back=False,tris=900,tex=224,s=.0024,wt=None,kd='cloth'):plates(k,name,'back' if back else 'front',L,tris,s=s,tex=tex,kd=kd,wt=wt)
def cl(c,hi=None,sp=.0): # 布の塗り
    def f(kk):
        n=kk['N'];b=.5+.5*n[...,1];t=np.ones(kk['shape']+(3,))*raw_(c);t=t*(.72+.36*b)[...,None];g=n[...,1]+.35*n[...,2]
        if hi:t=over(t,ss(.45,.60,g)*(1-ss(.75,.9,g))*sp,raw_(hi))
        return np.clip(t*(1-.55*kk['ao'])[...,None],0,1)
    return f
def collar(k,c,edge,h=1.555,drop=.050,tieg=.012):
    """折り返したシャツの襟"""
    cz=-.010
    def f(q):
        x,y,z=q[...,0],q[...,1],q[...,2];ax=np.abs(x);r=np.hypot(x/.079,(z-cz)/.080);d=(r-1)*.079;tp=h-.020*ss(.0,.08,z);st=ex(np.maximum(y-tp,1.462-y),d,.0035,.0015);st=smax(st,.006-ax-(z<0)*9,.002)
        r2=np.hypot(x/.087,(z-cz)/.089);d2=(r2-1)*.087-.10*np.clip(tp-y,0,1)*.6;lo=1.502-drop*ss(.045,.0,np.abs(ax-.030))*ss(.02,.07,z);fl=ex(np.maximum(y-tp-.001,lo-y),d2,.0028,.0015);fl=smax(fl,(.004+.30*(tp-y))-ax-(z<0)*9,.002);return np.minimum(st,fl)
    def p(kk):
        t=cl(c,'#ffffff',.25)(kk);return np.concatenate([t,np.full(kk['shape']+(1,),.5 if raw_(c).min()>.6 else 0.)],-1)
    XP.append(dict(t='solid',name='collar',f=f,lo=(-.115,1.43,-.115),hi=(.115,1.58,.115),s=.0018,tris=1500,paint=p,kd=0,wt=one(1),tex=192,mir=False,raw=False))
def tie(k,c,stripe,y0=1.195,w=.030,clip=None,g=.006,knot=1.474):
    L=[dict(m=1,poly=[(0,knot+.004),(.017,knot+.002),(.0115,knot-.030),(0,knot-.031)],g=g+.004,th=.013,c=c,b=.005,o=.0,ln=[([(0,knot-.004),(.004,knot-.028)],.0012,'#00000')] if 0 else []),dict(m=0,poly=[(-.0105,knot-.028),(.0105,knot-.028),(w,y0+.030),(0,y0),(-w,y0+.030)],g=g,th=.007,c=c,b=.003,o=.0,ln=[([(-.05,y),(.05,y+.045)],.0032,stripe) for y in np.arange(y0-.03,knot-.04,.046)])]
    if clip:L.append(dict(m=0,poly=[(-.022,y0+.090),(.022,y0+.090),(.022,y0+.097),(-.022,y0+.097)],g=g+.0065,th=.004,c=clip,o=.0))
    plate(k,'tie',L,tris=520,tex=192,s=.0020)
LAP=[(.034,1.505),(.060,1.498),(.090,1.468),(.112,1.440),(.092,1.428),(.122,1.412),(.110,1.345),(.070,1.240),(.036,1.140),(.030,1.140),(.040,1.260),(.044,1.400)]
def lapel(k,c,trim,poly_=LAP,g=.010,tw=.0028,ex_=()):
    plate(k,'lapel',[dict(poly=poly_,g=g,th=.006,c=c,trim=trim,tw=tw,o=.004,b=.002,ln=[([(.060,1.443),(.094,1.430)],.0022,'#07070a')])]+list(ex_),tris=1100,tex=288,s=.0023)
def glasses(k,poly_,fr,lens,tint,w=.0032,sz=1.,br=1.7335):
    """poly_: 右のレンズの形。顔に沿って曲がる"""
    d_=lambda q:(ellz(q,.0930,.1500,-.002)-1)*.093
    ln=lambda q:psdf(np.abs(q[...,0]),q[...,1],poly_)
    def fm(q):
        e=np.abs(ln(q))-w;d=d_(q);g=ex(e,d-.0035,.0040,.0018);ax=np.abs(q[...,0]);b=ex(np.maximum(np.abs(q[...,1]-br-.004*np.cos(ax*90))-.0022,ax-.016),d-.0035,.0030,.0012);x1=max(x for x,_ in poly_);th=np.arctan2(ax/.093,(q[...,2]+.002)/.150);t0=np.arcsin(min(.98,x1/.093));tm=ex(np.maximum(np.abs(q[...,1]-(br+.004)+.010*ss(1.3,1.9,th))-.0026,np.maximum(t0-th-.03,th-1.75)*.10),d-.0025,.0022,.001);return np.minimum(np.minimum(g,b),np.where(q[...,2]>-.03,tm,9))
    xs('frame',fm,(-.11,br-.06,-.03),(.11,br+.05,.17),.00165,1500,metal(fr,'#ffffff',spec=.8),'metal',head='low',tex=192)
    def lp(kk):
        P=kk['P'];ax=P[...,0];y=P[...,1];t=np.ones(kk['shape']+(3,))*raw_(lens);t=lerp(t,np.ones(3)*raw_(tint),(ss(br-.03,br+.03,y)*.55)[...,None]);u=(np.abs(ax)-.035)*1.0+(y-br)*.75*np.sign(1);t=over(t,((np.abs(u-.004)<.0042)|(np.abs(u+.0085)<.0018))*.42,np.ones(3));return t
    xs('lens',lambda q:ex(ln(q),d_(q)-.0030,.0014,.0006),(-.11,br-.06,.0),(.11,br+.05,.17),.0017,420,lp,'gloss',head='low',tex=128)
SQ=[(.0115,1.7435),(.0180,1.7560),(.0660,1.7600),(.0745,1.7480),(.0690,1.7200),(.0560,1.7060),(.0300,1.7060),(.0170,1.7180)]
SLIM=[(.0115,1.7400),(.0180,1.7490),(.0700,1.7560),(.0780,1.7470),(.0690,1.7240),(.0560,1.7160),(.0300,1.7160),(.0165,1.7240)]
def hair(k,c,hi,vol=1.,cut=None):
    c,hi=k.get('hairc',(c,hi))
    """後ろへなでつけた髪。櫛の筋を深く入れる"""
    O=V(0,1.757,-.010)
    def base(q):
        y,z,x=q[...,1],q[...,2],q[...,0];e=ell(q,(0,1.782,.004),(.0905,.112+.0*vol,.122));f=ell(q,(0,1.846,.050),(.074,.050*vol,.074));e=smin(e,f,.035);b=ell(q,(0,1.690,-.050),(.082,.105,.066));e=smin(e,b,.035);return e
    def ang(q):
        x=q[...,0];y=q[...,1]-1.735;return np.arctan2(x,np.maximum(y,.0)+.030+.25*np.maximum(-q[...,2],0)*(y<.05))
    def groove(q):
        a=ang(q);z=q[...,2];w=a*11+(.7*np.sin(z*22+a*2.0)+.2*np.sin(z*47))*ss(-.09,-.03,z);u=np.abs(np.sin(w));v=np.abs(np.sin(w*2.3+1.1+z*9));return .0060*(1-u**.55)+.0028*(1-v**.6)
    def f(q):
        x,y,z=q[...,0],q[...,1],q[...,2];ax=np.abs(x);d=base(q)+groove(q);line=1.812-.55*np.maximum(ax-.030,0)*ss(.0,.05,ax)-.010*ss(.018,.0,ax);fr=np.minimum(z-(.018+.30*np.maximum(1.80-y,0)*0),line-y+(.0)) # 生え際
        d=smax(d,smin(np.maximum(z-.010,-9),line-y,.004)*-0+np.where(z>.0,np.minimum(line-y,z+.0),-9.),.004);d=smax(d,-(ell(q,(0,1.782,.004),(.0905,.112,.122))+.012),.002);d=smax(d,1.615+.05*ss(.02,.08,ax)-y,.006);return d
    def p(kk):
        q=kk['P'];g=groove(q);n=kk['N'];t=np.ones(kk['shape']+(3,))*raw_(c);t=t*(1-.72*ss(.0022,.0062,g))[...,None];b=ss(.52,.66,n[...,1]+.30*n[...,2])*(1-ss(.86,.99,n[...,1]+.30*n[...,2]));s_=ss(.35,.75,np.abs(np.sin(ang(q)*31+q[...,2]*20)));t=over(t,b*(.30+.70*s_)*ss(.0045,.0010,g)*.85,raw_(hi));b2=ss(.30,.5,-n[...,2])*(1-ss(.5,.8,-n[...,2]))*ss(.0,.3,n[...,1]+.2);t=over(t,b2*s_*ss(.004,.001,g)*.5,raw_(hi));return t*(1-.35*kk['ao'])[...,None]
    xs('hair',f,(-.125,1.60,-.145),(.125,1.93,.145),.0023,5200,p,'hair',head='low',tex=320)
def fedora(k,c,hi,bandc,line,tilt=.10):
    R=rot(tilt,0,-.05);O=V(0,1.826,.004)
    L=lambda P:(P-O)@R
    def f(P):
        q=L(P);x,y,z=q[...,0],q[...,1],q[...,2];r=np.hypot(x/.166,z/.196);by=.020*(x/.166)**2-.020*np.clip(z/.196,0,1)**2+.006*np.clip(-z/.196,0,1)**2;br=ex((r-1)*.17,y-by,.0036,.0030);br=np.minimum(br,torus(np.stack([x/.166*.17,y-by,z/.196*.17],-1),(0,0,0),.1685,.0046,1))
        t=np.clip(y/.118,0,1);a=lerp(.1010,.086,t);b=lerp(.1260,.108,t);rr=(np.hypot(x/a,z/b)-1)*a;top=.122-.016*np.exp(-(x/.030)**2)*ss(-.12,.02,z)-.010*ss(.0,.10,-z);cr=smax(rr,y-top,.018);cr=smax(cr,-y-.004,.002);pin=np.exp(-(((np.abs(x)-.062)/.034)**2+((z-.075)/.040)**2+((y-.100)/.040)**2));cr=cr+.013*pin;bd=ex(np.maximum(y-.046,.004-y),rr-.002,.0034,.001);return smin(np.minimum(cr,bd),br,.004)
    def p(kk):
        q=L(kk['P']);x,y,z=q[...,0],q[...,1],q[...,2];t=cl(c,hi,.55)(kk);t=lerp(np.array(1.)*TL.metal(c,hi,spec=.35)(kk) if hasattr(TL,'metal') else t,t,.5);a=lerp(.1010,.086,np.clip(y/.118,0,1));b=lerp(.1260,.108,np.clip(y/.118,0,1));rr=(np.hypot(x/a,z/b)-1)*a;m=(y>.0055)&(y<.0465)&(rr<.010);t=over(t,m*1.,raw_(bandc));t=over(t,(m&(np.abs(y-.0425)<.0024))*1.,raw_(line));t=over(t,(m&(np.abs(y-.0085)<.0016))*.8,raw_(line)*.6);bw=(x>.07)&m&(np.abs(z)<.022);t=over(t,bw*1.,raw_(mixc(bandc,line,.35)));t=over(t,((x>.07)&m&(np.abs(z)<.005))*1.,raw_(line));r=np.hypot(x/.166,z/.196);t=over(t,((r>.955)&(y<.05))*.8,raw_(mixc(c,hi,.35)));return t*(1-.35*kk['ao'])[...,None]
    xs('hat',f,(-.19,1.77,-.225),(.19,1.99,.225),.0032,3400,p,'cloth',head='low',tex=352)
def chain(name,pts,r,c,hi='#ffffff',wt=None,n=26,head=False):
    """鎖。輪を1つおきに向きを変えて並べる"""
    from scipy.interpolate import CubicSpline
    p=np.array(pts,float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];cs=CubicSpline(l/l[-1],p);T=np.linspace(0,1,n);A=cs(T);D=cs(T,1);D/=np.linalg.norm(D,axis=1,keepdims=True)
    def f(q):
        d=np.full(q.shape[:-1],9.);u=V(0,0,1)
        for i in range(n):
            b=np.cross(D[i],u);b/=np.linalg.norm(b)+1e-9;c_=np.cross(b,D[i]);w=q-A[i];x=w@D[i];y=w@(b if i%2 else c_);z=w@(c_ if i%2 else b);e=l[-1]/n*.62;x=np.maximum(np.abs(x)-e*.45,0);d=np.minimum(d,np.hypot(np.hypot(x,y)-r*1.9,z)-r*.72)
        return d
    lo=p.min(0)-.014;hi_=p.max(0)+.014;xs(name,f,tuple(lo),tuple(hi_),max(.0014,r*.42),min(2600,n*70),metal(c,hi,spec=.9),'metal',wt=wt or one(1),head=head,tex=160)
def surf(x,y,g=.0):x=np.asarray(x,float);return V(x,y,float(SJ.z(np.array(abs(float(x))),np.array(float(y)),g)))
def watch(k,c,face,hi='#ffffff',big=1.):
    """左の手首の腕時計"""
    from p2 import HW,HR
    O=HW+HR@V(0,.022,0)
    def f(P):q=(P-O)@HR;r=np.hypot(q[...,0],q[...,2]);b=ex(np.abs(q[...,1])-.0095,r-.0525,.0030,.0012);b=np.maximum(b,-(np.abs(((np.arctan2(q[...,0],q[...,2])*9)%(2*np.pi))-np.pi)*.006-.0007));h=ex(np.hypot(q[...,1],q[...,2])-.0205*big,q[...,0]-.0575,.0050,.0020);cw=cone(q,(.0575,0,.0205*big),(.0575,0,.0255*big),.0028,.0028);return np.minimum(np.minimum(b,h),cw)
    def p(kk):
        q=(kk['P']-O)@HR;t=metal(c,hi,spec=.85)(kk);e=np.hypot(q[...,1],q[...,2])/big;m=(q[...,0]>.060);t=over(t,m*(e<.0160)*1.,raw_(face));a=np.arctan2(q[...,2],q[...,1]);t=over(t,m*(e<.0150)*(e>.0118)*(np.abs(np.sin(a*6))<.16)*1.,raw_(hi));sg=lambda A,B,w:np.hypot(q[...,1]-np.clip(q[...,1]*A+q[...,2]*B,0,w)*A,q[...,2]-np.clip(q[...,1]*A+q[...,2]*B,0,w)*B)<.0011;t=over(t,m*sg(.5,.866,.008)*1.,raw_(hi));t=over(t,m*sg(-.64,.77,.011)*1.,raw_(hi));return t
    XP.append(dict(t='solid',name='watch',f=f,lo=tuple(O-.085),hi=tuple(O+.085),s=.0021,tris=1300,paint=p,kd=K['metal'],wt=one(BN['fal']),tex=192,mir=False,raw=False))
def oimg(n):return np.asarray(Image.open(f'bdt/{n}.png').convert('RGB').resize((900,620),3))/255.
# ---- 1 GODFATHER ----
def shirtV(P,sh,poly_,c):x,y,z=P[...,0],P[...,1],P[...,2];return over(sh,(ss(.0006,-.0006,psdf(np.abs(x),y,poly_))*(z>0)),raw_(c))
def pal(k,**q):C.update(q)
def bd_god(k):
    J_,JH,RD=k['j'],k['jh'],k['red']
    # 中着。シャツの上に、前をとめたベスト
    def vest(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);t=shirtV(P,t,[(0,1.205),(.020,1.245),(.060,1.40),(.074,1.53),(0,1.53)],k['shirt']);sm=lambda q,w,c,a=1:over(t,one_(sline(ax,y,q,w))*(z>0)*a,raw_(c));t=sm([(0,1.205),(.020,1.245),(.060,1.40),(.074,1.53)],.0055,mixc(J_,JH,.55));t=over(t,one_(sline(x,y,[(0,.9),(0,1.205)],.0016))*(z>0),raw_('#08080b'));t=over(t,((np.abs(y-1.075)<.0062)&(ax>.055)&(ax<.105)&(z>0))*1.,raw_(mixc(J_,JH,.4)));t=over(t,((np.abs(y-1.0700)<.0012)&(ax>.055)&(ax<.105)&(z>0))*1.,raw_('#08080b'));t=np.concatenate([t,((psdf(ax,y,[(0,1.21),(.018,1.247),(.057,1.40),(.071,1.53),(0,1.53)])<0)&(z>0))[...,None]*.55],-1);return t
    jacket(.955,off=-.006,front=vest,name='vest',two=0,lo=(34,52),vent=0,folds=.45,cc=k['vest'],y1=1.50)
    def op(y):return np.interp(y,[.86,.95,1.05,1.14,1.25,1.40,1.50,1.52],[.98,.78,.56,.44,.44,.47,.52,.58])
    def fr(P,t,kk):
        th=np.abs(np.arctan2(P[...,0],P[...,2]));x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);t=over(t,((np.abs(y-1.030+.10*(ax-.13))<.0075)&(ax>.088)&(ax<.158)&(z>0))*1.,raw_(mixc(J_,JH,.18)));t=over(t,((np.abs(y-1.0215+.10*(ax-.13))<.0011)&(ax>.088)&(ax<.158)&(z>0))*1.,raw_('#08080b'));n=t.shape[1];e=np.minimum(np.arange(n),n-1-np.arange(n))[None]*np.ones((t.shape[0],1));t=over(t,(e<4)*1.,raw_(RD));return t
    jacket(.865,front=fr,open_=op,vent=1)
    lapel(k,mixc(J_,JH,.10),RD,[(.050,1.512),(.074,1.500),(.100,1.478),(.120,1.450),(.103,1.437),(.136,1.424),(.128,1.350),(.100,1.250),(.074,1.165),(.066,1.165),(.070,1.260),(.074,1.400)],g=.004,tw=.0034)
    collar(k,k['shirt'],'#888');tie(k,RD,k['red2'],1.205,.029,clip='sil',g=.0)
    # ピン、ボタン、懐中時計の鎖
    b=[(0,y) for y in(1.165,1.115,1.065,1.015)]
    sol(k,'btn',lambda q:np.minimum(np.min([ell(q,surf(x,y,-.004),(.0075,.0075,.0040)) for x,y in b],0),np.minimum(cone(ab(q),V(0,1.488,.093),V(.040,1.492,.079),.0022,.0022),ell(ab(q),V(.041,1.492,.079),(.0052,.0052,.0052)))),(-.06,1.0,.05),(.06,1.51,.17),.0019,700,[(None,'sil')],bone=1,tex=128)
    A=[surf(.002,1.066,.006),surf(.028,1.034,.008),surf(.058,1.036,.008),surf(.082,1.070,.006)];chain('chain',A,.0019,k['sil'],n=24);chain('chain2',[a*V(-1,1,1) for a in A],.0019,k['sil'],n=24)
    sol(k,'gem',lambda q:(np.abs(q[...,0]-.108)*1.0+np.abs(q[...,1]-1.372)*.62+np.abs(q[...,2]-surf(.108,1.372,.012)[2])*1.2)*.6-.0056,(.09,1.35,.05),(.126,1.395,.16),.0016,120,[(None,'sil')],bone=1,tex=48)
    watch(k,k['sil'],'#14161c');glasses(k,SQ,mixc('#14151a','#8890a0',.18),'#07080c','#3a4252');hair(k,'#1b1b21','#aab0c0');fedora(k,k['hat'],k['hath'],k['bandc'],RD)
    # 肩にかけた外套。袖は通さず、肩の上から垂れる
    def yoke():
        nv,nu=200,520;v=np.linspace(0,1,nv);a0=np.interp(v,[0,.4,1],[.62,.74,.98]);u=np.linspace(0,1,nu);th=a0[:,None]+(2*np.pi-2*a0[:,None])*u;Vv=v[:,None]*np.ones(nu);X=np.sin(th);Z=np.cos(th);rx=np.interp(v,[0,.12,.45,.75,1],[.098,.125,.222,.284,.299]);rz=np.interp(v,[0,.12,.45,.75,1],[.098,.112,.150,.190,.214]);y=np.interp(v,[0,.12,.45,.75,1],[1.540,1.518,1.488,1.424,1.332]);e=2/2.35;E_=(e+(1-e)*ss(.6,1,v))[:,None];sg=lambda a:np.sign(a)*np.abs(a)**E_
        P=np.stack([sg(X)*rx[:,None],y[:,None]-.012*ss(.6,1,Vv)*(1-np.abs(X))-.018*ss(.2,.6,Vv)*(1-ss(.6,1,Vv))*(1-np.abs(X)),sg(Z)*rz[:,None]-np.interp(v,[0,1],[.012,.026])[:,None]],-1);F=Folds()
        for i in range(9):
            a=(i+.5)/9*2*np.pi*.2;F.add([(a,1.46),(a*1.02+.004*(i%2),1.36)],.014,.006,.5*(-1)**i)
        h=F(th*.2,P[...,1])*ss(1.49,1.44,P[...,1]);P=P+nrm(P)*h[...,None]*(1 if nrm(P)[...,1].mean()>0 else -1);fl=nrm(P)[...,1].mean()<0
        def pa(kk):
            t=tone(np.ones((nv,nu,3))*raw_(k['coat']),kk['h'],kk['sc'],sheen=.4,edge=.25,hl=JH,light=(-.4,-1));t=suit.pins(t,th*.2,.0125,k['pin'])
            for a in(12,):
                t=over(t,stroke((nv,nu),[(4,0),(4,nv)],7),raw_(RD));t=over(t,stroke((nv,nu),[(nu-5,0),(nu-5,nv)],7),raw_(RD))
            t=over(t,stroke((nv,nu),[(0,3),(nu,3)],6),raw_(RD));return t
        XP.append(dict(t='patch',name='yoke',P=P,paint=pa,kd=0,wt=lambda p:mix2(1,1,p[...,0]*0),closed=False,lo=(16,60),flip=fl,tex=0,h=h,two=.006,raw=False))
    yoke()
    # 空の袖
    for sd in(1,-1):
        pts=[(sd*.225,1.440,-.040),(sd*.268,1.405,-.055),(sd*.300,1.33,-.070),(sd*.318,1.22,-.078),(sd*.322,1.06,-.074),(sd*.318,.93,-.062)]
        def sp(kk):
            n,m=kk['shape'];t=tone(np.ones((n,m,3))*raw_(k['coat']),kk['h'],kk['sc'],sheen=.4,edge=.25,hl=JH,light=(-.4,-1));y,x=np.mgrid[:n,:m];t=over(t,(np.cos(x/m*2*np.pi*14)>.90)*.35,raw_(k['pin']));t=over(t,(np.abs(y-n*.90)<1.6)*1.,raw_(RD));return over(t,(y>n-4)*1.,raw_(RD))
        def hh(x,th):return .0055*np.sin(x*38+2*np.sin(th))*np.exp(-((th-3)/1.5)**2)+.004*np.sin(x*61+th)
        tubep('arm%d'%sd,pts,[.012,.052,.066,.063,.060,.057,.056],sp,wt=one(1),n=160,m=90,h=hh,kd='cloth',lo=(16,14),head=False)
def coat_god(k):
    def o(s_,x,y):
        t=np.ones(s_+(3,))*raw_(k['coat'])*1.0;t=over(t,ss(.86,.97,np.cos(x/900*2*np.pi*66))*.30,raw_(k['pin']));g=np.asarray(k['img'](0));L=g.mean(-1);t=t*(1+1.2*np.clip(L-gaussian_filter(L,40),-.05,.12))[...,None]
        for q in(450,):t=over(t,stroke(s_,[(q,0),(q,620)],3.5),raw_('#07070a'));t=over(t,stroke(s_,[(q+4,0),(q+4,620)],1.4)*.7,raw_(k['jh']))
        t=over(t,poly(s_,[(405,172),(495,172),(495,192),(405,192)]),raw_(mixc(k['coat'],k['jh'],.28)));
        for q in(414,486):t=over(t,poly(s_,[(q-5,177),(q+5,177),(q+5,187),(q-5,187)]),raw_(k['sil']))
        t=over(t,stroke(s_,[(0,592),(900,592)],1.6)*.6,raw_(k['jh']));t=over(t,stroke(s_,[(0,615),(900,615)],10),raw_(k['red']))
        for q in(4,896):t=over(t,stroke(s_,[(q,0),(q,620)],9),raw_(k['red']))
        return t
    return TL.cloth(k,o,lambda s_,x,y:np.clip(k['img'](1)*1.45,0,1))
GIKB=(.33,.33,1.030,1.475) # 背の龍の置き場所
def bd_gik(k):
    J_,JH=k['j'],k['jh'];D=np.asarray(Image.open('bdt/%s_2.png'%k['id']).convert('RGBA').resize((1024,1024),3))/255.
    def sh(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);t=over(t,one_(sline(x,y,[(.0,.9),(.0,1.5)],.0014))*(z>0)*.8,raw_('#12050a'));return t
    jacket(1.02,off=-.006,front=sh,name='vest',two=0,lo=(24,44),vent=0,folds=.4,cc=k['shirt'],hl=k['shirth'],y1=1.50,pin=0,seam=0)
    def op(y):return np.interp(y,[.86,1.02,1.12,1.16,1.26,1.40,1.50,1.52],[.16,.03,.0,.06,.24,.44,.52,.58])
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);f=(z>0)*1.;L=lambda q,w,c,a=1.:over(t,one_(sline(x,y,q,w))*f*a,raw_(c))
        t=L([(.076,1.165),(.080,1.06),(.074,.95),(.05,.86)],.0018,'#060507');t=over(t,((np.abs(y-1.018+.08*(ax-.12))<.0085)&(ax>.080)&(ax<.158)&(z>0))*1.,raw_(mixc(J_,JH,.16)));t=over(t,((np.abs(y-1.0085+.08*(ax-.12))<.0011)&(ax>.080)&(ax<.158)&(z>0))*1.,raw_('#060507'));t=L([(.072,1.375),(.112,1.390)],.010,mixc(J_,JH,.22))
        b=z<0;w_=.170*.25+.75*np.interp(y,[1.0,1.06,1.11,1.18,1.27,1.34,1.41,1.48],[.162,.150,.148,.156,.172,.180,.180,.180]);u=.5-x/(2*w_);v=(1.478-y)/(1.478-1.075);m=b&(u>0)&(u<1)&(v>0)&(v<1);q=[map_coordinates(D[...,i],[v*1023,u*1023],order=1,mode='constant') for i in range(4)];s_=.93+.10*np.clip(kk['h']/.004,-1,1);t=over(t,q[3]*m,np.stack(q[:3],-1)*s_[...,None])
        e=np.zeros(t.shape[:2]);e=q[3]*m*.42
        # 裾の波
        H=k['hem'];u=np.clip((-x+.19)/.38,0,1);v=np.clip((1.085-y)/.235,0,1);w=[map_coordinates(H[...,i],[v*(H.shape[0]-1),u*(H.shape[1]-1)],order=1) for i in range(3)];w=np.stack(w,-1);a=ss(.22,.34,w.max(-1))*b*(y<1.09)*(1-q[3]*m);t=over(t,a,w*1.15);e=np.maximum(e,a*.3);return np.concatenate([t,e[...,None]],-1)
    k['hem']=np.asarray(Image.open('bdt/%s_0.png'%k['id']).convert('RGB').crop((150,150,874,800)))/255.
    jacket(.865,front=fr,open_=op,vent=1,lo=(48,72))
    P2=[(.050,1.512),(.074,1.500),(.100,1.482),(.122,1.462),(.114,1.440),(.148,1.462),(.140,1.380),(.110,1.270),(.064,1.150),(.030,1.128),(.030,1.150),(.062,1.270),(.076,1.400)]
    lapel(k,mixc(J_,JH,.14),mixc(J_,k['trim'],.6),P2,g=.004,tw=.0026)
    collar(k,mixc(k['shirt'],k['shirth'],.45),'#000');tie(k,k['tie'],k['tie2'],1.17,.029,g=.0)
    b=[(x,y) for y in(1.108,1.052) for x in(.050,-.050)]+[(.066,1.165),(-.066,1.165)]
    sol(k,'btn',lambda q:np.min([np.maximum(ell(q,surf(x,y,.004),(.0098,.0098,.0055)),-ell(q,surf(x,y,.0105),(.0062,.0062,.0040))) for x,y in b],0),(-.09,1.02,.08),(.09,1.19,.17),.0018,900,[(None,'sil'),(lambda P,N:np.min([np.hypot(P[...,0]-x,P[...,1]-y) for x,y in b],0)<.0050,'c0')],bone=1,tex=128)
    # 襟の代紋
    O=surf(.106,1.400,.016)
    def cr(kk):
        t=metal(k["sil"],"#ffffff",spec=.8)(kk);x=(kk['P'][...,0]-O[0])/.0165;y=(kk['P'][...,1]-O[1])/.0165;r=np.hypot(x,y);a=np.arctan2(x,y);t=over(t,((np.abs(r-.80)<.07))*.85,raw_('#1b1719'));p=np.abs(((a+np.pi/3)%(2*np.pi/3))-np.pi/3);t=over(t,((r<.62)&(r>.10)&(np.abs(r*np.sin(p))<.26*np.sin(np.clip(r/.62,0,1)*np.pi)))*.9,raw_('#1b1719'));return t
    xs('mon',lambda q:ell(q,O,(.0170,.0170,.0055)),tuple(O-.022),tuple(O+.022),.0014,220,cr,'metal',head=False,tex=96)
    rose=surf(.108,1.352,.016);xs('hana',lambda q:ell(q,rose,(.0075,.0095,.006))+.0016*np.sin(np.arctan2(q[...,1]-rose[1],q[...,0]-rose[0])*5),tuple(rose-.014),tuple(rose+.014),.0014,160,metal(k['tie'],'#ff9a70',spec=.4),'cloth',head=False,tex=48)
    glasses(k,SQ,k['gl'],'#0d0a08','#6a4a26');hair(k,'#1a181a','#b4aca8')
# ---- 長靴。スラックスの上にかぶせる ----
def boots(k,c,hi,top=.27,strap=None,trim=None,lace=False,cuff=None,name='boot'):
    """すねに沿って絞った長靴。top: 足首から上へ、どこまであるか"""
    c,hi=k.get('bootc',(c,hi))
    a,w,e1,e2,l=frame('shl');v0=l-top;R=PchipInterpolator([v0-.02,v0,v0+.07,v0+.13,l-.055,l-.015,l+.03],[.0665,.0650,.0625,.0600,.0500,.0480,.0500]);tr=trim or mixc(c,hi,.16)
    def g(P):
        d=P-a;v=d@w;x=d@e1;y=d@e2;t=np.arctan2(y,x);rad=np.hypot(x/1.10,(y)/1.0);wr=.0022*np.sin((v-l)*150+1.2*np.sin(t*2))*ss(l-.13,l-.07,v)*ss(l+.02,l-.02,v);return v,t,rad-R(np.clip(v,v0-.02,l+.03))+wr
    def f(P):
        v,t,h=g(P);d=ex(np.maximum(v-l-.028,v0-.012*np.cos(t)-v),h,.0050,.002);d=np.minimum(d,ex(np.abs(v-v0-.008+.012*np.cos(t))-.0075,h-.004,.0045,.0025))
        for q in strap or():
            d=np.minimum(d,ex(np.abs(v-(l-q))-.0095,h-.0050,.0040,.0015));d=np.minimum(d,ex(np.maximum(np.abs(v-(l-q))-.0135,np.abs(t-1.25)*.06-.012),h-.0085,.0045,.0015))
        if lace:
            for i in range(int((top-.05)/.024)):d=np.minimum(d,ex(np.maximum(np.abs(v-(l-.035-i*.024)+.10*np.abs(t)*.06)-.0030,np.abs(t)*.06-.022),h-.0055,.0032,.0012))
        return d
    def p(kk):
        v,t,h=g(kk['P']);m=metal(c,hi,spec=.75)(kk);o=lambda q,cc:over(m,q*1.,shade(raw_(cc),kk['N'],kk['ao'],.6));m=o((np.abs(v-v0-.008+.012*np.cos(t))<.0085)&(h>.0045),tr);m=over(m,(np.abs(np.abs(t)-1.5)<.02)*(h<.0062)*.7,np.zeros(3));m=over(m,((np.abs(np.abs(t)-.42)<.02)&(h<.0062))*(.7 if lace else 0.),raw_(mixc(c,hi,.5)))
        if lace:m=o((np.abs(t)<.40)&(h>.0060)&(v>v0+.02),mixc(c,hi,.55))
        for q in strap or():m=o((np.abs(v-(l-q))<.0105)&(h>.0052),mixc(c,'#000000',.45));m=o((np.abs(v-(l-q))<.0145)&(np.abs(t-1.25)*.06<.0135)&(h>.0082),k.get('sil','#c8ccd6'))
        return m
    A,B=a+w*(v0-.02),a+w*(l+.035);lo=np.minimum(A,B)-.085;hi_=np.maximum(A,B)+.085;lo[0]=max(lo[0],.0);XP.append(dict(t='solid',name=name,f=f,lo=tuple(lo),hi=tuple(hi_),s=.0025,tris=1700,paint=p,kd=K['gloss'],wt=(one(8),one(10)),tex=224,mir=True,raw=False))
suit_L=float(np.linalg.norm(J['ankle']-J['knee']))
def beltp(k,c,buckle,y=1.022,off=.004,w=.019,gold=None):
    f=lambda q:(np.hypot(q[...,0]/1.,1)*0)
    def ring(q):
        p=SJ.f(np.clip(q[...,1],.9,1.5));z=q[...,2];b=np.where(z>0,p[...,1],p[...,2])+off;a=p[...,0]+off;n=SJ.n;rr=(np.abs(q[...,0]/a)**n+np.abs(z/b)**n)**(1/n);return (rr-1)*np.minimum(a,b)
    O=surf(0,y,off+.010);bk=lambda q:np.maximum(ex(np.maximum(np.abs(q[...,0])-.026,np.abs(q[...,1]-y)-.023),q[...,2]-O[2],.0045,.002),-ex(np.maximum(np.abs(q[...,0])-.0165,np.abs(q[...,1]-y)-.0135),q[...,2]-O[2],.02,.001));pin=lambda q:cone(q,(-.018,y,O[2]),(.018,y,O[2]),.0028,.0028)
    sol(k,'belt',lambda q:np.minimum(np.minimum(ex(np.abs(q[...,1]-y)-w,ring(q)-.003,.0040,.0020),bk(q)),pin(q)),(-.22,y-.04,-.19),(.22,y+.04,.20),.0028,1700,[(None,c),(lambda P,N:(np.abs(np.abs(P[...,1]-y)-(w-.004))<.0010)*.6,mixc(c,'#ffffff',.3)),(lambda P,N:(np.minimum(bk(P),pin(P))<.0012)*1.,buckle)],kd='leather',tex=224,wt=w_jkp)
from suit import w_jk as w_jkp
def coat_plain(c,edge,inn,extra=None):
    def f(k):
        def o(s,x,y):
            t=np.ones(s+(3,))*raw_(c)*(1.05-.12*y)[...,None]
            for q in(4,896):t=over(t,stroke(s,[(q,0),(q,620)],10),raw_(edge))
            t=over(t,stroke(s,[(0,612),(900,612)],8)*.9,raw_(edge));t=over(t,stroke(s,[(450,0),(450,620)],3)*.8,raw_('#060608'));t=over(t,stroke(s,[(455,0),(455,620)],1.5)*.5,raw_(mixc(c,'#ffffff',.35)));return extra(s,x,y,t) if extra else t
        return TL.cloth(k,o,lambda s,x,y:TL.grd(y,(0,raw_(inn)*.7),(1,raw_(inn)*1.2)))
    return f
def dots(k,name,pts,r,c,g=.004,th=.0055,tris=700,hole=None): # ボタン
    P=[surf(x,y,g) for x,y in pts];P=[V(p[0]*(1 if x>=0 else -1) if 0 else x,p[1],p[2]) for p,(x,y) in zip(P,pts)];lo=np.min(P,0)-.014;hi=np.max(P,0)+.014
    sol(k,name,lambda q:np.min([ell(q,p,(r,r,th)) for p in P],0),tuple(lo),tuple(hi),.0019,tris,[(None,c)]+([(lambda A,N:np.min([np.hypot(A[...,0]-p[0],A[...,1]-p[1]) for p in P],0)<r*.45,hole)] if hole else []),bone=1,tex=128)
# ---- 3 元帥 ----
def bd_mar(k):
    c,S_=k['j'],k['sil'];hl=k['jh']
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);f=(z>0)*1.;L=lambda q,w,c_,a=1.,X=x:over(t,one_(sline(X,y,q,w))*f*a,raw_(c_))
        t=over(t,ss(.0006,-.0006,psdf(ax,y,[(0,.86),(.060,.86),(.060,1.10),(.084,1.30),(.096,1.44),(.070,1.52),(0,1.52)]))*f*1.,raw_(mixc(c,hl,.06)));q=[(.060,.86),(.060,1.10),(.084,1.30),(.096,1.44),(.070,1.52)];t=L(q,.0044,S_,1.,ax);t=L([(0,.9),(0,1.45)],.0012,'#060608');b=(z<0)*1.;t=over(t,one_(sline(ax,y,[(.055,.9),(.050,1.1),(.10,1.46)],.0014))*b,raw_('#08080b'));return t
    jacket(1.00,front=fr,vent=0,folds=.75,two=.005,y1=1.515,lo=(38,56))
    dots(k,'btn',[(s*x,y) for x,y in((.044,1.085),(.050,1.165),(.060,1.245),(.069,1.325),(.073,1.40)) for s in(1,-1)],.0088,S_,g=.003,hole=mixc(S_,'#000000',.35))
    # 立ち襟
    cz=-.010
    def cf(q):
        x,y,z=q[...,0],q[...,1],q[...,2];d=(np.hypot(x/.083,(z-cz)/.084)-1)*.083;return smax(ex(np.maximum(y-1.560+.012*ss(0,.08,z),1.470-y),d,.0050,.0020),.0035-np.abs(x)-(z<0)*9,.002)
    sol(k,'collar',cf,(-.10,1.46,-.11),(.10,1.58,.09),.0022,1200,[(None,mixc(c,hl,.10)),(lambda P,N:(P[...,1]>1.5525-.012*ss(0,.08,P[...,2]))*1.,'sil'),(lambda P,N:(np.abs(P[...,0])<.007)*(P[...,2]>0)*1.,'sil'),(lambda P,N:(np.hypot(np.abs(P[...,0])-.034,P[...,1]-1.516)<.008)*(P[...,2]>0),'sil')],kd='cloth',bone=1,tex=192)
    # 肩章
    def ep(q):
        q=ab(q);D=V(.93,-.36,0);O_=V(.112,1.507,-.012);u=(q-O_)@D;h=(q-O_)@V(.36,.93,0);z=q[...,2]+.012;w=np.where(u>.098,.043-.0*u,.030);bd=ex(np.maximum(np.maximum(np.abs(z)-.028,u-.105),-u),h-.012,.0055,.002);pad=ex(np.hypot(np.maximum(np.abs(u-.108)-.000,0),z)-.043,h-.0125,.0075,.003);fr_=9.
        for i in range(11):
            a=np.pi*(i/10-.5);p=O_+D*(.108+.041*np.cos(a))+V(.36,.93,0)*.010+V(0,0,.041*np.sin(a));fr_=np.minimum(fr_,cone(q,p,p+V(.010,-.040,0)+V(0,0,.004*np.sin(a)),.0052,.0044))
        return np.minimum(np.minimum(bd,pad),fr_)
    def epp(kk):
        q=ab(kk['P']);t=metal(S_,'#ffffff',spec=.8)(kk);D=V(.93,-.36,0);O_=V(.112,1.507,-.012);u=(q-O_)@D;z=q[...,2]+.012;h=(q-O_)@V(.36,.93,0);t=over(t,((u<.066)&(np.abs(z)<.021)&(h>.013))*1.,raw_(mixc(c,hl,.12)));r=np.hypot(u-.108,z);t=over(t,((r<.026)&(r>.021)&(h>.013))*.8,raw_('#4a5060'));t=over(t,((np.abs(np.abs(z)-.012)<.0016)&(u<.066)&(h>.013))*1.,raw_(S_));return t
    for sd in(1,-1):xs('ep%d'%sd,lambda q,sd=sd:np.where(q[...,0]*sd>0,ep(q),.3),(.09,1.38,-.075) if sd>0 else(-.30,1.38,-.075),(.30,1.55,.055) if sd>0 else(-.09,1.55,.055),.0025,900,epp,'metal',wt=SHO(sd),head=False,tex=176)
    # 飾緒（右肩から胸へ）
    A=[V(-.150,1.470,.052),surf(-.128,1.40,.016)*V(1,1,1),surf(-.100,1.315,.014),surf(-.074,1.285,.013),surf(-.052,1.335,.010),surf(-.046,1.385,.008)];A=[V(a[0],a[1],a[2]) for a in A];tubep('ai1',A,.0050,cordp(S_,mixc(S_,'#000000',.45)),n=200,m=16,lo=(34,7),kd='metal')
    B=[V(-.152,1.468,.050),surf(-.136,1.37,.017),surf(-.110,1.265,.015),surf(-.076,1.235,.014),surf(-.050,1.30,.011),surf(-.044,1.375,.009)];tubep('ai2',B,.0050,cordp(S_,mixc(S_,'#000000',.45)),n=200,m=16,lo=(34,7),kd='metal')
    for i,(x,y) in enumerate(((-.090,1.270),(-.074,1.262))):p=surf(x,y,.016);tubep('tip%d'%i,[p,p+V(.002,-.030,.002),p+V(.003,-.058,.001)],[.0045,.0062,.0024],lambda kk:np.ones(kk['shape']+(3,))*raw_(S_),n=40,m=14,lo=(8,7),kd='metal')
    # 略綬と勲章
    M=[('#8c2030',.0),('#c8ccd8',.0),('#2a4a80',.0)]
    plate(k,'ribbon',[dict(m=0,poly=[(.098,1.372),(.146,1.372),(.146,1.392),(.098,1.392)],g=.004,th=.006,c='sil',o=.004,b=.001,**{'in':[([(.100,1.374),(.113,1.374),(.113,1.390),(.100,1.390)],'#7c1626'),([(.115,1.374),(.129,1.374),(.129,1.390),(.115,1.390)],'#d8dce6'),([(.131,1.374),(.144,1.374),(.144,1.390),(.131,1.390)],'#24406e')]})]+[dict(m=0,poly=[(x-.006,1.370),(x+.006,1.370),(x+.004,1.346),(x-.004,1.346)],g=.004,th=.003,c=q,o=.004,b=.0008) for x,q in((.108,'#7c1626'),(.134,'#24406e'))],tris=360,tex=128)
    def md(q):
        d=9.
        for x in(.108,.134):
            O_=surf(x,1.335,.010);p=q-O_;d=np.minimum(d,ex(gear2(p[...,:2],.0110,5,.28)*.7,p[...,2],.0026,.001))
        return d
    xs('medal',md,(.090,1.31,.06),(.152,1.36,.15),.0014,420,metal(S_,'#ffffff',spec=.9),'metal',head=False,tex=80)
    # 斜めの革帯とベルト
    pts=[(-.142,1.452),(-.100,1.36),(-.030,1.225),(.045,1.095),(.092,1.03)]
    def sb(s_):
        o=[V(x,y,s_*(float(SJ.z(np.array(abs(x)),np.array(y),.010)) if s_>0 else float((lambda f:(f[2]+.010)*(1-min(abs(x)/(f[0]),.95)**SJ.n)**(1/SJ.n))(SJ.f(y))))) for x,y in(pts if s_>0 else [(a,b) for a,b in pts])];return o
    F_=sb(1);
    def strap(q,L):
        d=9.
        for a,b in zip(L[:-1],L[1:]):
            a=np.array(a);b=np.array(b);D=b-a;l=np.linalg.norm(D);D/=l;t=np.clip((q-a)@D,0,l);p=q-a-t[...,None]*D;N=V((a+b)[0]*.6,0,(a+b)[2]);N/=np.linalg.norm(N);T=np.cross(D,N);d=np.minimum(d,ex(np.abs(p@T)-.0125,p@N,.0032,.0015)+np.linalg.norm(p-(p@T)[...,None]*T-(p@N)[...,None]*N,axis=-1)*.8)
        return d
    sol(k,'strap',lambda q:strap(q,F_),(-.19,1.0,.0),(.14,1.50,.19),.0026,700,[(None,'#1c1d24')],kd='leather',bone=1,tex=160)
    beltp(k,'#1a1b21',S_,y=1.020,w=.022,off=.006)
    for sd in(1,):pass
    plates(k,'cuffb','fal',[dict(full=(.176,.182),g=.001,th=.004,c='sil'),dict(full=(.190,.200),g=.001,th=.004,c='sil')],600,tex=96)
    boots(k,'#15161b','#9aa2b4',top=.285)
    AV=[(.0110,1.7400),(.0200,1.7510),(.0640,1.7510),(.0750,1.7420),(.0710,1.7180),(.0540,1.7000),(.0330,1.7010),(.0170,1.7180)]
    glasses(k,AV,S_,'#8494ae','#e4ecf8',w=.0026);hair(k,'#1a1a20','#a4aaba',vol=.7);cap(k,c,hl,S_)
def cap(k,c,hl,S_):
    import export
    export.HB.append((2,(0,1.800,.0),True));O=V(0,1.806,.004);R=rot(.09,0,0);L=lambda P:(P-O)@R
    def rr(q,a,b):return (np.hypot(q[...,0]/a,q[...,2]/b)-1)*a
    def f(P):
        q=L(P);x,y,z=q[...,0],q[...,1],q[...,2];b=ex(np.maximum(y-.040,-.004-y),rr(q,.1000,.1235),.0055,.002);up=.034*ss(-.10,.15,z)+.004;t=np.clip((y-.034)/.050,0,1);a=lerp(.1005,.150,t**.8);bb=lerp(.124,.170,t**.8);cr=smax((np.hypot(x/a,(z-.006*t)/bb)-1)*a*.8,y-.080-up*np.clip(1,0,1)-.006*(1-np.clip((x/.15)**2+(z/.17)**2,0,1)),.006);cr=smax(cr,.030-y,.004)
        # 前のつば
        w=np.arctan2(x/.100,z/.1235);rv=np.hypot(x/.100,z/.1235);sl=y+.002+.62*np.maximum(rv-1,0)*.123;vz=ex(np.maximum((rv-1.0-.46*np.sqrt(np.clip(np.cos(w*1.38),0,1)))*.105,(.93-rv)*.1),sl,.0030,.0012);vz=np.where(z>0,vz,9.);return np.minimum(np.minimum(b,cr),vz)
    def p(kk):
        q=L(kk['P']);x,y,z=q[...,0],q[...,1],q[...,2];t=cl(c,hl,.6)(kk);band_=(y<.041)&(y>-.005)&(np.abs(rr(q,.1000,.1235))<.009);t=over(t,band_*1.,raw_(k['bandc']));t=over(t,(band_&((np.abs(y-.036)<.0026)|(np.abs(y-.001)<.0026)))*1.,raw_(S_));rv=np.hypot(x/.100,z/.1235);vis=(z>0)&(y<.0+.0)&(rv>1.03)&(y<-.0005);g=metal('#0e0f13','#e8eefc',spec=.75)(kk);t=np.where(vis[...,None],g,t);w=np.arctan2(x/.100,z/.1235);ed=(rv-1.0-.46*np.sqrt(np.clip(np.cos(w*1.38),0,1)));t=over(t,(vis&(ed>-.05))*1.,raw_(S_));up=.034*ss(-.10,.15,z)+.004;edge=np.abs(y-.076-up)<.0034;r2=np.hypot(x/.150,(z-.006)/.170);t=over(t,(edge&(r2>.93))*1.,raw_(S_));return t
    xs('cap',f,(-.17,1.74,-.19),(.17,1.96,.215),.0029,3600,p,'cloth',wt=one(44),head='low',tex=352)
    def e(P):
        q=L(P)-V(0,.066,.158);q=q@rot(-.42,0,0);x,y,z=np.abs(q[...,0]),q[...,1],q[...,2];d=ell(q,(0,0,0),(.0125,.0165,.007))
        for i in range(4):d=np.minimum(d,cone(np.stack([x,y,z],-1),(.006,-.006+i*.0055,0),(.046-.007*i,.006+i*.0105,-.007),.0042,.0016))
        d=np.minimum(d,ex(np.hypot(x,y+.021)-.0125,z+.001,.0035,.001));return d
    def ep_(kk):
        q=(L(kk['P'])-V(0,.066,.158))@rot(-.42,0,0);t=metal(S_,'#ffffff',spec=.95)(kk);return over(t,((np.hypot(q[...,0],q[...,1]+.021)<.0085)&(q[...,2]>-.001))*1.,raw_('#1a1c24'))
    xs('eagle',e,(-.07,1.80,.10),(.07,1.94,.215),.0017,900,ep_,'metal',wt=one(44),head='low',tex=128)
    cd=[]
    for a in np.linspace(-1.25,1.25,15):
        cd.append(O+R@V(.1075*np.sin(a),.010-.012*np.cos(a*1.2),.1315*np.cos(a)))
    tubep('chin',cd,.0042,cordp(S_,mixc(S_,'#000000',.4)),wt=one(44),head='low',n=200,m=14,lo=(34,6),kd='metal')
# ---- 4 執行人 ----
def bd_exe(k):
    c,S_=k['j'],k['sil'];hl=k['jh']
    def op(y):return np.interp(y,[1.0,1.30,1.38,1.52],[.0,.0,.12,.50])
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];f=(z>0)*1.;L=lambda q,w,c_,a=1.,X=x,g=f:over(t,one_(sline(X,y,q,w))*g*a,raw_(c_))
        t=L([(.052,1.0),(.060,1.20),(.072,1.34),(.078,1.42)],.0022,'#050507');t=L([(.058,1.0),(.066,1.20),(.078,1.34)],.0011,mixc(c,hl,.7),.8);ax=np.abs(x);t=L([(.0,1.375),(.09,1.360),(.19,1.385)],.0018,'#050507',1.,ax,(z<0)*1.);t=L([(.0,1.369),(.09,1.354),(.19,1.379)],.0010,mixc(c,hl,.6),.7,ax,(z<0)*1.);return t
    jacket(.985,kd='cloth',front=fr,open_=op,vent=0,lo=(40,60),y1=1.515)
    jacket(1.30,off=-.007,name='vest',two=0,lo=(16,40),vent=0,folds=.2,cc='#101116',y1=1.52,pin=0,seam=0)
    # 大きく立てた襟
    cz=-.012
    def cf(q):
        x,y,z=q[...,0],q[...,1],q[...,2];t=np.clip((y-1.46)/.17,0,1);a=lerp(.094,.128,t**.8);b=lerp(.094,.122,t**.8);d=(np.hypot(x/a,(z-cz-.004*t)/b)-1)*a;w=np.abs(np.arctan2(x/a,(z-cz)/b));tp=1.632-.030*ss(1.6,2.9,w)-.020*ss(1.0,.5,w);return smax(ex(np.maximum(y-tp,1.455-y),d,.0048,.0020),(.60+.10*t-w)*.09,.003)
    sol(k,'collar',cf,(-.15,1.445,-.155),(.15,1.65,.13),.0026,1900,[(None,mixc(c,hl,.08)),(lambda P,N:(np.linalg.norm(P*V(1,0,1)-V(0,0,cz),axis=-1)<.094+.034*np.clip((P[...,1]-1.46)/.17,0,1)**.8-.0005)*1.,k['inn'])],kd='leather',bone=1,tex=256)
    LP=[(.026,1.505),(.050,1.500),(.098,1.452),(.126,1.430),(.100,1.395),(.060,1.340),(.022,1.310),(.030,1.40)]
    lapel(k,mixc(c,hl,.12),mixc(c,hl,.45),LP,g=.004,tw=.0022)
    # 右に寄せた留め具
    Y=(1.285,1.205,1.125,1.060);X=[np.interp(y,[1.0,1.2,1.34],[.052,.060,.072]) for y in Y]
    plate(k,'buckles',[dict(m=0,poly=[(x-.040,y-.0085),(x+.032,y-.0085),(x+.032,y+.0085),(x-.040,y+.0085)],g=.003,th=.0045,c=mixc(c,'#000000',.25),o=.004,b=.0012) for x,y in zip(X,Y)]+[dict(m=0,poly=[(x-.014,y-.0125),(x+.012,y-.0125),(x+.012,y+.0125),(x-.014,y+.0125)],g=.006,th=.0055,c='sil',o=.004,b=.0012,**{'in':[([(x-.009,y-.0078),(x+.007,y-.0078),(x+.007,y+.0078),(x-.009,y+.0078)],mixc(c,'#000000',.3))]}) for x,y in zip(X,Y)],tris=700,tex=192,kd='leather',s=.0020)
    beltp(k,'#121318',S_,y=1.012,w=.020,off=.006)
    # 肩章ふうの革のつまみ、袖の締め帯
    plates(k,'tab','ual',[dict(a=88,poly=[(-14,-.10),(14,-.10),(14,.018),(0,.030),(-14,.018)],g=.002,th=.005,c=mixc(c,hl,.10),trim=mixc(c,hl,.4),tw=.0025)],240,tex=96,kd='leather')
    plates(k,'cufs','fal',[dict(full=(.150,.168),g=.001,th=.005,c=mixc(c,'#000000',.3)),dict(a=80,poly=rect(9,.146,.172,.002),g=.005,th=.005,c='sil'),dict(full=(.198,.212),g=.000,th=.005,c=mixc(c,hl,.12))],700,tex=128,kd='leather')
    # 右の腿の拳銃
    plates(k,'hol','thl',[dict(full=(.100,.116),g=.002,th=.005,c='#0f1014'),dict(full=(.215,.229),g=.002,th=.005,c='#0f1014'),dict(a=92,poly=[(-26,.075),(24,.075),(20,.250),(-14,.262),(-26,.21)],g=.006,th=.026,c='#1a1b21',trim=mixc(c,hl,.5),tw=.003,b=.006),dict(a=92,poly=[(-18,.015),(10,.030),(8,.080),(-14,.080)],g=.014,th=.016,c='#2c2f38',b=.005,ln=[([(-14,.030),(6,.042)],.002,'#0a0a0d'),([(-14,.045),(6,.056)],.002,'#0a0a0d')])],1100,tex=192,kd='leather',mir='R')
    boots(k,'#17181d','#9aa2b4',top=.25,strap=(.07,.15));glasses(k,SLIM,S_,'#0a0b10','#3c4658');hair(k,'#17171c','#a2a8b8')
# ---- 5 仲介人 ----
def bd_fix(k):
    G_,c,hl=k['sil'],k['vest'],k['vh']
    def fr(P,t,kk):
        x,y,z=P[...,0],P[...,1],P[...,2];ax=np.abs(x);f=(z>0)*1.;V_=[(0,1.165),(.022,1.205),(.070,1.36),(.088,1.52)];arm=[(.200,1.18),(.166,1.27),(.142,1.36),(.130,1.44),(.122,1.52)];m=np.where(z>0,(psdf(ax,y,V_+[(0,1.6)])>0)&(psdf(ax,y,arm+[(.4,1.6),(.4,1.18)])>0),(psdf(ax,y,arm+[(.4,1.6),(.4,1.18)])>0)&(y<1.445-.10*ax))*1.
        w=over(t,np.ones(m.shape),raw_(k['shirt']));w=tone(np.ones(m.shape+(3,))*raw_(k['shirt']),kk['h'],kk['sc'],cav=.42,sheen=.2,edge=.2,hl='#ffffff',light=(-.4,-1));w=over(w,one_(sline(ax,y,[(0,.9),(0,1.5)],.012))*f*.10,raw_('#8a8694'))
        back=TL.grd(np.clip((y-1.0)/.45,0,1),(0,raw_(k['back'])*.8),(1,raw_(k['back'])*1.25));t=np.where((z<0)[...,None],t*0+t/raw_(c)*raw_(k['back']),t);t=lerp(w,t,m[...,None]);L=lambda q,wd,c_,g=f,a=1.:over(t,one_(sline(ax,y,q,wd))*g*a,raw_(c_))
        t=L(V_,.0040,mixc(c,hl,.65));t=L(arm,.0030,mixc(c,hl,.55),np.ones(m.shape)*(y>1.18));t=L([(0,.9),(0,1.165)],.0014,'#050507');t=L([(.050,1.300),(.092,1.312)],.010,mixc(c,hl,.30));t=L([(.050,1.295),(.092,1.307)],.0014,'#050507');t=L([(.058,1.078),(.108,1.092)],.011,mixc(c,hl,.30));t=L([(.058,1.072),(.108,1.086)],.0014,'#050507');t=L([(.02,1.12),(.07,1.115)],.012,mixc(c,hl,.25),(z<0)*1.);return np.concatenate([t,((1-m)*.30)[...,None]],-1)
    jacket(.955,front=fr,cc=c,hl=hl,vent=0,folds=.7,lo=(46,68),seam=0,pin=0,two=.004)
    collar(k,k['shirt'],'#888',drop=.056);tie(k,k['tie'],k['tie2'],1.150,.027,clip='sil',g=.0,knot=1.476)
    dots(k,'btn',[(0,y) for y in(1.130,1.085,1.040,.995)],.0070,G_,g=.002)
    # 革のサスペンダー。前は2本、背で交わる
    BR=k['br'];pf=[(.112,1.500),(.106,1.40),(.100,1.25),(.098,1.10),(.096,1.005)]
    seg=lambda L,w:[(x-w,y) for x,y in L]+[(x+w,y) for x,y in L[::-1]]
    plate(k,'sus',[dict(poly=seg(pf,.0095),g=.003,th=.004,c=BR,trim=mixc(BR,'#ffffff',.22),tw=.0020,o=.0,b=.001),dict(poly=[(.086,1.235),(.114,1.235),(.114,1.262),(.086,1.262)],g=.006,th=.004,c='sil',o=.0,b=.001,**{'in':[([(.091,1.240),(.109,1.240),(.109,1.257),(.091,1.257)],BR)]}),dict(poly=[(.083,.985),(.109,.985),(.109,1.018),(.083,1.018)],g=.005,th=.005,c='sil',o=.0,b=.0015)],tris=900,tex=224,s=.0022,kd='leather')
    plate(k,'susb',[dict(m=0,poly=[(s*(.112-.008),1.500),(s*(.112+.010),1.500),(s*(-.082+.010),1.005),(s*(-.082-.010),1.005)],g=.003+.001*(s>0),th=.004,c=BR,trim=mixc(BR,'#ffffff',.22),tw=.0020,o=.0,b=.001) for s in(1,-1)]+[dict(m=0,poly=[(0,1.260),(.024,1.232),(0,1.200),(-.024,1.232)],g=.006,th=.006,c='sil',o=.0,b=.002)],back=True,tris=900,tex=224,s=.0022,kd='leather')
    # 袖をとめる帯、カフスと腕時計、懐中時計の鎖
    plates(k,'garter','ual',[dict(full=(.150,.163),g=-.006,th=.006,c='#17181d'),dict(a=60,poly=rect(8,.146,.167,.002),g=-.002,th=.005,c='sil')],420,tex=96,kd='leather')
    A=[surf(.002,1.085,.006),surf(.030,1.050,.008),surf(.060,1.052,.008),surf(.084,1.082,.006)];chain('chain',A,.0019,G_,hi='#fff4c8',n=24)
    watch(k,G_,'#f0ece0','#fff4c8',big=1.);glasses(k,SLIM,G_,'#1a140c','#5a4a2c');hair(k,'#1a1a1e','#aeb0b8')
exec(open('dos7.py').read())
LK=dict(mask=maskc('#14161c','#6c7890','#c6d2e4','#6e1626'),g=.0)
S=dict(bd_god=dict(j='#23242d',jh='#6b7184',vest='#2b2d38',t='#1e1f27',th='#5d6374',pin='#5b6172',shirt='#f4f2f6',red='#74101f',red2='#a8263c',sil='#d3d8e2',coat='#1c1d25',hat='#22232b',hath='#7a8092',bandc='#33353f',mask=('#16181e','#5c6474','#7f93ac','#741627'),img=lambda i:oimg('bd_god_%d'%i)),
bd_gik=dict(id='bd_gik',j='#242023',jh='#6f6468',t='#1f1c1f',th='#625a5e',pin=None,shirt='#4a1218',shirth='#8c3a40',tie='#6a0f1e',tie2='#b8402e',sil='#e4dcd4',trim='#8a6a50',gl='#a8783c',mask=('#18150f','#6a6152','#97866a','#7a2410'),ramp=['#0c0a0c']*4,C=dict(cuff='#5a161e')),
bd_mar=dict(j='#1f222c',jh='#6d778c',t='#1b1d25',th='#5a6274',pin=None,sil='#cfd5e0',bandc='#14161c',mask=('#16181e','#5c6474','#7f93ac','#22466e'),C=dict(cuff='#1f222c',btn='#cfd5e0')),
bd_exe=dict(j='#1c1e25',jh='#8890a2',t='#181a20',th='#5a6172',pin=None,sil='#98a0b0',inn='#0f1014',mask=('#14161b','#4e5563','#5f7088','#2c3440'),C=dict(lea=1,cuff='#101116',btn='#1c1e25')),
bd_fix=dict(j='#e9e6ee',jh='#ffffff',t='#23242c',th='#666c7c',pin=None,vest='#24262e',vh='#767c8e',back='#33363f',shirt='#eeebf2',tie='#1c1d25',tie2='#4a4e5c',sil='#d8a42c',br='#4a2e22',mask=('#16171c','#5a5e68','#8a7c5a','#7a5c10'),C=dict(cuff='#f4f2f6',sleeve='#e9e6ee')))
FN=dict(bd_god=(bd_god,coat_god),bd_gik=(bd_gik,None),bd_mar=(bd_mar,lambda k:coat_plain(k['j'],k['sil'],k.get('inn','#3a4150'))(k)),bd_exe=(bd_exe,lambda k:coat_plain(k['j'],mixc(k['j'],k['jh'],.35),k.get('coat2','#2a303a'))(k)),bd_fix=(bd_fix,None))
def setup(ID,k):
    C.update({a:k[a] for a in('j','jh','t','th','pin') if a in k});C.update(k.get('C',{}));repaint(('mask',),maskc(*k['mask']),not k.get('maskglow'));g=k.get('glove');
    if g:repaint(('hand',),lambda c,p:raw_(g)*(c.max()/.16))
    k.setdefault('ramp',['#111111']*4)
S.update(S7);FN.update(FN7)
def dye(i,o,**q):
    C_={**S[o].get('C',{}),**q.pop('C',{})};S[i]={**S[o],**q,'of':o,'C':C_};n=S[i]
    if o in S7:C_.setdefault('cuff',None);C_['cuff']=mixc(n['j'],'#000000',.35);n['ramp']=['#0a0a0c',n['j'],n['t'],n['jh']]
dye('c_god','bd_god',glove='#d6d0c4',hairc=('#cfcac0','#ffffff'),j='#dcd7cb',jh='#fffdf6',vest='#cfc9ba',t='#d8d3c6',th='#fffdf4',pin='#a89e86',shirt='#fbf8f0',red='#0f5638',red2='#d0a448',sil='#d8b050',coat='#e0dbcf',hat='#dcd7cb',hath='#ffffff',bandc='#14583e',mask=('#2c2c2b','#7c7a74','#c89c48','#14583e'),img=lambda i:oimg('c_god_%d'%i),C=dict(shoe='#d8d2c6',shoeh='#ffffff',btn='#d8b050',cr='#fffdf4',ln='#6a6250'))
dye('c_kokuyo','bd_god',j='#1c1722',jh='#7a6a8c',vest='#241c2c',t='#18131e',th='#5e5070',pin='#a8843c',shirt='#1a121c',red='#a01226',red2='#f0c25a',sil='#f0c25a',coat='#16111c',hat='#1c1722',hath='#8a789c',bandc='#8a1022',mask=('#141018','#5c4e6a','#e0ac48','#8a1022'),img=lambda i:oimg('c_kokuyo_%d'%i),C=dict(btn='#f0c25a',cuff='#8a1022'))
dye('c_gik','bd_gik',hairc=('#121a30','#5aa0e0'),id='c_gik',j='#16213c',jh='#5e7eb4',t='#131c33',th='#50689a',shirt='#0e2450',shirth='#3a6ab4',tie='#17407e',tie2='#6ad0ea',sil='#d4deea',trim='#5a80b0',gl='#a8bcd8',mask=('#0e1522','#56688a','#90a8cc','#1c4c98'),C=dict(cuff='#17407e'))
dye('c_mar','bd_mar',bootc=('#d6dbe4','#ffffff'),glove='#d6dbe4',hairc=('#24262e','#c8ccd8'),j='#dfe3eb',jh='#ffffff',t='#d2d8e2',th='#ffffff',sil='#d8b050',bandc='#c4cad6',inn='#8a94a8',mask=('#2c313c','#7c8698','#d0a848','#8a6a20'),C=dict(shoe='#d6dbe4',shoeh='#ffffff',cuff='#dfe3eb',btn='#d8b050',cr='#ffffff',ln='#6c7484'))
dye('c_exe','bd_exe',bootc=('#2c1a10','#b08860'),glove='#3a2416',hairc=('#2a1a12','#b88c64'),j='#432818',jh='#c89a70',t='#2c1b12',th='#8a6244',sil='#c89a5a',inn='#241409',coat2='#3a2414',mask=('#1e140c','#6a4e36','#a88058','#5a3418'),C=dict(shoe='#2c1a10',shoeh='#b08860',cuff='#2a1810',btn='#5a3620'))
dye('c_fix','bd_fix',glove='#3c1a24',hairc=('#4a1826','#e08a50'),j='#ece2d6',t='#4e1f2c',th='#8e4a5a',vest='#5e1628',vh='#c06a80',back='#74283c',shirt='#ecd8c2',tie='#1e080e',tie2='#d8a848',sil='#e0b450',br='#33201a',mask=('#1c0e12','#6a4650','#b08a48','#7a1c34'),C=dict(shoe='#3a141e',shoeh='#c08090',cuff='#ecd8c2',sleeve='#e6cdb4'))
dye('c_enf','bd_enf',bootc=('#16264a','#6a90d0'),j='#1a2a4a',jh='#6484b8',t='#15223c',th='#4c6696',arm='#34466a',red='#174080',redl='#3a84e0',glow='#3ab0ff',C=dict(shoe='#16264a',shoeh='#7aa0e0'))
dye('c_iro','bd_iro',a0='#283018',a1='#46502c',a2='#66723e',a3='#a4aa7c',glow='#ffb020')
dye('c_kinko','bd_iro',a0='#15151a',a1='#26262d',a2='#33333c',a3='#e6b84c',glow='#ffc030')
dye('c_ops','bd_ops',bootc=('#6e6044','#dccfa8'),glove='#7a6a4c',j='#8c7852',jh='#e6d6b0',t='#80704c',th='#cebb90',a0='#6c5e40',a1='#8c7c5a',a2='#a49068',a3='#dccfb2',glow='#ff6a3a',C=dict(shoe='#6e6044',shoeh='#dccfa8'))
dye('c_aft','bd_aft',bootc=('#1b4480','#8ab8e8'),glove='#1b4480',j='#1e4c8c',jh='#8ab8e8',t='#1b4480',th='#6a9cd4',acc='#ffd840',accd='#b88c10',a1='#2a5696',a2='#5a88c0',a3='#eef6ff',glow='#fff0a0',ref=('#fff6b8','#fffad8'),C=dict(shoe='#1b4480',shoeh='#9ac4f0'))
dye('c_mkt','bd_mkt',bootc=('#1c4030','#74aa90'),j='#1f4636',jh='#74aa90',t='#18382c',th='#548a70',a0='#1c4030',a1='#2e5c48',acc='#d8b458',glow='#8ae0b0',lens='#2a5e4a',C=dict(shoe='#2a5a46',shoeh='#9ad0b4'))
dye('c_gho','bd_gho',bootc=('#b4bfce','#ffffff'),glove='#b4bfce',j='#c0cad8',jh='#ffffff',t='#b2bccb',th='#e8edf4',a0='#b0bac9',a1='#929eb0',acc='#6c788c',glow='#ff4a6a',C=dict(shoe='#b4bfce',shoeh='#ffffff'))
dye('c_was','bd_was',bootc=('#4a2616','#c08a60'),glove='#4a2616',j='#5e2f1a',jh='#c88a60',t='#4c2616',th='#a86e4c',w1='#2a7a74',w2='#d8641e',w3='#1e5c58',w4='#b04c14',a1='#74412a',a2='#c85a1c',a3='#b88a6a',rust='#5ac8c0',lens='#1e5854',C=dict(shoe='#4a2616',shoeh='#c08a60'))
if __name__=='__main__':
    ID=sys.argv[1];only=sys.argv[2:] or['x','c','t'];k=S[ID];import export,p3;setup(ID,k);f=FN[k.get('of',ID)]
    if 't' in only:export.export('t_'+ID,PARTS,2048,704)
    if k.get('of') is None and 0:pass
    if 'x' in only:f[0](k);export.export('x_'+ID,XP,2048,0)
    if 'c' in only and f[1]:p3.save_cape(f'out/{ID}-c.png',lambda:f[1](k))
