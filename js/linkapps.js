// LINK≡ のアプリ：メッセージ、ニュース、連絡先、予定、キャラクター、ショップ、データベースの追加分
// 台詞と記事は linkdata.js。もとからある記録（Hunter、Life、Roam、SHOPS など）を読み、同じ値を二重には持たない
const lkPlain = t => t.replace(/^\w+\|/, ''), lkArea = id => [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(d => d.id === id), lkCity = ['黄昏市', '夕闇市', '極光市', '旧払暁市'];
// 人の顔。描くのに少しかかるので、画面を出してから1人ずつ作る
const Face = {
  of(k) { const u = Thumb.img['por_' + k + 'n']; if (u) return `<img src="${u}" alt="">`; clearTimeout(this.t); this.t = setTimeout(() => this.fill(), 40); return `<img data-por="${k}" alt="">`; },
  fill() { if (!G.menu()) return; if (Link.busy) { this.t = setTimeout(() => this.fill(), 80); return; } const e = document.querySelector('img[data-por]'); if (!e) return; const k = e.dataset.por, u = Folk.portrait(k); for (const i of document.querySelectorAll(`img[data-por="${k}"]`)) { if (u) i.src = u; i.removeAttribute('data-por'); } this.t = setTimeout(() => this.fill(), 24); },
};

// ---- メッセージ ----
const Mail = {
  cur: null, typing: null, tab: 'city',
  get m() { return Link.s.msg; },
  last(k) { const L = this.m[k]; return L?.[L.length - 1]; },
  // 届ける。会ったことのない人からは届かない。quiet: 画面の上に出さない、mute: 通知も残さない
  send(k, lines, o = {}) {
    const s = Link.s; if (!CAST[k] || !s.met[k]) return false; const L = s.msg[k] ||= [], a = Link.now(); if (L.length && L[L.length - 1].t === lines[lines.length - 1] && !o.re) return false;
    lines.forEach((t, i) => L.push({ a, t, me: 0, g: i === lines.length - 1 ? o.g : undefined })); if (L.length > 40) L.splice(0, L.length - 40); if (o.re) s.ask[k] = o.re; const seen = G.state === 'messages' && this.tab === 'city' && this.cur === k;
    if (!o.mute) { const q = Link.note('messages', CAST[k].name, lkPlain(lines[0]), { k, go: k, one: 1, quiet: o.quiet || seen, tag: o.tag }); if (seen) Link.read(p => p.id === q.id); } if (G.state === 'messages') this.draw(); return true;
  },
  // 自分から選んだ返事。相手の答えは先に保存しておき、画面では少しずつ見せる
  reply(i) {
    const k = this.cur, s = Link.s, r = REPLY[s.ask[k]]?.[i]; if (!r || this.typing) return; const L = s.msg[k] ||= [], a = Link.now(); delete s.ask[k]; L.push({ a, t: r[0], me: 1 }); for (const t of r[1]) L.push({ a, t, me: 0 }); if (r[2]) { s.ev['job_' + r[2]] = 1; Cal.sync(true); L[L.length - 1].g = ['request', JOBS[MJOBS[r[2]].kind].tab, '依頼を見る']; }
    if (L.length > 40) L.splice(0, L.length - 40); Life.gain(2); Hunter.save(); if (G.opt.fxs) { this.typing = { k, n: r[1].length }; this.step(); } this.draw();
  },
  step() { clearTimeout(this.tt); this.tt = setTimeout(() => { const y = this.typing; if (!y) return; if (--y.n > 0) this.step(); else this.typing = null; if (G.state === 'messages') { Sound.play('lkNote', { vol: .2 }); this.draw(); } }, 900); },
  open(k) {
    const n = Link.s.nt.filter(q => !q.r && q.app === 'messages').pop(), to = String(k || n?.k || ''); if (to.startsWith('fr_')) return Pals.show(to); if (to) this.tab = 'city'; if (k && Link.s.met[k]) this.cur = k; else if (n?.k && !this.cur) this.cur = n.k; if (!this.cur) this.cur = this.order()[0] || 'minato'; this.draw(); if (G.state !== 'messages') G.go('messages'); this.end();
  },
  order() { return Object.keys(this.m).filter(k => CAST[k] && this.m[k].length).sort((a, b) => this.last(b).a - this.last(a).a); },
  draw() {
    if (this.tab === 'pal') return Pals.draw(); if (this.tab === 'board') return Board.draw(); $('mre').className = ''; Pals.fk = null; if (!this.cur) this.cur = this.order()[0] || 'minato'; const k = this.cur, L = this.order(); Link.read(q => q.app === 'messages' && q.k === k); if (!L.includes(k) && CAST[k]) L.unshift(k); $('mlist').innerHTML = L.map(q => { const m = this.last(q), n = Link.unread('messages', q); return `<button data-k="${q}" aria-pressed="${q === k}">${Face.of(q)}<span><b>${CAST[q].name}</b><small>${m ? (m.me ? 'あなた：' : '') + lkPlain(m.t) : 'まだやりとりはありません'}</small></span>${m ? `<time class="num">${Link.stamp(m.a)}</time>` : ''}${n ? `<em class="num">${n}</em>` : ''}</button>`; }).join('');
    const c = CAST[k], all = this.m[k] || [], hide = this.typing?.k === k ? this.typing.n : 0, M = all.slice(0, all.length - hide); let d = -1; $('mhead').innerHTML = `${Face.of(k)}<span><b>${c.name}</b><small>${c.org}</small></span><button data-c="${k}">連絡先</button>`; $('mhead').style.setProperty('--c', c.col);
    $('mlog').innerHTML = M.map((m, i) => { const dd = m.a / 1440 | 0, h = dd !== d ? `<p class="dy">${dd === Life.s.day ? '今日' : dd === Life.s.day - 1 ? '昨日' : `${dd}日目`}</p>` : ''; d = dd; const g = m.g; return `${h}<div class="ms1 ${m.me ? 'me' : ''}">${lkPlain(m.t)}${g ? `<button data-g="${i}">${g[2] || APPS[g[0]].jp}</button>` : ''}<time class="num">${String((m.a % 1440) / 60 | 0).padStart(2, '0')}:${String(m.a % 60).padStart(2, '0')}</time></div>`; }).join('') + (hide ? '<div class="ms1 ty" aria-label="入力中"><i></i><i></i><i></i></div>' : '') || '<p class="none0">まだメッセージはありません。</p>';
    const R = !hide && REPLY[Link.s.ask[k]]; $('mre').innerHTML = R ? R.map((r, i) => `<button data-r="${i}">${r[0]}</button>`).join('') : '<p>返事のいるメッセージが届くと、ここで答えを選べます。</p>'; $('mre').classList.toggle('on', !!R); $('mlog').scrollTop = 1e6; Pals.tabs();
  },
  end() { $('mlog').scrollTop = 1e6; },
  init() {
    $('mlist').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { this.cur = b.dataset.k; this.draw(); } }; $('mre').onclick = e => { const b = e.target.closest('[data-r]'); if (b) this.reply(+b.dataset.r); }; $('mhead').onclick = e => { const b = e.target.closest('[data-c]'); if (b) Link.launch('contacts', b.dataset.c); };
    $('mlog').onclick = e => { const b = e.target.closest('[data-g]'), g = b && this.m[this.cur][b.dataset.g]?.g; if (g) Link.launch(g[0], g[1]); };
  },
  // ---- 街の出来事への反応 ----
  // 賞金首の記録から、最初の一文を手がかりとして添える
  trait(n) { const k = BOOKBOSS.findIndex(b => b.name === n), i = WANTED.findIndex(b => b.name === n), d = DREAD.findIndex(b => b.name === n), t = WTEXT[k >= 0 ? 'k' + k : i >= 0 ? 'w' + i : d >= 0 ? 'd' + d : Object.keys(BOSSES).find(k => BOSSES[k].name === n)] || ''; return t.split('。').slice(0, 2).filter(Boolean).map(q => q + '。').join(''); },
  brief(j) { this.send('minato', [`「${j.title}」、受注しました。場所は${j.d.name}、報酬は ${yen(Worn.pay(j))} です。${Worn.n(j) ? `今日${Worn.n(j) + 1}回目なので、元の${Math.round(Worn.k(j) * 100)}%です。日が変わると戻ります。` : ''}`, `目標：${j.J.goal}`], { quiet: 1, g: ['map', j.d.id, '地図を見る'] }); if (j.who && j.who !== 'minato') this.send(j.who, [pick(['依頼、引き受けてくれたんだって？　助かるよ。', 'お願いした件、よろしく頼みます。', '来てくれると聞いて、少し安心しました。'])], { quiet: 1 }); },
  intel(j) { const f = INTEL[j.kind], t = f && f(j); if (t) this.send('minato', [`【現場の情報】${t}`], { tag: 'intel' }); },
  stale() { Link.pops = Link.pops.filter(q => q.tag !== 'intel'); },
  done(j) {
    this.stale(); const s = Link.s, k = String(j.id || '').startsWith('mj_') ? j.id.slice(3) : null; if (k) { s.ev['job_' + k] = 2; return this.send(MJOBS[k].who, k === 'dou' ? ['静かになった！　機械の音がよく聞こえる！', 'ありがとうな！　電球が切れたら、いつでも言え！'] : ['港が静かだ。若いのも、今夜は早く寝られるよ。', 'smile|ありがとう。海の物が食べたくなったら、寄りな。']); }
    if (j.ev) s.ev.ldone = Life.s.day; if (j.who && !j.story) this.send(j.who, [pick(['片づいたって聞いたよ。本当にありがとう。', '助かりました。次もあなたにお願いします。', '噂どおりの腕だ。礼を言う。'])]); if (j.story) this.send('minato', [`「${j.title}」、おつかれさまでした。詳しい記録はデータベースに残してあります。`], { quiet: 1, g: ['database', ['log'], '記録を見る'] });
  },
  fail(j, t) { this.stale(); if (j) this.send('minato', [`「${j.title}」は中断扱いにしました。${t}、と記録しておきます。`, 'smile|体が無事なら、何度でもやり直せます。'], { quiet: 1, g: ['request', 'normal', '依頼を探す'] }); },
  paid(L, n) { this.send('minato', [`報告書を受理しました。${L.length}件、合計 ${yen(n)} です。`], { mute: 1 }); },
  sortie(m) { if (m.type === 'endless') return; this.send('minato', [`「${m.name}」の現場です。目標は「${goalText(m)}」。`, ...(m.boss ? [this.trait(BOSSES[m.boss].name)] : m.type === 'head' ? ['腰を落として狙うと、頭に当てやすくなります。'] : m.type === 'survive' ? ['動きつづけてください。弾がなくなる前に、銃を持ちかえて。'] : [])].filter(Boolean), { quiet: 1 }); },
  // 1日に1回、開いている店から案内が届く
  shops() { const s = Link.s; if (s.ev.ad === Life.s.day) return; const L = Object.keys(s.met).filter(k => SHOPS[HOURS_BY[k]] && Folk.open(HOURS_BY[k])); if (!L.length || Math.random() < .5) return; const k = pick(L), id = HOURS_BY[k]; s.ev.ad = Life.s.day; this.send(k, [`${SHOPS[id].name}、ただいま営業中です。`, pick(SHOPS[id].hi)], { g: ['market', id, '店を見る'] }); },
  // 街を歩いている間に、ときどき誰かから届く
  tick() {
    const s = Link.s, now = Link.now(); if (now < s.next || Roam.fight || Roam.job?.stage === 'on') return; if (s.next > now + 600) s.next = now + 60; const ok = m => !s.got[m.id] && s.met[m.from] && !s.ask[m.from] && (!m.if || m.if()), L = MSGS.filter(ok), m = L.find(m => /^[sc]/.test(m.id)) || pick(L);
    if (m) { s.got[m.id] = 1; this.send(m.from, m.t, { g: m.g, re: m.re }); s.next = now + 70 + (Math.random() * 80 | 0); } else { const k = pick(Object.keys(CHAT).filter(k => s.met[k])); s.next = now + 220 + (Math.random() * 180 | 0); if (k) { const i = s.got['c_' + k] || 0; s.got['c_' + k] = i + 1; this.send(k, [CHAT[k][i % CHAT[k].length]]); } } Hunter.save();
  },
};

