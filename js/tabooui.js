// 禁忌クエストの画面：受注の調書（FORBIDDEN QUEST）、登場の題字、討伐の結果と回収データ、専用装備、政府軍の無線の顔
// 専用装備。素材と交換でき、重ねるほど Lv. が上がる。TABOO の gun は、初めて倒した人がもらえる1丁
const TABOOGEAR = [
  { id: 'tb_l', taboo: 'tb1', cost: 18, slot: 'lmg', star: 5, name: '廃骸重機砲・残響', note: '止まったはずの機械が、まだどこかで鳴っている。', trait: ['廃鉄粉砕', '16発当てるたびに衝撃波が走り、まわり7mの敵をまとめて砕く。大きな相手には特によく響く。'], d: { cal: '残骸重機関砲', dmg: 41, rpm: 740, mag: 120, res: 360, kick: .0125, speed: .88, toll: { n: 16, dmg: 190, r: 7, c: [4, .8, .4] }, arm: { ...ARMS.lmg, c: [6, 1.4, .5], c2: [6, .5, .3] } }, pal: { tan: 0x3a3a42, blk: 0x141417, gm: 0x7c1719 }, opt: { heavy: 1, glow: 0xff3a22 }, orn: 'gargan' },
  { id: 'tb_a', taboo: 'tb1', cost: 12, slot: 'armor', star: 5, name: '重工区の胸甲', note: '第七重工区で拾われた装甲板。番号だけが、きれいに削られている。', fx: { hp: 80, dr: .1, reload: .06 }, col: '#7c1719', art: 'tbplate' },
  { id: 'tb_g', taboo: 'tb1', cost: 12, slot: 'gadget', star: 5, name: '消えないセンサー', note: '電源はどこにもつながっていない。それなのに、ときどき赤く光る。', fx: { head: .2, ammo: .12 }, col: '#ff4a34', art: 'tbeye' },
];
for (const i of TABOOGEAR) { i.lim = 1; ITEMS.push(i); ITEM[i.id] = i; }
Object.assign(Lim.ART, {
  tbplate: (c, w, K) => `<path d="M22 16l18 6h20l18-6 8 26-10 46-26 8-26-8-10-46z" fill="#3a3a42"/><path d="M40 22l10 14 10-14M50 36v54" fill="none"/><path d="M24 40l22 6v14l-20-4zM76 40l-22 6v14l20-4z" fill="${c}"/><path d="M30 66l16 4v12l-13-4zM70 66l-16 4v12l13-4z" fill="#63646c"/><path d="M27 24l10 4M73 24l-10 4" stroke="#8d8b88" stroke-width="4"/><circle cx="50" cy="49" r="5" fill="#ff5a3a"/><path d="M33 86l6 2M61 88l6-2" stroke="${w}" stroke-width="3"/>`,
  tbeye: (c, w, K) => `<path d="M14 50L30 22h40l16 28-16 28H30z" fill="#3a3a42"/><circle cx="50" cy="50" r="24" fill="#17171b"/><circle cx="50" cy="50" r="16" fill="${c}"/><circle cx="50" cy="50" r="6" fill="#ffe0c0"/><path d="M50 6v14M50 80v14M6 50h8M86 50h8" stroke="#8d8b88" stroke-width="5"/><path d="M34 30l6 6M66 30l-6 6M34 70l6-6M66 70l-6-6" stroke="#63646c" stroke-width="5"/>`,
});
// 残響：剥がれた装甲板、赤いセンサー、銃身に並ぶ短い煙突
Star.ORN.gargan = (b, g) => {
  for (const s of [-1, 1]) { b.add('metal', prof([[-.12, -.02], [-.1, .034], [.05, .04], [.1, .012], [.08, -.024]], .006, .001), xf(s * .031, .012, -.06), 0x2b2b31); b.add('metal', prof([[-.06, -.008], [-.05, .02], [.04, .024], [.06, 0]], .004, .001), xf(s * .036, .014, -.05), 0x7c1719); for (const z of [-.13, .02]) b.add('metal', new THREE.OctahedronGeometry(.005, 0), xf(s * .037, .034, z), 0x8d8b88); b.add('metal', limb([s * .02, -.018, .02], [s * .024, -.024, -.34], .005, .004, 6), null, 0x5c392c); }
  b.add('metal', CylZ(.017, .02, .05, 16), xf(0, .058, -.1), 0x17171b); b.add('glow', new THREE.SphereGeometry(.0125, 12, 9), xf(0, .058, -.128), g); for (let i = 0; i < 3; i++) { b.add('metal', Cyl(.008, .01, .036 - i * .006, 9), xf(0, .036, -.24 - i * .045, -.2), i % 2 ? 0x5c392c : 0x3d3d45); b.add('glow', Cyl(.006, .006, .002, 8), xf(0, .055 - i * .003, -.244 - i * .045, -.2), g); }
  for (let i = 0; i < 3; i++) b.add('metal', new THREE.TorusGeometry(.024, .0045, 6, 18), xf(0, .004, -.42 - i * .06), i === 1 ? 0x7c1719 : 0x63646c);
};
CUTS.tb_l = { ...CUTS.x_r, c: ['#0b0a0c', '#7c1719', '#ff6a4a'], en: 'GARGAN / REVERB' };

