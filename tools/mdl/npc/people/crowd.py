# 通行人の表を作る。色は今までの姿（crowd.txt: ページの LOOKS* を書き出したもの）から取る
import common as c, json, random
c.C.clear()
for l in open('/tmp/t/crowd.txt'):
    a=l.rstrip('\n').split(' | ')
    if len(a)>3:
        o=json.loads(a[3]);o.setdefault('inn',o['top']);c.C[a[0]]=o
R=[]
def rnd(k):return random.Random('machi'+k)
def M(k,on,w,h,cut,kind='mid',b='u',**f):
    q=rnd(k);u=q.uniform
    big=kind=='big';old=kind=='old';yo=kind=='young'
    g=dict(jw=round(u(.12,.24) if big else u(-.03,.07),3),ck=round(u(.0,.09),3),cw=round(u(.2,.36) if big else u(-.06,.10),3),ch=round(u(-.006,-.002) if yo else u(-.002,.002),4),nw=round(u(.2,.5) if big or old else u(-.04,.14),3),nz=round(u(.001,.004),4),nl=round(u(-.002,.002),4),mw=round(u(-.04,.16),3),ew=round(u(-.05,.02) if big else u(.03,.13),3))
    if yo:g.update(ft=round(u(.02,.08),3),eh=.05)
    eye=[round(u(-.05,.03),3),round(u(.0112,.0126) if yo else u(.0074,.0094),4),round(u(.0056,.0064) if yo else u(.0042,.0054),4),round(u(1.04,1.14) if yo else u(.88,.98),2)]
    brow=[round(u(1.4,1.8) if big or old else u(.7,1.1),2),round(u(-.002,.003),4),round(u(-.005,.002),4),round(u(.8,1.4),2)]
    calm=[round(u(-.1,.6),2),0,round(u(-.35,.2),2),round(u(.05,.12) if yo else u(.14,.28),2)]
    p=dict(kx=1.06 if yo else 1.04,ky=.94,lash=[.7,1,0 if not (big or old) else .6,0],skin=[.1,.4 if old else .1,.2,0]);p.update(f)
    if old:p.setdefault('old',1.1)
    R.append(c.row(k,on,w,h,cut,eye,brow,calm,g,b=b,**p))
def F(k,on,w,h,cut,style,kind='mid',tie=0,b='x',**f):
    q=rnd(k);u=q.uniform;r=lambda a,z,n=3:round(u(a,z),n)
    y=kind=='young';s=kind=='cool';L=c.C[k];hr=c.rgb(L['hair']);tp=c.rgb(L.get('tip',L['hair']))
    t=dict(cut=style,hair=c.hx([x*.95+(8 if max(hr)<60 else 0) for x in hr]),tip=c.hx([min(255,x*1.05+12) for x in tp]),iris=L.get('iris',['',q.choice(['#7a5038','#5a7a9a','#4a8a6a','#8a6ab0','#a06a3a','#c08a30'])])[1],
      eye=[r(.0002,.0009,4) if y else r(-.0008,-.0002,4) if s else r(-.0002,.0005,4),r(1.02,1.07) if y else r(.93,.98) if s else r(.97,1.02),r(1.0,1.10) if y else r(.72,.82) if s else r(.86,.96),r(-.005,.0,4) if y else r(.001,.0032,4) if s else r(-.006,-.001,4)],
      brow=[r(.001,.0022,4) if y else r(-.0008,.0008,4),r(.002,.004,4) if y else r(-.001,.002,4),r(.8,1.2,2)],k=r(1.13,1.16) if y else r(1.07,1.12),n=dict(r=r(.6,.85) if y else r(.1,.5)),
      g=dict(jw=r(.0,.08) if y else r(-.03,.05),ck=r(.03,.08) if y else r(-.03,.03),ch=r(-.013,-.006,4) if y else r(.0,.007,4) if s else r(-.004,.003,4),cw=r(-.08,.06)),sh=[r(2.2,4.0,1),r(-.010,.010,4),r(.004,.014,4)])
    if style[:3]=='bun':t.pop('tip')
    if tie:t['tie']='0x%06x'%tie
    f.setdefault('lash',[1.1,1.05,0,0]);f.setdefault('skin',[.3,0,.1,0])
    R.append(c.row(k,on,w,h,cut,[0,.014,.006,1.3],[.6,.002,0,1],[.2,0,0,.1],dict(jw=0),b=b,t=t,**f))
