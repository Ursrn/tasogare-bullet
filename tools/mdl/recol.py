import re,numpy as np
from PIL import Image
D=open('/home/user/tasogare-bullet/js/dye.js').read()+open('/home/user/tasogare-bullet/js/lots.js').read()
for i,o in(('c_god','bd_god'),('c_kokuyo','bd_god'),('c_gik','bd_gik')):
    l=re.search(r"id: '%s'.*"%i,D)[0];x=re.search(r' x: \[(.*?)\]\]',l)[1];P=[(int(a,16),int(b,16)) for a,b in re.findall(r'\[(0x\w+), (0x\w+)\]',x+']')]
    c=lambda h:np.array([h>>16,h>>8&255,h&255],float);S=np.array([c(a) for a,_ in P]+[[14,12,14],[30,28,32]]);T=np.array([c(b) for _,b in P]+[[8,12,22],[18,28,48]] if i=='c_gik' else [c(b) for _,b in P]+[[14,12,14],[30,28,32]]);print(i,len(P))
    for n in range(3 if 'gik' in i else 2):
        if n==0 and 'gik' not in i:continue
        im=Image.open(f'/tmp/s/bdt/{o}_{n}.png').convert('RGBA');a=np.asarray(im).astype(float);p=a[...,:3].reshape(-1,3);u=np.unique(p,axis=0,return_inverse=True);q=u[0];out=np.zeros_like(q)
        for s in range(0,len(q),20000):
            z=q[s:s+20000];d=((z[:,None]-S[None])**2).sum(-1)+4;w=1/d**2;w/=w.sum(1,keepdims=True);out[s:s+20000]=(w[...,None]*(T[None]+(z[:,None]-S[None])@np.full((3,3),1/3))).sum(1)
        r=np.concatenate([np.clip(out,0,255)[u[1].reshape(-1)].reshape(a.shape[:2]+(3,)),a[...,3:]],-1).astype('u1');Image.fromarray(r).save(f'/tmp/s/bdt/{i}_{n}.png')
