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
- 主人公のスキンの絵を足したり直したりしたら、`python tools/mdl/lo.py <名前>` を流す。超軽量で使う、縦横半分の絵 `mdl/lo/` ができる（なければ元の大きさの絵を使う）。
- ゲーム側は `js/mdl.js` の `SKIN` に足す（飾りがあれば `+`）。着るときや見るときに読み、使わない絵は手放す。

## 路地裏の6人

- `cast.py` は、6人で共通に使う道具（肌、素手、鎖、バンダナ柄、刺しゅう、ズボン、頭に付ける物）。`gang.py`（ギャング）、`ran.py`（学ラン）、`ska.py`（スカジャン）が服の形と塗り。`sou.py`（総長）、`skt.py`（スケーター）、`yoj.py`（用心棒）は、`machi.py` を通して、前の3人と `npc/npc.py` の形を文字の置きかえで借りる。借りる元の行を変えると、置きかえが見つからず止まる。
- `sh pub.sh gang ran ska sou skt yoj` で `mdl/` に書き出す。絵が 2048×2048 に入らないときは、`export.py` が大きい絵から自動で縮める。
- 刺しゅうとタトゥーの文字だけは、SIL Open Font License の Yuji Boku、Pirata One、UnifrakturCook を絵にして使う（npm の `@fontsource/*` を ttf に直して `/tmp/f/` に置く）。
- 顔と髪の違いは `js/kao2.js` と `js/kao4.js` の `Kao.ST`。追加の3人は顔を `wide` で横へ広げているので、頭に付ける物も `widen` で同じだけ広げる。学ランの長いすそは `js/mdl.js` の `Mdl.COAT.ran` で、布として計算する。
- 頭に付ける物の位置は `js/kao.js` の頭の数字を読んで決めるので、頭の形を変えたら書き出し直す。
- スキンにした表は `js/roji.js`（名前、説明、待機モーション）。一覧の絵は `mdl/th/k_gang.webp` など。

## BLACK DOSSIER（bd_*、c_* の色違い）

- スーツの体は `suit.py`、衣装は `dos.py` と `dos7.py`。色違いは `dos.py` の `dye(...)` に色だけを書く。
- 布の柄（裏地、龍）は、ゲームの絵を `bdt.cjs` で書き出したものを `bdt/` に置いて使う。色違いの柄は `recol.py`。
- 作る: `M="x c t" sh tl.sh dos bd_god`、入れる: `sh put.sh bd_god`。色違いは絵だけを入れ、形は元の衣装のものを使う。
## 東街区の人（`npc/`）

- `npc.py <a|h|j|r|s|s2|t|g|w>` が、服1つぶんの形と絵を `out/w*.bin`、`.json`、`.webp` に書き出す。これを `mdl/` に入れる。
- a シャツとタンクトップ、h パーカー、j バスケ、r 長ランと特攻服、s スカジャン（s2 は革ジャンの絵だけ）、t ジャージ、g 政府軍、w 住民の上着とスカート。
- 近くの形と遠くの形を1つの .bin に入れる。帽子やフードは部品として分かれていて、`js/fwbody.js` の表 `N` で、色、部品、体格、顔、髪を選ぶ。
- 文字は OFL のフォント（Yuji Boku、Pirata One、UnifrakturCook）を `/tmp/f/` に置く。`ska_l.py` は `npc.py s` が `ska.py` から作る。

## BLACK DOSSIER の素顔

- `js/kao3.js` の `Kao.ST` に6人の顔、`Kao.hairD…` に髪。`hat` は帽子に収める量、`neck` は首を閉じる高さ、`mark` の負の数はひげ、しわ、傷。
- めがねのある5人（BLACK MARKET のほか）は、素顔のときだけ掛け外しできる。めがねを掛けた姿は `bd_god_g`、形は `js/kao3.js` の `KAOMEG`、はじめから掛けているかは `js/mdl.js` の `MEGANE`、保存は `s.meg`。
- 仮面の姿は `bd_god`、素顔は `bd_god_f`。組み合わせは `js/mdl.js` の `BARE`。体と絵は同じものを使い、仮面の部品だけ外す。
- 持ち物と着ている服の記録は元の番号のまま。素顔かどうかは保存の `bare` に残す（`Skin.root`、`Skin.face`、`Skin.mask`）。
- 顔を変えたら、東街区の人の顔（`js/fwbody.js` の `WKao`）が変わっていないかも見る。

## 期間限定と正月の9着（kl_*、kn_*）

- `limt.cjs` でゲームから布と顔の絵を `bdt/lim_*` に書き出してから、`sh tl.sh lim kl_taika …`（`M="x c t"`）、`sh put.sh kl_taika …`。
- `lim0.py` が共通の道具と色、`lim.py` が大輪、宵宮の狐、深海の潜り手、`lim2.py` が灯台守、奇術師、道化、`lim3.py` が正月の3着。
- 布が2枚の衣装（奇術師、金雲の未）は、`js/mdl.js` の `LIMS` の最後に2枚目の `COATS` の名前を書く。絵は `mdl/<番号>-coat2.webp`。
- 花火やくらげなどの動く飾りは、`js/skinlim.js` と `js/nyskins.js` のものをそのまま使う。

## 街の人（js/town.js、js/tkao.js、mdl/wu wv wx）

- 服: `npc/town.py u|v|x`（u 男の仕立て、v 女の働き着、x 女のよそゆき）。`KAO=…/js/kao.js` を渡して作り、`mdl/` へ写す。1つ100秒ほど。
- 表: `npc/people/men.py`、`women.py` が1人ずつの服、色、骨格、髪型を書き出し、`put.py` が `js/town.js` の「名前のある人」から「ここまで」の間を入れ替える。手で直すときは py のほうを直す。
- 女の人の顔と髪は `js/tkao.js`。ミナトの描き方を借り、`t` の表（cut 髪型_前髪、eye、brow、g 輪郭、k 頭の大きさ、tie 髪留め、sh つやの形）で変える。`js/minato.js` の MiHead を変えたら街の女の人も見くらべる。
- 近い人から1コマに1人ずつ着替える。超軽量では着替えない。
- 通行人は `people/crowd.py`（色は `crowd.txt`、`LOOKS*` を書き出したもの）。`js/town.js` の `key` が見た目の表から番号を引く。座る姿は `Town.seat` が、すその骨の付け方を替えた形を作る。

## 敵（js/foebody.js、mdl/wy）

- `npc/foe.py` が装備の体 `wy`（防弾着、かぶと、鉄の面、鬼の面、背負い物）を作る。使い方は街の人と同じで、`out/wy.*` を `mdl/` へ移す。背広とコートは街の人の `wu`、`wx` を使う。
- 見た目の表は `python npc/people/foes.py js/foebody.js` で書きこむ。番号は `suitGeo` と `SUIT2` と同じ。1つの番号に何人でも並べられ、出てくるたびに順に替わる。
- 色と持ち物で種類を見分けるので、上着の色を変えるときは `foes.js` の説明文も合わせる。
- 動きと当たりは `enemies.js` のまま。`FBod.use` が、同じ骨に新しい体を付け替える。超軽量では付け替えない。
- 相棒は `js/matebody.js`。体は街の人の表と同じで、銃と、倒れたときの片ひざの姿だけをここで足す。
