// 闇オークション：毎日3品（日本時間の0時に入れ替え）を、街の金持ちと競り合う。会場は臨海地区の第五倉庫。品の一覧は lots.js
// 保存は Hunter.s.auc。d: 品を決めた日、L: 今日の品、r: 今日の結果（1 落とした、負の数は落とした金持ち、0 は流れた）、cur: 競りの途中、won: 落とした数、spent: 使った額
// 途中で閉じても、いまの値と、金持ちたちが心に決めた上限（lim）は残る。やり直して相手の上限を探ることはできない
const AUC = { lv: 20, n: 3, open: .3, call: 1.9, think: [.75, 1.5] };
// 金持ち。like: 気に入っている種類（上限が上がる）、deep: 懐の深さ、hot: 一気に上げられたときの上限の変わり方（正なら意地になる）、jump: 二段上げる癖
const RICH = [
  { id: 'gouda', like: ['gun', 'bike', 'wheel', 'bit'], deep: 1, hot: .03, jump: .4, hi: ['その品、うちの玄関に飾る。', '値段は見ん。見たら負けだ。', 'おう、賞金稼ぎ。また来たな。'], go: ['まだまだ！', '鉄より安いわ！', '上げろ、上げろ！'], hot2: ['なにを！　受けて立つ！'], low: ['む……鉄の相場が……', '……会社の者には言うなよ。'], out: ['ええい、くれてやる！'], win: ['はっはっは！　玄関が狭くなるな！'], lose: ['……いい上げっぷりだった。覚えておく。'] },
  { id: 'miyabi', like: ['skin', 'title', 'way'], deep: 1.02, hot: 0, jump: .1, hi: ['よい品は、向こうから来はります。', '今夜も静かに参りましょ。'], go: ['もう少しだけ。', 'ほな、上乗せを。', '惜しいと思うたら、負けですえ。'], hot2: ['あら、お急ぎで。'], low: ['ふう……扇子が重とうなってきました。', '蔵の戸、もう閉めましたのに。'], out: ['ここまでにしときます。'], win: ['蔵が、ひとつ賑やかになります。'], lose: ['似合うお人のところへ行きましたなあ。'] },
  { id: 'viola', like: ['skin', 'trail', 'gear'], deep: .92, hot: .015, jump: .3, hi: ['ねえ、それ、舞台で使えるかしら。', '今日の気分は、金色。'], go: ['ほしい！', 'もう一声、私が出すわ。', 'アンコールよ。'], hot2: ['やるじゃない。燃えてきた。'], low: ['次の公演、チケット代を上げなきゃ……', 'マネージャーが、にらんでるの。'], out: ['気が変わったわ。'], win: ['初日の衣装は、これで決まり！'], lose: ['いいわ、あなたの幕よ。'] },
  { id: 'shirogane', like: ['gear', 'wheel', 'fun'], deep: .9, hot: -.05, jump: 0, hi: ['適正価格までなら、出します。', '数字は、もう出ています。'], go: ['計算の範囲内です。', '一口だけ。', 'まだ割安です。'], hot2: ['……再計算します。'], low: ['利回りが、もうありません。', '指が、電卓から離れません。'], out: ['撤退します。合理的に。'], win: ['予定どおりです。'], lose: ['その値段は、私には出せません。'] },
  { id: 'dairi', like: ['gun', 'title', 'bike', 'fun', 'bit'], deep: 1.08, hot: -.01, jump: .15, hi: ['主の代わりに参りました。', '……'], go: ['主は、ご所望です。', '続けて。', '……一口。'], hot2: ['……電話を一本、よろしいか。'], low: ['受話器の向こうが、黙りました。', '……主が、ためらっておいでです。'], out: ['主は、お休みになりました。'], win: ['では、いただいてまいります。'], lose: ['主に、あなたの名を伝えます。'] },
];