// 封鎖部隊の声。顔は出さず、番号の入った覆面だけを見せる
RVOICE.gvt = { name: '政府軍　封鎖部隊', col: '#c8412e' };
{
  const c = document.createElement('canvas'); c.width = c.height = 160; const q = c.getContext('2d'), P = (f, ...p) => { q.fillStyle = f; q.beginPath(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fill(); }, g = q.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#2a1214'); g.addColorStop(1, '#0c0a0c'); q.fillStyle = g; q.fillRect(0, 0, 160, 160); q.strokeStyle = 'rgba(200,65,46,.28)'; q.lineWidth = 2; for (let y = 8; y < 160; y += 9) { q.beginPath(); q.moveTo(0, y); q.lineTo(160, y); q.stroke(); }
  P('#26262c', [14, 160], [26, 124], [58, 112], [102, 112], [134, 124], [146, 160]); P('#7c1719', [26, 124], [44, 117], [40, 160], [20, 160]); P('#3d3d45', [44, 66], [50, 34], [80, 20], [110, 34], [116, 66], [112, 96], [94, 120], [66, 120], [48, 96]); P('#2b2b31', [44, 62], [50, 32], [80, 18], [110, 32], [116, 62], [80, 52]); P('#121216', [50, 66], [80, 60], [110, 66], [106, 82], [54, 82]); P('#ff4a34', [58, 71], [76, 68], [76, 74], [59, 77]); P('#ff4a34', [102, 71], [84, 68], [84, 74], [101, 77]); P('#63646c', [66, 90], [94, 90], [90, 114], [70, 114]); q.fillStyle = '#17171b'; for (let i = 0; i < 4; i++) q.fillRect(71 + i * 5, 95, 2.500, 14);
  q.fillStyle = '#c9c3b8'; q.font = '800 17px "Barlow Condensed",sans-serif'; q.textAlign = 'center'; q.fillText('07', 80, 46); Thumb.img.por_gvtn = c.toDataURL();
}

Object.assign(Taboo, {
  pick: 'tb1', sure: '', say: '',
  // ---- 受注の画面 ----
  open() { this.sure = this.say = ''; Home.purse(); Roam.board(); this.draw(); if (G.state !== 'taboo') G.go('taboo'); $('tbbox').scrollTop = 0; },
  face(t) { return this._f ||= Titan.face(t.beast); },
  // 受けられない理由。なければ空
  why(t) { const n = this.left(t), mid = Link.mid && G.mission; return n ? `「絶級」をあと${n}件達成すると受注できます` : mid ? '依頼の途中です' : Roam.on && Arena.shut ? '戦闘エリアの中です' : Hunter.packed() ? '先に事務所で報告してください' : this.short({ id: t.id }) ? `参加料 ${yen(TABOOT.fee)} が手持ちにありません` : ''; },
  // 調書。hall: 集会所の掲示板に出すとき
  file(t, hall) {
    const s = this.s, won = s.won[t.id] || 0, n = this.left(t), why = hall ? '' : this.why(t), D = TITANS[t.beast], it = ITEM[t.gun], own = it && Hunter.s.owned[it.id], j = Roam.list.find(j => j.id === t.id), on = Hall.pick?.kind === 'taboo' && Hall.pick.title === t.title, cur = Roam.job?.id === t.id, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    const go = hall ? `<button data-h="pick" data-i="${Roam.list.indexOf(j)}" class="${n ? '' : 'go'}" ${on ? 'disabled' : ''}>${on ? '選択中' : n ? `絶級 あと${n}件` : 'この任務を選ぶ'}</button>` : cur ? `<button data-tb="quit">${this.sure === 'quit' ? '本当に中断する' : '任務を中断する'}</button>` : `<button data-tb="take" class="${why ? '' : 'go'}" ${why ? 'disabled' : ''}>${this.sure === 'take' ? 'もう一度押して受注' : '受注する'}</button>`;
    return `<article class="fq ${won ? 'fin' : ''}"><div class="fqp"><img src="${this.face(t)}" alt="${t.title}"><i>${t.no}</i><em>${won ? '討伐済' : '未討伐'}</em></div><div class="fqm"><small>QUEST ${t.no}　禁忌指定個体　No.${t.no}</small><h3>${t.title}<span>${t.en}</span></h3><dl>${row('危険度', `<b class="fqr">${'<i></i>'.repeat(t.risk)}</b>${t.danger}`)}${row('分類', t.cls)}${row('出現区域', t.area)}${row('全高／全長', `<span class="num">約${t.h}m ／ 約${t.len}m</span>`)}${row('討伐状況', won ? `討伐 <span class="num">${won}</span>回　最短 <span class="num">${s.best[t.id] ? Raid.time(s.best[t.id]) : '記録なし'}</span>` : '未討伐')}${row('報酬', `<b class="num">${yen(this.gold(t))}</b>　${t.mat.n} ×${TABOOT.mat}〜${TABOOT.mat + D.parts.length}${won ? '' : `<br>初回だけ　専用武器「${it.name}」${own ? '（入手済み）' : ''}、称号「廃骸を鎮めた者」`}`)}</dl><footer><p>参加料 <b class="num">${yen(TABOOT.fee)}</b><small>勝てば戻り、負けると戻りません。制限時間 ${Math.round(t.all / 60)}分、1〜3人</small></p>${go}</footer>${why ? `<p class="fqw">${why}</p>` : ''}</div></article>`;
  },
  draw() {
    const t = this.of(this.pick), s = this.s, won = s.won[t.id] || 0, m = s.mat[t.id] || 0, O = SHOW[t.beast].outro;
    const shop = TABOOGEAR.filter(i => i.taboo === t.id).map(it => { const own = Hunter.s.owned[it.id] || 0, max = own >= PULL.maxLv; return `<li class="${own ? 'own' : ''}"><div class="pic">${Thumb.lazy(it)}</div><b>${it.name}<small>${slotTag(it)}${own ? `　Lv.${own}` : ''}</small></b><p>${it.trait ? `<strong>${it.trait[0]}</strong>${it.trait[1]}` : Object.entries(it.fx).map(([k, v]) => `${FX_TEXT[k][0]} ${FX_TEXT[k][1](v)}`).join('　')}</p><button data-tg="${it.id}" class="${m >= it.cost && !max ? 'go' : ''}" ${max ? 'disabled' : ''}>${max ? '最大' : this.sure === it.id ? 'もう一度押す' : `制御核片 ${it.cost}個`}</button></li>`; }).join('');
    const h = `${this.file(t)}${this.say ? `<p class="fqs" role="status">${this.say}</p>` : ''}<section class="fql"><h4>調書<span>${won ? '一部開示' : '抜粋'}</span></h4>${t.lore.map((p, i) => i && !won ? `<p class="blk">${p.replace(/[^、。]/g, '█')}</p>` : `<p>${p}</p>`).join('')}${won ? '' : '<p class="fqn">続きは、討伐のあとに開示されます。</p>'}</section>${won ? `<section class="fqd"><h4>回収データ<span>${s.day[t.id] || ''}</span></h4><pre>${O.lines.map(l => l[1]).join('\n')}</pre><p>制御装置の記録は、読み出した直後に外部から消去された。残っているのは、この写しだけ。</p></section>` : ''}<section class="fqx"><h4>専用素材の交換<span>${t.mat.n} <b class="num">${m}</b>個</span></h4><ul class="rdshop">${shop}</ul><p class="fqn">制御核片は、倒すと${TABOOT.mat}個、部位を1つ壊すたびにもう1個もらえます。同じ装備を交換すると、Lv.が上がります。</p></section><p class="fqe">No.002 以降の記録は、閲覧が許可されていません。</p>`;
    const b = $('tbbox'); if (b._h !== h) { const y = b.scrollTop; b._h = h; b.innerHTML = h; b.scrollTop = y; }
  },
  buy(id) {
    const it = TABOOGEAR.find(i => i.id === id), S = Hunter.s, s = this.s, m = it && s.mat[it.taboo] || 0, own = it && S.owned[id] || 0; if (!it || own >= PULL.maxLv) return; if (m < it.cost) { this.say = `制御核片があと${it.cost - m}個足りません。`; Sound.play('dry', { vol: .5 }); return this.draw(); } if (this.sure !== id) { this.sure = id; Sound.ui('uiTap'); return this.draw(); }
    this.sure = ''; s.mat[it.taboo] = m - it.cost; S.owned[id] = own + 1; Hunter.save(); G.gun?.refresh?.(); Sound.play('rare', { vol: .7 }); this.say = own ? `「${it.name}」が Lv.${own + 1} になりました。` : `「${it.name}」を手に入れました。装備で持てます。`; this.draw();
  },
  click(e) {
    const g = e.target.closest('[data-tg]'); if (g) return this.buy(g.dataset.tg); if (e.target.closest('[data-tb=quit]')) return this.stop(); if (!e.target.closest('[data-tb=take]')) return; const t = this.of(this.pick), why = this.why(t); if (why) { this.say = why; Sound.play('dry', { vol: .5 }); return this.draw(); }
    if (this.sure !== 'take') { this.sure = 'take'; Sound.ui('uiTap'); return this.draw(); } this.sure = ''; const j = Roam.list.find(j => j.id === t.id); if (j) { Sound.ui('uiGo'); Home.accept(j); }
  },
  // 途中でやめる。参加料は戻らない
  stop() { if (this.sure !== 'quit') { this.sure = 'quit'; Sound.ui('uiTap'); return this.draw(); } this.sure = ''; const j = Roam.job; if (j?.kind !== 'taboo') return this.draw(); Sound.ui('uiBack'); Home.street = false; Roam.back(); if (Duo.guest) return Duo.send('ak', ['quit']); if (Titan.now?.alive === false && this.s.owe) return; Roam.fail('任務を中断した'); },
  page() { return `<p class="fqh">FORBIDDEN QUEST<span>政府軍 機密指定</span></p>${this.file(this.of(this.pick), 1)}`; },

  // ---- 演出の上に重ねる文字 ----
  el(id, cls = '') { return this['$' + id] ||= (() => { const d = document.createElement(id === 'tbskip' ? 'button' : 'div'); d.id = id; d.className = cls; d.hidden = true; $('app').append(d); if (id === 'tbskip') d.onclick = () => this.skipped(); return d; })(); },
  caption(e) { const d = this.el('tbcap'); if (!e) { d.hidden = true; return; } const t = TABOO.find(t => t.beast === e.titan); d.innerHTML = `<small>禁忌指定個体　No.${t.no}</small><b>${t.title}</b><span>${t.en}</span><i>全高 約${t.h}m　全長 約${t.len}m</i>`; d.hidden = false; },
  skip(on, text) { const b = this.el('tbskip'); if (b.hidden === !on && (!on || b._t === text)) return; b.hidden = !on; if (on) b.textContent = b._t = text; },
  skipped() { const j = this.job; if (!j) return; Sound.ui('uiTap'); j.sk = 1; this.skip(0); },
  shut() { document.body.classList.remove('tbdat'); for (const k of ['$tbcap', '$tbskip', '$tbsheet']) if (this[k]) this[k].hidden = true; },
  // 討伐の結果、続けて回収データ
  sheet(j, e, O, t) {
    const d = this.el('tbsheet'), T = this.of(j.id), D = e.D; let h = '', c = '';
    if (t >= O.clear[0] && t < O.clear[1]) { c = 'clr'; const it = j.first9 && ITEM[T.gun], n = this.count(j.br); h = `<small>FORBIDDEN QUEST　No.${T.no}</small><h2>QUEST CLEAR</h2><p>${T.title}　討伐</p><dl><div><dt>討伐時間</dt><dd class="num">${Raid.time(j.tm9)}</dd></div><div><dt>部位破壊</dt><dd class="num">${n} / ${D.parts.length}</dd></div><div><dt>${T.mat.n}</dt><dd class="num">${this.test ? 'なし' : `+${j.gain}`}</dd></div><div><dt>報酬</dt><dd class="num">${this.test ? 'なし' : j.help0 ? '助っ人' : yen(Math.round(this.gold(T) * Duo.pay(j)))}</dd></div></dl>${this.test ? '<p>試し用のため、報酬と記録はつきません</p>' : it ? `<p class="new">専用武器「${it.name}」、称号「廃骸を鎮めた者」を獲得</p>` : ''}`; }
    else if (t >= O.data[0] && t < O.data[1]) { const u = t - O.data[0], w = u - O.wipe, L = O.lines.filter(l => u >= l[0]); c = 'dat' + (w >= 0 ? ' era' : ''); h = `<header><b>制御装置　記録読み出し</b><span>政府軍 回収班</span></header>${L.map(([, s], i) => { const k = w >= 0 && w > i * .32, l = i === O.lines.length - 1; return `<p class="${l ? 'last' : ''}${k ? ' gone' : ''}">${k ? s.replace(/\S/g, '█') : s}</p>`; }).join('')}${w >= 0 ? `<footer>${w < 2.4 ? '警告　遠隔消去を検出　' + Math.min(100, Math.round(w / 2.2 * 100)) + '%' : 'NO DATA'}</footer>` : ''}`; }
    document.body.classList.toggle('tbdat', c.startsWith('dat')); d.hidden = !h; if (h && d._h !== h) { if (d.className !== c) d.className = c; d._h = h; d.innerHTML = h; if (c.startsWith('dat')) Sound.play('tick' in Sound.buf ? 'tick' : 'uiTap', { vol: .25 }); }
  },
});

{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  // 端末の「依頼」の中の1画面として扱う。戻ると、ひとつ前の見出しに戻る
  LAPP.taboo = 'request'; wrap(Home, 'missions', function (g, tab) { if (tab === 'taboo') return Taboo.open(); g(tab); });
  wrap(Hall, 'draw', function (g) { g(); if (this.tab !== 'taboo' || !$('hltabs')) return; const e = $('hllist'), h = Taboo.page(); if (e._t !== h || !e.querySelector('.fq')) { e._t = h; e._h = null; e.innerHTML = h; } });
  $('tbbox').onclick = e => Taboo.click(e);
  addEventListener('keydown', e => { if (e.code === 'Enter' && Field.cine && Taboo.$tbskip && !Taboo.$tbskip.hidden) { e.stopImmediatePropagation(); Taboo.skipped(); } }, true);
}
