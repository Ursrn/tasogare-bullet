# 敵の装備の服。使い方: KAO=…/js/kao.js python foe.py → out/wy.*  戦闘服、防弾着、かぶと、面、肩あて、背負い物。色は8区分で、あとから変える
import sys,os
sys.argv=['npc.py','y'];_d0=os.path.dirname(os.path.abspath(__file__));_src=open(os.path.join(_d0,'npc.py')).read();exec(_src.split("if WH=='a'")[0])
G_='#8a8a90';LN='#33343a';KG=dict(cav=.66,edge=.38,hl='#d6d6de')
def cam(k,seed,s=2,light=(-.4,-1.)):return cloth(k,G_,s,light=light,**KG)
def lin(t,m,c=LN,k=.85):return over(t,m*k,c)
# ---- 戦闘服: 政府軍の形（npc.py の g）を、灰色で借りる ----
g=_src.split("if WH=='g'")[1].split('\n',1)[1].split("    # 鉄帽と")[0]
g=g[g.index("    PARTS.append(dict(BASE['hand']"):]
for a,b in (("'#3b3d33'","'#8a8a90'"),("'#23251f'","'#55565c'"),("t=over(t,m*1.,'#4d523b');",""),("over(over(t,((np.abs(d)<.024)&(np.abs(s2-.115)<.016))*1.,'#2f5f94'),((np.abs(d)<.024)&(np.abs(s2-.115)<.005))*1.,'#e6e6e0')","t"),
  ("'#3a3327'","'#8a8a90'"),("'#8d8468'","'#d6d6de'"),("'#2c271e'","'#77777d'"),("'#1c1914'","'#4a4a50'"),("'#17150f'","'#3a3a3e'"),("'#1a1812'","'#4a4a50'"),
  ("VC='#4b5038'","VC='#8a8a90'"),("'#a5a68a'","'#d6d6de'"),("'#33372a'","'#66666c'"),("'#1e2018'","'#3c3c42'"),("'#23261b'","'#4a4a50'"),("'#5a5d43'","'#8a8a90'"),("'#22241f'","'#3c3c42'"),("'#1c1e1c'","'#33333a'"),("'#2a2d20'","'#4a4a50'"),
  ("'#565a41'","'#8a8a90'"),("'#1f2118'","'#3c3c42'"),("'#34382a'","'#5c5c62'"),("t=camo(k['shape'],21,.0016);",""),("'#3a3e2e'","'#8a8a90'"),("'#2b2d26'","'#8a8a90'"),("'#161715'","'#3c3c42'"),("beltp('#2c2e24','#8a8a70')","beltp('#3a3a40','#c8c8d0')"),("'#22241a'","'#44444a'")):
    assert a in g,a
    g=g.replace(a,b)
exec('if 1:\n'+g)
for q in PARTS:
    if q['name']=='pack':q['name']='gpack';q['opt']='gpack'
    if q['name'] in('vest','pouch'):q['opt']='vest'
    if q['name'] in('hipp',):q['opt']='hipp'
    if q['name']=='holster':q['opt']='hol'
def shade(k,t,a=.62):return np.clip(t*(1-a*ss(.1,.8,k['ao']))[...,None]*(.86+.24*k['N'][...,1])[...,None],0,1)
def plain(col=G_,a=.62):return lambda k:shade(k,flat(k['shape'],col),a)
def edge(d,w=.0016):return np.exp(-(d/w)**2)
def hp(col=G_,f=None):return lambda q,k:shade(k,f(q,flat(k['shape'],col),k) if f else flat(k['shape'],col))
def m3(a):return np.stack([np.abs(a[...,0]),a[...,1],a[...,2]],-1)
# ---- かぶと。ひたいの張り出し、まん中の筋、耳まで下がる横、首すじの守り ----
def he(p):return .150-.058*ss(.050,-.005,p[...,2])-.034*ss(-.035,-.095,p[...,2])
def helmf(p):
    q=m3(p);d=ell(p,(0,.140,-.008),(.1030,.1270,.1215));d=smax(d,-(p[...,1]-he(p)),.004)
    r=smax(ell(p,(0,.140,-.008),(.1065,.1300,.1255)),np.abs(p[...,1]-he(p)-.006)-.0055,.002);d=np.minimum(d,r)
    d=np.minimum(d,smax(smax(ell(p,(0,.140,-.008),(.1085,.1325,.1275)),np.abs(p[...,0])-.017-.012*ss(.05,-.1,p[...,2]),.003),-(p[...,1]-.176),.003)) # 筋
    d=np.minimum(d,smax(smax(ell(p,(0,.140,-.008),(.1090,.1290,.1270)),np.abs(p[...,1]-.166-.10*(p[...,2]+.01)*-.25)-.0115,.003),np.abs(p[...,2]+.012)-.052,.004)) # 横の板
    d=np.minimum(d,smax(ell(p,(0,.150,.004),(.1055,.050,.1290)),np.maximum(np.abs(p[...,1]-.1575)-.0055,-(p[...,2]-.045)),.004));return d
