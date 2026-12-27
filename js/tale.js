// 旧払暁市の物語「異常なし」：全4章。毎日「異常なし」とだけ書かれた日誌を追って、スラムから侵入禁止区域の奥まで進む
// 日誌を書いているのが誰か（正体、人数、所属、目的、組織との関係、人かどうか）は、どれも決めていない。頁や会話を足すときも、答えは書かずに、食い違いと気配だけを残す
// 進み具合は Life.s.flags に入る。tale: いまの段（1から）、tl_*: 段の中の印、tl_end: 最後の頁に何を書いたか（1〜3）
const TALEFOE = [{ name: '集金役のツチダ', geo: 3, hp: 2000, burst: 5, dmg: 1.15 }];
const TPHONE = { x: 706.9, z: 101 }, TGATE = { x: 1049, z: 16 };
// 段。talk: 話す相手、at: 調べる場所（全部で次へ）、job: 戦い（from は、負けたあとにもう一度受ける相手か場所）、out: スラムへ出るまで
const TALES = [
  { no: '第一の頁', name: '皿の下の日誌', lines: '食堂の、誰も座らなかった席に、紙が一枚。', pay: 1200, steps: [
    { talk: 'okuma', goal: '食堂のオクマと話す' }, { talk: 'mimi', goal: '情報屋ミミに紙を見せる' }, { at: ['phone'], goal: '夜の二時、公衆電話を取る' },
    { job: { kind: 'sweep', at: TPHONE, lv: 4, hard: 3, title: '電話を取った者', text: '煤羽組の一団が、同じ紙を握って電話を囲んでいる。全員倒す。' }, from: 'phone', cry: ['煤羽組が来た', '全員が、同じ紙を握っている'], goal: '公衆電話で待ち伏せを片づける' }] },
  { no: '第二の頁', name: '糸の端', lines: '日誌に出てくる場所を、赤い糸で結ぶ。', pay: 1600, steps: [
    { talk: 'ito', goal: '廃墟の探索者イトを探す' }, { at: ['s1', 's2', 's3'], goal: '廃墟の3か所に糸を結ぶ' }, { talk: 'ito', goal: 'イトに糸のことを伝える' },
    { job: { kind: 'hold', at: { x: 930, z: 25 }, lv: 5, hard: 4, title: '結び目を押さえる', text: '無縁の者たちが、糸をほどきに来る。結び目を25秒押さえる。' }, from: 'ito', goal: 'イトの糸を守る' }] },
  { no: '第三の頁', name: '置いていく荷', lines: '見ているうちは、なくならない。', pay: 2400, steps: [
    { talk: 'kata', goal: '運び屋カタギリと話す（夕方から朝）' }, { at: ['gate'], goal: '第一門の前に荷を置く' },
    { job: { kind: 'bounty', at: { x: 1030, z: 25 }, foe: TALEFOE[0], lv: 7, hard: 4, title: '受け取りを見た者', text: '白釘会の集金役が、荷の行き先を見た者を黙らせに来る。' }, from: 'kata', cry: ['白釘会が来た', '集金の日では、ない'], goal: '第一門の前で集金役を倒す' }] },
  { no: '第四の頁', name: '在室', lines: '門の向こうで、最後の一行が空いている。', pay: 5000, steps: [
    { talk: 'mimi', goal: 'ミミに門の向こうのことを聞く' }, { at: ['gauge', 'reg', 'rec'], goal: '禁止区域の記録を3つ読む' }, { at: ['desk'], goal: '縦穴のそばの、灯った部屋へ' }, { out: 1, goal: '緑の灯りの出口から外へ' },
    { job: { kind: 'hunt', at: { x: 712, z: 100 }, marks: ['bomber', 'shade', 'heavy'], lv: 9, hard: 5, title: '三つの組', text: '三つの組が、日誌を取り上げに来た。組頭の3人を倒す。' }, from: 'sabina', cry: ['三つの組が、待っている', '同じ方を向いて、立っている'], goal: '三つの組の頭を倒す' },
    { talk: 'okuma', goal: '食堂のオクマに会う' }] },
];
const TSTEP = TALES.flatMap((c, i) => c.steps.map(s => ({ ...s, ch: i })));
// 調べる場所。over: もとからある調べ物に重ねて、いまの段の間だけ入れ替える。label は関数でもよい
const TSPOT = {
  phone: { ...TPHONE, r: 1.8, label: () => Tale.call ? '……' : Tale.job('phone') ? '受話器を取る（戦い）' : Tale.has('phone') && !Tale.night() ? '公衆電話を調べる' : '受話器を取る' },
  s1: { x: 910, z: -77, label: '糸を結ぶ' }, s2: { x: 961, z: -6, label: '糸を結ぶ' }, s3: { x: 964, z: 101, label: '糸を結ぶ' },
  gate: { ...TGATE, r: 2.2, label: () => Tale.box === 'gone' ? '残された紙を拾う' : '荷を置く' },
  gauge: { over: 'f_lore_bunker', label: '「在室」の計器を読む' }, reg: { over: 'f_lore_desk', label: '受付の新しい行を読む' }, rec: { over: 'f_lore_fac', label: '運転記録の続きを読む' },
  desk: { over: 'f_lore_desk2', label: '開いた日誌を読む' }, pump: { over: 'f_lore_pump', label: '今日の頁を読む' },
};
Object.assign(FSFX, {
  // 公衆電話の呼び出し音
  tring: [1.5, () => t => (t < 1.1 ? 1 : Math.exp(-(t - 1.1) * 14)) * Math.sign(Math.sin(t * 6.283 * 21)) * (Math.sin(t * 6.283 * 1180) * .16 + Math.sin(t * 6.283 * 1510) * .12) * Math.min(1, t * 60)],
  // 受話器の向こうの息
  tbreath: [2.2, () => { let a = 0, b = 0; return t => { a += .3 * (fNz() - a); b += .05 * (a - b); return (a - b) * .5 * Math.sin(Math.min(1, t / 2.2) * Math.PI) ** 2; }; }, 2],
});
const TPEN = { 1: '名前を書く', 2: '空けておく' }, TKAN = n => '〇一二三四五六七八九'[n] || String(n);
// ---- 日誌の頁 ----
// day: 見出しの日のずれ、t: 本文、foot: 読んだあとのひとりごと、ch: 選べること [文, 選んだあと]
const TPAGE = {
  p1: () => ({ i: 'tl_p1', t: ['異常なし。', `来訪者、${Tale.men()}名。`, '門をくぐり、食堂に入る。', '紙は、主人が渡す。'], foot: '今日の日付だ。インクは、とうに乾いている。' }),
  p2: () => ({ i: 'tl_p2', t: [`${Life.clock()}　応答あり。`, '話さず。切らず。良し。', '息の数、ふたつ。記入は、ひとつとする。', '異常なし。'], foot: '受話器を置いてから、まだ十秒も経っていない。' }),
  p3: () => ({ i: 'tl_p3', t: ['測る者、二名。', '一名は、毎日来る。', `もう一名は、これまでに${Life.n('kills').toLocaleString()}名を倒している。`, '二名とも、まだ真ん中を見ていない。', '異常なし。'], foot: '結び目に、いつのまにか挟んであった。数は、合っている。' }),
  p4: () => ({ i: 'tl_p4', t: ['受領。', '一つ多い。返す。', `返却物、${G.gun.cur.name}の薬莢、一。`, '次からは、落とさないこと。', '異常なし。'], foot: '紙の間で、薬莢が鳴った。まだ、温かい。' }),
  p5: () => ({ head: '来庁者の記録', t: ['氏名：記入なし　　用件：返却', '氏名：　　　　　　用件：閲覧'], foot: '二行目は、今日の日付だ。氏名の欄だけが空いている。ペン先が、まだ濡れている。', ch: [[TPEN[1], () => { Life.set('tl_name', 1); G.muse('書いた名前の下に、同じ名前の薄い跡があった。書く前から。'); }], [TPEN[2], () => { Life.set('tl_name', 2); G.muse('欄の端に、小さく「結構」とある。さっきは、なかった。'); }]] }),
  p6: () => ({ i: 'tl_p6', head: '第七の運転記録', t: ['保全対象、変化あり。', '保全対象、変化あり。', '（このあと、三頁が破り取られている）', '保全対象、変化なし。', 'そう書くことに、決めた。'], foot: '最後の一行だけ、別の字だ。……別の字に、見える。' }),
  p7: () => ({ t: [`来訪者、${Tale.men()}名。氏名、${Life.s.flags.tl_name === 1 ? '記入あり' : '記入なし'}。`, '電話に出る。糸を結ぶ。荷を置く。', '湯のみを、ひとつ足す。', '<u></u>'], foot: '最後の一行が空いている。ペンは、こちらへ向けて置いてある。', ch: [['「異常なし」と書く', () => Tale.close(1)], ['見たままを書く', () => Tale.close(2)], ['書かずに閉じる', () => Tale.close(3)]] }),
  p8: () => ({ i: 'tl_p8', ...[{ day: -1, t: ['異常なし。'], foot: 'きのうの頁だ。きのうは、まだあの部屋に入っていない。……自分の字だ。' }, { t: ['<s>見たままに書いた、あの文。</s>', '異常なし。'], foot: '消した線は二本。一本めと二本めで、引いた向きが違う。' }, { t: ['本日、記入なし。', '閉じた者、一名。', '異常なし。'], foot: '日誌は、たしかに閉じた。では、これは。' }][clamp((Life.s.flags.tl_end || 1) - 1, 0, 2)] }),
  // 物語のあと、ポンプ室で毎日読める頁。前に読んでからの数を書く
  day: () => { const f = Life.s.flags, k = Life.n('kills') - (f.tl_k ?? Life.n('kills')); return { t: [`来訪者、${Tale.men()}名。`, k > 0 ? `前の頁から、${k.toLocaleString()}名を倒す。` : '前の頁から、誰も倒していない。', ['食堂の三つめの席、空席。', '二時の電話、応答なし。', '糸、ほどけず。', '荷、一つ。数は合う。', '出口の灯り、交換済み。', '湯のみ、三つ。'][Life.s.day % 6], '異常なし。'], foot: ['きのうまでは、なかった頁だ。', '紙だけが、いつも新しい。', '窓のない部屋で、頁の端がめくれている。'][Life.s.day % 3], end: () => { f.tl_k = Life.n('kills'); Hunter.save(); } }; },
};
{ const f = (name, text) => ({ name, tag: '異常なし', text }); Object.assign(INFO, {
  tl_p1: f('皿の下の日誌', '誰も座らなかった席に置かれた、今日の日付の頁。食堂に入ることも、主人が紙を渡すことも、先に書いてあった。'), tl_p2: f('電話の頁', '二時の電話を取った直後に、返却口へ落ちた頁。「息の数、ふたつ。記入は、ひとつとする」。'), tl_p3: f('結び目の頁', '糸の結び目に挟まれていた頁。倒した人数が、正しく書いてあった。'), tl_p4: f('受領の頁', '目を離した間に、箱は消えた。残っていたのは紙と、自分の銃の薬莢がひとつ。'), tl_p6: f('破られた三頁', '第七の運転記録は「変化あり」のあと三頁が破られ、「変化なし。そう書くことに、決めた」で終わる。誰が決めたのかは、書かれていない。'), tl_p8: f('最後の一行', '灯った部屋の日誌に、ひと晩だけ関わった。それでも頁は続いている。書いた者について、確かなことはひとつもない。'),
}); }