S='js lp jk vf tie stand'
# 夕闇市の外の街
M('pa0',S,.98,1.02,'part')
F('pa1','bl bc jk js lp ps tg',.88,.97,'longf_a','half_b','young',bag='#8a5a3a',tint={2:'#6a4a70',3:'#e8e0dc'})
M('pa2','hd js pt',.96,1.0,'spiky','young',b='x',s='b',ca=1,tint={1:'#241a40',7:'#b070ff'})
F('pa3','bl bw bsl ps tg tie',.85,.92,'bobf_a','bob_a','young',tint={3:'#e6e2e6',1:'#3a4a8a',2:'#2a3a6a',7:'#b8404e'})
M('pa4','roll open',1.16,1.03,'back2_b','big',beard=2)
F('pa5','hd js pt',.88,.98,'ponyf','pony_d','mid',0xf4e04a,ca=2,tint={1:'#dcd8e4'})
M('pa6','roll open',.97,1.0,'under','young',hat='cap2',hc='#c86a26',bag='#3a3a44',tint={3:'#c46a28'})
F('pa7','bl bc bsl ls tg sco',.92,.90,'bunf_c','bun_c','mid',tint={3:'#6e608a',2:'#4c4458',7:'#c090a0'},skin=[.15,.3,.5,0])
M('pa8','js lp co stand',.97,1.04,'slick',meg='tgin')
F('pa9','bl bc co js lp pt',.91,1.03,'bobf_c','bob_c','cool',lip=.45,tint={1:'#a8323f'})
M('pa10','js lp jk stand vf',.98,.95,'under_b','old',beard=2,hat='cap2',hc='#5a4c40')
F('pa11','hd js pt',.84,.92,'twin','twin','young',0x19c8e8,ca=1,tint={1:'#1c1a2a'})
# 夕闇市
M('py0','js lp co open',.97,1.02,'spikyw',hat='hood',hc='#3a2a34')
F('py1','bl bc co js pt',.90,1.02,'longf_b','long_b','cool',scar=1,lip=.3,tint={1:'#66202b'})
M('py2','roll open',1.18,1.04,'none','big',beard=2,scar=1,tint={3:'#4c402e'})
F('py3','hd js pt sco',.86,.95,'twinl_a','twinl_d','young',0xc88a2a,bag='#5a4030',tint={1:'#463760',7:'#b07a26'})
M('py4','roll open',1.02,.99,'under_b',beard=2,hat='ban',hc='#8a2a24',bag='#4a3a2a')
M('py5','js lp co open sco',.97,1.02,'slick','old',meg='tkuro',tint={7:'#6a2024'})
# 極光市
M('pk0',S,.97,1.03,'slick',meg='tkaku')
F('pk1','bl bc co js lp ps tg sco',.89,1.0,'longf_c','long_a','mid',bag='#b08a50',lip=.3,tint={1:'#d8d0c8',2:'#a88c64',7:'#983048'})
M('pk2','js lp co stand',.95,1.01,'mop',meg='tgin',tint={1:'#ccd4d8'})
F('pk3','polo ss',.88,.99,'ponyf','pony_b','young',0x3a5a8a,b='v',bag='#3a5a8a',tint={1:'#3c948c',2:'#cfcac2'})
M('pk4','js lp co vf tie stand',1.15,1.03,'back2_b','big',beard=2,old=1)
F('pk5','hd js ps tg',.85,.93,'bobf_a','bob_d','young',ca=1,tint={1:'#50289a',2:'#2a2a3a'})
# 旧払暁市
M('pf0','roll open',1.0,1.0,'under_b',hat='ban',hc='#a84c1a',bag='#6a5034',beard=3)
F('pf1','bl bc jk js ps tg bo sco',.89,.98,'bobf_c','bob_b','cool',lip=.3,tint={1:'#5c2642',2:'#36223a',7:'#c8602a'})
M('pf2','roll open',1.18,1.02,'under_b','big',beard=2,hat='cap2',hc='#46382a')
F('pf3','hd js pt',.89,.97,'longf_d','hood_d','mid',tint={1:'#4e4434'})
M('pf4','js lp co open',.95,1.04,'spikyw',meg='tkuro')
M('pf5','hd js pt',.88,.88,'mop','young',b='x',s='b',tint={1:'#7a5230'})
# 駅
M('pt0',S,.93,.97,'mopc2','young',bag='#2a2a34')
F('pt1','bl bc jk js lp ps tg rib',.85,.93,'ponyf2_a','pony_a','young',0xc84a5a,bag='#5a3a2a',tint={1:'#24345a',2:'#4a5878',7:'#b04452'})
M('pt2',S,.99,1.02,'slick',meg='tkaku',bag='#3a2a20')
F('pt3','bl bc co js lp ls tg sco',.89,.99,'bunf_a','bun_a','mid',bag='#a87a46',tint={7:'#cfc2a4'})
M('pt4','roll open',1.0,1.03,'under',hat='cap2',hc='#d8d4c6',bag='#3a7a5a',kind='young',tint={3:'#bc5040'})
F('pt5','polo ss',.89,1.0,'longf_a','long_c','young',b='v',bag='#a04652',tint={1:'#c8a03c'})
F('pt6','bl bc jk js lp ls tg',.88,.97,'bobf_b','bob_b','mid',bag='#c8bca8',tint={1:'#a0809a',2:'#6e4862'})
M('pt7','js lp jk vf stand',1.12,1.03,'back2_b','big',beard=2,bag='#5a4a34')
# 黒服
M('ps0',S,1.10,1.06,'slick','big',meg='tkuro',ear='#17171c',tint={5:'#121318'})
F('ps1','bl bc tie jk js lp pt',.91,1.03,'bunf_b','bun_b','cool',meg='tkuro',ear='#17171c',tint={1:'#17171d'})
M('ps2',S,1.16,1.06,'none','big',beard=2,meg='tkuro',ear='#17171c',tint={5:'#121318'})
open('/tmp/n/gen/zcrowd.js','w').write('\n'.join(R)+'\n');print(len(R))
