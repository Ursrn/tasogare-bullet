// 調達の画面：期間限定のピックアップ、常設、スキン。バナーは週替わり（月曜0時、日本時間）
const PICKUPS = [
  { t: '彗星、接近中', s: '尾を引く一撃が、今週だけ街の上を通る', five: 'n3', four: ['n2', 'a6'], c: ['#0c1a4a', '#2f6ae0', '#8ae8ff'] },
  { t: '夜行列車、発車', s: '終点まで止まらない弾幕、改札はこちら', five: 'l3', four: ['l2', 'g7'], c: ['#1a1030', '#c04820', '#ffb84a'] },
  { t: '鬼灯まつり', s: '提灯の下、散弾が咲く七日間', five: 's3', four: ['s2', 's4'], c: ['#30081a', '#d8303a', '#ffb060'] },
  { t: '流星群の夜', s: '願いごとは、弾倉が空になる前に', five: 'm3', four: ['m2', 'b5'], c: ['#141048', '#7a3ae0', '#ffd84a'] },
  { t: '千秋楽', s: '幕を下ろすのは、いつもこの音', five: 'k2', four: ['k1', 'g7'], c: ['#2c0a30', '#e0307a', '#ffc84a'] },
  { t: '韋駄天、走る', s: '当て続けた人だけが、追いつける速さ', five: 'r6', four: ['r2', 'b5'], c: ['#081a48', '#0a8ae0', '#7af4ff'] },
  { t: '朧月夜', s: '壁の向こうにも、月明かりは届く', five: 'n4', four: ['n2', 'g3'], c: ['#0a1030', '#4a5ab8', '#e4e8ff'] },
  { t: '千鳥が飛ぶ', s: '一羽めが当たれば、あとは続いて飛ぶ', five: 'm4', four: ['m2', 'a6'], c: ['#06281e', '#10a078', '#b8ffd8'] },
  { t: '野火、広がる', s: '火の粉のうちに止められなかった七日間', five: 'l4', four: ['l2', 'g7'], c: ['#2a0a04', '#e04010', '#ffc040'] },
  { t: '渦潮の見ごろ', s: '近づいた人から、まんなかへどうぞ', five: 'k3', four: ['k1', 'b2'], c: ['#04143c', '#1068d0', '#80e8ff'] },
  { t: '春雷、ひとつ', s: '季節外れの一発で、通りじゅうが目を覚ます', five: 's5', four: ['s2', 's4'], c: ['#1a0c44', '#6a3ae0', '#fff06a'] },
  { t: '切り札は最後に', s: '七発がまんした人への、ごほうび', five: 'p5', four: ['p2', 'p4'], c: ['#26040e', '#c01038', '#ffd870'] },
  { t: '残照フェア', s: '撃ち続けるほど、街が夕日に染まる', five: 'r4', four: ['r2', 'r3'], c: ['#38101c', '#ff6a28', '#ffe07a'] },
  { t: '明けの明星', s: '小さな一丁に、いちばん明るい星を', five: 'p3', four: ['p2', 'p4'], c: ['#102a44', '#20a8a0', '#ffe48a'] },
];
const WEEK = 7 * 864e5;
const Market = {
  tab: 'pick', sel: { pick: null, std: 'r6', frag: 'r6' }, ask: false,
  week(t = Date.now()) { return Math.floor((t + 9 * 36e5 - 4 * 864e5) / WEEK); }, // 1970年1月5日が月曜
  now() { return PICKUPS[((this.week() % PICKUPS.length) + PICKUPS.length) % PICKUPS.length]; },
  next() { return PICKUPS[(this.week() + 1) % PICKUPS.length]; },
  left() { const e = (this.week() + 1) * WEEK + 4 * 864e5 - 9 * 36e5 - Date.now(), d = e / 864e5 | 0, h = e % 864e5 / 36e5 | 0; return d ? `あと${d}日${h}時間` : h ? `あと${h}時間` : `あと${Math.max(1, e / 6e4 | 0)}分`; },
  // 抽選の中身。★5と★4が出たとき、半分はピックアップになる。★5で外したら、次の★5は必ずピックアップ
  choose(pool, star, rnd) {
    if (this.tab !== 'pick' || star < 4) return null; const u = this.now(), s = Hunter.s, L = star === 5 ? [u.five] : u.four, hit = (star === 5 && s.miss5) || rnd() < .5; if (star === 5) s.miss5 = hit ? 0 : 1; if (hit) return ITEM[pick(L)]; const rest = pool.filter(i => !L.includes(i.id)); return rest[Math.min(rest.length - 1, rnd() * rest.length | 0)];
  },
  art(u) { return `--a:${u.c[0]};--b:${u.c[1]};--c:${u.c[2]}`; },
  draw() {
    const s = Hunter.s, T = this.tab, M = $('gacha'); M.dataset.t = T; $('deal').querySelector('summary').textContent = T === 'frag' ? '交換のきまり' : '出る確率'; $('deal').firstElementChild.hidden = T === 'frag'; $('bans').innerHTML = [['pick', '期間限定', this.now().t], ['std', '常設', '夕暮れ問屋'], ['skin', 'スキン', '仕立屋の夜'], ['dos', '極秘名簿', 'BLACK DOSSIER'], ['bike', 'バイク', '車両調達'], ['frag', '交換', '欠片の店']].map(([k, a, b]) => `<button data-b="${k}" aria-pressed="${k === T}" class="ban ${k}" style="${k === 'pick' ? this.art(this.now()) : ''}"><i>${a}</i><b>${b}</b></button>`).join('');
    const btn = (id, n, c, off) => { const e = $(id); e.hidden = false; e.disabled = !!off; e.innerHTML = `<b>${n}</b><span class="num">${yen(c)}</span>`; e.classList.toggle('poor', s.money < c); }; $('pullmsg').textContent = '';
    if (T === 'skin') { Spin.stop(); return this.skins(btn); } if (T === 'bike') { Spin.stop(); return this.bikes(btn); } if (T === 'dos') { Spin.stop(); return this.dossier(btn); } Fitting.stop(); if (T === 'frag') return this.frags(btn); btn('pull1', '1回', PULL.one); btn('pull10', '10回', PULL.ten); const left = PULL.pity - s.since5, u = this.now(), five = ITEM[u.five];
    if (T === 'pick') { const L = [u.five, ...u.four], it = ITEM[L.includes(this.sel.pick) ? this.sel.pick : u.five]; this.view(it, `<p class="lim"><b>期間限定ピックアップ</b><span class="num">${this.left()}</span></p>`, u.c, it === five ? `<b>${u.t}</b>${five.trait ? five.trait[1] : u.s}` : '', L); }
    else this.view(ITEM[this.sel.std], '<p class="lim"><b>夕暮れ問屋の★5</b></p>', null, '', this.tops());
    $('pity').innerHTML = `<span class="gauge ${left <= 10 ? 'hot' : ''}" style="display:block;--p:${s.since5 / (PULL.pity - 1) * 100}%"><u></u></span>あと${left}回以内に★5が必ず出ます（期間限定と常設で共通）。1回引くごとに欠片が1個たまり、${FRAG.cost}個で好きな★5と交換できます。10回まとめて回すと★4以上が1つ確定。${T === 'pick' ? `<br><b>${s.miss5 ? `次の★5は「${five.name}」で確定。` : `★5の半分は「${five.name}」。外れたら、その次の★5で確定します。`}</b>` : ''}`;
    const row = n => { const l = ITEMS.filter(i => i.star === n), up = T === 'pick' && n > 3 ? n === 5 ? [u.five] : u.four : [], r = PULL.rate[n] * 100, rest = l.filter(i => !up.includes(i.id)); return `<p><b class="s${n}">★${n}　${Math.round(r)}%</b>${up.length ? `<br><b>ピックアップ ${up.map(i => ITEM[i].name).join('、')}</b>（1種あたり${(r / 2 / up.length).toFixed(2)}%${n === 5 && s.miss5 ? '、いまは★5なら確定' : ''}）` : ''}<br>${rest.map(i => i.name).join('、')}（1種あたり${(r / (up.length ? 2 : 1) / rest.length).toFixed(2)}%）</p>`; };
    $('odds').innerHTML = [5, 4, 3].map(row).join('') + (T === 'pick' ? `<p>次の週は「${ITEM[this.next().five].name}」。月曜0時（日本時間）に替わります。</p>` : '') + `<p>同じ物が出ると強化されます（最大Lv.${PULL.maxLv}）。最大まで強化した物は G に換わります（★3 ${PULL.back[3]}、★4 ${PULL.back[4]}、★5 ${PULL.back[5]}）。</p>`;
  },
  // 指定の品が見えるタブを開く。いまのタブに並んでいれば、そのまま
  show(id) { const u = this.now(), T = this.tab; if (T === 'pick' && ![u.five, ...u.four].includes(id) || ['skin', 'bike', 'dos'].includes(T)) this.tab = 'std'; if (ITEM[id].star === 5 || this.tab === 'pick') this.sel[this.tab] = id; },
  // 立体の表示。L: 下に並べる品。触ると切り替わる
  tops() { const o = Object.keys(KINDS), n = i => isGun(i) ? o.indexOf(i.slot) : 9; return ITEMS.filter(i => i.star === 5).sort((a, b) => n(a) - n(b) || !!b.trait - !!a.trait).map(i => i.id); },
  view(it, top, c, say, L) {
    const own = Hunter.s.owned[it.id] || 0, x = $('show').querySelector('.strip')?.scrollLeft || 0; c ||= CUTS[it.id]?.c || ['#2a1030', '#c02c6a', '#ffc070'];
    $('show').innerHTML = `<div class="pk" style="${this.art({ c })}"><div class="rays"></div>${top}<p class="tip">${G.touch ? `指で回せます${isGun(it) ? '。2本の指で拡大' : ''}` : `ドラッグで回せます${isGun(it) ? '。ホイールで拡大' : ''}`}</p><div class="spin" role="img" aria-label="${it.name}の立体表示"></div><div class="info"><div class="ov"><h3><small>${stars(it.star)}　${slotTag(it)}${own ? `　Lv.${own}` : ''}</small>${it.name}</h3>${isGun(it) ? '<button class="try" data-try><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 1v6M12 17v6M1 12h6M17 12h6"/></svg>試し撃ち</button>' : ''}</div><p class="cp">${say || (it.trait ? `<b>${it.trait[0]}</b>${it.trait[1]}` : `<b>${it.fx ? Object.entries(it.fx).map(([k, v]) => `${FX_TEXT[k][0]} ${FX_TEXT[k][1](v)}`).join('　') : Hunter.weapon(it, 1, 1).cal}</b>${it.note}`)}</p></div><div class="strip">${L.map(i => `<figure data-p="${i}" class="s${ITEM[i].star} ${i === it.id ? 'on' : ''}">${Thumb.lazy(ITEM[i])}<figcaption>${ITEM[i].name}</figcaption></figure>`).join('')}</div></div>`;
    this.item = it; const S = $('show').querySelector('.strip'); S.scrollLeft = x; const on = S.querySelector('.on'); if (on && (on.offsetLeft < x || on.offsetLeft + on.offsetWidth > x + S.clientWidth)) S.scrollLeft = on.offsetLeft - 60; Spin.mount($('show').querySelector('.spin'), it);
  },
  // ---- 欠片の交換所 ----
  frags(btn) {
    const s = Hunter.s, it = ITEM[this.sel.frag], own = s.owned[it.id] || 0, max = own >= PULL.maxLv, lack = FRAG.cost - s.frag; this.view(it, `<p class="lim"><b>欠片（フラグメント）</b><span class="num">${s.frag.toLocaleString()}個</span></p>`, null, '', this.tops());
    btn('pull1', max ? '最大まで強化ずみ' : this.ask ? 'もう一度押すと交換' : own ? `交換して Lv.${own + 1} に` : '交換する', 0, max); $('pull1').querySelector('span').textContent = `欠片 ${FRAG.cost}個`; $('pull1').classList.toggle('poor', lack > 0); $('pull1').classList.toggle('sure', this.ask); $('pull10').hidden = true;
    $('pity').innerHTML = `<span class="gauge" style="display:block;--p:${Math.min(100, s.frag / FRAG.cost * 100)}%"><u></u></span>${lack > 0 ? `あと${lack}個で、好きな★5を1つ選べます。` : `<b>${Math.floor(s.frag / FRAG.cost)}つ交換できます。</b>`}<br>期間限定と常設のガチャを1回引くごとに、欠片が${FRAG.per}個たまります。スキンのガチャでは、かぶったときにもらえます。`;
    $('odds').innerHTML = `<p>交換では、選んだ★5がかならず手に入ります。持っている物なら強化が1つ進みます（最大Lv.${PULL.maxLv}）。★5が必ず出るまでの回数は変わりません。</p>`;
  },
  trade() {
    const it = ITEM[this.sel.frag], lack = FRAG.cost - Hunter.s.frag; if (lack > 0) { $('pullmsg').textContent = `欠片があと${lack}個足りません。ガチャを引くとたまります。`; return Sound.play('dry', { vol: .6 }); } if (!this.ask) { this.ask = true; Sound.ui('uiTap'); return this.draw(); }
    this.ask = false; const r = Hunter.trade(it.id); if (!r) return this.draw(); const done = () => { Home.gacha(); $('pullmsg').textContent = r.isNew ? `「${it.name}」を手に入れた。装備で持てます。` : `「${it.name}」が Lv.${r.lv} になった。`; }; Spin.stop(); if (G.opt.fxs) Show.cut(r, done); else { Sound.play('rare', { vol: .7 }); done(); }
  },
  skins(btn) {
    const o = Skin.odds(), L = Skin.left(), f = Skin.all().includes(ITEM[this.look]) ? ITEM[this.look] : L.find(k => k.star === 6) || L[0] || (Skin.all().includes(Skin.now) ? Skin.now : Skin.all()[0]), all = Skin.all(), end = !L.length; $('show').innerHTML = `<div class="sks"><p class="lim"><b>仕立屋の夜</b><span class="num">${all.length - L.length}/${all.length}着${end ? '　完成' : ''}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12">${all.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); Home.sure = false; btn('pull1', '1着仕立てる', SKINPULL.cost); $('pull1').classList.remove('sure'); $('pull10').hidden = true; $('pity').innerHTML = `<b>立ち止まると</b>　${f.pose}<br>${end ? `全${all.length}着がそろいました。いま引くと、かならずかぶります。<br>` : ''}持っているスキンも出ます。かぶると欠片をもらえます（★4 ${SKINPULL.frag[4]}個、★5 ${SKINPULL.frag[5]}個、★6 ${SKINPULL.frag[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。装備の「見た目」で着替えられます。`;
    $('odds').innerHTML = o.map(({ n, p, L: l }) => `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>${l.length > 1 ? `（1着あたり${(p * 100 / l.length).toFixed(1)}%）` : ''}<br>${l.map(i => i.name).join('、')}</p>`).join('') + `<p>確率はいつも同じです。何回引いたら必ず出る、という回数はありません。</p>`;
  },
  // ---- BLACK DOSSIER（専用の確率と演出。中身は dossier.js） ----
  dossier(btn) {
    const L = DOS.left(), f = ITEM[this.look]?.series === 'bd' ? ITEM[this.look] : L[0] || DOSSIER[0], end = !L.length, F = DOSPULL.frag; $('show').innerHTML = `<div class="sks dks"><p class="lim"><b>BLACK DOSSIER</b><span class="num">${12 - L.length}/12着${end ? '　完成' : ''}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}　${f.cls}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12">${DOSSIER.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); DOS.sure = false; btn('pull1', '1件調達する', DOSPULL.cost); $('pull1').classList.remove('sure'); $('pull10').hidden = true; $('pity').innerHTML = `<button class="dosb" data-dos="file">名簿を開く（一覧、試着、着替え）</button><br>${end ? '12着がそろいました。いま引くと、かならずかぶります。<br>' : ''}持っている衣装も出ます。かぶると欠片をもらえます（★4 ${F[4]}個、★5 ${F[5]}個、★6 ${F[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。`;
    $('odds').innerHTML = DOS.odds().map(({ n, p, L: l }) => `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>（1着あたり${(p * 100 / l.length).toFixed(2)}%）<br>${l.map(i => i.name).join('、')}</p>`).join('') + '<p>仕立屋の夜とは別の品ぞろえと確率です。確率はいつも同じで、何回引いたら必ず出る、という回数はありません。</p>';
  },
  // ---- バイクのガチャ（VEHICLE ACQUISITION）。演出と結果、履歴、ガレージは acquire.js ----
  bikes(btn) {
    const o = Bike.odds(), L = Bike.left(), all = Bike.all(), f = ITEM[this.look]?.slot === 'bike' ? ITEM[this.look] : all.find(k => k.star === 6), own = Bike.has(f.id), end = !L.length, F = BIKEPULL.frag;
    $('show').innerHTML = `<div class="sks bks r${f.star}"><p class="lim"><b>VEHICLE ACQUISITION</b><span class="num">${all.length - L.length}/${all.length}台${end ? '　完成' : ''}</span></p><div class="bigsk">${VA.im(f.id)}</div><div class="nm"><h3><small>${RANK[f.star]}　${stars(f.star)}</small>${f.name}</h3><p class="mk">${MAKERS[f.mk].name}　${f.cat}${own ? '　<b>所持</b>' : ''}</p></div><div class="row12">${[...all].sort((a, b) => b.star - a.star).map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${VA.im(k.id)}${Bike.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); VA.sure = false; clearTimeout(this.bt); const fill = () => { const q = G.state === 'gacha' && Fitting.m && !VA.on ? $('show').querySelector('.row12 img[data-car]') : null; if (q) { q.src = Car.icon(q.dataset.car); q.removeAttribute('data-car'); } if ($('show').querySelector('.row12 img[data-car]') && G.state === 'gacha') this.bt = setTimeout(fill, q ? 20 : 150); }; this.bt = setTimeout(fill, 60);
    btn('pull1', '1回引く', BIKEPULL.cost); btn('pull10', '10回引く', BIKEPULL.cost * 10); $('pull1').classList.remove('sure'); $('pity').innerHTML = `<span class="vbt"><button data-va="garage">ガレージ</button><button data-va="log">排出履歴</button></span>${end ? `全${all.length}台がそろいました。いま引くと、かならずかぶります。<br>` : ''}持っている車両も出ます。かぶると欠片をもらえます（★3 ${F[3]}個、★4 ${F[4]}個、★5 ${F[5]}個、★6 ${F[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。`;
    $('odds').innerHTML = o.map(({ n, p, L: l }) => `<p><b class="s${n}">★${n} ${RANK[n]}　${+(p * 100).toFixed(1)}%</b>${l.length > 1 ? `（1台あたり${(p * 100 / l.length).toFixed(2)}%）` : ''}<br>${l.map(i => i.name).join('、')}</p>`).join('') + '<p>確率はいつも同じです。何回引いたら必ず出る、という回数はありません。10回引いても1回ごとの確率は変わりません。</p>';
  },
  init() {
    $('bans').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { this.tab = b.dataset.b; this.ask = false; Sound.ui('uiTab'); this.draw(); } };
    $('show').addEventListener('click', e => { const p = e.target.closest('[data-p]'); if (p) { this.sel[this.tab] = p.dataset.p; this.ask = false; Sound.ui('uiTap'); return this.draw(); } if (e.target.closest('[data-try]')) return Range.demo(this.item.id); const f = e.target.closest('[data-k]'); if (f) { this.look = f.dataset.k; Sound.ui('uiTap'); this.draw(); } });
    $('pity').addEventListener('click', e => { const b = e.target.closest('[data-va]'); if (b) VA[b.dataset.va](); });
    document.addEventListener('click', e => { const b = e.target.closest?.('[data-dos]'); if (!b) return; const s = G.state; DOS.file(() => { if (G.state !== s) return; if (s === 'gacha') Home.gacha(); else if (s === 'gear') Home.gear(); else if (s === 'personnel') Crew.draw(); }, this.look); });
    $('slots').addEventListener('click', () => { this.t0 = 0; }); $('detail').addEventListener('click', e => { const w = e.target.closest('[data-skw]'), g = e.target.closest('[data-skg]'); if (w) { Skin.wear(w.dataset.skw); Home.gear(); } if (g) { this.tab = 'skin'; Home.gacha(); } });
  },
};
