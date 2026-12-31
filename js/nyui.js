// 黄昏の正月の画面：大抽選会（fuku.js）、おみくじ、お年玉、参拝、絵馬、巫女のイノリ、LINK≡ の旗、元日の幕あけ。日付と控えは newyear.js
// ---- 絵。すべて SVG ----
const NYART = {
  sun: '<radialGradient id="nyS"><stop offset="0" stop-color="#fff6d0"/><stop offset=".55" stop-color="#ffd35c"/><stop offset="1" stop-color="#ff9a2c"/></radialGradient>', gold: '<linearGradient id="nyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".4" stop-color="#eebb42"/><stop offset=".6" stop-color="#fff0b0"/><stop offset="1" stop-color="#bf8420"/></linearGradient>',
  ume: (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.2566 - 1.57) * 5.4).toFixed(2)}" cy="${(Math.sin(i * 1.2566 - 1.57) * 5.4).toFixed(2)}" r="4.700"/>`).join('')}<circle r="2.600" fill="#ffe07a"/></g>`,
  cloud: (x, y, s, c = 'url(#nyG)') => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M0 0H60a9 9 0 1 0-9-9M-26 11H78a8 8 0 1 1-8 8M8 22H40"/></g>`,
  fan: (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0L-46-30A55 55 0 0 1 46-30Z" fill="url(#nyG)"/><path d="M0 0L-38-25A45 45 0 0 1 38-25Z" fill="#c81e1a"/><path d="M0 0L-19-12A22 22 0 0 1 19-12Z" fill="#fff7e8"/><path d="M0 0L-30-45M0 0L-10-54M0 0L12-53M0 0L32-44" stroke="#7a0f0c" stroke-width="1.200"/></g>`,
  // 日の出と富士
  scene(id = '') { return `<svg class="nyscn" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g opacity=".5" stroke="#ffcf6a" stroke-width="7">${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283; return `<path d="M${(200 + Math.cos(a) * 88).toFixed(1)} ${(122 + Math.sin(a) * 88).toFixed(1)}L${(200 + Math.cos(a) * 330).toFixed(1)} ${(122 + Math.sin(a) * 330).toFixed(1)}" stroke-opacity=".28"/>`; }).join('')}</g><circle cx="200" cy="122" r="66" fill="url(#nyS)"/><path d="M20 240L148 118Q168 98 178 96L190 103L200 95L212 103L224 96Q236 100 252 118L380 240Z" fill="url(#nyF)"/><path d="M148 118Q168 98 178 96L190 103L200 95L212 103L224 96Q236 100 252 118L238 128L228 118L216 136L202 120L188 138L174 119L162 129Z" fill="#fffaf0"/>${this.cloud(60, 96, .8)}${this.cloud(290, 74, .7)}${this.cloud(296, 176, 1)}${this.cloud(34, 190, .9)}</svg>`; },
  knot: '<svg class="nyknot" viewBox="0 0 120 60" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M60 30C40-6 8 8 22 28S52 38 60 30C68 38 84 48 98 28S80-6 60 30" stroke="#fff" stroke-width="9"/><path d="M60 30C40-6 8 8 22 28S52 38 60 30" stroke="#e02a20" stroke-width="5"/><path d="M60 30C68 38 84 48 98 28S80-6 60 30" stroke="#f0b83c" stroke-width="5"/><path d="M56 33L34 56M64 33L86 56" stroke="#fff" stroke-width="9"/><path d="M56 33L34 56" stroke="#e02a20" stroke-width="5"/><path d="M64 33L86 56" stroke="#f0b83c" stroke-width="5"/></g><circle cx="60" cy="31" r="7" fill="#fff7e0" stroke="#c81e1a" stroke-width="2.500"/></svg>',
  fuku: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="27" fill="url(#nyG)"/>${['#d8201a', '#fff3dc', '#1c4a8a', '#fff3dc', '#1c7a5a', '#fff3dc', '#6a2a9a', '#fff3dc'].map((c, i) => `<path d="M32 34V11A23 23 0 0 1 48.260 17.740Z" fill="${c}" transform="rotate(${i * 45 - 22.5} 32 34)"/>`).join('')}<circle cx="32" cy="34" r="7" fill="#a81218" stroke="url(#nyG)" stroke-width="3"/><path d="M24 1H40L32 16Z" fill="#a81218" stroke="#fff6d0" stroke-width="2"/></svg>`,
  torii: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 12Q32 20 60 12L58 21Q32 27 6 21Z" fill="#1c181c"/><path d="M8 21Q32 27 56 21V26Q32 31 8 26ZM10 33H54V39H10ZM15 26H23L21 60H13ZM41 26H49L51 60H43ZM29 27H35V34H29Z" fill="#ff4a30"/></svg>',
  mikuji: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M29 3H35V22H29Z" fill="#f6e2b0"/><path d="M29 3H35V8H29Z" fill="#c81e1a"/><path d="M16 20L24 14H40L48 20V54L40 60H24L16 54Z" fill="#d8301f"/><path d="M24 24H40V60H24Z" fill="#f04a34"/><path d="M16 20L24 24H40L48 20" fill="none" stroke="url(#nyG)" stroke-width="3"/><path d="M16 53L24 59H40L48 53" fill="none" stroke="#f0c050" stroke-width="3"/><path d="M26 30H38V52H26Z" fill="#fff7e8"/><g font-size="7" font-weight="900" fill="#1c181c" text-anchor="middle"><text x="32" y="37">み</text><text x="32" y="44">く</text><text x="32" y="51">じ</text></g></svg>',
  // ポチ袋。c: 地の色、p: 絵柄
  bag(c, p, t = '') { const P = [`<circle cx="50" cy="62" r="23" fill="url(#nyG)"/>${this.ume(36, 78, 1.1, '#fff')}${this.ume(64, 82, .8, '#ffc0c8')}`, `${this.fan(50, 84, .82)}`, `<path d="M20 92Q50 40 80 92Z" fill="#fff"/><path d="M38 68L50 56L62 68L56 73L50 67L44 74Z" fill="#c8d8f0"/><circle cx="70" cy="46" r="10" fill="url(#nyG)"/>`, `<g fill="none" stroke="url(#nyG)" stroke-width="3">${[0, 1, 2].map(j => [0, 1, 2].map(i => `<path d="M${14 + i * 26 + (j % 2) * 13 - 6} ${88 - j * 13}a13 13 0 0 1 26 0m-20 0a7 7 0 0 1 14 0"/>`).join('')).join('')}</g>`, `<path d="M50 44C30 44 26 62 26 72S36 94 50 94S74 84 74 72S70 44 50 44Z" fill="#e02a20"/><ellipse cx="50" cy="70" rx="16" ry="13" fill="#fde0c4"/><path d="M42 68h5M53 68h5M46 77q4 3 8 0" stroke="#1c181c" stroke-width="2.200" fill="none"/><path d="M40 62q5-4 8 0M52 62q4-4 8 0" stroke="#1c181c" stroke-width="2.500" fill="none"/>`][p % 5]; return `<svg class="nybag" viewBox="0 0 100 140" aria-hidden="true"><rect x="2" y="2" width="96" height="136" rx="5" fill="${c}"/><path d="M2 24H98V7a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5Z" fill="#fff" fill-opacity=".22"/><path d="M2 24H98" stroke="url(#nyG)" stroke-width="2"/>${P}<rect x="38" y="102" width="24" height="32" rx="2" fill="#fff7e8"/><text x="50" y="${t.length > 1 ? 123 : 125}" text-anchor="middle" font-size="${t.length > 1 ? 15 : 18}" font-weight="900" fill="#c81e1a">${t}</text></svg>`; },
  shimenawa: '<svg class="nyrope" viewBox="0 0 800 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8Q400 40 800 8" fill="none" stroke="#8a6a2c" stroke-width="19"/><path d="M0 8Q400 40 800 8" fill="none" stroke="#e8cc84" stroke-width="15"/><path d="M0 8Q400 40 800 8" fill="none" stroke="#a88444" stroke-width="15" stroke-dasharray="3 11"/></svg>',
};
// 金と日の色は、1か所に置いて全部の絵で使う（隠れた画面の中に置くと、ほかの絵の色も消える）
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${NYART.sun}${NYART.gold}<linearGradient id="nyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f7a"/><stop offset="1" stop-color="#8a2a50"/></linearGradient></defs></svg>`);
const nyTate = t => [...t].map(c => `<i>${c}</i>`).join(''); // 縦書き。1字ずつ積む
const seigaiha = (c, s = 40) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s / 2}' viewBox='0 0 40 20'><g fill='none' stroke='${c}' stroke-width='1.2'>${[[0, 20], [40, 20], [20, 10], [20, 30], [0, 0], [40, 0]].map(([x, y]) => [19, 13, 7].map(r => `<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')).join('')}</g></svg>`)}")`;

