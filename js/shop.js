// 店の専用画面：品物の絵、説明、値段。店ごとの品ぞろえと店主の台詞もここに置く
const Ico = {
  svg(a) { return `<svg viewBox="0 0 100 100" stroke="#1a1024" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">${a}</svg>`; },
  ammo: '<path d="M12 44h76v42H12z" fill="#6f8a4a"/><path d="M8 34h84v14H8z" fill="#8fae5e"/><path d="M40 40h20v14H40z" fill="#ffb020"/><path d="M24 34V16q5-9 10 0v18M44 34V12q5-9 10 0v22M64 34V16q5-9 10 0v18" fill="#ffd76a"/><path d="M22 66h34M22 75h22" stroke="#fff6f0"/>',
  med: '<path d="M36 26v-8q0-6 6-6h16q6 0 6 6v8" fill="none" stroke-width="6"/><path d="M10 26h80v60H10z" fill="#fff6f0"/><path d="M10 26h80v14H10z" fill="#ff3f68"/><path d="M42 46h16v10h10v14H58v10H42V70H32V56h10z" fill="#ff3f68"/>',
  nade: '<path d="M36 30q-16 8-16 28t30 30q30-10 30-30T64 30z" fill="#6f8a4a"/><path d="M22 50h56M22 66h54M40 32v54M60 32v54"/><path d="M36 14h26v16H36z" fill="#fff6f0"/><path d="M62 16l18 4v28" stroke-width="6"/><circle cx="28" cy="18" r="9"/>',
  ramen: '<path d="M10 46h80q0 34-26 44H36Q10 80 10 46z" fill="#e0402c"/><ellipse cx="50" cy="46" rx="40" ry="14" fill="#ffc45a"/><path d="M22 46q8-8 14 0t14 0 14 0" stroke="#fff6f0" stroke-width="5"/><circle cx="64" cy="42" r="8" fill="#fff6f0"/><circle cx="64" cy="42" r="3" fill="#ff8a20"/><path d="M34 38l10-22 8 3-6 20z" fill="#2c4a3a"/><path d="M70 34L92 8M76 38L96 14" stroke="#7a4a2a" stroke-width="5"/><path d="M24 64h52" stroke="#ffd76a"/>',
  gyoza: '<ellipse cx="50" cy="70" rx="42" ry="16" fill="#fff6f0"/><path d="M14 64q4-26 24-22 12 4 10 24z" fill="#f4c068"/><path d="M38 66q4-28 24-24 14 4 10 26z" fill="#f8cc7a"/><path d="M60 66q4-24 20-20 10 4 8 20z" fill="#f4c068"/><path d="M22 48l4 8M30 44l3 9M48 46l4 8M57 43l3 9M70 48l4 8"/>',
  glass: '<path d="M22 14h56L62 58q-3 8-12 8t-12-8z" fill="#ffe9d8"/><path d="M30 34h40l-9 24q-3 6-11 6t-11-6z" fill="#ff7a3c"/><path d="M50 66v20M32 88h36" stroke-width="6"/><circle cx="66" cy="20" r="9" fill="#ff3f68"/><path d="M42 42l6 8"  stroke="#fff6f0"/>',
  want: '<path d="M18 8h64v84H18z" fill="#f3e6cf"/><path d="M26 18h48" stroke-width="7" stroke="#c01838"/><path d="M28 28h44v36H28z" fill="#e59a54"/><circle cx="50" cy="42" r="9" fill="#2a1a24"/><path d="M34 64q4-14 16-14t16 14z" fill="#2a1a24"/><path d="M30 74h40M38 83h24"/><circle cx="50" cy="8" r="5" fill="#ff3f68"/>',
  info: '<path d="M10 20h58v64H10z" fill="#fff6f0" transform="rotate(-6 40 50)"/><path d="M18 34h34M20 46h36M22 58h24"/><circle cx="66" cy="58" r="18" fill="#8fe6ee"/><path d="M80 72l13 15" stroke-width="9"/><path d="M58 54q6-8 14-4" stroke="#fff"/>',
  plate: '<path d="M22 14l28-6 28 6v40q0 24-28 38Q22 78 22 54z" fill="#5a6a86"/><path d="M32 22l18-4 18 4v30q0 17-18 27-18-10-18-27z" fill="#8fa2c0"/><path d="M50 20v56M34 42h32"/><circle cx="40" cy="30" r="2.500" fill="#1a1024"/><circle cx="60" cy="30" r="2.500" fill="#1a1024"/>',
  drink: '<path d="M30 20h40v66q0 6-6 6H36q-6 0-6-6z" fill="#35d0dc"/><path d="M34 10h32v10H34z" fill="#fff6f0"/><path d="M56 32L40 58h12l-6 22 18-30H52z" fill="#ffe04a"/>',
  coffee: '<path d="M16 38h54v28q0 20-20 20H36q-20 0-20-20z" fill="#fff6f0"/><path d="M70 46h8q10 0 10 11t-10 11h-9" stroke-width="6"/><ellipse cx="43" cy="39" rx="27" ry="7" fill="#6a3a20"/><path d="M8 90h72" stroke-width="6"/><path d="M34 26q-6-8 0-16M50 26q-6-8 0-16" stroke="#b9aec6" stroke-width="5"/>',
  cake: '<path d="M12 60l58-26 18 18v30H12z" fill="#ffe9c8"/><path d="M12 60l58-26 18 18z" fill="#fff6f0"/><path d="M12 70h76" stroke="#ff6a8a" stroke-width="7"/><circle cx="58" cy="36" r="10" fill="#ff3f68"/><path d="M58 26q4-10 12-8" stroke="#4a8a3a" stroke-width="5"/>',
  blood: '<path d="M24 14h52v48q0 14-14 14H38q-14 0-14-14z" fill="#fff6f0"/><path d="M30 34h40v26q0 10-10 10H40q-10 0-10-10z" fill="#e0203c"/><path d="M50 76v16M42 14V6h16v8"/><path d="M44 44h12M50 38v12" stroke="#fff6f0" stroke-width="5"/>',
  pill: '<path d="M34 10h32v14H34z" fill="#ffb020"/><path d="M28 24h44q6 4 6 12v44q0 10-10 10H32q-10 0-10-10V36q0-8 6-12z" fill="#a8683a"/><path d="M22 46h56v26H22z" fill="#fff6f0"/><path d="M32 60h9l5-9 7 17 5-8h10" stroke="#ff3f68" stroke-width="5"/>',
  book: '<path d="M16 14h60q8 0 8 8v66H24q-8 0-8-8z" fill="#2f6a8a"/><path d="M24 80h60v8H24q-5-4 0-8z" fill="#fff6f0"/><path d="M34 28h36v20H34z" fill="#ffe9c8"/><path d="M40 35h24M40 41h16"/>',
  map: '<path d="M10 24l26-10 28 10 26-10v62L64 86 36 76 10 86z" fill="#f3e6cf"/><path d="M36 14v62M64 24v62"/><path d="M20 62q14-22 28-10t30-18" stroke="#ff3f68" stroke-width="5" stroke-dasharray="7 7"/><path d="M74 24l8 8M82 24l-8 8" stroke="#ff3f68" stroke-width="5"/>',
  key: '<circle cx="32" cy="36" r="20" fill="#ffb020"/><circle cx="32" cy="36" r="8" fill="#1a1024"/><path d="M46 50l38 38M68 72l10-10M78 82l8-8" stroke="#1a1024" stroke-width="13"/><path d="M46 50l38 38M68 72l10-10M78 82l8-8" stroke="#ffb020" stroke-width="6"/>',
};
// can: 買えないときの理由を返す。buy: 手に入れたときに起きること。shut: 買うと街へ戻る
const heal = () => { G.player.hp = G.maxHp; }, well = () => G.player.hp >= G.maxHp && '体力は満タン', onJob = () => Roam.job ? 'いまの仕事を終えてから' : Hunter.packed() && '先に事務所へ報告を';
const WARE = {
  supply: { name: '弾と救急セット', text: '弾薬、グレネード、体力をまとめて満タンにする。', price: 80, ic: 'ammo', can: () => { const P = G.player; if (P.hp < G.maxHp || G.nadeN < 3 + G.mods.nade) return ''; for (const k in G.gun.w) { const w = G.gun.w[k]; if (w.left < w.res || w.ammo < w.mag) return ''; } return 'もう満タン'; }, buy: () => { G.gun.supply(1); G.nadeN = Math.max(G.nadeN, 3 + G.mods.nade); heal(); } },
  med: { name: '救急セット', text: '傷をふさいで、体力を満タンにする。', price: 40, ic: 'med', can: well, buy: heal },
  nade1: { name: 'グレネード', text: '構えてから投げる爆弾。1つ補充する。最大8つまで持てる。', price: 50, ic: 'nade', can: () => G.nadeN >= 8 && 'これ以上持てない', buy: () => { G.nadeN++; } },
  nade3: { name: 'グレネード3つ', text: 'まとめ買いでお得。最大8つまで持てる。', price: 120, ic: 'nade', can: () => G.nadeN >= 6 && 'これ以上持てない', buy: () => { G.nadeN = Math.min(8, G.nadeN + 3); } },
  ramen: { name: '一番星ラーメン', text: '体力の上限が4分間 +25。体力も満タンになる。', price: 50, ic: 'ramen', can: () => Roam.full > 0 && 'おなかいっぱい', buy: () => { Roam.eat(0); if (Shop.id === 'ramen') Life.stat('ramen'); } },
  gyoza: { name: '焼きたて餃子', text: '小腹に入る一皿。体力を満タンにする。', price: 30, ic: 'gyoza', can: well, buy: heal },
  dusk: { name: '特製「黄昏」', text: '体が温まる一杯。体力の上限が4分間 +25。', price: 50, ic: 'glass', can: () => Roam.full > 0 && 'もう温まっている', buy: () => Roam.eat(0) },
  rumor: { name: '賞金首の噂', text: '別の地区にいる賞金首の居場所。報酬はふだんの1.5倍。買うとすぐ仕事が始まる。', price: 100, ic: 'want', can: onJob, buy: () => { Roam.rumor(1); }, shut: 1 },
  info: { mail: 1, name: '街の情報', text: 'まだ見つけていない街の秘密をひとつ、データベースに記録する。', price: 100, ic: 'info', can: () => !LORE.some(l => !Life.s.info[l.id]) && 'もう全部知っている', buy: () => { Roam.buyInfo(1); return `「${INFO[Life.last].name}」${INFO[Life.last].text}`; } },
  plate: { name: '防弾プレート', text: '服の下に入れる板。体力の上限が5分間 +40。', price: 200, ic: 'plate', can: () => Roam.plate > 0 && 'もう入れている', buy: () => { Roam.guard(); } },
  coffee: { name: '夕凪ブレンド', text: '目が覚める深煎り。3分間、足が8%速くなる。', price: 40, ic: 'coffee', can: () => Roam.fast > 0 && 'もう目は覚めている', buy: () => { Roam.fast = 180; Roam.fastK = .08; } },
  cake: { name: '夕焼けショート', text: 'いちごの赤が夕日に似ている。体力を満タンにする。', price: 35, ic: 'cake', can: well, buy: heal },
  drink: { name: '疾走ドリンク', text: '中身は聞かないこと。3分間、足が14%速くなる。', price: 120, ic: 'drink', can: () => Roam.fast > 0 && 'いまは飲まないほうがいい', buy: () => { Roam.fast = 180; Roam.fastK = .14; } },
  blood: { name: '予備の血', text: '倒れる寸前に1度だけ効いて、体力50で踏みとどまる。', price: 280, ic: 'blood', can: () => Roam.saver && 'もう備えてある', buy: () => { Roam.saver = 1; } },
  map: { name: '密売人の地図', text: '賞金首の隠れ家に印がある。報酬は1.5倍。買うとすぐ仕事が始まる。', price: 100, ic: 'map', can: onJob, buy: () => { Roam.rumor(1); }, shut: 1 },
  tonic: { name: '気つけ薬', text: '5分間、撃たれてから体力が戻りはじめるまでの時間が半分になる。', price: 60, ic: 'pill', can: () => Roam.tonic > 0 && 'もう飲んでいる', buy: () => { Roam.tonic = 300; } },
  parts: { name: '拾った弾薬箱', text: '車の荷台から出てきた弾。全部の銃の弾を満タンにする。', price: 45, ic: 'ammo', can: () => { for (const k in G.gun.w) { const w = G.gun.w[k]; if (w.left < w.res || w.ammo < w.mag) return ''; } return 'もう満タン'; }, buy: () => { G.gun.supply(1); } },
};
// mail: LINK≡ のショップから届けてもらえる品
const furnWare = id => ({ mail: 1, name: FURN[id].name, text: FURN[id].text, tag: Hunter.s.room.own[id] ? `持っている ${Hunter.s.room.own[id]}` : '家具', price: FURN[id].price, art: () => `<img src="${Deco.icon(id)}" alt="" class="f">`, can: () => Hunter.s.room.own[id] > 8 && 'もう十分ある', buy: () => Deco.buy(id) });
const gunWare = i => ({ mail: 1, name: i.name, text: i.note, tag: KINDS[i.slot], price: 1200, art: () => Thumb.lazy(i), can: () => Hunter.s.owned[i.id] && '持っている', buy: () => { Hunter.s.owned[i.id] = 1; Life.stat('buy'); } });
// hi: 迎える言葉、ty: 買ったとき、no: お金が足りないとき、links: ほかの画面への入口
const SHOPS = {
  gunshop: { name: '武器店 鉄火', en: 'GUNSMITH', who: 'ritsu', hi: ['何にする？', '油の匂いがいい。いい日だよ。', 'どれも私が試し撃ちした。値切りはなし。'], ty: 'まいど。装備で持ち替えられるよ。', no: 'お金が足りない。うちは現金だけ。', list: () => [...ITEMS.filter(i => i.star === 3 && WDEF[i.slot]).map(gunWare), WARE.nade1], links: [['改造を頼む', () => Parts.open(Hunter.s.equip[G.gun.cur.id], 1)], ['調達（ガチャ）', () => Home.gacha()]] },
  store: { name: '24H STORE', en: 'CONVENIENCE', who: 'aoi', hi: ['いらっしゃいませー。', '弾はおにぎりの隣です。', '深夜のお客さん、最近みんな早足なんです。'], ty: 'ありがとうございましたー。', no: 'お会計、足りないみたいです。', list: () => [WARE.supply, WARE.med, WARE.nade1] },
  ramen: { name: 'ラーメン 一番星', en: 'RAMEN', who: 'tome', hi: ['はい、いらっしゃい！', '今日のスープはいい出来だよ。昨日もだけどね。'], ty: 'はいよ、お待ち！　汁まで飲んでいきな。', no: 'お代が足りないねえ。稼いでおいで。', list: () => [WARE.ramen, WARE.gyoza] },
  bar: { name: 'BAR MIDNIGHT', en: 'BAR', who: 'shion', hi: ['今夜は静かです。静かな夜ほど、よく聞こえます。', 'グラスの割れる音はお断りです。'], ty: 'ごゆっくり、どうぞ。', no: 'お代が少々足りないようです。', list: () => [WARE.dusk, WARE.rumor] },
  info: { name: '地下の情報屋', en: 'INFORMANT', who: 'nemu', hi: ['いま何時？　夜か。じゃあ、朝だね。', '枕、買い替えたい。だから値引きしない。'], ty: 'データベースに送っておいたよ。', no: 'お金、足りない。夢の中でなら売ってあげる。', list: () => [WARE.info, WARE.rumor] },
  black: { name: '廃ビルの闇市場', en: 'NIGHT MARKET', who: 'bakuto', hi: ['夜は短い。早く選びな。', '今夜の客はあんたで三人目だ。'], ty: 'まいど。領収書は出ねえよ。', no: '金がねえなら客じゃねえ。', list: () => [WARE.plate, WARE.nade3, WARE.drink] },
  furn: { name: '家具 月の舟', en: 'FURNITURE', who: 'kiku', hi: ['ごゆっくり。座ってみても、かまいませんよ。', '置く場所を思い浮かべてから選ぶと、間違えません。'], ty: 'お届けしておきます。', no: 'お代が足りないようです。取り置きしておきますね。', list: () => ['sofa2', 'chair', 'low', 'chabu', 'kota', 'rug', 'rug2', 'lamp', 'plant', 'desk', 'tv', 'aqua', 'board', 'juke', 'arcade', 'bag', 'cat', 'sofa'].map(furnWare) },
  cafe: { name: '喫茶 夕凪', en: 'CAFE', who: 'natsume', hi: ['いらっしゃいませ。いつもの席、空いております。', '本日の豆は深煎りです。'], ty: 'お待たせいたしました。', no: 'お代は、また今度でも。……いえ、冗談です。', list: () => [WARE.coffee, WARE.cake] },
  pharm: { name: '薬局 白つめ草', en: 'PHARMACY', who: 'ichika', hi: ['お大事に、の前に。今日はどうしました？', '寝てます？　寝てないですよね。わかります。'], ty: 'お大事に！', no: 'お金が足りないです。水を飲んで寝るのは無料ですよ。', list: () => [WARE.med, WARE.tonic] },
  book: { name: '古書 よみさし', en: 'USED BOOKS', who: 'fumi', hi: ['……どうぞ。声は小さめで。', '街のことなら、三番目の棚に。'], ty: '続きが気になったら、また来てください。', no: '立ち読みでも、いいですけど。', list: () => [{ ...WARE.info, name: '余白の書きこみ', ic: 'book' }, furnWare('books'), furnWare('desk')] },
  uradana: { name: '裏棚', en: 'BEHIND THE SHELF', who: 'karasu', hi: ['値札はない。言った額が値段だ。', '欲しい物は、もう出してある。'], ty: 'どこで買ったかは、忘れろ。', no: '金がないなら、時間も使わせるな。', list: () => [WARE.plate, WARE.nade3, WARE.drink, WARE.map, furnWare('moon'), furnWare('safe')] },
  clinic: { name: '闇医院', en: 'BACK-ALLEY CLINIC', who: 'kuroe', hi: ['座れ。見せろ。', '血の跡をたどって来たのか。自分のだぞ、それ。'], ty: '無茶をするなとは言わない。戻ってこい。', no: '払える分だけ置いていけ。足りない分は、出直せ。', list: () => [WARE.blood, WARE.med, WARE.tonic] },
  akame: { name: '酒場 赤目', en: 'TAVERN', who: 'azami', hi: ['座りな。何にする。', '仮面のままで飲める杯もあるよ。'], ty: 'ゆっくりしていきな。', no: 'つけはきかないよ。横丁の決まりでね。', list: () => [{ ...WARE.dusk, name: '特製「赤目」', text: '喉が焼ける一杯。体力の上限が4分間 +25。' }, WARE.rumor] },
  garo: { name: 'ガロ解体', en: 'SCRAP & PARTS', who: 'garo', hi: ['踏むなよ、釘がある。', '掘り出し物だ。掘ったのは俺だがな。'], ty: 'まいど！　返品はばらして返すぞ。', no: '金が足りねえ。鉄でもいいぞ、持ってるならな。', list: () => [WARE.parts, WARE.nade1, furnWare('drumt'), furnWare('street')] },
};
const Shop = {
  id: null, line: '', last: null,
  open(id) { const s = SHOPS[id]; this.id = id; this.line = pick(s.hi); this.mood = 'smile'; this.last = null; Home.street = true; this.draw(); G.go('shop'); $('wares').scrollTop = 0; Sound.play('door', { vol: .5 }); },
  // 店先で買い物を始める。会話の選択肢からも呼ぶ
  talk(id) { return ['買い物をする', null, { do: () => Talk.end(() => this.open(id)), tag: '店' }]; },
  draw() {
    const s = SHOPS[this.id]; this.list = s.list(); Home.purse(); $('shopname').innerHTML = `<i>${s.en}</i>${s.name}`; $('keeper').innerHTML = `${s.who ? `<img src="${Folk.portrait(s.who, this.mood)}" alt=""><b>${CAST[s.who].name}</b>` : `<div class="vend">${Ico.svg(Ico.drink)}</div><b>${s.name}</b>`}<p role="status">${this.line}</p>${(s.links || []).map(([t], i) => `<button data-l="${i}">${t}</button>`).join('')}`; $('shop').style.setProperty('--c', s.who ? CAST[s.who].col : s.col);
    $('wares').innerHTML = (s.top?.() || '') + this.list.map((w, i) => { const no = w.can?.() || '', poor = !no && Hunter.s.money < w.price; return `<article class="ware ${no ? 'out' : ''} ${this.last === w.name ? 'got' : ''}"><div class="wic">${w.art ? w.art() : Ico.svg(Ico[w.ic])}</div><div class="wtx"><h3>${w.name}${w.tag ? `<small>${w.tag}</small>` : ''}</h3><p>${w.text}</p></div><button data-w="${i}" class="go ${poor ? 'poor' : ''}" ${no ? 'disabled' : ''}>${no ? `<small>${no}</small>` : w.view ? '<small>くわしく見る</small>' : `<span class="num">${yen(w.price)}</span><small>${poor ? 'お金が足りない' : '買う'}</small>`}</button></article>`; }).join('');
  },
  // 支払って受け取る。LINK≡ のショップからも使う
  pay(w) { Hunter.s.money -= w.price; const t = w.buy(); Hunter.save(); Sound.play('coin', { vol: .7 }); return t; },
  buy(i) {
    const s = SHOPS[this.id], w = this.list[i], y = $('wares').scrollTop; if (!w || w.can?.()) return; if (w.view) return this.spec(w); if (Hunter.s.money < w.price) { Sound.play('dry', { vol: .6 }); this.line = s.no; this.mood = 'sad'; this.last = null; this.draw(); $('wares').scrollTop = y; return; }
    const t = this.pay(w); if (w.shut || w.eat) { this.id = null; Home.street = false; Roam.back(); return w.eat ? Term.eat(w, s) : w.then?.(); } this.line = typeof t === 'string' ? t : s.ty; this.mood = 'smile'; this.last = w.name; this.draw(); $('wares').scrollTop = y;
  },
  // 展示品の詳しい説明
  spec(w) { const e = $('wspec'); e.innerHTML = `<div><div class="wic">${Ico.svg(Ico[w.ic])}</div><h3>${w.name}</h3><p>${w.text}</p><ul>${w.view.map(t => { const [a, ...b] = t.split('　'); return `<li><b>${a}</b>${b.join('　')}</li>`; }).join('')}</ul><button class="go">閉じる</button></div>`; e.hidden = false; e.onclick = v => { if (v.target === e || v.target.closest('button')) { e.hidden = true; Sound.ui('uiBack'); } }; Sound.ui('uiGo'); Life.stat('look'); },
  init() { $('wares').onclick = e => { if (e.target.closest('[data-forge]')) return Atelier.open(); const b = e.target.closest('[data-w]'); if (b) this.buy(+b.dataset.w); }; $('keeper').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { this.via = this.id; SHOPS[this.id].links[b.dataset.l][1](); } }; },
  // 改造やガチャから店へ戻る
  back() { if (!this.via) return false; const id = this.via; this.via = null; this.id = id; this.draw(); G.go('shop'); return true; },
};
