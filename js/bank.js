// 銀行：口座（預金、出金、利息、ランク）、友達への送金「タソペイ」、街の銀行とATM、ブラック会員の地下金庫
// お金の置き場所は2つ。手持ち（Hunter.s.money、上限 WALLET）と、口座（Hunter.s.bank.bal）。店、ガチャ、改造は手持ちから払い、送金と金庫の品は口座から払う
// 上限を超えた分は、Hunter.save と Hunter.earn のたびに Bank.sweep が口座へ移すので、お金を増やす側は何も気にしなくてよい
const WALLET = 1000000, PAYSAY = ['ありがとう！', 'おごるよ', 'この前の分', 'がんばれ！', 'おめでとう！'];
// 口座ランク。need: 預金がここまで増えるとなれる、cap: 1日の利息の上限、off: 店の割引
const BRANK = [
  { name: 'レギュラー', en: 'REGULAR', need: 0, cap: 1000, off: 0, c: ['#2f7ac0', '#18305c', '#dff0ff'] }, { name: 'シルバー', en: 'SILVER', need: 100000, cap: 3000, off: .03, c: ['#d5dce6', '#77859a', '#121a28'] },
  { name: 'ゴールド', en: 'GOLD', need: 1000000, cap: 10000, off: .05, c: ['#ffdc7a', '#b5771a', '#2a1804'] }, { name: 'ブラック', en: 'BLACK', need: 10000000, cap: 30000, off: .1, c: ['#34323c', '#08070b', '#ffd98a'] },
];
const RATE = .01; // 1日の利息
const BKIND = { in: '預け入れ', out: '引き出し', over: '手持ちの上限をこえた分', int: '利息', send: '送金', recv: '受け取り', back: '送金の取り消し', buy: '地下金庫', fix: '送金の精算' };

