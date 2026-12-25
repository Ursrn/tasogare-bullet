// ホーム画面（管理拠点）と、依頼、都市マップ、プロフィール、データベース
const DINFO = {
  central: { t: 'ネオンと人波の真ん中。武器店も事務所も、この街の用事はだいたいここで済む。', at: [2, 31, 0] },
  station: { t: '高架を列車が走る街の玄関。地下通路には、表に出ない話も流れている。', at: [6, -106, Math.PI] },
  old: { t: '商店街のアーケードと細い路地。取り壊しを待つ廃ビルで、夜だけ市が立つ。', at: [-146, 28, 1.57] },
  home: { t: '団地と一戸建ての静かな一帯。静かなぶん、困りごとは見えにくい。', at: [-140, -111, 1.57] },
  works: { t: '工場と貨物線。コンテナの奥は、組織の縄張りになっている。', at: [147, -60, 1.57] },
  bay: { t: '倉庫と海沿いの道。観覧車の明かりの下で、荷が人知れず動く。', at: [6, 130, Math.PI] },
};
const TABS = [['main', 'メイン'], ['wanted', '賞金首'], ['normal', '通常依頼'], ['special', '特殊任務'], ['dire', '高難度']];
Object.assign(Home, {
  tab: 'main', dsel: null, dbt: 'folk', prow: null,
  hub() {
    for (const [id, f] of [['toMap', () => this.map()], ['toPro', () => this.profile()], ['toDb', () => this.database()], ['toOpt', () => { $('opts').hidden = false; }]]) $(id).onclick = f;
    $('mtabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) this.missions(b.dataset.tab); }; $('dtabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { this.dbt = b.dataset.tab; this.prow = null; this.database(); } }; $('dlist').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { this.prow = b.dataset.r; this.database(); } };
    $('posters').onscroll = () => { clearTimeout(this.tellT); this.tellT = setTimeout(() => G.state === 'missions' && this.tell(), 160); };
    $('posters').onclick = e => { const po = e.target.closest('.poster'); if (po) this.tell(po); const m = e.target.closest('[data-m]'), j = e.target.closest('[data-j]'); if (m) this.start([...MISSIONS, ENDLESS].find(q => q.id === m.dataset.m)); if (j) this.accept(Roam.list[j.dataset.j]); }; $('mjob').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'rep') return Report.go(); if (b.dataset.a === 'map') this.map(); else if (!Arena.shut) { Roam.drop(); this.missions(this.tab); } };
    $('mdists').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { this.dsel = b.dataset.d; Sound.ui('uiTab'); this.map(); } }; $('mapsw').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { const h = Roam.on ? G.player.p : Roam.at, a = areaAt(h.x, h.z), L = this.areas(b.dataset.v); this.dsel = (L.includes(a) ? a : L[0]).id; Sound.ui('uiTab'); this.map(); } }; $('mapside').onclick = e => { const p = e.target.closest('[data-p]'), a = e.target.closest('[data-a]')?.dataset.a; if (p) { const q = this.sites()[p.dataset.p]; Roam.pin = { x: q.x, z: q.z, name: q.name }; this.map(); } if (a === 'go') this.travel(this.dsel); if (a === 'car') { this.street = false; Roam.back(); Drive.call(); } if (a === 'unpin') { Roam.pin = null; this.map(); } if (a === 'drop' && !Arena.shut) { Roam.drop(); this.map(); } };
    $('toCity').onclick = () => this.toStreet(); $('act').onpointerdown = e => { e.stopPropagation(); Sound.ui('uiTap'); Roam.use(); }; $('beds').onclick = e => { const b = e.target.closest('[data-t]'); if (b) Roam.sleep(b.dataset.t); };
    $('mapc').onclick = e => { // 地図の好きな場所に目印をつける
      const r = $('mapc').getBoundingClientRect(), u = G.rot ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width, v = G.rot ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height, V = this.V, x = lerp(V.x0, V.x1, clamp(V.rot ? v : u, 0, 1)), z = V.rot ? lerp(V.z1, V.z0, clamp(u, 0, 1)) : lerp(V.z0, V.z1, clamp(v, 0, 1)), p = this.sites().find(p => Math.hypot(p.x - x, p.z - z) < 12); this.dsel = areaAt(x, z).id; Roam.pin = p ? { x: p.x, z: p.z, name: p.name } : { x, z, name: '目印' }; this.map();
    };
  },
  toStreet() { const go = () => { this.street = false; Roam.on ? Roam.back() : Roam.start(); }; Hunter.s.how ? go() : this.how(go); },
  accept(j) { const go = () => { this.street = false; if (!Roam.on) Roam.start(); else Roam.back(); Roam.take(j); }; Hunter.s.how ? go() : this.how(go); },
  home(go = true) {
    const s = Hunter.s, n = Hunter.next(), L = Life.s, lv = Life.level(), j = Roam.job; this.street = false; this.purse(); $('rank').innerHTML = `${Hunter.rank()}の賞金稼ぎ<b>評判 Lv.${lv}</b>`; $('hclock').innerHTML = `<b class="num">${Life.clock()}</b><span>${L.day}日目　${TIMES[Life.phase()].name}・${WEATHERS[Env.weather].name}</span>`;
    $('nextM').textContent = !j && Hunter.s.due.length ? `事務所へ報告 ${Hunter.s.due.length}件` : j ? `受注中「${j.title}」` : n ? `次は「${n.name}」 ${yen(n.reward)}` : `街の仕事 ${Roam.list.length}件`; $('mapM').textContent = Roam.on ? `現在地 ${Roam.dist?.name || ''}` : '3つの街へ移動'; $('proM').textContent = `実績 ${FEATS.filter(a => Life.flag('f_' + a.id)).length}/${FEATS.length}`; const nw = Object.keys(L.news).length; $('dbM').textContent = nw ? `新しい情報 ${nw}件` : '人物と賞金首と噂'; $('newDot').hidden = !this.fresh().length && !this.fresh('skin').length; $('gaM').textContent = `限定 ${Market.left()}`; $('dbDot').hidden = !nw;
    $('toCity').innerHTML = Roam.on ? '<i>BACK TO STREET</i><b>街へ戻る</b>' : '<i>GO OUT</i><b>街へ出る</b>'; $('hnews').textContent = this.headline(); if (go) G.go('home');
  },
  headline() { const p = Life.phase(), h = NEWS.filter(q => !q.if || q.if(Life.s)); return h[(Life.s.day * 7 + PHASES.findIndex(q => q[0] === p)) % h.length].t; },

  // ---- 依頼 ----
  // ミナトのひとこと。いま見ている依頼書（触れたもの、または画面の中央に近いもの）に合わせて変わる
  tell(p) {
    const P = $('posters'); if (!p?.classList.contains('poster')) { const c = P.scrollLeft + P.clientWidth * clamp(P.scrollLeft / Math.max(1, P.scrollWidth - P.clientWidth), .1, .9); p = [...P.querySelectorAll('.poster')].sort((a, b) => Math.abs(a.offsetLeft + a.offsetWidth / 2 - c) - Math.abs(b.offsetLeft + b.offsetWidth / 2 - c))[0]; }
    if (p === this.told && p) return; this.told = p; for (const q of P.children) q.classList.toggle('sel', q === p); const b = p?.querySelector('[data-m],[data-j]')?.dataset, m = b && (b.m ? [...MISSIONS, ENDLESS].find(q => q.id === b.m) : Roam.list[b.j]), [f, t] = m ? Minato.view(m, !p.classList.contains('lock')) : ['n', '貼り紙は、いまのところありません。\nお茶でも飲んで待ちましょう。'], A = $('mnav'); A.querySelector('img').src = Folk.portrait('minato', f === 'angry' ? 'n' : f); A.querySelector('p').textContent = t; A.classList.remove('on'); void A.offsetWidth; A.classList.add('on');
  },
  missions(tab) {
    this.purse(); if (tab) this.tab = tab; const s = Hunter.s, best = G.opt.best, next = Hunter.next(), j0 = Roam.job, stuck = Roam.on && Arena.shut, full = Hunter.packed(), due = Hunter.s.due; Roam.board(); $('mtabs').innerHTML = TABS.map(([k, t]) => { const n = k === 'main' ? 0 : Roam.list.filter(j => j.J.tab === k).length; return `<button data-tab="${k}" aria-pressed="${k === this.tab}">${t}${n ? `<i class="num">${n}</i>` : ''}</button>`; }).join('');
    $('mjob').hidden = !j0 && !due.length; if (!j0 && due.length) $('mjob').innerHTML = `<span><b>報告待ち ${due.length}/${Hunter.DUE}件</b>${due.map(d => d.t).join('、')}　${yen(due.reduce((a, d) => a + d.n, 0))}</span><button data-a="rep">事務所へ</button>`; if (j0) $('mjob').innerHTML = `<span><b>受注中</b>${j0.title}　${yen(j0.reward)}　${j0.J.goal}</span><button data-a="map">地図</button>${stuck ? '<small>中断は赤い壁で</small>' : '<button data-a="drop">やめる</button>'}`;
    const dots = dangerDots;
    $('posters').innerHTML = this.tab === 'main' ? [...MISSIONS, ENDLESS].map(m => {
      const end = m.type === 'endless', open = end || Hunter.unlocked(m), done = s.cleared[m.id], lv = end ? 0 : Math.min(5, Math.ceil(m.lv / 2));
      return `<article class="poster ${m.type} ${open ? '' : 'lock'} ${m === next ? 'next' : ''}"><div class="pic">${open ? `<img src="${Thumb.face(m.face)}" alt="">` : '<b>？</b>'}${done ? '<i class="done">達成</i>' : ''}</div>
        <h3>${open ? m.name : '未公開の依頼'}</h3><p>${open ? m.text : 'ひとつ前の依頼を達成すると受けられます。'}</p><p class="goal">${open ? goalText(m) : ''}${lv && open ? dots(lv) : ''}</p>
        <div class="pay num">${end ? (best ? `最高 ${best.toLocaleString()}点` : '制圧ごとに増額') : yen(m.reward)}${!end && open && !done ? `<small>初回 +${yen(m.reward / 2)}</small>` : ''}</div><button data-m="${m.id}" class="go" ${open && !stuck && (end || !full) ? '' : 'disabled'}>${stuck ? '戦闘エリアの中' : open ? !end && full ? '先に報告を' : '出撃する' : '未公開'}</button></article>`;
    }).join('') : Roam.list.map((j, i) => j.J.tab !== this.tab ? '' : `<article class="poster ${j.J.cls} ${Quest.open2(j) ? '' : 'shutq'}"><div class="pic"><img src="${j.who ? Folk.portrait(j.who) : Thumb.face(j.face)}" alt=""><em>${j.d.name}</em>${Quest.open2(j) ? '' : `<i class="need">評判 Lv.${j.req}<small>いま Lv.${Life.level()}</small></i>`}</div><h3>${j.title}</h3><p>${j.text || j.J.text(j.d.name)}</p><p class="goal">${j.J.goal.replace("光の輪の中で", "")}${dots(j.hard)}</p><div class="pay num">${yen(j.reward)}</div><button data-j="${i}" class="go" ${stuck || full || !Quest.open2(j) ? 'disabled' : ''}>${stuck ? '戦闘エリアの中' : !Quest.open2(j) ? `Lv.${j.req} から受注可` : full ? '先に報告を' : '引き受ける'}</button></article>`).join('') || `<p class="none0">${this.tab === 'special' ? 'いまは特殊任務がありません。街で人と話すと、舞いこむことがあります。' : 'いまは出ていません。時間がたつと新しい依頼が届きます。'}</p>`;
    G.go('missions'); this.told = null; const P = $('posters'), t = P.querySelector('.next') || P.firstElementChild; P.scrollLeft = this.tab === 'main' ? t.offsetLeft - (P.clientWidth - t.offsetWidth) / 2 : 0; this.tell(t);
  },

  // ---- 都市マップ ----
  sites() { return this._s ||= [...PLACES.filter(p => !p.hide), ...SHOPS_EXTRA].map(p => ({ ...p, d: areaAt(p.x, p.z).id })); },
  // 地図に映す範囲。黄昏市と夕闇市を切り替える
  VIEWS: { tasogare: { name: '黄昏市', x0: -208, x1: 208, z0: -168, z1: 146 }, yami: { name: '夕闇市', rot: 1, x0: -400, x1: -208, z0: -168, z1: 146 }, kyoku: { name: '極光市', x0: 208, x1: 520, z0: -168, z1: 146 } },
  areas(id) { return id === 'yami' ? WARDS : id === 'kyoku' ? KWARDS : DISTRICTS.filter(d => d.id !== 'yami' && d.id !== 'kyoku'); },
  map() {
    const P = G.player.p, here = Roam.on ? areaAt(P.x, P.z) : areaAt(Roam.at.x, Roam.at.z), d = [...WARDS, ...KWARDS, ...DISTRICTS].find(q => q.id === (this.dsel ||= here.id)), vid = WARDS.includes(d) ? 'yami' : KWARDS.includes(d) ? 'kyoku' : 'tasogare', V = this.V = { ...this.VIEWS[vid], areas: this.areas(vid) }, I = DINFO[d.id] || d, j = Roam.job, S = this.sites(), W = V.rot ? V.z1 - V.z0 : V.x1 - V.x0, H = V.rot ? V.x1 - V.x0 : V.z1 - V.z0, busy = Roam.on && Roam.locked(); this.purse(); $('mapname').textContent = V.name; $('mapsw').innerHTML = Object.entries(this.VIEWS).map(([k, v]) => `<button data-v="${k}" aria-pressed="${k === vid}">${v.name}</button>`).join(''); $('mapw').style.aspectRatio = `${W}/${H}`; const cv = $('mapc'); if (cv.width !== W * 3) { cv.width = W * 3; cv.height = H * 3; } $('mapw').classList.toggle('yami', vid === 'yami'); G.go('map'); Roam.drawMap(cv, d, V);
    const lab = { central: [2, 8], station: [10, -120], old: [-150, 10], home: [-145, -116], works: [144, -78], bay: [30, 114] }; $('mdists').innerHTML = V.areas.map(q => { const l = q.lab || lab[q.id], u = V.rot ? V.z1 - l[1] : l[0] - V.x0, v = V.rot ? l[0] - V.x0 : l[1] - V.z0; return `<button data-d="${q.id}" aria-pressed="${q === d}" style="left:${u / W * 100}%;top:${v / H * 100}%"><i>${q.en}</i>${q.name}${q === here ? '<em>現在地</em>' : ''}${j && areaAt(j.x, j.z) === q ? '<em class="j">依頼</em>' : ''}</button>`; }).join('');
    const list = S.map((p, i) => [p, i]).filter(([p]) => p.d === d.id), folk = Object.keys(CAST).filter(k => { const a = Folk.where(k); return a && Life.s.heard['met_' + k] && areaAt(a[0], a[1]) === d; }), lore = LORE.filter(l => areaAt(l.x, l.z) === d);
    $('mapside').innerHTML = `<h3><i>${d.en}</i>${d.name}</h3><p>${I.t}</p><p class="ms">危険度 ${'●'.repeat(d.danger)}${'○'.repeat(4 - d.danger)}　情報地点 ${lore.filter(l => Life.s.info[l.id]).length}/${lore.length}${WARDS.includes(d) ? d.hot ? '　交戦地帯' : '　休戦地帯' : KWARDS.includes(d) ? '　警護区域' : ''}</p>${folk.length ? `<p class="ms">いまここにいる人：${folk.map(k => CAST[k].name).join('、')}</p>` : ''}
      <button class="go" data-a="go" ${busy || (Roam.on && d === here) ? 'disabled' : ''}>${busy ? '戦闘エリアの中では移動できません' : Roam.on && d === here ? 'いまいる地区です' : `${d.name}へ移動`}</button>${Roam.on && !G.rider && !busy ? '<button data-a="car" class="pl"><b>車</b>自分の車を近くへ呼ぶ</button>' : ''}${j ? `<div class="mj"><b>受注中</b>${j.title}<br><small>${j.J.goal}</small>${Arena.shut ? '' : '<button data-a="drop">やめる</button>'}</div>` : ''}
      ${list.map(([p, i]) => `<button data-p="${i}" class="pl"><b class="num">${i + 1}</b>${p.name}<small class="${Folk.open(p.id) ? '' : 'cl'}">${Folk.hours(p.id)}</small></button>`).join('')}${Roam.pin ? `<button data-a="unpin" class="pl">目印「${Roam.pin.name}」を消す</button>` : ''}`; $('mapside').scrollTop = 0;
  },
  travel(id) { // 地区への移動。時計が進む
    const a = (DINFO[id] || [...WARDS, ...KWARDS].find(w => w.id === id)).at, go = () => { this.street = false; if (!Roam.on) Roam.start(true); const c = World.pos(World.near(World.cell(a[0], a[1]))); Life.pass(30, true); Life.stat('travel'); Roam.arrive({ x: c.x, z: c.z, yaw: a[2] }); Roam.back(); Sound.play('train', { vol: .5 }); }; Hunter.s.how ? go() : this.how(go);
  },

  bed() { this.purse(); const p = Life.phase(); $('beds').innerHTML = PHASES.map(([k]) => `<button data-t="${k}" class="t-${k}" ${k === p ? 'aria-current="true"' : ''}><b>${TIMES[k].name}</b><span>${k === p ? 'いまの時間。明日のこの時間まで' : 'まで休む'}</span></button>`).join(''); G.go('bed'); },

  // ---- プロフィール ----
  profile() {
    this.purse(); const s = Hunter.s, L = Life.s, lv = Life.level(), a = Life.need(lv), b = Life.need(lv + 1), n = k => Life.n(k).toLocaleString(); $('pmain').innerHTML = `<div class="pl0"><i>BOUNTY HUNTER</i><h3>${Hunter.rank()}</h3><p>黄昏市　${L.day}日目</p></div><div class="lv"><b class="num">Lv.${lv}</b><div><span style="width:${(L.xp - a) / (b - a) * 100}%"></span></div><small>評判　次まであと ${b - L.xp}</small></div>
      <dl>${[['通算の賞金', yen(s.total)], ['達成した依頼', Object.keys(s.cleared).length + '/10'], ['街の仕事', n('jobs') + '件'], ['倒した敵', n('kills') + '人'], ['ヘッドショット', n('heads')], ['話した回数', n('talk')]].map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join('')}</dl>`;
    $('feats').innerHTML = FEATS.map(f => { const v = Math.min(f.n, Life.val(f)), ok = Life.flag('f_' + f.id) || v >= f.n; return `<div class="ft ${ok ? 'ok' : ''}"><b>${f.name}</b><p>${f.text}</p><span class="num">${ok ? '達成' : `${v}/${f.n}`}</span></div>`; }).join(''); G.go('profile');
  },

  // ---- データベース ----
  database() {
    const L = Life.s, t = this.dbt, T = [['folk', '人物'], ['wanted', '賞金首'], ['info', '情報'], ['log', '記録']]; this.purse(); $('dtabs').innerHTML = T.map(([k, n]) => `<button data-tab="${k}" aria-pressed="${k === t}">${n}</button>`).join('');
    const bs = [...Object.entries(BOSSES).map(([k, b]) => ({ id: k, ...b, m: MISSIONS.find(m => m.boss === k) })), ...WANTED.map((b, i) => ({ id: 'w' + i, ...b })), ...DREAD.map((b, i) => ({ id: 'd' + i, ...b }))];
    const rows = t === 'folk' ? Object.keys(CAST).map(k => ({ id: k, ok: L.heard['met_' + k], n: CAST[k].name, s: CAST[k].org })) : t === 'wanted' ? bs.map(b => { const c = b.m ? Hunter.s.cleared[b.m.id] : Life.n('b_' + b.name); return { id: b.id, ok: b.m ? Hunter.unlocked(b.m) : true, n: b.name, s: c ? `撃破 ${c}回` : '手配中', b, c }; }) : t === 'info' ? Object.keys(INFO).map(k => ({ id: k, ok: L.info[k], n: INFO[k].name, s: INFO[k].tag, nw: L.news[k] })) : [];
    const cur = rows.find(r => r.id === this.prow && r.ok) || rows.find(r => r.ok); $('dlist').innerHTML = t === 'log' ? [...L.log].reverse().map(l => `<div class="lg"><span class="num">${l.d}日目</span><b>${l.t}</b>${l.p ? `<em class="num">+${yen(l.p)}</em>` : ''}</div>`).join('') || '<p class="none0">まだ記録がありません。仕事を終えると、ここに残ります。</p>' : rows.map(r => `<button data-r="${r.id}" ${r.ok ? '' : 'disabled'} aria-pressed="${r === cur}"><b>${r.ok ? r.n : '？？？'}</b><small>${r.ok ? r.s : t === 'folk' ? 'まだ会っていない' : '未発見'}</small>${r.nw ? '<em>新着</em>' : ''}</button>`).join('');
    let h = ''; if (t !== 'log' && cur) { if (t === 'folk') { const c = CAST[cur.id], a = Folk.where(cur.id); h = `<img src="${Folk.portrait(cur.id)}" alt=""><h3>${c.name}</h3><p class="ms">${c.org}</p><p>${c.bio}</p>${(c.more || []).filter(m => m[0](L)).map(m => `<p>${m[1]}</p>`).join('')}<p class="ms">いまの居場所：${a ? a[3] || areaAt(a[0], a[1]).name : '見当たらない'}</p>`; } if (t === 'wanted') h = `<img src="${Thumb.face(cur.b.geo)}" alt=""><h3>${cur.n}</h3><p class="ms">${cur.s}</p><p>${WTEXT[cur.id] || ''}</p>`; if (t === 'info') { h = `<h3>${cur.n}</h3><p class="ms">${INFO[cur.id].tag}</p><p>${INFO[cur.id].text}</p>`; delete L.news[cur.id]; } } $('dbody').innerHTML = h; $('database').classList.toggle('wide', t === 'log'); if (G.state !== 'database') G.go('database');
  },
  tune(k) { const it = ITEM[this.sel] || ITEM[Hunter.s.equip[this.slot]], T = Life.s.tune; if (k === 'off') delete T[it.id]; else { const c = TUNE[k].cost; if (Hunter.s.money < c) { Sound.play('dry', { vol: .6 }); this.tmsg = `あと ${yen(c - Hunter.s.money)} 足りません`; return this.gear(); } Hunter.s.money -= c; T[it.id] = k; } this.tmsg = ''; Hunter.save(); Sound.play('bolt', { vol: .6 }); Roam.tuned = true; this.gear(); },
});
