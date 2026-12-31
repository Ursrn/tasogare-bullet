from core import *
import hashlib,os,json
from PIL import Image
def grad(f,p,e=.0012):
    n=np.stack([f(p+V(e,0,0))-f(p-V(e,0,0)),f(p+V(0,e,0))-f(p-V(0,e,0)),f(p+V(0,0,e))-f(p-V(0,0,e))],-1);return n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9)
def build_solid(q):
    f=q['f'];r=np.random.default_rng(3).uniform(q['lo'],q['hi'],(4000,3));key=hashlib.md5(np.round(f(r),6).tobytes()+repr((q['s'],q['tris'],q['lo'],q['hi'])).encode()).hexdigest();fn=f'cache/{q["name"]}_{key}.npz'
    if os.path.exists(fn):z=np.load(fn);return [z[k] for k in 'v f uv p n'.split()]
    v,t=mc(f,q['lo'],q['hi'],q['s']);reset();o=obj('a',v,t);m=mod(o,'DECIMATE',ratio=min(1,q['tris']/len(t)));apply(o);act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.012,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
    me=o.data;me.calc_loop_triangles();v=verts(o);T=np.array([l.vertices[:] for l in me.loop_triangles]);L=np.array([l.loops[:] for l in me.loop_triangles]);uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[L] # tri,3,2
    H=q['tex'];p=np.full((H,H,3),np.nan)
    pv=v[T];U=uv*H
    for a,b in zip(U,pv):
        x0,y0=np.floor(a.min(0)-1.5).astype(int);x1,y1=np.ceil(a.max(0)+1.5).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,H),min(y1,H)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=np.linalg.det(np.stack([a[1]-a[0],a[2]-a[0]]))
        if abs(d)<1e-9:continue
        w1=((X-a[0,0])*(a[2,1]-a[0,1])-(Y-a[0,1])*(a[2,0]-a[0,0]))/d;w2=((Y-a[0,1])*(a[1,0]-a[0,0])-(X-a[0,0])*(a[1,1]-a[0,1]))/d;w0=1-w1-w2;m=np.minimum(np.minimum(w0,w1),w2);k=m>-1e-6;e=(m>-.8/max(1,np.sqrt(abs(d))/2))&np.isnan(p[y0:y1,x0:x1,0]);k=k|e
        s=p[y0:y1,x0:x1];s[k]=(w0[...,None]*b[0]+w1[...,None]*b[1]+w2[...,None]*b[2])[k]
    bad=np.isnan(p[...,0]);i=distance_transform_edt(bad,return_distances=False,return_indices=True);p=p[i[0],i[1]]
    # 展開の継ぎ目で頂点を分ける
    key2={};nv=[];nu=[];nt=[]
    for t_,u_ in zip(T,uv):
        r=[]
        for a,b in zip(t_,u_):
            k=(int(a),round(float(b[0]),5),round(float(b[1]),5))
            if k not in key2:key2[k]=len(nv);nv.append(v[a]);nu.append(b)
            r.append(key2[k])
        nt.append(r)
    nv=np.array(nv);n=grad(f,nv);out=[nv,np.array(nt),np.array(nu),p,n];np.savez(fn,v=out[0],f=out[1],uv=out[2],p=out[3],n=out[4]);return out
def aosdf(f,p,n,R=(.004,.010,.022)):
    a=np.zeros(p.shape[:-1]);w=0
    for i,r in enumerate(R):a+=np.clip(1-f(p+n*r)/r,0,1)/(i+1);w+=1/(i+1)
    return a/w
def warp(v):
    # 仕上げの等身。すねと腿を伸ばし、頭とフードを小さくする
    v=np.array(v,float);y=v[...,1].copy();up=np.clip((y-.24)/.71,0,1)*.120;t=ss(1.47,1.60,y)[...,None];c=V(0,1.50,.0);w=c+(v-c)*V(.85,.865,.87);v=v*(1-t)+w*t;v[...,1]+=up;return v