const Bank = {
  tab: 'in', amt: 0, to: null, memo: '', ptab: 'send', ask: false, msg: '', bad: false,
  get s() { return Hunter.s.bank ||= this.fresh(); },
  // on: 口座がある、bal: 預金、top: 自分で貯めた預金の最高（ランクを決める）、net: 友達からもらった額 − 送った額、day: 最後に利息を付けた日、out: まだ届いていない送金、got: 受け取った送金の印
  // snt: 友達ごとの、送った額の合計、rcv: 友達ごとの、受け取った額の合計、owe: 精算でまだ引けていない額
  fresh() { return { on: 0, no: '', bal: 0, top: 0, net: 0, day: 0, log: [], out: [], got: [], snt: {}, rcv: {}, owe: 0 }; },
  load(o) {
    const s = this.fresh(), n = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 1e12) : 0, at = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 8e15) : 0, A = v => Array.isArray(v) ? v : []; if (!o || typeof o !== 'object') return s; s.on = o.on ? 1 : 0; s.no = /^\d{7}$/.test(o.no) ? o.no : ''; s.bal = n(o.bal); s.top = n(o.top); s.net = Number.isFinite(o.net) ? clamp(Math.trunc(o.net), -1e12, 1e12) : 0; s.day = n(o.day);
    s.log = A(o.log).slice(-60).filter(q => q && Object.hasOwn(BKIND, q.k)).map(q => ({ a: at(q.a), k: q.k, n: n(q.n), b: n(q.b), t: Card.text(q.t, 60), m: Card.text(q.m, 30) })); s.got = A(o.got).filter(q => typeof q === 'string' && q.length < 40).slice(-400);
    s.out = A(o.out).filter(q => q && Pals.okCode(q.c) && Pals.okId(q.i, 12) && n(q.n) > 0).slice(0, 30).map(q => ({ i: q.i, c: q.c, n: n(q.n), t: Card.text(q.t, 30), w: Card.text(q.w, 20), a: at(q.a), tx: q.tx ? 1 : 0, p: q.p === 2 ? 2 : q.p ? 1 : 0, k: q.k ? 1 : 0 })); s.owe = n(o.owe); for (const f of ['snt', 'rcv']) for (const c in o[f] || {}) if (Pals.okCode(c) && n(o[f][c])) s[f][c] = n(o[f][c]); if (s.on && !s.no) s.no = Net.id(7, '0123456789'); return s;
  },
  // ---- 口座 ----
  open() { const s = this.s; if (s.on) return; s.on = 1; s.no = Net.id(7, '0123456789'); s.day = Clock.day(); },
  log(k, n, t = '', m = '') {
    const s = this.s, L = s.log, q = L.at(-1), now = Date.now(); if (['over', 'fix'].includes(k) && q?.k === k && now - q.a < 6e5) Object.assign(q, { n: q.n + n, b: s.bal, a: now }); else L.push({ a: now, k, n, b: s.bal, t, m }); if (L.length > 60) L.shift(); this.rise();
  },
  // 友達からもらった分は、ランクに数えない（同じお金を回して全員がブラックになるのを防ぐ）
  own() { const s = this.s; return Math.max(0, s.bal - Math.max(0, s.net)); }, get rank() { const t = this.s.top; return BRANK.findLastIndex(r => t >= r.need); },
  rise() {
    const s = this.s, a = this.rank; s.top = Math.max(s.top, this.own()); const b = this.rank; if (b <= a) return; const r = BRANK[b]; setTimeout(() => { Link.note('atm', `${r.name}会員になりました`, b === 3 ? '銀行の地下金庫に入れます。店は10%引き' : `店が${r.off * 100}%引き。利息は1日 ${yen(r.cap)}まで`, { k: 'rank', go: 'rank', one: 1 }); Sound.play('rare', { vol: .6 }); Life.check(); }, 0);
  },
  // 手持ちの上限をこえた分を口座へ。口座がなければ作る
  sweep() {
    this.settle(); const h = Hunter.s, over = h.money - WALLET; if (!(over > 0)) return; const first = !this.s.on; this.open(); h.money = WALLET; this.s.bal += over; this.over = (this.over || 0) + over; this.log('over', over);
    clearTimeout(this.oT); this.oT = setTimeout(() => { const n = this.over; this.over = 0; Link.note('atm', `${yen(n)}を口座に入れました`, `${first ? '極光銀行に口座を作りました。' : ''}手持ちは ${yen(WALLET)}までです`, { k: 'over', go: 'log', one: 1 }); Hunter.save(); }, 1500);
  },
  // 1日1回、その日に初めて遊んだときの利息。日付は日本時間
  daily() {
    const s = this.s, d = Clock.day(); if (!s.on || d <= s.day) return; s.day = d; const n = this.interest(); if (n > 0) { s.bal += n; this.log('int', n); Link.note('atm', `利息 ${yen(n)}がつきました`, `${this.bonus ? '討伐者なので2倍。' : ''}預金 ${yen(s.bal)}`, { k: 'int', go: 'log', one: 1 }); } Hunter.save(); this.redraw();
  },
  // 預ける、引き出すで動かせる額
  room(k) { const h = Hunter.s; return k === 'in' ? h.money : k === 'out' ? Math.min(this.s.bal, WALLET - h.money) : Math.min(this.s.bal, WALLET); },
  move(k, n) {
    const h = Hunter.s, s = this.s; if (!s.on || !Number.isInteger(n) || n < 1 || n > this.room(k)) return false; const d = k === 'in' ? n : -n; h.money -= d; s.bal += d; this.log(k, n); Hunter.save(); Home.purse(); Sound.play('coin', { vol: .7 }); return true;
  },
  buy(id) { const g = VGOODS.find(g => g.id === id), s = this.s; if (!g || this.rank < 3 || g.no() || s.bal < g.price) return false; s.bal -= g.price; if (s.net > 0) s.net = Math.max(0, s.net - g.price); /* もらった分から先に使ったことにする */ g.give(); this.log('buy', g.price, g.name); Life.stat('buy'); Hunter.save(); Sound.play('grand', { vol: .6 }); return true; },

  // ---- 店の割引 ----
  // レイドの討伐者（raid.js）は、倒した週のあいだ、ランクの割引に上乗せして引かれ、利息と利息の上限が2倍になる
  get bonus() { return Raid.hunter ? RAIDPERK : null; }, get off() { return (this.s.on ? BRANK[this.rank].off : 0) + (this.bonus?.off || 0); },
  interest() { const k = this.bonus?.rate || 1; return Math.min(BRANK[this.rank].cap * k, Math.floor(this.s.bal * RATE * k)); },
  cut(n) { const f = this.off; return f && n ? Math.max(1, Math.ceil(n * (1 - f) - 1e-6)) : n; },
  deal(L) { return this.cut(1000) === 1000 ? L : L.map(w => w.price ? { ...w, price: this.cut(w.price), was: w.price } : w); },
  tag(w) { return w.was > w.price ? `<s>${w.was.toLocaleString()}</s> ` : ''; },

  // ---- 友達への送金。先に口座から引いて手元に残し、相手とつながったときに渡す。相手が閉じていれば通知サーバー（push.js）にも預ける（o.p は 1: 送っている途中、2: 預けた）。相手が保存できたと返すまで、同じ印で送り直す ----
  can(l) { return !!(l?.user && l.p); },
  send(c, n, t) {
    const f = Pals.of(c), s = this.s; if (!f || !s.on || !Number.isInteger(n) || n < 1 || n > this.room('send') || s.out.length >= 30) return false; const w = Pals.card(f).n, o = { i: Net.id(12), c, n, t: Card.text(t, 30), w, a: Date.now(), tx: 0, k: 1 }; s.bal -= n; s.net -= n; s.snt[c] = (s.snt[c] || 0) + n; s.out.push(o); this.log('send', n, w, o.t);
    if (!Hunter.save()) { s.out.pop(); s.log.pop(); s.bal += n; s.net += n; s.snt[c] -= n; return false; } Life.stat('paid'); this.flush(f); Push.soon(); return true;
  },
  flush(f) { const l = Pals.L.get(f.c), L = this.can(l) ? this.s.out.filter(o => o.c === f.c) : []; if (!L.length) return; for (const o of L) o.tx = 1; if (Hunter.save()) for (const o of L) netSend(l.pay, { i: o.i, n: o.n, t: o.t, k: o.k }, l.user); },
  beat() { for (const f of Pals.s.fr) this.flush(f); },
  // 受け取る。同じ印は2度数えず、保存できたときだけ返事をする
  recv(f, l, d) {
    if (!d || !Pals.okId(d.i, 12) || !Number.isInteger(d.n) || d.n < 1 || d.n > WALLET) return; const s = this.s, id = f.c + d.i, now = Date.now();
    if (!s.got.includes(id)) {
      l.pg = (l.pg || []).filter(t => now - t < 10000); if (l.pg.length > 40) return; l.pg.push(now); this.open(); const w = Pals.card(f).n, t = Card.text(d.t, 30); s.got.push(id); if (s.got.length > 400) s.got.shift(); s.bal += d.n; s.net += d.n; if (d.k) s.rcv[f.c] = (s.rcv[f.c] || 0) + d.n; this.log('recv', d.n, w, t);
      Link.note('taso', `${w}から ${yen(d.n)}`, t || '口座に入りました', { k: 'recv', go: 'log' }); Sound.play('coin', { vol: .5 });
    } if (Hunter.save()) netSend(l.pok, d.i, l.user); this.redraw();
  },
  acked(f, i) { const s = this.s, o = s.out.find(o => o.c === f.c && o.i === i); if (!o || !o.tx) return; s.out = s.out.filter(q => q !== o); Hunter.save(); this.note(f.c); if (G.state === 'taso') Link.say(`${o.w}に ${yen(o.n)}が届きました。`); this.redraw(); },
  // 取り消せるのは、まだ一度も送り出していない分だけ
  undo(i) { const s = this.s, o = s.out.find(o => o.i === i); if (!o || o.tx || o.p) return false; s.out = s.out.filter(q => q !== o); s.bal += o.n; s.net += o.n; if (o.k) s.snt[o.c] = Math.max(0, (s.snt[o.c] || 0) - o.n); this.log('back', o.n, o.w); Hunter.save(); return true; },
  // 預けた分は、サーバーにまだ残っているときだけ取り戻せる
  async cancel(i) {
    const o = this.s.out.find(o => o.i === i), f = o && Pals.of(o.c); if (o?.p && !o.tx && f) { if (o.p === 1 && Push.busy) return 'いま送っている途中です。少し待ってから試してください。'; const r = await Push.recall(f.k, f.c, i); if (r === null) return '通知サーバーにつながりませんでした。少し待ってから試してください。'; if (!r && o.p === 2) return 'もう相手に届いているので、取り消せません。'; if (!o.tx) o.p = 0; }
    return this.undo(i) ? '送金を取り消しました。' : 'もう送り出したので、取り消せません。';
  },
  unfriend(c) { for (const o of this.s.out.filter(o => o.c === c)) this.undo(o.i); this.s.out = this.s.out.filter(o => o.c !== c); },

  // ---- 送ったあとに古い控えを読み込むと、送ったお金が手元に戻って増えてしまう。それを見つけて引く ----
  // 送った合計（snt）が、届いた合計より少なければ、セーブが送金の前に戻っている。届いた合計は、この端末の控え（PAID。セーブの控えには入らず、読み込んでも消えない）と、相手が知らせてくる額（Pals.pres の rt）で確かめる
  PAID: 'tb.paid',
  paid() { try { const o = JSON.parse(localStorage.getItem(this.PAID)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } },
  // 届いた分だけを端末に残す。まだ届いていない分は、送金の前に戻しても増えない
  note(c) { const s = this.s, me = Pals.s.code, o = this.paid(), n = (s.snt[c] || 0) - s.out.filter(q => q.c === c && q.k).reduce((a, q) => a + q.n, 0); if (!me || !(n > (o[me]?.[c] || 0))) return; (o[me] ||= {})[c] = n; try { localStorage.setItem(this.PAID, JSON.stringify(o)); } catch (e) {} },
  tally(c, n) {
    const s = this.s, d = n - (s.snt[c] || 0); if (!Number.isSafeInteger(n) || n > 1e12 || d <= 0) return; s.snt[c] = n; s.net -= d; s.owe += d; this.settle(); Hunter.save();
    Link.note('atm', '送金を精算しました', `前に送った ${yen(d)}が、控えの読み込みで戻っていました。${s.owe ? `残り ${yen(s.owe)}は、これから入るお金から引きます` : 'その分を引きました'}`, { k: 'fix', go: 'log', one: 1 }); this.redraw();
  },
  audit() { const L = this.paid()[Pals.s.code]; for (const c in L || {}) if (Pals.okCode(c)) this.tally(c, L[c]); },
  // 口座から先に引き、足りなければ手持ちから引く。それでも足りない分は、次にお金が入ったときに引く
  settle() { const s = this.s, h = Hunter.s; if (!(s.owe > 0)) return; const a = Math.min(s.owe, s.bal), b = Math.min(s.owe - a, h.money); if (!(a + b > 0)) return; s.bal -= a; h.money -= b; s.owe -= a + b; this.log('fix', a + b); },

  // ---- 画面。LINK≡ の ATM（#atm）、街のATMと窓口（駅の案内と同じ #term）、タソペイ（#taso）で、同じ中身を使う ----
  get box() { return Till.on ? $('gatmbox') : G.state === 'atm' ? $('atmbox') : G.state === 'taso' ? $('tasobox') : G.state === 'term' && ['atm', 'vault'].includes(TUI.mode) ? $('tbody') : null; },
  reset() { this.amt = 0; this.ask = false; this.say(''); }, say(t, bad) { this.msg = t; this.bad = !!bad; if (bad) Sound.play('dry', { vol: .5 }); },
  app(go) { this.reset(); this.tab = ['log', 'rank'].includes(go) ? go : 'in'; if (G.state !== 'atm') G.go('atm'); this.draw(); Home.purse(); },
  pay(go) { this.reset(); this.ptab = go === 'log' ? 'log' : 'send'; if (this.to && !Pals.of(this.to)) this.to = null; if (G.state !== 'taso') G.go('taso'); this.draw(); },
  // 文字を打っている間と、確かめている間は作り直さない
  redraw() { if (this.box && !this.box.contains(document.activeElement?.closest?.('input'))) this.draw(); Home.purse(); },
  draw(b = this.box) {
    if (!b) return; const y = b.querySelector('.bscr')?.scrollTop || 0, x = b.querySelector('.bfr')?.scrollLeft || 0, t = b.querySelector('.bfr')?.scrollTop || 0, v = G.state === 'term' && TUI.mode === 'vault'; b.innerHTML = `<div class="bkx ${G.state === 'taso' ? 'pays' : v ? 'vt' : ''}">${G.state === 'taso' ? this.vPay() : v ? this.vVault() : this.vAtm()}</div>`;
    const e = b.querySelector('.bscr'), f = b.querySelector('.bfr'); if (e) e.scrollTop = y; if (f) { f.scrollLeft = x; f.scrollTop = t; } if (v) Skin.fill?.();
  },
  card() {
    const s = this.s, r = this.rank, R = BRANK[r]; return `<div class="bcard" style="--a:${R.c[0]};--b:${R.c[1]};--t:${R.c[2]}"><p><b>極光銀行</b><i>${R.en}</i></p><small>預金</small><strong class="num">${yen(s.bal)}</strong><p><span class="num">${s.no.replace(/(\d{3})/, '$1 ')}</span><span>${Card.mine().n}</span></p></div>`;
  },
  // 金額を打つ所。右に、額、早押し、実行のボタンが並ぶ
  keys(k, go, side = '') {
    const m = this.room(k), n = this.amt; return `<div class="bkey"><div class="bpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, '⌫'].map(q => `<button data-bk="k:${q}" ${q === '⌫' ? 'aria-label="1文字消す"' : ''}>${q}</button>`).join('')}</div><div class="bamt"><output class="num ${n ? '' : 'z'}">${yen(n)}</output><div class="bquick">${[1000, 10000, 100000].map(q => `<button data-bk="p:${q}">+${q >= 10000 ? q / 10000 + '万' : q.toLocaleString()}</button>`).join('')}<button data-bk="all">全額</button><button data-bk="c">クリア</button></div>${Till.on && k === 'out' && Till.need > 0 && Till.need !== n ? `<button class="bneed" data-bk="need">足りない分　${yen(Till.need)}</button>` : ''}${side}<p class="bmsg ${this.bad ? 'bad' : ''}" role="status">${this.msg || (k === 'send' ? '' : `あと ${yen(m)}まで`)}</p>${go}</div></div>`;
  },
  rows(L) { const day = a => { if (a === 1e12) return ''; /* 前の版で日時が消えた記録 */ const d = new Date(a); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; }; return `<ul class="blog bscr">${[...L].reverse().map(q => { const up = ['in', 'over', 'int', 'recv', 'back'].includes(q.k); return `<li class="${up ? 'up' : ''}"><time class="num">${day(q.a)}</time><span>${q.t ? `${q.t}<small>${BKIND[q.k]}${q.m ? `「${q.m}」` : ''}</small>` : BKIND[q.k]}</span><b class="num">${up ? '+' : '−'}${q.n.toLocaleString()}</b><em class="num">${q.b.toLocaleString()}</em></li>`; }).join('') || '<li><span>まだ記録がありません</span></li>'}</ul>`; },
  vAtm() {
    const s = this.s, h = Hunter.s, r = this.rank, nx = BRANK[r + 1], own = this.own(); if (!s.on) return `<div class="bnew"><div class="bcard" style="--a:${BRANK[0].c[0]};--b:${BRANK[0].c[1]};--t:${BRANK[0].c[2]}"><p><b>極光銀行</b><i>REGULAR</i></p><small>預金</small><strong class="num">0 G</strong><p><span class="num">*** ****</span><span>${Card.mine().n}</span></p></div><div><h3>口座を作りましょう</h3><ul><li>手持ちは ${yen(WALLET)}まで。口座には、いくらでも貯められます</li><li>毎日、預金の1%の利息がつきます</li><li>貯めるほどランクが上がり、店の割引や地下金庫が使えます</li><li>フレンドにお金を送れます</li></ul><button class="go" data-bk="new">口座を作る（無料）</button></div></div>`;
    const T = [['in', '預ける'], ['out', '引き出す'], ['log', '通帳'], ['rank', 'ランク']], k = this.tab, n = this.amt, no = !n || n > this.room(k);
    const body = k === 'log' ? this.rows(s.log) : k === 'rank' ? `<div class="brk bscr">${BRANK.map((q, i) => `<div class="${i === r ? 'on' : i > r ? 'no' : ''}" style="--a:${q.c[0]};--b:${q.c[1]};--t:${q.c[2]}"><b>${q.name}</b><span><small>${q.need ? `預金 ${yen(q.need)}` : '口座を作る'}</small>利息 1日1%（${yen(q.cap)}まで）${q.off ? `・店が${q.off * 100}%引き` : ''}${i === 3 ? '・銀行の地下金庫' : ''}</span>${i === r ? '<em>いま</em>' : ''}</div>`).join('')}<p>一度上がったランクは、使って減っても下がりません。フレンドから届いた分は、ランクの預金に数えません。割引は街とスマホの店で、手持ちから払うときに効きます（ガチャ、改造、鉄火の誂えは対象外）。${this.bonus ? `いまは<b>討伐者</b>なので、店はさらに10%引き、利息と上限は2倍です（${Market.left(Market.monday(Market.week() + 1))}）。` : '3人レイドのボスを倒すと、その週は店がさらに10%引き、利息と上限が2倍になります。'}</p></div>`
      : this.keys(k, `<button class="go" data-bk="${k}" ${no ? 'disabled' : ''}>${k === 'in' ? '預ける' : '引き出す'}</button>`);
    return `<div class="bl">${this.card()}<dl><dt>手持ち</dt><dd class="num">${yen(h.money)}<small> / ${WALLET / 10000}万</small></dd><dt>次の利息</dt><dd class="num">${yen(this.interest())}${this.bonus ? '<small> 討伐者 2倍</small>' : ''}</dd></dl><div class="bnx">${nx ? `<u><i style="width:${clamp(own / nx.need * 100, 0, 100)}%"></i></u><small>${nx.name}まで あと ${yen(Math.max(0, nx.need - own))}</small>` : '<small>ブラック会員。銀行の地下金庫に入れます</small>'}</div></div><div class="br"><nav>${T.map(([q, t]) => `<button data-bk="t:${q}" aria-pressed="${q === k}">${t}</button>`).join('')}</nav>${body}</div>`;
  },
  vPay() {
    const s = this.s, F = Pals.s.fr, f = Pals.of(this.to), k = this.ptab; if (!s.on) return `<div class="bnone"><h3>タソペイ</h3><p>フレンドにお金を送れます。使うには、極光銀行の口座がいります。</p><button class="go" data-bk="new">口座を作る（無料）</button></div>`; if (!Pals.s.on || !F.length) return '<div class="bnone"><h3>まだフレンドがいません</h3><p>フレンドになると、お金を送り合えます。メッセージの「フレンド」で、コードを交換してください。</p><button class="go" data-bk="fr">フレンドを追加する</button></div>';
    const L = s.log.filter(q => ['send', 'recv', 'back'].includes(q.k)), W = s.out, wait = W.length ? `<div class="bwt">${W.map(o => `<p><span><b>${o.w}</b>へ ${yen(o.n)}<small>${o.tx ? '相手の返事を待っています' : o.p === 2 ? '預けました。相手がゲームを開くと届きます' : '相手がゲームを開くと届きます'}</small></span>${o.tx ? '' : `<button data-bk="u:${o.i}">取り消す</button>`}</p>`).join('')}</div>` : '';
    const n = this.amt, no = !f || !n || n > this.room('send'), side = `<input id="pmemo" type="text" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="ひとこと（なくてもよい）" aria-label="ひとこと" value="${this.memo}"><div class="bsay">${PAYSAY.map((t, i) => `<button data-bk="m:${i}">${t}</button>`).join('')}</div>`;
    const body = k === 'log' ? `<div class="bplog bscr">${wait}${this.rows(L).replace(' bscr', '')}</div>` : this.ask && f ? `<div class="bask"><p>${Card.view(Pals.card(f))}</p><strong class="num">${yen(n)}</strong>${this.memo ? `<p>「${this.memo}」</p>` : ''}<small>${this.can(Pals.L.get(f.c)) ? '相手がつながっています。すぐに届きます。' : '相手がゲームを開いたときに届きます。それまでは取り消せます。'}</small><div class="row"><button data-bk="no">やめる</button><button class="go" data-bk="yes">送る</button></div></div>` : this.keys('send', `<button class="go" data-bk="send" ${no ? 'disabled' : ''}>${f ? `${Pals.card(f).n}に送る` : '送る相手を選ぶ'}</button>`, side);
    return `<div class="bl"><div class="bbal"><small>口座の残高</small><strong class="num">${yen(s.bal)}</strong><button data-bk="atm">ATM</button></div><div class="bfr">${F.map(q => `<button data-bk="f:${q.c}" aria-pressed="${q.c === this.to}">${Card.view(Pals.card(q))}<em class="${Pals.online(q.c) ? 'on' : ''}">${Pals.online(q.c) ? 'オンライン' : 'オフライン'}</em></button>`).join('')}</div></div><div class="br"><nav><button data-bk="q:send" aria-pressed="${k === 'send'}">送る</button><button data-bk="q:log" aria-pressed="${k === 'log'}">履歴${W.length ? `<i>${W.length}</i>` : ''}</button></nav>${body}</div>`;
  },
  vVault() {
    const s = this.s; return `<div class="vtop"><span>お支払いは口座から<small>預金</small><b class="num">${yen(s.bal)}</b></span><p role="status" class="${this.bad ? 'bad' : ''}">${this.msg || 'ここにある品は、ほかのどこにも出ません。'}</p></div><div class="vgs bscr">${VGOODS.map(g => { const no = g.no(), poor = s.bal < g.price, sure = this.ask === g.id; return `<article class="${no ? 'has' : ''}"><div class="vic">${g.art()}</div><div><small>${g.kind}</small><h3>${g.name}</h3><p>${g.text}</p></div>${no ? `<button disabled>${no}</button>` : sure ? `<div class="vq"><button data-bk="vn">やめる</button><button class="go" data-bk="vy:${g.id}">買う</button></div>` : `<button class="go" data-bk="v:${g.id}" ${poor ? 'disabled' : ''}><span class="num">${yen(g.price)}</span>${poor ? `<small>あと ${yen(g.price - s.bal)}</small>` : ''}</button>`}</article>`; }).join('')}</div>`;
  },
  act(v) {
    const [a, ...r] = v.split(':'), x = r.join(':'), s = this.s, max = k => this.room(k), kd = G.state === 'taso' ? 'send' : this.tab; if (!['k', 'p', 'c', 'all', 'm'].includes(a)) this.say('');
    const put = n => { const m = max(kd); this.amt = clamp(n, 0, Math.max(0, m)); this.say(n > m ? kd === 'out' && m === WALLET - Hunter.s.money ? `手持ちに入るのは、あと ${yen(m)}までです` : kd === 'send' && m === WALLET ? `1回に送れるのは ${yen(m)}までです` : `いまは ${yen(m)}までです` : '', n > m); };
    ({
      k: () => put(x === '⌫' ? Math.floor(this.amt / 10) : +(String(this.amt) + x)), p: () => put(this.amt + +x), c: () => put(0), need: () => put(Till.need), all: () => put(max(kd)), t: () => { this.reset(); this.tab = x; }, q: () => { this.reset(); this.ptab = x; },
      new: () => { this.open(); Hunter.save(); Sound.play('rare', { vol: .5 }); this.say('口座ができました。まずは預けてみましょう'); }, in: () => this.go('in'), out: () => this.go('out'), f: () => { this.to = x; this.ask = false; }, m: () => { this.memo = PAYSAY[x]; },
      send: () => { if (Pals.of(this.to) && this.amt > 0 && this.amt <= max('send')) this.ask = true; }, no: () => { this.ask = false; }, yes: () => { const f = Pals.of(this.to), n = this.amt, on = f && this.can(Pals.L.get(f.c)); if (this.ask && f && this.send(f.c, n, this.memo)) { this.reset(); this.memo = ''; this.ptab = 'log'; Sound.play('coin', { vol: .7 }); Link.say(on ? `${Pals.card(f).n}に ${yen(n)}を送りました。` : '相手がゲームを開くと届きます。'); } else { this.ask = false; this.say(s.out.length >= 30 ? '届いていない送金が多すぎます。相手がゲームを開くのを待ってください' : '送れませんでした。もう一度お試しください', 1); } },
      u: () => this.cancel(x).then(t => { Link.say(t); this.redraw(); }), fr: () => Link.launch('messages', 'fr_add'), atm: () => Link.launch('atm'), v: () => { this.ask = x; }, vn: () => { this.ask = false; }, vy: () => { const g = VGOODS.find(g => g.id === x), ok = this.ask === x && this.buy(x); this.ask = false; this.say(ok ? `「${g.name}」を受け取った。${g.got}` : '預金が足りません', !ok); },
    })[a]?.(); if (!['fr', 'atm'].includes(a)) this.draw(); Home.purse();
  },
  go(k) { const n = this.amt; if (this.move(k, n)) { this.amt = 0; this.say(k === 'in' ? `${yen(n)}を預けました` : `${yen(n)}を引き出しました`); } else this.say('もう一度、金額を確かめてください', 1); if (Till.on) Till.need = 0; },
  init() {
    for (const id of ['atm', 'taso', 'tbody']) $(id).addEventListener('click', e => { const b = e.target.closest('button[data-bk]'); if (!b) return; e.stopPropagation(); if (!b.disabled) this.act(b.dataset.bk); });
    $('taso').addEventListener('input', e => { if (e.target.id === 'pmemo') this.memo = Card.text(e.target.value, 30); }); $('taso').addEventListener('keydown', e => { if (e.target.id === 'pmemo') { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) e.target.blur(); } });
    addEventListener('keydown', e => { if (!this.box || e.target.matches?.('input') || TUI.mode === 'vault' && G.state === 'term') return; const p = this.box.querySelector('.bpad'); if (!p) return; const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : null; if (k) { e.preventDefault(); this.act('k:' + k); } });
    this.audit(); Hunter.save(); Home.purse(); setTimeout(() => this.daily(), 4000); setInterval(() => { if (!document.hidden) this.daily(); }, 30000); // 日付を公開元の時計と合わせてから
  },
};