def helmp(q,t,k):
    a=np.abs(q[...,0]);t=lin(t,edge(q[...,1]-he(q)-.0125,.0013),k=.7);t=lin(t,edge(a-.017-.012*ss(.05,-.1,q[...,2]),.0012)*(q[...,1]>.18),k=.6)
    for z in (.028,-.052):t=lin(t,(np.hypot(q[...,1]-.166,q[...,2]-z)<.0042)*(a>.08),k=.9)
    return t
hsolid('helm',helmf,(-.13,.02,-.16),(.13,.29,.15),.0027,3600,hp(f=helmp),'helm',tex=256,kd='leather')
strap=lambda p:np.minimum(cone(m3(p),(.081,.108,-.004),(.050,.012,.052),.0036,.0034),cone(m3(p),(.050,.012,.052),(0,-.004,.086),.0036,.0050))
hsolid('strap',strap,(-.10,-.03,-.03),(.10,.13,.11),.0024,500,hp('#26262a'),'helm',tex=64)
# ---- 目の前をおおう、つやのある板 ----
def visf(p):
    d=np.abs(ell(p,(0,.108,-.004),(.0935,.135,.1170)))-.0028;d=smax(d,np.abs(p[...,1]-.1070-.10*np.abs(p[...,0]))-(.0245-.05*np.abs(p[...,0])),.003);d=smax(d,-(p[...,2]-.012),.003);nose=np.hypot(p[...,0]/.016,(p[...,1]-.078)/.016)-1;return smax(d,-nose*.012,.003)
def visp(q,t,k):
    a=np.abs(q[...,0]);y=q[...,1]-.107-.10*a;t=over(t,ss(.016,-.016,y)*.55,'#4c4c54');u=q[...,0]+.6*y;t=over(t,((np.abs(u-.030)<.0075)|(np.abs(u-.046)<.003))*.75,'#ffffff');return over(t,(np.abs(y)>.0205-.05*a)*.8,'#3a3a42')
hsolid('vis',visf,(-.11,.06,.0),(.11,.15,.13),.0021,900,lambda q,k:np.clip(visp(q,flat(k['shape'],'#a8a8b4'),k),0,1),'vis',kd='gloss',tex=192)
# ---- 鼻から下の守り ----
def jawf(p):
    d=np.abs(ell(p,(0,.046,-.004),(.0800,.092,.1135)))-.0042;d=smax(d,-(p[...,2]-.004),.004);d=smax(d,p[...,1]-.0745-.012*np.exp(-(p[...,0]/.014)**2)+.10*np.abs(p[...,0])*0,.004);d=smax(d,-(p[...,1]+.016),.004)
    d=np.minimum(d,smax(ell(p,(0,.030,.092),(.030,.028,.030)),-(p[...,2]-.06),.004))
    for y in (.020,.031,.042):d=smax(d,-box(p,(0,y,.124),(.019,.0026,.014),.002),.0015)
    for s in (1,-1):d=np.minimum(d,smax(np.linalg.norm((p-V(s*.052,.026,.074))*V(1,1,1),axis=-1)-.018,-9*np.ones(p.shape[:-1]),.002))
    return d
hsolid('jaw',jawf,(-.10,-.03,-.01),(.10,.10,.14),.0024,1500,hp(f=lambda q,t,k:lin(lin(t,(np.linalg.norm(m3(q)-V(.052,.026,.074),axis=-1)<.020)*(np.sin(np.hypot(m3(q)[...,0]-.052,q[...,1]-.026)*900)>.2),k=.7),np.exp(-((q[...,1]-.066)/.0014)**2),k=.6)),'jaw',tex=192,kd='leather')
# ---- 鉄の面。切れこみの目が光る ----
def slit(p):
    q=m3(p);return box(q,(.034,.1035,.10),(.0215,.0046,.05),.003,rot(0,0,.13))
