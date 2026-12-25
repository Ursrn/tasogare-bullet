// 調達の画面：期間限定のピックアップ、常設、スキン。バナーは週替わり（月曜0時、日本時間）
const PICKUPS = [
  { t: '彗星、接近中', s: '尾を引く一撃が、今週だけ街の上を通る', five: 'n3', four: ['n2', 'a6'], c: ['#0c1a4a', '#2f6ae0', '#8ae8ff'] },
  { t: '夜行列車、発車', s: '終点まで止まらない弾幕、改札はこちら', five: 'l3', four: ['l2', 'g7'], c: ['#1a1030', '#c04820', '#ffb84a'] },
  { t: '鬼灯まつり', s: '提灯の下、散弾が咲く七日間', five: 's3', four: ['s2', 's4'], c: ['#30081a', '#d8303a', '#ffb060'] },
  { t: '流星群の夜', s: '願いごとは、弾倉が空になる前に', five: 'm3', four: ['m2', 'b5'], c: ['#141048', '#7a3ae0', '#ffd84a'] },
  { t: '千秋楽', s: '幕を下ろすのは、いつもこの音', five: 'k2', four: ['k1', 'g7'], c: ['#2c0a30', '#e0307a', '#ffc84a'] },
  { t: '残照フェア', s: '撃ち続けるほど、街が夕日に染まる', five: 'r4', four: ['r2', 'r3'], c: ['#38101c', '#ff6a28', '#ffe07a'] },
  { t: '明けの明星', s: '小さな一丁に、いちばん明るい星を', five: 'p3', four: ['p2', 'p4'], c: ['#102a44', '#20a8a0', '#ffe48a'] },
];
const WEEK = 7 * 864e5;
const Market = {
  tab: 'pick',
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
    const s = Hunter.s, T = this.tab, M = $('gacha'); M.dataset.t = T; $('bans').innerHTML = [['pick', '期間限定', this.now().t], ['std', '常設', '夕暮れ問屋'], ['skin', 'スキン', '仕立屋の夜']].map(([k, a, b]) => `<button data-b="${k}" aria-pressed="${k === T}" class="ban ${k}" style="${k === 'pick' ? this.art(this.now()) : ''}"><i>${a}</i><b>${b}</b></button>`).join('');
    const btn = (id, n, c, off) => { const e = $(id); e.hidden = false; e.disabled = !!off; e.innerHTML = `<b>${n}</b><span class="num">${yen(c)}</span>`; e.classList.toggle('poor', s.money < c); }; $('pullmsg').textContent = '';
    if (T === 'skin') return this.skins(btn); btn('pull1', '1回', PULL.one); btn('pull10', '10回', PULL.ten); const left = PULL.pity - s.since5, u = this.now(), five = ITEM[u.five];
    if (T === 'pick') $('show').innerHTML = `<div class="pk" style="${this.art(u)}"><div class="rays"></div><p class="lim"><b>期間限定ピックアップ</b><span class="num">${this.left()}</span></p><div class="gun">${Thumb.of(five)}</div><h3><small>★★★★★　${slotTag(five)}</small>${five.name}</h3><p class="cp"><b>${u.t}</b>${u.s}</p><div class="fr4">${u.four.map(i => `<figure>${Thumb.lazy(ITEM[i])}<figcaption>★4 ${ITEM[i].name}</figcaption></figure>`).join('')}</div></div>`;
    else { const top = ITEMS.filter(i => i.star === 5), pt = ITEM[Home.star5] || ITEM.n3; $('show').innerHTML = `<div class="hero">${Thumb.of(pt)}</div><div class="prize">${top.filter(i => i !== pt).map(i => `<figure data-p="${i.id}">${Thumb.lazy(i)}<figcaption>${i.name}</figcaption></figure>`).join('')}</div><h3>★5「${pt.name}」ほか${top.length - 1}種</h3>`; }
    $('pity').innerHTML = `<span class="gauge ${left <= 10 ? 'hot' : ''}" style="display:block;--p:${s.since5 / (PULL.pity - 1) * 100}%"><u></u></span>あと${left}回以内に★5が必ず出ます（期間限定と常設で共通）。10回まとめて回すと★4以上が1つ確定。${T === 'pick' ? `<br><b>${s.miss5 ? `次の★5は「${five.name}」で確定。` : `★5の半分は「${five.name}」。外れたら、その次の★5で確定します。`}</b>` : ''}`;
    const row = n => { const l = ITEMS.filter(i => i.star === n), up = T === 'pick' && n > 3 ? n === 5 ? [u.five] : u.four : [], r = PULL.rate[n] * 100, rest = l.filter(i => !up.includes(i.id)); return `<p><b class="s${n}">★${n}　${Math.round(r)}%</b>${up.length ? `<br><b>ピックアップ ${up.map(i => ITEM[i].name).join('、')}</b>（1種あたり${(r / 2 / up.length).toFixed(2)}%${n === 5 && s.miss5 ? '、いまは★5なら確定' : ''}）` : ''}<br>${rest.map(i => i.name).join('、')}（1種あたり${(r / (up.length ? 2 : 1) / rest.length).toFixed(2)}%）</p>`; };
    $('odds').innerHTML = [5, 4, 3].map(row).join('') + (T === 'pick' ? `<p>次の週は「${ITEM[this.next().five].name}」。月曜0時（日本時間）に替わります。</p>` : '') + `<p>同じ物が出ると強化されます（最大Lv.${PULL.maxLv}）。最大まで強化した物は G に換わります（★3 ${PULL.back[3]}、★4 ${PULL.back[4]}、★5 ${PULL.back[5]}）。</p>`;
  },
  skins(btn) {
    const o = Skin.odds(), L = [...o.a, ...o.b], f = ITEM[this.look]?.slot === 'skin' ? ITEM[this.look] : L[0] || SKINS.at(-1), all = SKINS.filter(k => k.star && !k.shop); $('show').innerHTML = `<div class="sks"><p class="lim"><b>仕立屋の夜</b><span class="num">${all.length - L.length}/${all.length}着</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}</small>${f.name}</h3><p>${f.note}</p></div><div class="row6">${all.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}</figure>`).join('')}</div></div>`;
    btn('pull1', L.length ? '1着仕立てる' : '全部そろいました', SKINPULL.cost, !L.length); $('pull10').hidden = true; $('pity').innerHTML = '同じスキンは二度出ません。回すたびに、必ず新しい1着が手に入ります。<br>見た目だけの品で、強さは変わりません。装備の「見た目」で着替えられます。';
    $('odds').innerHTML = [[5, o.a], [4, o.b]].filter(q => q[1].length).map(([n, l]) => `<p><b class="s${n}">★${n}　${Math.round(o[n] * 100)}%</b>（1着あたり${(o[n] * 100 / l.length).toFixed(1)}%）<br>${l.map(i => i.name).join('、')}</p>`).join('') + '<p>確率は、まだ持っていないスキンだけで計算しています。</p>';
  },
  init() {
    $('bans').onclick = e => { const b = e.target.closest('[data-b]'); if (b) { this.tab = b.dataset.b; Sound.ui('uiTab'); this.draw(); } };
    $('show').addEventListener('click', e => { const f = e.target.closest('[data-k]'); if (f) { this.look = f.dataset.k; Sound.ui('uiTap'); this.draw(); } });
    $('slots').addEventListener('click', () => { this.t0 = 0; }); $('detail').addEventListener('click', e => { const w = e.target.closest('[data-skw]'), g = e.target.closest('[data-skg]'); if (w) { Skin.wear(w.dataset.skw); Home.gear(); } if (g) { this.tab = 'skin'; Home.gacha(); } });
  },
};