// ---- おみくじ ----
const KUJI = [
  { n: '大吉', w: 16, g: 10000, c: '#c81e1a', p: ['日は落ちて　なお明るしや　黄昏の　灯のもとに　福は集まる', '撃たずとも　追い風の来る　年なれば　帽子を押さえ　前へ進めよ', '百の灯の　百の道より　ひとつ選び　選びし道に　日の昇るなり'], t: 0 },
  { n: '吉', w: 28, g: 7000, c: '#c81e1a', p: ['川むこう　灯りの数を　かぞえれば　きのうの夜より　ひとつ多かり', '急がずに　弾込めおれば　向こうから　よき知らせの　歩み来るなり'], t: 1 },
  { n: '中吉', w: 22, g: 6000, c: '#b8481a', p: ['半分の　月にも道は　照らされて　帰る家まで　影は離れず', '曇り空　傘を持つ手の　空いた手に　たまたま拾う　銀の硬貨よ'], t: 1 },
  { n: '小吉', w: 16, g: 5000, c: '#8a6a1c', p: ['小さくも　確かに当たる　一発を　積めば夜明けの　山ともならん', '湯気の立つ　丼ひとつ　足ることを　知る者の夜は　長くて楽し'], t: 1 },
  { n: '末吉', w: 12, g: 4000, c: '#3a6a5a', p: ['終電の　あとの静けさ　待つほどに　始発の音の　近づきて来る', 'いま引けば　空の手なれど　春になり　同じ所に　芽の出づるなり'], t: 2 },
  { n: '凶', w: 6, g: 3000, c: '#34405a', p: ['雨もまた　銃を洗うと　思いなば　濡れて帰るも　悪き夜ならず', '落としたる　薬莢ひとつ　鳴る音に　振り向くことを　忘るべからず'], t: 2 },
];
const KUJIT = { // 項目ごとの言葉。[良い, ふつう, 悪い]
  願事: [['半分は、もうかなっている。', '口に出した分から、かなう。', '思ったより早く来る。受け取る手を空けておけ。'], ['急がなければ、かなう。', '人に話すと早い。', '夕方に動くとよい。'], ['いまは仕込みの時。', '少し形を変えて、かなう。', '春を待て。']],
  仕事: [['大きな依頼ほど、よい。', '指名が増える。断る練習もしておけ。', '敵のほうが道をあける。'], ['二人で組むと吉。', '一つ下の依頼から始めよ。', '報告は早めに。所長が待っている。'], ['弾薬を多めに持て。', '背中に気をつけよ。', '無理は禁物。帰るのも腕のうち。']],
  射撃: [['目をつぶっても当たる。つぶるな。', '頭を狙え。', '最後の一発が、いちばん当たる。'], ['息を吐いてから撃て。', '弾倉の残りを、声に出して数えよ。', '近づけば当たる。'], ['撃つ前に、まず隠れよ。', '反動は、銃のせいではない。', '射撃場へ行け。ただで済む。']],
  待人: [['来る。土産も持ってくる。', 'もう街にいる。', '合言葉を送れ。すぐ来る。'], ['来る。少し遅れて。', '橋の上で待て。', '向こうも待っている。'], ['道に迷っている。迎えに行け。', '来ない。こちらから行け。', '来るが、腹をすかせている。']],
  失物: [['出る。いつもの上着の中。', '返しに来る人がある。', 'もっと良い物になって戻る。'], ['高い所にある。', '駅の忘れ物の棚を見よ。', '探すのをやめると出る。'], ['出ない。新しい物を買え。', '持ち主を変えたがっていた物だ。', '下水のあたり。あきらめよ。']],
  旅立: [['どちらへ行ってもよい。', '二輪で行け。', '西の門の先に、よい景色がある。'], ['電車がよい。', '寄り道に吉。', '日の高いうちに出よ。'], ['近所でよい。', '傘を忘れるな。', '今日は家で寝よ。']],
  抽選: [['引くなら今日。ただし当たるとは書いていない。', '光っても、光らなくても、よい一年。'], ['欲を消したころに光る。', '人の結果をうらやむな。'], ['財布を家に置いて出よ。', '神にも、確率は変えられぬ。']],
};
const Kuji = {
  roll() { let r = Math.random() * KUJI.reduce((a, k) => a + k.w, 0); return Math.max(0, KUJI.findIndex(k => (r -= k.w) < 0)); },
  // 日付と番号から決まるので、あとで開いても同じ文になる
  text(d, [l, n]) { const r = seeded(NY.now.y * 7919 + d * 101 + n), k = KUJI[l]; return { k, n, poem: k.p[r() * k.p.length | 0].split('　'), L: Object.keys(KUJIT).map(q => { const T = KUJIT[q][k.t]; return [q, T[r() * T.length | 0]]; }) }; },
  draw() { const s = NY.s, d = NY.now.d; if (!NY.on || s.om[d]) return s.om[d] || null; const q = s.om[d] = [this.roll(), 1 + (Math.random() * 99 | 0), 0]; Hunter.earn(KUJI[q[0]].g); Life.stat('mikuji'); if (!q[0]) Life.stat('daikichi'); if (q[0] === 5) Life.stat('kyo'); Hunter.save(); return q; },
  paper(d, q) { const T = this.text(d, q), k = T.k, num = [...String(q[1])]; return `<article class="nypap" style="--k:${k.c}"><div class="nyrh"><small aria-label="黄昏神社 第${q[1]}番">${nyTate(`黄昏神社第${kanN(q[1])}番`)}</small><b aria-label="${k.n}">${nyTate(k.n)}</b></div><p class="nypoem">${T.poem.map(t => `<span>${nyTate(t)}</span>`).join('')}</p><dl>${T.L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><footer>${NY.now.y}年 一月${kanN(d)}日</footer></article>`; },
};
const kanN = n => { const K = '〇一二三四五六七八九'; return n < 10 ? K[n] : (n >= 20 ? K[n / 10 | 0] : '') + '十' + (n % 10 ? K[n % 10] : ''); };