def ironf(p):
    q=m3(p);d=np.abs(ell(p,(0,.092,-.006),(.0925,.128,.1170)))-.0040;d=smax(d,-(p[...,2]+.012),.004);d=smax(d,-(p[...,1]+.014),.004);d=smax(d,p[...,1]-.196,.004)
    d=smin(d,cone(q,(.008,.112,.1135),(.066,.124,.082),.0085,.0060),.010);d=smin(d,cone(p,(0,.112,.1120),(0,.064,.1200),.0070,.0105),.010);d=smin(d,cone(q,(.030,.066,.098),(.066,.082,.066),.0100,.0070),.016)
    d=smax(d,-slit(p),.0015)
    for i,y in enumerate((.046,.036,.026,.016)):d=smax(d,-box(p,(0,y,.12),(.030-.003*i,.0021,.05),.0015),.001)
    return smax(d,-box(p,(0,.165,.125),(.0014,.028,.020),.001),.001)
def ironp(q,t,k):
    s=slit(q);t=over(t,(s<.004)*1.,'#1a1a1f');t=lin(t,edge(np.abs(m3(q)[...,0]-.070),.0013)*(q[...,1]>.02),k=.6)
    for x,y in ((.060,.150),(.063,.045)):t=lin(t,(np.hypot(m3(q)[...,0]-x,q[...,1]-y)<.0045)*1.,k=.8)
    return t
hsolid('iron',ironf,(-.11,-.03,-.03),(.11,.21,.15),.0024,2600,hp('#a6a6ae',ironp),'iron',tex=256,kd='metal')
hsolid('eyeg',lambda p:smax(np.abs(ell(p,(0,.092,-.006),(.0880,.124,.1125)))-.002,np.maximum(np.abs(p[...,1]-.105)-.012,-(p[...,2]-.03)),.002),(-.10,.08,.02),(.10,.13,.13),.0024,360,lambda q,k:over(flat(k['shape'],'#1a1012'),np.exp(-((q[...,1]-.104-.13*(m3(q)[...,0]-.034))/.0062)**2)*(m3(q)[...,0]>.010),'#ff6a1c'),'iron',tex=96,kd='gloss')
def backf(p):d=ell(p,(0,.130,-.008),(.0960,.1190,.1120));d=smax(d,np.minimum(p[...,2]-.030,.162+.06*np.abs(p[...,0])-p[...,1]),.004);return smax(d,-(p[...,1]-.030-.05*ss(-.02,.03,p[...,2])),.004)
hsolid('cap3',backf,(-.12,.0,-.14),(.12,.27,.12),.0030,1100,hp(f=lambda q,t,k:lin(lin(t,(np.abs(q[...,1]-.120)<.007)*1.,k=.6),(np.abs(q[...,1]-.175)<.006)*1.,k=.6)),'iron',tex=160,kd='leather')
# ---- 鬼の面 ----
def onif(p):
    q=m3(p);d=np.abs(ell(p,(0,.090,-.004),(.0960,.130,.1180)))-.0042;d=smax(d,-(p[...,2]+.006),.004);d=smax(d,-(p[...,1]+.016),.004);d=smax(d,p[...,1]-.206,.004)
    d=smin(d,cone(q,(.009,.116,.1180),(.064,.142,.090),.0135,.0070),.010);d=smin(d,cone(p,(0,.108,.1140),(0,.070,.1280),.0100,.0150),.010);d=smin(d,np.linalg.norm(q-V(.013,.066,.1180),axis=-1)-.0095,.006)
    d=smin(d,np.linalg.norm((q-V(.046,.070,.090))/V(1.1,.85,1),axis=-1)-.0220,.014);d=smin(d,cone(p,(0,-.006,.092),(0,.004,.112),.014,.012),.010)
    x=np.abs(p[...,0]);mo=np.maximum(np.abs(p[...,1]-.036-4.6*x*x)-(.0125-.10*x),x-.046);d=smin(d,np.maximum(np.abs(mo)-.0052,np.abs(ell(p,(0,.090,-.004),(.0990,.133,.1220)))-.005),.004);d=smax(d,-np.maximum(mo,-(p[...,2]-.05)),.002)
    for y in (.158,.170,.182):d=smin(d,cone(q,(0,y-.004,.1115-.5*(y-.158)),(.036,y+.006,.100-.5*(y-.158)),.0042,.0020),.004)
    return smax(d,-box(q,(.037,.1010,.10),(.0195,.0062,.05),.004,rot(0,0,.34)),.0015)