// ---- ニュース ----
const Press = {
  cur: null, cat: '',
  get L() { return Link.s.news; },
  add(o, quiet) { const s = Link.s, q = { id: o.id || 'x' + s.id++, a: o.a ?? Link.now(), c: o.c, w: o.w, t: o.t, b: o.b, p: o.p || '', r: 0 }; s.news.push(q); if (s.news.length > 40) s.news.shift(); if (!o.old) Link.note('news', q.t, `${q.c}　${q.w}`, { k: q.id, go: q.id, quiet }); if (G.state === 'news') this.draw(); return q; },
  top() { const q = this.L[this.L.length - 1]; return q && Link.now() - q.a < 600 ? q : { t: Home.headline() }; },
  seed() { const n = Link.now(); ['n24', 'n1', 'n3', 'n18'].forEach((id, i) => { const a = ARTICLES.find(q => q.id === id); Link.s.pub[id] = 1; this.add({ ...a, a: Math.max(0, n - 900 + i * 260), old: 1 }); }); },
  // 時間帯が変わるたびに1本ずつ載る。いまの街の様子に合わないものは飛ばす
  daily() { const s = Link.s, a = ARTICLES.find(q => !s.pub[q.id] && (!q.if || q.if())); if (!a) return; s.pub[a.id] = 1; this.add(a); },
  job(j) { const S = STORYNEWS[j.story]; if (S) return this.add({ c: '事件', w: j.d.name, t: S[0], b: S[1], p: j.d.id }); const f = JOBNEWS[j.kind]; if (!f) return; const [t, b] = f(j.d.name, j.boss?.name); this.add({ c: '事件', w: j.d.name, t, b, p: j.d.id }, !j.boss); },
  turf(t) { const d = areaAt(t.x, t.z); this.add({ c: '地区', w: d.name, t: `${t.name}の見張り、姿を消す`, b: `${d.name}の${t.name}を占めていた一団が、賞金稼ぎに追い払われた。ただし、しばらくすると別の一団が戻ってくることが多い。通るなら今のうちだ。`, p: d.id }, 1); },
  mission(m) { if (Hunter.s.cleared[m.id]) return; const b = m.boss && BOSSES[m.boss].name; this.add({ c: '事件', w: '中央繁華街', t: b ? `賞金首「${b}」、ついに倒れる` : `「${m.name}」、賞金稼ぎが達成`, b: b ? `商店街を脅かしていた「${b}」が、賞金稼ぎに倒された。賞金は ${yen(m.reward)}。通りの店は、割れた看板を直しはじめている。` : `賞金稼ぎ事務所に出ていた依頼「${m.name}」が達成された。${m.text}そんな声に応えたのは、仮面の人物だったという。`, p: 'central' }, 1); },
  open(id) { if (id === 'log') { this.cat = 'log'; Log.cur = 0; } else if (id) { this.cur = id; this.cat = ''; } this.cur ||= this.L[this.L.length - 1]?.id; this.draw(); if (G.state !== 'news') G.go('news'); $('nlist').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); },
  draw() {
    const C = ['事件', '地区', 'イベント', '噂', '世界'], L = [...this.L].reverse().filter(q => !this.cat || q.c === this.cat), q = L.find(q => q.id === this.cur) || L[0]; $('ntabs').innerHTML = `<button data-c="" aria-pressed="${!this.cat}">すべて</button>` + C.map(c => `<button data-c="${c}" aria-pressed="${c === this.cat}">${c}</button>`).join('') + `<button data-c="log" aria-pressed="${this.cat === 'log'}">更新履歴</button>`; if (this.cat === 'log') return Log.draw(); if (q && !q.r) q.r = 1; if (q) Link.read(p => p.app === 'news' && p.k === q.id);
    $('nflash').innerHTML = `<b>黄昏通信</b><span>${Home.headline()}</span>`; $('nlist').innerHTML = L.map(p => `<button data-id="${p.id}" aria-pressed="${p === q}" class="c${C.indexOf(p.c)}"><i>${p.c}</i><b>${p.t}</b><small>${p.w}　${Link.stamp(p.a)}</small>${p.r ? '' : '<em>新着</em>'}</button>`).join('') || '<p class="none0">この分類の記事は、まだありません。</p>';
    const d = q && (lkArea(q.p) || [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(d => d.name === q.w && !['yami', 'kyoku', 'fugyo'].includes(d.id)) || { 黄昏市: lkArea('central'), 夕闇市: WARDS[0], 極光市: KWARDS[0], 旧払暁市: FWARDS[0] }[q.w]); $('nbody').className = q ? 'c' + C.indexOf(q.c) : ''; $('nbody').innerHTML = q ? `<div class="nh"><i>${q.c}</i><span>${q.w}　${Link.stamp(q.a)}</span></div><h3>${q.t}</h3><p>${q.b}</p>${d ? `<button data-map="${d.id}">${d.name}を地図で見る</button>` : ''}` : ''; $('nbody').scrollTop = 0;
  },
  init() { $('ntabs').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { this.cat = b.dataset.c; this.draw(); $('nlist').scrollTop = 0; } }; $('nlist').onclick = e => { const u = e.target.closest('[data-u]'), b = e.target.closest('[data-id]'); if (u) return Log.pick(+u.dataset.u); if (b) { this.cur = b.dataset.id; const y = $('nlist').scrollTop; this.draw(); $('nlist').scrollTop = y; Hunter.save(); } }; $('nbody').onclick = e => { const b = e.target.closest('[data-map]'); if (b) Link.launch('map', b.dataset.map); }; },
};

