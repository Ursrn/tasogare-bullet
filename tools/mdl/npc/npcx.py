# 街の人（東街区）用の書き出し。近く用と遠く用の2つの形を、同じ絵で作る。部品ごとの範囲と、色を替えられる区分も残す
from export import *
def geo(q,far,lk,sk):
    if q['t']=='patch':
        P=q['P'];nv,nu=P.shape[:2];N=nrm(P,q['closed']);PS=np.stack([gaussian_filter(P[...,i],6,mode=('nearest','wrap' if q['closed'] else 'nearest')) for i in range(3)],-1);NL=nrm(PS,q['closed']);NL=np.where((NL*N).sum(-1,keepdims=True)<0,N,NL)
        if q['flip']:NL=-NL
        a,b=q['lo'];k=lk*(.42 if far else 1)*q.get('lk',1);a=max(3 if far else 4,round(a*k));b=max(6 if q['closed'] else 3,round(b*k));i=np.round(np.linspace(0,nv-1,a)).astype(int);j=np.round(np.linspace(0,nu if q['closed'] else nu-1,b)).astype(int);jj=j%nu
        v=P[np.ix_(i,jj)];n=NL[np.ix_(i,jj)];uv=np.stack(np.meshgrid((j+.5*(not q['closed']))/nu,(i+.5)/nv),-1).reshape(-1,2);v=v.reshape(-1,3);n=n.reshape(-1,3);uv=np.clip(uv,.5/nu,1-.5/nu if not q['closed'] else 1);g=np.arange(a*b).reshape(a,b);f=np.concatenate([np.stack([g[:-1,:-1],g[:-1,1:],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[1:,:-1]],-1).reshape(-1,3)])
        if q['flip']:f=f[:,::-1]
        if q['two'] and (not far or q.get('back')):
            off=q['two'];k=len(v);ed=[]
            def strip(r):
                for a_,b_ in zip(r[:-1],r[1:]):ed.extend([[b_,a_,a_+k],[b_,a_+k,b_+k]] if not q['flip'] else [[a_,b_,a_+k],[b_,b_+k,a_+k]])
            strip(g[0]);strip(g[-1][::-1])
            if not q['closed']:strip(g[:,-1]);strip(g[:,0][::-1])
            back=f[:,::-1]+k
            if q.get('rimonly'): # 裏は、縁の近くだけ
                ro=np.repeat(np.arange(a-1),b-1);ro=np.r_[ro,ro];back=back[(ro<q['rimonly'])|(ro>=a-1-q['rimonly'])]
            v=np.concatenate([v,v-n*off]);n=np.concatenate([n,-n]);uv=np.concatenate([uv,q['buv'](uv) if q.get('buv') else uv]);f=np.concatenate([f,back,np.array(ed)])
        if q['name'] in ('legL','legR') and q.get('web'):
            w=ss(.60,.72,v[:,1])*(1-ss(.035,.075,np.abs(v[:,0])));f2=np.where(v[:,2:3]>-.004,V(0,-.25,1),V(0,-.25,-1));n=n+(f2-n)*w[:,None]*.92;n=n/np.linalg.norm(n,axis=1,keepdims=True)
        return v,f,uv,n
    if q['t']=='mesh':
        if far and not q.get('far'):return None
        return q['v'],q['f'],np.full((len(q['v']),2),.5),q['n']
    v,f,uv,p,n=q['_s']
    if far:
        if q.get('nofar'):return None
        r=q.get('fk',.22);u,inv=np.unique(np.round(v,6),axis=0,return_inverse=True);inv=inv.reshape(-1);tq=inv[f];g3=(tq[:,0]!=tq[:,1])&(tq[:,1]!=tq[:,2])&(tq[:,0]!=tq[:,2]);f=f[g3];reset();import time;t0=time.time();m=bpy.data.meshes.new('f');m.from_pydata(B(u).tolist(),[],[list(map(int,t)) for t in inv[f]]);print('far',q['name'],len(f),np.isnan(uv).any(),flush=True);L=m.uv_layers.new();L.data.foreach_set('uv',uv[f].reshape(-1));o=bpy.data.objects.new('f',m);bpy.context.scene.collection.objects.link(o);mod(o,'DECIMATE',ratio=r);apply(o);me=o.data;me.calc_loop_triangles();vv=verts(o);T=np.array([l.vertices[:] for l in me.loop_triangles]);Lp=np.array([l.loops[:] for l in me.loop_triangles]);U=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',U);U=U.reshape(-1,2)[Lp];K={};a=[];b=[];t=[]
        for x,y in zip(T,U):
            z=[]
            for i,w in zip(x,y):
                k=(int(i),round(float(w[0]),3),round(float(w[1]),3))
                if k not in K:K[k]=len(a);a.append(vv[i]);b.append(w)
                z.append(K[k])
            t.append(z)
        v,f,uv=np.array(a),np.array(t),np.array(b);n=grad(q['f'],v)
    return v,f,uv,n