const Auc = {
  tab: 'now', live: null, res: null, T: 0,
  get s() { const s = Hunter.s.auc ||= this.fresh(); return s; }, fresh() { return { d: 0, L: [], r: {}, cur: null, won: 0, spent: 0 }; },
  load(o) {
    const s = this.fresh(), n = (v, a = 0, b = 1e9) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a; if (!o || typeof o !== 'object') return s; s.d = n(o.d); s.won = n(o.won); s.spent = n(o.spent, 0, 1e12); s.L = (Array.isArray(o.L) ? o.L : []).filter((k, i, L) => typeof k === 'string' && Object.hasOwn(LOT, k) && L.indexOf(k) === i).slice(0, AUC.n); for (const k of s.L) if (Number.isFinite(o.r?.[k])) s.r[k] = n(o.r[k], -RICH.length, 1);
    const c = o.cur; if (c && s.L.includes(c.id) && s.r[c.id] === undefined && Array.isArray(c.lim) && c.lim.length === RICH.length) s.cur = { id: c.id, p: n(c.p, 1), w: n(c.w, -1, RICH.length), lim: c.lim.map(v => n(v)) }; return s; // w: いまの買い手。-1 まだいない、RICH.length は自分
  },
  can() { return Life.peak() >= AUC.lv; }, here() { return Roam.on && !Range.on && Enter.id === 'auction' && !Coop.place; },
  // ---- 今日の品 ----
  // 目玉の枠から1つ、バイクの部品から1つ、残りから1つ。落とした品は、もう出ない。前の競りが途中なら、それが終わるまで替えない
  today() {
    const s = this.s, d = Clock.day(); if (s.d === d || s.cur) return s.L; const r = seeded(d * 7919 + 17), was = s.L, P = LOTS.filter(l => !l.own()).map(l => [r() + (was.includes(l.id) ? 1 : 0), l]).sort((a, b) => a[0] - b[0]).map(q => q[1]), L = [], take = f => { const l = P.find(l => !L.includes(l) && f(l)); if (l) L.push(l); };
    take(l => l.big); take(l => l.part); take(l => !l.big && !l.part); while (L.length < AUC.n && L.length < P.length) take(() => true); Object.assign(s, { d, L: L.map(l => l.id), r: {} }); Hunter.save(); return s.L;
  },
  left() { const m = Math.max(1, Math.ceil(((Clock.day() + 1) * DAY - JST - Clock.now()) / 6e4)); return m >= 60 ? `${m / 60 | 0}時間${m % 60 ? `${m % 60}分` : ''}` : `${m}分`; },
  // 1声の幅。相場の約4%を、きりのいい額にする
  step(l) { return [20000, 50000, 100000, 200000].find(q => q >= l.v * .03) || 200000; },
  first(l) { return Math.round(l.v * AUC.open / 10000) * 10000; },
  // 競りを始める前に、全員の上限を決めておく。日によって、品の人気も変わる
  limits(l) { const s = this.step(l), hot = rand(.82, 1.12); return RICH.map(q => Math.round(l.v * hot * q.deep * rand(.55, .86) * (q.like.includes(l.cat) ? 1.24 : 1) / s) * s); },
  // ---- 競り ----
  begin(id) {
    const s = this.s, l = LOT[id]; if (!l || !this.here() || !this.can() || !s.L.includes(id) || s.r[id] !== undefined || l.own() || s.cur && s.cur.id !== id) return Sound.play('dry', { vol: .5 }); s.cur ||= { id, p: this.first(l), w: -1, lim: this.limits(l) }; Hunter.save();
    const back = s.cur.w >= 0; this.live = { l, call: 0, t: back ? 2.6 : 3.2, say: {}, mood: {}, out: RICH.map((_, i) => !this.next(i)), log: back ? '中断していた競りを、続きから始めます。' : `「${l.name}」。${yen(s.cur.p)}から始めます。`, up: 0 }; this.res = null;
    const i = Math.random() * RICH.length | 0; if (!back) this.talk(i, pick(RICH[i].hi)); Sound.play('stone', { vol: .8, rate: .8 }); this.draw(); this.run();
  },
  // 次の声の額。だれもいなければ始まりの値、いれば1声上
  ask(k = 1) { const c = this.s.cur, st = this.step(LOT[c.id]); return c.w < 0 ? c.p + st * (k - 1) : c.p + st * k; },
  next(i) { const c = this.s.cur; return c.w === i || c.lim[i] >= this.ask(); },
  talk(i, t, m = 'n') { const L = this.live; L.say = { [i]: t }; L.mood[i] = m; },
  bid(i, n) { const c = this.s.cur, L = this.live; c.p = n; c.w = i; L.call = 0; L.t = (rand(...AUC.think) + (i === RICH.length ? .2 : .6)) * (L.fold ? .4 : 1); L.up++; Hunter.save(); },
  // 自分の声。k: 何声ぶん一気に上げるか。大きく上げると、引く人も、意地になる人もいる
  mine(k) {
    const L = this.live, c = this.s.cur, me = RICH.length; if (!L || !c || c.w === me || L.end) return; const n = this.ask(k); if (Kiwa.purse() < n) { Sound.play('dry', { vol: .6 }); L.log = `あと ${yen(n - Kiwa.purse())} 足りません。`; return this.draw(); }
    L.say = {}; if (k > 1) { let hit = -1; c.lim = c.lim.map((v, i) => { const h = RICH[i].hot; if (h > 0 && v >= n) hit = i; return Math.round(v * (1 + h * (k > 3 ? 1.6 : 1))); }); if (hit >= 0) this.talk(hit, pick(RICH[hit].hot2), 'surprise'); }
    this.bid(me, n); L.log = k > 1 ? `一気に ${yen(n)}！　会場がざわつく。` : `あなたの ${yen(n)}。`; Sound.play('stone', { vol: .7, rate: 1.2 }); if (k > 1) Sound.play('bolt', { vol: .5, rate: .7 }); this.drop(); this.draw(1);
  },
  // もう出せない人が降りる
  drop() { const L = this.live; RICH.forEach((q, i) => { if (!L.out[i] && !this.next(i)) { L.out[i] = true; L.mood[i] = 'sad'; if (!Object.keys(L.say).length || Math.random() < .5) L.say = { ...L.say, [i]: pick(q.out) }; } }); },
  fold() { const L = this.live, c = this.s.cur; if (!L || L.end) return; L.fold = true; L.t = Math.min(L.t, .5); L.log = 'あなたは札を伏せた。'; Sound.play('swap', { vol: .5 }); this.draw(); },
  tick(dt) {
    const L = this.live, c = this.s.cur; if (!L || !c || L.end) return; if ((L.t -= dt) > 0) return this.clock(); const me = RICH.length, C = RICH.map((q, i) => i).filter(i => i !== c.w && !L.out[i] && this.next(i));
    // 声を上げるか迷う。余裕のある人ほど早い。最後の声では、出せる人は必ずだれか上げる
    const v = L.l.v, W = C.filter(i => L.call >= 2 || Math.random() < (L.fold ? .9 : .38 + clamp((c.lim[i] - c.p) / v, 0, .45)));
    if (W.length && !(L.fold && c.w >= 0 && c.w !== me && Math.random() < .35)) {
      const i = pick(W), q = RICH[i], k = q.jump && Math.random() < q.jump && c.lim[i] >= this.ask(2) ? 2 : 1, n = this.ask(k), rest = (c.lim[i] - n) / v; this.bid(i, n); this.talk(i, pick(rest < .07 ? q.low : q.go), rest < .07 ? 'sad' : k > 1 ? 'smile' : 'n'); L.log = `${CAST[q.id].name}、${yen(n)}。`; Sound.play('stone', { vol: .5, rate: .95 }); this.drop(); return this.draw(1);
    }
    if (++L.call < 3) { L.t = L.fold ? .8 : AUC.call; L.log = c.w < 0 ? ['', `${yen(c.p)}、どなたか。`, 'いらっしゃいませんか。'][L.call] : `${yen(c.p)}。${['', '一度', '二度'][L.call]}……`; Sound.play('stone', { vol: .6, rate: .7 }); return this.draw(1); }
    this.close();
  },
  close() {
    const L = this.live, s = this.s, c = s.cur, l = L.l, me = c.w === RICH.length; L.end = true; if (me && !Kiwa.pay(c.p, 'auc', l.name)) { s.r[l.id] = 0; s.cur = null; Hunter.save(); this.res = { l, no: 1 }; this.live = null; return this.draw(); }
    s.r[l.id] = me ? 1 : c.w < 0 ? 0 : -(c.w + 1); s.cur = null; Sound.play('stone', { vol: 1, rate: .55 }); Sound.play('sniper', { vol: .35, rate: .5 }); if (me) { l.give(); s.won++; s.spent += c.p; if (l.k) Hunter.s.seen[l.k.id] = 1; Life.stat('auc'); Life.check(); } Hunter.save(); this.res = { l, p: c.p, me, w: c.w }; this.live = null;
    const show = () => { if (G.state !== 'auction') return; this.draw(1); if (me) { Sound.play('grand', { vol: .8 }); Sound.play('coin', { vol: .6, delay: .3 }); } }; if (me && l.cat === 'gun' && G.opt.fxs) { Spin.stop(); this.wait = 1; Show.cut({ it: l.k, isNew: true, lv: 1, back: 0 }, () => { this.wait = 0; show(); }); } else show();
  },
  run() { if (this.T) return; let was = performance.now(); this.T = setInterval(() => { const n = performance.now(), dt = Math.min(.3, (n - was) / 1000); was = n; if (G.state !== 'auction' || !this.live) { clearInterval(this.T); this.T = 0; return; } if (!document.hidden) this.tick(dt); }, 100); },
  // ---- 画面 ----
  open() { if (!this.here()) return Sound.play('dry', { vol: .5 }); this.tab = 'now'; this.res = this.live = null; Home.street = true; G.go('auction'); this.draw(); Sound.ui('uiGo'); this.warm(0); },
  // 金持ちたちの顔を、競りの前に少しずつ用意する
  warm(i) { if (G.state !== 'auction' || i >= RICH.length * 3) return; Folk.portrait(RICH[i % 5].id, ['n', 'sad', 'smile'][i / 5 | 0]); setTimeout(() => this.warm(i + 1), 60); },
  // 品の姿。銃は指で回せる立体、スキンとバイクも立体、部品は自分のバイクに付けて見せる
  bike(l) { const id = CARS[Bike.id]?.two && Bike.id !== 'v_zenith' && (l.cat !== 'wheel' || Tune.can(Bike.id).wheel) ? Bike.id : 'b_hayabusa', v = Tune.code0(Tune.of(id)); v[l.part[0]] = l.part[1]; if (l.cat === 'way') v[1] = 0; if (l.cat === 'trail') v[9] = 0; return { ...ITEM[id], code: Tune.make(v), run: l.cat === 'trail' ? l.part[1] === 11 ? 2 : 1 : 0, lot: l.id }; },
  // 札に載せる絵。ホイールと吸気筒は寄って、トレイルは走っているところを写す
  snap(l) {
    const k = this.bike(l), id = `lot_${l.id}_${k.id}_${k.code}`; if (Thumb.img[id]) return Thumb.img[id]; const m = Bike.model(k), S = Thumb.stage(), R = m.g.rig, run = k.run; S.add(m.root); if (run) S.add(Bike.night(run)); m.turn(l.cat === 'wheel' ? 3.4 : l.cat === 'way' ? .75 : .5); for (let i = 0; i < (run ? 36 : 1); i++) m.tick(run ? .05 : .001);
    const at = l.cat === 'wheel' ? [Math.max(0, ...Object.keys(R.p).filter(q => /^rw/.test(q)).map(q => R.p[q].at?.z || 0)) || .7, .36, .5] : l.cat === 'fun' ? [0, .52, .55] : l.cat === 'bit' ? [.12, .76, 1] : run ? [1.05, .6, 1.15] : [0, .56, .8], p = new V3(0, 0, at[0]).applyAxisAngle(new V3(0, 1, 0), m.root.rotation.y);
    const u = Thumb.img[id] = Thumb.shoot(360, 240, a => { const c = new THREE.PerspectiveCamera(27.5, a, .05, 60); c.position.set(p.x, at[1] + .55 * at[2], p.z + 4.5 * at[2]); c.lookAt(p.x, at[1], p.z); Post.render(G.R, S, c); }); m.free(); S.remove(m.root); if (run) S.remove(Bike._nt); return u;
  },
  see(l) { if (l.cat === 'gun') return '<div class="spin"></div>'; if (l.cat === 'gear') return `<div class="augr">${Thumb.of(l.k)}</div>`; if (l.cat === 'title') return `<div class="autt"><span class="auchip cnm">${Feat.chip({ t: l.id })}</span><b>${Card.mine().n}</b></div>`; const k = l.part ? this.K?.lot === l.id ? this.K : this.K = this.bike(l) : l.k; return `<div class="fit">${k.slot === 'skin' ? Skin.lazy(k) : `<img src="${Car.icon(k.id, k.code || '')}" alt="">`}</div>`; },
  mount(l) { const b = $('aubox'), s = b.querySelector('.spin'), f = b.querySelector('.fit'); if (s) { Fitting.stop(); Spin.mount(s, l.k); } else { Spin.stop(); f ? Fitting.mount(f, l.part ? this.K : l.k) : Fitting.stop(); } },
  thumb(l) { return l.cat === 'title' ? `<span class="auchip cnm">${Feat.chip({ t: l.id })}</span>` : l.part ? `<img src="${this.snap(l)}" alt="">` : l.cat === 'skin' ? Skin.lazy(l.k) : Thumb.lazy(l.k); },
  who(i) { return i === RICH.length ? 'あなた' : CAST[RICH[i].id].name; },
  clock() { const e = $('aubox').querySelector('.aut u'); if (e) e.style.transform = `scaleX(${clamp(this.live.t / AUC.call, 0, 1).toFixed(3)})`; },
  draw(fx) {
    const b = $('aubox'), s = this.s, T = [['now', '今夜の品'], ['book', '図録']]; if (this.live || this.res) $('autabs').innerHTML = `<span class="auw">使えるお金<b class="num">${yen(Kiwa.purse())}</b></span>`; else $('autabs').innerHTML = T.map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === this.tab}">${t}</button>`).join('') + `<span class="auw">使えるお金<b class="num">${yen(Kiwa.purse())}</b></span>`;
    if (this.live) return this.stage(b, fx); if (this.res) return this.done(b); this.shown = null; Spin.stop(); Fitting.stop(); b.className = `au${this.tab}`; const y = b.scrollTop;
    if (this.tab === 'book') { const n = LOTS.filter(l => l.own()).length; b.innerHTML = `<p class="aun">落とした品 <b class="num">${n} / ${LOTS.length}</b>${s.spent ? `　これまでに ${yen(s.spent)}` : ''}</p><div class="aubk">${LOTS.map(l => { const o = l.own(); return `<div class="${o ? 'has' : ''}"><i>${LOTCAT[l.cat]}</i><b>${o || s.L.includes(l.id) ? l.name : '？？？'}</b><small>${o ? '落札ずみ' : s.L.includes(l.id) ? '今夜の品' : 'まだ出ていない'}</small></div>`; }).join('')}</div>`; b.scrollTop = y; return; }
    const L = this.today().map(k => LOT[k]), ok = this.can(); if (!L.length) { b.innerHTML = '<div class="aue"><h3>出せる品が、もうありません</h3><p>すべての一点物が、あなたのものになりました。</p></div>'; return; }
    b.innerHTML = `<div class="aul">${L.map(l => { const r = s.r[l.id], cur = s.cur?.id === l.id, own = l.own(); return `<article class="${r !== undefined ? 'auend' : ''} ${l.big ? 'aubig' : ''}"><div class="aup">${this.thumb(l)}</div><small>${l.sub}</small><h3>${l.name}</h3><p>${l.text}</p><dl><dt>相場</dt><dd class="num">${this.man(l.v * .7)}〜${this.man(l.v * 1.15)}</dd></dl>${r !== undefined ? `<button disabled>${r === 1 ? '落札ずみ' : r < 0 ? `${this.who(-r - 1)}が落札` : '流れた'}</button>` : own ? '<button disabled>持っている</button>' : !ok ? `<button disabled>評判 Lv.${AUC.lv} から</button>` : `<button class="go" data-au="go:${l.id}" ${s.cur && !cur ? 'disabled' : ''}>${cur ? '競りに戻る' : '競りに出る'}<small class="num">${yen(this.first(l))}から</small></button>`}</article>`; }).join('')}</div><p class="aun">品は毎日0時に入れ替わります（あと${this.left()}）。落とせなかった品は、また別の日に出ます。支払いは手持ちから、足りない分は口座から。</p>`;
  },
  man(v) { return `${Math.round(v / 10000).toLocaleString()}万`; },
  stage(b, fx) {
    const L = this.live, c = this.s.cur, l = L.l, me = RICH.length, mine = c.w === me, st = this.step(l), P = Kiwa.purse(), bt = (k, t) => { const n = this.ask(k), no = mine || L.fold || P < n; return `<button data-au="bid:${k}" class="${k === 1 ? 'go' : ''}" ${no ? 'disabled' : ''}>${t}<b class="num">${yen(n)}</b></button>`; };
    if (this.shown !== l.id) { this.shown = l.id; b.className = 'aulive'; b.innerHTML = `<div class="aus"><div class="ausee">${this.see(l)}</div><h3><small>${l.sub}</small>${l.name}</h3><span class="aumk">相場 ${this.man(l.v * .7)}〜${this.man(l.v * 1.15)}</span></div><div class="aur"></div><div class="auq"></div>`; this.mount(l); }
    b.querySelector('.aur').innerHTML = `<p class="aulg" role="status">${L.log}</p><p class="ausy">${Object.keys(L.say).slice(-1).map(i => `<b style="color:${CAST[RICH[i].id].col}">${this.who(+i)}</b>「${L.say[i]}」`).join('')}</p><div class="auv ${mine ? 'me' : ''} ${fx ? 'pop' : ''}"><small>${c.w < 0 ? '始まりの値' : `いまの買い手　${this.who(c.w)}`}</small><strong class="num">${yen(c.p)}</strong></div><div class="aut"><u></u>${[1, 2, 3].map(i => `<i class="${L.call >= i ? 'on' : ''}">${['', '一度', '二度', '落札'][i]}</i>`).join('')}</div>
      <div class="aub">${bt(1, c.w < 0 ? '札を上げる' : '1声上げる')}${bt(3, '3声まとめて')}${bt(6, '6声まとめて')}<button data-au="fold" ${mine || L.fold ? 'disabled' : ''}>${L.fold ? '見送り中' : '降りる'}</button></div>`;
    b.querySelector('.auq').innerHTML = RICH.map((q, i) => `<div class="${c.w === i ? 'on' : ''} ${L.out[i] ? 'out' : ''}"><img src="${Folk.portrait(q.id, L.mood[i] || 'n')}" alt=""><b>${CAST[q.id].name}</b>${L.out[i] ? '<em>降りた</em>' : ''}</div>`).join(''); this.clock();
  },
  done(b) {
    const R = this.res, l = R.l, q = !R.me && !R.no && R.w >= 0 && RICH[R.w], left = this.s.L.some(k => this.s.r[k] === undefined && !LOT[k].own()); this.shown = null; b.className = 'audone'; b.innerHTML = `<div class="aus ${R.me ? 'won' : ''}"><div class="ausee">${this.see(l)}</div>${R.me ? '<span class="austp" aria-hidden="true">落札</span>' : ''}</div><div class="aud"><small>${R.me ? 'SOLD TO YOU' : R.no ? 'CANCELLED' : 'SOLD'}</small><h3>${R.me ? `「${l.name}」を落とした` : R.no ? 'お金が足りず、取り消しになった' : R.w < 0 ? 'だれも札を上げなかった' : `${CAST[q.id].name}が落とした`}</h3>${R.p ? `<strong class="num">${yen(R.p)}</strong>` : ''}<p>${R.me ? `世界にひとつの品です。${l.got}` : q ? `「${pick(q.win)}」<br>この品は、また別の日に出てきます。` : 'この品は、また別の日に出てきます。'}</p><button class="go" data-au="list">${left ? 'ほかの品を見る' : '戻る'}</button></div>`; this.mount(l);
  },
  click(e) {
    const t = e.target.closest('[data-t]'), b = e.target.closest('button[data-au]'); if (t) { this.tab = t.dataset.t; Sound.ui('uiTab'); $('aubox').scrollTop = 0; return this.draw(); } if (!b || b.disabled) return; const [a, x] = b.dataset.au.split(':');
    if (a === 'go') return this.begin(x); if (a === 'bid') return this.mine(+x); if (a === 'fold') return this.fold(); if (a === 'list') { this.res = null; Sound.ui('uiBack'); this.draw(); }
  },
  init() { $('aubox').onclick = $('autabs').onclick = e => this.click(e); },
};

