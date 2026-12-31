# 敵の見た目の表を作る。python foes.py js/foebody.js で、「敵の表」から「ここまで」の間を入れ替える
import sys,re
def M(cut,hair,tip,iris,eye,brow,calm,g,**k):
    f=dict(s='b',kx=k.pop('kx',1.04),ky=.95,cut=cut,hair=hair,tip=tip,bc=k.pop('bc',hair),iris=iris,eye=eye,brow=brow,calm=calm,lash=k.pop('lash',[.7,1,0,0]),skin=k.pop('sk',[.1,.1,.1,0]));f.update(k);f['g']=dict(cz=.002,**g);return f
def T(cut,hair,tip,iris,k=1.08,eye=[-.001,.92,.74,.003],brow=[-.0008,-.001,.85],g={},tie=None,r=.1,sh=[3,0,.006]):
    t=dict(cut=cut,hair=hair,iris=iris,eye=eye,brow=brow,k=k,n=dict(r=r),g=g,sh=sh)
    if tip:t['tip']=tip
    if tie:t['tie']=tie
    a,b=cut.split('_')
    c=dict(bob='bobf',long='longf',pony='ponyf2',bun='bunf',low='ponyf2',twinl='twinlf',short='shortf',half='longf')[a]+'_'+b
    if a=='twinl':c='twin'
    return dict(s='w',kx=1.05,ky=.95,cut=c,hair=hair,tip=tip or hair,bc=hair,iris=iris,eye=[.05,.0130,.0052,1.2],brow=[.7,0,.005,.8],calm=[-.2,0,.4,.14],lash=[1.1,1.05,0,0],skin=[.4,.1,0,0],t=t,g=dict(jw=-.02))
