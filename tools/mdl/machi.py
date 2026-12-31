# 路地裏の追加の3人（sou 総長、skt スケーター、yoj 用心棒）で共通に使う道具。gang.py、ran.py、ska.py、npc/npc.py の形を、文字の置きかえで借りる
import os
from cast import *
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
def src(f,a=None,b=None):
    s=open(HERE+f).read();i=s.index(a) if a else 0;return s[i:s.index(b,i) if b else len(s)]
def swap(s,L):
    for a,b in L:assert a in s,a;s=s.replace(a,b)
    return s
# 帽子、だぶだぶのズボン、靴など（東街区の人と同じ物）
def town(g):g['_h']=cast_h;exec(src('npc/npc.py','# ---- 帽子','def finish('),g)
import cast;cast_h=cast._h
# ---- 絵を描く道具。鯉、波、もみじは ska.py、花はここ ----
def art(g):exec(src('ska.py','Q=3\nclass Art','def backart'),g)
_g=dict(globals());art(_g);Art,wave,swell,leaf,koi,curve=[_g[k] for k in 'Art wave swell leaf koi curve'.split()]
def peony(A,x,y,r,cols=('#7a1020','#b81e34','#e0566a','#f6c6b8'),line='#e0a93f',seed=0,core='#f3d27a'):
    """牡丹。外の花びらから順に重ねる"""
    q=np.random.default_rng(seed)
    for k,(R,n) in enumerate(((1.,8),(.80,7),(.60,6),(.42,5),(.25,4))):
        ph=q.uniform(0,6)
        for i in range(n):
            a=ph+i/n*6.283;c=np.array([x+math.cos(a)*r*R*.50,y+math.sin(a)*r*R*.50]);P=[]
            for t in np.linspace(0,6.283,34):
                e=1+.10*math.sin(t*5+i)*max(0,math.cos(t));u=math.cos(t)*r*R*.56*e;v=math.sin(t)*r*R*.50;P.append((c[0]+u*math.cos(a)-v*math.sin(a),c[1]+u*math.sin(a)+v*math.cos(a)))
            m=c;A.poly([tuple(m+(np.array(p)-m)*1.07) for p in P],line);A.poly(P,cols[min(k,3)])
            for w in (-.5,0,.5):A.line([(c[0]-math.cos(a)*r*R*.2,c[1]-math.sin(a)*r*R*.2),(c[0]+math.cos(a+w*.8)*r*R*.40,c[1]+math.sin(a+w*.8)*r*R*.40)],r*.018,cols[min(k+1,3)])
    for i in range(9):a=i*.7;A.dot(x+math.cos(a)*r*.09,y+math.sin(a)*r*.09,r*.035,core)
def petal(A,x,y,r,a,c='#f2b8c6'):
    P=[]
    for t in np.linspace(0,6.283,20):
        u=math.cos(t);v=math.sin(t)*.62*(1-.25*u);u=u*(1-.18*(abs(t)<.35 or t>5.93));P.append((x+r*(u*math.cos(a)-v*math.sin(a)),y+r*(u*math.sin(a)+v*math.cos(a))))
    A.poly(P,c)
def vert(s,size,fill,edge,ew=6,gap=2):return emb(glyphs(s,BOKU,size,vert=True,gap=gap,pad=ew*3+6),fill,edge,ew,2.)
def widen(P,k):
    """頭に付く物（raw で始まる名前）を横へ k 倍。js/kao4.js の wide とそろえる"""
    for q in P:
        if not q['name'].startswith('raw'):continue
        if q['t']=='mesh':q['v']=q['v']*V(k,1,1)
        elif q['t']=='patch':q['P']=q['P']*V(k,1,1)
        else:
            f,p0=q['f'],q['paint'];S=V(1/k,1,1);q['f']=lambda p,f=f:f(p*S);q['lo']=tuple(np.array(q['lo'])*V(k,1,1));q['hi']=tuple(np.array(q['hi'])*V(k,1,1));q['paint']=lambda d,p0=p0:p0({**d,'P':d['P']*S})
