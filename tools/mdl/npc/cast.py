# ギャングとヤンキーの服で共通に使う道具。p1、p2 の形を借りて、塗りと寸法を替える
import p1,p2,inspect
from export import warp
from p2 import *
from scipy.ndimage import zoom,map_coordinates
from PIL import Image,ImageDraw,ImageFont,ImageFilter
BASE={}
for q in PARTS:BASE.setdefault(q['name'],q)
PARTS.clear()
GOLD='#d9a441';SIL='#a9aebb'
def zm(a,s):return zoom(a,(s,s)+(1,)*(a.ndim-2),order=1,mode='nearest') if s!=1 else a
def cloth(k,col,s=1,warm=0,**kw):
    """低い細かさで影を作り、細かい柄に重ねる。col: 色か、f(P)->rgb"""
    z=np.zeros(k['shape']+(3,));B=tone(z,k['h'],k['sc'],**kw);A=tone(z+1,k['h'],k['sc'],**kw)-B;P=zm(k['P'],s);A=np.stack([np.clip(A[...,i],1e-3,2)**(1+warm*g) for i,g in enumerate((-.42,.10,.55))],-1) if warm else A;c=col(P) if callable(col) else np.ones(P.shape[:2]+(1,))*hexc(col);return np.clip(c*zm(A,s)+zm(B,s),0,1)
def add_mesh(name,v,f,n,col,wt,kd='metal',mir=False):PARTS.append(dict(t='mesh',name=name,v=np.array(v,float),f=np.array(f),n=np.array(n,float),col=col,wt=wt,kd=K[kd],mir=mir))
def torus(c,ax,R,r,a=10,b=5,sx=1.,ref=None):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);u=np.array(ref if ref is not None else ([0,1,0] if abs(ax[1])<.9 else [1,0,0]),float);u-=ax*(u@ax);u/=np.linalg.norm(u);w=np.cross(ax,u);V_=[];N=[];F=[]
    for i in range(a):
        t=i/a*2*np.pi;d=u*np.cos(t)*sx+w*np.sin(t);d2=u*np.cos(t)+w*np.sin(t)
        for j in range(b):
            p=j/b*2*np.pi;V_.append(np.array(c)+d*R+(d2*np.cos(p)+ax*np.sin(p))*r);N.append(d2*np.cos(p)+ax*np.sin(p));i2=(i+1)%a;j2=(j+1)%b;F+= [[i*b+j,i2*b+j,i2*b+j2],[i*b+j,i2*b+j2,i*b+j2]]
    return np.array(V_),np.array(F),np.array(N)
def ball(c,r,a=12,b=8,sc=(1,1,1),R=np.eye(3)):
    V_=[];N=[];F=[]
    for j in range(b+1):
        for i in range(a):
            p=j/b*np.pi;t=i/a*2*np.pi;n=V(np.sin(p)*np.cos(t),np.cos(p),np.sin(p)*np.sin(t));V_.append(np.array(c)+R@(n*r*np.array(sc)));m=R@(n/np.array(sc));N.append(m/np.linalg.norm(m))
            if j<b:i2=(i+1)%a;F+=[[j*a+i,j*a+i2,(j+1)*a+i2],[j*a+i,(j+1)*a+i2,(j+1)*a+i]]
    return np.array(V_),np.array(F),np.array(N)
def join(L):
    o=0;V_=[];F=[];N=[]
    for v,f,n in L:V_.append(v);F.append(f+o);N.append(n);o+=len(v)
    return np.concatenate(V_),np.concatenate(F),np.concatenate(N)
def orient(m): # 面の向きを法線に合わせる
    v,f,n=m;g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*n[f].mean(1)).sum(1)<0;f=f.copy();f[bad]=f[bad][:,::-1];return v,f,n
SEG=None
def chain(name,pts,col,wt,L=.017,r=.0024,W=.62,seg=(9,5),push=None):
    pts=np.array(pts,float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];c=CubicSpline(l/l[-1],pts);t=np.linspace(0,1,600);q=c(t);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=int(s[-1]/(L*.72));M=[]
    for i in range(n+1):
        a=np.interp(s[-1]*i/n,s,t);p=c(a);d=c(a,1);d/=np.linalg.norm(d);o=V(p[0]*1.,0,p[2]) if push is None else V(*push(p));o-=d*(o@d);o/=np.linalg.norm(o)+1e-9;u=np.cross(d,o);ax=(o*.80+u*.60) if i%2 else (o*.80-u*.60);M.append(torus(p,ax,L*.5*W,r,*(SEG or seg),sx=1/W,ref=d))
    add_mesh(name,*orient(join(M)),col,wt)
