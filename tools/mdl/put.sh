# 書き出したスキンをゲームの mdl/ へ入れる: ./put.sh k_snow k_guren
/tmp/v/bin/python - "$@" <<'P'
from PIL import Image
import shutil,sys,os
o='/tmp/s/out/';d='/home/user/tasogare-bullet/mdl/'
W=lambda a,b:Image.open(o+a+'.png').save(d+b+'.webp',quality=88,method=4,exact=True)
for k in sys.argv[1:]:
    W('t_'+k,k);os.path.exists(o+k+'-c.png') and W(k+'-c',k+'-coat');os.path.exists(o+k+'-c2.png') and W(k+'-c2',k+'-coat2')
    if os.path.exists(f'{o}x_{k}.bin'):
        W('x_'+k,k+'-x')
        if k[0]=='c' and k[2:] in 'god gik mar exe fix enf iro ops aft mkt gho was kinko kokuyo'.split():continue # 形は元の衣装と同じ
        for e in('bin','json'):shutil.copy(f'{o}x_{k}.{e}',f'{d}{k}-x.{e}')
P
