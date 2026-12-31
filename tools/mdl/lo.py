# 使い方: python lo.py（全部）、python lo.py k_base bd_god-x（名前を選ぶ）
# 主人公のスキンの絵 mdl/*.webp から、超軽量で使う縦横半分の絵 mdl/lo/*.webp を作る。スキンの絵を足したり直したりしたら流す
import glob, os, sys
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'mdl')
os.makedirs(D + '/lo', exist_ok=True)
for f in sorted(glob.glob(D + '/*.webp')):
    n = os.path.basename(f)
    if n[0] == 'w' or (sys.argv[1:] and n[:-5] not in sys.argv[1:]):  # w で始まるのは街の人や敵の服
        continue
    im = Image.open(f)
    s = tuple(max(1, x // 2) for x in im.size)
    # 色と透け具合を別々に縮める。透け具合は光る所などの印なので、色に混ぜない
    o = Image.merge(im.mode, [c.resize(s, Image.BOX) for c in im.split()])
    o.save(D + '/lo/' + n, quality=88, method=6, **({'exact': True} if im.mode == 'RGBA' else {}))