def onip(q,t,k):
    a=m3(q);x=a[...,0];mo=np.maximum(np.abs(q[...,1]-.036-4.6*x*x)-(.0125-.10*x),x-.046);t=over(t,(np.abs(box(a,(.037,.1010,.10),(.0195,.0062,.05),.004,rot(0,0,.34)))<.0030)*1.,'#e8c050');t=over(t,(np.abs(mo-.003)<.0030)*(q[...,2]>.06)*1.,'#e8c050');b=box(a,(.040,.1300,.10),(.030,.0052,.06),.003,rot(0,0,.42));return over(t,(b<0)*(q[...,2]>.07)*1.,'#1b1416')
hsolid('oni',onif,(-.12,-.04,-.03),(.12,.22,.16),.0023,3600,hp('#a0a0a8',onip),'oni',tex=320,kd='gloss')
hsolid('onit',lambda p:np.minimum(np.maximum(np.maximum(np.abs(p[...,1]-.036-4.6*p[...,0]**2)-.013,np.abs(p[...,0])-.048),np.abs(ell(p,(0,.090,-.004),(.0940,.127,.1140)))-.003),np.minimum(cone(m3(p),(.026,.030,.1120),(.029,.058,.1220),.0052,.0008),cone(m3(p),(.012,.045,.1190),(.012,.024,.1245),.0040,.0008))),(-.06,.01,.06),(.06,.07,.14),.0016,900,lambda q,k:over(over(flat(k['shape'],'#f4ecd8'),(np.abs(q[...,1]-.036-4.6*q[...,0]**2)<.0011)*1.,'#5a2a20'),(np.abs((np.abs(q[...,0])*105+.5)%1-.5)<.07)*(q[...,2]<.118)*1.,'#7a5a48'),'oni',tex=128,kd='gloss')
hsolid('onie',lambda p:smax(np.abs(ell(p,(0,.090,-.004),(.0910,.125,.1130)))-.002,np.maximum(np.abs(p[...,1]-.104)-.016,-(p[...,2]-.03)),.002),(-.10,.08,.02),(.10,.13,.13),.0024,300,lambda q,k:over(over(flat(k['shape'],'#140c0e'),np.exp(-((q[...,1]-.101-.34*(m3(q)[...,0]-.037))/.0072)**2)*(m3(q)[...,0]>.012),'#ffd23c'),(np.hypot(m3(q)[...,0]-.034,q[...,1]-.101)<.0036)*1.,'#200a06'),'oni',tex=96,kd='gloss')
def hornf(p):
    q=m3(p);C=[(.046,.180,.074),(.062,.226,.094),(.078,.272,.090),(.082,.318,.066),(.074,.352,.040)];R=[.0170,.0150,.0115,.0070,.0016];d=np.full(p.shape[:-1],9.)
    for i in range(4):d=smin(d,cone(q,C[i],C[i+1],R[i],R[i+1]),.003)
    return d
hsolid('horn',hornf,(-.12,.15,.01),(.12,.37,.13),.0024,900,lambda q,k:shade(k,over(over(flat(k['shape'],'#efe2bc'),ss(.27,.35,q[...,1])*.8,'#a8602c'),(np.sin(q[...,1]*420)>.72)*(q[...,1]<.30)*.4,'#9a8458'),.5),'oni',tex=128,kd='gloss')
# ---- 閉じたかぶと（大盾重装）と、赤い立て物 ----
def kabf(p):
    q=m3(p);d=np.abs(ell(p,(0,.084,-.004),(.1010,.122,.1230)))-.0048;d=smax(d,-(p[...,2]+.052),.004);d=smax(d,-(p[...,1]+.020),.004);d=smax(d,p[...,1]-.160,.004);d=smin(d,cone(p,(0,.158,.1080),(0,-.010,.1220),.0060,.0130),.016)
    d=smax(d,-box(q,(.040,.1050,.12),(.034,.0056,.06),.003,rot(0,0,.10)),.0015);d=smax(d,-box(p,(0,.045,.135),(.0030,.034,.030),.002),.0015)
    for x in (.024,.036,.048):d=smax(d,-box(q,(x,.040,.12),(.0024,.017,.05),.002),.0012)
    return d