# ---- 刺しゅう。色つきの絵に、糸の筋とふくらみを付ける ----
def stitch(im,ang=.9,px=1.):
    a=np.asarray(im,float)/255;y,x=np.mgrid[:a.shape[0],:a.shape[1]];l=a[...,:3].sum(-1);A=a[...,3];th=ang+1.1*np.round(l*3)
    ln=np.sin((x*np.cos(th)+y*np.sin(th))/px*2.4)*.5+.5;h=gaussian_filter(A,1.6*px)+.35*gaussian_filter(l*A,1.2*px);gy,gx=np.gradient(h);s=np.clip(-(gx*.6+gy)*2.2*px,-.5,.6);c=a[...,:3]*(.80+.26*ln+s)[...,None];return np.clip(c,0,1),A
def put(t,img,u,v): # img:(rgb,a) を 0..1 の座標 u,v で写す
    c,a=img;H,W=a.shape;xy=np.stack([v*(H-1),u*(W-1)]);m=((u>=0)&(u<=1)&(v>=0)&(v<=1))*1.;al=map_coordinates(a,xy,order=1,mode='constant')*m;cc=np.stack([map_coordinates(c[...,i],xy,order=1,mode='nearest') for i in range(3)],-1);return t+(cc-t)*al[...,None]
def tint(t,mask,u,v,col,k=1.):
    H,W=mask.shape;m=map_coordinates(mask,np.stack([v*(H-1),u*(W-1)]),order=1,mode='constant')*((u>=0)&(u<=1)&(v>=0)&(v<=1));return over(t,m*k,col)
def glyphs(s,font,size,vert=False,gap=0,pad=8):
    f=ImageFont.truetype(font,size)
    if vert:
        im=Image.new('L',(size+2*pad,(size+gap)*len(s)+2*pad));d=ImageDraw.Draw(im)
        for i,c in enumerate(s):
            b=d.textbbox((0,0),c,font=f);d.text((pad+(size-(b[2]-b[0]))/2-b[0],pad+i*(size+gap)+(size-(b[3]-b[1]))/2-b[1]),c,font=f,fill=255)
    else:
        b=ImageDraw.Draw(Image.new('L',(4,4))).textbbox((0,0),s,font=f);im=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),s,font=f,fill=255)
    return np.asarray(im)/255.
BOKU='/tmp/f/yuji-boku_17.ttf';PIRATA='/tmp/f/pirata-one.ttf';FRAK='/tmp/f/unifrakturcook.ttf'
def emb(mask,fill,edge=None,ew=5,px=1.5):
    m=Image.fromarray((mask*255).astype('u1'));H,W=mask.shape;o=np.zeros((H,W,4));
    if edge:e=np.asarray(m.filter(ImageFilter.MaxFilter(ew*2+1)).filter(ImageFilter.GaussianBlur(.8)))/255.;o[...,:3]=hexc(edge);o[...,3]=e
    f=np.array(hexc(fill));o[...,:3]=o[...,:3]*(1-mask[...,None])+f*mask[...,None];o[...,3]=np.maximum(o[...,3],mask);return stitch(Image.fromarray((o*255).astype('u1')),.6,px)
# ---- ペイズリー柄。1枚 512px ----
def drop(cx,cy,s,a,f=1):
    t=np.linspace(0,1,40);r=np.sin(np.pi*t**.62)**.9*.36;x=lerp(-.5,.5,t);bend=.34*t**2.2;L=[(x[i],bend[i]+r[i]*.9) for i in range(40)]+[(x[i],bend[i]-r[i]*.75) for i in range(39,-1,-1)];c,q=math.cos(a),math.sin(a);return [(cx+s*(X*c-Y*f*q),cy+s*(X*q+Y*f*c)) for X,Y in L]