// ---- 称号 ----
for (const [i, id, r] of [[1, 'bk_s', 2], [2, 'bk_g', 3], [3, 'bk_b', 4]]) FEATS.push({ id, g: 'town', r, name: BRANK[i].name + '会員', text: `極光銀行の${BRANK[i].name}会員になる（預金 ${yen(BRANK[i].need)}）`, f: () => Math.min(1, Math.floor(Bank.s.top / BRANK[i].need)), n: 1 });
FEATS.push({ id: 'taso5', g: 'pal', r: 1, name: '気前のいい人', text: 'タソペイで、フレンドに5回お金を送る', k: 'paid', n: 5 });

// ---- 地下金庫の品。ガチャ、欠片の交換、ほかの店には出ない ----
const VGUN = { id: 'v_koban', vault: 1, lim: 1, slot: 'smg', star: 5, name: '千両箱', note: 'ふたを開けると、中身が先に飛びだした。', trait: ['跳ね小判', '当たった弾が、近くの敵へ2回まで跳ねる。撃って倒すたびに、体力が6回復する。'], d: { cal: '小判フルオート', dmg: 25, rpm: 960, mag: 44, res: 308, hip: .017, kick: .0068, hop: 2, sip: 6, arm: { ...ARMS.smg, c: [6, 4, .8], c2: [6, 5, 2] } }, pal: { tan: 0xf0b838, blk: 0x17151c, gm: 0x5a3c10 }, opt: { mag: 1, glow: 0xffd860 }, orn: 'koban' };
ITEMS.push(VGUN); ITEM[VGUN.id] = VGUN; CUTS[VGUN.id] = { ...CUTS.x_s, c: ['#1a1204', '#d8a02c', '#fff0b0'], en: 'THOUSAND RYO' };
Star.ORN.koban = (b, g) => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(i % 2 ? 'glow' : 'metal', Cyl(.0085, .0085, .003, 18).rotateZ(Math.PI / 2), xf(s * .0245, .004 + (i % 2) * .006, .03 - i * .026, 0, 0, 0, 1, 1.35, 1), i % 2 ? g : 0xffc840); for (let i = 0; i < 3; i++) b.add('metal', new THREE.TorusGeometry(.019, .0035, 8, 24), xf(0, .003, -.3 - i * .045), i === 1 ? 0x17151c : 0xffc840); };
const VDYES = [
  { of: 'bd_iro', id: 'c_kinko', price: 2000000, name: 'IRONCLAD 大金庫', tint: '黒鉄 × 金', note: '金庫番ではない。金庫のほうが、歩いている。', ramp: [0x08080a, 0x1b1b21, 0x33333b, 0xe0b04c], glow: 0xffc030, acc: 0xd8a434 },
  { of: 'k_ou', id: 'c_kin', price: 5000000, name: '黄金の王', tint: '黄金 × 黒', note: '日が沈んでも、この人のまわりだけは夕方のまま。', ramp: [0x2a1a04, 0xa8761a, 0xe8b83c, 0xfff2b8], glow: 0xffd040, acc: 0x16131a, mark: 0xfff4c8, plate: 0x1a1408 },
];
VDYES.forEach(d => addDye(d, d.price)); for (const d of VDYES) d.vault = 1;
Object.assign(FURN, {
  kinkai: { name: '金塊の山', text: '数えるたびに、1本多い気がする。', price: 500000, w: 1.2, d: .9, h: .7, go: B => { B('wood', 0, 0, 0, 1.2, .1, .9, 0x2a1c14); const n = [[4, 3], [3, 3], [2, 2], [1, 1]]; n.forEach(([a, b], y) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const x = (i - (a - 1) / 2) * .27, z = (j - (b - 1) / 2) * .26; B('metal', x, .1 + y * .14, z, .25, .07, .23, 0xffc22c); B('metal', x, .17 + y * .14, z, .22, .06, .19, 0xffd65a); } }); } },
  satsu: { name: '札束の風呂', text: '一度は入ってみたかった。あたたかくはない。', price: 800000, w: 1.9, d: .95, h: .75, go: (B, A) => { const r = seeded(5); B('metal', 0, .1, 0, 1.8, .08, .84, 0xf4f0ea); for (const s of [-1, 1]) { B('metal', 0, .14, s * .42, 1.86, .52, .09, 0xf4f0ea); B('metal', s * .9, .14, 0, .09, .52, .9, 0xf4f0ea); for (const q of [-1, 1]) A('metal', new THREE.SphereGeometry(.07, 10, 8), s * .72, .07, q * .32, 0xe8b030); } B('metal', 0, .65, .44, 1.94, .04, .1, 0xe8b030); B('metal', 0, .65, -.44, 1.94, .04, .1, 0xe8b030); for (let i = 0; i < 54; i++) { const x = (r() - .5) * 1.56, z = (r() - .5) * .66, y = .5 + r() * .16; A('cloth', Box(.24, .05, .12), x, y, z, i % 4 ? 0x9ac08a : 0xb8d4a0, (r() - .5) * .5, r() * 6.28, (r() - .5) * .5); A('cloth', Box(.05, .055, .125), x, y + .002, z, 0xf6f0dc, 0, r() * 6.28); } } },
});
const VGOODS = [
  ...['kinkai', 'satsu'].map(id => ({ id, kind: '家具', name: FURN[id].name, text: FURN[id].text, price: FURN[id].price, got: 'セーフハウスの模様替えで置ける。', art: () => `<img src="${Deco.icon(id)}" alt="">`, no: () => (Hunter.s.room.own[id] || 0) > 8 && 'もう十分ある', give: () => Deco.buy(id) })),
  { id: VGUN.id, kind: '★5 サブマシンガン', name: VGUN.name, text: `${VGUN.trait[0]}：${VGUN.trait[1]}`, price: 1500000, got: '装備で持ち替えられる。', art: () => Thumb.lazy(VGUN), no: () => Hunter.s.owned[VGUN.id] && '持っている', give: () => { Hunter.s.owned[VGUN.id] = 1; } },
  ...VDYES.map(k => ({ id: k.id, kind: `★${k.star} スキン`, name: k.name, text: `${k.tint}。${k.note}`, price: k.price, got: 'キャラクターで着替えられる。', art: () => Skin.lazy(k), no: () => Skin.has(k.id) && '持っている', give: () => { Hunter.s.skins[k.id] = 1; } })),
];