// ---- お年玉。日ごとに1人、1日100万 G、10日で1000万 G。[人, 金額, 袋の色, 柄, ひとこと, 欠片] ----
const OTOSHI = [
  ['gonzo', 1000000, '#c81e1a', 0, 'おう、明けたな。中身は聞くな、数えるのは家でやれ。今年も、生きて帰ってくるのがいちばんの仕事だ。'],
  ['tome', 1000000, '#e8a21c', 4, 'あけましておめでとう。餅ばっかり食べてちゃだめだよ。たまには、うちの麺もね。'],
  ['ritsu', 1000000, '#28324e', 3, '……弾代。正月ぼけの引き金は、音でわかるから。三が日のうちに、一度は手入れして。'],
  ['aoi', 1000000, '#1c8a78', 1, 'レジの横で包みました。年末も年始も、店は開いてます。わたしも、います。'],
  ['jin', 1000000, '#5a2a8a', 2, '去年、横取りした分の利息だ。元金は、今年また横取りしてから返す。'],
  ['sakaki', 1000000, '#1c4a8a', 1, '一月六日、定刻にお渡しします。今年も遅れのない一年になりますよう、お祈り申し上げます。'],
  ['okina', 1000000, '#4a7a3a', 0, '七草がゆは食うたかね。年寄りの楽しみは、若いもんに袋を渡すことくらいでな。一局、つきあいなさい。'],
  ['shion', 1000000, '#3a1c34', 3, '氷が溶けるまでの間だけ、お祝いを。残りは、静かな夜にいらしてください。'],
  ['azami', 1000000, '#a01c4a', 2, '横丁の客全員から、少しずつ。だれがいくら出したかは、聞かないのが約束だよ。'],
  ['minato', 1000000, '#d8482a', 4, '最後の袋は、わたしからです。去年の無線の記録を聞き返していたら、半分は笑い声でした。今年も、耳はずっと開けておきます。', 10],
];
const Otoshi = {
  open(d) { const s = NY.s; if (!NY.on || d > NY.now.d || d < 1 || s.got.includes(d)) return false; const o = OTOSHI[d - 1]; s.got.push(d); Hunter.earn(o[1]); if (o[5]) Hunter.s.frag += o[5]; Life.stat('otoshi'); Hunter.save(); return true; },
};
// ---- 絵馬。街の人が書いたもの ----
const EMA = [['ミナト', '甘いもの断ち、三日は続きますように'], ['ゴンゾウ', '全員、無事故。以上'], ['ジン', '今年こそあいつより先に着く'], ['アオイ', 'だれか、シフトをかわってください'], ['ユズ', '立入禁止の先の朝日が撮れますように'], ['ネム', 'ねむい'], ['トメ', '丼がぜんぶ空になる一年に'], ['サカキ', '遅延ゼロ。昨年は合計四秒でした'], ['ドウジマ', 'でかい声で願う！！　街灯が消えませんように！！'], ['イチカ', '全員、七時間寝ること'], ['カラス', '（願いごとの代わりに、値段が書いてある）'], ['クロエ', '患者が減りますように。商売あがったりでもいい'], ['キク', 'いい流木がほしい'], ['フミ', '読みかけの本を、一冊だけ読み終える'], ['バクト', '商売繁盛。それ以外は書けない'], ['ナツメ', 'みんなの注文が、ほんとうに飲みたいものでありますように'], ['名前のない絵馬', 'ここに書けば、名前は残らないと聞いた'], ['イノリ', '願いごとの字が、もう少し読みやすくなりますように']];
const WISH = [['腕が上がりますように', '腕', '当てたい所をよく見なさい。願いは、ちょうどその手前に落ちておる。'], ['稼げますように', '金', 'よかろう。ただし、使う速さのほうは引き受けられん。'], ['ガチャが当たりますように', '運', '……その願いは、今日だけで百八件目じゃ。確率は、神にも動かせん。'], ['友達と遊べますように', '縁', 'その願いはすぐかなう。合言葉を送りなさい。'], ['街が静かでありますように', '街', 'めずらしい願いじゃ。夕暮れを、もう少しだけ長くしておこう。']];

