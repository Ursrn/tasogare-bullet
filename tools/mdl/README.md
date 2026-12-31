# 新しい体の作り方

- `core.py` `kit.py` `xp.py`: 形と絵を作る道具。`p1.py`（頭、手、靴、小物）、`p2.py`（服）、`p3.py`（コートの絵）、`export.py`（等身の調整、骨、重み、書き出し）。
- Python 3.13 に bpy、numpy、scipy、scikit-image、pillow を入れ、このフォルダを `/tmp/s` に置いて `pub.sh` を動かすと、`mdl/` に書き出す。
- 素材はすべてコードで作っている。外部のモデルや絵は使っていない。
- 見くらべる画面は、ゲームのURLの末尾に `#mihon` を付けて開く。

## 顔のある姿

- 服の形は `go2.py` が、フードと仮面を除いて `mdl/hito.*` に書き出す。
- 顔、耳、髪は `js/kao.js` がその場で作る。目、まゆ、口はシェーダーで描くので、数字を変えるだけで表情になる。

## 今あるスキン（仮面のまま、質だけ上げる）

- 決まり: 仮面、頭の飾り、柄、色は変えない。素顔は、新しく作る素顔のスキンだけ。
- `skins.py` に1着ぶんの色（js/skin.js と同じ数字）と飾りを書く。`all.sh k_snow k_guren` で書き出し、`put.sh k_snow k_guren` で `mdl/` に入れる。
- `mdl/<id>.webp` 体の絵、`<id>-coat.webp` 上着の絵、`<id>-x.*` 飾り、`th/<id>.webp` 一覧の絵。体の形は `base.bin` を全員で使う。
- ゲーム側は `js/mdl.js` の `SKIN` に足す（飾りがあれば `+`）。着るときや見るときに読み、使わない絵は手放す。

## ギャングとヤンキーの3人

- `cast.py` は、3人で共通に使う道具（肌、素手、鎖、バンダナ柄、刺しゅう、ズボン、頭に付ける物）。`gang.py`（ギャング）、`ran.py`（学ラン）、`ska.py`（スカジャン）が服の形と塗り。
- `sh pub.sh gang ran ska` で `mdl/` に書き出す。絵が 2048×2048 に入らないときは、`export.py` が大きい絵から自動で縮める。
- 刺しゅうとタトゥーの文字だけは、SIL Open Font License の Yuji Boku、Pirata One、UnifrakturCook を絵にして使う（npm の `@fontsource/*` を ttf に直して `/tmp/f/` に置く）。
- 顔と髪の違いは `js/kao2.js` の `Kao.ST`。学ランの長いすそは `js/mdl.js` の `Mdl.COAT.ran` で、布として計算する。
- 頭に付ける物の位置は `js/kao.js` の頭の数字を読んで決めるので、頭の形を変えたら書き出し直す。
- 3人をスキンにした表は `js/roji.js`（名前、説明、待機モーション）。一覧の絵は `mdl/th/k_gang.webp` など。

## 東街区の人（`npc/`）

- `npc.py <a|h|j|r|s|s2|t|g|w>` が、服1つぶんの形と絵を `out/w*.bin`、`.json`、`.webp` に書き出す。これを `mdl/` に入れる。
- a シャツとタンクトップ、h パーカー、j バスケ、r 長ランと特攻服、s スカジャン（s2 は革ジャンの絵だけ）、t ジャージ、g 政府軍、w 住民の上着とスカート。
- 近くの形と遠くの形を1つの .bin に入れる。帽子やフードは部品として分かれていて、`js/fwbody.js` の表 `N` で、色、部品、体格、顔、髪を選ぶ。
- 文字は OFL のフォント（Yuji Boku、Pirata One、UnifrakturCook）を `/tmp/f/` に置く。`ska_l.py` は `npc.py s` が `ska.py` から作る。
