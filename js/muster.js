// 出発の呼びかけ：仲間とつながっているとき、だれかが依頼を受けると、全員の画面に「参加OK」の札を出す
// アジト、射撃場、集会所、街、メニューのどこにいても答えられる。答えがそろうと、参加する人が全員、現場の手前へ一緒に移る
// 札の中身と全員の答えは、街を貸している人の端末が持ち、Duo.status に載せて配る。数えるのも出発を決めるのも、その端末だけ
const Muster = {
  SEC: 30, LATE: 40, cur: null, late: null, pass: false, id: 0, min: null, hush: 0, rest: 0, // rest: 全員が着くまで、現場の敵を出さない時刻。 min: 札を小さくしているか（null は自動。撃ち合いの間だけ小さい）。cur: 呼びかけの最中、late: 先に出発した仲間を追う札
  // 旧払暁市の物語は、その場で始まる1人用の戦いなので、呼びかけない
  want(j) { return Coop.on && !this.pass && !j.tale; },
  need(j) { return Hall.need(j); },
  init() {
    const e = this.el = $('muster'); e.innerHTML = '<small></small><h3></h3><p></p><ul></ul><em role="status"></em><div><button data-mu="0"></button><button data-mu="1" class="go"></button></div><button class="mn" data-mu="m" aria-label="小さくする"><i></i></button><button class="pl" data-mu="m" aria-label="札を開く"></button><s><i></i></s>'; [this.$who, this.$t, this.$p, this.$m, this.$e] = ['small', 'h3', 'p', 'ul', 'em'].map(q => e.querySelector(q)); [this.$n, this.$y] = e.querySelectorAll('div button'); this.$x = e.querySelector('.mn'); this.$l = e.querySelector('.pl'); this.$bar = e.querySelector('s i');
    e.onclick = v => { const b = v.target.closest('button'); if (b) b.dataset.mu === 'm' ? this.fold() : this.answer(b.dataset.mu === '1'); }; setInterval(() => this.tick(), 150);
    // マウスのときは照準で指せないので、キーでも答えられる
    addEventListener('keydown', v => { if (e.hidden || v.repeat || Net.typing() || !['Enter', 'Backspace', 'Minus'].includes(v.code) || G.state !== 'play') return; v.preventDefault(); v.stopImmediatePropagation(); v.code === 'Minus' ? this.fold() : this.answer(v.code === 'Enter'); }, true);
  },

  // 札を小さくする、元に戻す。小さい間も返事は続き、街やメニューを使える
  small() { return this.min ?? (G.state === 'play' && G.enemies.some(e => e.alive && !e.calm && (e.see || e.flee))); },
  fold() { this.min = !this.small(); Sound.ui(this.min ? 'uiBack' : 'uiTap'); this.draw(); },

  // ---- 呼びかける ----
  // 自分が依頼を受けた。Roam.take から呼ばれる
  call(j) {
    if (this.cur) { G.banner('返事を待っている依頼がある', this.cur.t || this.cur.j.title); return Sound.play('dry', { vol: .6 }); } if (Duo.guest) return Duo.ask(j); if (Roam.job) { G.banner('いまの依頼を終えてから', '一緒に受けられるのは1件ずつ'); return Sound.play('dry', { vol: .6 }); } this.start(j, Coop.key);
  },
  // 親：札を配りはじめる。key: 言いだした人の合い札
  start(j, key) { this.late = this.min = null; this.cur = { id: ++this.id, j, by: key, ans: new Map([[key, 1]]), end: performance.now() + this.SEC * 1000, go: 0 }; Sound.play('chime', { vol: .5 }); this.share(); this.draw(); },
  share() { if (Duo.host && Roam.on) Duo.status(); },
  // いま現場へ移れない理由。late: 仲間がもう始めているとき
  // Roam.fight は見ない。敵が消えても数秒残り、メニューを開いている間は減らないので、依頼を終えた直後に答えられなくなる。残った敵は、移るときに消える
  why(late) {
    return G.state === 'talk' || Talk.on ? '会話を終えると参加できます' : !(G.player.hp > 0) ? '立ち上がると参加できます' : Race.on ? 'レースを終えると参加できます' : Heat.on ? '追っ手を振り切ると参加できます' : Duo.out ? '倒れた依頼が終わると参加できます' : Arena.shut || (!late && ['on', 'meet'].includes(Roam.job?.stage)) ? '戦いを終えると参加できます' : ['f_ruin', 'f_seal', 'f_under', 'f_war'].includes(Fz.key) ? 'スラムまで戻ると参加できます' : '';
  },
  answer(y) {
    const L = this.late, c = this.cur; if (L) { if (y && this.why(1)) return Sound.play('dry', { vol: .6 }); this.late = null; this.hush = performance.now() + 6e4; Sound.ui(y ? 'uiGo' : 'uiBack'); this.draw(); if (y) this.ride(L); return; }
    if (!c || (y && (c.mine === 1 || this.why()))) return c && c.mine !== 1 && Sound.play('dry', { vol: .6 }); Sound.ui(y ? 'uiGo' : 'uiBack'); if (Duo.guest) { c.mine = y ? 1 : 0; c.mineT = performance.now(); Duo.send('ak', ['mu', c.id, c.mine]); } else this.heard(Coop.key, y); this.draw();
  },

  // ---- 親が数える ----
  heard(key, y) { const c = this.cur; if (!c?.j) return; c.ans.set(key, y ? 1 : 0); if (!y && key === c.by) return this.stop(`${this.nameOf(key)}が取りやめた`); this.count(); this.share(); },
  men() { return [{ key: Coop.key, no: 0 }, ...Coop.L]; }, nameOf(key) { return key === Coop.key ? Card.mine().n : Coop.L.find(m => m.key === key)?.card.n || Card.NAME; },
  count() {
    const c = this.cur, M = this.men(), now = performance.now(), A = M.map(m => c.ans.get(m.key)), ok = A.filter(a => a === 1).length, wait = A.filter(a => a === undefined).length, me = c.ans.get(Coop.key), n = this.need(c.j), over = now > c.end, host = Card.mine().n; if (Roam.job) return this.stop('別の依頼が始まった');
    // 敵と依頼は街の持ち主の端末で動くので、持ち主が残るときは出発できない
    if (me === 0) return this.stop(`街の持ち主の${host}が残るので、始められない`); if (ok + wait < n) return this.stop(`${n}人${n > 2 ? 'そろわない' : 'いない'}と始められない依頼`); if (over && !me) return this.stop(`街の持ち主の${host}から返事がなかった`); if (over && ok < n) return this.stop('返事がそろわなかった');
    if (!me || ok < n || (wait && !over)) { c.go = 0; return; } const w = this.why(); if (w) { c.go = 0; if (now > c.end + 9000) this.stop(`${host}が、いまは出発できない`); return; } c.go ||= now + 3200; if (now > c.go) this.depart();
  },
  stop(t) { const c = this.cur; if (!c?.j) return; this.cur = null; for (const m of Coop.L) Duo.send('ak', ['mu', 'end', c.id, t], m); this.told(t); this.share(); },
  told(t) { this.draw(); G.banner('出発は取りやめ', t); if (Link.is(G.state)) Link.say(`出発は取りやめ。${t}`); Sound.play('dry', { vol: .5 }); },

  // ---- 出発 ----
  // 現場の手前の、戦いが始まらない距離の場所。見つからなければ null
  spot(j) { return inFugyo(j.x) ? null : Roam.spot(j.x, j.z, 82, 104) || Roam.spot(j.x, j.z, 76, 130); },
  // その場所に、番号 i の人が立つ所。並んで着く
  stand(q, j, i) { const a = World.pos(World.near(World.cell(q.x + [0, 1.5, -1.5, 0][i], q.z + [0, 1, 1, 2][i]))); return { x: a.x, z: a.z, yaw: Math.atan2(a.x - j.x, a.z - j.z), jx: j.x, jz: j.z }; },
  // m を呼ぶ。k は 'go'（参加した人をすぐ移す）か 'late'（あとから来るかを聞く）
  bid(k, m, a, t) { Duo.send('ak', ['mu', k, a ? [coRnd(a.x), coRnd(a.z), coRnd(a.yaw, 1000), coRnd(a.jx), coRnd(a.jz)] : 0, t], m); },
  depart() {
    const c = this.cur, j = c.j, q = this.spot(j), n = this.need(j), at = i => q && this.stand(q, j, Math.max(0, i)); this.cur = null; for (const m of Coop.L) { const a = c.ans.get(m.key); if (a !== 0) this.bid(a ? 'go' : 'late', m, at(m.no), j.title); } this.draw();
    this.ride(at(0), () => { if (Roam.job || Coop.size < n) return; this.take(j); });
  },
  // 呼びかけを通さずに受ける。出発が決まったあとに使う
  take(j) { this.pass = true; try { if (j.saga === 4 && Life.phase() !== 'night') Life.until('night'); if (Coop.on) { j.pal = 1; if (j.kind !== 'tower') this.rest = performance.now() + 1500; } Roam.take(j); if (j.saga && Roam.job === j) { Titan.get(j.tt); Haz.init(); } } finally { this.pass = false; } },
  // 1人でアジトから受けた。倉庫の前は旧払暁市の奥で、街まで遠いので、現場の手前へ送る
  exit(j) { if (!Base.on) return; const q = this.spot(j); Base.out(!!q); if (q) { Sound.play('train', { vol: .5 }); Roam.arrive(this.stand(q, j, 0)); } },
  // メニューを閉じ、部屋を出て、現場の手前へ移る。a がないとき（旧払暁市の依頼）は、部屋から街へ出るだけ。もう現場の近くにいれば動かない
  ride(a, f, n = 0) {
    if (!Roam.on || !Coop.on) return; if (G.fading || Link.busy || Talk.on || G.state === 'talk' || G.state === 'dying') return n < 40 ? void setTimeout(() => this.ride(a, f, n + 1), 250) : undefined; if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } const P = G.player.p, room = Coop.place; if (!room && (!a || Math.hypot(P.x - a.jx, P.z - a.jz) < 115)) { if (!a) G.feed('旧払暁市の現場へは、門から歩いて向かう'); return f?.(); }
    Sound.play('train', { vol: .5 }); G.fade(() => { Range.out(); Hall.out(); Base.out(!!a); if (a) Roam.arrive(a); f?.(); });
  },

  // ---- やりとり ----
  pack() { const c = this.cur, j = c?.j; if (!j) return 0; const now = performance.now(); return [c.id, j.kind, j.title, j.d.id, j.reward, j.hard, j.nm || 0, this.men().find(m => m.key === c.by)?.no ?? -1, this.need(j), coRnd(Math.max(0, c.end - now) / 1000), c.go ? coRnd(Math.max(.01, c.go - now) / 1000) : 0, this.men().map(m => [m.no, c.ans.get(m.key) ?? 2])]; },
  // 子：配られた札を写す
  read(d) {
    if (!Duo.guest) return; const J = Array.isArray(d) && own(JOBS, d[1]) && JOBS[d[1]]; if (!J) { if (this.cur) { this.cur = null; this.draw(); } return; } const now = performance.now(), id = coNum(d[0], 0, 1e9), was = this.cur?.id === id ? this.cur : null; const m = (Array.isArray(d[11]) ? d[11] : []).slice(0, Coop.MAX).filter(Array.isArray).map(q => [coNum(q[0], -1, 3) | 0, coNum(q[1], 0, 2) | 0]), me = m.find(q => q[0] === Coop.no)?.[1];
    const mine = was && now - (was.mineT || 0) < 900 ? was.mine : me === 2 ? undefined : me; this.cur = { id, J, t: Card.text(d[2], 24) || J.name, d: [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(q => q.id === d[3])?.name || '', pay: coNum(d[4], 0, 999999), hard: coNum(d[5], 1, 10), nm: NM.bits(d[6]), by: coNum(d[7], -1, 3) | 0, need: coNum(d[8], 1, 3) | 0, end: now + coNum(d[9], 0, 60) * 1000, go: d[10] ? now + coNum(d[10], 0, 9) * 1000 : 0, m, mine, mineT: was?.mineT }; if (!was) { this.late = this.min = null; if (this.cur.by !== Coop.no) Sound.play('chime', { vol: .5 }); } this.draw();
  },
  // 'ak' の便のうち、頭が 'mu' のもの
  got(d, m) {
    if (Duo.host) { if (d[1] === this.cur?.id) this.heard(m.key, d[2] === 1); return; } if (m !== Coop.hm) return; const a = Array.isArray(d[2]) && d[2].length === 5 ? { x: coNum(d[2][0], CITY.x0, CITY.x1), z: coNum(d[2][1], CITY.zn, CITY.z1), yaw: coNum(d[2][2], -7, 7), jx: coNum(d[2][3], CITY.x0, CITY.x1), jz: coNum(d[2][4], CITY.zn, CITY.z1) } : null;
    if (d[1] === 'end') { this.cur = null; Duo.unask(); this.told(Card.text(d[3], 40)); } if (d[1] === 'go') { this.cur = null; this.draw(); this.ride(a); } if (d[1] === 'late') { this.cur = null; this.chase(a, Card.text(d[3], 24), '仲間が先に出発しました'); }
  },
  chase(a, t, s) { this.min = null; this.late = { ...a, t, s, on: a ? 1 : 0, at: performance.now(), end: performance.now() + this.LATE * 1000 }; if (!a) this.late = null; else Sound.play('chime', { vol: .5 }); this.draw(); },
  // 集会所などから出発したとき、そこにいなかった人にも聞く
  others(L, q, j) { for (const m of L) this.bid('late', m, this.stand(q, j, Math.max(0, m.no)), j.title); },

  // ---- 毎回 ----
  tick() {
    if (!this.el) return; if (!Coop.on || !Roam.on) { if (this.cur || this.late) { this.cur = this.late = null; this.draw(); } return; } const now = performance.now(), L = this.late, j = Roam.job; if (L && (now > L.end || (now - L.at > 3000 && !j))) this.late = null; if (this.cur?.j) { for (const k of this.cur.ans.keys()) if (k !== Coop.key && !Coop.L.some(m => m.key === k)) this.cur.ans.delete(k); this.count(); }
    // 仲間が現場に着いたのに、街の持ち主がまだ部屋の中にいる。このままだと敵も大物も出てこないので、持ち主に知らせる
    if (Duo.host && j?.stage === 'go' && j.kind !== 'tower' && Coop.place && !this.cur && !this.late && now > this.hush && !inFugyo(j.x) && Coop.L.some(m => !m.info.place && Math.hypot(m.info.x - j.x, m.info.z - j.z) < 125)) { const q = this.spot(j); this.hush = now + 6e4; if (q) this.chase(this.stand(q, j, 0), j.title, '仲間が現場で待っています'); } this.draw();
  },
  view() {
    const c = this.cur, L = this.late; if (L) return { late: 1, who: L.s, t: L.t, p: '', m: [], end: L.end, max: this.LATE }; if (!c) return null; const j = c.j; if (!j) return { ...c, max: this.SEC, mine: c.mine }; return { t: j.title, J: j.J, d: j.d.name, pay: j.reward, hard: j.hard, nm: j.nm || 0, by: this.men().find(m => m.key === c.by)?.no ?? -1, need: this.need(j), end: c.end, go: c.go, m: this.men().map(m => [m.no, c.ans.get(m.key) ?? 2]), mine: c.ans.get(Coop.key), max: this.SEC };
  },
  draw() {
    const e = this.el, v = this.view(), hide = !v || v.mine === 0 || ['photo', 'pad'].includes(G.state); if (e.hidden !== hide) e.hidden = hide; if (hide) return; const set = (n, h) => { if (n._h !== h) { n._h = h; n.innerHTML = h; } }, now = performance.now(), me = v.by === Math.max(0, Coop.no), who = n => n === Math.max(0, Coop.no) ? Card.mine() : Coop.by(n)?.card, w = this.why(v.late), left = v.go ? Math.max(1, Math.min(3, Math.ceil((v.go - now) / 1000))) : 0, ok = v.mine === 1, small = this.small(), M = v.m.filter(q => who(q[0]));
    set(this.$who, v.late ? v.who : me ? 'みんなの返事を待っています' : `${who(v.by)?.n || '仲間'}が、依頼に誘っています`); set(this.$t, v.t); set(this.$p, v.late ? '現場の近くへ、すぐに移れます' : `${v.d}　${yen(Worn.pay({ title: v.t }, v.pay))}${dangerDots(v.hard)}${v.nm ? `<b>縛り　${NM.list(v.nm).map(q => q.name).join('、')}</b>` : ''}`);
    set(this.$m, M.map(([n, a]) => `<li class="${['no', 'ok', ''][a]}">${Card.icon(who(n))}<b>${who(n).n}</b><span>${['残る', '参加OK', '返事待ち'][a]}</span></li>`).join('')); set(this.$e, left ? `<b class="num">${left}</b>一緒に出発します` : w && !ok ? w : v.need > 1 && !v.late ? `${v.need}人${v.need > 2 ? 'そろうと' : 'から'}出発できます` : ok && w && Duo.host ? w : '');
    const key = G.touch || G.state !== 'play' ? ['', ''] : ['<u>Backspace</u>', '<u>Enter</u>']; set(this.$n, (me && !v.late ? '取りやめる' : ok ? '参加をやめる' : v.late ? 'ここに残る' : '今回は残る') + key[0]); set(this.$y, ok ? '参加OK 済み' : (v.late ? '一緒に行く' : '参加OK') + key[1]); this.$y.disabled = ok || !!w; e.classList.toggle('cd', !!left); e.classList.toggle('mini', small);
    set(this.$x, '<i></i>' + (key[0] && '<u>-</u>')); set(this.$l, `<b>${v.t}</b><span>${left ? `<b class="num">${left}</b>出発します` : v.late ? '仲間が待っています' : `参加OK <b class="num">${M.filter(q => q[1] === 1).length}/${M.length}</b>`}</span>${left || ok || w ? '' : '<em>返事をする</em>'}`);
    this.$bar.style.transform = `scaleX(${clamp((v.end - now) / 1000 / v.max, 0, 1)})`;
  },
};