// ---- 画面 ----
const NYUI = {
  v: 'top', d: 0, busy: 0,
  open(v = 'top', o) { if (Link.deny()) return; if (!NY.on && v !== 'top') return Sound.play('dry', { vol: .5 }); if (Link.is(G.state)) Home.street = false; else Home.street = true; Clock.sync(); this.back0 = v !== 'top'; G.go('newyear'); this.show(v, o); if (v !== 'open') Sound.ui('uiGo'); },
  show(v, o) { this.v = v; clearTimeout(this.T); this.busy = 0; this.sh = 0; if (v === 'kuji') this.d = o || NY.now.d; this.draw(); $('nybox').scrollTop = 0; },
  flakes(n = 16) { return G.opt.fxs ? `<div class="nyfl" aria-hidden="true">${Array.from({ length: Lite.on ? 6 : n }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;--d:${(6 + (i * 37 % 50) / 10).toFixed(1)}s;--w:${-(i * 1.37 % 9).toFixed(1)}s;--s:${5 + i * 7 % 8}px;--x:${(i % 2 ? 1 : -1) * (20 + i * 13 % 50)}px"></i>`).join('')}</div>` : ''; },
  draw() {
    if (G.state !== 'newyear') return; const w = NY.now, B = $('nybox'), s = NY.s; $('nyh').innerHTML = `<i>NEW YEAR ${w.y}</i>黄昏の正月`; $('nyt').innerHTML = w.st === 'on' ? `<small>終わりまで</small><b class="num">${NY.left()}</b>` : w.st === 'pre' ? `<small>始まりまで</small><b class="num">${NY.left()}</b>` : ''; $('newyear').className = `scr sub panel nv-${this.v}`; B.style.setProperty('--sg', seigaiha('rgba(255,196,96,.2)'));
    B.innerHTML = this[this.v](w, s); if (this.v === 'top') this.mount();
  },
  mount() { const h = $('nybox').querySelector('.nyfig'); if (h) h.innerHTML = Skin.lazy(ITEM.kn_shishi); },
  top(w, s) {
    const on = w.st === 'on', o = s.om[w.d], L = Array.from({ length: on ? w.d : 0 }, (_, i) => i + 1).filter(k => !s.got.includes(k)).length, own = NYSKINS.filter(k => Skin.has(k.id)).length;
    const T = [['fuku', NYART.fuku, '新春大抽選会', !on ? '1日1回無料。1等は1億 G' : s.fu[w.d] ? `今日は「${FUKU[s.fu[w.d][0]].n}」` : '1日1回無料。1等は1億 G！', on && !s.fu[w.d]], ['go', NYART.torii, '初詣', !on ? '元日の0時から' : s.pray.length ? '参拝ずみ。何度でもどうぞ' : `はじめての参拝で ${yen(NYPRAY)}`, on && !s.pray.length], ['kuji', NYART.mikuji, 'おみくじ', !on ? '1日1回' : o ? `今日は「${KUJI[o[0]].n}」` : '今日の分を引けます', on && !o], ['tama', NYART.bag('#e02a20', 0, '玉'), 'お年玉', !on ? '10日間、毎日ひと袋' : L ? `${L}袋、開けられます` : w.d < NYD.days ? '次の袋は、日付が変わったら' : 'ぜんぶ開けました', !!L], ['skin', '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 14Q32 2 54 14L58 34Q54 54 32 60Q10 54 6 34Z" fill="#d8201a"/><path d="M10 14Q4 4 14 6L22 12ZM54 14Q60 4 50 6L42 12Z" fill="#ff5a3c"/><path d="M12 24Q20 16 29 24M52 24Q44 16 35 24" fill="none" stroke="url(#nyG)" stroke-width="5" stroke-linecap="round"/><circle cx="21" cy="29" r="6" fill="#fff6d0"/><circle cx="43" cy="29" r="6" fill="#fff6d0"/><circle cx="22" cy="30" r="2.800" fill="#14100e"/><circle cx="42" cy="30" r="2.800" fill="#14100e"/><path d="M26 36Q32 31 38 36L36 41H28Z" fill="url(#nyG)"/><path d="M13 43Q32 50 51 43Q48 54 32 57Q16 54 13 43Z" fill="#14100e"/><path d="M16 45H48V49H16ZM20 52H44V54H20Z" fill="url(#nyG)"/></svg>', '正月限定スキン', on ? `${NYSKINS.length}着　${own}着を持っています` : '3着のガチャ', on && !own]];
    return `<div class="nyhero">${NYART.scene()}<div class="nyfig"></div><h3><span>謹</span><span>賀</span><span>新</span><span>年</span></h3><p class="nyto"><b>${w.y}</b>${etoOf(w.y)}年</p>${NYART.shimenawa}<i class="nysd a"></i><i class="nysd b"></i><i class="nysd c"></i></div><div class="nytiles">${T.map(([a, i, t, q, hot]) => `<button data-ny="${a}" class="${hot ? 'hot' : ''}" ${on || a === 'go' ? '' : 'disabled'}><span class="nyi">${i}</span><span><b>${t}</b><small>${q}</small></span>${hot ? '<em>!</em>' : ''}</button>`).join('')}<p>${on ? '街と神社の飾りも、この10日間だけです。夜は花火が上がります。' : w.st === 'pre' ? `正月まで、あと ${NY.left()}。街の飾りつけは、もう始まっています。` : '来年の正月に、また会いましょう。'}</p></div>${this.flakes()}`;
  },
  // おみくじ：箱を振る、棒が出る、紙が開く
  kuji(w, s) {
    const q = s.om[this.d]; if (q && !this.busy) { const past = Object.keys(s.om).map(Number).sort((a, b) => a - b), k = KUJI[q[0]]; return `<div class="nykr">${Kuji.paper(this.d, q)}<aside><h3>${k.n}</h3><p class="num nyg">+${yen(k.g)}</p><p>${q[2] ? '神社に結びました。悪い運は、木が引き受けてくれます。' : q[0] === 5 ? `神社の「結び所」に結ぶと、厄落としに ${yen(NYTIE)} もらえます。` : q[0] === 0 ? '今年いちばんの運です。持ち帰っても、結んでもかまいません。' : '次は、日付が変わったら引けます。'}</p>${past.length > 1 ? `<nav aria-label="これまでのおみくじ">${past.map(d => `<button data-ny="day:${d}" aria-pressed="${d === this.d}">1/${d}<small>${KUJI[s.om[d][0]].n}</small></button>`).join('')}</nav>` : ''}${q[0] === 5 && !q[2] && Roam.on ? '<button class="go" data-ny="tie">結び所へ行く</button>' : ''}<button data-ny="${this.back0 ? 'x' : 'top'}">${this.back0 ? '街へ戻る' : '戻る'}</button></aside></div>${q[0] === 0 ? this.flakes(26) : ''}`; }
    return `<div class="nyks"><div class="nyray" aria-hidden="true"></div><button class="nybx" data-ny="shake" aria-label="おみくじの箱を振る"><i class="nyst"><u></u></i>${NYART.mikuji}</button><p class="nykp"><b>${this.sh ? 'もっと振る' : '箱を振ってください'}</b><span>${[0, 1, 2].map(i => `<i class="${i < this.sh ? 'on' : ''}"></i>`).join('')}</span></p></div>${this.flakes(10)}`;
  },
  shake() {
    if (this.busy || NY.s.om[NY.now.d]) return; const b = $('nybox').querySelector('.nybx'); this.sh++; b.classList.remove('sk'); void b.offsetWidth; b.classList.add('sk'); Sound.play('kujibako', { vol: .8, rate: 1 + this.sh * .06 }); $('nybox').querySelectorAll('.nykp i').forEach((e, i) => e.classList.toggle('on', i < this.sh)); $('nybox').querySelector('.nykp b').textContent = this.sh < 3 ? 'もっと振る' : '……出ました'; if (this.sh < 3) return; this.busy = 1; this.d = NY.now.d; const q = Kuji.draw(); if (!q) { this.busy = 0; return this.show('top'); } const go = () => { this.busy = 0; if (G.state !== 'newyear' || this.v !== 'kuji') return; this.draw(); $('nybox').querySelector('.nypap').classList.add('open'); Sound.play('kami', { vol: .8 }); Sound.play(q[0] === 0 ? 'grand' : q[0] < 4 ? 'rare' : 'lowbell', { vol: .7, delay: .35 }); Sound.play('coin', { vol: .6, delay: .9 }); };
    if (!G.opt.fxs) return go(); this.T = setTimeout(() => { b.classList.add('out'); b.querySelector('u').innerHTML = nyTate(kanN(q[1])); Sound.play('woodhit', { vol: .7 }); this.T = setTimeout(go, 1150); }, 420);
  },
  tama(w, s) { return `<div class="nytm"><h3>毎日ひと袋。開け忘れた日の分も、期間のうちは開けられます</h3><div class="nybags">${OTOSHI.map((o, i) => { const d = i + 1, got = s.got.includes(d), ok = d <= w.d; return `<button data-ny="bag:${d}" class="${got ? 'got' : ok ? 'ok' : 'no'}" ${ok ? '' : 'disabled'} aria-label="1月${d}日 ${ok ? CAST[o[0]].name : 'まだ開けられません'}"><span>${NYART.bag(o[2], o[3], kanN(d))}</span><b>${ok ? CAST[o[0]].name : `1/${d}`}</b><small class="num">${got ? yen(o[1]) : ok ? '開ける' : 'まだ'}</small></button>`; }).join('')}</div></div>${this.flakes(10)}`; },
  bag(w, s) { const o = OTOSHI[this.d - 1], c = CAST[o[0]]; return `<div class="nyop"><div class="nyopb" style="--c:${o[2]}">${NYART.bag(o[2], o[3], kanN(this.d))}<span class="nybill" aria-hidden="true"><i></i><i></i><i></i></span></div><div class="nylet"><img src="${Folk.portrait(o[0], 'smile')}" alt=""><div><small>${c.org}</small><h3>${c.name}より</h3><p>${o[4]}</p><strong class="num">+${yen(o[1])}${o[5] ? `　欠片 +${o[5]}` : ''}</strong></div></div><button class="go" data-ny="tama">ありがとう</button></div>${this.flakes(20)}`; },
  ema() { const r = seeded(Clock.day()), L = [...EMA].map(e => [r(), e]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(e => e[1]), k = NY.s.wish; return `<div class="nyem"><h3>絵馬掛け</h3><div>${k >= 0 ? `<article class="me"><b>${WISH[k][0]}</b><small>${Card.mine().n}</small></article>` : ''}${L.map(([n, t], i) => `<article style="--r:${((i * 37) % 7 - 3) * .6}deg"><b>${t}</b><small>${n}</small></article>`).join('')}</div><p><button data-ny="x">街へ戻る</button></p></div>`; },
  // 元日の幕あけ
  first(w) { return `<div class="nyfst">${NYART.scene()}<div class="nycur l"></div><div class="nycur r"></div><h3><span>謹</span><span>賀</span><span>新</span><span>年</span></h3><p><b class="num">${w.y}</b>${etoOf(w.y)}年　あけましておめでとうございます</p><div class="nybt"><button class="go" data-ny="go">初詣へ行く</button><button data-ny="top">正月のお知らせを見る</button><button data-ny="x">あとで</button></div>${NYART.knot}</div>${this.flakes(30)}`; },
  click(e) {
    const b = e.target.closest('[data-ny]'); if (!b || b.disabled || this.busy) return; const [a, x] = b.dataset.ny.split(':'); if (a === 'shake') return this.shake(); if (a === 'x') return this.leave(); if (a === 'top') { Sound.ui('uiBack'); return this.show('top'); } if (a === 'go') return this.guide('jinja'); if (a === 'tie') return this.guide('jinja'); if (!NY.on) return Sound.play('dry', { vol: .5 });
    if (a === 'skin') { Market.tab = 'skny'; Sound.ui('uiGo'); return Home.gacha(); } if (a === 'day') { this.d = +x; Sound.ui('uiTab'); return this.draw(); }
    if (a === 'bag') return this.take(+x);
    Sound.ui('uiGo'); this.show(a);
  },
  // 額が大きいので、開ける直前に公開元の時刻を取り直す（login.js と同じ）。時計を進めて先の分を取られないように
  async sure() { if (this.busy) return false; this.busy = 1; const ok = await Login.fix(); this.busy = 0; if (G.state !== 'newyear') return false; if (!ok) { G.feed('時刻を確認できませんでした。通信できる所で、もう一度お試しください'); this.draw(); const h = $('nybox').querySelector('.nytm h3, .fkm'); if (h) h.textContent = '時刻を確認できませんでした。通信できる所で、もう一度押してください。'; Sound.play('dry', { vol: .5 }); } return ok; },
  async take(d) {
    if (!NY.s.got.includes(d) && !await this.sure()) return; if (!NY.on || d > NY.now.d) return this.show('top');
    this.d = d; const n = Otoshi.open(d); this.show('bag'); if (n) { $('nybox').querySelector('.nyop').classList.add('new'); Sound.play('kami', { vol: .8 }); Sound.play('rare', { vol: .7, delay: .5 }); Sound.play('coin', { vol: .8, delay: .75 }); } else Sound.ui('uiTap');
  },
  leave() { Home.street = false; Roam.on ? Roam.back() : Home.home(); },
  guide(id) { const p = PLACES.find(q => q.id === id); if (!Roam.on) return Home.home(); if (Hall.on || Range.on || Base.on || Race.on || Roam.job) { this.leave(); return G.feed(Roam.job ? '依頼が終わったら、地図で「黄昏神社」をさがしてください' : '街へ出たら、地図で「黄昏神社」をさがしてください'); } Home.street = false; Guide.go(p); },
  back() { if (this.busy) return true; if (this.v !== 'top' && !this.back0 && this.v !== 'first') { Sound.ui('uiBack'); this.show(this.v === 'bag' ? 'tama' : 'top'); return true; } if (this.v === 'bag') { this.show('tama'); return true; } return false; },
  // LINK≡ のホームの旗
  flag() {
    let e = $('nyban'); const w = NY.now, on = w.st !== 'off' && !Link.mid; if (!e) { e = document.createElement('button'); e.id = 'nyban'; $('lkclock').after(e); e.onclick = () => this.open(); } e.hidden = !on; if (!on) return; const n = NY.todo(), k = `${w.st}${w.d}${n}`; if (e.dataset.k !== k) { e.dataset.k = k; e.style.setProperty('--sg', seigaiha('rgba(255,196,96,.26)', 30)); e.innerHTML = `${NYART.scene()}<i class="nysh" aria-hidden="true"></i><b>黄昏の正月</b><small></small>${NYART.knot}${n ? `<em class="num">${n}</em>` : ''}`; } e.querySelector('small').textContent = w.st === 'on' ? `あと ${NY.left()}` : `開幕まで ${NY.left()}`; e.setAttribute('aria-label', `黄昏の正月 ${n ? `受け取れるもの${n}件` : ''}`);
  },
};
const NYPRAY = 10000, NYTIE = 5000;

// ---- 参拝。体を動かして、二礼二拍手一礼 ----
const Pray = {
  on: false, t: 0, W: null,
  can() { return Roam.on && G.state === 'play' && !Roam.locked() && !Talk.on && !G.rider && !G.fading; },
  start() {
    if (this.on || !this.can()) return Sound.play('dry', { vol: .5 }); const P = G.player, S = SHRINE; this.on = true; this.t = 0; this.st = 0; this.W = null; this.done = null; P.p.set(S.x, S.y, 57.92); P.v.set(0, 0, 0); P.yaw = Math.PI; P.pitch = 0; P.crT = P.crouch = 0; G.body.reset(0); G.go('talk'); $('talk').hidden = true; document.body.classList.add('nypr'); const e = $('nypray'); e.hidden = false; e.className = ''; e.innerHTML = '<p id="nyps"></p><div id="nypw"></div><button id="nypx" data-w="skip">とばす</button>'; G.body.cine = I => this.pose(I); this.say('五円玉を、賽銭箱へ'); Sound.play('swap', { vol: .3 });
  },
  say(t, s) { const e = $('nyps'); if (e) { e.innerHTML = t ? `<b>${t}</b>${s ? `<small>${s}</small>` : ''}` : ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } },
  // 時刻と出来事。秒
  CUE: [[.55, () => { Sound.play('coin', { vol: .7 }); Sound.play('woodhit', { vol: .5, delay: .3 }); }], [1.5, () => { Pray.say('鈴を鳴らす'); City.bellT = 1.7; Sound.play('suzu', { vol: .9 }); }], [3.2, () => Pray.say('二礼')], [5.2, () => Pray.say('二拍手')], [5.55, () => Pray.clap()], [6.2, () => Pray.clap()], [6.9, () => Pray.ask()]],
  clap() { Sound.play('kashiwade', { vol: 1, rev: .4 }); if (G.opt.fxs) { const e = $('nypray'); e.classList.remove('fl'); void e.offsetWidth; e.classList.add('fl'); } },
  ask() { this.say('願いごとを、ひとつ'); $('nypx').hidden = true; $('nypw').innerHTML = WISH.map((w, i) => `<button data-w="${i}">${w[0]}</button>`).join(''); this.hold = 1; },
  pick(i) {
    if (this.W !== null) return; this.W = i; this.hold = 0; $('nypw').innerHTML = ''; this.say('一礼'); Sound.ui('uiTap'); this.t = 7; const s = NY.s, d = NY.now.d; let g = 0; if (NY.on) { s.wish = i; if (!s.pray.length) { g = NYPRAY; Hunter.earn(g); Life.stat('hatsu'); } if (!s.pray.includes(d)) s.pray.push(d); } Life.stat('sanpai'); Hunter.save(); this.g = g;
  },
  pose(I) {
    const t = this.t, B = (a, l = .95) => { const u = (t - a) / l; return u > 0 && u < 1 ? Math.min(1, Math.sin(u * Math.PI) * 1.35) : 0; }; I.lw = I.rw = 1; I.lh.set(.3, -.16, .06); I.rh.set(-.3, -.16, .06); I.gu = 0; let b = 0;
    if (t < 1.4) { const k = smooth(.1, .55, t) * (1 - smooth(.7, 1.2, t)); I.rh.set(lerp(-.3, -.12, k), lerp(-.16, .3, k), lerp(.06, .5, k)); } else if (t < 3) { const k = smooth(1.4, 1.7, t) * (1 - smooth(2.7, 3, t)), s = Math.sin(t * 16) * .05 * k; I.lh.set(lerp(.3, .05, k), lerp(-.16, .5, k) + s, lerp(.06, .42, k)); I.rh.set(lerp(-.3, -.05, k), lerp(-.16, .36, k) + s, lerp(.06, .42, k)); }
    else if (t < 5.2) b = Math.max(B(3.2), B(4.2)); else if (t < 7.15) { const k = smooth(5.2, 5.45, t) * (1 - (this.W !== null ? smooth(7, 7.15, t) : 0)), o = a => { const u = Math.abs(t - a); return u < .2 ? u / .2 : 1; }, w = t < 6.4 ? Math.min(o(5.55), o(6.2)) * .16 : 0; I.lh.set(lerp(.3, .028 + w, k), lerp(-.16, .3, k), lerp(.06, .3, k)); I.rh.set(lerp(-.3, -.028 - w, k), lerp(-.16, .3, k), lerp(.06, .3, k)); if (t > 6.4) I.hx = .28 * smooth(6.4, 6.8, t); } else b = B(7.3, 1.2);
    I.cx = b * 1.05; I.hx += b * .35; I.py = -b * .03; I.px = 0;
  },
  tick(dt) {
    if (!this.on) return; if (G.state !== 'talk') return this.stop(); const was = this.t; if (!(this.hold && this.t >= 6.95)) this.t += dt; if (this.W === null) { for (const [a, f] of this.CUE) if (was < a && this.t >= a) f(); } else { if (was < 8.7 && this.t >= 8.7) { const w = WISH[this.W]; this.say(`「${w[2]}」`, this.g ? `初詣のご利益　+${yen(this.g)}` : ''); Sound.play('suzu', { vol: .5, rate: .8 }); if (this.g) { Sound.play('rare', { vol: .7, delay: .3 }); Sound.play('coin', { vol: .7, delay: .6 }); } $('nypx').hidden = false; $('nypx').textContent = '社をあとにする'; } }
    // 視点：斜め後ろから寄り、手を合わせるときは横顔へ
    const S = SHRINE, C = G.camera, t = this.t, k = t < 5.2 ? 0 : 1, tall = C.aspect < 1 ? 1.35 : 1, a = lerp(.42, 2.25, k) + Math.sin(t * .2) * .03, R = lerp(6.2 - smooth(0, 4.5, t) * .9, 2.5, k) * tall, y = lerp(1.15, 1.75, k), q = this.cq ||= new V3(); C.position.set(S.x + Math.sin(a) * R, S.y + y, 57.92 - Math.cos(a) * R); q.set(S.x - .1 * k, S.y + lerp(1.75, 1.5, k), lerp(59, 57.98, k)); C.lookAt(q); C.fov = lerp(52, 42, k); C.updateProjectionMatrix(); C.updateMatrixWorld(); G.body.root.visible = true;
  },
  click(e) { const b = e.target.closest('[data-w]'); if (!b) return; if (b.dataset.w === 'skip') { if (this.W === null) { this.t = 6.9; this.CUE.at(-1)[1](); return; } return this.stop(1); } this.pick(+b.dataset.w); },
  stop(play) { if (!this.on) return; this.on = false; this.hold = 0; G.body.cine = null; $('nypray').hidden = true; $('talk').hidden = false; document.body.classList.remove('nypr'); G.cd = undefined; if (G.state === 'talk' || play) { G.player.p.set(SHRINE.x, SHRINE.y, 57.75); G.player.yaw = Math.PI; G.play(); } },
};

// ---- 巫女 ----
CAST.inori = { name: 'イノリ', org: '黄昏神社　巫女', bio: '夕暮れの社をひとりで守る巫女。願いごとは全部覚えているが、だれの願いかは絶対に言わない。', col: '#ff6a4a', v: 1.12, look: { f: 1, top: 0xfaf6f0, inn: 0xd2331f, pants: 0xc42a1a, skirt: 0xc42a1a, hair: 0x1c1420, tip: 0x3a2430, hs: 'long', eye: 'soft', iris: ['#5a1410', '#ff7a4a'], skin: 0xffe6d8 }, at: Object.fromEntries(['dawn', 'noon', 'dusk', 'night'].map(p => [p, [SHRINE.x + 7, 43.72, -Math.PI / 2, '黄昏神社', 'idle', .16]])) };
{
  const kuji = ['おみくじを引く', null, { do: () => Talk.end(() => NYUI.open('kuji')), tag: 'おみくじ', if: () => NY.on }], tama = ['お年玉のことを聞く', 'tama', { if: () => NY.on }];
  TALK.inori = { start: [[() => !MET('inori') && NY.on, 'ny'], [() => !MET('inori'), 'first'], [() => NY.on, 'hubny'], [null, 'hub']], nodes: {
    ny: { t: ['smile|あけましておめでとうございます。ようこそ、黄昏神社へ。', 'イノリと申します。ここは、日が沈むあいだだけ願いを聞く神さまのお社です。……お正月は、一日じゅう聞いてくださいます。'], ch: [kuji, ['作法を教えてくれ', 'how'], ['どんな神さまなんだ', 'god'], tama] },
    first: { t: ['smile|ようこそ、黄昏神社へ。巫女のイノリと申します。', 'ここは、日が沈むあいだだけ願いを聞く神さまのお社です。'], ch: [['作法を教えてくれ', 'how'], ['どんな神さまなんだ', 'god'], ['お参りしてくる', null]] },
    hubny: { r: [['smile|甘酒は、鳥居を入って右の屋台です。温かいうちにどうぞ。'], ['夜になると、花火が上がります。参道から見るのが、いちばんきれいです。'], ['絵馬は、どなたのものか聞かないでくださいね。……字で、だいたいわかりますけれど。']], ch: [kuji, ['作法を教えてくれ', 'how'], tama, ['また来る', null]] },
    hub: { r: [['お参りですか。鈴は、少し強めに鳴らしてください。神さま、うたた寝をなさるので。'], ['smile|今日の夕暮れは、長めだそうです。'], ['狛犬の口が、片方だけ開いているでしょう。あれは、あくびです。']], ch: [['作法を教えてくれ', 'how'], ['どんな神さまなんだ', 'god'], ['おみくじはあるか', 'none', { if: () => !NY.on }], ['また来る', null]] },
    none: { t: ['おみくじは、お正月の十日間だけです。', 'smile|一年じゅう占っていると、当たるほうが飽きてしまうので。'], ch: [['わかった', 'hub']] },
    how: { t: ['お賽銭を入れて、鈴を鳴らし、二礼、二拍手。願いごとをひとつ。最後に、一礼です。', 'smile|手水舎で手を清めてからだと、もっとよいです。冷たいですよ。'], ch: [['やってみる', null], ['ほかの話を', null, { do: () => NY.on ? 'hubny' : 'hub' }]] },
    god: { t: ['昔、この街で夕暮れが一度だけ終わらなかった日がありました。その日に道を照らしたのが、ここの神さまだと言われています。', 'ご利益は「帰り道」。どこへ行っても、ちゃんと帰れるようにしてくださいます。'], ch: [['いい神さまだ', null, { do: () => NY.on ? 'hubny' : 'hub' }]] },
    tama: { t: ['街の方々が、一日ひと袋ずつ預けていかれます。端末の「黄昏の正月」から受け取れますよ。', 'smile|中身は、存じません。……厚みは、存じております。'], ch: [['見てみる', null, { do: () => Talk.end(() => NYUI.open('tama')) }], ['ほかの話を', 'hubny']] },
  } };
}
MSGS.push({ id: 'nyin', from: 'inori', if: () => NY.on, t: ['あけましておめでとうございます。旧市街の黄昏神社です。', 'smile|初詣、おみくじ、甘酒のご用意があります。お気をつけて、お越しください。'], g: ['map', 'old', '旧市街を見る'] });
FEATS.push({ id: 'nyhatsu', g: 'town', r: 2, name: '初詣', text: '正月に、黄昏神社へ参拝する', k: 'hatsu', n: 1 }, { id: 'nydai', g: 'town', r: 3, name: '大吉', text: 'おみくじで大吉を引く', k: 'daikichi', n: 1 }, { id: 'nykyo', g: 'town', r: 2, name: '厄落とし', text: '凶のおみくじを、結び所に結ぶ', k: 'yaku', n: 1, s: 1 }, { id: 'nytama', g: 'town', r: 3, name: 'お年玉長者', text: 'お年玉を10袋あける', k: 'otoshi', n: 10 }, { id: 'nysan', g: 'town', r: 2, name: 'お百度', text: '黄昏神社に30回参拝する', k: 'sanpai', n: 30 });

{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  Object.assign(Roam.DO, {
    jpray: () => Pray.start(), jmikuji: () => NY.on ? NYUI.open('kuji') : G.feed('おみくじは、正月の10日間だけです'), jema: () => NY.on ? NYUI.open('ema') : G.feed(`「${pick(EMA)[1]}」`),
    jtemizu: () => { Sound.play('drip', { vol: .8 }); Sound.play('drip', { vol: .6, delay: .35 }); G.feed('手と口を清めた。水が冷たい'); G.player.hp = G.maxHp; },
    jama: () => { Sound.play('heal', { vol: .6 }); G.player.hp = G.maxHp; G.feed('甘酒をもらった。体が温まる'); },
    jtie: () => { const s = NY.s, k = Object.keys(s.om).filter(d => !s.om[d][2]).sort((a, b) => (s.om[b][0] === 5) - (s.om[a][0] === 5))[0]; if (!k) { Sound.play('dry', { vol: .4 }); return G.feed(NY.on ? '結ぶおみくじを持っていない' : '結ばれたおみくじが、風に鳴っている'); } s.om[k][2] = 1; Sound.play('kami', { vol: .7 }); if (s.om[k][0] === 5) { Hunter.earn(NYTIE); Life.stat('yaku'); G.banner('厄落とし', `+${yen(NYTIE)}`); Sound.play('suzu', { vol: .6 }); Sound.play('coin', { vol: .6, delay: .3 }); } else G.feed(`「${KUJI[s.om[k][0]].n}」のおみくじを結んだ`); Hunter.save(); },
  });
  FACI.kami = 'M7 3h10v18l-2-1.500L13 21l-2-1.500L9 21l-2-1.500zM10 7h4M12 7v8M10 11h4'; for (const [a, i] of [['jpray', 'torii'], ['jmikuji', 'kami'], ['jema', 'kami'], ['jtie', 'kami'], ['jtemizu', 'cup'], ['jama', 'cup']]) Roam.ACT[a] = FACI[i];
  wrap(Shop, 'init', g => {
    g(); $('newyear').onclick = e => NYUI.click(e); $('nypray').onclick = e => Pray.click(e);
  });
  wrap(Sound, 'make', function (g) {
    g();
    this.gen('suzu', 2.2, () => { const N = Array.from({ length: 26 }, (_, i) => [i * .055 + Math.random() * .03, 2600 + Math.random() * 1500, .5 + Math.random() * .5]); return t => N.reduce((a, [w, f, g]) => { const q = t - w; return q < 0 ? a : a + (Math.sin(q * f * 6.283) + Math.sin(q * f * 1.51 * 6.283) * .5) * Math.exp(-q * 11) * g; }, 0) * .16 * Math.exp(-Math.max(0, t - 1.4) * 3); });
    this.gen('kashiwade', .5, () => { let l = 0, m = 0; return t => { const n = Math.random() * 2 - 1; l += .5 * (n - l); m += .08 * (n - m); return Math.tanh(((l - m) * Math.exp(-t * 60) * 3.2 + (l - m) * Math.exp(-t * 13) * .3 + Math.sin(t * 5600) * Math.exp(-t * 90) * .4)) * .9; }; }, 2);
    this.gen('kujibako', .5, () => { const N = Array.from({ length: 9 }, () => [Math.random() * .3, 900 + Math.random() * 1400]); return t => N.reduce((a, [w, f]) => { const q = t - w; return q < 0 ? a : a + Math.sin(q * f * 6.283) * Math.exp(-q * 70); }, 0) * .34; }, 3);
    this.gen('kami', .55, () => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .55 * (n - l); return (n - l) * (.35 * Math.sin(Math.min(1, t / .45) * Math.PI) * (.6 + .4 * Math.sin(t * 90)) + .5 * Math.exp(-Math.abs(t - .3) * 60)); }; }, 2);
    this.gen('hanabi', 2.4, sr => { let l = 0, p = 0, m = 0; return t => { const n = Math.random() * 2 - 1; l += .09 * (n - l); m += .5 * (n - m); p += 6.283 * (42 + 70 * Math.exp(-t * 9)) / sr; return Math.tanh(Math.sin(p) * Math.exp(-t * 4.5) * 1.1 + l * Math.exp(-t * 3) * 1.8) * .8 + (Math.random() < .012 ? (n - m) * .5 : 0) * Math.exp(-Math.abs(t - .9) * 2.4); }; }, 2);
  });
  // ガチャ「迎春」の飾り。期間が終わったら、札ごと消える
  wrap(Market, 'draw', g => { if (Market.tab === 'skny' && !NY.on) Market.tab = 'sklim'; const r = g(), b = $('bans').querySelector('.skny'); if (b) b.insertAdjacentHTML('beforeend', NYART.knot); return r; });
  wrap(Market, 'skinUp', (g, b) => { const r = g(b); if (Market.tab === 'skny') { const e = $('show').querySelector('.sks'); e.classList.add('skn'); e.style.setProperty('--sg', seigaiha('rgba(255,206,110,.3)', 54)); e.insertAdjacentHTML('afterbegin', `<div class="skd" aria-hidden="true"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><circle cx="112" cy="138" r="100" fill="url(#nyS)"/>${NYART.cloud(20, 70, 1.1)}${NYART.cloud(292, 216, 1.2)}${NYART.cloud(300, 44, .8)}${NYART.fan(46, 268, 1.15, -18)}${NYART.fan(188, 282, .8, 8)}${[[24, 196, 1.5], [54, 172, 1], [376, 178, 1.3], [348, 276, 1.6], [318, 262, .9], [14, 120, .9]].map(([x, y, s], i) => NYART.ume(x, y, s, i % 2 ? '#ffd0d4' : '#fff')).join('')}</svg>${NYART.shimenawa}<i class="nysd a"></i><i class="nysd b"></i><i class="nysd c"></i></div>${NYUI.flakes(14)}`); } return r; });
  wrap(Home, 'back', g => { if (G.state === 'newyear' && NYUI.back()) return; return g(); });
  wrap(Link, 'draw', g => { g(); if (G.state === 'home') NYUI.flag(); });
  wrap(G, 'tick', (g, dt) => { g(dt); if (Pray.on) Pray.tick(dt); });
  wrap(Matsuri, 'build', g => { g(); const a = Matsuri.ama; if (a) SPOTS.push(Matsuri.spot = { id: 'jama', x: a.x, y: 0, z: a.z, label: '甘酒をもらう', act: 'jama', r: 1.7 }); });
  wrap(Matsuri, 'clear', g => { g(); const i = SPOTS.indexOf(Matsuri.spot); if (i >= 0) SPOTS.splice(i, 1); });
  // 1秒ごと：残り時間の書きかえ、元日の幕あけ、日付が変わったときの知らせ
  let T = 0; wrap(City, 'tickPlaces', (g, dt, p) => {
    g(dt, p); if ((T += dt) < 1) return; T = 0; if (!Hunter.s || !NY.on || Toshi.hold || G.state !== 'play' || !Roam.on || !$('how').hidden || G.fading || Hunter.packed?.() && !Hunter.s.how) return; const s = NY.s, d = NY.now.d, calm = G.safe && !Roam.fight && !Roam.locked() && !Talk.on && !G.rider && !Race.on && !Hall.on && !Range.on && !Coop.place && !City.here && Hunter.s.how;
    if (!s.seen && calm) { s.seen = 1; Hunter.s.nyd = d; Hunter.save(); Home.street = true; G.go('newyear'); NYUI.show('first'); Sound.play('suzu', { vol: .7 }); Sound.play('grand', { vol: .8, delay: .5 }); return; } if (s.seen && Hunter.s.nyd !== d) { Hunter.s.nyd = d; Link.note('news', `${CAST[OTOSHI[d - 1][0]].name}からお年玉`, '「黄昏の正月」を開くと受け取れます', { k: 'ny', one: 1 }); }
  });
  wrap(Link, 'follow', (g, q) => { if (q?.k === 'ny') { q.r = 1; return NYUI.open('top'); } return g(q); });
  setInterval(() => { if (document.hidden) return; if (G.state === 'home') NYUI.flag(); if (G.state === 'newyear') { const e = $('nyt').querySelector('b'); if (e) e.textContent = NY.left(); if (NYUI.v === 'top' && NYUI.st !== NY.now.st + NY.now.d) NYUI.draw(); NYUI.st = NY.now.st + NY.now.d; } }, 1000);
}