const Tale = {
  call: null, box: null, after: null, wT: 12, stT: 6, on: false,
  get f() { return Life.s.flags; }, get n() { return this.f.tale | 0; }, get step() { return this.n > 0 ? TSTEP[this.n - 1] : null; }, get done() { return this.n > TSTEP.length; },
  // いま話すべき相手か。i を渡すと、その段だけを調べる
  at(k, i) { const s = this.step; return !!s && s.talk === k && (i === undefined || this.n - 1 === i); },
  has(id) { return !!this.step?.at?.includes(id) && !this.f['tl_' + id]; },
  // 負けたあと、もう一度戦いを始められる相手か場所か
  job(k) { const s = this.step; return !!s?.job && s.from === k && !Roam.job; },
  men() { return TKAN(1 + (Buddy.out ? 1 : 0) + (Coop.on ? Coop.here.length : 0)); },
  night() { const m = Life.s.min; return m >= 120 && m < 240; },
  // 同じ部屋に入っている間は、時計も依頼も部屋を作った人のもの
  guest() { if (!Duo.guest) return false; G.banner('いまは進められない', '「異常なし」の戦いと電話は、自分の街で'); Sound.play('dry', { vol: .5 }); return true; },

  // ---- 進める ----
  begin() { this.f.tale = 1; TALES[0].steps[0] && this.pin(); this.card(TALES[0]); Hunter.save(); },
  next() {
    const was = this.step; if (!was) return; this.f.tale = this.n + 1; Roam.pin = null; this.box = null; const s = this.step; if (!s) { this.end(); return; }
    if (s.ch !== was.ch) G.later(3.6, () => this.card(TALES[s.ch])); if (s.job && !was.talk) G.later(1.6, () => { if (this.job(s.from)) this.fight(1); }); this.pin(); Hunter.save();
  },
  end() { Life.gain(200); this.f.tl_k = Life.n('kills'); Life.check(); this.card({ no: '異常なし', name: '……と、思う', lines: '日誌は続いている。地下のポンプ室に、今日の頁がある。' }); Link.note('database', '物語「異常なし」を終えた', '地下のポンプ室で、毎日の頁が読める', { one: 1, k: 'tale' }); Hunter.save(); },
  card(c) { const e = $('chap'); e.innerHTML = `<i class="tl">NOTHING TO REPORT</i><small>${c.no}</small><b>${c.name}</b><p>${c.lines}</p>`; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); Sound.play('fodd', { vol: .6, rev: .8 }); clearTimeout(Saga.cT); Saga.cT = setTimeout(() => { e.hidden = true; }, 4600); },
  // 目印。禁止区域では電波がなく、目印も出ない
  where() {
    const s = this.step; if (!s) return null; const k = s.talk || (s.job && CAST[s.from] ? s.from : null); if (k) { const a = Folk.where(k) || Object.values(CAST[k].at).find(Boolean); return a && { x: a[0], z: a[1], name: CAST[k].name }; }
    if (s.job) return { ...TPHONE, name: '公衆電話' }; const id = s.at?.find(id => this.has(id)), q = id && this.spot(id); return q ? { x: q.x, z: q.z, name: { phone: '公衆電話', gate: '第一門の前' }[id] || (id[0] === 's' ? '糸を結ぶ所' : '記録') } : null;
  },
  pin() { if (Roam.on && !Roam.job) Roam.pin = this.where(); },
  goal() { const s = this.step; if (!s || !Fz.key || Roam.job || Duo.out || Heat.on || Base.on || Race.on || Hall.on || Range.on) return ''; if (this.call) return 'そのまま、切らずに待つ'; if (this.box === 'set') return '荷に背を向けて待つ'; if (this.box === 'gone') return '残された紙を拾う'; if (Roam.pin) return ''; const n = s.at?.length || 0; return s.goal + (n > 1 ? `　${s.at.filter(id => this.f['tl_' + id]).length}/${n}` : ''); },

  // ---- 戦い ----
  fight(auto) {
    const s = this.step; if (!s?.job || Roam.job || Duo.out) return; if (this.guest()) return; if (Heat.on || Roam.locked() || G.state !== 'play') { if (!auto) G.feed('いまは始められない'); return; }
    const q = s.job, j = Roam.make(q.kind, DISTRICTS.find(d => d.id === 'fugyo'), false, { at: { x: q.at.x, z: q.at.z }, foe: q.foe, title: q.title, text: q.text, lv: q.lv, hard: q.hard, pay: TALES[s.ch].pay }); if (!j) return; j.tale = this.n; if (q.marks) j.marks = q.marks; Roam.take(j); if (Roam.job === j && s.cry) G.later(1.4, () => { if (Roam.job === j) G.banner(...s.cry); });
  },
  won(n) { if (this.n !== n || !this.step?.job) return; this.next(); if (n === 8) G.later(5, () => G.muse('糸の端に、荷札が結んである。運び屋カタギリの印だ。')); },

  // ---- 頁を読む ----
  read(id, then) {
    const p = this.pg = TPAGE[id](), no = 4015 + Life.s.day + (p.day || 0); this.then = then; if (p.i) Life.learn(p.i); G.rider?.leave?.(); const L = p.ch || [['しまう']];
    $('tale').innerHTML = `<article class="tp"><header><b>${p.head || '日誌'}</b><span>第${no.toLocaleString()}頁</span></header>${p.t.map((t, i) => `<p style="--i:${i}">${t}</p>`).join('')}<footer style="--i:${p.t.length + 1}">${p.foot}</footer><div class="tpb" style="--i:${p.t.length + 2}">${L.map((c, i) => `<button data-t="${i}" class="${L.length === 1 ? 'go' : ''}">${c[0]}</button>`).join('')}</div></article>`;
    $('tale').scrollTop = 0; G.go('tale'); Sound.play('flip', { vol: .8 }); this.shown = performance.now();
  },
  // 開いた直後の押しまちがいで閉じないように、少しだけ待つ
  shut(i) { if (G.state !== 'tale' || performance.now() - this.shown < 450) return; const p = this.pg, f = this.then; this.pg = this.then = null; Sound.ui('uiGo'); G.play(); p.ch?.[i]?.[1]?.(); p.end?.(); f?.(); },
  close(v) { this.f.tl_end = v; Sound.play('fodd', { vol: .7, rev: 1 }); G.muse(['書き終えると、湯のみの湯気が止まった。', '書いている間、頁の裏から、同じ速さで書く音がした。', '閉じた日誌が、さっきより薄い。'][v - 1]); },

  // ---- 調べる ----
  use(id) {
    if (this.job(id)) return this.fight(); if (id === 'pump') return this.read('day'); if (id === 'phone') return this.phone(); if (!this.has(id)) return; const mark = () => { this.f['tl_' + id] = 1; Hunter.save(); }, all = () => this.step.at.every(k => this.f['tl_' + k]);
    if (id[0] === 's') { mark(); Sound.play('swap', { vol: .5 }); const n = this.step.at.filter(k => this.f['tl_' + k]).length; G.banner(`糸を結んだ ${n}/3`, ''); if (n < 3) { G.muse(['', '石に、古い結び目の跡が何重にも残っている。', '糸が、ひとりでに張った。向こうの端を、誰かが持ったように。'][n]); this.pin(); return; } return this.read('p3', () => this.next()); }
    if (id === 'gate') { if (this.box === 'gone') { mark(); return this.read('p4', () => this.next()); } if (this.box) return; this.box = 'set'; this.bT = this.bL = 0; Sound.play('stamp', { vol: .5 }); Roam.pin = null; return G.muse('置いた。……背を向けて、待つ。'); }
    const then = () => { if (this.has(id)) mark(); if (all()) { this.next(); if (id !== 'desk') G.later(4.5, () => G.muse('記録は、どれも同じ場所で途切れる。縦穴のそばに、灯りのついた部屋がある。')); } };
    if (id === 'gauge') { G.banner('在室', ''); G.muse('針が、二を指した。しばらくして三に触れ、二へ戻る。'); Sound.play('fodd', { vol: .5, rev: 1 }); return then(); }
    this.read({ reg: 'p5', rec: 'p6', desk: 'p7' }[id], then);
  },
  // 二時の電話。二十秒、離れずに聞く
  phone() {
    if (this.call) return; if (!this.has('phone')) { Sound.play('dry', { vol: .4 }); return G.muse(this.done ? '受話器は冷たい。……置いたあとも、少しだけ重い。' : '受話器は冷たい。線は、どこにもつながっていない。'); } if (this.guest()) return;
    if (!this.night()) { Sound.play('dry', { vol: .4 }); if (Roam.job) return G.feed('いまの仕事を終えてから'); return Offer.ask({ title: '夜の二時まで待つ', text: 'この電話が鳴るのは、夜の二時だけ', no: 'やめる', yes: '待つ', f: y => { if (!y || Duo.guest || Roam.locked()) return; G.fade(() => { Life.pass((121 - Life.s.min + 1440) % 1440, true); Env.set(Life.look(), null, true); Folk.shift(true); }); } }); }
    this.call = { t: 0, i: 0 }; Sound.play('swap', { vol: .5 });
  },
  CALL: [[.4, '何も言わずに、受話器を耳にあてる。', null], [5, '息の音がする。ひとつ。', 'tbreath'], [10, 'もうひとつ。……自分の息が、遅れて聞こえているのか。', 'tbreath'], [15, '紙をめくる音。ペンが、短く走った。', 'flip']],
  // 物語の場所を使えるか、もとからある調べ物を隠すか
  live(id) { return id === 'phone' ? !Roam.job && !this.call : id === 'pump' ? this.done : this.has(id) && !(id === 'gate' && this.box === 'set') && !Roam.job; },
  hides(s) { return s.act === 'ftale' ? !this.live(s.k) : !!this.cov?.[s.id] && this.live(this.cov[s.id]); },
  // 物語の場所の前では、近くの人に話しかけるより先に、その場所を調べる
  reach(P) { return !!this.cov && SPOTS.some(s => s.act === 'ftale' && (s.k !== 'phone' || this.has('phone') || this.job('phone')) && Math.hypot(s.x - P.x, s.z - P.z) < s.r + .4 && Math.abs(s.y - P.y) < 1.4 && this.live(s.k)); },
  spot(id) { this.put(); return SPOTS.find(s => s.act === 'ftale' && s.k === id); },
  put() { if (this.cov) return; this.cov = {}; const L = []; for (const k in TSPOT) { const q = TSPOT[k], o = q.over ? SPOTS.find(s => s.id === q.over) : q; if (!o) continue; if (q.over) this.cov[q.over] = k; const s = { id: 'tale_' + k, k, x: o.x, y: o.y || 0, z: o.z, r: o.r || 1.8, act: 'ftale' }; Object.defineProperty(s, 'label', { get: typeof q.label === 'function' ? q.label : () => q.label }); L.push(s); } SPOTS.push(...L); },

  // ---- 物の形 ----
  props() {
    if (this.P) return this.P; const M = Toon.mat({}, { key: 'umb' }), mk = f => { const b = new Builder(), g = new THREE.Group(); f((x, y, z, w, h, d, c, r = .015) => b.add('m', rbox(w, h, d, r), xf(x, y, z), c)); const m = new THREE.Mesh(b.geometry('m', 1), M); m.castShadow = true; g.add(m); g.visible = false; G.scene.add(g); return g; };
    const phone = mk(A => { A(0, 1, -.24, .84, 2, .06, 0x2e3a3c); for (const s of [-1, 1]) A(s * .41, 1.42, 0, .05, 1.16, .5, 0x3a4a4a); A(0, 2.05, -.02, .94, .14, .6, 0x8a2a20); A(0, .5, -.08, .16, 1, .16, 0x262c2e); A(0, 1.32, -.1, .46, .62, .2, 0x4a8a72); A(.07, 1.44, .01, .22, .12, .03, 0x101614); A(.07, 1.24, .01, .2, .2, .03, 0xc8d0c8); A(.07, 1.06, .01, .16, .07, .04, 0x14181a); A(-.16, 1.32, .05, .08, .4, .1, 0x14181a, .03); A(-.16, 1.48, .08, .1, .1, .12, 0x14181a, .03); A(-.16, 1.16, .08, .1, .1, .12, 0x14181a, .03); }), l = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .06), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3) })); l.position.set(0, 1.95, .2); phone.add(l); phone.position.set(TPHONE.x - 1, 0, TPHONE.z); phone.rotation.y = Math.PI / 2;
    const box = mk(A => { A(0, .27, 0, .72, .54, .54, 0x6a5a48, .02); A(0, .27, 0, .74, .06, .56, 0x2a2622, .01); A(0, .545, 0, .1, .02, .55, 0x2a2622, .005); }), page = new THREE.Mesh(new THREE.PlaneGeometry(.3, .42).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.2, 1.05) })); page.visible = false; G.scene.add(page);
    // 調べる場所の印。白く光る輪と紙片
    const marks = [0, 1, 2].map(() => { const g = new THREE.Group(), c = new THREE.Color(2.1, 1.9, 1.5), p = new THREE.Mesh(new THREE.PlaneGeometry(.2, .28), new THREE.MeshBasicMaterial({ color: c, side: 2 })), r = new THREE.Mesh(new THREE.RingGeometry(.34, .42, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false })); r.position.y = .07; g.add(p, r); g.visible = false; G.scene.add(g); return g; });
    return this.P = { phone, box, page, marks };
  },
  // 都市の中でだけ、物と印を出す
  show(P) {
    const k = Fz.key, near = q => Math.hypot(q.x - P.x, q.z - P.z) < 80, q = this.P; if (!k) { if (q) { q.phone.visible = q.box.visible = q.page.visible = false; for (const m of q.marks) m.visible = false; } return; }
    const p = this.props(); p.phone.visible = k === 'f_slum' && near(TPHONE); if (p.phone.visible && !this.sol) this.sol = World.solid(TPHONE.x - 1.3, 0, TPHONE.z - .44, TPHONE.x - .7, 2.1, TPHONE.z + .44, 'metal');
    const g = this.has('gate') || this.box; p.box.visible = this.box === 'set'; p.page.visible = this.box === 'gone'; if (g) { p.box.position.set(TGATE.x, 0, TGATE.z); p.page.position.set(TGATE.x, .04, TGATE.z); }
    const L = !Roam.job && this.step?.at ? this.step.at.filter(id => this.live(id) && !(id === 'phone' && !this.night())) : []; p.marks.forEach((m, i) => { const s = L[i] && this.spot(L[i]); m.visible = !!s && near(s) && Math.abs(s.y - P.y) < 5; if (m.visible) { m.position.set(s.x, s.y, s.z); m.children[0].position.y = 1.15 + Math.sin(G.time * 2.2) * .06; m.children[0].rotation.y = G.time * 1.4; } });
  },

  // ---- 毎フレーム ----
  tick(dt) {
    this.put(); const P = G.player.p, k = Fz.key, s = this.step; this.show(P); if (this.after && G.state === 'play') { const f = this.after; this.after = null; return f(); } if (!k) { this.call = this.box = null; return; }
    if (!this.n) { if (k === 'f_slum' && G.safe && !Roam.job && !Roam.fight && !Duo.out && !Offer.cur && !City.here && (this.wT -= dt) < 0) this.begin(); return; } if (!s) return;
    if (this.call) { const c = this.call; if (Roam.fight || Math.hypot(P.x - TPHONE.x, P.z - TPHONE.z) > 2.6 || !this.has('phone')) { this.call = null; $('prog').hidden = true; G.feed('受話器を置いた'); return; } c.t += dt; const q = this.CALL[c.i]; if (q && c.t > q[0]) { c.i++; G.muse(q[1]); if (q[2]) Sound.play(q[2], { vol: .9 }); } $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${clamp(c.t / 20, 0, 1)})`; if (c.t > 20) { this.call = null; $('prog').hidden = true; this.f.tl_phone = 1; this.read('p2', () => this.next()); } return; }
    // 二時の呼び出し音
    if (this.has('phone') && this.night() && !Roam.job && (this.rT = (this.rT || 0) - dt) < 0) { this.rT = 3.4; if (Math.hypot(P.x - TPHONE.x, P.z - TPHONE.z) < 70) Sound.play('tring', { vol: .7, pos: { x: TPHONE.x, y: 1.4, z: TPHONE.z }, ref: 9, rev: .4 }); }
    // 荷は、見ているうちはなくならない
    if (this.box === 'set') { const M = G.camera.matrixWorld.elements, x = TGATE.x - M[12], z = TGATE.z - M[14], l = Math.hypot(x, z) || 1, f = Math.hypot(M[8], M[10]) || 1, c = -(x * M[8] + z * M[10]) / l / f, D = Math.hypot(P.x - TGATE.x, P.z - TGATE.z); if (D > 70 || Roam.job) { this.box = null; this.pin(); G.feed('荷から離れすぎた。もう一度、置きなおそう'); } else if (c < .25) { this.bL = 0; if ((this.bT += dt) > 5) { this.box = 'gone'; Sound.play('fclank', { vol: .7, pos: { x: TGATE.x, y: .4, z: TGATE.z }, ref: 8, rev: .8 }); G.muse('……音がした。'); } } else if ((this.bL += dt) > 7) { this.bL = -9; G.muse('まだ、ある。見ているうちは、なくならない。'); } return; }
    if (s.out) { if (k === 'f_slum') return this.next(); if (k === 'f_seal' && Math.hypot(G.player.v.x, G.player.v.z) > 2 && (this.stT -= dt) < 0) { this.stT = rand(6, 11); const y = G.player.yaw, at = { x: P.x + Math.sin(y) * 8, y: P.y, z: P.z + Math.cos(y) * 8 }; [0, .42, .84].forEach((d, i) => Sound.play('step', { vol: .8 - i * .2, rate: .84, delay: d, pos: at, ref: 9, rev: .9 })); } }
  },

  // ---- 依頼の「物語」の一覧 ----
  posters() {
    const n = this.n, cur = this.step?.ch ?? (n ? TALES.length : 0), stuck = Link.mid || (Roam.on && Arena.shut); return TALES.map((c, i) => {
      const open = n > 0 && i <= cur, done = n > 0 && i < cur, s = open && !done ? this.step : null, a = s && this.where(), hot = s && Roam.job?.tale; const say = !Life.n('v_fugyo') ? 'sad|旧払暁市の中で始まる話だそうです。私の声は、たぶん届きません。' : !open ? 'sad|前の頁が見つかるまで、続きは読めません。' : done ? '「異常なし」……何度読んでも、落ち着かない言葉ですね。' : 'sad|向こうでは無線が切れます。行く前に、弾と回復を。';
      return `<article class="poster saga tale ${open ? '' : 'lock'} ${s ? 'next' : ''}" data-say="${say}"><div class="pic">${open ? `<b class="tq">異常<br>なし</b>` : '<b>？</b>'}<em>旧払暁市　${c.no}</em>${done ? '<i class="done">完了</i>' : ''}</div><h3>${open ? c.name : '続きの頁'}</h3><p>${open ? c.lines : n || i ? 'ひとつ前の頁を終えると読めます。' : '旧払暁市のスラムに入ると始まります。'}</p><p class="goal">${s ? s.goal : ''}</p><div class="pay num">${open && !done ? yen(c.pay) : ''}</div>${done ? '<button class="go" disabled>読み終えた</button>' : !open ? '<button class="go" disabled>未発見</button>' : hot ? '<button class="go" disabled>受注中</button>' : `<button class="go" data-sg="tale" ${a && !stuck && !Roam.job ? '' : 'disabled'}>${a ? '目印をつける' : '門の向こう'}</button>`}</article>`;
    }).join('');
  },
  press() { if (Link.deny()) return; Home.street = false; if (!Roam.on) Roam.start(); else Roam.back(); this.pin(); if (Roam.pin) G.banner(`日誌の続き　${Roam.pin.name}`, Fz.key ? '画面に印をつけた。印は少しずれる' : '旧払暁市の中。封鎖門から歩いて入る'); },
  init() {
    $('tale').onclick = e => { const b = e.target.closest('[data-t]'); if (b) this.shut(+b.dataset.t); };
    addEventListener('keydown', e => { if (G.state !== 'tale') return; const n = this.pg?.ch?.length || 1, d = /^Digit([1-9])$/.exec(e.code); if (d && +d[1] <= n) this.shut(d[1] - 1); else if (['Escape', 'KeyE'].includes(e.code)) { if (n === 1 && !e.repeat) this.shut(0); } else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
  },
};
Tale.init();
FEATS.push({ id: 'tale', g: 'town', r: 3, name: '異常なし', text: '旧払暁市の日誌を、最後の頁まで追う', f: () => Tale.done ? 1 : 0, n: 1 });
MSGS.push({ id: 's_tale', from: 'minato', if: () => Life.n('v_fugyo') && !Life.s.flags.tale, t: ['旧払暁市から届いた古い記録を整理していたら、同じ言葉ばかり出てきました。「異常なし」。', 'sad|封鎖された翌日から、毎日です。日付が、先週まであります。', 'スラムの食堂で、似た紙を見た人がいるそうです。……気をつけて。'], g: ['request', 'saga', '物語を見る'] });

// ---- ほかのしくみとのつなぎ ----
Roam.DO.ftale = s => Tale.use(s.k); Roam.ACT.ftale = 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3';
{ const f = Fz.hidden; Fz.hidden = function (s) { return Tale.hides(s) || f.call(this, s); }; }
{ const f = Folk.near; Folk.near = function (P) { return Tale.reach(P) ? null : f.call(this, P); }; }
{ const f = Saga.tick; Saga.tick = function (dt) { f.call(this, dt); Tale.tick(dt); }; }
{ const f = Saga.posters, p = Saga.press; Saga.posters = function () { return f.call(this) + Tale.posters(); }; Saga.press = function (v) { v === 'tale' ? Tale.press() : p.call(this, v); }; }
{ const f = Roam.goal; Roam.goal = function () { return Tale.goal() || f.call(this); }; }
// 戦いの勝ち負け。仲間が続けている間に自分だけ抜けたときは、進めない
{ const f = Roam.done; Roam.done = function () { const j = this.job, n = j && !j.mir && !Duo.out && j.tale; f.call(this); if (n) Tale.won(n); }; }
{ const f = Roam.fail; Roam.fail = function (t) { const j = this.job, n = j && !j.mir && j.tale; f.call(this, t); if (n) { const k = Tale.step?.from; if (k) G.banner(t, k === 'phone' ? '公衆電話の受話器から、もう一度挑める' : `${CAST[k].name}に話しかければ、もう一度挑める`); } }; }

// ---- 会話。いまの段の相手に話しかけたときだけ、先に出る ----
{
  const add = (k, i, id, nodes, if0) => { TALK[k].start.unshift([() => Tale.at(k, i) && (!if0 || if0()), id]); Object.assign(TALK[k].nodes, nodes); }, next = () => Tale.next(), go = { do: () => { Tale.after = () => Tale.fight(); }, tag: '物語' }, late = ['準備をしてから', null], read = (id, f = next) => ({ do: () => { Tale.after = () => Tale.read(id, f); }, tag: '物語' }), retry = (k, id, node) => { TALK[k].start.unshift([() => Tale.job(k), id]); TALK[k].nodes[id] = node; };
  add('okuma', 0, 'tl0', { tl0: { t: ['おう、ちょうどいい。これ、あんたのだろ。', 'さっきの客が、代金のかわりに置いてった。皿の下に、紙が一枚。', 'sad|おかしいのは、そこじゃねえ。窓から三つめの席だ。今日は、誰も座らせてねえんだよ。'], ch: [['見せてくれ', null, read('p1')]] } });
  add('mimi', 1, 'tl1', {
    tl1: { t: ['紙？　見せて。……わ、これ、知ってる。字じゃなくて、紙のほう。', '封鎖局の日誌用紙。綴じ穴が四つあるの。もう十一年、刷ってないはず。', '裏に番号があるね。水場のそばの公衆電話。……毎晩二時に鳴る、あれ。', 'shut|いつもは誰かが取るの。ゆうべはね、誰も取らなかった。初めて。まるで、席を空けたみたいに。'], ch: [['取ってみる', 'tl1b'], ['誰が席を空けた', 'tl1c']] },
    tl1c: { t: ['sad|……それ、わたしが聞きたい。'], ch: [['取ってみる', 'tl1b']] }, tl1b: { do: next, t: ['夜の二時だよ。切れるまで、切らないで。', 'わたしも聞いてる。……ううん。聞いてるだけ。'], i: 'f_phone', ch: [['行ってくる', null]] },
  });
  add('ito', 4, 'tl4', {
    tl4: { t: ['その紙。綴じ穴、四つですね。……同じ物を、一枚持っています。', 'sad|自分の歩数が書いてありました。誰にも言っていない数が。', '日誌に出てくる場所を、糸で結んでいるんです。あと三か所。ひとりだと、端が足りなくて。'], ch: [['手伝おう', 'tl4b']] },
    tl4b: { do: next, t: ['smile|助かります。この糸の端を、三か所に結んでください。', '払暁プラザの正面、陥没の縁、東駅の入口。結び目は、固く。……ほどかれるので。'], ch: [['ほどかれる？', 'tl4c'], ['行ってくる', null]] }, tl4c: { t: ['shut|毎朝、結びなおしています。'], ch: [['固く結ぶ', null]] },
  });
  add('ito', 6, 'tl6', {
    tl6: { do: next, t: ['surprise|結べたんですね。……待って。三本とも、同じ所で交わります。', '第七保全施設の真ん中。でも図面だと、そこは廊下です。部屋は、ありません。', 'sad|それに、糸が二十五歩ぶん余りました。建物の中に、建物より長い所がある。'], ch: [['誰か来る', 'tl6b']] },
    tl6b: { t: ['無縁の人たちです。いつもなら席を立つ人たちが、今日は走ってくる。', 'angry|ほどくつもりです。大通りの結び目を、二十五秒だけ押さえてください。その間に写しを取ります。'], ch: [['任せろ', null, go], late] },
  });
  retry('ito', 'tl6b', TALK.ito.nodes.tl6b);
  add('kata', 8, 'tl8', {
    tl8: { t: ['……その荷札。どこで拾った。', '俺が置いた荷のだ。先月、第一門の前に。札が戻ってきたのは、初めてだ。', 'shut|今夜も、ひとつある。次の注文に書いてあった。「今度は、別の者に置かせろ」。'], ch: [['別の者とは', 'tl8b'], ['引き受ける', 'tl8c']] },
    tl8b: { t: ['名前はなかった。「食堂の、三つめの席の者」だ。'], ch: [['……引き受ける', 'tl8c']] },
    tl8c: { do: next, t: ['第一門の前に置いたら、背を向けろ。見ているうちは、なくならない。', '振り返るのは、音がしてからだ。……軽いだろう。中身は聞くな。知らん。'], ch: [['わかった', null]] },
  });
  retry('kata', 'tl8r', { t: ['白釘のツチダが、まだ門の前にいる。荷の行き先を見た者を、捜しているそうだ。'], ch: [['片をつける', null, go], late] });
  add('mimi', 11, 'tl11x', { tl11x: { t: ['その紙の番号、ぜんぶ門の向こうだね。', 'sad|でも、いまのままだと通用口で止まるよ。封鎖局の合い言葉がいるの。まず、そこから。'], ch: [['合い言葉のことを', 'seal', { do: () => fHas() === 3 ? 'three' : 'seal' }], ['ほかの話を', 'hub']] } }, () => !F('f_key'));
  add('mimi', 11, 'tl11', {
    tl11: { t: ['sad|……来ると思ってた。ゆうべから、三番の線が静かなの。息が、しない。', 'かわりに、三つの組に紙が届いたって。同じ日に、同じ紙。', '書いてあったのは、一行だけ。「日誌は、閉じる者に渡す」。'], ch: [['門の向こうへ行く', 'tl11b']] },
    tl11b: { do: next, t: ['地下壕の計器と、旧市庁の受付と、第七の運転記録。紙に残ってた番号は、その三つ。', '読んだら、緑の灯りへ。……寄り道、しないでね。', 'sad|帰ってきたら、足音を数えさせて。'], ch: [['ひとつずつ、数えてくれ', null]] },
  }, () => F('f_key'));
  retry('sabina', 'tl15', { t: ['angry|あんた、門の向こうから何を持って出てきたの。三つの組が、同じ方を向いて立ってる。十一年で、初めてよ。', '狙いは日誌。……持ってないって言っても、信じないでしょうね。'], ch: [['片をつける', null, go], late] });
  add('okuma', 16, 'tl16', { tl16: { t: ['smile|生きてたか。座れ。窓から三つめ、空いてるぞ。', '組の連中も来てるが、今日はみんな静かだ。何しに集まったのか、誰も覚えてねえとよ。', 'sad|……で、まただ。皿の下に。今度は、あんたが戸を開ける前からあった。'], ch: [['見せてくれ', null, read('p8')]] } });
}
