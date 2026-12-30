// 依頼帳：評判 Lv.1 から Lv.30 まで、段階ごとに並ぶ決まった依頼。初めて達成すると、賞金が1.5倍、経験値が2倍になる
// 強さ、賞金、経験値は req（受けられる評判レベル）から決まる。変えたいときは Book.rank を直す
Object.assign(JOBS, {
  waves: { name: '連戦', tab: 'book', cls: 'survive', pay: 0, up: 0, n: 0, max: 5, text: d => `${d}に、敵が何度も押し寄せる。`, goal: '波をすべてしのぐ' },
  stand: { name: '籠城', tab: 'book', cls: 'survive', pay: 0, up: 0, n: 0, max: 5, text: d => `${d}で、時間まで持ちこたえる。`, goal: '時間まで生き残る' },
  heads: { name: '精密射撃', tab: 'book', cls: 'head', pay: 0, up: 0, n: 0, max: 4, text: d => `${d}の一団を、頭だけを狙って倒す。`, goal: 'ヘッドショットで倒す' },
  march: { name: '進軍', tab: 'book', cls: 'kill', pay: 0, up: 0, n: 0, max: 5, text: d => `${d}の陣地を、順番に取り返す。`, goal: '陣地を順番に取る' },
});
// 依頼帳の大物。req: 出てくる評判レベル
const BOOKBOSS = [
  { name: '食い逃げのゴロウ', req: 4, geo: 7, hp: 620, burst: 1, dmg: 1, type: 'rush', T: { aim: 0 } },
  { name: '二丁のアゲハ', req: 8, geo: 16, hp: 1250, burst: 3, dmg: 1, type: 'twin', T: { rest: [.6, 1.1], dmg: .7 } },
  { name: '早撃ちのツバメ', req: 11, geo: 1, hp: 1500, burst: 1, dmg: 1.15, type: 'shade', T: { rest: [.35, .8] } },
  { name: '火の車のエンジ', req: 13, geo: 18, hp: 2500, burst: 2, dmg: 1.15, type: 'flame', T: { own: 1 } },
  { name: '号令のライドウ', req: 17, geo: 19, hp: 2900, burst: 5, dmg: 1.05, type: 'caller', T: { toss: 1 } },
  { name: '見えずのカスミ', req: 19, geo: 20, hp: 3000, burst: 4, dmg: 1.05, type: 'veil' },
  { name: '雷落としのドウザン', req: 22, geo: 21, hp: 4000, burst: 4, dmg: 1.05, type: 'mortar' },
  { name: '城門のイワオ', req: 25, geo: 22, hp: 4800, burst: 1, dmg: 1.1, type: 'bulwark', T: { shield: 1, shk: 3.4, burst: [1, 0], gap: .5, dmg: 1.5, rest: [1, 1.6] } },
  { name: '一の太刀のゲンサイ', req: 26, geo: 23, hp: 4600, burst: 0, dmg: 1.1, type: 'blade', T: { own: 1 } },
  { name: '朧のサヤ', req: 27, geo: 20, hp: 5000, burst: 6, dmg: 1.15, type: 'veil', T: { dash: 1 } },
  { name: '夜叉面のラセツ', req: 30, geo: 24, hp: 10500, burst: 6, dmg: 1.15, type: 'oni' },
];
Object.assign(WTEXT, {
  k0: '散弾銃を片手に、店から店へ走り抜ける。近づかれる前に、下がりながら撃てばいい。被害は屋台だけで二十六軒。', k1: '両手の拳銃を撃ちながら、横へ滑るように動く。向きを変える一瞬だけ、足が止まる。', k2: '抜くのも跳ぶのも速い。跳んだ直後を狙うこと。渡り鳥と同じ季節に、毎年この街へ来る。', k3: '炎は7mまでしか届かないが、高い所へは下から吹き上げ、グレネードも投げる。背中のタンクが弱点。倒したあとは、すぐに離れること。', k4: '金の旗のまわりでは、手下の撃つ間が短くなる。手下を先に減らすか、旗へまっすぐ向かうか。',
  k5: '撃つ直前だけ姿を現す。足元の白い煙が目印。姿を見た人の証言は、どれも食い違う。', k6: '一度に五発の砲弾を落とす。走り続ければ当たらない。近づくと、砲は使えなくなる。', k7: '大盾の正面は通らない。突進をよけると、背中を向けて止まる。関所の門を盾に作りかえた男。', k8: '赤い帯の上を一瞬で斬り抜ける。高い所に立つ相手には、跳び上がって斬る。帯や円の外へ出れば当たらない。刀を振り切ったあとが、ただひとつの隙。', k9: '姿を消し、狙えば横へ跳ぶ。月の出ない夜にだけ仕事をする。足音はなく、煙だけが残る。', k10: '赤い円へ跳び込み、機関銃で追い立てる。体力が半分を切ると、さらに速くなる。面の下を見た者はいない。',
});
const BANDS = [['初級', 1, 5], ['中級', 6, 11], ['上級', 12, 17], ['超級', 18, 23], ['極級', 24, 30]];
// n: 敵の数、max: 同時に出る数、secs: 守る時間など、wv: 波ごとの人数、need: 頭で倒す数、pts: 陣地の数、tl: 制限時間、b: 大物
const BOOK = [
  // ---- 初級 ----
  { id: 'q01', req: 1, kind: 'sweep', d: 'home', title: 'はじめての貼り紙', n: 3, max: 2, mix: ['gun'], text: '団地の入口に居座る3人組を追い払う。初めての人向け、と所長の字で書いてある。' },
  { id: 'q02', req: 1, kind: 'courier', d: 'central', title: '牛乳配達の代打', mix: ['gun'], text: '寝坊した配達員の代わりに、瓶を割らずに届ける。' },
  { id: 'q03', req: 1, kind: 'guard', d: 'old', title: '将棋盤の引っ越し', secs: 40, max: 2, mix: ['gun'], text: '商店街の将棋盤を新しい台へ移す。40秒だけ、邪魔を近づけない。' },
  { id: 'q04', req: 2, kind: 'sweep', d: 'station', title: '改札前の居座り', n: 5, max: 3, mix: ['gun', 'gun', 'rush'], text: '始発を止めている一団がいる。通勤の時間までに片づける。' },
  { id: 'q05', req: 2, kind: 'probe', d: 'bay', title: '消えた釣り竿', mix: ['gun', 'gun', 'rush'], text: '桟橋から名人の竿が消えた。手がかりを3つ集める。' },
  { id: 'q06', req: 2, kind: 'heads', d: 'old', title: '眉間の稽古', need: 3, max: 3, mix: ['gun'], text: '路地にたむろする一団で、頭を狙う練習をする。急がなくていい。' },
  { id: 'q07', req: 3, kind: 'waves', d: 'central', title: '屋台通りの押し売り', wv: [3, 4], max: 3, mix: ['gun', 'gun', 'rush'], text: '断られた押し売りが、仲間を連れて戻ってくる。二度だけだ。' },
  { id: 'q08', req: 3, kind: 'rescue', d: 'works', title: '迷いこんだ見習い', max: 3, mix: ['gun', 'gun', 'shield'], text: '近道をした見習いが、見張りに捕まった。無事に連れ戻す。' },
  { id: 'q09', req: 3, kind: 'defuse', d: 'home', title: '留守番電話の予告', secs: 140, mix: ['gun', 'gun', 'rush'], text: '「三つ置いた」とだけ残されていた。時間には少し余裕がある。' },
  { id: 'q10', req: 4, kind: 'bounty', d: 'old', title: '食い逃げのゴロウ', b: 0, n: 3, max: 3, mix: ['gun', 'rush'], text: 'ラーメン二十六杯。払う気はないらしい。' },
  { id: 'q11', req: 4, kind: 'stand', d: 'station', title: '終電までの45秒', secs: 45, max: 3, mix: ['gun', 'gun', 'rush'], text: '終電が出るまで、改札へ誰も通さない。' },
  { id: 'q12', req: 5, kind: 'march', d: 'bay', title: '桟橋の見回り', pts: 2, secs: 6, max: 3, mix: ['gun', 'gun', 'shield', 'bomber'], text: '占領された見張り場を2か所、順に取り返す。' },
  { id: 'q13', req: 5, kind: 'hunt', d: 'works', title: '色違いの二人組', marks: ['rush', 'shield'], n: 5, max: 4, mix: ['gun'], text: 'オレンジと青の上着。どちらから倒すかで、楽にも苦しくもなる。' },
  // ---- 中級 ----
  { id: 'q14', req: 6, kind: 'waves', d: 'works', title: '交代の笛が鳴るまで', wv: [4, 4, 5], max: 4, mix: ['gun', 'gun', 'rush', 'shield', 'bomber'], text: '工場の夜勤が終わるまで、三度の襲撃を食い止める。' },
  { id: 'q15', req: 6, kind: 'chase', d: 'station', title: '改札抜けの運び屋', text: '切符を買わない運び屋を、改札の外で捕まえる。' },
  { id: 'q16', req: 7, kind: 'sweep', d: 'old', title: '二丁拳銃の新顔', n: 7, max: 4, mix: ['twin', 'gun', 'gun', 'rush'], text: '桃色の上着の新顔が出た。撃ちながら横へ動く、二丁使い。' },
  { id: 'q17', req: 7, kind: 'escort', d: 'central', title: '花嫁衣装の届け先', mix: ['gun', 'rush', 'twin'], text: '仕立てたばかりの衣装を抱えた職人を、式場の前まで送る。' },
  { id: 'q18', req: 8, kind: 'bounty', d: 'station', title: '二丁のアゲハ', b: 1, n: 5, max: 4, mix: ['twin', 'gun', 'shield'], text: '両手の拳銃で、街灯を端から撃ち落としていく。灯りのあるうちに。' },
  { id: 'q19', req: 8, kind: 'hold', d: 'bay', title: '信号灯の番', secs: 35, n: 9, max: 5, mix: ['gun', 'rush', 'bomber', 'twin'], text: '沖の船が港を見失わないよう、35秒だけ灯台の下を空ける。' },
  { id: 'q20', req: 9, kind: 'sweep', d: 'home', title: '白衣の用心棒', n: 8, max: 5, mix: ['medic', 'gun', 'shield', 'gun', 'rush'], text: '倒しても起き上がる一団がいる。緑の光を出す、白い服から狙え。' },
  { id: 'q21', req: 9, kind: 'heads', d: 'works', title: '六つの眉間', need: 6, max: 4, tl: 150, mix: ['gun', 'gun', 'rush', 'twin'], text: '防弾の上着が出回った。胴ではなく、頭を狙って倒す。' },
  { id: 'q22', req: 10, kind: 'waves', d: 'central', title: '十番街の三夜分', wv: [5, 5, 6], max: 5, mix: ['gun', 'twin', 'rush', 'medic', 'shield', 'bomber'], text: '三晩かけて来るはずの一団が、一晩で来るという。' },
  { id: 'q23', req: 10, kind: 'guard', d: 'bay', title: '氷の荷揚げ', secs: 80, max: 4, mix: ['gun', 'rush', 'twin', 'bomber'], text: '溶ける前に運びたい。80秒、箱を守る。' },
  { id: 'q24', req: 11, kind: 'duel', d: 'home', title: '早撃ちのツバメ', b: 2, text: '「先に抜いたほうが負けでいい」。それでも、いつも勝つ。' },
  { id: 'q25', req: 11, kind: 'march', d: 'works', title: '貨物線の三駅', pts: 3, secs: 8, max: 5, mix: ['gun', 'twin', 'shield', 'sniper', 'medic'], text: '貨物線ぞいの詰所を3か所、手前から順に取り返す。' },
  // ---- 上級 ----
  { id: 'q26', req: 12, kind: 'sweep', d: 'works', title: '焦げた倉庫番', n: 9, max: 5, mix: ['flame', 'gun', 'rush', 'shield', 'medic'], text: '火炎兵が加わった。背中の黄色いタンクを撃て。倒したら離れること。' },
  { id: 'q27', req: 12, kind: 'defuse', d: 'scrap', title: '廃車の時限爆弾', secs: 120, mix: ['twin', 'rush', 'bomber', 'gun'], text: '解体場の車のどれかに、三つ。音をたどって止める。' },
  { id: 'q28', req: 13, kind: 'bounty', d: 'scrap', title: '火の車のエンジ', b: 3, n: 6, max: 4, mix: ['flame', 'gun', 'rush'], text: '借金を燃やして歩く男。貸した側も、借りた側も困っている。' },
  { id: 'q29', req: 13, kind: 'stand', d: 'old', title: '消灯までの75秒', secs: 75, max: 5, mix: ['gun', 'twin', 'rush', 'bomber', 'flame'], text: '路地の灯りが落ちるまで、75秒。最後のひとりになっても立っていること。' },
  { id: 'q30', req: 14, kind: 'heads', d: 'station', title: '八つの眉間', need: 8, max: 5, tl: 150, mix: ['gun', 'twin', 'rush', 'sniper'], text: '時計は二分半。数えるのは、頭で倒した分だけ。' },
  { id: 'q31', req: 14, kind: 'waves', d: 'bay', title: '満ち潮の襲撃', wv: [5, 6, 6], max: 5, mix: ['gun', 'flame', 'bomber', 'medic', 'twin', 'shield'], text: '潮が満ちるたび、船が着く。三隻ぶんを岸で止める。' },
  { id: 'q32', req: 15, kind: 'sweep', d: 'central', title: '金の旗の行進', n: 10, max: 6, mix: ['caller', 'gun', 'twin', 'rush', 'gun', 'shield'], text: '号令役が一団をまとめている。金の旗を折れば、足並みは乱れる。' },
  { id: 'q33', req: 15, kind: 'hunt', d: 'stack', title: '団地の三役', marks: ['caller', 'medic', 'flame'], n: 7, max: 5, mix: ['gun', 'twin'], text: '号令、治療、火。三役をそろえると、手がつけられない。先に崩す。' },
  { id: 'q34', req: 16, kind: 'march', d: 'stack', title: '九階建ての取り返し', pts: 3, secs: 9, max: 5, mix: ['twin', 'shield', 'flame', 'sniper', 'rush'], text: '積層団地の中庭を、入口から奥へ3か所。住民は窓から見ている。' },
  { id: 'q35', req: 16, kind: 'escort', d: 'bay', title: '証人の船出', mix: ['twin', 'rush', 'flame', 'sniper'], text: '黒幕の帳簿を見た男を、朝の船まで送る。二度、襲われる。' },
  { id: 'q36', req: 17, kind: 'bounty', d: 'bay', title: '号令のライドウ', b: 4, n: 9, max: 5, mix: ['twin', 'rush', 'shield', 'gun', 'medic'], text: '笛ひとつで三十人を動かす。声の届かないうちに近づく。' },
  { id: 'q37', req: 17, kind: 'guard', d: 'works', title: '街灯三百本', secs: 90, max: 5, mix: ['gun', 'flame', 'rush', 'bomber', 'twin'], text: '新しい街灯が三百本、工場の門で止まっている。迎えまで90秒。' },
  // ---- 超級 ----
  { id: 'q38', req: 18, kind: 'sweep', d: 'old', title: '姿のない強盗団', n: 9, max: 5, mix: ['veil', 'gun', 'veil', 'twin', 'rush'], text: '防犯カメラには、煙しか映っていない。足元の白い煙を探せ。' },
  { id: 'q39', req: 18, kind: 'waves', d: 'stack', title: '四度目の夜回り', wv: [5, 5, 6, 6], max: 6, mix: ['twin', 'flame', 'caller', 'rush', 'shield', 'medic', 'gun'], text: '夜回りが三人やられた。四人目はあなたになる。' },
  { id: 'q40', req: 19, kind: 'bounty', d: 'scrap', title: '見えずのカスミ', b: 5, n: 7, max: 5, mix: ['veil', 'gun', 'sniper', 'medic'], text: '手配書の写真は、全部ぶれている。撃つ瞬間だけ、輪郭が出る。' },
  { id: 'q41', req: 19, kind: 'defuse', d: 'station', title: '始発の三分前', secs: 100, mix: ['twin', 'rush', 'veil', 'flame'], text: 'ホームの下に三つ。100秒で全部止めないと、始発が出せない。' },
  { id: 'q42', req: 20, kind: 'sweep', d: 'smug', title: '桟橋の砲台', n: 10, max: 6, mix: ['mortar', 'gun', 'shield', 'twin', 'rush'], text: '砲撃手が港を見下ろしている。赤い円から走って出ろ。近づけば撃てない。' },
  { id: 'q43', req: 20, kind: 'stand', d: 'central', title: '大時計の100秒', secs: 100, max: 6, mix: ['gun', 'twin', 'rush', 'flame', 'mortar', 'medic'], text: '広場の大時計が鳴るまで、100秒。広場はひらけている。' },
  { id: 'q44', req: 21, kind: 'heads', d: 'stack', title: '十の眉間', need: 10, max: 5, tl: 170, mix: ['gun', 'twin', 'rush', 'veil', 'medic'], text: '治される前に、一発で決める。時間は3分もない。' },
  { id: 'q45', req: 21, kind: 'march', d: 'bay', title: '海岸線の四陣', pts: 4, secs: 9, max: 6, mix: ['mortar', 'twin', 'shield', 'flame', 'sniper', 'rush'], text: '海ぞいに四つ並んだ陣地を、西も東もなく順に落とす。' },
  { id: 'q46', req: 22, kind: 'bounty', d: 'smug', title: '雷落としのドウザン', b: 6, n: 8, max: 5, mix: ['mortar', 'shield', 'twin', 'gun'], text: '晴れた日に雷が鳴ったら、この男が来ている。' },
  { id: 'q47', req: 22, kind: 'hunt', d: 'scrap', title: '四枚の手配書', marks: ['veil', 'mortar', 'flame', 'caller'], n: 6, max: 6, mix: ['twin', 'rush'], text: '隠れる、落とす、燃やす、束ねる。四人とも、金色の矢印がつく。' },
  { id: 'q48', req: 23, kind: 'sweep', d: 'works', title: '金兜の門番', n: 11, max: 6, mix: ['bulwark', 'gun', 'medic', 'twin', 'flame'], text: '大盾重装が門をふさいだ。突進をよけて、止まった背中を撃つ。' },
  { id: 'q49', req: 23, kind: 'hold', d: 'smug', title: '密輸港の45秒', secs: 45, n: 14, max: 6, mix: ['twin', 'bulwark', 'rush', 'mortar', 'veil'], text: '灯りをつけない船が着く。桟橋の上を45秒、空けておく。' },
  // ---- 極級 ----
  { id: 'q50', req: 24, kind: 'waves', d: 'scrap', title: '鉄くずの五重奏', wv: [5, 6, 6, 6, 7], max: 6, mix: ['bulwark', 'twin', 'flame', 'veil', 'medic', 'rush', 'caller'], text: '五つの組が、手柄を争って順番に来る。譲り合ってはくれない。' },
  { id: 'q51', req: 24, kind: 'rescue', d: 'works', title: '帰らない私服刑事', max: 5, mix: ['bulwark', 'veil', 'twin', 'flame'], text: '潜入していた刑事の定時連絡が途絶えた。見張りは精鋭ぞろい。' },
  { id: 'q52', req: 25, kind: 'bounty', d: 'stack', title: '城門のイワオ', b: 7, n: 9, max: 5, mix: ['bulwark', 'medic', 'twin', 'mortar'], text: '関所の門を、盾に作りかえて持ち歩く。正面から破った者はいない。' },
  { id: 'q53', req: 26, kind: 'sweep', d: 'home', title: '辻斬りの夜', n: 11, max: 6, mix: ['blade', 'veil', 'twin', 'gun', 'caller'], text: '剣客が現れた。赤い帯が見えたら横へ。振り切ったあとが隙になる。' },
  { id: 'q54', req: 26, kind: 'duel', d: 'smug', title: '一の太刀のゲンサイ', b: 8, text: '銃を持たない男からの果たし状。九十九人が、よけられなかった。' },
  { id: 'q55', req: 27, kind: 'bounty', d: 'old', title: '朧のサヤ', b: 9, n: 8, max: 5, mix: ['veil', 'blade', 'sniper', 'medic'], text: '月のない夜にだけ仕事をする。消えて、跳んで、また消える。' },
  { id: 'q56', req: 27, kind: 'stand', d: 'scrap', title: '夜明けまでの120秒', secs: 120, max: 7, mix: ['twin', 'flame', 'bulwark', 'veil', 'mortar', 'blade', 'rush'], text: '夜明けまで120秒。いちばん長い、最後の二分。' },
  { id: 'q57', req: 28, kind: 'hunt', d: 'smug', title: '四天の会合', marks: ['blade', 'bulwark', 'mortar', 'veil'], n: 8, max: 7, mix: ['twin', 'flame', 'medic'], text: '黒幕の四人の腹心が、一晩だけ同じ場所に集まる。' },
  { id: 'q58', req: 28, kind: 'march', d: 'scrap', title: '黒幕の退路', pts: 4, secs: 10, max: 6, mix: ['blade', 'bulwark', 'twin', 'mortar', 'caller', 'flame'], text: '逃げ道になる詰所を4か所、先回りして押さえる。' },
  { id: 'q59', req: 29, kind: 'waves', d: 'stack', title: '百鬼、六つの行列', wv: [5, 6, 6, 7, 7, 7], max: 7, mix: ['blade', 'veil', 'flame', 'bulwark', 'caller', 'medic', 'twin', 'mortar'], text: 'これまでの相手が、列を作って来る。六列。数えなくていい。' },
  { id: 'q60', req: 30, kind: 'sweep', d: 'bay', title: '鬼の顔ぶれ', n: 14, max: 7, mix: ['oni', 'blade', 'twin', 'veil', 'medic', 'rush'], text: '赤い鬼の面。見て帰った者がいないので、詳しいことは書けない。' },
  { id: 'q61', req: 30, kind: 'bounty', d: 'smug', title: '夜叉面のラセツ', b: 10, n: 10, max: 5, mix: ['blade', 'bulwark', 'veil', 'medic', 'flame'], text: '黒幕が最後まで手元に残した一枚。依頼料の欄は、所長が三度書き直した。' },
  { id: 'q62', req: 30, kind: 'waves', d: 'central', title: '依頼帳、最後の頁', wv: [6, 7, 7, 7], max: 6, b: 7, mix: ['oni', 'blade', 'bulwark', 'veil', 'mortar', 'caller', 'twin'], text: '最後の頁には、場所だけが書いてあった。この街の真ん中。四つめの波に、大物がいる。' },
];
const BOOKID = Object.fromEntries(BOOK.map(t => [t.id, t]));
const Book = {
  band: null, list: [],
  // 評判レベルから、敵の強さと見返りを決める。賞金は、街の高難度で一番上の「鴉」（Lv.12、12,000 G）より上の依頼が、必ずそれより高くなるようにする
  rank(t) {
    const L = t.req, pay = (L < 13 ? 280 + 120 * L + 66 * L * L : 13000 + 1500 * (L - 13)) * (t.b !== undefined ? 1.25 : t.kind === 'waves' ? 1.15 : t.kind === 'parade' ? 1.4 : 1);
    return { lv: clamp(1 + L * .45, 1, 14), hard: clamp(Math.ceil(L / 3), 1, 10), hpx: lerp(.75, 1.8, (L - 1) / 29), dmx: L < 8 ? lerp(.6, 1, (L - 1) / 7) : lerp(1, 1.25, (L - 8) / 22), reward: Math.round(pay / 10) * 10 };
  },
  // 受けられる評判。at があれば、強さ（req）とは別に決まっている
  gate: t => t.at || t.req, may(t) { return (t.at ? Life.peak() : Life.level()) >= this.gate(t); },
  goal(t) { return { parade: `賞金首を${t.bs?.length}人続けて倒す`, guard: `荷物を${t.secs}秒守る`, hold: `光の輪の中で${t.secs}秒おさえる`, hunt: `標的を${t.marks?.length}人倒す`, waves: `${t.wv?.length}つの波をしのぐ`, stand: `${t.secs}秒生き残る`, heads: `頭で${t.need}人倒す`, march: `陣地を${t.pts}か所取る` }[t.kind] || JOBS[t.kind].goal; },
  // 依頼に、表の中身を当てはめる。保存から戻すときも、友達から届いたときも、数字は必ずここの表から入れる。pal: 友達が選んだもの
  fit(j, pal) {
    const t = Object.hasOwn(BOOKID, j.id || '') && BOOKID[j.id]; if (!t) return j; const J = JOBS[t.kind]; t.J ||= { ...J, tab: 'book', n: t.n ?? J.n, max: t.max || J.max, goal: this.goal(t), limit: 0 };
    Object.assign(j, this.rank(t), { bk: t, J: t.J, req: pal ? 0 : this.gate(t), title: t.title, text: t.text, mix: t.mix, secs: t.secs, marks: t.marks, tl: t.tl, limit: j.limit || 0, left: t.J.n }); if (t.b !== undefined) j.boss = BOOKBOSS[t.b]; if (t.bs) j.boss = BOOKBOSS[t.bs[0]]; j.face = this.face(t); return j;
  },
  face(t) { const k = t.marks?.[0] || t.mix?.find(k => FOES[k].req) || t.mix?.find(k => k !== 'gun'); return t.b !== undefined || t.bs ? BOOKBOSS[t.b ?? t.bs.at(-1)].geo : FOES[k]?.geo ?? +t.id.slice(1) % 3; },
  make(t) { const d = [...DISTRICTS, ...WARDS].find(d => d.id === t.d), j = Roam.make(t.kind, d, false, { hard: 1, lv: 1, pay: 1, foe: BOOKBOSS[t.b ?? t.bs?.[0]] }); return j && this.fit(Object.assign(j, { id: t.id })); },
  // 見ている段階の依頼をそろえる。場所は、開いたときに決める
  fill() { if (this.band === null) { const l = Life.level(), i = BANDS.findIndex(b => l <= b[2]); this.band = i < 0 ? BANDS.length - 1 : i; } const [, a, b] = BANDS[this.band]; return this.range(a, b); },
  // 高難度の画面に並べる段階。黒幕は街の高難度5件（DIRE）、その上は依頼帳の上級から極級
  HIGH: [['黒幕', 5, 12], ...BANDS.slice(2)], hband: null,
  high() { if (this.hband === null) { const l = Life.level(), i = this.HIGH.findIndex(b => l <= b[2]); this.hband = i < 0 || Life.peak() >= 30 ? this.HIGH.length - 1 : i; } const [, a, b] = this.HIGH[this.hband]; return this.hband ? this.range(a, b) : Roam.list.filter(j => j.J.tab === 'dire').sort((p, q) => p.req - q.req); },
  // 段階の列を押したとき
  turn(d) { if (d.hb) this.hband = +d.hb; else if (d.bb) this.band = +d.bb; else return false; Sound.ui('uiTab'); return true; },
  range(a, b) { const L = BOOK.filter(t => t.req >= a && t.req <= b); for (const t of L) if (!this.get(t.id) && Roam.job?.id !== t.id) { const j = this.make(t); if (j) this.list.push(j); } return L.map(t => this.get(t.id)).filter(Boolean); },
  get(id) { return this.list.find(j => j.id === id); },
  out(j) { this.list = this.list.filter(q => q !== j && q.id !== j.id); },
  n(id) { return Life.n('q_' + id); }, first(j) { return !!j.bk && !this.n(j.id); },
  count() { return BOOK.filter(t => this.n(t.id)).length; },
  // まだ達成していない、受けられる依頼の数
  fresh() { return BOOK.filter(t => this.may(t) && !this.n(t.id)).length; },
  // もらえる経験値。難しいほど増える。どの種類も、前の計算より少なくはしない
  xp(j) { const t = j.J?.tab, was = j.J?.street ? 0 : 30 + j.reward / 40 / (t === 'raid' ? 2 : ['normal', 'wanted', 'special'].includes(t) ? Roam.rise() : 1) | 0, /* 街の事件は報酬が大きいので、経験値は危険度だけで決める。レイドと街の依頼は、賞金を上げた分を経験値には数えない */ q = j.J?.tab === 'dire' && DIRE.find(q => q.title === j.title); return j.bk ? Math.max(40, 30 * j.bk.req) * (this.first(j) ? 2 : 1) : Math.max(was, q ? 30 * q.req : [40, 50, 65, 85, 110][clamp(j.hard || 1, 1, 5) - 1] * (j.J?.mul || 1)); },
  // 依頼の強さに合わせて、受ける傷を増減する
  dm() { const j = Roam.on && Roam.job; return j && j.stage !== 'go' && (j.dmx || j.pl && this.rank({ req: j.pl }).dmx) || 1; },
  // 評判が上がって、受けられるようになった依頼と、街に出てくるようになった敵
  level(n) { const L = BOOK.filter(t => this.gate(t) === n && !this.n(t.id)), f = Object.values(FOES).filter(t => t.req === n); if (L.length) Link.note('request', `依頼帳に新しい依頼が${L.length}件`, `「${L[0].title}」${L.length > 1 ? 'ほか' : ''}　評判 Lv.${n}`, { go: 'book' }); for (const t of f) Link.note('database', `新しい敵「${t.name}」が現れました`, `評判 Lv.${n}　街の依頼にも出てきます`); },
  // ---- 画面 ----
  bands(high) { const l = Life.level(); return `<nav class="bands" aria-label="段階">${(high ? this.HIGH : BANDS).map(([n, a, b, at], i) => { const T = high && !i ? null : BOOK.filter(t => t.req >= a && t.req <= b); return `<button data-${high ? 'hb' : 'bb'}="${i}" aria-pressed="${i === (high ? this.hband : this.band)}" class="${(at ? Life.peak() : l) < (at || a) ? 'cl' : ''}"><b>${n}</b><small>${at ? `Lv.${at}から` : `Lv.${a}〜${b}`}</small><i class="num">${T ? `${T.filter(t => this.n(t.id)).length}/${T.length}` : `${DIRE.length}件`}</i></button>`; }).join('')}</nav>`; },
  posters(stuck, full, mid, high) {
    const L = high ? this.high() : this.fill(), now = Roam.job?.bk, l = Life.level(); let next = 0; return this.bands(high) + L.map(j => {
      const op = Quest.open2(j), one = this.first(j), nx = op && one && !next ? next = 1 : 0; return `<article class="poster ${j.J.cls} ${op ? '' : 'shutq'} ${nx ? 'next' : ''}"><div class="pic"><img src="${Thumb.face(j.face)}" alt=""><em>${j.d.name}</em>${one ? op ? '<i class="evt">初回ボーナス</i>' : '' : '<i class="done">達成</i>'}${op ? '' : `<i class="need">評判 Lv.${j.req}<small>いま Lv.${l}</small></i>`}</div><h3>${j.title}</h3><p>${j.text}</p><p class="goal">${j.J.goal}${dangerDots(j.hard)}</p><div class="pay num">${yen(Worn.pay(j) * (one ? 1.5 : 1))}${Worn.tag(j)}<small>経験値 +${this.xp(j).toLocaleString()}</small></div><div class="two"><button data-b="${j.id}" class="go" ${stuck || full || !op ? 'disabled' : ''}>${stuck ? mid ? '依頼中' : '戦闘エリアの中' : !op ? `Lv.${j.req} から受注可` : full ? '先に報告を' : '引き受ける'}</button>${NM.btn(j, stuck || full)}</div></article>`;
    }).join('') + (now && !L.length ? '<p class="none0">この段階の依頼は、いま受けています。</p>' : '');
  },
  GOAL: {
    waves: j => { const n = G.enemies.filter(e => e.alive && e.job).length + (j.left || 0); return n || j.got >= j.need ? `第${j.got}波/${j.need}　残り${n}人` : `まもなく第${(j.got || 0) + 1}波`; }, stand: j => j.live ? `生き残る　あと${Math.max(0, Math.ceil(j.secs - j.gauge))}秒` : '印のある場所へ',
    heads: j => `ヘッドショット ${j.got || 0}/${j.need}${j.tl ? `　${mmss(Math.max(0, j.time))}` : ''}`, march: j => `陣地 ${(j.got || 0) + 1}/${j.need}　輪の中で${Math.max(0, Math.ceil(j.secs - (j.gauge || 0)))}秒`,
  },
};
// ---- 新しい種類の進み方 ----
Object.assign(Quest, {
  // 大物の体力の棒と、登場の絵
  bar(j) { const b = G.bossE, B = $('bossbar'); if (!j.boss || !b.job) return; if (!b.alive) { B.hidden = true; return; } if (b.calm) return; if (B.hidden) { B.hidden = false; B.classList.remove('ally'); $('bossname').textContent = j.boss.name; Radio.say('boss'); Radio.cutin(j.boss.name, Thumb.face(j.boss.geo), j.bk?.bs ? `${j.got + 1}人目の賞金首` : `${yen(Worn.pay(j))} の賞金首`); } $('bossfill').style.transform = `scaleX(${clamp(b.hp / b.maxHp, 0, 1)})`; },
  // 離れすぎたら失敗。離れている間だけ数える
  away(j, dt, D, r = 130) { if (D <= r) { j.t = 0; return false; } if ((j.t += dt) > 12) { Roam.fail('現場を離れた'); return true; } return false; },
  band2(R, j, n, r, calm, at = j) { for (let i = 0; i < n; i++) { const e = R.tag(R.foe({ x: at.x, z: at.z }, r, calm)); if (e) { e.home.r = Math.max(14, r * .6); if (j.left !== 99) j.left--; } } },
  // 連戦：全員倒すと、少し間をおいて次の波が来る
  waves(j, dt, D, mine) {
    const R = Roam, W = j.bk.wv; if (j.stage === 'go') { if (D > 60) return; Quest.open(R, j); j.got = 0; j.need = W.length; j.left = 0; j.gap = 1.4; return; } Quest.bar(j); if (this.away(j, dt, D)) return; if (mine.length || j.left > 0) return Quest.fill(R, j, mine, j.J.max, 28); if (j.got >= j.need) return R.done(); if ((j.gap -= dt) > 0) return;
    j.got++; j.gap = 3.4; j.left = W[j.got - 1]; const last = j.got === j.need; if (j.got > 1) { G.gun.supply(.15); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); G.feed('弾薬を少し補給'); } G.banner(last ? '最後の波' : `第${j.got}波`, `敵 ${j.left + (last && j.boss ? 1 : 0)}人`); Sound.play('down', { vol: .7 }); this.band2(R, j, Math.min(j.J.max, j.left), 27); if (last && j.boss) R.tag(R.foe(j, 22, false, j.boss));
  },
  // 籠城：時間まで倒れなければいい。敵はとぎれない
  stand(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 60) return; Quest.open(R, j); j.gauge = 0; j.need = j.secs; return; } if (!j.live) { if (D < 12) { j.live = 1; j.left = 99; R.spT = 0; G.banner('籠城開始', `${j.secs}秒、生き残れ`); this.band2(R, j, 2, 27); } else this.away(j, dt, D); return; }
    Quest.bar(j); j.gauge += dt; $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${clamp(j.gauge / j.secs, 0, 1)})`; const k = j.gauge / j.secs; Quest.fill(R, j, mine, Math.min(j.J.max, 2 + Math.floor(k * (j.J.max - 1))), 28); if (!j.amb && k > .5) { j.amb = 1; G.banner('あと半分', `残り ${Math.ceil(j.secs - j.gauge)}秒`); G.gun.supply(.15); G.feed('弾薬を少し補給'); } if (j.gauge >= j.secs) return R.done(); this.away(j, dt, D, 60);
  },
  // 精密射撃：頭で倒した分だけ数える
  heads(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 74) return; Quest.open(R, j); j.got = 0; j.need = j.bk.need; j.time = j.tl || 0; j.left = 99; this.band2(R, j, Math.min(3, j.J.max), 10, true); G.banner('精密射撃', `頭で${j.need}人倒せ${j.tl ? `　${mmss(j.tl)} 以内` : ''}`); return; }
    if (j.got >= j.need) return R.done(); if (j.tl && (j.time -= dt) <= 0) return R.fail('時間切れ'); if (j.tl && j.time < 30) Radio.say('time'); if (!mine.length || mine.some(e => !e.calm)) Quest.fill(R, j, mine, j.J.max, 26); this.away(j, dt, D);
  },
  headed(e) { const j = Roam.job; if (j?.kind !== 'heads' || j.stage !== 'on' || !e.job || j.got >= j.need) return; j.got++; Sound.play('coin', { vol: .5 }); if (j.got < j.need) G.feed(`ヘッドショット ${j.got}/${j.need}`); },
  // 進軍：陣地の輪に立ち続けると自分のものになり、次の陣地が決まる
  march(j, dt, D, mine) {
    const R = Roam, m = World.siteM, P = Duo.who(j); if (j.stage === 'go') { if (D > 74) return; Quest.open(R, j); j.got = 0; j.need = j.bk.pts; j.gauge = 0; j.left = 99; this.band2(R, j, Math.min(3, j.J.max), 9, true); m.position.set(j.x, .06, j.z); m.visible = true; return; }
    const inn = D < 7 && Math.abs(P.y) < 4.5; if (inn) { R.alert(P, 40); j.gauge += dt; } else j.gauge = Math.max(0, j.gauge - dt * .4); $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${clamp(j.gauge / j.secs, 0, 1)})`; m.material.color.setRGB(...(inn ? [.6, 2.4, 1.8] : [2.2, 1.3, .3])); if (inn && mine.some(e => !e.calm)) Quest.fill(R, j, mine, Math.min(j.J.max, 3 + j.got), 24);
    if (j.gauge >= j.secs) { j.got++; j.gauge = 0; j.t = 0; if (j.got >= j.need) return R.done(); const q = R.spot(j.x, j.z, 32, 62) || R.spot(j.x, j.z, 18, 90); if (!q) return R.done(); j.x = q.x; j.z = q.z; m.position.set(j.x, .06, j.z); const n = Math.min(3, j.J.max - mine.length); this.band2(R, j, n, 9, true); G.gun.supply(.15); G.banner(`陣地を奪取 ${j.got}/${j.need}`, `次は ${R.far(j)}m 先`); Sound.play('coin', { vol: .6 }); Radio.say('more'); return; }
    this.away(j, dt, D, 120);
  },
});
// 顔の絵を撮ったあと、街で使っていない敵の形は手放す。依頼帳を開いただけで形がたまらないようにする
{ const f = Thumb.face; Thumb.face = function (n) { const had = Enemy.geo[n], u = f.call(this, n), g = Enemy.geo[n]; if (n > 15 && !had && g && !G.enemies.some(e => e.mesh.geometry === g)) { this.model.mesh.geometry = Enemy.geo[0]; g.dispose(); delete Enemy.geo[n]; } return u; }; }
FEATS.push({ id: 'bk5', name: '一頁目', text: '依頼帳の依頼を5件、初めて達成する', f: () => Book.count(), n: 5 }, { id: 'bk25', name: '折り目だらけ', text: '依頼帳の依頼を25件、初めて達成する', f: () => Book.count(), n: 25 }, { id: 'bkall', name: '依頼帳、読了', text: '依頼帳の初級から極級までを、すべて達成する', f: () => BOOK.filter(t => !t.at && Book.n(t.id)).length, n: BOOK.length }, { id: 'lv30', name: '街の顔', text: '評判 Lv.30 になる', f: () => Life.level(), n: 30 });
Object.assign(MINATO.kind, {
  waves: ['波と波の間は、三秒ほど。その間に弾を。', '数は先に数えておきました。……減るほう、担当してください。', '一度で来ればいいのに、律儀に分けて来るんですよね。'],
  stand: ['倒さなくてもいいんです。立っていてくれれば。', '時間は私が数えます。あなたは、よけるほうを。', '角をひとつ決めておくと楽ですよ。回りこまれたら、次の角へ。'],
  heads: ['数えるのは、頭で倒した分だけです。', '腰を落として、ひと呼吸。……私が息を止めても、意味はないんですけど。', '胴に当ててから頭、でも大丈夫。最後の一発が頭なら数えます。'],
  march: ['輪の中に立てば、陣地が替わります。次の場所は、そのつど送ります。', '取ったら、すぐ次へ。振り返らなくて大丈夫、私が見ています。', '地図に線を引いておきました。……まっすぐじゃないのは、建物のせいです。'],
});
Object.assign(INTEL, {
  waves: j => `波は全部で${j.bk.wv.length}つ、合わせて${j.bk.wv.reduce((a, b) => a + b)}人。${j.boss ? `最後に${j.boss.name}が来ます。` : '波の切れ目に、弾を補給します。'}`, stand: j => `${j.secs}秒です。敵はとぎれません。倒すより、囲まれないことを優先して。`,
  heads: j => `頭で${j.bk.need}人。${j.tl ? `時間は${mmss(j.tl)}です。` : '時間の制限はありません。'}最後の一発が頭なら数えます。`, march: j => `陣地は${j.bk.pts}か所。輪の中に${j.secs}秒ずつ。離れると、少しずつ戻ります。`,
});
Object.assign(JOBNEWS, {
  waves: d => [`${d}への連続襲撃、すべて退けられる`, `${d}に何度も押し寄せた一団が、一人の賞金稼ぎに退けられた。近所の人は「三度目からは数えるのをやめた」と話す。`], stand: d => [`${d}の籠城、守り抜かれる`, `${d}で囲まれていた賞金稼ぎが、時間まで持ちこたえた。壁の弾痕は、記念に残すか検討中だという。`],
  heads: d => [`${d}の一団、一発ずつで沈黙`, `${d}で騒いでいた一団が倒された。使われた弾の少なさに、鑑識が二度数え直した。`], march: d => [`${d}の詰所、次々に明け渡される`, `${d}で占領されていた詰所が、手前から順に取り返された。最後の詰所では、湯のみがまだ温かかった。`],
});
MSGS.push({ id: 'cbook', from: 'minato', t: ['依頼の一覧に「依頼帳」を足しました。やさしいものから、評判 Lv.30 のものまで並んでいます。', 'smile|初めて達成すると、賞金も経験値も上乗せです。上から順に、折り目をつけていきましょう。'], g: ['request', 'book', '依頼帳を見る'] });