def paisley(seed=1,N=512,Q=2):
    im=Image.new('L',(N*Q,N*Q));d=ImageDraw.Draw(im);M=[(128,128,190,.6,1),(384,384,190,3.7,1),(384,120,150,2.2,-1),(120,384,150,5.3,-1)]
    def wrap(fn):
        for ox in (-N,0,N):
            for oy in (-N,0,N):fn(ox,oy)
    def one_(ox,oy):
        for x,y,s,a,f in M:
            S=lambda k:[((px+ox)*Q,(py+oy)*Q) for px,py in drop(x,y,s*k,a,f)]
            d.polygon(S(1),fill=255);d.polygon(S(.86),fill=0);d.polygon(S(.76),fill=235);d.polygon(S(.52),fill=0);d.polygon(S(.36),fill=255)
            for q in drop(x,y,s*1.17,a,f)[::4]:X,Y=(q[0]+ox)*Q,(q[1]+oy)*Q;d.ellipse((X-4*Q,Y-4*Q,X+4*Q,Y+4*Q),fill=255)
            for q in drop(x,y,s*.645,a,f)[::4]:X,Y=(q[0]+ox)*Q,(q[1]+oy)*Q;d.ellipse((X-2.6*Q,Y-2.6*Q,X+2.6*Q,Y+2.6*Q),fill=0)
        for x,y,r in ((256,256,24),(0,0,24),(256,10,15),(10,256,15),(250,140,10),(20,130,9),(250,390,10),(500,390,9)):
            X,Y=(x+ox)*Q,(y+oy)*Q
            for i in range(8):A=i*np.pi/4;u,v=X+math.cos(A)*r*Q*.72,Y+math.sin(A)*r*Q*.72;e=r*Q*.36;d.ellipse((u-e,v-e,u+e,v+e),fill=255)
            e=r*Q*.42;d.ellipse((X-e,Y-e,X+e,Y+e),fill=0);e*=.55;d.ellipse((X-e,Y-e,X+e,Y+e),fill=255)
    wrap(one_);return np.asarray(im.resize((N,N),Image.LANCZOS))/255.
PAIS=paisley()
def tile(img,u,v):N=img.shape[0];return map_coordinates(img,np.stack([(v%1)*N,(u%1)*N]),order=1,mode='wrap')
def bandana_col(base,ink,u,v,edge=None):
    """u,v はメートル。1柄 9cm"""
    c=np.ones(u.shape+(1,))*hexc(base);c=over(c,tile(PAIS,u/.090,v/.090)*.92,ink)
    if edge is not None:
        e=edge # 端からの距離(m)
        c=over(c,1-ss(.0155,.0165,e),base)
        for a,b in ((.004,.0052),(.0125,.0137)):c=over(c,ss(a-.0004,a,e)*(1-ss(b,b+.0004,e)),ink)
        c=over(c,(np.hypot(((u/.0075)%1-.5)*.0075,e-.0088)<.0019)*1.,ink)
    return c
# ---- 肌 ----
SKT=Tor([(1.16,.146,.112,.10),(1.24,.156,.122,.10),(1.31,.160,.126,.104),(1.36,.156,.118,.110),(1.40,.136,.094,.114),(1.43,.104,.063,.112),(1.452,.078,.040,.104),(1.474,.061,.026,.094),(1.49,.052,.014,.084),(1.51,.044,.005,.075)],2.15)
def skintone(k,col,s=1,cav=.30,edge=.0,**kw):return cloth(k,col,s,warm=.8,cav=cav,edge=edge,hl='#ffe6d0',light=(-.35,-1.),sharp=.5,**kw)
def redden(t,m,k=.35):return over(t,m*k,t.mean((0,1))*V(1.0,.62,.52))
def chest(skin,bulk=1.,draw=None,s=2,y0=1.17):
    """首の付け根から胸。大胸筋、鎖骨、首の筋を盛る"""
    nv,nu=230,420;y=np.linspace(y0,1.505,nv);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=SKT.at(T,Y);X=P[...,0];ax=np.abs(X);fr=ss(-.2,.35,np.cos(T))
    h=.0135*bulk*np.exp(-((ax-.070)/.046)**4-((Y-1.318)/.052)**4)*fr;h-=.0075*np.exp(-(ax/.010)**2-((Y-1.32)/.06)**4)*fr
    yc=1.408+.22*np.maximum(ax-.02,0);h+=.0062*np.exp(-((Y-yc)/.0062)**2)*ss(.012,.028,ax)*(1-ss(.105,.135,ax))*fr;h-=.0055*np.exp(-((Y-yc+.0135)/.010)**2)*ss(.03,.05,ax)*fr # 鎖骨
    h-=.0060*np.exp(-(ax/.0105)**2-((Y-1.408)/.011)**2)*fr # のどの下のくぼみ
    ex=.014+(Y-1.41)*.42;h+=.0050*np.exp(-((ax-ex)/.0068)**2)*ss(1.405,1.43,Y)*(1-ss(1.485,1.505,Y))*fr*bulk
    for i in range(3):h+=.0055*np.exp(-((ax-.034)/.024)**4-((Y-1.243+.045*i)/.017)**4)*fr # 腹筋
    P=P+nrm(P,True)*h[...,None]
    def paint(k):
        t=skintone(k,skin,s);t=np.concatenate([t],0)
        return draw(t,zm(k['P'],s),zm(T,s)) if draw else t
    patch('chest',P,paint,'skin',lambda p:w_torso(p),True,(36,56),disp=h)
