# 街の男の人の表を作る。色は今までの姿（cast.txt）から取り、顔と服の組み合わせは1人ずつ決める
import json,re
C={}
for l in open('/tmp/t/cast.txt'):
    a=l.rstrip('\n').split(' | ')
    if len(a)<4: continue
    C[a[0]]=json.loads(a[3])
rgb=lambda c:[(c>>16)&255,(c>>8)&255,c&255]
hx=lambda v:'#%02x%02x%02x'%tuple(max(0,min(255,round(x))) for x in v)
def tone(c,k=.92,s=.84):
    v=rgb(c);m=sum(v)/3;return hx([(m+(x-m)*s)*k for x in v])
def skin(c):
    v=rgb(c);return '0x'+hx([v[0]*.905,v[1]*.875,v[2]*.86])[1:]
def row(k,on,w,h,cut,eye,brow,calm,g,b='u',tint={},**f):
    L=C[k];t={1:tone(L['top']),2:tone(L['pants']),3:tone(L['inn']),4:'#24201f'}
    if 'apron' in L:t[5]=tone(L['apron'])
    if 'tie' in L:t[7]=tone(L['tie'])
    if 'scarf' in L:t[7]=tone(L['scarf'])
    
    for q in (3,1):
        v=rgb(int(t[q][1:],16));
        if max(v)-min(v)>70:t[q]=tone(int(t[q][1:],16),.80,.80)
    t.update(tint);hair=rgb(L['hair']);tip=rgb(L.get('tip',L['hair']))
    post={x:f.pop(x) for x in ('hat','meg','hc','bag','ear','ca') if x in f}
    F=dict(s='b' if b=='u' else 'w',kx=1.03 if b=='u' else 1.06,ky=.95,cut=cut,hair=hx([x*.86 for x in hair]),tip=hx([min(255,x*1.0+(14 if tip==hair else 0)) for x in tip]),bc=hx([x*.62 for x in hair]),iris=L.get('iris',['','#6a4a34'])[1],eye=eye,brow=brow,calm=calm)
    if L.get('old'):F['old']=1
    if L.get('scar'):F['scar']=1
    F.update(f);F['g']=g
    n=dict(b=b,on=on,w=w,h=h,tint=t,skin=skin(L['skin']),**post,f=F)
    def j(o):
        if isinstance(o,dict):return '{'+','.join(f'{a}:{j(v)}' for a,v in o.items())+'}'
        if isinstance(o,(list,tuple)):return '['+','.join(j(v) for v in o)+']'
        if isinstance(o,str):return o if o.startswith('0x') else "'"+o+"'"
        s=repr(o);return re.sub(r'^(-?)0\.',r'\1.',s)
    return f'{k}:{j(n)},'