// ---- 銀行員 ----
CAST.ginka = { name: 'ギンカ', org: '極光銀行 黄昏支店　窓口', bio: '一度聞いた金額を忘れない窓口係。数字の話をするときだけ、少し早口になる。', col: '#ffd070', v: 1.06, look: { f: 1, top: 0x1c2c50, inn: 0xf4f4f8, pants: 0x18223c, hair: 0xb8bccb, tip: 0xe8ecf6, hs: 'bun', eye: 'narrow', iris: ['#3a2a08', '#ffc850'], skin: 0xf6d8c4 }, at: {} };
HOURS.bank = { who: 'ginka', on: DAY4 }; Enter.BELL.bank = 'chime';
{
  const use = ['預ける、引き出す', null, { do: () => Talk.end(() => TUI.open('atm')), tag: '銀行' }];
  TALK.ginka = {
    start: [[() => !MET('ginka'), 'first'], [() => Bank.rank === 3, 'vip'], [null, 'hub']],
    nodes: {
      first: { t: ['いらっしゃいませ。極光銀行、黄昏支店です。', 'smile|お財布に入るのは100万 Gまで。その先は、こちらでお預かりします。'], ch: [use, ['貯めると、何かいいことがあるのか', 'why'], ['見ているだけだ', 'hub']] },
      hub: { r: [['いらっしゃいませ。窓口は、夜も開いています。'], ['smile|毎日少しずつ、がいちばん増えるんです。本当ですよ。'], ['数字は嘘をつきません。つくのは、たいてい人のほうです。']], ch: [use, ['貯めるといいこと', 'why'], ['あの丸い扉は', 'door'], ['また来る', null]] },
      vip: { r: [['smile|お待ちしておりました。地下の扉は、開けてあります。'], ['いつもありがとうございます。金庫の中の空気、少し甘いんですよ。']], ch: [use, ['貯めるといいこと', 'why'], ['また来る', null]] },
      why: { t: ['お預かりした額の1%を、毎日お付けします。遊びに来てくださった日だけ、ですけれど。', '10万 Gでシルバー、100万 Gでゴールド。お店の割引も、1日の利息の上限も上がります。', 'smile|1,000万 Gでブラック会員。その方だけが、地下へご案内できます。'], ch: [['わかった', 'hub']] },
      door: { t: ['地下金庫です。ブラック会員の方だけ、お入りいただけます。', '中の品は、よそでは売っていません。……売れない理由があるわけでは、ありませんよ。'], ch: [['貯めてみるか', 'hub']] },
    },
  };
}