def arm(skin,bulk=1.,draw=None,s0=.10,s1=None,s=2):
    s1=LT+.012 if s1 is None else s1;nv,nu=300,220;a=np.linspace(s0,s1,nv);c=armc(a);c=np.stack([gaussian_filter(c[:,i],14,mode='nearest') for i in range(3)],-1);r=prof([-.09,-.05,.0,.06,.13,.20,.255,.285,.32,.37,.43,.50,.545,.58],[.030,.049,.0605,.0600,.0565,.052,.0445,.0425,.0465,.0490,.0425,.0330,.0290,.0290])(a);b=lerp(1,bulk,1-ss(.40,.54,a)*.7);P=limbloft(c,a,r*b*np.interp(a,[.3,.5,.56],[1,1.04,1.10]),r*b*np.interp(a,[.3,.5,.56],[1,.92,.80]),nu);th=np.arange(nu)/nu*2*np.pi;T,S_=np.meshgrid(th,a)
    # cos: 前(+z)、sin: 内側。二頭、三頭、前腕の筋
    d=lambda q:np.angle(np.exp(1j*(T-q)));h=.0075*bulk*np.exp(-(d(.15)/.75)**4-((S_-.155)/.070)**4)+.0060*bulk*np.exp(-(d(3.3)/.8)**4-((S_-.120)/.075)**4)-.0030*np.exp(-(d(1.45)/.22)**2-((S_-.15)/.08)**4)-.0030*np.exp(-(d(4.9)/.22)**2-((S_-.14)/.08)**4)+.0055*bulk*np.exp(-(d(5.2)/.6)**4-((S_-.355)/.055)**4)+.0035*np.exp(-(d(.9)/.6)**4-((S_-.35)/.06)**4)
    for q,w in ((.25,.6),(-.25,.7)):h+=.0016*np.exp(-(d(q+.9*(S_-.45))/.07)**2)*ss(.40,.44,S_)*(1-ss(.52,.55,S_)) # 腱
    P=disp_loft(P,h)
    for sg,L in ((1,True),(-1,False)):
        def paint(k,L=L):
            t=skintone(k,skin,s);return draw(t,zm(T,s),zm(S_,s),L) if draw else t
        patch('arm'+'RL'[L],P*V(sg,1,1),paint,'skin',w_arm(L),True,(40,26),not L,disp=h)
def bare(q,rings=()):
    d=box(q,(0,-.058,.0),(.0150,.045,.0395),.0145);d=smin(d,ell(q,(-.004,-.050,.022),(.018,.036,.026)),.014);d=smin(d,cone(q,(0,.020,0),(0,-.025,0),.0265,.030)*1.,.018)
    for i in range(4):
        a=fing(i);r=FG[i][3]*.93;f=np.minimum(np.minimum(cone(q,a[0]+V(0,.02,0),a[1],r*1.04,r*.98),cone(q,a[1],a[2],r*1.0,r*.92)),cone(q,a[2],a[3]+V(0,r*.8,0),r*.92,r*.80));d=smin(d,f,.0045);d=smin(d,ell(q,a[0]+V(.0095,-.002,0),(.0070,.012,.0088)),.004);d=smin(d,ell(q,a[1]+V(.0055,0,0),(.005,.0075,.0078)),.003);d=smin(d,cone(q,V(.0125,-.030,FG[i][0]*.55),a[0]+V(.0095,0,0),.0025,.0035),.006)
    t=np.minimum(cone(q,TH[0],TH[1],.0160,.0125),cone(q,TH[1],TH[2]+V(0,.010,-.003),.0122,.0100));d=smin(d,t,.010)
    for i,rr in rings:d=np.minimum(d,ringd(q,i,rr))
    return d