hsolid('kab',kabf,(-.13,-.04,-.08),(.13,.18,.16),.0025,2400,hp(f=lambda q,t,k:over(lin(t,edge(m3(q)[...,0]-.076,.0014),k=.6),(box(m3(q),(.040,.1050,.12),(.034,.0056,.06),.003,rot(0,0,.10))<.003)*1.,'#17171b')),'kab',tex=256,kd='metal')
def crestf(p):
    r=np.hypot(p[...,1]-.140,p[...,2]+.010);a=np.arctan2(p[...,2]+.010,p[...,1]-.140);R=.172+.012*np.cos(a*1.0)+.0045*np.sin(a*26);d=np.maximum(np.abs(p[...,0])-(.0125*ss(.205,.13,r)+.0045),r-R);return np.maximum(np.maximum(d,.122-r),np.maximum(a-.92,-(a+1.95)))*.8
hsolid('crest',crestf,(-.03,.04,-.21),(.03,.34,.17),.0028,1100,lambda q,k:shade(k,over(flat(k['shape'],'#c8302a'),(np.sin(np.arctan2(q[...,2]+.010,q[...,1]-.140)*52)>.35)*.6,'#7a1418'),.4),'kab',tex=192)
# ---- 防毒の面（火炎兵） ----
def gasf(p):
    q=m3(p);d=np.abs(ell(p,(0,.070,-.004),(.0850,.100,.1130)))-.0036;d=smax(d,-(p[...,2]-.006),.004);d=smax(d,-(p[...,1]+.014),.004);d=smax(d,p[...,1]-.142,.004);d=smin(d,cone(p,(0,.040,.098),(0,.030,.134),.022,.018),.008);d=np.minimum(d,cone(q,(.044,.022,.092),(.066,.004,.114),.0215,.0215))
    d=np.minimum(d,smax(np.abs(np.linalg.norm((q-V(.035,.1030,.086))*V(1,1,.6),axis=-1)-.0245)-.0040,np.abs(q[...,2]-.092)-.018,.002));return d
hsolid('gas',gasf,(-.11,-.04,-.01),(.11,.16,.17),.0025,1900,hp('#74747c',lambda q,t,k:lin(t,(np.linalg.norm(m3(q)-V(.066,.004,.114),axis=-1)<.0235)*(np.sin(np.hypot(m3(q)[...,0]-.066,q[...,1]-.004)*1100)>.1),k=.6)),'gas',tex=192,kd='leather')
hsolid('gasl',lambda p:np.linalg.norm((m3(p)-V(.035,.1030,.084))*V(1,1,2.0),axis=-1)-.0225,(-.07,.07,.06),(.07,.13,.12),.0024,360,lambda q,k:over(over(flat(k['shape'],'#c8c8d0'),ss(.0,.022,np.linalg.norm(m3(q)-V(.035,.103,.095),axis=-1))*.45,'#3a3a40'),(np.abs(m3(q)[...,0]-.030+.8*(q[...,1]-.103))<.0032)*1.,'#ffffff'),'gas',tex=96,kd='gloss')
# ---- 肩あて。3枚を重ねる ----
SH=J['sho']
def padp(big):
    PL=[((.020,.026,-.004),(.088,.070,.094),-.022,.0),((.044,-.016,-.002),(.074,.070,.086),-.040,.10),((.062,-.062,.0),(.060,.066,.076),-.044,.18)]
    def f(p):
        d=np.full(p.shape[:-1],9.)
        for c,r,y0,rz in PL:
            q=(p-SH)/big;u=(q-V(*c))@rot(0,0,-.42-rz);e=np.abs(ell(u,(0,0,0),r))-.0042;e=smax(e,-(u[...,1]-y0-.10*np.abs(u[...,2])-.030),.003);rim=smax(np.abs(ell(u,(0,0,0),tuple(np.array(r)+.002)))-.0062,np.abs(u[...,1]-y0-.10*np.abs(u[...,2])-.034)-.0052,.002);d=np.minimum(d,np.minimum(e,rim))
        return d*big
    def paint(k):
        t=flat(k['shape'],G_)
        for c,r,y0,rz in PL:
            u=((k['P']-SH)/big-V(*c))@rot(0,0,-.42-rz);on=np.abs(ell(u,(0,0,0),r))<.007;t=lin(t,edge(u[...,1]-y0-.10*np.abs(u[...,2])-.041,.0016)*on,k=.6)
            for z in (.055,-.055):t=lin(t,(np.hypot(u[...,1]-y0-.050,u[...,2]-z)<.0050)*on,k=.7)
        return shade(k,t,.5)
    return f,paint