// ---- 街の建物。中央繁華街の北東の角。どこのATMも同じ口座を使う ----
SWAPS.push({ p: [64.3, -45], side: 'n', id: 'bank', name: '極光銀行 黄昏支店', f: 'inBank' });
// 壁ぎわに置くATM。x、z は機械の真ん中、ry は画面の向き
City.atm = function (id, x, z, ry, y = 0) {
  const W = this.W, M = xf(x, y, z, 0, ry), A = (m, a, h, b, w, t, d, c, rx = 0) => W.b.add(m, Box(w, t, d), M.clone().multiply(xf(a, h, b, rx)), c), s = Math.abs(Math.sin(ry)) > .5, hw = s ? .36 : .46, hd = s ? .46 : .36;
  A('metal', 0, .52, 0, .9, 1.04, .7, 0x16305c); A('metal', 0, 1.6, -.12, .9, 1.12, .46, 0x16305c); A('metal', 0, 2.2, -.06, .96, .1, .6, 0xe8b84a); A('lit', 0, 1.98, .12, .8, .22, .02, 0xffd070); A('lit', 0, 1.5, .115, .6, .42, .02, 0x58c8ff); A('metal', 0, 1.06, .2, .82, .05, .4, 0xc8d0dc, .12); for (let i = 0; i < 9; i++) A('metal', -.2 + (i % 3) * .07, 1.1, .12 + (i / 3 | 0) * .07, .05, .02, .05, 0x2a3040); A('lit', .22, 1.1, .2, .24, .015, .05, 0x4af0a0); A('metal', 0, .5, .355, .7, .7, .02, 0x23467e);
  W.solid(x - hw, y, z - hd, x + hw, y + 2.2, z + hd, 'metal'); this.spot('atm_' + id, x + Math.sin(ry) * 1.05, z + Math.cos(ry) * 1.05, 'ATM 極光銀行', 'tatm', y, 1.1);
};
City.inBank = function (W, r, L, q, h) {
  const w = L.w / 2, D = L.d; this.shell(W, r, L, q, h, { out: 0xd8d2c4, trim: 0x1c2c50, floorM: 'pave', floor: 0xe4ded0, inn: 0xe8e2d4, ceil: 0xd0cabc, light: 0xfff0d0, icon: '銀', door: 0, dw: 2.6, wins: [-1, 1].map(s => [L.side, L.along(s * 4.2), 2.8, .6, 2.7]), faces: { n: 'road', e: 'road', w: 'alley', s: 'alley' } });
  for (const s of [-1, 1]) for (const a of [1.75, 6.1]) { L.add('concrete', Cyl(.24, .27, 3.3, 18), s * a, 1.68, -.42, 0xf0eadc); L.B('concrete', s * a, 0, -.42, .7, .14, .7, 0xc8c2b4); L.B('metal', s * a, 3.24, -.42, .64, .12, .64, 0xe0b048); }
  L.B('cloth', 0, .055, 4, 2, .012, 6.6, 0x1c3a6c); for (const s of [-1, 1]) L.B('metal', s * 1.02, .055, 4, .05, .014, 6.6, 0xe0b048);
  // 窓口。ガラスの仕切りと、金の格子
  this.counter(L, -.6, D - 3, 6, 0x1c2c50, 0xe8e2d4); L.B('metal', -.6, .52, D - 3.37, 5.8, .05, .02, 0xe0b048); for (let i = 0; i <= 4; i++) L.B('metal', -3.5 + i * 1.45, 1.05, D - 3, .05, 1.3, .05, 0xe0b048); L.B('metal', -.6, 2.35, D - 3, 5.9, .06, .08, 0xe0b048); L.B('lit', -.6, 2.5, D - 3.05, 5.8, .2, .04, 0xffd078); L.seat('ginka', -.6, D - 1.9, 0, q.name); L.spot('bank', -.6, D - 4, q.name + ' 窓口', 'bank', 1.6);
  for (let i = 0; i < 5; i++) for (let y = 0; y < 5; y++) { L.B('metal', -3.2 + i * 1.02, .3 + y * .5, D - .5, .96, .46, .2, 0x9aa4b4); L.B('metal', -3.2 + i * 1.02, .5 + y * .5, D - .62, .16, .05, .04, 0xe0b048); }
  // 地下金庫の丸い扉
  const dx = w - 1.75, dz = D - .52; L.B('metal', dx, 0, dz, 2.7, 2.9, .2, 0x4a5260, 1); const C = (R, R2, t, b, c, m = 'metal') => L.add(m, Cyl(R, R2, t, 40), dx, 1.45, dz - b, c, Math.PI / 2); C(1.22, 1.22, .12, .14, 0x8a94a4); C(1.08, 1.12, .16, .24, 0x20222a); C(.8, .86, .08, .35, 0xe0b048); C(.68, .7, .1, .37, 0x2a2c36); for (let i = 0; i < 10; i++) { const a = i * .6283; L.add('metal', Cyl(.06, .06, .1, 10), dx + Math.cos(a) * .97, 1.45 + Math.sin(a) * .97, dz - .34, 0xe0b048, Math.PI / 2); } for (let i = 0; i < 3; i++) L.add('metal', Box(.98, .055, .06), dx, 1.45, dz - .5, 0xf0c860, 0, 0, i * 1.0472); L.B('lit', dx, 2.95, dz - .1, 2.5, .05, .06, 0xffc040); L.glow(dx, D - 1.8, 3, 0x6a4a14);
  L.spot('kura', dx, D - 1.9, '地下金庫へ下りる', 'kura', 1.2); [Kura.dx, Kura.dz] = L.at(dx, D - 2.2); Kura.dy = L.yaw(2);
  // ATM、待合の長いす
  for (let i = 0; i < 3; i++) { const [x, z] = L.at(-w + .78, 2.1 + i * 1.5); this.atm('b' + i, x, z, L.yaw(1)); } L.sofa(w - 1, 3.4, 3, 2.4, 0x2a3f6c); L.plant(w - .9, 1.2); L.plant(-w + .9, D - 2.9); L.lamp(-.6, 2.7, D - 5.4, 0xffd8a0);
  const [sx, sz] = L.at(0, -.2); Kura.sign = { x: sx, z: sz, ry: L.ry }; const [ax, az] = L.at(-w + .4, 3.6); Kura.sign2 = { x: ax, z: az, ry: L.yaw(1) };
  // 金庫の部屋は、銀行のずっと上空にある。扉から暗転で移る
  Kura.X = (L.x0 + L.x1) / 2; Kura.Z = (L.z0 + L.z1) / 2; const K = Kura; PLACES.push({ id: 'kura', name: '極光銀行 地下金庫', hide: 1, x: K.X, z: K.Z, x0: K.X - K.W / 2, x1: K.X + K.W / 2, z0: K.Z - K.D / 2, z1: K.Z + K.D / 2, y0: K.Y - 1, y1: K.Y + K.H, light: 0xffdca0 }); this.spot('kuramenu', K.X, K.Z - 1.3, '限定の品を見る', 'vgoods', K.Y, 2); this.spot('kuraout', K.X, K.Z + K.D / 2 - 1, '銀行へ戻る', 'kuraout', K.Y, 1.5);
};
{ // もとからある店に、ATMを1台ずつ置く
  const c = City.conveni, a = City.inAkame; City.conveni = function (W, r, x0, z0, x1, z1) { c.call(this, W, r, x0, z0, x1, z1); this.atm('store', x0 + .78, z1 - 1.5, Math.PI / 2); };
  City.inAkame = function (W, r, L, q, h) { a.call(this, W, r, L, q, h); const [x, z] = L.at(L.w / 2 - .78, 1.7); this.atm('akame', x, z, L.yaw(3)); };
}