def ringd(q,i,k):
    a=fing(i);c=a[0]*.45+a[1]*.55;ax=a[1]-a[0];ax/=np.linalg.norm(ax);p=q-c;h=p@ax;ra=np.linalg.norm(p-h[...,None]*ax,axis=-1);d=smax(np.abs(ra-FG[i][3]*1.0)-.0020,np.abs(h)-.0036,.001);return np.minimum(d,box(p,(FG[i][3]+.002,0,0),(.0032,.0055,.0062),.002)) if k else d
def hands(skin,rings=(),wrap=None,draw=None,tris=2600,nail='#e9b9a4',metal=GOLD):
    f=lambda p:bare((p-HW)@HR,rings)
    def paint(k):
        q=(k['P']-HW)@HR;n=k['N']@HR;t=flat(k['shape'],skin);red=hexc(skin)*V(.98,.70,.62)
        for i in range(4):
            a=fing(i)
            for j,w in ((0,.010),(1,.0075),(2,.006)):t=over(t,np.exp(-(np.linalg.norm(q-a[j]-V(.010,0,0),axis=-1)/w)**2)*.45,red)
            t=over(t,np.exp(-(np.linalg.norm(q-a[3],axis=-1)/.012)**2)*.35,red);e=(q-a[3]-V(FG[i][3]*.62,.004,0));m=(1-ss(.0046,.0056,np.hypot(e[...,2]-0*e[...,1],e[...,1]*.75)))*(n[...,0]>.25);t=over(t,m,nail)
            for j in (1,2):t=over(t,np.exp(-((q[...,1]-a[j][1])/.0008)**2)*(np.abs(q[...,2]-a[j][2])<.009)*(n[...,0]>.3)*.4,red*.6)
        if draw:t=draw(t,q,n)
        if wrap:t=wrap(t,q,n)
        t=t*(1-.42*ss(.2,.9,k['ao'])[...,None]*V(.7,1,1))
        for i,rr in rings:m=(ringd(q,i,rr)<.0008);t=over(t,m*1.,hexc(metal)*(1)) if True else t
        return t
    def kd(vv):
        q=(vv*V(1,1,1)*np.where(vv[:,:1]<0,V(-1,1,1),V(1,1,1))-HW)@HR;o=np.full(len(vv),K['skin'])
        for i,rr in rings:o[ringd(q,i,rr)<.0008]=K['metal']
        if wrap:o[(q[:,1]>-.100)]=K['cloth']
        return o
    solid('hand',f,tuple(_l0),tuple(_h0),.0016,tris,paint,kd,(w_hand(True),w_hand(False)),256,mir=True)
_l0=HW-V(.09,.24,.10);_h0=HW+V(.12,.04,.12)
# ---- 服 ----
def shell(name,T,y0,y1,op,folds,paint,lo=(34,60),nv=330,nu=600,wt=None,R=.17,amp=.014,two=.007,closed=False,off=0,kd='cloth',ytop=None,fade=(.02,.06)):
    v=np.linspace(0,1,nv)[:,None];u=(np.arange(nu)/nu if closed else np.linspace(0,1,nu))[None]
    yy=lerp(y0,y1,v)
    if closed:th=2*np.pi*u+0*v
    else:a=op(yy[:,0],1)[:,None];b=2*np.pi-op(yy[:,0],-1)[:,None];th=a+(b-a)*u
    Y=lerp(y0,ytop(th) if ytop else y1,v)*np.ones(th.shape);P=T.at(th,Y,off);h=np.tanh(folds(th*R,Y,2*np.pi*R if closed else None)/amp)*amp if folds else 0*Y
    h=h*ss(y0,y0+fade[0],Y)*(1-ss(y1-fade[1],y1,Y));N=nrm(P,closed);P=P+N*h[...,None]
    patch(name,P,lambda k:paint(k,th,Y),kd,wt or sho_w,closed,lo,disp=h,two=two);return P,th,Y
