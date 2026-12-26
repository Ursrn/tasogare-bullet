// 仕事の報告と、建物に入ったときの合図
// 達成した仕事は事務所で報告して、はじめて報酬になる
const Report = {
  busy: false, say: { hi: ['おかえりなさい。報告書、確認しますね。', 'あ、足音でわかりました。どうぞ、座ってください。', '髪に葉っぱ、ついてますよ。……はい、取れました。では報告を。', '今日の分ですね。お茶と、いいほうの椅子を用意しました。', '無線で聞いていても、顔を見るまでは終わった気がしなくて。', '無事でよかった。では、ひとつずつ。', '待っていました。はんこ、温めておきましたよ。'], many: 'こんなにためて……。心配するので、こまめに来てください。', end: ['確認しました。おつかれさまでした。', 'はい、たしかに。今日はちゃんと寝てくださいね。', '完璧です。次もお願いしたいくらい。'], none: ['いまは報告する仕事がありません。掲示板、見ていきます？', '報告は空っぽ。……遊びに来てくれたんですか？', '書類がないと、机が広いですね。'] },
  // 報告する場所。たまっている仕事がないときは null
  at() { if (!Hunter.s.due.length) return null; const p = this.p ||= PLACES.find(q => q.id === 'office'); return (this.o ||= { x: p.x, z: p.z, name: '事務所へ報告' }); },
  // 依頼の結果や掲示板から向かう。街の中にいるときは目印だけを出す
  go() {
    if (Link.deny() || (!Roam.on && Fz.ban())) return;
    if (Roam.on) { Home.street = false; Roam.pin = null; Roam.back(); return G.feed('事務所に目印をつけた'); } const f = () => { Home.street = false; Roam.start(true); const d = DOORS.find(q => q.name === '賞金稼ぎ事務所'), c = World.pos(World.near(World.cell(d.x + d.fx * 3, d.z + d.fz * 3))); Life.pass(20, true); Roam.arrive({ x: c.x, z: c.z, yaw: Math.atan2(d.fx, d.fz) }); Roam.back(); Sound.play('train', { vol: .4 }); }; Hunter.s.how ? f() : Home.how(f);
  },
  who(t, m) { $('rpwho').innerHTML = `<img src="${Folk.portrait('minato', m)}" alt=""><b>ミナト</b><p role="status">${t}</p>`; },
  open() {
    const L = Hunter.s.due; this.busy = false; Home.street = true; Home.purse(); this.who(!L.length ? pick(this.say.none) : L.length >= Hunter.DUE ? this.say.many : pick(this.say.hi), L.length >= Hunter.DUE ? 'sad' : 'smile');
    $('rpslips').innerHTML = L.map(d => `<article class="slip"><small>${d.w || '街の依頼'}</small><h3>${d.t}</h3><b class="num">${yen(d.n)}</b><i>済</i></article>`).join('') || '<p class="none0">報告待ちの仕事はありません。</p>'; this.foot(0, L.length ? 'go' : 'end'); G.go('report'); Sound.play('flip', { vol: .7 });
  },
  foot(n, s) { $('rpsum').innerHTML = `<span>受け取る報酬</span><b class="num">${yen(n)}</b>${s === 'go' ? '<button class="go" data-a="go">報告する</button>' : s === 'end' ? '<button data-a="board" class="go">次の依頼を見る</button>' : ''}`; },
  // お金は先に受け取っておき、はんこの演出は見た目だけにする
  stamp() {
    if (this.busy || !Hunter.s.due.length) return; this.busy = true; const rk = Hunter.rank(), { L, n } = Hunter.report(), S = [...$('rpslips').children], w = G.opt.fxs ? 520 : 0; let sum = 0; Life.stat('report', L.length); Link.on('report', L, n); this.foot(0);
    const one = i => { if (G.state !== 'report') return Home.purse(); if (i < S.length) { sum += L[i].n; S[i].classList.add('ok'); S[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); Sound.play('stamp', { vol: .9 }); Sound.play('coin', { vol: .45, delay: .12 }); this.foot(sum); return setTimeout(() => one(i + 1), w); } const up = Hunter.rank() !== rk, bye = Minato.bye(L); this.who(up ? `おめでとうございます。今日から「${Hunter.rank()}」の賞金稼ぎです！` : bye[1], up ? 'smile' : bye[0]); if (up) Sound.play('rare', { vol: .7 }); Home.purse(); this.foot(n, 'end'); }; setTimeout(() => one(0), w / 2);
  },
  init() { $('rpsum').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'go') this.stamp(); if (a === 'board') Home.missions('normal'); }; },
};
// 建物に入ると、店ごとのベルや音が鳴り、看板と店主のひと言が出る
const Enter = {
  id: null, away: 9, t: 0, last: null,
  BELL: { cafe: 'bell', furn: 'bell', book: 'bell', gunshop: 'bell', pharm: 'chime', store: 'chime', ramen: 'noren', bar: 'lowbell', akame: 'lowbell', black: 'creak', uradana: 'creak', garo: 'creak', clinic: 'creak', info: 'creak', factory: 'creak', ware3: 'creak', smugw: 'creak', stackb: 'creak', ruin: 'creak', bath: 'kapon' },
  HI: { office: ['おかえりなさい。', 'お茶、いれますね。'], bath: ['ゆ、と書かれたのれんをくぐった。'], safe: ['ただいま。'] },
  tick(dt) {
    const h = City.here, id = h?.id || null; if (id) this.t += dt; else this.away += dt; if (id === this.id) return; const was = this.id; this.id = id;
    if (!id) { this.away = 0; if (was && this.t > 1) Sound.play('door', { vol: .45 }); this.t = 0; return; } this.t = 0; if (id === this.last && this.away < 2.5) return; this.last = id; this.show(h);
  },
  show(h) {
    const id = h.id, k = this.BELL[id] || 'door', o = HOURS[id], S = SHOPS[id], in_ = o && Folk.open(id) && Folk.atShop(id), hi = this.HI[id] || S?.hi, who = in_ ? CAST[o.who].name : '', t = o && !in_ ? (Folk.open(id) ? `${CAST[o.who].name}は席を外している` : Folk.hours(id)) : hi ? `${who}${who ? '「' : ''}${pick(hi)}${who ? '」' : ''}` : '';
    if (k === 'door') Sound.play('door', { vol: .5 }); else Sound.play(k, { vol: .75, delay: .08, rev: .25 }); const e = $('enter'); e.hidden = false; e.style.setProperty('--c', o ? CAST[o.who].col : '#ffb020'); e.innerHTML = `<b>${h.name}</b>${S ? `<i>${S.en}</i>` : ''}${t ? `<span>${t}</span>` : ''}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); $('dist').classList.remove('on');
  },
};
