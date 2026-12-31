// 賞金稼ぎのデータ：依頼、武器と装備の一覧、所持金とガチャの記録
const SLOTS = [
  { id: 'w1', name: '武器1' }, { id: 'w2', name: '武器2' }, { id: 'w3', name: '武器3' },
  { id: 'armor', name: '上着' }, { id: 'boots', name: '靴' }, { id: 'gadget', name: '道具' },
];
// 持ち歩ける武器は3つまで。種類の組み合わせは自由
const GUNS = ['w1', 'w2', 'w3'], KINDS = { rifle: 'アサルト', smg: 'サブマシンガン', shotgun: 'ショットガン', sniper: 'スナイパー', lmg: '機関銃', launcher: 'ランチャー', pistol: 'ピストル', throw: '投げナイフ' }, isGun = it => !!KINDS[it?.slot];
// d: WDEF から変える性能、pal: 色、opt: 追加の部品（weapons.js の Models が読む）
const ITEMS = [
  { id: 'r0', slot: 'rifle', star: 0, name: '相棒', note: '長年使っている、くせのない一丁。' },
  { id: 'r1', slot: 'rifle', star: 3, name: '路地裏', note: '軽くて速い。近い距離でばらまく。', d: { cal: '高速フルオート', dmg: 27, rpm: 980, mag: 36, res: 216, hip: .021, kick: .0095, reload: 2, reloadE: 2.5, speed: 1.06 }, pal: { tan: 0x1fb8c8, blk: 0x24303c }, opt: { short: 1 } },
  { id: 'r2', slot: 'rifle', star: 4, name: '宵闇', note: '消音器つき。反動が小さく、遠くまで当てやすい。', d: { cal: '消音フルオート', dmg: 39, rpm: 760, hip: .02, kick: .0078, side: .003, flash: .1 }, pal: { tan: 0x3a2f6c, blk: 0x1c1830, gm: 0x37345a }, opt: { sup: 1 } },
  { id: 'r3', slot: 'rifle', star: 4, name: '一番星', note: '1発が重い狙撃銃。頭に当てれば一撃。', d: { cal: 'セミオート狙撃', dmg: 105, head: 3, rpm: 190, auto: false, mag: 12, res: 72, hip: .034, ads: .0005, kick: .03, back: 2.6, up: 1.6, fov: 30, gfov: 30, speed: .96, flash: .34 }, pal: { tan: 0xf0ecf6, blk: 0xd9d2e6, gm: 0x3c3a52 }, opt: { long: 1, scope: 1 } },
  { id: 'r4', slot: 'rifle', star: 5, name: '残照', note: '金の銃身と大型弾倉。撃ち続けるほど街が染まる。', d: { cal: '大型弾倉フルオート', dmg: 45, rpm: 840, mag: 60, res: 300, hip: .021, kick: .0095, side: .0036, flash: .32 }, pal: { tan: 0xffb020, blk: 0x3a1430, gm: 0x5a2440 }, opt: { long: 1, drum: 1, glow: 0xff6a20 } },
  { id: 'r5', slot: 'rifle', star: 3, name: '木枯らし', note: '連射は遅いが、1発ずつが重い。', d: { cal: '大口径フルオート', dmg: 47, rpm: 560, mag: 24, res: 144, kick: .0155, back: 1.7 }, pal: { tan: 0x8a5a34, blk: 0x3a2a24 } },
  { id: 'n1', slot: 'sniper', star: 3, name: '遠雷', note: '音が届くころには、もう終わっている。並んだ相手もまとめて貫く。', pal: { tan: 0x5a7a5a, blk: 0x2c382e } },
  { id: 'n2', slot: 'sniper', star: 4, name: '白夜', note: '消音器つきの白い一丁。撃っても遠くの敵に気づかれにくい。', d: { dmg: 190, rpm: 54, flash: .1, reload: 2.5, reloadE: 3 }, pal: { tan: 0xf0ecf6, blk: 0xcfc8de, gm: 0x4a4860 }, opt: { sup: 1 } },
  { id: 'n3', slot: 'sniper', star: 5, name: '彗星', note: '尾を引く一撃。夜の端から端まで届く。', d: { dmg: 260, head: 3.5, rpm: 60, mag: 7, res: 42, flash: .6 }, pal: { tan: 0xffb020, blk: 0x241440, gm: 0x4a2a6a }, opt: { heavy: 1, glow: 0x40d0ff } },
  { id: 'm1', slot: 'smg', star: 3, name: '小夜風', note: '軽くて速い。走りながらでも当てやすい。', pal: { tan: 0x3a8a7a, blk: 0x223034 } },
  { id: 'm2', slot: 'smg', star: 4, name: '蜂雀', note: '羽音のような連射。消音器つき。', d: { cal: '消音フルオート', dmg: 25, rpm: 1080, mag: 38, res: 266, flash: .1 }, pal: { tan: 0xff5a8a, blk: 0x3a2040 }, opt: { sup: 1 } },
  { id: 'm3', slot: 'smg', star: 5, name: '流星群', note: '願いごとを言い終わる前に、弾倉が空になる。', d: { dmg: 28, rpm: 1200, mag: 60, res: 360, hip: .016, kick: .0066 }, pal: { tan: 0xffb820, blk: 0x1c2450, gm: 0x3a3a7a }, opt: { drum: 1, glow: 0x40e0ff } },
  { id: 'l1', slot: 'lmg', star: 3, name: '地鳴り', note: '重い。だが弾はなかなか尽きない。', pal: { tan: 0x7a7a58, blk: 0x30322a } },
  { id: 'l2', slot: 'lmg', star: 4, name: '百鬼', note: '通りの端まで弾幕で埋める。', d: { dmg: 42, rpm: 700, mag: 110, res: 330, reload: 3.8, reloadE: 4.3 }, pal: { tan: 0x9a2440, blk: 0x281824, gm: 0x4a3444 } },
  { id: 'l3', slot: 'lmg', star: 5, name: '夜行列車', note: '走りだしたら、終点まで止まらない。', d: { dmg: 46, rpm: 760, mag: 150, res: 450, kick: .0105, speed: .9 }, pal: { tan: 0xffa820, blk: 0x1a2038, gm: 0x3a3450 }, opt: { glow: 0xff5a20 } },
  { id: 'k1', slot: 'launcher', star: 4, name: '打上花火', note: '榴弾を4発。物陰の相手にも届く。近すぎると自分も危ない。', pal: { tan: 0x2f7a8a, blk: 0x20262e, shell: 0xffb020 } },
  { id: 'k2', slot: 'launcher', star: 5, name: '大団円', note: '6発の締めくくり。幕を下ろすのは、いつもこの音。', d: { dmg: 210, mag: 6, res: 18, rpm: 95, reload: .65 }, pal: { tan: 0xffb020, blk: 0x3a1030, gm: 0x5a2448, shell: 0xff4060 }, opt: { glow: 0xff3a60 } },
  { id: 's0', slot: 'shotgun', star: 0, name: '用心棒', note: '近くの相手を確実に止める。' },
  { id: 's1', slot: 'shotgun', star: 3, name: '雷門', note: '装弾数が多く、次の一発が早い。', d: { rpm: 80, mag: 9, res: 45 }, pal: { wd: 0xb02838, gm: 0x403c50 } },
  { id: 's2', slot: 'shotgun', star: 4, name: '大花火', note: '一度に14発の散弾を放つ。', d: { pellets: 14, dmg: 14, hip: .05, ads: .038, kick: .058, flash: .6, res: 42 }, pal: { wd: 0x2458b0, gm: 0x33406a, shell: 0xffc030 }, opt: { shroud: 0xff8a3c } },
  { id: 's3', slot: 'shotgun', star: 5, name: '鬼灯', note: '弾がまとまり、中距離でも効く。', d: { dmg: 21, pellets: 10, rpm: 92, mag: 10, res: 60, hip: .03, ads: .02, flash: .55 }, pal: { wd: 0x2a1020, gm: 0x7a1c34, shell: 0xff7a30 }, opt: { shroud: 0xffb020, glow: 0xff5020 } },
  { id: 's4', slot: 'shotgun', star: 4, name: '夕立', note: '引き金を引く間、散弾が降りつづく。', d: { cal: 'フルオート散弾', auto: true, dmg: 11, pellets: 8, rpm: 190, mag: 12, res: 60, hip: .05, kick: .03, back: 2.2, reload: .42 }, pal: { wd: 0x2a5a5a, gm: 0x35505a, shell: 0x40d0c0 }, opt: { shroud: 0x40a0a0 } },
  { id: 'p0', slot: 'pistol', star: 0, name: '野良猫', note: '小さくて頼れる、いつもの護身用。' },
  { id: 'p1', slot: 'pistol', star: 3, name: '夜鷹', note: '連射が利く。弾も多い。', d: { dmg: 31, rpm: 540, mag: 21, res: 126 }, pal: { slide: 0x1fa8a0, blk: 0x20303a }, opt: { mag: 1 } },
  { id: 'p2', slot: 'pistol', star: 4, name: '月白', note: '大口径。ピストルとは思えない重さ。', d: { cal: '大口径', dmg: 78, head: 3, rpm: 240, mag: 8, res: 56, kick: .034, back: 2.4, up: 3.4, flash: .4 }, pal: { slide: 0xf6f2ff, blk: 0x6a5a90, gm: 0x8a86a8 }, opt: { comp: 1 } },
  { id: 'p3', slot: 'pistol', star: 5, name: '明星', note: '引き金を引く間、撃ち続ける金の一丁。', d: { cal: 'フルオート', dmg: 38, rpm: 820, auto: true, mag: 30, res: 210, kick: .011, up: 1.4, speed: 1.12 }, pal: { slide: 0xffb820, blk: 0x401838, gm: 0x6a2848 }, opt: { mag: 1, comp: 1, glow: 0xff6a20 } },
  { id: 'p4', slot: 'pistol', star: 4, name: '野分', note: '消音器がわりの重い先端。撃っても騒ぎになりにくい。', d: { cal: '消音セミオート', dmg: 46, rpm: 460, mag: 17, res: 119, flash: .1, kick: .013 }, pal: { slide: 0x3a4a5a, blk: 0x1c2028, gm: 0x50606e }, opt: { comp: 1 } },

  // 撃ち方の変わる★5。trait は名前と説明、効き目は star5.js、orn は銃だけの飾り
  { id: 'r6', slot: 'rifle', star: 5, name: '韋駄天', note: '一発ごとに、足音が追いついてくる。', trait: ['加速', '当て続けるほど連射が速くなる。最大で約2倍。外すと少し落ちる。'], d: { cal: '加速フルオート', dmg: 35, rpm: 620, mag: 42, res: 252, hip: .021, kick: .0088, side: .0036, rush: .95, arm: { ...ARMS.rifle, c: [.8, 3.4, 5.4], c2: [3, 5, 6] } }, pal: { tan: 0x18b8e8, blk: 0x1a2444, gm: 0x3a4a7a }, opt: { short: 1, glow: 0x50e8ff }, orn: 'wing' },
  { id: 'n4', slot: 'sniper', star: 5, name: '朧月', note: '雲がかかっても、月はそこにある。', trait: ['壁抜き', '薄い壁や車を2枚まで撃ち抜く。のぞいている間は、壁の向こうの敵にも印が付く。'], d: { cal: '徹甲ボルトアクション', dmg: 225, head: 3.2, rpm: 52, mag: 6, res: 36, flash: .55, wall: 2, arm: { ...ARMS.sniper, c: [2.4, 3, 5.4], c2: [3, 3.6, 6] } }, pal: { tan: 0xd8dcf4, blk: 0x20264a, gm: 0x4a5488 }, opt: { heavy: 1, glow: 0xb8c8ff }, orn: 'moon' },
  { id: 'm4', slot: 'smg', star: 5, name: '千鳥', note: '一羽が飛ぶと、みんな飛ぶ。', trait: ['跳ね撃ち', '当たった弾が、近くの敵へ2回まで跳ねる。跳ねた弾の威力は6割。'], d: { cal: '跳弾フルオート', dmg: 25, rpm: 1000, mag: 42, res: 294, hip: .017, hop: 2, arm: { ...ARMS.smg, c: [.8, 5, 3], c2: [2.4, 6, 4] } }, pal: { tan: 0x28d0a0, blk: 0x14343a, gm: 0x2c5a5c }, opt: { glow: 0x70ffc8 }, orn: 'bird' },
  { id: 'l4', slot: 'lmg', star: 5, name: '野火', note: '最初はただの火の粉だった。', trait: ['着火', '20発撃ち続けると弾が燃えだし、当てた敵を3秒燃やす。撃つのをやめると冷める。'], d: { cal: '焼夷軽機関銃', dmg: 41, rpm: 700, mag: 120, res: 360, kick: .011, hot: 20 }, pal: { tan: 0xe04818, blk: 0x2a1410, gm: 0x5a3028 }, opt: { glow: 0xff7a18 }, orn: 'fire' },
  { id: 'k3', slot: 'launcher', star: 5, name: '渦潮', note: '寄せて、寄せて、それから返す。', trait: ['渦', '着弾した所が渦を巻き、まわり8mの敵を吸い寄せてから爆発する。大型ボスは動かない。'], d: { cal: '渦流てき弾', dmg: 190, mag: 5, res: 15, rpm: 78, reload: .74, pull: 8, arm: { ...ARMS.launcher, c: [.8, 2.6, 6], c2: [1.4, 4, 7] } }, pal: { tan: 0x1870d8, blk: 0x101c3c, gm: 0x2c4478, shell: 0x50d8ff }, opt: { glow: 0x40b8ff }, orn: 'swirl' },
  { id: 's5', slot: 'shotgun', star: 5, name: '春雷', note: '寝ている虫も、敵も、まとめて起こす。', trait: ['衝撃波', '近くで倒すと、まわり6mへ衝撃波が走る。敵を押しのけてダメージを与える。'], d: { dmg: 20, pellets: 10, rpm: 86, mag: 8, res: 48, hip: .036, ads: .027, flash: .55, wave: 150, arm: { ...ARMS.shotgun, c: [6, 5.2, 1.4], c2: [2.4, 4.6, 7] } }, pal: { wd: 0x3a2a78, gm: 0x4a4680, shell: 0xffe040 }, opt: { shroud: 0xffd030, glow: 0xffe860 }, orn: 'bolt' },
  { id: 'p5', slot: 'pistol', star: 5, name: '切り札', note: '最後まで取っておいた人が勝つ。', trait: ['最後の1発', '弾倉の最後の1発だけ、威力が6倍になって敵を貫く。'], d: { cal: '切り札つきセミオート', dmg: 42, rpm: 400, mag: 8, res: 72, kick: .016, reload: 1.5, reloadE: 1.75, last: 6 }, pal: { slide: 0xf4f0f4, blk: 0xa01030, gm: 0x3a2030 }, opt: { glow: 0xffc840 }, orn: 'card' },

  // 鉄火の「誂え」：武器種ごとに1丁だけ。鉄火の店内でしか買えず、ガチャにも LINK≡ にも出ない（star 6 は抽選の対象外）。slash は斬光（atelier.js）
  { id: 't_rifle', slot: 'rifle', star: 6, made: 1, name: '暁切', yomi: 'あかつきぎり', note: '夜の終わりを、こちらで決める。', trait: ['斬光・貫き', '弾が敵を貫く。16回当てると、次の1発が斬光になり、前の敵をまとめて斬る。'], d: { cal: '斬光フルオート', dmg: 62, head: 4.2, rpm: 880, mag: 60, res: 360, hip: .016, ads: .001, kick: .0078, side: .003, reload: 1.85, reloadE: 2.25, speed: 1.06, flash: .3, pierce: 1, slash: { n: 16, dmg: 380, r: 2.3 }, arm: { ...ARMS.rifle, c: [6, 1.5, .8], c2: [7, 3.4, 1] } }, pal: { tan: 0x24141a, blk: 0x15121a, gm: 0x2c2a36, st: 0xe8ecf6, dk: 0x0c0a10 }, opt: { long: 1, glow: 0xff4a28 }, orn: 'akatsuki' },
  { id: 't_smg', slot: 'smg', star: 6, made: 1, name: '燕切', yomi: 'つばめぎり', note: '速いものほど、よく斬れる。', trait: ['斬光・返し', '当たった弾が近くの敵へ跳ねる。24回当てると、次の1発が斬光になる。'], d: { cal: '斬光フルオート', dmg: 37, rpm: 1200, mag: 64, res: 448, hip: .013, ads: .003, kick: .0058, side: .0036, reload: 1.35, reloadE: 1.65, speed: 1.17, hop: 1, slash: { n: 24, dmg: 300, r: 2.1 }, arm: { ...ARMS.smg, c: [.6, 3.6, 6], c2: [2.4, 5, 7] } }, pal: { tan: 0x1c2a4a, blk: 0x12141e, gm: 0x2a3046, st: 0xe8f0fa, dk: 0x0a0c12 }, opt: { glow: 0x38c8ff }, orn: 'tsubame' },
  { id: 't_shotgun', slot: 'shotgun', star: 6, made: 1, name: '鬼切', yomi: 'おにきり', note: '角は二本。どちらも、もう斬ってある。', trait: ['斬光・金棒', '近くで倒すと、まわりへ衝撃波が走る。4回当てると、次の1発が斬光になる。'], d: { cal: '斬光ポンプ式', dmg: 29, pellets: 12, rpm: 100, mag: 10, res: 70, hip: .028, ads: .018, kick: .046, flash: .6, reload: .4, speed: 1.02, wave: 200, slash: { n: 4, dmg: 620, r: 2.7 }, arm: { ...ARMS.shotgun, c: [7, .9, .7], c2: [7, 3, .9] } }, pal: { wd: 0x1c1016, gm: 0x32202a, blk: 0x181016, st: 0xe6e4ee, dk: 0x0c080c, shell: 0xffc040 }, opt: { shroud: 0x5a1020, glow: 0xff2038 }, orn: 'oni' },
  { id: 't_sniper', slot: 'sniper', star: 6, made: 1, name: '月切', yomi: 'つききり', note: '水面の月なら、とうに斬った。次は本物。', trait: ['斬光・月影', '壁を2枚まで撃ち抜き、のぞくと壁の向こうの敵に印が付く。3回当てると、次の1発が斬光になる。'], d: { cal: '斬光ボルトアクション', dmg: 370, head: 3.8, rpm: 66, mag: 8, res: 56, flash: .6, hip: .05, reload: 2.2, reloadE: 2.6, speed: 1, wall: 2, slash: { n: 3, dmg: 900, r: 2.6 }, arm: { ...ARMS.sniper, c: [3.4, 3.8, 6.4], c2: [6, 5, 2.4] } }, pal: { tan: 0x2a3050, blk: 0x14161f, gm: 0x30364e, st: 0xeef0fa, dk: 0x0a0c12 }, opt: { heavy: 1, glow: 0xb8ccff }, orn: 'tsuki' },
  { id: 't_lmg', slot: 'lmg', star: 6, made: 1, name: '嵐切', yomi: 'あらしぎり', note: '嵐の中心は、いつも静かだ。そこに立て。', trait: ['斬光・野分', '15発撃ち続けると弾が燃えだす。30回当てると、次の1発が斬光になる。'], d: { cal: '斬光軽機関銃', dmg: 62, rpm: 800, mag: 160, res: 640, hip: .024, ads: .0028, kick: .0098, side: .0045, reload: 3.1, reloadE: 3.5, speed: .97, hot: 15, slash: { n: 30, dmg: 480, r: 2.9 }, arm: { ...ARMS.lmg, c: [.8, 5.4, 2.6], c2: [3, 6, 3.4] } }, pal: { tan: 0x14403a, blk: 0x121a1a, gm: 0x263836, st: 0xe6f2ee, dk: 0x0a0e0e }, opt: { glow: 0x38f0a0 }, orn: 'arashi' },
  { id: 't_launcher', slot: 'launcher', star: 6, made: 1, name: '雷切', yomi: 'らいきり', note: '落ちてくる前に斬れば、雷もただの光。', trait: ['斬光・雷鳴', '着弾した所へ、まわり6mの敵を吸い寄せてから爆発する。2回当てると、次の1発と一緒に斬光が飛ぶ。'], d: { cal: '斬光てき弾', dmg: 300, mag: 7, res: 28, rpm: 100, reload: .52, speed: .98, pull: 6, slash: { n: 2, dmg: 560, r: 2.6 }, arm: { ...ARMS.launcher, c: [6, 5, 1], c2: [4, 2.4, 7] } }, pal: { tan: 0x30204e, blk: 0x15121e, gm: 0x342e48, st: 0xeceaf6, dk: 0x0c0a12, shell: 0xffe040 }, opt: { glow: 0xffd828 }, orn: 'rai' },
  { id: 't_pistol', slot: 'pistol', star: 6, made: 1, name: '影切', yomi: 'かげきり', note: '抜いた音は、斬ったあとに聞こえる。', trait: ['斬光・居合', '弾倉の最後の1発は、威力が4倍になって敵を貫く。6回当てると、次の1発が斬光になる。'], d: { cal: '斬光セミオート', dmg: 88, head: 4.2, rpm: 420, mag: 14, res: 140, hip: .012, ads: .0018, kick: .015, reload: 1.25, reloadE: 1.5, speed: 1.16, flash: .36, last: 4, slash: { n: 6, dmg: 440, r: 2.1 }, arm: { ...ARMS.pistol, c: [4, 1, 6.4], c2: [6, 2.6, 7] } }, pal: { slide: 0x26202f, blk: 0x15101c, gm: 0x342c40, st: 0xeceaf6, dk: 0x0b080f }, opt: { glow: 0xb040ff }, orn: 'kage' },

  { id: 'a5', slot: 'armor', star: 3, name: '作業用つなぎ', note: '動きやすく、破れにくい。', fx: { speed: .03, dr: .05 }, col: '#3a7a8a' },
  { id: 'a6', slot: 'armor', star: 4, name: '夜走りのブルゾン', note: '背中の刺しゅうは、読めないほど細かい。', fx: { hp: 20, speed: .06 }, col: '#c0305a' },
  { id: 'a7', slot: 'armor', star: 5, name: '夕闇の鎧装', note: '闇市で一度だけ値がついた、黒い防護服。', fx: { hp: 70, dr: .1 }, col: '#6a3aa0' },
  { id: 'b4', slot: 'boots', star: 3, name: '安全靴', note: '鉄板入り。小指が無事だと、判断も冴える。', fx: { dr: .05 }, col: '#a87a3a' },
  { id: 'b5', slot: 'boots', star: 4, name: '影踏み', note: '夕方の長い影を渡って歩く。', fx: { speed: .07, dr: .04 }, col: '#6a4ac0' },
  { id: 'g6', slot: 'gadget', star: 3, name: '絆創膏の束', note: '小さな傷を甘く見ない。', fx: { hp: 12 }, col: '#e88a8a', art: 'patch' },
  { id: 'g7', slot: 'gadget', star: 4, name: '花火師の腰袋', note: 'しけらせないのが腕の見せどころ。', fx: { nade: 2, ammo: .1 }, col: '#c0482a', art: 'nade' },
  { id: 'g8', slot: 'gadget', star: 5, name: '黄昏の懐中時計', note: '針はいつも、日の入りを指している。', fx: { reload: .22, ammo: .25 }, col: '#ffb020', art: 'watch' },
  { id: 'a1', slot: 'armor', star: 3, name: '革のコート', note: '古着屋で見つけた厚手の一着。', fx: { hp: 15 }, col: '#8a4a34' },
  { id: 'a2', slot: 'armor', star: 3, name: '防刃ベスト', note: 'シャツの下に着込む。', fx: { dr: .08 }, col: '#4c5a7c' },
  { id: 'a3', slot: 'armor', star: 4, name: '防弾コート', note: '裏地に防弾板を仕込んである。', fx: { hp: 30, dr: .08 }, col: '#3a2f6c' },
  { id: 'a4', slot: 'armor', star: 5, name: '黄昏の外套', note: '夕日の色に溶ける、伝説の賞金稼ぎの形見。', fx: { hp: 50, dr: .14 }, col: '#ff7a3c' },
  { id: 'b1', slot: 'boots', star: 3, name: '街歩きスニーカー', note: '軽い。それだけで十分。', fx: { speed: .05 }, col: '#1fb8c8' },
  { id: 'b2', slot: 'boots', star: 4, name: '跳ね馬', note: '底にばねが入っている。', fx: { jump: .16 }, col: '#ff3f68' },
  { id: 'b3', slot: 'boots', star: 5, name: '疾風', note: '足音より先に着く。', fx: { speed: .1, jump: .12 }, col: '#ffb020' },
  { id: 'g1', slot: 'gadget', star: 3, name: '予備弾倉', note: 'ポケットに入るだけ詰め込む。', fx: { ammo: .3 }, col: '#c79a45', art: 'mag' },
  { id: 'g2', slot: 'gadget', star: 3, name: '手榴弾ポーチ', note: '出撃時と補給時の上限が増える。', fx: { nade: 1 }, col: '#5f7a4a', art: 'nade' },
  { id: 'g3', slot: 'gadget', star: 4, name: '早業の手袋', note: '指先の感覚が違う。', fx: { reload: .2 }, col: '#6a5a90', art: 'glove' },
  { id: 'g4', slot: 'gadget', star: 4, name: '賞金稼ぎの手帳', note: '報酬の交渉がうまくなる。', fx: { gold: .15 }, col: '#a01c44', art: 'book' },
  { id: 'g5', slot: 'gadget', star: 5, name: '鷹の義眼', note: '弱点だけが光って見える。', fx: { head: .25, gold: .1 }, col: '#ffb020', art: 'eye' },
];
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const FX_TEXT = { hp: ['体力', v => `+${Math.round(v)}`], dr: ['受けるダメージ', v => `-${Math.round(v * 100)}%`], speed: ['移動の速さ', v => `+${Math.round(v * 100)}%`], jump: ['ジャンプ力', v => `+${Math.round(v * 100)}%`], ammo: ['予備の弾', v => `+${Math.round(v * 100)}%`], nade: ['手榴弾', v => `+${Math.round(v)}個`], reload: ['リロード時間', v => `-${Math.round(v * 100)}%`], gold: ['もらえる賞金', v => `+${Math.round(v * 100)}%`], head: ['ヘッドショットの威力', v => `+${Math.round(v * 100)}%`] };

