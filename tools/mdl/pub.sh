# 使い方: このフォルダで sh pub.sh gang ran ska（または base）。mdl/ に書き出す
PY=${PY:-/tmp/v/bin/python}; D=/home/user/tasogare-bullet/mdl
for n in "$@"; do
  if [ "$n" = base ]; then $PY go.py base p1 p2; $PY p3.py; else $PY $n.py; fi 2>&1 | grep "verts\|Err"
  $PY -c "
from PIL import Image
import shutil,os,sys
n=sys.argv[1];d=sys.argv[2]+'/'
for a,b in ((n,n),(n+'-coat',n+'-coat'),('cape','base-coat') if n=='base' else (n,n)):
    if os.path.exists(f'out/{a}.png'):Image.open(f'out/{a}.png').save(d+b+'.webp',quality=88,method=4,exact=True)
for e in ('bin','json'):shutil.copy(f'out/{n}.{e}',d+n+'.'+e)" $n $D
done
