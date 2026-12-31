# 書き出したスキンをゲームの mdl/ へ入れる: ./put.sh k_snow k_guren
/tmp/v/bin/python - "$@" <<'P'
from PIL import Image
import shutil,sys,os
o='/tmp/s/out/';d='/home/user/tasogare-bullet/mdl/'
W=lambda a,b:Image.open(o+a+'.png').save(d+b+'.webp',quality=88,method=4,exact=True)
for k in sys.argv[1:]:
    W('t_'+k,k);os.path.exists(o+k+'-c.png') and W(k+'-c',k+'-coat')
    if os.path.exists(f'{o}x_{k}.bin'):
        W('x_'+k,k+'-x')
        for e in('bin','json'):shutil.copy(f'{o}x_{k}.{e}',f'{d}{k}-x.{e}')
P
