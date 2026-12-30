# 新しい体の作り方（見本）

- `core.py` `kit.py` `xp.py`: 形と絵を作る道具。`p1.py`（頭、手、靴、小物）、`p2.py`（服）、`p3.py`（コートの絵）、`export.py`（等身の調整、骨、重み、書き出し）。
- Python 3.13 に bpy、numpy、scipy、scikit-image、pillow を入れ、このフォルダを `/tmp/s` に置いて `pub.sh` を動かすと、`mdl/` に書き出す。
- 素材はすべてコードで作っている。外部のモデルや絵は使っていない。
- 見くらべる画面は、ゲームのURLの末尾に `#mihon` を付けて開く。
