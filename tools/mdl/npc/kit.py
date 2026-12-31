import bpy,numpy as np,math,bmesh
from skimage import measure
V=lambda *a:np.array(a,float)
# --- joints (y up, z front) ---
J=dict(hip=V(.088,.95,0),knee=V(.103,.525,.014),ankle=V(.112,.10,-.022),sho=V(.185,1.43,-.008))
_a=math.radians(24);J['elb']=J['sho']+.285*V(math.sin(_a),-math.cos(_a),-.03)
_d=V(.36,-.92,.16);_d/=np.linalg.norm(_d);J['wri']=J['elb']+.265*_d
# --- sdf ---
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def cone(p,a,b,ra,rb):  # round cone-ish capsule
    a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(p,c,r):
    q=(p-np.asarray(c,float))/np.asarray(r,float);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.asarray(r,float),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def box(p,c,h,r=.004,R=None):
    q=p-np.asarray(c,float)
    if R is not None:q=q@R
    q=np.abs(q)-(np.asarray(h,float)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def mc(f,lo,hi,s=.003):
    lo=np.asarray(lo,float);hi=np.asarray(hi,float);n=np.ceil((hi-lo)/s).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*s for i in range(3)];out=np.empty(n,np.float32)
    for i in range(0,n[0],24):
        g=np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing='ij'),-1);out[i:i+24]=f(g)
    v,t,_,_=measure.marching_cubes(out,0,spacing=(s,)*3);return v+lo,t
# --- blender io ---
B=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1); U=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1)
def obj(name,v,f,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata(B(np.asarray(v,float)).tolist(),[],[list(map(int,q)) for q in f]);m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
    if smooth:m.shade_smooth()
    return o
def verts(o):
    v=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',v);return U(v.reshape(-1,3))
def grid(P):  # P[nv,nu,3] closed in u if last col==first? -> open
    nv,nu=P.shape[:2];i=np.arange(nv*nu).reshape(nv,nu);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);return P.reshape(-1,3),f
def tube(P): # closed in u
    nv,nu=P.shape[:2];i=np.arange(nv*nu).reshape(nv,nu);j=np.roll(i,-1,1);f=np.stack([i[:-1],j[:-1],j[1:],i[1:]],-1).reshape(-1,4);return P.reshape(-1,3),f
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items():setattr(m,a,b)
    return m
def apply(o):
    dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();
    if o.data.shape_keys:o.shape_key_clear()
    o.data=m;return o
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.scene.world=bpy.data.worlds.new('w')
def mat(name,c,rough=.8):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough;return m
def render(path,views,w=420,h=900,ty=.95,d=6.6,fov=17,sam=12):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=sam;s.cycles.use_denoising=False;s.cycles.max_bounces=2;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.57,.62,1) if s.world.node_tree.nodes.get('Background') else None
    if 'sun' not in bpy.data.objects:
        l=bpy.data.lights.new('sun','SUN');l.energy=3;l.angle=.05;o=bpy.data.objects.new('sun',l);s.collection.objects.link(o);o.rotation_euler=(math.radians(50),0,math.radians(35))
        c=bpy.data.cameras.new('cam');o=bpy.data.objects.new('cam',c);s.collection.objects.link(o);s.camera=o
    c=bpy.data.objects['cam'];c.data.angle=math.radians(fov);from PIL import Image;ims=[]
    for i,v in enumerate(views):
        yaw,ty_,d_=(v if isinstance(v,tuple) else (v,ty,d));c.location=(math.sin(yaw)*d_,-math.cos(yaw)*d_,ty_);c.rotation_euler=(math.radians(90),0,yaw);s.render.filepath=f'/tmp/s/_r{i}.png';bpy.ops.render.render(write_still=True);ims.append(Image.open(s.render.filepath).convert('RGB'))
    W=Image.new('RGB',(w*len(ims),h))
    for i,m in enumerate(ims):W.paste(m,(i*w,0))
    W.save(path)
def mirror(v,f):return v*[-1,1,1],np.asarray(f)[:,::-1]
# 体の土台。布がぶつかる相手
def body(p):
    x=np.abs(p[...,0]);q=np.stack([x,p[...,1],p[...,2]],-1);J_=J
    d=ell(p,(0,.985,-.005),(.148,.10,.105));d=smin(d,ell(p,(0,1.12,0),(.125,.13,.088)),.08);d=smin(d,ell(p,(0,1.31,.0),(.158,.155,.108)),.08);d=smin(d,cone(q,(.03,1.44,-.01),J_['sho'],.055,.062),.05);d=smin(d,cone(p,(0,1.44,-.012),(0,1.57,.012),.056,.052),.04)
    d=smin(d,cone(q,J_['sho'],J_['elb'],.057,.042),.03);d=smin(d,cone(q,J_['elb'],J_['wri'],.042,.029),.01)
    d=smin(d,cone(q,(.082,.93,-.005),J_['knee'],.088,.056),.05);d=smin(d,ell(q,(.072,.93,-.045),(.085,.085,.085)),.05);d=smin(d,cone(q,J_['knee'],J_['ankle'],.053,.036),.02);d=smin(d,cone(q,J_['knee']+V(0,-.10,-.022),J_['knee']+V(0,-.2,-.022),.05,.03),.04);return d