def opn(T,ys,xs):
    f=PchipInterpolator(ys,xs)
    def g(y,sd):q=T.f(y);return np.arcsin(np.clip((f(np.clip(y,ys[0],ys[-1]))/q[...,0])**(T.n/2),0,1))
    return g
def ringtube(name,pts,ru,rv,paint,wt,nv=220,nu=60,lo=(48,9),kd='cloth',disp=None):
    """閉じた道に沿う管。ru: 上下、rv: 内外"""
    pts=np.array(pts,float);n=len(pts);c=CubicSpline(np.arange(n+1)/n,np.r_[pts,pts[:1]],bc_type='periodic')(np.arange(nv)/nv);d=np.roll(c,-1,0)-np.roll(c,1,0);P=np.stack([ring(c[i],d[i],V(0,1,0),nu,ru,rv) for i in range(nv)]);U,V_=np.meshgrid(np.arange(nu)/nu,np.arange(nv)/nv);h=disp(V_,U) if disp else 0*U
    P2=np.concatenate([P,P[:1]]);N=nrm(np.concatenate([P[-1:],P2,P[1:2]]),True)[1:-1];s=np.sign((N[:-1]*(P-c[:,None])).sum());h2=np.concatenate([h,h[:1]]);P2=P2+N*s*h2[...,None];patch(name,P2,lambda k:paint(k,np.concatenate([V_,V_[:1]*0+1]),np.concatenate([U,U[:1]])),kd,wt,True,lo,flip=s<0,disp=h2)
def band(name,rows,nv,nu,paint,wt,lo,disp=None,two=.006,kd='cloth',raw=False,kind=PchipInterpolator,closed=False,out=None):
    """左右対称の、行ごとの点から面を作る。rows は前の中央から後ろの中央へ、本人の左側"""
    C=[[(x,y,z) for x,y,z in r]+[(-x,y,z) for x,y,z in r[-2::-1]] for r in rows];P=spl(C,nv,nu,kind=kind);P=np.stack([gaussian_filter(P[...,i],(2,5),mode='nearest') for i in range(3)],-1);U,V_=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));h=disp(U,V_) if disp else 0*U
    N=nrm(P);c=(N*(P-P.reshape(-1,3).mean(0))*V(1,.0,1)).sum();s=1 if c>0 else -1
    if out:s=out
    P=P+N*s*h[...,None];patch(name,P,lambda k:paint(k,U,V_),kd,wt,False,lo,flip=s<0,disp=h,two=two)
def legs(rp,folds,paint,y0=.955,y1=.262,cz=None,R=.088,amp=.015,ends=.014,lo=(54,32),nv=430,nu=340,sx=1.04,kd='cloth',two=False):
    y=np.linspace(y0,y1,nv);cx=np.interp(y,[.06,.262,.525,.75,.955],[.113,.110,.106,.094,.080]);c2=np.interp(y,[.06,.262,.525,.80,.955],cz or [-.024,-.014,.012,.004,-.006]);c=np.stack([cx,y,c2],-1);c=np.stack([gaussian_filter(c[:,i],20,mode='nearest') for i in range(3)],-1);c[:,1]=y;r=prof([a for a,_ in rp],[b for _,b in rp])(y);P=limbloft(c,y,r*sx,r*np.interp(y,[.26,.8,.955],[1,1,.92]),nu)
    th=np.arange(nu)/nu*2*np.pi;X,Y=np.meshgrid(th*R,-y);h=np.tanh(folds(X,Y,2*np.pi*R)/amp)*amp*(1-ss(-y1-ends,-y1,Y));P=disp_loft(P,h);T=np.meshgrid(th,y)[0]
    for sg,L in ((1,True),(-1,False)):patch('leg'+'RL'[L],P*V(sg,1,1),lambda k,L=L:paint(k,T,-Y,L),kd,w_leg(L),True,lo,not L,disp=h,two=two);PARTS[-1]['web']=1