// ---- 地下金庫 ----
const Kura = {
  W: 13, D: 11, H: 4.2, Y: 160, g: null, was: false,
  get on() { return City.here?.id === 'kura'; },
  init() {
    const s = this.sign, t = Range.text; if (!s) return; const put = (T, w, h, q, y, o) => Range.board(T, w, h, q.x + Math.sin(q.ry) * o, y, q.z + Math.cos(q.ry) * o, q.ry, G.scene, 1.2); put(t([['極光銀行', 78, 104], ['KYOKKO BANK　黄昏支店', 162, 34]], 720, 196, '#14284e', '#ffd888'), 5.2, 1.42, s, 3.3, .75); put(t([['ATM', 50, 70]], 240, 96, '#14284e', '#ffd888'), 1.1, .44, this.sign2, 2.72, .02);
  },
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), b = new Builder(), { X, Y, Z, W, D, H } = this, x0 = X - W / 2, x1 = X + W / 2, z0 = Z - D / 2, z1 = Z + D / 2, k = new THREE.Color(0xffdca0).multiplyScalar(2), K = (m, c) => m === 'lit' ? c : new THREE.Color(c).multiply(k), A = (m, x, y, z, w, h, d, c) => b.add(m, Box(w, h, d), xf(x, Y + y, z), K(m, c)), G3 = (m, q, x, y, z, c) => b.add(m, q, xf(x, Y + y, z), K(m, c)), sol = (a, p, c, d, q, e) => World.solid(a, Y + p, c, d, Y + q, e, 'metal');
    sol(x0 - .4, -.4, z0 - .4, x1 + .4, 0, z1 + .4); sol(x0 - .4, H, z0 - .4, x1 + .4, H + .4, z1 + .4); sol(x0 - .4, 0, z0, x0, H, z1); sol(x1, 0, z0, x1 + .4, H, z1); sol(x0, 0, z0 - .4, x1, H, z0); sol(x0, 0, z1, x1, H, z1 + .4);
    A('pave', X, -.05, Z, W, .1, D, 0x2a2830); A('metal', X, .004, Z, W - 1.4, .012, D - 1.4, 0xc89838); A('pave', X, .008, Z, W - 1.6, .014, D - 1.6, 0x1c1a22); A('concrete', X, H + .1, Z, W, .2, D, 0x3a3640); for (const s of [-1, 1]) A('metal', X + s * (W / 2 + .1), H / 2, Z, .2, H, D, 0x4a4e5a); for (const z of [z0 - .1, z1 + .1]) A('metal', X, H / 2, z, W, H, .2, 0x4a4e5a);
    // 壁いっぱいの貸金庫
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) for (let y = 0; y < 6; y++) { const z = z0 + .75 + i * .95, x = X + s * (W / 2 - .06); A('metal', x, .5 + y * .56, z, .1, .52, .9, (i * 7 + y * 3) % 5 ? 0x7c8494 : 0x9a7a34); A('metal', x - s * .07, .5 + y * .56, z + .25, .04, .06, .16, 0xf0c050); }
    // 奥の棚の金塊と札束、真ん中の台
    A('wood', X, .45, z0 + .7, 9, .9, 1, 0x17151c); A('metal', X, .92, z0 + .7, 9.1, .05, 1.1, 0xd8a83a); A('lit', X, .1, z0 + 1.22, 8.8, .05, .03, 0xffb030); sol(X - 4.5, 0, z0, X + 4.5, 1, z0 + 1.2); { const r = seeded(77); for (let i = 0; i < 9; i++) { const n = 2 + (r() * 3 | 0), x = X - 4 + i; for (let y = 0; y < n; y++) for (const q of [-.2, .2]) i % 3 === 1 ? A('cloth', x, 1 + y * .13, z0 + .7 + q, .6, .12, .32, y % 2 ? 0x8ab07a : 0xa8c890) : A('metal', x, 1 + y * .13, z0 + .7 + q, .62 - y * .05, .12, .34, y % 2 ? 0xffc832 : 0xffd860); } }
    A('metal', X, .5, Z - 2.6, 3, 1, .9, 0x17151c); A('metal', X, 1.02, Z - 2.6, 3.1, .05, 1, 0xd8a83a); sol(X - 1.5, 0, Z - 3.05, X + 1.5, 1.05, Z - 2.15);
    for (const s of [-1, 1]) for (const q of [-3.4, .2, 3.6]) { G3('metal', Cyl(.2, .26, 3.9, 16), X + s * 5.1, H / 2, Z + q, 0xc89838); A('lit', X + s * 3.4, H - .04, Z + q, 1.8, .05, .22, 0xffe0a0); }
    // 内側から見た丸い扉
    A('metal', X, 1.5, z1 - .08, 3.2, 3, .14, 0x2a2c36); const C = (R, t, o, c) => b.add('metal', Cyl(R, R, t, 40), xf(X, Y + 1.5, z1 - o, Math.PI / 2), K('metal', c)); C(1.36, .1, .18, 0x8a94a4); C(1.2, .14, .26, 0x20222a); C(.9, .08, .35, 0xe0b048); for (let i = 0; i < 3; i++) b.add('metal', Box(1.2, .06, .06), xf(X, Y + 1.5, z1 - .43, 0, 0, i * 1.0472), K('metal', 0xf0c860)); A('lit', X, 3.1, z1 - .1, 3, .06, .08, 0x38ffd0);
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = q !== 'lit'; m.receiveShadow = true; g.add(m); }
    for (const [id, s] of [['kinkai', -1], ['satsu', 1]]) { const m = Deco.make(id, k), x = X + s * 3.5, z = Z + 1.6, f = FURN[id]; m.position.set(x, Y + .02, z); m.rotation.y = s * -.4; g.add(m); sol(x - f.w / 2, 0, z - f.d / 2, x + f.w / 2, f.h, z + f.d / 2); }
    { const m = G.gun.model(VGUN, 1), q = new THREE.Group(), no = new Set([m.hand, m.rh, m.flash, m.shell]); for (const c of m.g.children) if (!no.has(c)) q.add(c.clone()); q.position.set(X + .2, Y + 1.32, Z - 2.6); q.rotation.y = Math.PI / 2; q.scale.setScalar(1.9); g.add(q); }
    const T = Range.text; Range.board(T([['BLACK VAULT', 70, 84], ['ブラック会員専用　極光銀行 地下金庫', 146, 30]], 760, 184, '#0c0b10', '#ffd070'), 5, 1.2, X, Y + 3, z0 + .05, 0, g, 1.3); Range.board(T([['出口', 46, 56]], 200, 88, '#0f3a34', '#b8fff0'), .8, .35, X, Y + 3.4, z1 - .1, Math.PI, g, 1.3); G.scene.add(g);
  },
  enter() {
    if (G.fading || this.on) return; if (!Bank.s.on || Bank.rank < 3) { Sound.play('dry', { vol: .5 }); return G.banner('ブラック会員だけが入れる', `預金が ${yen(BRANK[3].need)}になると開く`); } if (Roam.locked() || Roam.job?.limit) { G.feed(Roam.job?.limit ? '急ぎの仕事を終えてから' : 'いまは戦いの最中だ'); return Sound.play('dry', { vol: .5 }); } Sound.play('creak', { vol: .5 });
    G.fade(() => { if (G.state !== 'play' || Roam.locked()) return; this.build(); this.g.visible = true; Roam.place({ x: this.X, y: this.Y, z: this.Z + this.D / 2 - 4, yaw: 0 }); G.player.v.set(0, 0, 0); Range.veil(false); $('mark').hidden = true; Life.stat('kura'); });
  },
  leave() { if (!this.on || G.fading) return; Sound.play('creak', { vol: .5 }); G.fade(() => Roam.place({ x: this.dx, z: this.dz, yaw: this.dy })); },
  // 出たあと（目印の移動や友達の所へ行ったときも）、街の表示を元に戻す
  tick() { const on = this.on; if (on === this.was) return; this.was = on; if (on) this.build(); if (this.g) this.g.visible = on; if (!on && !Coop.place) Range.veil(true); },
};
{ const t = City.tickPlaces, d = City.dress; City.tickPlaces = function (dt, p) { t.call(this, dt, p); Kura.tick(); }; City.dress = function (S, m) { d.call(this, S, m); Kura.init(); }; }
Object.assign(Roam.DO, { bank: () => TUI.open('atm'), kura: () => Kura.enter(), kuraout: () => Kura.leave(), vgoods: () => TUI.open('vault') });
Object.assign(Roam.ACT, { bank: Roam.ACT.tatm, kura: 'M4 4h16v16H4zM12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 6v12M6 12h12', vgoods: Roam.ACT.shop });
FAC.bank = ['銀行', '#ffd070', 'yen', 1]; FACI.yen = 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16M15 9.500a4 4 0 1 0 0 5h-3';
