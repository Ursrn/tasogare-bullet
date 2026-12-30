# 顔の見える体。p1、p2 からフードと仮面を除いて書き出す
import p1,p2
from core import *
import export,sys
D={'hood','mask','skull','gaiter'}
for q in PARTS: # 首の布は、のどの下までにする
    if q['name']=='neck':n=60;q['P']=q['P'][:n]*V(.96,1,.96);q['h']=q['h'][:n];q['lo']=(12,28);q['two']=.004
export.export('hito',[q for q in PARTS if q['name'] not in D])