def pelvis2(paint,belt=None,T=None,folds=True):
    T_=T or PV;nv,nu=200,420;y=np.linspace(.835,1.05,nv);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=T_.at(T,Y);F=Folds();R=.13
    for s_ in (1,-1):
        for i in range(3):F.add([(s_*(.25+.1*i)*R,.87+.01*i),(s_*(.62+.15*i)*R,.895+.022*i),(s_*(1.05+.15*i)*R,.90+.035*i)],.010,.006,.5*s_)
        F.add([(np.pi*R-s_*.15*R,.88),(np.pi*R-s_*.9*R,.91)],.012,.006,.5)
    h=F(T*R,Y,2*np.pi*R);P=P+nrm(P,True)*h[...,None];patch('pelvis',P,lambda k:paint(k,T,Y),'cloth',pel_w,True,(16,40),disp=h)
    if belt:
        nv,nu=40,500;v=np.linspace(0,1,nv);y=lerp(1.005,1.047,v);th=np.arange(nu)/nu*2*np.pi;T,Y=np.meshgrid(th,y);P=T_.at(T,Y,.007+0*T);P[...,1]+=-.012*np.sin(T)*0;h=(.004*(1-(2*v-1)**8))[:,None]*np.ones(nu);P=P+nrm(P,True)*h[...,None];patch('belt',P,belt,'leather',one(0),True,(4,44),disp=h)
def recolor(fn,m,**env): # 塗りの色だけを替えた写しを作る
    s=inspect.getsource(fn)
    for a,b in m.items():assert a in s,a;s=s.replace(a,b)
    g=dict(p2.__dict__);g.update(env);exec(s,g);return g[fn.__name__]
# ---- 頭に付ける物。js/kao.js の頭の形と同じ式。座標は仕上げの位置 ----
_h=warp(J['hip'])[1]+.025+.088+.452+.034
def KP(p):return np.asarray(p,float)*1.14+V(0,_h,.012)
_js=open(__import__('os').environ.get('KAO') or __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../../js/kao.js')).read()
def _sp(n):
    import re;a=[float(x) for x in re.search(r'this\.'+n+r' = S\(\[([^\]]*)\]',_js)[1].split(',')];f=PchipInterpolator(a[::2],a[1::2]);return lambda x:f(np.clip(x,a[0],a[-2]))
kW,kF,kR=_sp('W'),_sp('F'),_sp('R')
def head(th,y,off=0.,kw=1.):
    w=kW(y)*kw+off;c,s=np.cos(th),np.sin(th);f=np.where(c>0,kF(y),kR(y))+off;e=2/np.where(c>0,2.25,2.1);return np.stack([np.sign(s)*np.abs(s)**e*w,y+0*th,np.sign(c)*np.abs(c)**e*f],-1)
HEAD=one(2)
def slv(s0,s1,rf,seed,paint,name='sleeve',lo=(26,32),amp=.012,folds=None,two=.004,nv=230,nu=300,kd='cloth'):
    s=np.linspace(s0,s1,nv);c=armc(s);c=np.stack([gaussian_filter(c[:,i],14,mode='nearest') for i in range(3)],-1);r=rf(s);P=limbloft(c,s,r,r,nu);th=np.arange(nu)/nu*2*np.pi;R=.088;X,Y=np.meshgrid(th*R,s);h=np.tanh(folds(X,Y,2*np.pi*R)/amp)*amp*ss(s0+.05,s0+.12,Y)*(1-ss(s1-.03,s1-.012,Y));P=disp_loft(P,h);T=X/R
    for sg,L in ((1,True),(-1,False)):patch(name+'RL'[L],P*V(sg,1,1),lambda k,L=L:paint(k,T,Y,L),kd,w_arm(L),True,lo,not L,disp=h,two=two)
def beltp(c,st):
    def f(k):
        t=tone(flat(k['shape'],c),k['h'],k['sc'],cav=.5,edge=.6,hl=st,light=(0,-1));nv,nu=k['shape']
        for q in (6,33):t=over(t,stroke(k['shape'],[(0,q),(nu,q)],1.2)*((np.arange(nu)//4%2)[None]*np.ones((nv,1)))*.7,st)
        return t
    return f
