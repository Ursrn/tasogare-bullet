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
    post={x:f.pop(x) for x in ('hat','meg','hc') if x in f}
    F=dict(s='b',kx=1.03,ky=.95,cut=cut,hair=hx([x*.86 for x in hair]),tip=hx([min(255,x*1.0+(14 if tip==hair else 0)) for x in tip]),bc=hx([x*.62 for x in hair]),iris=L.get('iris',['','#6a4a34'])[1],eye=eye,brow=brow,calm=calm)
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
R=[];A=lambda *a,**k:R.append(row(*a,**k))
S='js lp jk vf tie stand'
A('bakuto','js lp co vf stand',1.13,1.03,'back2_b',[-.02,.0086,.0050,.92],[1.7,-.003,-.002,1.5],[-.25,0,.4,.24],dict(jw=.16,cw=.26,ch=.001,cz=.002,nw=.34,nz=.002,nb=.002,mw=.14,ew=-.02,br=.004,ck=.03),kx=1.04,beard=2,meg='tkuro',lash=[.4,.8,.7,1],skin=[.15,.2,.2,0],tint={5:'#3a2a20'})
A('sakaki',S,.98,1.02,'under',[.02,.0094,.0044,.96],[.8,.001,.0,.7],[-.05,0,.15,.16],dict(jw=-.04,ck=.03,cw=-.02,ch=-.001,nw=-.02,nz=.003,nb=.0015,mw=-.04,ew=.06),hat='cap',meg='tkaku',lash=[.7,.9,0,0],tint={5:'#20263c'},hc='#20263c')
A('doujima','roll open ba',1.16,1.03,'under',[-.04,.0096,.0060,.98],[1.7,-.001,-.004,1.4],[.45,0,0,.14],dict(jw=.20,ft=.10,cw=.30,ch=-.002,nw=.50,nz=0,nl=-.002,mw=.22,ew=0,es=.0015),kx=1.06,hat='helm',beard=1,lash=[.4,.9,.8,0],tint={3:'#475f3c',5:'#6a4a2c'},hc='#d79a26')
A('okina','js lp jk vf stand sco',.95,.90,'under',[-.05,.0070,.0050,.84],[1.5,.001,-.007,1.2],[.55,0,-.4,.36],dict(jw=-.06,hl=.10,ck=.10,cw=-.08,ch=.001,nw=.20,nz=.003,nb=.002,nl=.003,mw=.06,ew=-.06),kx=1.05,old=1.3,hat='cap2',lash=[.4,1,.6,0],skin=[0,.4,.5,0],tint={5:'#3e342b'},hc='#4a4038')
A('natsume','roll vest tie wa stand',.99,1.0,'part',[-.02,.0088,.0054,.98],[1.0,.002,-.003,1.1],[.5,0,-.3,.18],dict(jw=.02,ck=.02,cw=-.02,ch=-.003,nw=.02,nz=.002,mw=.02,ew=.05,ft=.03),meg='tmaru',old=.45,lash=[.6,1,.2,1],tint={1:'#3c2417'})
A('karasu','js lp co stand',.95,1.04,'longr',[.07,.0076,.0038,.90],[.8,-.001,.004,.6],[-.1,0,.35,.28],dict(jw=-.10,hl=.10,ck=.08,cw=-.16,ch=.003,nw=-.06,nz=.004,nb=.0015,nl=.002,mw=.0,ew=.12,et=.05),kx=1.02,ky=.96,lash=[1,.6,0,0],skin=[.1,.4,.6,0],tint={3:'#1b1820'})
A('kanade',S,.96,1.0,'under',[-.02,.0112,.0060,1.10],[.8,.003,.0,1.1],[.5,0,-.3,.08],dict(jw=-.02,ft=.04,cw=-.08,ch=-.006,nw=0,nz=.0005,nl=-.002,mw=.02,ew=.10,eh=.05,es=.001),kx=1.05,ky=.94,hat='cap',lash=[.7,1,0,0],tint={5:'#1b2a55'},hc='#1b2a55')
A('haku','js lp co open',.93,1.01,'mop',[-.05,.0082,.0054,.96],[.7,.003,-.004,1.0],[-.05,0,-.25,.32],dict(jw=-.07,hl=.05,cw=-.12,ch=-.001,nw=-.06,nz=.002,mw=-.06,ew=.10,ey=-.001),meg='tmaru',lash=[.8,1,0,0],skin=[0,.1,1,0],tint={1:'#dfe0e6',3:'#24807c'})
A('hayato','roll open',1.02,1.03,'pomp',[.05,.0096,.0044,.96],[1.2,-.001,.004,.9],[.2,0,.45,.12],dict(jw=.06,ck=.05,cw=.05,ch=.0,nw=.10,nz=.003,nb=.0015,mw=.10,ew=.08,br=.002),lash=[.7,1,.2,0],tint={3:'#9c2a26',2:'#1c1e26'})
A('tsukasa','js lp jk stand sco',.93,1.02,'longr',[-.01,.0080,.0044,.94],[.8,.001,-.001,1.0],[.2,0,-.1,.26],dict(jw=-.08,ck=.04,cw=-.12,ch=.002,nw=-.04,nz=.004,nl=.001,mw=-.02,ew=.08),kx=1.02,meg='tkaku',lash=[.8,1,0,0],skin=[.15,.2,.2,0])
A('nezu','roll ba open',1.0,.92,'under_b',[-.02,.0076,.0046,.86],[1.8,-.003,-.003,1.6],[-.3,0,.5,.24],dict(jw=.06,hl=.06,cw=.10,ck=.08,ch=.001,nw=.42,nz=.003,nb=.003,nl=.002,mw=.12,ew=-.04,br=.004),kx=1.06,hat='ban',meg='tmaru',beard=2,old=1.1,lash=[.4,.9,.8,0],skin=[0,.3,.5,0],tint={3:'#46344e',7:'#8a2a24'})
A('okuma','roll ba open',1.18,1.02,'under_b',[-.06,.0084,.0062,.98],[1.6,.001,-.006,1.2],[.7,0,-.4,.18],dict(jw=.24,ft=.18,cw=.34,ch=-.003,nw=.46,nz=-.001,nl=-.002,mw=.18,ew=-.02,es=.002),kx=1.08,ky=.96,hat='ban',beard=2,lash=[.4,.9,.8,0],tint={7:'#d9d2c4'})
A('chou','roll vest tie stand',.96,1.01,'slick',[.09,.0080,.0040,.90],[.7,-.001,.007,.5],[.35,0,.2,.28],dict(jw=-.03,hl=.10,ck=.12,cw=-.05,ch=.004,nw=.06,nz=.002,nl=.002,mw=.08,ew=.06,et=.06),kx=1.02,ky=.97,lash=[.7,.3,.2,1],skin=[.1,.5,.1,0],tint={1:'#20243a'})
A('dote','roll open',1.22,1.06,'none',[-.02,.0070,.0044,.84],[1.9,-.005,-.002,.5],[-.45,0,.8,.20],dict(jw=.26,ft=.10,cw=.42,ch=.001,nw=.62,nz=.001,nb=.003,mw=.26,ew=-.08,br=.006,**{'as':.0008}),kx=1.05,beard=2,bc='#231c1c',lash=[.4,.4,1,0],skin=[.3,.1,.3,0],tint={3:'#3a2a2a'})
A('kata','js lp co open sco',1.04,1.03,'back2',[-.04,.0074,.0050,.88],[1.4,-.002,-.004,1.2],[-.3,0,.1,.36],dict(jw=.07,hl=.12,ck=.07,cw=.10,ch=.003,nw=.18,nz=.004,nb=.003,nl=.002,mw=.08,ew=-.02,br=.003),beard=3,old=.6,lash=[.5,1,.5,0],skin=[.1,.5,.9,0])
A('ito','js lp jk open sco',.92,.98,'spikyw',[-.03,.0128,.0062,1.14],[.7,.004,-.001,1.2],[.25,0,-.25,.02],dict(jw=-.07,cw=-.14,ch=-.005,nw=-.08,nz=.0015,nl=-.003,mw=-.04,ew=.14,eh=.08,es=.0015),kx=1.05,ky=.93,lash=[.8,1.1,0,0],skin=[0,0,.4,0])
A('tobari','js lp co stand sco',.99,1.05,'under',[0,.0074,.0042,.88],[1.1,-.001,.001,.6],[-.35,0,.3,.26],dict(jw=.02,hl=.14,ck=.06,cw=.03,ch=.004,nw=.08,nz=.003,nl=.002,mw=.02,ew=.02),hat='hood',meg='tkuro',lash=[.5,.6,.2,0],skin=[0,.6,.4,0],tint={1:'#24272c',7:'#17171b'})
A('tetsuo','roll open',1.14,1.02,'under',[-.02,.0100,.0060,1.0],[1.6,.0,-.002,1.4],[.75,.05,-.1,.10],dict(jw=.17,ft=.12,cw=.24,ch=-.003,nw=.40,nz=.001,mw=.24,ew=.02,es=.001),kx=1.05,hat='cap2',beard=3,lash=[.4,1,.7,0],tint={3:'#8a7038'},hc='#c79a2c')
A('shizuku','ssl vest wa stand',.95,1.03,'slick',[-.05,.0078,.0050,.92],[.8,.002,-.005,1.0],[.1,0,-.3,.34],dict(jw=-.05,hl=.06,ck=.05,cw=-.06,ch=.002,nw=0,nz=.004,nl=.002,mw=-.03,ew=.05),kx=1.02,meg='tmaru',lash=[.7,1,.1,0],skin=[.1,.3,.5,0],tint={1:'#28343e',5:'#1e2226'})
A('gensan','roll ba open',1.13,.99,'under_b',[-.04,.0074,.0052,.86],[1.9,-.002,-.006,1.7],[.55,0,-.1,.26],dict(jw=.15,ft=.06,hl=.02,cw=.22,ch=-.001,nw=.48,nz=.003,nb=.003,mw=.18,ew=-.05,br=.004),kx=1.06,hat='ban',beard=2,old=1.2,lash=[.4,.9,.9,0],skin=[0,.2,.4,0],tint={3:'#26556e',5:'#1c3048',7:'#dcd8d0'})
A('haruto','roll open',.95,1.0,'spiky',[.0,.0116,.0056,1.08],[.9,.002,.002,1.0],[.4,0,-.1,.05],dict(jw=-.02,cw=-.05,ch=-.004,nw=0,nz=.0015,nl=-.002,mw=.06,ew=.10,eh=.04),kx=1.05,ky=.94,lash=[.7,1,0,0],tint={3:'#d8d4c8'})
A('ginji','ssl wa open sco',1.03,.98,'back2_b',[-.05,.0072,.0048,.86],[1.6,.0,-.007,1.6],[.3,0,-.2,.30],dict(jw=.04,hl=.10,ck=.09,cw=.08,ch=.002,nw=.28,nz=.004,nb=.004,nl=.004,mw=.08,ew=-.05,br=.004),kx=1.04,beard=2,old=1.2,lash=[.4,1,.7,0],skin=[0,.4,.5,0],tint={3:'#d9d5cc',5:'#d2cec6',7:'#94281f'})
A('shimeri','ssl ba stand',.93,.99,'mopc2',[-.04,.0098,.0062,1.04],[.7,.004,-.004,1.0],[-.05,0,-.35,.30],dict(jw=.0,ft=.07,cw=-.10,ch=-.006,nw=.04,nz=0,nl=-.002,mw=-.08,ew=.08,ey=-.001,es=.002),kx=1.07,ky=.93,meg='tmaru',lash=[.6,1,.1,0],skin=[0,0,.8,.4],tint={3:'#2a4a48'})
A('tenga',S,.99,1.07,'slick',[.05,.0074,.0040,.88],[1.0,-.002,.004,.7],[.1,0,.3,.24],dict(jw=.03,ck=.09,hl=.06,cw=.06,ch=.003,nw=.05,nz=.005,nb=.003,nl=.002,mw=.06,ew=.05,br=.002),kx=1.03,ky=.96,lash=[.7,.7,.1,0],skin=[.1,.3,0,0],tint={5:'#151217'})
A('sora','roll ba open',.92,.98,'mop',[-.02,.0124,.0064,1.12],[.6,.004,-.002,1.2],[.6,0,-.4,.04],dict(jw=-.04,ft=.06,cw=-.12,ch=-.008,nw=-.04,nz=0,nl=-.003,mw=0,ew=.14,eh=.08),kx=1.07,ky=.93,lash=[.9,1.1,0,0],tint={3:'#7f9ea8',5:'#d9d6ce'})
A('yonaga','js lp co vf tie stand',.98,1.06,'part',[.03,.0072,.0042,.88],[1.0,.0,-.001,1.0],[.25,0,-.1,.30],dict(jw=-.03,hl=.12,ck=.10,cw=-.02,ch=.004,nw=.06,nz=.005,nb=.003,nl=.003,mw=.02,ew=.02),kx=1.02,ky=.97,meg='tkin',old=1,lash=[.6,.9,.2,1],skin=[0,.45,.3,0],tint={5:'#232038'})
A('kujaku','js lp co vf tie stand',.96,1.05,'pomp',[.08,.0088,.0040,.94],[.7,.0,.006,.7],[.35,0,.1,.20],dict(jw=-.06,ck=.09,cw=-.10,ch=.002,nw=-.05,nz=.004,nb=.001,nl=.001,mw=.03,ew=.14,et=.05),kx=1.02,ky=.96,lash=[1.1,.8,0,0],skin=[.35,.2,0,0],tint={5:'#1d3a3a'})
A('gouda','js lp co vf tie stand',1.18,1.05,'back2_b',[-.01,.0076,.0048,.88],[1.8,-.004,.0,1.1],[-.4,0,.65,.20],dict(jw=.22,ft=.08,cw=.36,ch=.001,nw=.44,nz=.003,nb=.004,mw=.20,ew=-.05,br=.006),kx=1.05,beard=2,lash=[.4,.7,.9,1],skin=[.2,.2,.3,0],tint={5:'#4a1f1c'})
A('shirogane',S,.97,1.03,'part',[.01,.0082,.0044,.92],[.7,.001,.001,.8],[-.05,0,.05,.20],dict(jw=-.05,ck=.06,cw=-.06,ch=.002,nw=-.05,nz=.004,nb=.001,nl=.001,mw=-.04,ew=.07),kx=1.02,meg='tgin',lash=[.8,.9,0,0],skin=[.1,.25,.1,0],tint={5:'#33374a'})
A('dairi',S,1.0,1.04,'slick',[0,.0080,.0044,.9],[1.0,-.002,.0,.5],[-.2,0,.2,.16],dict(jw=.05,ck=.02,cw=.12,ch=.001,nw=.04,nz=.003,mw=-.02,ew=0),kx=1.03,meg='tkuro',lash=[.5,.5,0,0],tint={5:'#121318',7:'#0e0e12'})
A('garo','roll ba open',1.17,1.02,'under_b',[.01,.0076,.0046,.86],[1.8,-.004,.0,1.2],[-.35,0,.6,.20],dict(jw=.20,hl=.06,ck=.06,cw=.34,ch=.002,nw=.54,nz=.001,nb=.004,mw=.20,ew=-.06,br=.005),kx=1.05,hat='helm',beard=2,lash=[.4,.6,1,0],skin=[.2,.3,.4,0],tint={3:'#7c4a26',5:'#33302e'},hc='#b8391f')
open('/tmp/n/gen/men.js','w').write('\n'.join(R)+'\n');print(len(R))
