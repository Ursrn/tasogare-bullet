cd /tmp/s; /tmp/v/bin/python go.py base p1 p2 2>&1 | grep "verts\|Err"
/tmp/v/bin/python -c "
from PIL import Image
import shutil
d='/home/user/tasogare-bullet/mdl/'
for a,b in (('base','base'),('cape','base-coat')): Image.open(f'/tmp/s/out/{a}.png').save(d+b+'.webp',quality=88,method=4,exact=True)
for e in ('bin','json'):shutil.copy(f'/tmp/s/out/base.{e}',d+'base.'+e)"