def w_pad(L):
    a=3 if L else 5
    def f(p):x=np.abs(p[...,0]);t=ss(.09,.20,x)*.86;return mix2(1,a,t)
    return f
f_,p_=padp(1.12);solid('pad',f_,(.05,1.22,-.16),(.38,1.60,.15),.0032,2000,p_,'metal',(w_pad(True),w_pad(False)),256,mir=True);PARTS[-1]['opt']='pad'
# ---- 胸と首の厚い守り、ももの板 ----
gor=Tor([(1.42,.150,.112,.140),(1.46,.128,.098,.130),(1.50,.116,.098,.120),(1.555,.122,.108,.122),(1.585,.128,.116,.126)],2.3)
def gorget():
    nv,nu=90,420;y=np.linspace(1.425,1.575,nv)[:,None];th=(np.arange(nu)/nu*2*np.pi)[None];Y=y-.030*ss(.9,.0,np.abs(np.angle(np.exp(1j*th))))*ss(1.45,1.57,y);P=gor.at(th+0*y,Y+0*th,.004);h=.0035*np.exp(-((y-1.565)/.008)**2)+0*th
    patch('gorget',P,lambda k:lin(tone(flat(k['shape'],G_),k['h'],k['sc'],cav=.5,edge=.5,hl='#e0e0e8'),edge(k['P'][...,1]-1.535,.0015),k=.6),'leather',one(1),True,(8,44),flip=False,disp=h,two=.010);q=PARTS[-1];q['opt']='plt';n=nrm(P,True);q['flip']=(n*(P*V(1,0,1))).sum()<0
gorget()
CPL=[((.072,1.335,.186),(.066,.054,.016),.012,rot(-.18,.30,.06)),((.0,1.225,.196),(.086,.030,.014),.010,rot(.0,0,0)),((.0,1.160,.190),(.074,.026,.014),.010,rot(.06,0,0)),((.0,1.098,.182),(.062,.024,.014),.010,rot(.08,0,0))]
def cpf(p):
    q=m3(p);d=np.full(p.shape[:-1],9.)
    for c,h_,r,R in CPL:d=np.minimum(d,box(q,c,h_,r,R))
    d=np.minimum(d,box(q,(.138,1.215,.120),(.026,.080,.020),.010,rot(0,.75,0)));return np.minimum(d,box(p,(0,1.300,-.200),(.120,.100,.020),.016,rot(.08,0,0)))
def cpp(k):
    p=m3(k['P']);t=flat(k['shape'],G_);t=lin(t,edge(box(p,*CPL[0])+.0*p[...,0]+.012*(k['N'][...,2]<.8),.0012)*0,k=.6);x=p[...,0]
    for a,b in ((.112,1.370),(.030,1.300),(.112,1.300)):t=lin(t,(np.hypot(x-a,p[...,1]-b)<.0052)*(p[...,2]>.12),k=.75)
    return lin(t,(np.abs(p[...,1]-1.335)<.0016)*(x>.018)*(x<.128)*(p[...,2]>.15),k=.6)
solid('plate',cpf,(-.21,1.05,-.25),(.21,1.44,.25),.0032,2200,lambda k:shade(k,cpp(k),.62),'metal',one(1),256);PARTS[-1]['opt']='plt'
def thf(p):
    C=V(.118,.745,.098);d=np.abs(ell(p,(.100,.75,.0),(.118,.36,.128)))-.0055;d=smax(d,box(p,(.122,.745,.10),(.060,.092,.10),.02),.004);return np.minimum(d,smax(np.abs(ell(p,(.100,.75,.0),(.121,.363,.131)))-.0055,box(p,(.122,.812,.10),(.050,.012,.10),.006),.002))