E1=[.03,.0086,.0044,.94];E2=[.06,.0092,.0042,.94];E3=[-.02,.0082,.0050,.90];E4=[.0,.0104,.0052,1.02]
R={}
def add(v,b,on,tint,skin,f,gun='smg',w=1.,h=1.02,**k):R.setdefault(v,[]).append(dict(b=b,on=on,w=w,h=h,tint=tint,skin=skin,gun=gun,f=f,**k))
S='js lp jk vf tie stand'
t0={1:'#34345c',2:'#2a2a4a',3:'#f0f0f4',4:'#1b1a22',5:'#26264a',7:'#d82850'}
add(0,'u',S,t0,'0xe9c0a4',M('spikyw','#cfd6ea','#f4f7ff','#6a90d8',E2,[.9,0,.004,.9],[-.35,0,.6,.16],dict(jw=.0,cw=-.02,ch=-.002,nz=.002,ew=.08,mw=.02),bc='#9aa0b6'),w=.98)
add(0,'u',S,t0,'0xcf9d78',M('back2','#bcc4da','#eef2ff','#8a7a5a',E3,[1.4,-.002,-.002,1.2],[-.4,0,.5,.2],dict(jw=.13,cw=.22,ch=.0,nw=.2,nz=.003,ck=.05,mw=.1,br=.003),bc='#868da2',beard=3),w=1.08,h=1.03,meg='tkuro')
add(0,'u','js lp jk tie stand',t0,'0xf0ccb4',M('mop','#dfe4f2','#aab8e0','#9a6ad0',E4,[.8,.001,.001,1],[-.1,0,.3,.2],dict(jw=-.06,cw=-.12,ch=-.004,nw=-.05,ew=.12),bc='#a8aec2'),w=.94,h=.99)
t1={1:'#a01c44',2:'#2a2238',3:'#241c34',4:'#1b1820',7:'#e8b03c'}
add(1,'x','bl bc tie jk js lp pt',t1,'0xffd8c2',T('bun_b','#e8502c','#ff9a5c','#e8a030',g=dict(jw=-.02,ch=.005)),w=.91,h=1.0)
add(1,'x','bl bc tie jk js lp pt',t1,'0xd9a582',T('pony_c','#d8442a','#ff8a4a','#7ac070',k=1.07,eye=[-.0012,.94,.80,.002],g=dict(jw=.03,ck=-.02,ch=.003,cw=.05),tie='0xe8b03c'),w=.93,h=1.02)
add(1,'u',S,{**t1,5:'#3a1428'},'0xe6b592',M('pomp','#e24a2a','#ff8c50','#c8502a',E2,[1.2,-.001,.003,1.1],[-.2,0,.7,.16],dict(jw=.06,cw=.06,ch=.001,nz=.003,ck=.05,mw=.08),bc='#9a3420'),w=1.01)
t2={1:'#ece8f2',2:'#ded8ea',3:'#2c2444',4:'#e4e0ea',5:'#d4cee2',7:'#1fb8c8'}
add(2,'u',S,t2,'0xa8704e',M('slickb','#1f8fa8','#58c8d8','#40d0d8',E3,[1.3,-.001,.0,1.1],[-.3,0,.3,.24],dict(jw=.08,cw=.16,nw=.22,nz=.003,mw=.1,ck=.04),bc='#17687a',beard=3),w=1.05,h=1.03)
add(2,'u','js lp jk tie stand',t2,'0xb87c58',M('longr','#2098b0','#7adce8','#e0b040',E1,[.9,0,.002,1],[.0,0,.2,.28],dict(jw=.02,cw=.0,ch=-.001,nz=.004,ck=.05,ew=.08),bc='#1a7086'),w=.96,h=1.04,meg='tmaru')
add(3,'u','js lp co open sco',{1:'#c81634',2:'#1c1420',3:'#18121e',4:'#17131a',7:'#1a141f'},'0xf2cdb8',M('longr','#17121d','#7a1a2c','#e04858',E2,[.85,-.001,.004,.8],[-.15,0,.45,.24],dict(jw=-.04,cw=-.08,ch=.001,nz=.004,ew=.10,et=.04,ck=.04)),w=.98,h=1.05)
add(4,'y','iron vest plt pad hipp brace',{1:'#5a6478',2:'#2c3240',3:'#323846',4:'#20242c',5:'#b4bccc',7:'#ee7a1c'},'0xb08a70',M('none','#2c3240','#2c3240','#ff8a30',E3,[1.5,0,0,1],[-.5,0,1,.2],dict(jw=.1,nz=-.0045,nw=-.3)),w=1.13,h=1.05,gun='lmg',gc='0xee7a1c')
add(5,'u','js lp co open sco',{1:'#efeaf4',2:'#2c1c48',3:'#2c1c48',4:'#1c1626',7:'#e8a41c'},'0xecc6ae',M('under_l','#6a38b8','#b890f0','#ffb820',E1,[1.0,0,.002,1.1],[.15,0,.2,.26],dict(jw=.02,cw=.02,ch=.0,nz=.004,ck=.06,ew=.06,mw=.06),bc='#452678'),w=1.03,h=1.06,head="b=>FGear.fedora(b,0xe9e4ee,0xe8a41c)")
t7={1:'#f0681c',2:'#2a2430',3:'#4a3024',4:'#231c22',5:'#33292c',7:'#f0c838'}
add(7,'y','hipp hol brace',t7,'0xe8b48c',M('spikyw','#f0cf48','#fff0a0','#e07a2a',E4,[1.1,-.001,.003,1.1],[-.1,0,.9,.08],dict(jw=.02,cw=.04,ch=-.004,nz=.001,ew=.12,mw=.12,ft=.03),bc='#a8862a'),gun='shot',gc='0xd83a2a',w=.99,h=1.0,head="b=>FGear.hachi(b,0xf4f0e6)")
add(7,'y','hipp hol brace',{**t7,1:'#e8601a'},'0xc08a62',M('hawk','#e8c43c','#fff0a0','#6a4a2a',E3,[1.7,-.003,-.001,1.2],[-.4,0,1,.14],dict(jw=.16,cw=.26,nw=.34,nz=.002,mw=.18,br=.003),bc='#8a6c22',beard=2),gun='shot',gc='0xd83a2a',w=1.08,h=1.02)
t8={1:'#2f5590',2:'#1c2434',3:'#1c2c48',4:'#171c28',5:'#3f6aa8',7:'#2f78c0'}
add(8,'y','vest hipp helm vis brace',t8,'0xf0c4a0',M('under','#1c2434','#2a3448','#5a8ac0',E3,[1.3,-.001,.0,1.2],[-.35,0,.5,.2],dict(jw=.12,cw=.22,nw=.16,nz=.002,mw=.08)),gun='pistol',w=1.08,h=1.03)
add(8,'y','vest hipp helm vis brace',t8,'0xb8845e',M('under_b','#1a1a20','#2a2a32','#5a4a3a',E3,[1.6,-.002,-.001,1.2],[-.4,0,.7,.2],dict(jw=.05,cw=.10,nw=.3,nz=.003,mw=.12,ck=.05),beard=2),gun='pistol',w=1.05,h=1.02)
t9={1:'#44663c',2:'#2a3226',3:'#1c241a',4:'#1e211a',7:'#7ab444'}
add(9,'u','js lp co stand sco',t9,'0xe0b48c',M('under_l','#4a3220','#5a4632','#a8d860',E1,[1.0,-.001,.001,1],[-.3,0,.2,.3],dict(jw=-.02,cw=-.02,ch=.002,nz=.004,ck=.07,hl=.06),beard=3),gun='long',gc='0xa8ef6a',w=.98,h=1.04,head="b=>FGear.fedora(b,0x324a2c,0x9ad860)")
add(9,'u','js lp co stand sco',t9,'0xf0d0b8',M('under','#8a7a5a','#c0ac80','#6ab0a0',E2,[.7,0,.003,.8],[-.2,0,.1,.26],dict(jw=-.06,cw=-.10,ch=.001,nz=-.003,ew=.1)),gun='long',gc='0xa8ef6a',w=.94,h=1.03,head="b=>{FGear.fedora(b,0x324a2c,0x9ad860);FGear.veil(b,0x6a9c3c);}")
t10={1:'#d8ac38',2:'#3a3020',3:'#5a4a24',4:'#2c2418',5:'#4a3c20',7:'#f05a24'}
add(10,'y','vest bomb gren vis',t10,'0xb87c58',M('spikyw','#4a281a','#8a5030','#e0902a',E4,[1.4,.001,.002,1.2],[.5,0,.4,.10],dict(jw=.06,cw=.10,nw=.24,nz=.001,mw=.18,ft=.04),beard=3),w=1.05,h=1.0)
add(10,'y','vest bomb gren vis',t10,'0xe2b48e',M('afro','#6a3620','#8a4a24','#6a9a4a',E4,[1.2,.002,.002,1],[.4,0,.3,.08],dict(jw=.02,cw=-.02,ch=-.005,ft=.06,nw=.12,mw=.16,ew=.1)),w=1.0,h=.98)
add(11,'y','vest plt helm vis jaw pad thp brace hipp',{1:'#55555e',2:'#2a2a30',3:'#34343c',4:'#1e1e24',5:'#74747e',7:'#e8302c'},'0xc8a890',M('under','#2a2a30','#3a3a42','#a04030',E3,[1.7,-.003,-.001,1.2],[-.5,0,1,.2],dict(jw=.1,nz=-.0045,mw=-.1)),gun='lmg',gc='0xe8302c',w=1.16,h=1.02)
t12={1:'#1c1828',2:'#14101c',3:'#14101c',4:'#121018',7:'#d81838'}
add(12,'u','js lp jk stand sco',t12,'0xe8d2ca',M('spikyw','#e4e0f0','#ffffff','#e02848',E2,[.7,-.001,.004,.7],[-.2,0,.5,.24],dict(jw=-.06,cw=-.12,nz=-.0045,ew=.12,et=.04),bc='#9a96a8'),w=.95,h=1.02,head="b=>FGear.veil(b,0x1d1828)")
add(12,'x','bl bc jk js lp pt sco',t12,'0xf4dcd4',T('pony_a','#e8e4f4','#ff9ab0','#f03a58',eye=[-.0008,.95,.78,.003],g=dict(jw=-.03,ch=.003),tie='0xd81838'),w=.90,h=.99,head="b=>FGear.veil(b,0x1d1828)")
add(13,'u','js lp co stand sco',{1:'#ece8f0',2:'#1a1018',3:'#1a1018',4:'#141016',7:'#b81030'},'0xffdcc8',M('back2','#1d141c','#3a2430','#e02848',E1,[.8,0,.002,.8],[-.2,0,.5,.3],dict(jw=-.04,nz=-.006,nw=-.4)),w=.99,h=1.06,head="(b,g)=>FGear.men(b,g)")
add(14,'u','js lp co stand sco',{1:'#241d38',2:'#120e1c',3:'#120e1c',4:'#100d16',7:'#7a42e8'},'0xe0cad6',M('under_l','#16121f','#5a34a8','#b07aff',E2,[.7,-.001,.004,.6],[-.3,0,.5,.3],dict(jw=-.08,cw=-.14,nz=-.004,hl=.06,ck=.06,ew=.1,et=.05)),w=.97,h=1.07,head="b=>{FGear.fedora(b,0x241d38,0x8a52f0);FGear.veil(b,0x181326);}")
add(15,'y','vest plt helm vis pad brace thp hipp',{1:'#6a1a28',2:'#241418',3:'#2c161c',4:'#1a1014',5:'#d0a040',7:'#f0b840'},'0xb07c60',M('under_b','#1c1014','#3a2226','#c08030',E3,[1.8,-.003,-.001,1.3],[-.4,0,.9,.18],dict(jw=.24,cw=.36,nw=.5,nz=.002,mw=.2),beard=2),gun='lmg',gc='0xf0b840',w=1.17,h=1.04)
t16={1:'#d82a80',2:'#241a30',3:'#f4e6ee',4:'#1c1624',7:'#f0c43c'}
add(16,'x','bl bc jk js lp pt sco',t16,'0xffdcc8',T('twinl_d','#4a2a5e','#ff7ab8','#f0509a',k=1.12,eye=[.0004,1.03,.98,.001],brow=[.0006,.001,.9],g=dict(jw=-.01,ck=.03,ch=-.005,cw=-.06),tie='0xf0c43c',r=.4),gun='pistol',twin=1,w=.88,h=.97)
add(16,'u','js lp jk open sco',t16,'0xe2b494',M('spikyw','#5a2470','#e85aa0','#e85aa0',E2,[.8,.001,.004,.9],[.3,0,.3,.14],dict(jw=-.02,cw=-.06,ew=.12,mw=.1)),gun='pistol',twin=1,w=.96,h=1.01)
t17={1:'#eef0ec',2:'#3a5a54',3:'#2f8a78',4:'#e0e2de',7:'#2fc89a',5:'#d8dcd8'}
add(17,'x','bl bc tie co js lp pt',t17,'0xf8d6c2',T('bob_a','#6a4632','#9a6a4a','#3ab890',k=1.12,eye=[.0003,1.02,.96,-.001],brow=[.001,.002,.9],g=dict(ck=.03,ch=-.004),r=.3),gun='pistol',w=.90,h=.98,head="b=>FGear.nurse(b,0xf6f8f4,0x2fc89a)",body="FGear.med")
add(17,'u','js lp co tie stand',t17,'0xe4bb9c',M('part','#6a4028','#96643c','#3a9a7a',E1,[.9,.001,-.002,1],[.1,0,-.1,.18],dict(jw=.0,cw=.0,nz=.003,ck=.03)),gun='pistol',meg='tgin',w=.99,h=1.02,body="FGear.med")
add(18,'y','vest tank gas helm pad brace hipp',{1:'#8a3018',2:'#2c2420',3:'#3a2a22',4:'#1c1614',5:'#5a4034',7:'#eca020'},'0xc89878',M('under','#1c1614','#2c2420','#c08040',E3,[1.5,-.002,0,1],[-.4,0,.8,.2],dict(jw=.1,nz=-.0045)),gun='shot',gc='0xeca020',w=1.12,h=1.02)
add(19,'u','js lp co vf tie stand',{1:'#5a2a9a',2:'#1e1630',3:'#f0e6cc',4:'#17131f',5:'#2c1a50',7:'#e8b23c'},'0xf0c8b0',M('under_b','#d8d0e4','#ffffff','#a070f0',E1,[1.1,0,-.001,1.1],[.2,0,.1,.22],dict(jw=.04,cw=.1,nz=.004,nw=.08,mw=.1,ck=.05),bc='#a39cb0',beard=2,old=.7),gun='pistol',w=1.04,h=1.05,head="b=>FGear.fedora(b,0x3a1a70,0xe8b23c)",body="FGear.flag")
t20={1:'#8ab4b8',2:'#4a6a74',3:'#e0f0f2',4:'#36505a',7:'#cfeef2'}
add(20,'x','bl bc co js lp pt sco',t20,'0xf6e2da',T('long_b','#dceef2','#8ad0dc','#58d0e0',k=1.09,eye=[-.0006,.96,.74,.001],brow=[0,.001,.7],g=dict(jw=-.03,ch=.003,cw=-.05)),w=.90,h=1.0,head="b=>FGear.veil(b,0x7fb0b8)")
add(20,'x','bl bc co js lp pt sco',t20,'0xe8cabc',T('short_d','#c8e4ea','#f4ffff','#a090f0',eye=[-.001,.93,.70,.003],g=dict(jw=-.01,ch=.002)),w=.92,h=1.02,head="b=>FGear.veil(b,0x7fb0b8)")
add(21,'y','vest helm tube gren brace hipp',{1:'#6a5a34',2:'#34301e',3:'#3a3c32',4:'#221e14',5:'#4a4426',7:'#e8d440'},'0xc89070',M('under_b','#3a2a18','#5a4428','#8a9a4a',E3,[1.5,-.001,-.003,1.3],[-.1,0,.2,.24],dict(jw=.12,cw=.2,nw=.34,nz=.002,mw=.1,ft=.05),beard=2),gun='pistol',w=1.09,h=.99)
add(22,'y','vest plt helm kab pad thp brace hipp',{1:'#1c2c50',2:'#141a2c',3:'#2c4478',4:'#10141f',5:'#e8b030',7:'#e8b030'},'0xc8a890',M('under','#141a2c','#141a2c','#9ad8ff',E3,[1.5,-.002,0,1],[-.4,0,.8,.2],dict(jw=.1,nz=-.0045)),gun='shot',gc='0xe8b030',w=1.18,h=1.04)
add(23,'u','js lp co open sco',{1:'#20242e',2:'#dcd8d0',3:'#ece8de',4:'#17181e',7:'#b81c34'},'0xf0ccb2',M('ponyf2_c','#15151b','#3a3a4a','#c83a4a',E2,[1.1,-.002,.003,1],[-.3,0,.3,.24],dict(jw=.0,cw=.0,ch=.002,nz=.004,ck=.06,ew=.06,et=.03),scar=1),gun='sword',w=1.0,h=1.05,body="FGear.saya")
add(24,'y','vest plt oni pad thp brace hipp',{1:'#7a1420',2:'#1a1216',3:'#2a181a',4:'#140e10',5:'#c81824',7:'#f0b838'},'0x9a5a48',M('back2','#ece4d8','#ffffff','#ffd040',E3,[1.5,0,0,1],[-.4,0,.8,.2],dict(jw=.1,nz=-.006,nw=-.4),bc='#a8a096'),gun='lmg',gc='0xf0b838',w=1.18,h=1.07)
def js(v,key=None):
    if key=='body':return '(A,B)=>'+v+'(A,B)'
    if key in('head','body','skin','gc','tie') and isinstance(v,str):return v
    if isinstance(v,dict):return '{'+','.join(f'{k}:{js(x,k)}' for k,x in v.items())+'}'
    if isinstance(v,list):return '['+','.join(js(x) for x in v)+']'
    if isinstance(v,str):return "'"+v+"'"
    if isinstance(v,float):return re.sub(r'^(-?)0\.',r'\1.',('%.4f'%v).rstrip('0').rstrip('.') or '0')
    return str(v)
tb='// ---- 敵の表（tools/mdl/npc/people/foes.py で作った物） ----\nconst FBODY = {\n'+''.join(f'{v}:[\n'+''.join(' '+js(n)+',\n' for n in L)+'],\n' for v,L in sorted(R.items()))+'};\n// ---- ここまで ----'
p=sys.argv[1];s=open(p).read();s=re.sub(r'// ---- 敵の表.*?// ---- ここまで ----|const FBODY = \{\};',lambda m:tb,s,count=1,flags=re.S);open(p,'w').write(s)
