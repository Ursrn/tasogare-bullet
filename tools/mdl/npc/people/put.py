# 作った表を js/town.js の TOWN に入れる（// 自動 の間を入れ替える）
import re,glob
p='/home/user/tasogare-bullet/js/town.js';s=open(p).read();B='// ---- 名前のある人（tools/mdl/npc/people で作った表） ----\n';E_='// ---- ここまで ----\n'
new=B+''.join(open(f).read() for f in sorted(glob.glob('/tmp/n/gen/*.js')))+E_
if B in s:s=s[:s.index(B)]+new+s[s.index(E_)+len(E_):]
else:
    i=s.index('};\n// 表情。口もと');s=s[:i]+new+s[i:]
open(p,'w').write(s)