// ---- 連絡先 ----
const Contacts = {
  cur: null, city: -1,
  at(k) { return Folk.where(k) || Object.values(CAST[k].at || {}).find(Boolean); }, placeOf(k) { const a = this.at(k); return a ? a[3] || areaAt(a[0], a[1]).name : '街なか'; },
  open(k) { if (k && CAST[k]) { this.cur = k; this.city = -1; } this.draw(); if (G.state !== 'contacts') G.go('contacts'); if (k) $('clist').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); },
  draw() {
    const M = Link.s.met, all = Object.keys(CAST), of = k => { const a = this.at(k); return a ? cityOf(a[0]) : 0; }, L = all.filter(k => M[k] && (this.city < 0 || of(k) === this.city)), k = L.includes(this.cur) ? this.cur : L[0], n = all.filter(q => (this.city < 0 || of(q) === this.city)).length; this.cur = k;
    $('ctabs').innerHTML = [[-1, 'すべて'], ...lkCity.map((c, i) => [i, c])].map(([i, t]) => `<button data-c="${i}" aria-pressed="${i === this.city}">${t}</button>`).join('');
    $('clist').innerHTML = L.map(q => `<button data-k="${q}" aria-pressed="${q === k}">${Face.of(q)}<span><b>${CAST[q].name}</b><small>${CAST[q].org}</small></span></button>`).join('') + `<p class="cn">登録 ${L.length}/${n}人${L.length < n ? '。街で話した人が、ここに増えていきます。' : ''}</p>`; if (!k) { $('cbody').innerHTML = '<p class="none0">この街には、まだ知り合いがいません。</p>'; return; }
    const c = CAST[k], a = Folk.where(k), sh = HOURS_BY[k], w = M[k], row = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`; $('cbody').style.setProperty('--c', c.col); $('cbody').innerHTML = `<div class="cp0">${Face.of(k)}<div><i>登録済み</i><h3>${c.name}</h3><p>${c.org}</p></div></div><dl>${row('出会った場所', `${w.w}（${w.d}日目）`)}${row('いまの居場所', a ? a[3] || areaAt(a[0], a[1]).name : 'この時間は街にいません')}${sh && HOURS[sh] ? row('店の時間', Folk.hours(sh)) : ''}</dl><p>${c.bio}</p><div class="cb"><button class="go" data-a="msg">メッセージ</button>${a ? '<button data-a="map">居場所に目印をつける</button>' : ''}${SHOPS[sh] ? '<button data-a="shop">店を見る</button>' : ''}<button data-a="db">くわしい記録</button></div>`;
  },
  init() {
    $('ctabs').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { this.city = +b.dataset.c; this.draw(); } }; $('clist').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { this.cur = b.dataset.k; const y = $('clist').scrollTop; this.draw(); $('clist').scrollTop = y; $('cbody').scrollTop = 0; } };
    $('cbody').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, k = this.cur; if (a === 'msg') Link.launch('messages', k); if (a === 'shop') Link.launch('market', HOURS_BY[k]); if (a === 'db') Link.launch('database', ['folk', k]); if (a === 'map') { const p = Folk.where(k); Roam.pin = { x: p[0], z: p[1], name: CAST[k].name }; Link.launch('map', areaAt(p[0], p[1]).id); } };
  },
};

// ---- 予定。期間限定の依頼と、店や催しの時間 ----
const Cal = {
  day: 0,
  lim(d) { return LIMITED[(d - 1) % LIMITED.length]; },
  hm(m) { return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },
  // 期間限定の依頼とメッセージの頼みごとを、掲示板に出し入れする
  sync(quiet) {
    const s = Link.s, d = Life.s.day, m = Life.s.min, l = this.lim(d), on = m >= l.from && m < l.to && s.ev.ldone !== d; Roam.list = Roam.list.filter(j => !j.ev || (on && j.ev === d)); const put = (id, q, o) => { if (Roam.list.some(j => j.id === id) || Roam.job?.id === id) return true; const j = Roam.make(q.kind, DISTRICTS.find(t => t.id === q.d), false, { title: q.title, text: q.text, who: q.who, k: q.k || 1.3 }); if (!j) return false; Roam.list.push(Object.assign(j, { id }, o)); return true; };
    if (on && put('ev' + d, l, { ev: d }) && s.ev.lnot !== d) { s.ev.lnot = d; Link.note('schedule', '期間限定の依頼が出ました', `「${l.title}」　${this.hm(l.to % 1440)}まで`, { k: 'lim', one: 1, quiet }); } for (const k in MJOBS) if (s.ev['job_' + k] === 1) put('mj_' + k, MJOBS[k], {});
  },
  level(n) { for (const t of DIRE) if (t.req === n) Link.note('request', '高難度の依頼が解放されました', `「${t.title}」　評判 Lv.${n}`, { go: 'dire' }); Book.level(n); },
  // 営業する時間帯を、続いているところでまとめる。[始まり, 終わり]
  spans(on) { const E = { dawn: [300, 600], noon: [600, 960], dusk: [960, 1170], night: [1170, 1740] }, r = []; for (const [k] of PHASES) if (on.includes(k)) { const e = E[k], p = r[r.length - 1]; if (p && p[1] === e[0]) p[1] = e[1]; else r.push([...e]); } return r; },
  list(d) {
    const l = this.lim(d), now = Link.now(), T = d * 1440, s = Link.s, out = [{ a: l.from, b: l.to, t: l.title, s: `${lkArea(l.d).name}　${l.text}`, k: '期間限定', c: 'lm', g: ['request', JOBS[l.kind].tab], done: s.ev.ldone === d }];
    for (const e of CITYEV) for (const [a, b] of this.spans(e.on || HOURS[e.h]?.on || [])) out.push({ a, b, t: e.t, s: e.s, k: e.c || '催し', c: e.c ? 'al' : 'ev', g: ['map', e.d] }); for (const q of out) q.st = q.done ? '達成済み' : now >= T + q.b ? '終了' : now >= T + q.a ? '開催中' : 'このあと'; return out.sort((x, y) => (x.st === '終了') - (y.st === '終了') || (x.st !== '開催中') - (y.st !== '開催中') || x.a - y.a);
  },
  open() { this.day = 0; this.sync(true); this.draw(); if (G.state !== 'schedule') G.go('schedule'); },
  draw() {
    const t = Life.s.day, d = t + this.day, L = this.list(d), j = Roam.job, due = Hunter.s.due.length, ph = Life.phase(); $('sweek').innerHTML = Array.from({ length: 7 }, (_, i) => `<button data-d="${i}" aria-pressed="${i === this.day}"><small>${i ? i === 1 ? '明日' : `${i}日後` : '今日'}</small><b class="num">${t + i}</b><i>${this.lim(t + i).title}</i></button>`).join('');
    this.L = L; $('slist').innerHTML = (this.day ? '' : `${j ? `<button data-go="map" class="ev now"><time>受注中</time><b>${j.title}</b><small>${Roam.goal()}</small></button>` : ''}${due ? `<button data-go="request" class="ev now"><time>報告待ち</time><b>${due}件の報酬を受け取れます</b><small>賞金稼ぎ事務所で報告してください</small></button>` : ''}`) + L.map((q, i) => `<button data-i="${i}" class="ev ${q.c} ${q.st === '開催中' ? 'on' : ''} ${/終了|済み/.test(q.st) ? 'end' : ''}"><time class="num">${this.hm(q.a)}〜${q.b > 1440 ? '翌' : ''}${this.hm(q.b === 1440 ? 1440 : q.b % 1440)}</time><b>${q.t}</b><small>${q.s}</small><em>${q.k}・${q.st}</em></button>`).join('') + (this.day ? '' : `<button data-go="recruit" class="ev ev2"><time>${Market.left()}</time><b>調達「${Market.now().t}」</b><small>期間限定のピックアップ。現実の月曜0時に替わります</small><em>現実の時間</em></button>`);
    const M = Object.keys(Link.s.met).filter(k => { const A = PHASES.map(([p]) => CAST[k]?.at?.[p]).map(a => a ? a[3] || areaAt(a[0], a[1]).name : ''); return CAST[k] && new Set(A).size > 1; }); $('sfolk').innerHTML = `<h3>街の人の一日<small>光っている時間帯が、いま</small></h3>` + (M.map(k => `<button data-k="${k}">${Face.of(k)}<span><b>${CAST[k].name}</b><span class="ph">${PHASES.map(([p, n]) => { const a = CAST[k].at[p]; return `<i class="${p === ph && !this.day ? 'on' : ''}">${n}<u>${a ? a[3] || areaAt(a[0], a[1]).name : '不在'}</u></i>`; }).join('')}</span></span></button>`).join('') || '<p class="none0">知り合いが増えると、その人の一日がわかるようになります。</p>');
  },
  init() { $('sweek').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { this.day = +b.dataset.d; this.draw(); $('slist').scrollTop = 0; } }; $('slist').onclick = e => { const g = e.target.closest('[data-go]'), b = e.target.closest('[data-i]'); if (g) return Link.launch(g.dataset.go, g.dataset.go === 'map' && Roam.job ? areaAt(Roam.job.x, Roam.job.z).id : undefined); if (b) { const q = this.L[b.dataset.i]; Link.launch(q.g[0], q.g[1]); } }; $('sfolk').onclick = e => { const b = e.target.closest('[data-k]'); if (b) Link.launch('contacts', b.dataset.k); }; },
};

// ---- キャラクター。いまの装備と能力、手に入れた姿 ----
const Crew = {
  sel: null, who: null,
  open(id) { this.sel = ITEM[id]?.slot === 'skin' ? id : null; this.who = MATES[id] ? id : null; this.draw(); if (G.state !== 'personnel') G.go('personnel'); },
  // 主人公と相棒の切り替え
  tabs() { const has = Buddy.s.has; return `<div class="pt"><button data-w="" aria-pressed="${!this.who}"><span>★</span>主人公</button>${Object.keys(MATES).map(q => `<button data-w="${q}" aria-pressed="${this.who === q}" class="${has[q] ? '' : 'no'}">${has[q] ? `<img src="${Folk.portrait(q)}" alt="">` : '<span>？</span>'}${has[q] ? CAST[q].name : '未加入'}${Buddy.cur === q ? '<em>相棒</em>' : ''}</button>`).join('')}</div>`; },
  mate(k) {
    const M = MATES[k], c = CAST[k], has = Buddy.s.has[k], on = Buddy.cur === k, lv = Buddy.lv(k), x = Buddy.s.xp[k] || 0, a = MLV[lv - 1], b = MLV[lv], lock = Link.mid || (Roam.on && Arena.shut); $('pimg').innerHTML = has ? `<div><img src="${Folk.portrait(k, 'smile')}" alt=""></div><h3><small>${M.role}</small>${c.name}</h3>${lock ? '<button disabled>戦闘中は替えられません</button>' : on ? '<button data-a="part">ひとりで行く</button>' : '<button class="go" data-a="join">一緒に行く</button>'}` : `<h3><small>${M.role}</small>まだ仲間ではない</h3><button data-a="saga">物語を見る</button>`;
    $('pinfo').innerHTML = this.tabs() + (has ? `<div class="pn"><i>PARTNER</i><h3>${c.name}<small>${c.org}</small></h3><p>${M.note}</p></div><div class="mt"><div><h4>技「${M.skill}」<small>${Math.round(Buddy.cdOf(k))}秒ごとに使える</small></h4><p>${M.fx}</p></div><div><h4>信頼 Lv.${lv}<small>${b ? `次まで ${Math.ceil(b - x)}` : 'いちばん上'}</small></h4><p>いっしょに仕事をすると深まり、攻撃と体力が上がって、技が早く使えるようになる。</p><u><span style="width:${b ? clamp((x - a) / (b - a) * 100, 0, 100) : 100}%"></span></u></div><div><p>戦闘中は丸い顔のボタン${G.touch ? '' : '（Tキー）'}で技を使う。倒れたら、近づいて起こせる。街では、立ち止まると話しかけられる。</p></div></div>` : `<div class="pn"><i>PARTNER</i><h3>？？？<small>${M.role}</small></h3><p>${M.from}</p></div>`);
  },
  draw() {
    if (this.who) { Fitting.stop(); return this.mate(this.who); } const k = ITEM[Skin.face(this.sel)] || Skin.now, own = Skin.has(k.id), on = k === Skin.now, m = Hunter.mods(), E = Hunter.s.equip, s = Hunter.s; if (own && !s.seen[k.id] && k.star) { s.seen[k.id] = 1; Hunter.save(); } $('pimg').innerHTML = `<div class="fit ${own ? '' : 'none'}">${Skin.lazy(k)}</div><h3><small>${k.star ? stars(k.star) : '最初の姿'}</small>${k.name}</h3>${own ? on ? '<button disabled>着用中</button>' : '<button class="go" data-a="wear">この姿に着替える</button>' : `<button data-a="get">${k.shop ? '店で買える' : 'スキンの調達へ'}</button>`}${own ? `<p class="two">${Skin.maskBtn(k, 'data-a="mask"', 'data-a="meg"')}<button class="shotb" data-a="shot">この姿を撮る</button></p>` : ''}`;
    Fitting.mount($('pimg').querySelector('.fit'), k); const st = Object.entries({ ...m, hp: 100 + m.hp }).map(([q, v]) => `<div><dt>${q === 'hp' ? '体力' : FX_TEXT[q][0]}</dt><dd class="num">${q === 'hp' ? v : v ? FX_TEXT[q][1](v) : '±0'}</dd></div>`).join(''); $('pinfo').innerHTML = this.tabs() + `<div class="pn"><i>BOUNTY HUNTER</i><h3>主人公<small>${Hunter.rank()}　評判 ${Hof.star()}Lv.${Life.level()}</small></h3><p>${!own && k.lim ? Skin.lately(k) : k.note}</p></div><dl>${st}</dl><div class="pq">${SLOTS.map(q => { const it = ITEM[E[q.id]]; return `<button data-s="${q.id}"><small>${q.name}</small><span>${it ? Thumb.lazy(it) : ''}</span><b>${it ? it.name : 'なし'}</b></button>`; }).join('')}</div><h4>姿の一覧<small>${SKINS.filter(q => Skin.has(q.id)).length}/${SKINS.length}　見た目だけが変わります${Dye.own().length ? `　色違い ${DYES.filter(Dye.has).length}/${DYES.length}` : ''}</small></h4><button class="dosb" data-dos="crew">BLACK DOSSIER　${12 - DOS.left().length}/12着の名簿を開く</button><div class="ps">${[...SKINS, ...Dye.own()].map(q => `<button data-k="${q.id}" aria-pressed="${Skin.root(q.id) === Skin.root(k.id)}" class="${Skin.has(q.id) ? '' : 'none'}">${Skin.lazy(q)}<b>${Skin.has(q.id) ? q.name : '未入手'}</b>${Skin.is(q) ? '<em>着用中</em>' : Skin.has(q.id) && q.star && !s.seen[q.id] ? '<em class="nw">新着</em>' : ''}</button>`).join('')}</div>`;
  },
  init() { $('pimg').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, k = this.sel; if (a === 'join' || a === 'part') { Buddy.pick(a === 'join' ? this.who : null); Sound.ui('uiGo'); return this.draw(); } if (a === 'saga') return Link.launch('request', 'saga'); if (a === 'shot') return void Photo.open({ skin: (ITEM[Skin.face(k)] || Skin.now).id }); if ((a === 'mask' || a === 'meg') && !Link.deny()) return void Skin.mask(k, a === 'meg').then(() => { this.draw(); }); if (a === 'wear' && !Link.deny()) { Skin.wear(k); this.draw(); } if (a === 'get') ITEM[k].dyed ? Link.launch('market', 'iro') : ITEM[k].shop ? Link.launch('market', 't_mode') : (Market.look = k, Link.launch('recruit', ITEM[k].series === 'bd' ? 'dos' : ITEM[k].ny && NY.on ? 'skny' : ITEM[k].lim ? 'sklim' : ITEM[k].roji ? 'roji' : 'skin')); }; $('pinfo').onclick = e => { const w = e.target.closest('[data-w]'); if (w) { this.who = w.dataset.w || null; return this.draw(); } const q = e.target.closest('button[data-s]'), k = e.target.closest('[data-k]'); if (q) Link.launch('equipment', q.dataset.s); if (k) { const y = $('pinfo').scrollTop; this.sel = k.dataset.k; this.draw(); $('pinfo').scrollTop = y; } }; },
};

// ---- ショップ。街の店の品ぞろえと支払いをそのまま使う。届けられる品だけを、ここで買える ----
const Bazaar = {
  id: null, line: '',
  shops() { return Object.keys(SHOPS).filter(k => k !== 't_vend' && (!['black', 'uradana'].includes(k) || Link.s.met[SHOPS[k].who])); },
  mail(k) { return SHOPS[k].list().filter(w => w.mail).length; },
  at(k) { return k.startsWith('t_') ? { x: 360, z: -118, name: '極光市中央駅' } : Home.sites().find(p => p.id === k); },
  open(id) { if (SHOPS[id] && this.shops().includes(id)) this.id = id; this.id ||= 'phone'; this.line = pick(SHOPS[this.id].hi); this.last = null; this.draw(); if (G.state !== 'market') G.go('market'); $('blist').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); $('bgoods').scrollTop = 0; },
  draw() {
    const L = this.shops().map(k => [k, this.mail(k), Folk.open(k)]).sort((a, b) => (b[0] === 'phone') - (a[0] === 'phone') || !!b[1] - !!a[1]), s = SHOPS[this.id], op = Folk.open(this.id); Home.purse(); let g = null; $('blist').innerHTML = `<button data-e="1" class="hl"><b>回復アイテム</b><small>装備の「回復」で買えます</small></button>` + L.map(([k, n, o]) => { const h = !!n !== g ? `<h4>${n ? '配送あり' : '店頭のみ'}</h4>` : ''; g = !!n; return `${h}<button data-k="${k}" aria-pressed="${k === this.id}" class="${o ? '' : 'cl'}"><b>${SHOPS[k].name}</b><small>${SHOPS[k].h || Folk.hours(k)}</small></button>`; }).join('');
    this.list = Bank.deal(s.list()); $('bshop').style.setProperty('--c', s.who ? CAST[s.who].col : s.col); $('bhead').innerHTML = `${s.who ? Face.of(s.who) : ''}<div><i>${s.en}</i><b>${s.name}</b><p role="status">${op ? this.line : `いまは準備中です。${Folk.hours(this.id)}`}</p></div>${this.id === 'phone' ? '' : '<button data-p="1">店の場所</button>'}`;
    $('bgoods').innerHTML = this.list.map((w, i) => { const no = !w.mail ? '店頭のみ' : !op ? '準備中' : w.can?.() || '', poor = !no && Hunter.s.money < w.price; return `<article class="ware ${no ? 'out' : ''} ${this.last === w.name ? 'got' : ''}"><div class="wic">${w.art ? w.art() : Ico.svg(Ico[w.ic])}</div><div class="wtx"><h3>${w.name}${w.tag ? `<small>${w.tag}</small>` : ''}</h3><p>${w.text}</p></div><button data-w="${i}" class="go ${poor ? 'poor' : ''}" ${no ? 'disabled' : ''}>${no ? `<span class="num">${w.price ? yen(w.price) : ''}</span><small>${no}</small>` : `<span class="num">${yen(w.price)}</span><small>${poor ? 'お金が足りない' : (Bank.tag(w) + (w.was > w.price ? '注文' : '届けてもらう'))}</small>`}</button></article>`; }).join('');
  },
  buy(i) { const w = this.list[i], s = SHOPS[this.id], y = $('bgoods').scrollTop; if (!w?.mail || !Folk.open(this.id) || w.can?.()) return; if (Hunter.s.money < w.price) { Sound.play('dry', { vol: .6 }); this.line = s.no; this.last = null; } else { const t = Shop.pay(w); this.line = typeof t === 'string' ? t : s.ty; this.last = w.name; } this.draw(); $('bgoods').scrollTop = y; },
  init() { $('blist').onclick = e => { const b = e.target.closest('[data-k]'); if (e.target.closest('[data-e]')) return Link.launch('equipment', 'heal'); if (b) { const y = $('blist').scrollTop; this.open(b.dataset.k); $('blist').scrollTop = y; } }; $('bgoods').onclick = e => { const b = e.target.closest('[data-w]'); if (b) this.buy(+b.dataset.w); }; $('bhead').onclick = e => { if (!e.target.closest('[data-p]')) return; const p = this.at(this.id); if (!p) return Link.say('この店の場所は、地図に載っていません。'); Roam.pin = { x: p.x, z: p.z, name: SHOPS[this.id].name }; Link.launch('map', areaAt(p.x, p.z).id); }; },
};

// ---- データベースに足す見出し。もとの4つ（人物、賞金首、情報、記録）は hub.js が描く ----
const DBX = {
  tabs: [['dist', '地区'], ['fac', '施設'], ['foe', '敵'], ['world', '世界']],
  dists() { return [...DISTRICTS.filter(d => !['yami', 'kyoku', 'fugyo'].includes(d.id)), ...WARDS, ...KWARDS, ...FWARDS]; },
  rows(t) {
    if (t === 'dist') return this.dists().map(d => ({ id: d.id, ok: Life.n('v_' + d.id), n: d.name, s: d.en, d, no: 'まだ訪れていない' }));
    if (t === 'fac') return Home.sites().map((p, i) => ({ id: 'f' + i, ok: Life.n('v_' + p.d), n: p.name, s: lkArea(p.d)?.name || '', p, no: 'まだ見つけていない' }));
    if (t === 'foe') return Object.values(FOES).map(f => ({ id: f.id, ok: f.id === 'gun' ? 1 : Hunter.s.foes[f.id], n: f.id === 'gun' ? '構成員' : f.name, s: f.id === 'gun' ? '基本の兵' : f.req ? `評判 Lv.${f.req}から` : `危険度 ${Math.min(9, f.from)}から`, f, no: 'まだ戦っていない' }));
    if (t === 'world') return Object.entries(WORLD).map(([k, w]) => ({ id: k, ok: !w[3] || w[3](), n: w[0], s: w[1], w, no: '未発見' })); return null;
  },
  body(t, r) {
    if (t === 'dist') { const d = r.d, S = Home.sites().filter(p => p.d === d.id), I = DINFO[d.id] || d; return `<h3>${d.name}</h3><p class="ms">${lkCity[cityOf((d.x0 + d.x1) / 2)]}　危険度 ${'●'.repeat(d.danger)}${'○'.repeat(4 - d.danger)}</p><p>${I.t}</p><p class="ms">施設：${S.map(p => p.name).join('、') || 'なし'}</p><button data-go="map" data-arg="${d.id}">地図で見る</button>`; }
    if (t === 'fac') { const p = r.p, h = HOURS[p.id], S = SHOPS[p.id]; return `<h3>${p.name}</h3><p class="ms">${r.s}　${Folk.hours(p.id)}</p>${h ? `<p>${CAST[h.who].org}、${CAST[h.who].name}がいる。${S ? `扱う品は${S.list().slice(0, 4).map(w => w.name).join('、')}など。` : ''}</p>` : `<p>${r.s}にある建物。中に入れる。</p>`}<button data-go="map" data-pin="${r.id.slice(1)}">場所に目印をつける</button>${S ? `<button data-go="market" data-arg="${p.id}">品ぞろえを見る</button>` : ''}`; }
    if (t === 'foe') { const f = r.f, n = v => Math.max(1, Math.min(5, Math.round(v))), b = (k, v) => `<div class="bar"><span>${k}</span><i><u style="width:${n(v) * 20}%"></u></i></div>`; return `<img src="${Thumb.face(f.geo ?? 0)}" alt=""><h3>${r.n}</h3><p class="ms">${r.s}</p><p>${f.tip ? f.tip : 'スーツ姿の、いちばん数の多い相手。ひとりずつなら怖くない。囲まれる前に数を減らすこと。'}</p>${b('体力', f.hp * 1.6)}${b('足の速さ', f.spd * 3.2)}${b('射程', f.range / 6.5)}`; }
    if (t === 'world') return `<h3>${r.n}</h3><p class="ms">${r.s}</p><p>${r.w[2]}</p>`;
  },
  click(e) { const b = e.target.closest('[data-go]'); if (!b) return; let a = b.dataset.arg; if (b.dataset.pin) { const p = Home.sites()[b.dataset.pin]; Roam.pin = { x: p.x, z: p.z, name: p.name }; a = p.d; } Link.launch(b.dataset.go, a); },
};