// ---- 会場の人たち ----
Object.assign(CAST, {
  kujaku: { name: 'クジャク', org: '闇オークション　競り人', bio: '木槌ひとつで夜を仕切る。どの品がどこから来たかは、聞かれても値段で答える。', col: '#e0ac48', v: .94, look: { top: 0x1a1622, inn: 0xf4efe4, pants: 0x15121c, coat: 1, tie: 0xa01c30, hair: 0x1c5a60, tip: 0x3ac0a8, hs: 'slick', eye: 'narrow', iris: ['#0c3a3a', '#4ae0c0'], skin: 0xf0d0b4 }, at: {} },
  gouda: { name: 'ゴウダ', org: '剛田鋼業　社長', bio: '街の鉄の半分を動かす社長。欲しいと言ったら引かないので、社員が値札を隠して回る。', col: '#ff8a4a', v: .7, lite: 1, look: { big: 1, top: 0x6a2a1a, inn: 0xf0e0c0, pants: 0x2a2024, coat: 1, tie: 0xe0a030, hair: 0x4a4a50, hs: 'back', beard: 0x4a4a50, eye: 'sharp', iris: ['#3a1c0c', '#d88a3a'], skin: 0xd8a078 }, at: {} },
  miyabi: { name: 'ミヤビ', org: '老舗呉服　七代目', bio: '蔵を十二持つ呉服屋の主。声を荒げたところを、番頭も見たことがない。', col: '#c98aff', v: 1, lite: 1, look: { f: 1, top: 0x3a1c4a, inn: 0xf0e4f4, pants: 0x2a1836, scarf: 0xd8b060, hair: 0x18121c, hs: 'bun', eye: 'soft', iris: ['#3a1c4a', '#b890e0'], skin: 0xffe8dc }, at: {} },
  viola: { name: 'ヴィオラ', org: '極光歌劇場　歌手', bio: '席が毎晩埋まる歌い手。気分で札を上げ、気分で降りる。払いは必ず現金。', col: '#ff78b4', v: 1.16, lite: 1, look: { f: 1, top: 0xc02a5a, inn: 0xfff0f4, pants: 0x2a1420, skirt: 0xc02a5a, hair: 0xf0d088, tip: 0xff9ac0, hs: 'long', eye: 'wide', iris: ['#5a1c3a', '#ff8ab4'], skin: 0xffe0d0 }, at: {} },
  shirogane: { name: 'シロガネ', org: '白銀投資　代表', bio: '品ではなく値動きを集めている。負けた夜も、損はしていないと言う。', col: '#b8d0f0', v: .98, lite: 1, look: { top: 0x3a4a62, inn: 0xf4f6fa, pants: 0x28323e, tie: 0x5a8ac0, hair: 0xd8dce6, tip: 0xffffff, hs: 'short', glasses: 'clear', eye: 'narrow', iris: ['#2a4a6a', '#a0c8f0'], skin: 0xfbe0d0 }, at: {} },
  dairi: { name: '代理人', org: '名を出さない客の代理', bio: '受話器を耳から離さない。だれの代理かは、代理人も知らないらしい。', col: '#8a94a8', v: .84, lite: 1, look: { top: 0x101218, inn: 0xe8e8ec, pants: 0x101218, coat: 1, tie: 0x101218, hair: 0x101014, hs: 'slick', glasses: 0x0a0c10, headset: 1, iris: ['#101014', '#606874'], skin: 0xe8c8b0 }, at: {} },
});
HOURS.auction = { who: 'kujaku', on: DAY4 }; HOURS_BY.kujaku = 'auction'; Enter.BELL.auction = 'creak';
{
  const go = ['今夜の品を見せてくれ', null, { do: () => Talk.end(() => Auc.open()), tag: '競り' }], one = (hi, more) => ({ start: [[null, 'hub']], nodes: { hub: { r: hi.map(t => [t]), ch: [['集めているのか', 'why'], ['邪魔したな', null]] }, why: { t: more, ch: [['そうか', null]] } } });
  Object.assign(TALK, {
    kujaku: { start: [[() => !MET('kujaku'), 'first'], [null, 'hub']], nodes: {
      first: { t: ['ようこそ。ここでは、名前より先に値段を名乗っていただきます。', 'smile|並ぶのは、世界にひとつの品ばかり。落とした方のほかは、二度と手にできません。'], ch: [go, ['どうやって競るんだ', 'how'], ['見ているだけだ', 'hub']] },
      hub: { r: [['いらっしゃいませ。木槌は、よく乾いております。'], ['smile|皆さま、もうお揃いです。財布の紐は、どなたも緩い。'], ['今夜の品は、今夜だけ。明日には別の三つです。']], ch: [go, ['どうやって競るんだ', 'how'], ['常連のことを聞く', 'who'], ['また来る', null]] },
      how: { t: ['札を上げて、だれも続かなければ、私が三度打ちます。三度目で、あなたの物です。', '皆さま、始まる前に、出せる額を心に決めておいでです。顔色と口ぶりを、よくご覧なさい。', 'smile|一度に大きく上げるのも手です。怯む方も、かえって燃える方もいらっしゃいますが。', 'お代は落とした時だけ。手持ちで足りなければ、口座から頂戴します。'], ch: [go, ['わかった', 'hub']] },
      who: { t: ['ゴウダ様とヴィオラ様は、煽られると熱くなる。シロガネ様は、逆に冷めます。', '代理人の方の懐は、どなたにも読めません。……ミヤビ様は、着物と柄には目がない。'], ch: [['覚えておく', 'hub']] },
    } },
    gouda: one(['おう。今夜は譲らんぞ。', 'この椅子、鉄が足りんな。'], ['玄関に置く物を集めとる。客が驚く顔が、いちばんの利息だ。']),
    miyabi: one(['ごきげんよう。足もとに、お気をつけて。', 'お着物、よう似合わはると思いますえ。'], ['蔵の品は、出して眺めてこそ。しまうだけなら、石でも同じどす。']),
    viola: one(['あら、サイン？　今夜は客よ、お互いに。', 'ここの照明、私の楽屋より上等なの。'], ['舞台は一晩で消えるでしょ。だから、消えない物がほしくなるの。']),
    shirogane: one(['こんばんは。三分だけなら、話せます。', '本日の適正価格は、把握ずみです。'], ['集めているのは記録です。いつ、だれが、いくら払ったか。それだけは値下がりしません。']),
    dairi: one(['……少々お待ちを。いま、つながっています。', '私は何も決めておりません。'], ['主に会ったことはございません。声だけです。……声も、近ごろは聞いておりません。']),
  });
}
MSGS.push({ id: 'aucin', from: 'kujaku', if: () => Life.peak() >= AUC.lv, t: ['評判は、かねがね。臨海地区の第五倉庫で、毎日、小さな競りを開いております。', 'smile|並ぶのは一点物だけ。お越しの際は、財布を重くしておいでください。'], g: ['map', 'bay', '臨海地区を見る'] });
FEATS.push({ id: 'auc1', g: 'town', r: 2, name: '木槌の響き', text: '闇オークションで1つ落とす', f: () => Auc.s.won, n: 1 }, { id: 'auc10', g: 'town', r: 3, name: '競り場の常連', text: '闇オークションで10個落とす', f: () => Auc.s.won, n: 10 }, { id: 'aucall', g: 'town', r: 4, name: '一点物の王', text: '闇オークションの品を、すべて落とす', f: () => LOTS.filter(l => l.own()).length, n: LOTS.length });

