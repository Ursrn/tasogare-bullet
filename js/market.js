// 調達の画面：週替わりと日替わりのピックアップ、限定装備、常設、スキン（ピックアップ、期間限定、仕立屋の夜）。切り替わるのは日本時間の0時（週替わりと限定装備は月曜）。日替わりと限定装備の中身は limited.js、スキンの回は skinlim.js
const PICKUPS = [
  { t: '不知火の見える夜', s: '沖の灯が、ひとつに集まって街を貫く', five: 'r7', four: ['r3', 'a6'], c: ['#04122e', '#1470d0', '#a0f0ff'] },
  { t: '千鳥が飛ぶ', s: '一羽めが当たれば、あとは続いて飛ぶ', five: 'm4', four: ['m2', 'a6'], c: ['#06281e', '#10a078', '#b8ffd8'] },
  { t: '野火、広がる', s: '火の粉のうちに止められなかった七日間', five: 'l4', four: ['l2', 'g7'], c: ['#2a0a04', '#e04010', '#ffc040'] },
  { t: '渦潮の見ごろ', s: '近づいた人から、まんなかへどうぞ', five: 'k3', four: ['k1', 'b2'], c: ['#04143c', '#1068d0', '#80e8ff'] },
  { t: '春雷、ひとつ', s: '季節外れの一発で、通りじゅうが目を覚ます', five: 's5', four: ['s2', 's4'], c: ['#1a0c44', '#6a3ae0', '#fff06a'] },
  { t: '切り札は最後に', s: '七発がまんした人への、ごほうび', five: 'p5', four: ['p2', 'p4'], c: ['#26040e', '#c01038', '#ffd870'] },
  { t: '残照フェア', s: '撃ち続けるほど、街が夕日に染まる', five: 'r4', four: ['r2', 'r3'], c: ['#38101c', '#ff6a28', '#ffe07a'] },
  { t: '明けの明星', s: '小さな一丁に、いちばん明るい星を', five: 'p3', four: ['p2', 'p4'], c: ['#102a44', '#20a8a0', '#ffe48a'] },
  { t: '彗星、接近中', s: '尾を引く一撃が、今週だけ街の上を通る', five: 'n3', four: ['n2', 'a6'], c: ['#0c1a4a', '#2f6ae0', '#8ae8ff'] },
  { t: '夜行列車、発車', s: '終点まで止まらない弾幕、改札はこちら', five: 'l3', four: ['l2', 'g7'], c: ['#1a1030', '#c04820', '#ffb84a'] },
  { t: '鬼灯まつり', s: '提灯の下、散弾が咲く七日間', five: 's3', four: ['s2', 's4'], c: ['#30081a', '#d8303a', '#ffb060'] },
  { t: '流星群の夜', s: '願いごとは、弾倉が空になる前に', five: 'm3', four: ['m2', 'b5'], c: ['#141048', '#7a3ae0', '#ffd84a'] },
  { t: '千秋楽', s: '幕を下ろすのは、いつもこの音', five: 'k2', four: ['k1', 'g7'], c: ['#2c0a30', '#e0307a', '#ffc84a'] },
  { t: '韋駄天、走る', s: '当て続けた人だけが、追いつける速さ', five: 'r6', four: ['r2', 'b5'], c: ['#081a48', '#0a8ae0', '#7af4ff'] },
  { t: '朧月夜', s: '壁の向こうにも、月明かりは届く', five: 'n4', four: ['n2', 'g3'], c: ['#0a1030', '#4a5ab8', '#e4e8ff'] },
  { t: '比翼、舞い降りる', s: '左右の羽が、交互にはばたく七日間', five: 'p6', four: ['p2', 'b5'], c: ['#2a0c34', '#d8408c', '#ffd0ec'] },
];
const WEEK = 7 * 864e5;
const Market = {
  tab: 'pick', sel: { pick: null, day: null, lim: null, std: 'r6', frag: 'r6' }, ask: false,
  week(t = Clock.now()) { return Math.floor((t + 9 * 36e5 - 4 * 864e5) / WEEK); }, // 1970年1月5日が月曜
  now() { return PICKUPS[((this.week() % PICKUPS.length) + PICKUPS.length) % PICKUPS.length]; },
  next() { return PICKUPS[(this.week() + 1) % PICKUPS.length]; },
  monday(w) { return w * WEEK + 4 * DAY - JST; }, // その週が始まる時刻
  // いまの札のピックアップ。five と four は並べる品、end は終わる時刻、key は回ごとに違う名前。ピックアップのない札では null
  up(T = this.tab) { if (T === 'day') return Lim.day(); if (T === 'lim') return Lim.at(); if (SkLim.is(T)) return SkLim.at(T); if (T === 'bike') return Bike.up(); if (T !== 'pick') return null; const u = this.now(), w = this.week(); return { ...u, five: [u.five], key: 'w' + w, end: this.monday(w + 1) }; },
  // 画面に出したあとで、日や週が替わったか
  moved() { return !!this.shown && G.state === 'gacha' && this.up()?.key !== this.shown; },
  date(t) { const d = new Date(t + JST); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${'日月火水木金土'[d.getUTCDay()]}）${d.getUTCHours()}時`; },
  // ★5が必ず出るまでの数え方。限定装備だけは別に数える
  // 限定装備だけ値段がちがう（りんさんの決まり、2026-12-31）
  fee(n) { return (this.tab === 'lim' ? PULL.lim : PULL)[n === 10 ? 'ten' : 'one']; },
  get count() { return this.tab === 'lim' ? 'sinceL' : 'since5'; },
  pool(star) { return this.tab === 'lim' && star === 5 ? this.up().five.map(i => ITEM[i]) : ITEMS.filter(i => i.star === star && !i.lim); },
  left(end) { const e = end - Clock.now(), d = e / 864e5 | 0, h = e % 864e5 / 36e5 | 0; return d ? `あと${d}日${h}時間` : h ? `あと${h}時間` : `あと${Math.max(1, e / 6e4 | 0)}分`; },
  // 抽選の中身。★5と★4が出たとき、半分はピックアップになる。★5で外したら、次の★5は必ずピックアップ
  choose(pool, star, rnd) {
    const u = this.up(), T = this.tab; if (!u || star < 4 || (T === 'lim' && star === 5)) return null; const s = Hunter.s, k = T === 'day' ? 'missD' : 'miss5', L = star === 5 ? u.five : u.four, hit = (star === 5 && s[k]) || rnd() < .5; if (star === 5) s[k] = hit ? 0 : 1; if (hit) return ITEM[L[Math.min(L.length - 1, rnd() * L.length | 0)]]; const rest = pool.filter(i => !L.includes(i.id)); return rest[Math.min(rest.length - 1, rnd() * rest.length | 0)];
  },
  art(u) { return `--a:${u.c[0]};--b:${u.c[1]};--c:${u.c[2]}`; },
  draw() {
    const s = Hunter.s, T = this.tab, M = $('gacha'); M.dataset.t = T; $('deal').querySelector('summary').textContent = T === 'frag' ? '交換のきまり' : '出る確率'; $('deal').firstElementChild.hidden = T === 'frag'; $('bans').innerHTML = [...(NY.on ? [['skny', '正月限定スキン', SkLim.at('skny').t]] : []), ['pick', '週替わり', this.now().t], ['day', '日替わり', ITEM[Lim.day().five[0]].name], ['lim', '限定装備', Lim.at().t], ['std', '常設', '夕暮れ問屋'], ['skup', 'スキン週替わり', SkLim.at('skup').t], ['sklim', '期間限定スキン', SkLim.at('sklim').t], ['skin', 'スキン', '仕立屋の夜'], ['roji', '3人だけのスキン', '路地裏三人衆'], ['dos', '極秘名簿', 'BLACK DOSSIER'], ['bike', 'バイク週替わり', ITEM[Bike.up().up[0]].name], ['real', '実車', 'REAL MACHINE'], ['frag', '交換', '欠片の店']].map(([k, a, b]) => `<button data-b="${k}" aria-pressed="${k === T}" class="ban ${k === 'lim' ? 'ltd' : k}" style="${['pick', 'day', 'lim', 'skup', 'sklim', 'skny'].includes(k) ? this.art(this.up(k)) : ''}"><i>${a}</i><b>${b}</b></button>`).join(''); const U = this.up(); this.shown = U?.key; { const n = $('bans'), b = n.querySelector('[aria-pressed=true]'); if (b.offsetLeft < n.scrollLeft || b.offsetLeft + b.offsetWidth > n.scrollLeft + n.clientWidth) n.scrollLeft = b.offsetLeft - 40; }
    const btn = (id, n, c, off) => { const e = $(id); e.hidden = false; e.disabled = !!off; e.innerHTML = `<b>${n}</b><span class="num">${yen(c)}</span>`; e.classList.toggle('poor', s.money < c); e.classList.remove('sure'); }; $('pullmsg').textContent = ''; GLog.bar();
    if (SkLim.is(T)) { Spin.stop(); return this.skins(btn); } if (T === 'bike' || T === 'real') { Spin.stop(); return this.bikes(btn, T); } if (T === 'dos') { Spin.stop(); return this.dossier(btn); } Fitting.stop(); if (T === 'frag') return this.frags(btn); btn('pull1', '1回', this.fee(1)); btn('pull10', '10回', this.fee(10)); const since = s[this.count], left = PULL.pity - since, five = U && ITEM[U.five[0]], miss = T === 'day' ? s.missD : s.miss5, lim = T === 'lim';
    if (U) { const L = [...U.five, ...U.four], it = ITEM[L.includes(this.sel[T]) ? this.sel[T] : L[0]]; this.view(it, `<p class="lim"><b>${{ pick: '週替わりピックアップ', day: '日替わりピックアップ', lim: `限定装備　${U.t}` }[T]}</b><span class="num" data-left>${this.left(U.end)}</span></p>`, U.c, T === 'pick' && it === five ? `<b>${U.t}</b>${five.trait ? five.trait[1] : U.s}` : '', L); }
    else this.view(ITEM[this.sel.std], '<p class="lim"><b>夕暮れ問屋の★5</b></p>', null, '', this.tops());
    $('pity').innerHTML = `<span class="gauge ${left <= 10 ? 'hot' : ''}" style="display:block;--p:${since / (PULL.pity - 1) * 100}%"><u></u></span>あと${left}回以内に★5が必ず出ます（${lim ? '限定装備だけで数え、次の回にも引き継ぎます' : '週替わり、日替わり、常設で共通'}）。1回引くごとに欠片が1個たまり、${FRAG.cost}個で好きな★5と交換できます。10回まとめて回すと★4以上が1つ確定。${U ? `<br>${this.date(U.end)}まで（日本時間）。だれの端末でも同じ期間、同じ品ぞろえです。` : ''}${lim ? '<br><b>★5は、上の限定装備3つのどれかです。</b>' : U ? `<br><b>${miss ? `次の★5は「${five.name}」で確定。` : `★5の半分は「${five.name}」。外れたら、その次の★5で確定します。`}</b>` : ''}`;
    const row = n => { const l = this.pool(n), up = U && n > 3 ? n === 5 ? U.five : U.four : [], r = PULL.rate[n] * 100, rest = l.filter(i => !up.includes(i.id)), h = up.length && rest.length ? 2 : 1; return `<p><b class="s${n}">★${n}　${Math.round(r)}%</b>${up.length ? `<br><b>${lim ? '限定' : 'ピックアップ'} ${up.map(i => ITEM[i].name).join('、')}</b>（1種あたり${(r / h / up.length).toFixed(2)}%${n === 5 && !lim && miss ? '、いまは★5なら確定' : ''}）` : ''}${rest.length ? `<br>${rest.map(i => i.name).join('、')}（1種あたり${(r / h / rest.length).toFixed(2)}%）` : ''}</p>`; };
    $('odds').innerHTML = [5, 4, 3].map(row).join('') + (T === 'pick' ? `<p>次の週は「${ITEM[this.next().five].name}」。月曜0時（日本時間）に替わります。</p>` : T === 'day' ? `<p>あすは「${ITEM[Lim.day(1).five[0]].name}」。毎日0時（日本時間）に替わります。</p>` : lim ? `<p>限定装備は、ほかのガチャや欠片の交換には出ません。${[1, 2, 3].map(k => Lim.at(k)).map(q => `${this.date(q.from)}から「${q.t}」`).join('、')}。そのあとは、また最初から順に出ます。</p>` : '') + `<p>同じ物が出ると強化されます（最大Lv.${PULL.maxLv}）。最大まで強化した物は G に換わります（★3 ${PULL.back[3]}、★4 ${PULL.back[4]}、★5 ${PULL.back[5]}）。</p>`;
  },
  // 指定の品が見えるタブを開く。いまのタブに並んでいれば、そのまま
  show(id) { if (ITEM[id].lim) { this.tab = 'lim'; this.sel.lim = id; return; } const u = this.up(), T = this.tab; if (SkLim.is(T) || ['bike', 'real', 'dos'].includes(T) || (u && ![...u.five, ...u.four].includes(id))) this.tab = 'std'; if (ITEM[id].star === 5 || this.up()) this.sel[this.tab] = id; },
  // 立体の表示。L: 下に並べる品。触ると切り替わる
  tops() { const o = Object.keys(KINDS), n = i => isGun(i) ? o.indexOf(i.slot) : 9; return ITEMS.filter(i => i.star === 5 && !i.lim).sort((a, b) => n(a) - n(b) || !!b.trait - !!a.trait).map(i => i.id); },
  view(it, top, c, say, L) {
    const own = Hunter.s.owned[it.id] || 0, x = $('show').querySelector('.strip')?.scrollLeft || 0; c ||= CUTS[it.id]?.c || ['#2a1030', '#c02c6a', '#ffc070'];
    $('show').innerHTML = `<div class="pk" style="${this.art({ c })}"><div class="rays"></div>${top}<p class="tip">${G.touch ? `指で回せます${isGun(it) ? '。2本の指で拡大' : ''}` : `ドラッグで回せます${isGun(it) ? '。ホイールで拡大' : ''}`}</p><div class="spin" role="img" aria-label="${it.name}の立体表示"></div><div class="info"><div class="ov"><h3><small>${stars(it.star)}　${slotTag(it)}${own ? `　Lv.${own}` : ''}</small>${it.name}</h3>${isGun(it) ? '<button class="try" data-try><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 1v6M12 17v6M1 12h6M17 12h6"/></svg>試し撃ち</button>' : ''}</div><p class="cp">${say || (it.trait ? `<b>${it.trait[0]}</b>${it.trait[1]}` : `<b>${it.fx ? Object.entries(it.fx).map(([k, v]) => `${FX_TEXT[k][0]} ${FX_TEXT[k][1](v)}`).join('　') : Hunter.weapon(it, 1, 1).cal}</b>${it.note}`)}</p></div><div class="strip">${L.map(i => `<figure data-p="${i}" class="s${ITEM[i].star} ${i === it.id ? 'on' : ''}">${Thumb.lazy(ITEM[i])}<figcaption>${ITEM[i].name}</figcaption></figure>`).join('')}</div></div>`;
    this.item = it; const S = $('show').querySelector('.strip'); S.scrollLeft = x; const on = S.querySelector('.on'); if (on && (on.offsetLeft < x || on.offsetLeft + on.offsetWidth > x + S.clientWidth)) S.scrollLeft = on.offsetLeft - 60; Spin.mount($('show').querySelector('.spin'), it);
  },
  // ---- 欠片の交換所 ----
  frags(btn) {
    const s = Hunter.s, it = ITEM[this.sel.frag], own = s.owned[it.id] || 0, max = own >= PULL.maxLv, lack = FRAG.cost - s.frag; this.view(it, `<p class="lim"><b>欠片（フラグメント）</b><span class="num">${s.frag.toLocaleString()}個</span></p>`, null, '', this.tops());
    btn('pull1', max ? '最大まで強化ずみ' : this.ask ? 'もう一度押すと交換' : own ? `交換して Lv.${own + 1} に` : '交換する', 0, max); $('pull1').querySelector('span').textContent = `欠片 ${FRAG.cost}個`; $('pull1').classList.toggle('poor', lack > 0); $('pull1').classList.toggle('sure', this.ask); $('pull10').hidden = true;
    $('pity').innerHTML = `<span class="gauge" style="display:block;--p:${Math.min(100, s.frag / FRAG.cost * 100)}%"><u></u></span>${lack > 0 ? `あと${lack}個で、好きな★5を1つ選べます。` : `<b>${Math.floor(s.frag / FRAG.cost)}つ交換できます。</b>`}<br>武器と装備のガチャを1回引くごとに、欠片が${FRAG.per}個たまります。スキンのガチャでは、かぶったときにもらえます。`;
    $('odds').innerHTML = `<p>交換では、選んだ★5がかならず手に入ります。限定装備は選べません。持っている物なら強化が1つ進みます（最大Lv.${PULL.maxLv}）。★5が必ず出るまでの回数は変わりません。</p>`;
  },
  trade() {
    const it = ITEM[this.sel.frag], lack = FRAG.cost - Hunter.s.frag; if (lack > 0) { $('pullmsg').textContent = `欠片があと${lack}個足りません。ガチャを引くとたまります。`; return Sound.play('dry', { vol: .6 }); } if (!this.ask) { this.ask = true; Sound.ui('uiTap'); return this.draw(); }
    this.ask = false; const r = Hunter.trade(it.id); if (!r) return this.draw(); const done = () => { Home.gacha(); $('pullmsg').textContent = r.isNew ? `「${it.name}」を手に入れた。装備で持てます。` : `「${it.name}」が Lv.${r.lv} になった。`; }; Spin.stop(); if (G.opt.fxs) Show.cut(r, done); else { Sound.play('rare', { vol: .7 }); done(); }
  },
  skins(btn) {
    if (this.tab === 'roji') return Roji.page(btn); if (this.tab !== 'skin') return this.skinUp(btn); const o = SkLim.odds('skin'), L = Skin.left(), f = Skin.all().includes(ITEM[this.look]) ? ITEM[this.look] : L.find(k => k.star === 6) || L[0] || (Skin.all().includes(Skin.now) ? Skin.now : Skin.all()[0]), all = Skin.all(), end = !L.length; $('show').innerHTML = `<div class="sks"><p class="lim"><b>仕立屋の夜</b><span class="num">${all.length - L.length}/${all.length}着${end ? '　完成' : ''}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12">${all.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); Home.sure = false; btn('pull1', '1着仕立てる', SKINPULL.cost); btn('pull10', '10着仕立てる', SKINPULL.cost * 10); $('pity').innerHTML = `<b>立ち止まると</b>　${f.pose}<br>${end ? `全${all.length}着がそろいました。いま引くと、かならずかぶります。<br>` : ''}持っているスキンも出ます。かぶると欠片をもらえます（★4 ${SKINPULL.frag[4]}個、★5 ${SKINPULL.frag[5]}個、★6 ${SKINPULL.frag[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。装備の「見た目」で着替えられます。`;
    $('odds').innerHTML = o.map(({ n, p, L: l }) => `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>${l.length > 1 ? `（1着あたり${(p * 100 / l.length).toFixed(1)}%）` : ''}<br>${l.map(i => i.name).join('、')}</p>`).join('') + `<p>確率はいつも同じです。何回引いたら必ず出る、という回数はありません。10着まとめて仕立てても、1着ごとの確率は変わりません。</p>`;
  },
  // ---- スキンのピックアップと期間限定。どちらも、仕立屋の夜と BLACK DOSSIER の24着がいっしょに出る ----
  skinUp(btn) {
    const T = this.tab, ny = T === 'skny', lim = ny || T === 'sklim', U = SkLim.at(T), L = U.up.map(i => ITEM[i]), f = L.find(k => k.id === this.look) || L[0], F = SKINPULL.frag, w = ny ? '正月限定' : lim ? '期間限定' : 'ピックアップ', pc = v => (v * 100).toFixed(2), end = !Skin.left(T).length;
    $('show').innerHTML = `<div class="sks sku" style="${this.art(U)}"><p class="lim"><b>${lim ? `${ny ? '正月限定' : '期間限定'}　${U.t}` : 'スキン週替わりピックアップ'}</b><span class="num" data-left>${this.left(U.end)}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}　${SkLim.from(f)}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12 n${L.length}">${L.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}<figcaption>★${k.star}</figcaption></figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); Home.sure = false; btn('pull1', '1着仕立てる', SKINPULL.cost); btn('pull10', '10着仕立てる', SKINPULL.cost * 10);
    $('pity').innerHTML = `<b>★${L.map(k => k.star).filter((n, i, q) => q.indexOf(n) === i).join('、★')}が出たとき、半分は上の${w}の衣装です。</b>${lim ? '<br>この衣装は、ほかのガチャには出ません。' : ''}<br><b>立ち止まると</b>　${f.pose}<br>${this.date(U.end)}まで（日本時間）。だれの端末でも同じ期間、同じ品ぞろえです。<br>${end ? 'すべてそろいました。いま引くと、かならずかぶります。<br>' : ''}持っているスキンも出ます。かぶると欠片をもらえます（★4 ${F[4]}個、★5 ${F[5]}個、★6 ${F[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。`;
    $('odds').innerHTML = SkLim.odds(T).map(({ n, p, U: u, R: r }) => { const h = u.length ? p / 2 : p; return `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>${u.length ? `<br><b>${w} ${u.map(i => i.name).join('、')}</b>（1着あたり${pc(h / u.length)}%）` : ''}<br>${r.map(i => i.name).join('、')}（1着あたり${pc(h / r.length)}%）</p>`; }).join('') + `<p>${ny ? 'この3着が出るのは、正月の10日間だけです。' : lim ? `${[1, 2].map(k => SkLim.at(T, k)).map(q => `${this.date(q.from)}から「${q.t}」`).join('、')}。そのあとは、また最初から順に出ます。` : `次の週は「${SkLim.at(T, 1).up.map(i => ITEM[i].name).join('」「')}」。月曜0時（日本時間）に替わります。`}</p><p>★の確率は「仕立屋の夜」と同じです。何回引いたら必ず出る、という回数はありません。10着まとめて仕立てても、1着ごとの確率は変わりません。</p>`;
  },
  // ---- BLACK DOSSIER（専用の確率と演出。中身は dossier.js） ----
  dossier(btn) {
    const L = DOS.left(), f = ITEM[this.look]?.series === 'bd' ? ITEM[this.look] : L[0] || DOSSIER[0], end = !L.length, F = DOSPULL.frag; $('show').innerHTML = `<div class="sks dks"><p class="lim"><b>BLACK DOSSIER</b><span class="num">${12 - L.length}/12着${end ? '　完成' : ''}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}　${f.cls}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12">${DOSSIER.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); DOS.sure = false; btn('pull1', '1件調達する', DOSPULL.cost); btn('pull10', '10件調達する', DOSPULL.cost * 10); $('pity').innerHTML = `<button class="dosb" data-dos="file">名簿を開く（一覧と試着）</button><br>${end ? '12着がそろいました。いま引くと、かならずかぶります。<br>' : ''}持っている衣装も出ます。かぶると欠片をもらえます（★4 ${F[4]}個、★5 ${F[5]}個、★6 ${F[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。`;
    $('odds').innerHTML = DOS.odds().map(({ n, p, L: l }) => `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>（1着あたり${(p * 100 / l.length).toFixed(2)}%）<br>${l.map(i => i.name).join('、')}</p>`).join('') + '<p>仕立屋の夜とは別の品ぞろえと確率です。確率はいつも同じで、何回引いたら必ず出る、という回数はありません。10件まとめて調達しても、1件ごとの確率は変わりません。</p>';
  },
  // ---- バイクのガチャ（VEHICLE ACQUISITION）。演出と結果、ガレージは acquire.js ----
  // T: 'real' はREAL MACHINE。ピックアップも期限もなく、いつでも引ける（演出は showroom.js）
  bikes(btn, T) {
    const RL = T === 'real', o = Bike.odds(T), U = RL ? { up: [] } : Bike.up(), L = Bike.left(T), all = Bike.all(T), up = k => U.up.includes(k.id), f = all.includes(ITEM[this.look]) ? ITEM[this.look] : RL ? all.find(k => k.real) : ITEM[U.up[0]], six = all.filter(k => k.star === 6), have = Hunter.s.bfrag, need = BIKEPULL.swap, pc = v => +(v * 100).toFixed(3), own = Bike.has(f.id), end = !L.length, F = BIKEPULL.frag;
    $('show').innerHTML = `<div class="sks bks r${f.star}${RL ? ' rl' : ''}"><p class="lim"><b>${RL ? 'REAL MACHINE' : '週替わり'}</b><span class="num">${RL ? '' : `<span data-left>${this.left(U.end)}</span>　`}${all.length - L.length}/${all.length}台${end ? '　完成' : ''}</span></p><div class="bigsk">${VA.im(f.id)}</div><div class="nm"><h3><small>${RANK[f.star]}　${stars(f.star)}</small>${f.name}</h3><p class="mk">${MAKERS[f.mk].name}　${f.cat}${own ? '　<b>所持</b>' : ''}</p></div><div class="row12">${[...all].sort((a, b) => up(b) - up(a) || b.star - a.star).map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${VA.im(k.id)}${Bike.has(k.id) ? '<i>済</i>' : ''}${up(k) ? '<figcaption>UP</figcaption>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); VA.sure = false; clearTimeout(this.bt); const fill = () => { const q = G.state === 'gacha' && Fitting.m && !VA.on ? $('show').querySelector('.row12 img[data-car]') : null; if (q) { q.src = Car.icon(q.dataset.car); q.removeAttribute('data-car'); } if ($('show').querySelector('.row12 img[data-car]') && G.state === 'gacha') this.bt = setTimeout(fill, q ? 20 : 150); }; this.bt = setTimeout(fill, 60);
    btn('pull1', '1回引く', BIKEPULL.cost); btn('pull10', '10回引く', BIKEPULL.cost * 10); $('pull1').classList.remove('sure');
    const swap = `<div class="bsw"><p><b>バイクの欠片</b><span class="num">${have.toLocaleString()} / ${need}</span></p><span class="gauge" style="display:block;--p:${Math.min(100, have / need * 100)}%"><u></u></span><div>${six.map(k => { const h = Bike.has(k.id); return `<button data-bsw="${k.id}" class="${have < need ? 'poor' : ''} ${this.bask === k.id ? 'sure' : ''}" ${h ? 'disabled' : ''}>${k.name}<small>${h ? '所持' : this.bask === k.id ? 'もう一度押すと交換' : `欠片 ${need}個で交換`}</small></button>`; }).join('')}</div></div>`;
    $('pity').innerHTML = `${RL ? '<b>★6は、実在する3台だけ。このガチャでしか出ません。</b><br>いつでも引けます。★5から★3は、バイク週替わりと同じ車両です。' : `<b>今週は「${U.up.map(i => ITEM[i].name).join('」と「')}」がピックアップ。★6か★5が出たとき、半分はこの車両です。</b><br>${this.date(U.end)}まで（日本時間）。`}${swap}<span class="vbt"><button data-va="garage">ガレージ</button></span>${end ? `全${all.length}台がそろいました。いま引くと、かならずかぶります。<br>` : ''}持っている車両も出ます。かぶると「バイクの欠片」をもらえます（★3 ${F[3]}個、★4 ${F[4]}個、★5 ${F[5]}個、★6 ${F[6]}個）。武器の★5と交換する欠片とは別に数えます。`;
    $('odds').innerHTML = o.map(({ n, p, U: u, R: r }) => { const h = u.length ? p / 2 : p; return `<p><b class="s${n}">★${n} ${RANK[n]}　${pc(p)}%</b>${u.length ? `<br><b>ピックアップ ${u.map(i => i.name).join('、')}</b>（${pc(h / u.length)}%）` : ''}<br>${r.map(i => i.name).join('、')}（1台あたり${pc(h / r.length)}%）</p>`; }).join('') + `${RL ? '' : `<p>次の週は「${Bike.up(1).up.map(i => ITEM[i].name).join('」と「')}」。月曜0時（日本時間）に替わります。</p>`}<p>★の確率はいつも同じです。何回引いたら必ず出る、という回数はありません。10回引いても1回ごとの確率は変わりません。</p>`;
  },
  // バイクの欠片で★6と交換。2回押して決まる
  swap(id) {
    const lack = BIKEPULL.swap - Hunter.s.bfrag; if (lack > 0) { $('pullmsg').textContent = `バイクの欠片があと${lack}個足りません。バイクガチャでかぶるとたまります。`; return Sound.play('dry', { vol: .6 }); }
    if (this.bask !== id) { this.bask = id; this.look = id; Sound.ui('uiTap'); return this.draw(); } this.bask = ''; VA.trade(id);
  },
  init() {
    GLog.init(); Clock.init(); setInterval(() => { if (G.state !== 'gacha' || !$('reveal').hidden || !$('gcut').hidden || !$('glog').hidden || document.hidden) return; if (this.moved()) return this.draw(); const e = $('show').querySelector('[data-left]'), u = e && this.up(); if (u) e.textContent = this.left(u.end); }, 5000);
    $('bans').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { this.tab = b.dataset.b; this.ask = false; this.bask = ''; Sound.ui('uiTab'); this.draw(); } };
    $('show').addEventListener('click', e => { const p = e.target.closest('[data-p]'); if (p) { this.sel[this.tab] = p.dataset.p; this.ask = false; Sound.ui('uiTap'); return this.draw(); } if (e.target.closest('[data-try]')) return Range.demo(this.item.id); const f = e.target.closest('[data-k]'); if (f) { this.look = f.dataset.k; this.bask = ''; Sound.ui('uiTap'); this.draw(); } });
    $('pity').addEventListener('click', e => { const w = e.target.closest('[data-bsw]'); if (w) return this.swap(w.dataset.bsw); const b = e.target.closest('[data-va]'); if (b) VA[b.dataset.va](); });
    document.addEventListener('click', e => { const b = e.target.closest?.('[data-dos]'); if (!b) return; const s = G.state; DOS.file(() => { if (G.state !== s) return; if (s === 'gacha') Home.gacha(); else if (s === 'gear') Home.gear(); else if (s === 'personnel') Crew.draw(); }, this.look); });
    $('slots').addEventListener('click', () => { this.t0 = 0; }); $('detail').addEventListener('click', e => { const w = e.target.closest('[data-skw]'), g = e.target.closest('[data-skg]'); if (w) { Skin.wear(w.dataset.skw); Home.gear(); } const sm = e.target.closest('[data-skm]'); if (sm && !Link.deny()) Skin.mask(ITEM[Home.sel]?.slot === 'skin' ? Home.sel : Skin.id, sm.dataset.skm === 'meg').then(() => Home.gear()); if (g) { this.tab = g.dataset.skg; this.look = Home.sel; Home.gacha(); } });
  },
};