def export(name,parts,W=1024,H=1024,lk=.62,sk=.45,zone={},opt={},keep=(),texonly=False,q=88):
    im=[]
    for p in parts:
        if p['t']=='solid' and not p.get('full'):p['tris']=int(p['tris']*sk)
        if p['t']=='patch':
            P=p['P'];h=p['h'] if p['h'] is not None else np.zeros(P.shape[:2]);nv,nu=P.shape[:2];sv=np.median(np.linalg.norm(np.diff(P,axis=0),axis=-1));su=np.median(np.linalg.norm(np.diff(P,axis=1),axis=-1));N=nrm(P,p['closed'])
            if p['flip']:N=-N
            t=p['paint'](dict(P=P,h=h,sc=(sv,su),N=N,shape=(nv,nu)))
        elif p['t']=='mesh':t=np.ones((4,4,1))*hexc(p['col'])
        else:
            p['_s']=s=build_solid(p);nn=grad(p['f'],s[3]);t=p['paint'](dict(P=s[3],N=nn,ao=aosdf(p['f'],s[3],nn),shape=s[3].shape[:2]))
        im.append(np.clip(t[...,:3],0,1))
    big=[t.shape[0]*t.shape[1]>200 for t in im];k=1.;kk=lambda p:p.get('tk',1)
    dim=lambda t,b,p,k:(max(4,int(t.shape[0]*k*kk(p))),max(4,int(t.shape[1]*k*kk(p)))) if b else t.shape[:2]
    while pack([(a+4,c+4) for a,c in (dim(t,b,p,k) for t,b,p in zip(im,big,parts))],W)[1]>H:k-=.01
    im=[np.stack([np.asarray(Image.fromarray(t[...,c].astype('f4')).resize(dim(t,b,p,k)[::-1],Image.LANCZOS)) for c in range(3)],-1).clip(0,1) if b else t for t,b,p in zip(im,big,parts)]
    G=2;sz=[(t.shape[0]+2*G,t.shape[1]+2*G) for t in im];R,hh=pack(sz,W);A=np.full((H,W,3),.1);print(name,'scale',round(k,2),'fill',round(sum(a*b for a,b in sz)/W/H,2))
    for t,(x,y) in zip(im,R):A[y:y+t.shape[0]+2*G,x:x+t.shape[1]+2*G]=np.pad(t,((G,G),(G,G),(0,0)),mode='edge')
    Image.fromarray((A*255+.5).astype('u1')).save(f'out/{name}.webp',quality=q,method=6)
    if texonly:return
    lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);LU={}
    for p,t in zip(parts,im):
        z=zone.get(p['name'].rstrip('LR') if p['name'][-1] in 'LR' else p['name'],0);p['z']=z
        if z:LU.setdefault(z,[]).append((lin(t)@V(.3,.5,.2)).reshape(-1))
    J_={k:list(map(float,warp(v))) for k,v in J.items()};D=dict(J=J_,lum={z:float(np.median(np.concatenate(x))) for z,x in LU.items()},lod=[]);blob=b''
    for far in (0,1):
        o=0;PO,NO,UV,SI,SW,KD,F=[],[],[],[],[],[],[];rng=[];nt=0
        for i,p in enumerate(parts):
            g=geo(p,far,lk,sk)
            if g is None:continue
            v,f,uv,n=g;h,wd=im[i].shape[:2]
            if p['t']!='patch':f=orient((v,f,n))[1] if p['t']=='solid' and far else f
            for s in ([1,-1] if p.get('mir') else [1]):
                vv=v*[s,1,1];ff=f if s>0 else f[:,::-1];wt=p['wt'][0 if s>0 else 1] if isinstance(p['wt'],tuple) else p['wt'];ix,w=weights(wt,vv);kd=p['kd'](vv) if callable(p['kd']) else np.full(len(vv),p['kd']);nm=p['name'];x,y=R[i];UV.append(np.stack([(uv[:,0]*wd+x+G)/W,(uv[:,1]*h+y+G)/H],1));PO.append(vv if nm.startswith('raw') else warp(low(vv) if nm in LOW else vv));NO.append(n*[s,1,1]);SI.append(ix);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);SW.append(w8);KD.append(kd+8*p['z']);on=p.get('opt') or opt.get(nm.rstrip('LR') if nm[-1] in 'LR' else nm,'')
                if rng and rng[-1][0]==on:rng[-1][2]+=len(f)*3
                else:rng.append([on,nt*3,len(f)*3])
                F.append(ff+o);o+=len(vv);nt+=len(f)
        cat=np.concatenate;N=np.round(cat(NO)*127).astype('i1');N=np.pad(N,((0,0),(0,1)));assert o<65536;b=b''.join([cat(PO).astype('<f4').tobytes(),N.tobytes(),np.round(np.clip(cat(UV),0,1)*65535).astype('<u2').tobytes(),cat(SI).astype('u1').tobytes(),cat(SW).astype('u1').tobytes(),cat(KD).astype('u1').tobytes(),b'\0'*((4-o%4)%4),cat(F).astype('<u2').tobytes()]);b+=b'\0'*((4-len(b)%4)%4);D['lod'].append(dict(at=len(blob),n=o,i=nt*3,rng=rng));blob+=b
        if not far:
            c={}
            for p in parts:
                g=geo(p,0,lk,sk);c[p['name']]=c.get(p['name'],0)+len(g[1])*(2 if p.get('mir') else 1)
            print(sorted(((b,a) for a,b in c.items()),reverse=True)[:12])
        print(name,'far' if far else 'near','verts',o,'tris',nt)
    open(f'out/{name}.bin','wb').write(blob);json.dump(D,open(f'out/{name}.json','w'),separators=(',',':'))
def orient(m):
    v,f,n=m;g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(g*n[f].mean(1)).sum(1)<0;f=f.copy();f[bad]=f[bad][:,::-1];return v,f,n