// ---- 会場。臨海第三倉庫の隣の、赤れんがの倉庫。外は倉庫のまま、中だけが劇場 ----
SWAPS.push({ p: [128, 43], side: 'n', id: 'auction', name: '臨海第五倉庫', f: 'inAuction' }); FAC.auction = ['競売所', '#ffc84a', 'gavel', 1]; FACI.gavel = 'M9 4l7 7M6 7l7 7M7.500 5.500L14.500 12.500M12 10l8 8-2 2-8-8M3 20h9';
City.inAuction = function (W, r, L, q, h) {
  const w = L.w / 2, D = L.d, G9 = 0xd8a43c, R9 = 0x7a1424, K0 = 0x17131c; this.shell(W, r, L, q, h, { out: 0xa85444, trim: 0x2a1418, floorM: 'wood', floor: 0x3a2220, inn: 0x3c1620, ceil: 0x1c1218, light: 0xffdca0, icon: '競', mat: 'brick', top: 0xa85444, neon: .12, door: 0, dw: 3, ww: 0, faces: { n: 'road', s: 'road', w: 'road', e: 'road' } });
  L.B('cloth', 0, .055, D / 2 - .6, 2.6, .012, D - 5.6, R9); for (const s of [-1, 1]) L.B('metal', s * 1.34, .055, D / 2 - .6, .06, .014, D - 5.6, G9);
  // 舞台と緞帳
  const S = D - 3.1; L.B('wood', 0, 0, S + .6, w * 2 - 3, .3, 4, 0x2a1614, 1); L.B('metal', 0, .3, S - 1.4, w * 2 - 3, .035, .08, G9); L.B('lit', 0, .08, S - 1.42, w * 2 - 3.4, .05, .03, 0xffb84a); for (let i = 0; i < 26; i++) { const a = -w + 1.9 + i * (w * 2 - 3.8) / 25; L.add('cloth', Cyl(.24, .28, 3.1, 10), a, 1.86, D - .72, i % 2 ? 0x8a1a2c : 0x661020); } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) L.add('cloth', Cyl(.17, .23, 3.1, 10), s * (w - 1.5 + i * .02), 1.86, S - 1 + i * .5, i % 2 ? 0x8a1a2c : 0x661020); L.B('metal', 0, 3.36, S + .5, w * 2 - 2.6, .1, 4, K0); L.B('metal', 0, 3.06, S - 1.4, w * 2 - 2.8, .36, .08, R9); L.B('metal', 0, 3.02, S - 1.45, w * 2 - 2.8, .05, .04, G9);
  // 演台と、品を置く台
  L.B('wood', -2.6, .3, S - .3, 1.3, 1.12, .7, 0x3a1c14, 1); L.B('wood', -2.6, 1.42, S - .3, 1.46, .06, .86, 0x5a2c1c); L.B('metal', -2.6, .55, S - .67, .8, .6, .02, G9); L.B('lit', -2.6, .82, S - .69, .34, .06, .01, 0xffe0a0); L.add('wood', Cyl(.055, .055, .17, 14), -2.3, 1.53, S - .4, 0x7a3018, 0, 0, Math.PI / 2); L.add('wood', Cyl(.016, .016, .3, 8), -2.3, 1.5, S - .26, 0x9a5a30, Math.PI / 2); L.add('wood', Cyl(.1, .11, .03, 16), -2.75, 1.465, S - .42, 0x5a2414);
  L.B('metal', 1.4, .3, S - .1, 1.6, .7, 1.6, K0, 1); L.B('metal', 1.4, 1, S - .1, 1.72, .06, 1.72, G9); L.B('cloth', 1.4, 1.06, S - .1, 1.5, .03, 1.5, 0x5a1020); L.add('metal', Cyl(.02, .02, .5, 8), 1.4, 1.33, S - .1, G9); L.add('lit', new THREE.OctahedronGeometry(.26), 1.4, 1.86, S - .1, 0x8affe0); for (const i of [-1, 1]) for (const j of [-1, 1]) L.B('metal', 1.4 + i * .74, 1.08, S - .1 + j * .74, .04, 1.4, .04, G9); L.B('metal', 1.4, 2.46, S - .1, 1.56, .06, 1.56, G9); L.glow(1.4, S - 2.2, 5, 0x6a4a1c); L.glow(-2.6, S - 1.8, 4, 0x5a3014);
  // 客席。常連の椅子は、前の列に5つ
  const seat1 = (a, b, c) => { L.B('cloth', a, .36, b, .74, .14, .7, c, 1); L.B('cloth', a, .46, b - .33, .74, .78, .14, c); L.B('metal', a, 1.23, b - .33, .8, .05, .18, G9); for (const s of [-1, 1]) { L.B('wood', a + s * .38, .3, b, .08, .36, .7, 0x2a1410); for (const t of [-.28, .28]) L.B('metal', a + s * .33, 0, b + t, .05, .36, .05, G9); } };
  const F = S - 4.4, X = [-w + 2.2, -w + 4.2, -2.4, 2.4, w - 3.2]; for (const b of [F - 2.4, F - 4.6]) for (const a of [-w + 2.2, -w + 4.2, -w + 6.2, w - 6.2, w - 4.2, w - 2.2]) seat1(a, b, 0x5a1424); X.forEach(a => seat1(a, F + .2, 0x8a1a2c));
  L.seat('kujaku', -2.6, S + .5, 0, q.name); for (const t in CAST.kujaku.at) { const p = CAST.kujaku.at[t]; p[4] ||= 'idle'; p[5] = .3; } // 舞台の高さ
  RICH.forEach((p, i) => { L.seat(p.id, X[i], F + 1.1, 2, q.name); });
  // 金の灯り
  for (const [a, b] of [[0, F - 3.4], [0, F + 1.4]]) { L.add('metal', Cyl(.02, .02, .6, 6), a, 3.2, b, G9); L.add('metal', new THREE.TorusGeometry(.62, .03, 6, 28).rotateX(Math.PI / 2), a, 2.86, b, G9); L.add('metal', new THREE.TorusGeometry(.34, .024, 6, 22).rotateX(Math.PI / 2), a, 3.02, b, G9); for (let i = 0; i < 10; i++) { const t = i / 10 * 6.2832; L.add('lit', new THREE.SphereGeometry(.05, 8, 6), a + Math.cos(t) * .62, 2.94, b + Math.sin(t) * .62, 0xffe0a0); L.add('glass', new THREE.OctahedronGeometry(.035), a + Math.cos(t + .3) * .5, 2.74, b + Math.sin(t + .3) * .5, 0xd8f0ff); } L.glow(a, b, 6, 0x5a3a18); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = 2.2 + i * 2.6; L.B('metal', s * (w - .36), 1.7, b, .06, .5, .2, G9); L.B('lit', s * (w - .42), 1.95, b, .1, .22, .14, 0xffd890); }
  L.spot('aucs', 0, S - 2.5, '今夜の品を見る', 'auction', 1.6); const [x, z] = L.at(0, -.2); Auc.sg = { x, z, ry: L.ry }; const [x2, z2] = L.at(1.4, D - 1.05); Auc.sg2 = { x: x2, z: z2, ry: L.ry };
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(City, 'dress', (g, S, m) => { g(S, m); const s = Auc.sg, t = Range.text; if (!s) return; Range.board(t([['第五倉庫', 74, 78], ['関係者のほか、立ち入りを禁ず', 148, 28, '#c8a878']], 620, 190, '#1a1014', '#ffd070'), 3.4, 1.04, s.x + Math.sin(s.ry) * .3, 3.5, s.z + Math.cos(s.ry) * .3, s.ry, G.scene, 1.15); });
  Object.assign(Roam.DO, { auction: () => Auc.open() }); Object.assign(Roam.ACT, { auction: FACI.gavel });
  wrap(Hunter, 'fresh', g => ({ ...g(), auc: Auc.fresh() })); wrap(Hunter, 'read', function (g, o) {
    // v91 のファンネルは人に付ける品だった。持ち物と出品の印を、バイクの部品の印へ書きかえる
    const old = { bt_hane: 'b1', bt_hachi: 'b2', bt_tate: 'b3' }, A = o.auc; if (Array.isArray(A?.L)) o = { ...o, auc: { ...A, L: A.L.map(k => old[k] || k), r: Object.fromEntries(Object.entries(A.r || {}).map(([k, v]) => [old[k] || k, v])), cur: A.cur && { ...A.cur, id: old[A.cur.id] || A.cur.id } } };
    g(o); for (const k in old) if (o.owned?.[k]) Life.s.bown[old[k]] = 1; this.s.auc = Auc.load(o.auc);
  });
  // 競りの最中に戻るを押したら、まず札を伏せる。もう一度で出る（競りは残り、続きから戻れる）
  wrap(Home, 'back', g => { if (G.state === 'auction') { if (Auc.wait) return; if (Auc.res) { Auc.res = null; return Auc.draw(); } if (Auc.live && !Auc.live.ask) { Auc.live.ask = 1; Auc.live.log = 'もう一度「戻る」を押すと、席を立ちます。続きは、あとでもできます。'; Sound.ui('uiTap'); return Auc.draw(); } Auc.live = null; Auc.shown = null; } return g(); });
  wrap(Shop, 'init', g => { g(); Auc.init(); });
}