LOW={'mask','skull','gaiter','hood','neck'}
def low(v):
    # 首が長く見えないよう、頭まわりを襟へ沈め、少し大きくする
    v=np.array(v,float);t=ss(1.47,1.62,v[...,1])[...,None];c=V(0,1.70,0);return v+t*((c+(v-c)*1.07-V(0,.058,0))-v)
HB=[] # 動く部品の軸 [付く骨, 位置, 頭か]
def pack(sz,W=2048):
    o=sorted(range(len(sz)),key=lambda i:-sz[i][0]);x=y=h=0;R=[None]*len(sz)
    for i in o:
        H,w=sz[i]
        if x+w>W:x=0;y+=h;h=0
        R[i]=(x,y);x+=w;h=max(h,H)
    return R,y+h
def export(name,parts,W=2048,Hmax=2048,fit=False,keep=()):
    M=[];im=[];NM=[];raw=[]
    for q in parts:
        CTX['part']=q['name'];raw.append(q.get('raw'))
        if q['t']=='patch':
            P=q['P'];h=q['h'] if q['h'] is not None else np.zeros(P.shape[:2]);nv,nu=P.shape[:2];sv=np.median(np.linalg.norm(np.diff(P,axis=0),axis=-1));su=np.median(np.linalg.norm(np.diff(P,axis=1),axis=-1));N=nrm(P,q['closed']);sg=(7,0) if 0 else 6;PS=np.stack([gaussian_filter(P[...,i],sg,mode=('nearest','wrap' if q['closed'] else 'nearest')) for i in range(3)],-1);NL=nrm(PS,q['closed']);NL=np.where((NL*N).sum(-1,keepdims=True)<0,N,NL)
            if q['flip']:N=-N;NL=-NL
            t=q['paint'](dict(P=P,h=h,sc=(sv,su),N=N,shape=(nv,nu)));a,b=q['lo'];i=np.round(np.linspace(0,nv-1,a)).astype(int);j=np.round(np.linspace(0,nu if q['closed'] else nu-1,b)).astype(int);jj=j%nu
            v=P[np.ix_(i,jj)];n=NL[np.ix_(i,jj)];uv=np.stack(np.meshgrid((j+.5*(not q['closed']))/nu,(i+.5)/nv),-1);v=v.reshape(-1,3);n=n.reshape(-1,3);uv=np.clip(uv.reshape(-1,2),.5/nu,1-.5/nu if not q['closed'] else 1);g=np.arange(a*b).reshape(a,b);f=np.concatenate([np.stack([g[:-1,:-1],g[:-1,1:],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[1:,:-1]],-1).reshape(-1,3)])
            if q['flip']:f=f[:,::-1]
            if q['two']:
                off=q['two'];k=len(v);v2=v-n*off;ed=[]
                def strip(r):
                    for a_,b_ in zip(r[:-1],r[1:]):ed.extend([[b_,a_,a_+k],[b_,a_+k,b_+k]] if not q['flip'] else [[a_,b_,a_+k],[b_,b_+k,a_+k]])
                strip(g[0]);strip(g[-1][::-1]);
                if not q['closed']:strip(g[:,-1]);strip(g[:,0][::-1])
                v=np.concatenate([v,v2]);n=np.concatenate([n,-n]);uv=np.concatenate([uv,uv]);f=np.concatenate([f,f[:,::-1]+k,np.array(ed)])
            if q['name'] in ('legL','legR') and q.get('web'): # 股の内側は、脚を開くと膜のように伸びて光るので、向きを前後へ倒しておく
                w=ss(.60,.72,v[:,1])*(1-ss(.035,.075,np.abs(v[:,0])));f2=np.where(v[:,2:3]>-.004,V(0,-.25,1),V(0,-.25,-1));n=n+(f2-n)*w[:,None]*.92;n=n/np.linalg.norm(n,axis=1,keepdims=True)
            sides=[1]
        elif q['t']=='mesh':
            v,f,n=q['v'],q['f'],q['n'];uv=np.full((len(v),2),.5);t=np.ones((4,4,1))*hexc(q['col']);sides=[1,-1] if q['mir'] else [1]
        else:
            v,f,uv,p,n=build_solid(q);nn=grad(q['f'],p);t=q['paint'](dict(P=p,N=nn,ao=aosdf(q['f'],p,nn),shape=p.shape[:2]));sides=[1,-1] if q['mir'] else [1]
        if t.shape[-1]==3:t=np.concatenate([t,np.zeros(t.shape[:2]+(1,))],-1)
        for s in sides:
            vv=v*[s,1,1];ff=f if s>0 else f[:,::-1];wt=q['wt'][0 if s>0 else 1] if isinstance(q['wt'],tuple) else q['wt'];ix,w=weights(wt,vv);kd=q['kd'](vv) if callable(q['kd']) else np.full(len(vv),q['kd']);M.append((len(im),vv,ff,uv,n*[s,1,1],ix,w,kd,q['name']))
        im.append(t);NM.append(q['name'])
    if fit: # 絵が1枚に入るまで、大きい物を少しずつ縮める
        k=1.;src=im;big=[t.shape[0]*t.shape[1]>60000 and n not in keep for t,n in zip(im,NM)]
        while pack([(int(t.shape[0]*(k if b else 1))+6,int(t.shape[1]*(k if b else 1))+6) for t,b in zip(src,big)],W)[1]>Hmax:k-=.02
        im=[np.stack([np.asarray(Image.fromarray(t[...,c].astype('f4')).resize((int(t.shape[1]*k),int(t.shape[0]*k)),Image.LANCZOS)) for c in range(4)],-1).clip(0,1) if b else t for t,b in zip(src,big)];print('atlas scale',round(k,2))
    G=3;sz=[(t.shape[0]+2*G,t.shape[1]+2*G) for t in im];R,H=pack(sz,W);print('atlas',W,H,'fill',round(sum(a*b for a,b in sz)/W/max(H,1),2));Hmax=Hmax or (H+3)//4*4;A=np.zeros((Hmax,W,4));A[...,:3]=.1
    if H>Hmax:raise SystemExit('atlas full')
    for t,(x,y) in zip(im,R):A[y:y+t.shape[0]+2*G,x:x+t.shape[1]+2*G]=np.pad(t,((G,G),(G,G),(0,0)),mode='edge')
    o=0;PO=[];NO=[];UV=[];SI=[];SW=[];KD=[];F=[];rng=[]
    for i,v,f,uv,n,ix,w,kd,nm in M:
        x,y=R[i];h,wd=im[i].shape[:2];UV.append(np.stack([(uv[:,0]*wd+x+G)/W,(uv[:,1]*h+y+G)/Hmax],1));PO.append(v if nm.startswith('raw') else V(0,1.669,.012)+1.14*v if raw[i]==True else warp(low(v) if nm in LOW or raw[i]=='low' else v));NO.append(n);SI.append(ix);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);SW.append(w8);KD.append(kd);rng.append((nm,len(f)));F.append(f+o);o+=len(v)
    cat=np.concatenate;P=cat(PO).astype('<f4');N=np.round(cat(NO)*127).astype('i1');N=np.pad(N,((0,0),(0,1)));u=np.round(np.clip(cat(UV),0,1)*65535).astype('<u2');F=cat(F).astype('<u4' if o>65535 else '<u2')
    open(f'out/{name}.bin','wb').write(b''.join([P.tobytes(),N.tobytes(),u.tobytes(),cat(SI).astype('u1').tobytes(),cat(SW).astype('u1').tobytes(),cat(KD).astype('u1').tobytes(),b'\0'*((4-o%4)%4),F.tobytes()]))
    json.dump(dict(n=o,i=int(F.size),big=int(o>65535),rng=[(a,int(b)) for a,b in rng],J={k:list(map(float,warp(v))) for k,v in J.items()},**({'H':[[b,list(map(float,warp(low(V(*p)) if lw else V(*p))))] for b,p,lw in HB]} if HB and name[:2]=='x_' else {})),open(f'out/{name}.json','w'))
    e=A[...,3];A[...,3]=1-.5*np.clip(e,0,1);Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1')).save(f'out/{name}.png');print(name,'verts',o,'tris',F.size//3);print(sorted(((b,a) for a,b in rng),reverse=True)[:14])