solid('thp',thf,(.03,.62,.02),(.24,.87,.18),.003,900,lambda k:shade(k,lin(flat(k['shape'],G_),edge(k['P'][...,1]-.670,.0016),k=.6),.5),'metal',(one(7),one(9)),128,mir=True);PARTS[-1]['opt']='thp'
# ---- 背負い物 ----
def tankf(p):
    q=m3(p);d=cone(q,(.074,1.155,-.248),(.074,1.395,-.248),.064,.064);d=np.minimum(d,cone(q,(.074,1.44,-.248),(.074,1.482,-.248),.017,.015));
    for y in (1.17,1.375):d=np.minimum(d,np.maximum(np.hypot(q[...,0]-.074,q[...,2]+.248)-.0675,np.abs(p[...,1]-y)-.009))
    return d
def tankp(k):
    p=k['P'];q=m3(p);t=flat(k['shape'],G_);b=(np.abs(p[...,1]-1.272)<.034);t=over(t,b*((((np.arctan2(q[...,0]-.074,q[...,2]+.248)*.064+p[...,1])/.030)%1)<.5)*1.,'#1c1c20');t=lin(t,(np.abs(np.abs(p[...,1]-1.272)-.036)<.0018)*1.,k=.8)
    for y in (1.17,1.375):t=lin(t,(np.abs(p[...,1]-y)<.009)*1.,k=.7)
    return shade(k,lin(t,(p[...,1]>1.463)*1.,k=.7),.5)
solid('tank',tankf,(-.15,1.07,-.33),(.15,1.51,-.17),.0034,1700,tankp,'metal',one(1),256);PARTS[-1]['opt']='tank'
def frf(p):
    d=box(p,(0,1.265,-.186),(.120,.150,.014),.008);d=np.minimum(d,cone(m3(p),(.074,1.468,-.248),(0,1.500,-.240),.0080,.0080));H=[(.0,1.085,-.250),(-.10,1.045,-.225),(-.185,1.06,-.120),(-.215,1.09,.0),(-.205,1.13,.090),(-.165,1.18,.170)]
    for a,b in zip(H[:-1],H[1:]):d=np.minimum(d,cone(p,a,b,.0125,.0125))
    return d
solid('tankfr',frf,(-.25,1.0,-.30),(.15,1.53,.21),.0036,1300,lambda k:shade(k,over(flat(k['shape'],'#2e2e34'),(np.sin((k['P'][...,0]+k['P'][...,2])*600)>.3)*(k['P'][...,1]<1.2)*.5,'#55555c')),'leather',one(1),128);PARTS[-1]['opt']='tank'
def tubf(p):
    a,b=V(.075,1.02,-.232),V(.045,1.800,-.300);d=cone(p,a,b,.066,.066);u=(b-a)/np.linalg.norm(b-a);s=(p-a)@u;d=smax(d,s-np.linalg.norm(b-a),.002);d=smax(d,-(cone(p,a+u*.60,b+u*.2,.054,.054)),.002);return smax(d,-(s+.02),.004)
def tubp(k):
    a,b=V(.075,1.02,-.232),V(.045,1.800,-.300);u=(b-a)/np.linalg.norm(b-a);s=(k['P']-a)@u;t=flat(k['shape'],G_);t=lin(t,(np.abs(s-.30)<.0016)*1.);r=np.linalg.norm(k['P']-a-s[...,None]*u,axis=-1);return shade(k,over(t,(r<.0605)*(s>.5)*1.,'#141416'),.5)
solid('tube',tubf,(-.05,.93,-.40),(.18,1.90,-.14),.0038,1100,tubp,'metal',one(1),192);PARTS[-1]['opt']='tube'
def tubrf(p):
    a,b=V(.075,1.02,-.232),V(.045,1.800,-.300);u=(b-a)/np.linalg.norm(b-a);s=(p-a)@u;r=np.linalg.norm(p-a-s[...,None]*u,axis=-1);d=np.full(s.shape,9.)
    for c,w in ((.755,.022),(.52,.010),(.10,.010)):d=np.minimum(d,np.maximum(np.maximum(r-.0735,.0600-r),np.abs(s-c)-w))
    return d
solid('tuber',tubrf,(-.05,.95,-.40),(.18,1.90,-.14),.0034,1000,plain(G_,.5),'metal',one(1),128);PARTS[-1]['opt']='tube'
BB2=[((0,1.250,-.225),(.142,.168,.066),.028),((0,1.150,-.302),(.104,.066,.022),.014),((.158,1.180,-.215),(.022,.090,.044),.014),((-.158,1.180,-.215),(.022,.090,.044),.014),((0,1.300,-.298),(.090,.052,.016),.010)]
def bpf(p):
    d=box(p,*BB2[0]);[d:=np.minimum(d,box(p,*b)) for b in BB2[1:]];return d
