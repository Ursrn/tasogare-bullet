// 実績と称号：実績の追加分、分類と格、達成のしらせ、マイページの一覧。達成した実績の名前は、そのまま称号として名札に付けられる
// 実績を足すときは FEATS.push するだけでよい。g: 分類（FEATG）、r: 格 1〜4（銅、銀、金、極）、s: 達成するまで名前と条件を伏せるときのヒント。g と r を省くと「街」と銅
// 数えるものは Life.stat(名前)、持ち物などから計算できるものは f に書く。達成の記録は Life.s.flags の f_（id）
const FEATG = [['all', 'すべて'], ['fight', '戦い'], ['foe', '賞金首'], ['job', '仕事'], ['gacha', 'ガチャ'], ['town', '街'], ['skill', '腕試し'], ['pal', '仲間']], FEATR = ['', '銅', '銀', '金', '極'];
{ // これまでの実績の分類と格
  const S = { fight: { k50: 1, k300: 2, h50: 2 }, foe: { mis: 2, heat: 2, heat5: 3 }, job: { j1: 1, j20: 2, esc: 1, pro: 1, res: 1, sto: 2, bk5: 1, bk25: 2, bkall: 4, lv30: 3 }, town: { met: 1, inf: 2, dis: 1, yam: 1, kyo: 1, fur: 1, drv: 1, gaz: 1, gif: 1, toy: 1, eat: 1, fug1: 1, fug2: 2, fug3: 3 }, skill: { rng: 2, tek1: 2, tek7: 4, bench: 2 }, pal: { trio: 3 } };
  for (const g in S) for (const id in S[g]) { const f = FEATS.find(f => f.id === id); if (f) { f.g = g; f.r = S[g][id]; } }
  const beat = L => L.filter(b => Life.n('b_' + b.name)).length, n = L => L.length, dire = DIRE.filter(d => d.boss).map(d => d.boss), RASE = '夜叉面のラセツ', titan = Object.keys(TITANS).filter(k => !TITANS[k].raid);
  const sk = () => Object.keys(Hunter.s.skins).filter(k => ITEM[k]?.star), bk = () => BIKES.filter(k => k.star && !k.raid && !k.auc && !k.real && Life.s.bikes[k.id]), six = () => [...sk().map(k => ITEM[k]), ...bk(), ...BIKES.filter(k => k.real && Life.s.bikes[k.id])].filter(k => k.star === 6 && !k.shop && !k.raid && !k.auc).length, pairs = Object.keys(JOBS).filter(k => JOBS[k].tab === 'pair'), gold5 = ITEMS.filter(i => isGun(i) && i.star === 5 && !i.lim);
  const add = (g, L) => { for (const [id, r, name, text, k, n, s] of L) FEATS.push({ id, g, r, name, text, n, ...(typeof k === 'function' ? { f: k } : { k }), ...(s ? { s } : {}) }); };
  add('fight', [
    ['k1000', 3, '千の引き金', '敵を1,000人倒す', 'kills', 1000], ['k3000', 4, '夜を空にした者', '敵を3,000人倒す', 'kills', 3000], ['h300', 3, '外さない眼', 'ヘッドショットで300人倒す', 'heads', 300], ['h1000', 4, '一点の理', 'ヘッドショットで1,000人倒す', 'heads', 1000],
    ['cmb5', 2, '止まらない指', '5人を続けざまに倒す', 'combo', 5], ['cmb10', 3, '途切れない銃声', '10人を続けざまに倒す', 'combo', 10], ['kn20', 2, '袖口のナイフ', 'ナイフで20人倒す', 'knife', 20],
  ]);
  add('foe', [
    ['w6', 2, '手配書の完済', `街の賞金首${n(WANTED)}人を、全員倒す`, () => beat(WANTED), n(WANTED)], ['duel4', 2, '先に抜いた方', `一対一の決闘の相手${n(DUEL)}人を、全員倒す`, () => beat(DUEL), n(DUEL)], ['dire', 3, '黒幕の天敵', `黒幕の刺客${n(dire)}人（${dire.map(b => b.name).join('、')}）を倒す`, () => beat(dire), n(dire)],
    ['bkb', 4, '大物食い', `依頼帳の大物${n(BOOKBOSS.filter(b => !b.z))}人を、全員倒す`, () => beat(BOOKBOSS.filter(b => !b.z)), n(BOOKBOSS.filter(b => !b.z))], ['rase', 3, '鬼の面を割る', `${RASE}を倒す`, 'b_' + RASE, 1], ['rase1', 4, '夜叉を独り', `相棒も友達も連れずに、${RASE}を倒す`, 's_' + RASE, 1], ['solo10', 3, '一匹狼', '相棒も友達も連れずに、大物を10回倒す', 'solo', 10],
    ['ti4', 3, '長い夜の果て', `大型ボス${n(titan)}体を、すべて倒す`, () => titan.filter(k => Hunter.s.saga.won[k]).length, n(titan)], ['ti15', 3, '巨影狩り', '大型ボスを15回倒す', 'titan', 15],
  ]);
  add('job', [
    ['j100', 3, '看板いらず', '街の仕事を100件終える', 'jobs', 100], ['j300', 4, '眠らない稼業', '街の仕事を300件終える', 'jobs', 300], ['lv10', 1, '噂の新顔', '評判 Lv.10 になる', () => Life.level(), 10], ['lv20', 2, '通り名持ち', '評判 Lv.20 になる', () => Life.level(), 20], ['g100k', 2, '閉まらない財布', '通算で100,000 G 稼ぐ', () => Hunter.s.total, 100000], ['g1m', 4, '百万の夜', '通算で1,000,000 G 稼ぐ', () => Hunter.s.total, 1000000],
  ]);
  add('gacha', [
    ['gp100', 1, '運試しの常連', 'ガチャを通算100回引く', 'gpull', 100], ['gp500', 2, '沼の歩き方', 'ガチャを通算500回引く', 'gpull', 500], ['gp1000', 3, '沼の住人', 'ガチャを通算1,000回引く', 'gpull', 1000],
    ['dup10', 1, 'また会った', 'ガチャで10回かぶる', 'dup', 10], ['dup100', 3, '腐れ縁', 'ガチャで100回かぶる', 'dup', 100], ['dup500', 4, 'かぶりの帝王', 'ガチャで500回かぶる', 'dup', 500], ['dupall', 3, '見覚えのある十枚', '10連の中身が、すべてかぶる', 'dup10', 1, '10連を引いたときの、ある意味すごい結果'],
    ['six1', 3, '六つ星の証', 'ガチャの★6を1つ手に入れる', six, 1], ['six5', 4, '星を集める者', 'ガチャの★6を5つ手に入れる', six, 5], ['sk10', 2, '衣装持ち', 'スキンを10着そろえる', () => sk().length, 10], ['sk30', 3, '千の顔', 'スキンを30着そろえる', () => sk().length, 30], ['bk10', 2, '車庫が足りない', 'ガチャのバイクを10台そろえる', () => bk().length, 10], ['bkfull', 4, '全台、揃い踏み', 'ガチャのバイクをすべてそろえる', () => bk().length, BIKES.filter(k => k.star).length],
    ['max1', 2, '使い込んだ一丁', '武器を1つ、Lv.5まで強化する', () => Object.keys(Hunter.s.owned).some(k => isGun(ITEM[k]) && Hunter.s.owned[k] >= PULL.maxLv) ? 1 : 0, 1], ['gun5', 4, '金色の銃架', 'いつでも出る★5の武器を、すべてそろえる', () => gold5.filter(i => Hunter.s.owned[i.id]).length, gold5.length], ['broke', 1, 'すっからかん', 'ガチャを引いて、所持金が100 G を切る', 'broke', 1, '引いたあとの財布が、とても軽い'],
  ]);
  add('town', [
    ['day30', 2, '三十回目の夕焼け', '黄昏市で30日目を迎える', () => Life.s.day, 30], ['day100', 3, '黄昏の住人', '黄昏市で100日目を迎える', () => Life.s.day, 100], ['tk100', 2, '聞き上手', '街の人と100回話す', 'talk', 100], ['pc5', 1, '仲裁屋', '街のけんかを5回おさめる', 'peace', 5], ['km50', 2, '環状の常連', '自分の車やバイクで50km走る', () => Math.floor(Life.n('km')), 50], ['km200', 3, '夜を走りきる', '自分の車やバイクで200km走る', () => Math.floor(Life.n('km')), 200],
    ['tr10', 1, '始発から終電まで', '電車に10回乗る', 'train', 10], ['iro5', 2, '玉虫のお得意様', '服屋「玉虫」の色違いを5着買う', () => DYES.filter(Dye.has).length, 5], ['bs1', 1, '溜まり場の合鍵', 'アジトに入る', 'base', 1], ['dic20', 2, '丁か半か', '壺振りの勝負を20回する', 'dice', 20], ['fw', 3, '見られている', '旧払暁市で、窓の人影に気づく', 'fwatch', 1, '旧払暁市のどこかで、だれかと目が合う'],
  ]);
  add('skill', [
    ['rc1', 1, 'はじめてのチェッカー', 'バイクレースを1回走りきる', 'raced', 1], ['rcg', 3, '金色の轍', `バイクレースの${n(RACES)}コースすべてで、金メダルを取る`, () => RACES.filter(c => Race.s.got[c.id] & 4).length, n(RACES)], ['rngs', 3, '的の真ん中', '射撃場の3種目すべてで S を取る', () => Object.keys(COURSES).filter(k => Range.hi(k) && Range.rank(k, Range.hi(k)) === 'S').length, n(Object.keys(COURSES))],
  ]);
  add('pal', [
    ['co1', 1, '背中合わせ', '友達と一緒に、仕事を1件終える', 'cojob', 1], ['co20', 2, 'いつもの顔ぶれ', '友達と一緒に、仕事を20件終える', 'cojob', 20], ['co100', 4, '言葉のいらない仲', '友達と一緒に、仕事を100件終える', 'cojob', 100], ['cosafe', 3, '一度も倒れない背中', '友達と一緒に、危険度6以上の仕事を倒れずに終える', 'cosafe', 1], ['pair3', 3, '二人でひとつ', `2人用の依頼を、${n(pairs)}種類とも達成する`, () => pairs.filter(k => Life.n('j_' + k)).length, n(pairs)], ['rw5', 2, '友達の前を走る', '友達とのレースで5回勝つ', 'racewin', 5],
  ]);
  FEATS.push({ id: 'ft50', g: 'town', r: 4, name: '称号の蒐集家', text: '実績を50個達成する', f: () => Feat.count(), n: 50 });
}
const Feat = {
  tab: 'all', focus: null, T: null,
  of(id) { return FEATS.find(f => f.id === id); },
  ok(f) { return Life.flag('f_' + f.id) || Life.val(f) >= f.n; },
  count() { return FEATS.filter(f => Life.flag('f_' + f.id)).length; },
  // 称号の札。格で色が変わる。id が rank（通算の賞金で決まる格）のときは、色を付けない
  chip(c) { const t = Card.title(c); return this.top(c.t) ? `<small class="${this.cls(c.t)}${G.opt.fxs && !Gfx.lite ? ' mv' : ''}"><span class="gk" aria-hidden="true">極</span><span class="gt">${t}</span></small>` : `<small class="${this.cls(c.t)}">${t}</small>`; },
  top(id) { return this.of(id)?.r === 4; },
  cls(id) { return id === 'rank' ? '' : 'tg tg' + (this.of(id)?.r || 1); },

  // ---- 達成の確認 ----
  // ガチャの演出の間は知らせない。結果が先にわかってしまうため
  get hush() { return VA.busy || DOS.on || !$('reveal').hidden || !$('gcut').hidden; },
  // まだ達成にしていないものを達成にして返す。実績の数で決まる実績があるので、増えなくなるまで見る
  take() { const out = []; for (let k = -1; k !== out.length;) { k = out.length; for (const a of FEATS) if (!Life.flag('f_' + a.id) && Life.val(a) >= a.n) { Life.set('f_' + a.id); out.push(a); } } return out; },
  check() {
    if (this.hush) return; const L = this.take(); if (!L.length) return; if (L.length > 3) this.many(L); else for (const a of L) Link.on('feat', a);
    if (G.state === 'play') { for (const a of L.slice(0, 3)) G.feed(`実績「${a.name}」`); Sound.play('coin', { vol: .5 }); } Hunter.save(); if (G.state === 'profile' && !Card.edit) Home.profile();
  },
  many(L) { Link.note('profile', `実績を${L.length}個達成`, `「${L[0].name}」など。称号として名札に付けられます`, { k: 'feats', one: 1 }); },
  // 起動したとき。実績が増えた版でも、これまでの記録で届いているものは1通にまとめて知らせる
  begin() {
    const s = Life.s, t = s.stat; if (!Life.flag('ftseed')) { // 数えはじめる前の分は、残っている記録から確実にわかるだけ足す
      const h = Hunter.s, own = Object.keys(h.owned).filter(k => ITEM[k]?.star && !ITEM[k].made).length, sk = Object.keys(h.skins).filter(k => ITEM[k]?.star && !ITEM[k].shop).length, bk = Math.max(s.blog.length, Object.keys(s.bikes).filter(k => ITEM[k]?.star).length);
      t.gpull = (t.gpull || 0) + h.pulls + sk + bk; t.dup = (t.dup || 0) + Math.max(0, h.pulls - own) + s.blog.filter(q => !q[2]).length; Life.set('ftseed'); }
    const L = this.take(); if (L.length > 1) this.many(L); else if (L.length) Link.on('feat', L[0]); Hunter.save(); if (!this.T) this.T = setInterval(() => this.tick(), 500);
  },
  // 相棒や友達と一緒に戦ったかどうかを、仕事に書いておく
  tick() { if (document.hidden) return; const j = Roam.job; if (j && j.stage !== 'go' && (Coop.on || Buddy.out)) j.help = 1; if ((this.n = (this.n || 0) + 1) % 6 === 0) Life.check(); },
  // ---- 数える ----
  pulled(out) { if (!out?.length) return out; const t = Life.s.stat, d = out.filter(r => !r.isNew).length, up = (k, n) => { t[k] = (t[k] || 0) + n; }; up('gpull', out.length); up('dup', d); if (d === out.length && d >= 10) up('dup10', 1); if (Hunter.s.money < 100) up('broke', 1); Hunter.save(); return out; },
  // j: 終えた仕事、co: 友達と一緒だったか、boss: 大物の名前
  worked(j, co, boss) { if (co) { Life.stat('cojob'); if (j.hard >= 6 && !j.falls) Life.stat('cosafe'); } if (boss && !co && !j.help) { Life.stat('solo'); Life.stat('s_' + boss); } },

  // ---- マイページの一覧 ----
  open(id) { const f = id && this.of(id); this.focus = f ? f.id : null; if (f) { this.tab = 'all'; Card.edit = false; } Home.profile(); if (f) $('feats').querySelector(`[data-id="${f.id}"]`)?.scrollIntoView({ block: 'center' }); },
  row(f) {
    const ok = this.ok(f), v = Math.min(f.n, Life.val(f)), hide = f.s && !ok, on = ok && Card.mine().t === f.id, r = f.r || 1; const h = `<b>${hide ? '？？？' : f.name}</b><p>${hide ? `ヒント：${f.s}` : f.text}</p>`;
    return ok ? `<button class="ft ok r${r} ${on ? 'on' : ''} ${this.focus === f.id ? 'fc' : ''}" data-ft="${f.id}" data-id="${f.id}" aria-pressed="${on}"><i>${FEATR[r]}</i>${h}<span>${on ? '名札に付けています' : 'タップで名札に付ける'}</span></button>`
      : `<div class="ft r${r}" data-id="${f.id}"><i>${FEATR[r]}</i>${h}${hide ? '' : `<u><s style="width:${v / f.n * 100}%"></s></u><span class="num">${v.toLocaleString()}/${f.n.toLocaleString()}</span>`}</div>`;
  },
  html() {
    const of = k => k === 'all' ? FEATS : FEATS.filter(f => (f.g || 'town') === k), L = of(this.tab), done = L.filter(f => this.ok(f)), rate = f => Life.val(f) / f.n, rest = L.filter(f => !done.includes(f)).sort((a, b) => !!a.s - !!b.s || rate(b) - rate(a));
    return `<div class="fth"><div class="ftt"><b>実績</b><span class="num">${FEATS.filter(f => this.ok(f)).length}/${FEATS.length}</span></div><nav>${FEATG.map(([k, n]) => { const q = of(k); return `<button data-fg="${k}" aria-pressed="${k === this.tab}">${n}<small class="num">${q.filter(f => this.ok(f)).length}/${q.length}</small></button>`; }).join('')}</nav></div>${[...done.sort((a, b) => (b.r || 1) - (a.r || 1)), ...rest].map(f => this.row(f)).join('')}`;
  },
  click(e) {
    const g = e.target.closest('[data-fg]'), t = e.target.closest('[data-ft]'), E = $('feats'), nav = () => E.querySelector('nav'); if (!g && !t) return; const y = g ? 0 : E.scrollTop, x = nav().scrollLeft; this.focus = null;
    if (g) { this.tab = g.dataset.fg; Sound.ui('uiTab'); } else { const id = t.dataset.ft; Card.put('t', Card.mine().t === id ? 'rank' : id); }
    E.innerHTML = this.html(); E.scrollTop = y; nav().scrollLeft = x;
  },
};
{ // 今ある処理のあとに、数える処理を足す
  const after = (o, k, f) => { const q = o[k]; o[k] = function (...a) { return f.call(this, q.apply(this, a), ...a); }; };
  after(Hunter, 'pull', r => Feat.pulled(r)); after(Skin, 'pull', r => Feat.pulled(r)); after(Bike, 'pull', r => Feat.pulled(r)); after(DOS, 'drawn', r => Feat.pulled(r));
  after(G, 'credit', function (r, e, head, ally) { if (!ally && this.combo > Life.n('combo')) Life.s.stat.combo = this.combo; });
  const job = (o, k, boss) => { const q = o[k]; o[k] = function (...a) { const j = Roam.job, co = Coop.on, out = Duo.out, r = q.apply(this, a); if (j && !out && Roam.job !== j) Feat.worked(j, co, boss(j)); return r; }; };
  job(Roam, 'done', j => j.boss?.name); job(Saga, 'won', j => TITANS[j.tt].name);
  after(Link, 'wake', () => Feat.begin()); after(Card, 'init', () => $('pbox').addEventListener('click', e => Feat.click(e)));
}