// type: kill=全員倒す rush=時間内に倒す head=ヘッドショット survive=生き残る boss=賞金首
const BOSSES = {
  ren: { name: '紅椿のレン', geo: 3, hp: 1100, burst: 5, dmg: 1.15 },
  gou: { name: '鉄仮面ゴウ', geo: 4, hp: 2000, burst: 8, dmg: 1.2 },
  kagura: { name: '黄昏の主カグラ', geo: 5, hp: 3200, burst: 7, dmg: 1.45 },
};
const MISSIONS = [
  { id: 'm1', type: 'kill', name: 'はじめての依頼', text: '商店街に居座る連中を追い払ってほしい。', n: 6, max: 3, lv: 1, reward: 400, face: 0 },
  { id: 'm2', type: 'kill', name: '路地の大掃除', text: '仲間を呼ばれた。まとめて片づけてくれ。', n: 12, max: 4, lv: 2, reward: 600, face: 1 },
  { id: 'm3', type: 'head', name: '頭を狙え', text: '腕前を見たい客がいる。きれいに決めてくれ。', n: 5, max: 4, lv: 2, reward: 800, face: 2 },
  { id: 'm4', type: 'boss', name: '紅椿のレン', text: '赤いコートの早撃ち。手下を連れている。', boss: 'ren', n: 6, max: 4, lv: 3, reward: 1500, face: 3 },
  { id: 'm5', type: 'survive', name: '応援が来るまで', text: '囲まれた。時間を稼げば迎えが来る。', n: 90, max: 5, lv: 4, reward: 1200, face: 1 },
  { id: 'm6', type: 'rush', name: '日没の取引', text: '日が沈む前に、取引の現場を押さえろ。', n: 14, limit: 120, max: 6, lv: 4, reward: 1500, face: 0 },
  { id: 'm7', type: 'boss', name: '鉄仮面ゴウ', text: '何発当てても倒れないと噂の大男。', boss: 'gou', n: 8, max: 4, lv: 5, reward: 2500, face: 4 },
  { id: 'm8', type: 'head', name: '百発百中', text: '腕利きだけに回す、割のいい仕事だ。', n: 14, max: 6, lv: 6, reward: 2400, face: 2 },
  { id: 'm9', type: 'survive', name: '眠らない街', text: '街じゅうが敵になった。生きて帰れ。', n: 150, max: 7, lv: 7, reward: 2800, face: 1 },
  { id: 'm10', type: 'boss', name: '黄昏の主カグラ', text: '街を裏で仕切る最後の賞金首。', boss: 'kagura', n: 12, max: 5, lv: 9, reward: 6000, face: 5 },
];
const ENDLESS = { id: 'endless', type: 'endless', name: '終わらない夜', text: '倒れるまで続く腕試し。制圧するたびに賞金が増える。', face: 0 };
const mmss = t => { t = Math.max(0, Math.ceil(t)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
function goalText(m) {
  return { kill: `敵を${m.n}人倒す`, rush: `${mmss(m.limit || 0)}以内に${m.n}人倒す`, head: `ヘッドショットで${m.n}人倒す`, survive: `${mmss(m.n)}生き残る`, boss: '賞金首を倒す', endless: 'できるだけ長く戦う' }[m.type];
}

// 武器の改造。どれも長所と短所があり、強さの合計は変えない
const TUNE = {
  light: { name: '軽量化', text: '動きが速くなる。威力は少し落ちる', cost: 300, fn: w => { w.speed = (w.speed || 1) * 1.08; w.dmg *= .92; } },
  heavy: { name: '強装弾', text: '1発が重くなる。連射と弾数は落ちる', cost: 400, fn: w => { w.dmg *= 1.18; w.rpm = Math.round(w.rpm * .88); w.mag = Math.max(1, Math.round(w.mag * .88)); w.kick *= 1.12; } },
  mag: { name: '拡張弾倉', text: '弾数が増える。リロードは遅くなる', cost: 350, fn: w => { w.mag = Math.round(w.mag * 1.3); w.res = Math.round(w.res * 1.15); w.reload *= 1.18; if (w.reloadE) w.reloadE *= 1.18; } },
  grip: { name: '安定グリップ', text: '反動が減る。動きは少し重くなる', cost: 350, fn: w => { w.kick *= .76; w.side *= .76; w.speed = (w.speed || 1) * .95; } },
};
const PULL = { one: 300, ten: 2700, lim: { one: 1000, ten: 9000 }, rate: { 3: .79, 4: .18, 5: .03 }, pity: 50, maxLv: 5, back: { 3: 60, 4: 200, 5: 1000 } };
// 欠片（フラグメント）：武器と装備のガチャを1回引くごとにたまり、好きな★5と交換できる
const FRAG = { per: 1, cost: 100, max: 99999 };
const RANKS = [[0, '駆け出し'], [2000, '半人前'], [6000, '一人前'], [15000, '腕利き'], [35000, '凄腕'], [80000, '黄昏の伝説']];

const Hunter = {
  KEY: 'tasogare.hunter.v1',
  s: null,
  fresh() { return { money: 300, total: 0, owned: { r0: 1, s0: 1, p0: 1 }, equip: { w1: 'r0', w2: 's0', w3: 'p0', armor: null, boots: null, gadget: null }, cleared: {}, since5: 0, sinceL: 0, pulls: 0, frag: 0, bfrag: 0, miss5: 0, missD: 0, glog: [], got: {}, heals: {}, heal: 'h0', healed: 0, skins: {}, skin: 'k_base', mask: 0, bare: {}, meg: {}, skinCh: 0, skinSaw: {}, foes: {}, brawl: 0, climbed: 0, due: [], seen: {}, how: false, city: {}, at: null, job: null, mate: Buddy.fresh(), saga: Saga.fresh(), life: Life.fresh(), room: Deco.start(), card: Card.fresh(), net: Pals.fresh(), ammo: Ammo.read(), bank: Bank.fresh(), sets: Sets.fresh(), setOn: 0 }; },
  load() {
    this.s = this.fresh(); let t = null, o; try { t = localStorage.getItem(this.KEY); } catch (e) { return; } if (t === null) return;
    // 読めないときは上書きで消えないように控えを残し、新しく始める
    try { o = JSON.parse(t); if (!o || typeof o !== 'object') throw new Error('保存データの形が違います'); this.read(o); } catch (e) { console.warn('セーブデータを読み込めませんでした', e); this.bad = true; this.s = this.fresh(); try { localStorage.setItem(this.KEY + '.bak', t); } catch (e) {} }
  },
  read(o) {
    const s = this.s;
    const num = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
    s.money = num(o.money); s.total = num(o.total); s.since5 = num(o.since5); s.sinceL = num(o.sinceL); s.pulls = num(o.pulls); s.frag = Math.min(num(o.frag), FRAG.max); s.bfrag = Math.min(num(o.bfrag), BIKEPULL.max); s.how = !!o.how;
    for (const k in o.owned || {}) if (ITEM[k]) s.owned[k] = clamp(num(o.owned[k]), 1, PULL.maxLv);
    for (const k in o.cleared || {}) s.cleared[k] = num(o.cleared[k]);
    for (const k in o.seen || {}) s.seen[k] = 1; s.life = Life.load(o.life); s.room = Deco.load(o.room); for (const k in o.city || {}) s.city[k] = k === 'time' ? String(o.city[k]) : num(o.city[k]);
    s.mate = Buddy.load(o.mate); s.saga = Saga.load(o.saga); s.card = Card.load(o.card); s.net = Pals.load(o.net); s.ammo = Ammo.read(o.ammo); s.bank = Bank.load(o.bank); // 相棒と物語、名札、フレンド
    // 前にいた場所と、受けていた仕事
    if (o.at && typeof o.at === 'object') s.at = { x: +o.at.x, z: +o.at.z, yaw: +o.at.yaw || 0 }; if (o.job && typeof o.job === 'object') { const j = s.job = { ...o.job }; for (const k in j) if (typeof j[k] === 'string') j[k] = j[k].replace(/[<>&]/g, '').slice(0, 200); }
    // スキン、ピックアップの確定、初めて会った敵、着替えたあとに会った人
    s.miss5 = o.miss5 ? 1 : 0; s.missD = o.missD ? 1 : 0; s.skinCh = num(o.skinCh); s.mask = o.mask ? 1 : 0; s.bare = {}; for (const k in o.bare || {}) if (typeof BARE !== 'undefined' && Object.hasOwn(BARE, k)) s.bare[k] = 1; s.meg = {}; for (const k in o.meg || {}) if (typeof MEGANE !== 'undefined' && Object.hasOwn(MEGANE, k)) s.meg[k] = o.meg[k] ? 1 : 0; s.brawl = num(o.brawl); s.healed = o.healed ? 1 : 0; for (const k in o.heals || {}) if (ITEM[k]?.slot === 'heal') s.heals[k] = 1; if (s.heals[o.heal]) s.heal = o.heal; s.climbed = o.climbed ? 1 : 0; for (const k in o.skins || {}) if (ITEM[k]?.slot === 'skin') s.skins[k] = 1; if (s.skins[o.skin]) s.skin = o.skin; for (const f of ['skinSaw', 'foes']) for (const k in o[f] || {}) s[f][k] = 1;
    // 前の保存データでは、武器の枠が種類ごとに分かれていた
    const q = { ...o.equip }; ['rifle', 'shotgun', 'pistol'].forEach((k, i) => { if (!q[GUNS[i]] && q[k]) q[GUNS[i]] = q[k]; });
    for (const { id } of SLOTS) { const e = q[id], it = ITEM[e]; if (!s.owned[e]) continue; if (!GUNS.includes(id)) { if (it.slot === id) s.equip[id] = e; } else if (isGun(it)) { const w = GUNS.find(k => k !== id && s.equip[k] === e); if (w) s.equip[w] = s.equip[id]; s.equip[id] = e; } }
    for (const d of Array.isArray(o.due) ? o.due.slice(0, 9) : []) if (d && typeof d.t === 'string' && num(d.n)) s.due.push({ t: d.t.slice(0, 40).replace(/[<>&]/g, ''), n: num(d.n), w: String(d.w || '').slice(0, 20).replace(/[<>&]/g, ''), h: clamp(num(d.h), 0, 5) });
    s.sets = Sets.load(o.sets, s); s.setOn = clamp(num(o.setOn), 0, SETN); // 装備セット
    GLog.load(o, s); // ガチャの記録
  },
  save() { Ammo.sync(); Bank.sweep(); try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); return true; } catch (e) { return false; } },
  rank() { return RANKS.filter(r => this.s.total >= r[0]).pop()[1]; },
  earn(n) { this.s.money += n; this.s.total += n; Bank.sweep(); },
  unlocked(m) { const i = MISSIONS.indexOf(m); return i <= 0 || !!this.s.cleared[MISSIONS[i - 1].id]; },
  next() { return MISSIONS.find(m => !this.s.cleared[m.id]); },
  // 武器は枠を指定して持つ。別の枠にある物を選んだら入れ替える
  slotOf(id) { const E = this.s.equip; return GUNS.find(k => E[k] === id) || GUNS.find(k => ITEM[E[k]].slot === ITEM[id].slot) || [...GUNS].sort((a, b) => ITEM[E[a]].star - ITEM[E[b]].star)[0]; },
  equip(id, to) { const it = ITEM[id], E = this.s.equip; if (!this.s.owned[id]) return; if (isGun(it)) { to = GUNS.includes(to) ? to : this.slotOf(id); const at = GUNS.find(k => E[k] === id); if (at && at !== to) E[at] = E[to]; E[to] = id; } else E[it.slot] = id; this.s.seen[id] = 1; this.save(); },
  hero() { const E = this.s.equip; return ITEM[E[GUNS.find(k => !['pistol', 'launcher', 'throw'].includes(ITEM[E[k]].slot)) || 'w1']]; }, // ホームで主人公が構える一丁
  unequip(slot) { if (['armor', 'boots', 'gadget'].includes(slot)) { this.s.equip[slot] = null; this.save(); } },
  // 強化1段ごとに、武器の威力は6%、装備の効果は15%上がる
  weapon(it, lv = this.s.owned[it.id] || 1, bare) { const w = { ...WDEF[it.slot], ...it.d, name: it.name }; w.dmg *= 1 + .06 * (lv - 1); w.res = Math.max(w.mag, Math.round(w.res * AMMOT.carry)); if (bare) return w; const t = TUNE[Parts.tune(it.id)]; if (t) t.fn(w); return Parts.apply(w, it); },
  effects(it, lv = this.s.owned[it.id] || 1) { const r = {}; for (const k in it.fx) r[k] = it.fx[k] * (k === 'nade' ? 1 + (lv - 1) * .25 : 1 + .15 * (lv - 1)); return r; },
  mods() { const m = { hp: 0, dr: 0, speed: 0, jump: 0, ammo: 0, nade: 0, reload: 0, gold: 0, head: 0 }; for (const { id } of SLOTS) { const it = ITEM[this.s.equip[id]]; if (it?.fx) { const f = this.effects(it); for (const k in f) m[k] += f[k]; } } m.nade = Math.round(m.nade); return m; },
  // 1回分の抽選。atLeast: 10連の最後の1枠で★4以上を保証するときに使う
  roll(atLeast = 3, rnd = Math.random) {
    const s = this.s, c = Market.count; let star; if (s[c] + 1 >= PULL.pity) star = 5; else { const q = rnd(); star = q < PULL.rate[5] ? 5 : q < PULL.rate[5] + PULL.rate[4] ? 4 : 3; } star = Math.max(star, atLeast);
    s[c] = star === 5 ? 0 : s[c] + 1; s.pulls++; s.frag = Math.min(FRAG.max, s.frag + FRAG.per);
    const pool = Market.pool(star), it = Market.choose(pool, star, rnd) || pool[Math.min(pool.length - 1, rnd() * pool.length | 0)], had = s.owned[it.id] || 0, r = { it, isNew: !had, lv: had + 1, back: 0 };
    if (had >= PULL.maxLv) { r.lv = had; r.back = PULL.back[star]; s.money += r.back; } else s.owned[it.id] = had + 1; return r;
  },
  // 支払いと結果を先に保存するので、演出の途中で閉じても失われない
  pull(n, rnd) {
    const cost = Market.fee(n); if (this.s.money < cost) return null; this.s.money -= cost; const out = [];
    for (let i = 0; i < n; i++) out.push(this.roll(n === 10 && i === 9 && !out.some(r => r.it.star >= 4) ? 4 : 3, rnd)); GLog.add(Market.tab, out); this.save(); return out;
  },
  // 欠片で★5をもらう。持っていれば強化が1つ進む。確定までの回数は変わらない
  trade(id) { const s = this.s, it = ITEM[id], had = s.owned[id] || 0; if (it?.star !== 5 || it.lim || !(isGun(it) || it.fx) || had >= PULL.maxLv || s.frag < FRAG.cost) return null; s.frag -= FRAG.cost; s.owned[id] = had + 1; this.save(); return { it, isNew: !had, lv: had + 1, back: 0 }; },
  // 達成した仕事。事務所で報告すると報酬を受け取れる。たまるのは3件まで
  DUE: 3, packed() { return this.s.due.length >= this.DUE; },
  owe(t, n, w = '', h = 0) { this.s.due.push({ t, n, w, h }); Link.on('due'); this.save(); },
  report() { const L = this.s.due, n = L.reduce((a, d) => a + d.n, 0); this.s.due = []; this.earn(n); this.save(); return { L, n }; },
  // 依頼の精算
  settle(run) {
    const m = run.mission, g = 1 + this.mods().gold, rows = []; let due = 0, ex = 0; if (run.win) { due = Math.round(m.reward * (this.s.cleared[m.id] ? 1 : 1.5) * g); ex = Result.extra(due); due += ex; this.owe(m.name, due, this.s.cleared[m.id] ? '' : '初回達成'); this.s.cleared[m.id] = (this.s.cleared[m.id] || 0) + 1; }
    if (run.waves) rows.push([`制圧 ${run.waves}回`, run.waves * (run.waves + 1) * 40]); if (run.earn) rows.push(['撃破の賞金', run.earn]);
    const sum = rows.reduce((a, r) => a + r[1], 0), extra = Math.round(sum * (g - 1)); if (extra) rows.push(['装備の上乗せ', extra]); this.earn(sum + extra); this.save(); return { rows, total: sum + extra, due, ex };
  },
};