def bpq(k):
    p=k['P'];x=np.abs(p[...,0]);t=flat(k['shape'],G_);t=lin(t,(np.abs(x-.060)<.010)*(p[...,2]<-.27),k=.55);t=lin(t,(np.abs(p[...,1]-1.352)<.003)*1.);t=lin(t,edge(p[...,1]-1.196,.0016)*(p[...,2]<-.30),k=.7);return shade(k,lin(t,(np.abs(p[...,1]-1.300)<.0018)*(p[...,2]<-.29),k=.6))
solid('bpack',bpf,(-.20,1.06,-.34),(.20,1.45,-.14),.0038,1700,bpq,'cloth',one(1),224);PARTS[-1]['opt']='bomb'
def shf(p):
    d=np.full(p.shape[:-1],9.)
    for x in (-.092,0,.092):d=np.minimum(d,np.minimum(np.maximum(np.hypot(p[...,0]-x,p[...,2]+.225)-.036,np.abs(p[...,1]-1.40)-.095),cone(p,(x,1.490,-.225),(x,1.530,-.225),.036,.014)))
    return d
solid('shell3',shf,(-.15,1.29,-.28),(.15,1.56,-.17),.003,1000,lambda k:shade(k,lin(lin(flat(k['shape'],G_),(np.abs(k['P'][...,1]-1.470)<.007)*1.,k=.7),edge(k['P'][...,1]-1.495,.002),'#e8e8ee',.8),.45),'metal',one(1),160);PARTS[-1]['opt']='bomb'
GR=[(-.110,.985,.128),(-.040,.975,.158),(.040,.975,.158),(.110,.985,.128)]
def gref(p):
    d=np.full(p.shape[:-1],9.)
    for c in GR:d=np.minimum(d,np.minimum(ell(p,c,(.031,.038,.031)),box(p,(c[0],c[1]+.040,c[2]),(.011,.012,.011),.003)))
    return d
def grep_(k):
    p=k['P'];c=np.array(GR);i=np.linalg.norm(p[...,None,:]-c,axis=-1).argmin(-1);q=p-c[i];a=np.arctan2(q[...,0],q[...,2]);t=lin(flat(k['shape'],G_),((np.abs(np.sin(a*4))<.16)|(np.abs(np.sin(q[...,1]*170))<.16))*(q[...,1]<.028),k=.6);return shade(k,lin(t,(q[...,1]>.030)*1.,k=.8),.5)
solid('gren',gref,(-.16,.91,.08),(.16,1.05,.21),.0026,1100,grep_,'metal',one(0),160);PARTS[-1]['opt']='gren'
# 腕の守り
def brf(p):
    s,e=armparam(p,True);w=(W-E)/np.linalg.norm(W-E);r=np.linalg.norm(p-E-e[...,None]*w,axis=-1);o=(p-E-e[...,None]*w)@(V(1,0,.25)/np.linalg.norm(V(1,0,.25)));d=np.abs(r-(.066-.055*e))-.0060;d=smax(d,np.abs(e-.135)-.088,.004);return smax(d,-(o-.012),.004)
solid('brace',brf,tuple(np.minimum(E,W)-.09),tuple(np.maximum(E,W)+.09),.0030,800,lambda k:shade(k,flat(k['shape'],G_),.5),'metal',(one(4),one(6)),128,mir=True);PARTS[-1]['opt']='brace'
Zn={'body':1,'sleeve':1,'col':1,'leg':2,'pelvis':2,'vest':3,'pouch':3,'gpack':3,'hipp':3,'bpack':3,'tube':3,'boot':4,'shoe':4,'holster':4,'glove':4,'knee':5,'raw_helm':5,'raw_jaw':5,'raw_iron':5,'raw_cap3':3,'raw_oni':5,'raw_kab':5,'raw_gas':3,'raw_gasl':7,'gorget':3,'plate':3,'raw_vis':7,'pad':7,'thp':7,'tank':7,'tuber':7,'shell3':7,'gren':7,'brace':5}
finish('y',Zn,{},lk=.60,sk=.42,W=2048,H=1024,q=86)
