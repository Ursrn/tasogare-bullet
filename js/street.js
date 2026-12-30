// 街の突発イベント：歩いていると目の前で事件が起きる。近づけばそのまま加勢でき、素通りしてもかまわない
// 起きてから加わるまでは now（事件）、加わったあとは Roam.job（仕事）として進む。2人以上のときは部屋を作った人の端末で進め、ほかの人は写す
// 値段と回数はここで変える。first: 街に出てから最初の事件まで、gap: 次の事件まで（街を歩いている秒数）、life: 加わらないと終わる秒数、join: 加わる近さ（m）
// 報酬は地区の危険度で決まる（1で pay、1上がるごとに up を足し、cap まで）
const STREET = { cap: 30000, first: 45, gap: [140, 230], life: 90, join: 30, near: 46, far: 88, keep: .4, bag: 25 }; // keep: 輸送車の現金が残りわずかでも出る割合、bag: 持ち逃げした強盗を追える秒数
Object.assign(JOBS, {
  cashvan: { name: '現金輸送車の襲撃', tab: '', street: 1, cls: 'survive', pay: 10000, up: 10000, n: 7, max: 4, text: d => `${d}で、現金輸送車が襲われている。`, goal: '強盗から輸送車を守る' },
  intruder: { name: '賞金首の乱入', tab: '', street: 1, cls: 'boss', pay: 10000, up: 10000, n: 3, max: 4, text: d => `${d}の通りで、賞金首が暴れている。`, goal: '賞金首を倒す' },
});
// 街に乱入してくる賞金首。cry: 登場のひとこと
const INTRUDERS = [
  { name: '看板破りのドンパチ', geo: 10, hp: 1000, burst: 3, dmg: 1, type: 'gun', T: { toss: 1 }, cry: '道を空けな。花火の時間だ！' },
  { name: '韋駄天のハヤテ', geo: 7, hp: 900, burst: 1, dmg: 1, type: 'rush', T: { aim: 0 }, cry: '追いつけるもんなら、来てみろ！' },
  { name: '二枚舌のカガチ', geo: 1, hp: 1050, burst: 4, dmg: 1, type: 'gun', T: { rest: [.5, 1.1] }, cry: '通行料だ。全員、財布を出せ' },
  { name: '壁抜けのクロベエ', geo: 12, hp: 920, burst: 2, dmg: 1, type: 'shade', cry: '見えたときには、もう遅い' },
  { name: '大筒のゴンロク', geo: 11, hp: 1700, burst: 6, dmg: .9, type: 'heavy', cry: 'この通りは、今日からおれのもんだ' },
  { name: '白手袋のモズ', geo: 2, hp: 980, burst: 3, dmg: 1.05, type: 'gun', T: { spd: 1.2, rest: [.45, 1] }, cry: 'ごきげんよう。手短に済ませよう' },
];
Object.assign(RADIO, {
  cashvan: ['minato', 3, 0, 'surprise|近くで現金輸送車が襲われています！　行けそうなら、加勢してください！', 'surprise|輸送車から救難信号です！　近くにいるのは、あなただけです！'],
  intruder: ['minato', 3, 0, 'surprise|賞金首が通りで暴れています！　近づくなら、気をつけて！', 'surprise|手配中の顔が、すぐ近くに出ました！　捕まえれば、賞金はその場で出ます！'],
  vanwon: ['minato', 3, 0, 'smile|警備会社から、お礼が振り込まれました。早いですね、お金の人たちは。', 'smile|輸送車、無事です。中の人が、窓から何度も頭を下げています。'],
  intwon: ['minato', 3, 0, 'smile|賞金首の身柄、引き取ります。賞金はもう、あなたの口座です。', 'smile|通りに人が戻ってきました。みんな、あなたを見ていますよ。'],
  bag: ['minato', 3, 0, 'surprise|ひとりが現金の袋を持って走りました！　金色の矢印です、逃がさないで！'],
  pass: ['minato', 1, 0, '警察が着いたそうです。気にしないで、先へ行きましょう。', '騒ぎは収まったようです。いつも全部は拾えませんから。'],
});
JOBNEWS.cashvan = d => [`${d}で現金輸送車襲撃、通行人が撃退`, '襲ったのは武装した強盗の一団。居合わせた賞金稼ぎが追い払い、運転手にけがはなかった。'];
JOBNEWS.intruder = (d, n) => [`${n}、${d}の路上で御用`, '通りで暴れていた賞金首が、居合わせた賞金稼ぎに取り押さえられた。商店は通常どおり営業している。'];
FEATS.push({ id: 'ev5', g: 'town', r: 1, name: '通りすがりの助っ人', text: '街の突発イベントを5回解決する', k: 'street', n: 5 }, { id: 'evv', g: 'town', r: 2, name: '一枚も渡さない', text: '輸送車の現金を9割以上守りきる', k: 'vanfull', n: 1 });
Object.assign(Book.GOAL, {
  cashvan: j => j.bag === 1 ? `持ち逃げした強盗を倒す　${mmss(Math.max(0, j.time))}` : `強盗を追い払う　残り${Street.foes().length + Math.max(0, j.left || 0)}人`,
  intruder: j => j.boss ? `${j.boss.name}を倒す` : '賞金首を倒す',
});
const Street = {
  now: null, t: STREET.first, last: '', left: [], no: 0, V: null, sT: 0, // left: 立ち去らせる敵、V: 置いてある輸送車
  foes() { return G.enemies.filter(e => e.alive && e.job); },
  is(j) { return !!j?.J?.street; },
  // 事件を起こしてよいときか。仕事中、追われている間、建物の中、銃を抜いている間は起こさない
  ok() {
    const P = G.player, d = districtAt(P.p.x, P.p.z), w = wardAt(P.p.x, P.p.z); return !Duo.guest && !Roam.job && !Heat.on && !Arena.shut && !Roam.fight && G.safe && !City.here && !Talk.on && !Offer.cur && !Quarrel.cur && P.p.y < 1 && P.hp > 0 && d.foes > 0 && (!w || w.hot) && !G.bossE.root.visible && !TURF.some(t => t.live);
  },

  // ---- 事件が起きる ----
  // 謝礼。始めたばかりのうちは少なめ。一度上がった評判（Life.peak）で見るので、殿堂入りしても下がらない
  fee(J, d) { const l = Life.peak(), n = Math.min(STREET.cap, J.pay + J.up * (d.danger - 1)); return l < 10 ? 5000 : l < 20 ? Math.min(20000, 5000 + n / 2) : n; },
  begin(k) {
    const P = G.player.p, q = k === 'cashvan' ? this.road(P) : Roam.spot(P.x, P.z, STREET.near, STREET.far); if (!q || !World.path(P.x, P.z, q.x, q.z).length || TURF.some(t => Math.hypot(t.x - q.x, t.z - q.z) < t.r + 52)) return false;
    const d = districtAt(q.x, q.z), w = wardAt(q.x, q.z), J = JOBS[k], L = Life.level(); if (!d.foes || (w && !w.hot)) return false; const up = Math.min(5, L / 5 | 0), b = k === 'intruder' ? this.who() : null, hard = clamp(d.danger + 1 + (up > 2), 1, 5);
    const s = { no: ++this.no, k, x: q.x, z: q.z, yaw: q.yaw || 0, d, hard, lv: clamp(1 + d.danger * 2 + up, 1, 12), hp: 100, t: 0, boss: b && { ...b, hp: Math.round(b.hp * (1 + Math.min(L, 30) * .05)) }, reward: this.fee(J, d) };
    this.now = s; this.last = k; Roam.evT = Math.max(Roam.evT, 60); G.wave = s.lv; if (k === 'cashvan') this.raise(s); const n = k === 'cashvan' ? 3 : 2; for (let i = 0; i < n; i++) { const e = Roam.tag(Roam.foe(s, k === 'cashvan' ? 6 : 7, true)); if (e) e.home.r = 12; } if (b) { Thumb.face(b.geo); Roam.tag(Roam.foe(s, 4, true, s.boss)); }
    if (!this.foes().length) { this.now = null; return false; } this.tell(s); return true;
  },
  who() { const L = INTRUDERS.filter(b => b.name !== this.was), b = pick(L); this.was = b.name; return b; },
  tell(s) { Sound.play('gate', { vol: .5 }); Radio.say(s.k); G.feed(`${JOBS[s.k].name}　${Roam.far(s)}m先`); this.sT = 0; },
  // 輸送車を停められる車道。プレイヤーから見えない所を先に選ぶ
  road(P) {
    if (!Traffic.segs) Traffic.build(); const C = []; for (const s of Traffic.segs) for (let i = 5; i < s.p.length - 6; i += 4) { const [x, z] = s.p[i], l = Math.hypot(x - P.x, z - P.z); if (l > STREET.near && l < STREET.far) C.push({ x, z, l, yaw: Math.atan2(x - s.p[i + 1][0], z - s.p[i + 1][1]) }); }
    C.sort(() => Math.random() - .5); let far = null; for (const q of C.slice(0, 40)) { if (!Traffic.free(q.x, q.z, q.yaw, 1.2, 3) || (Drive.car && Math.hypot(Drive.car.x - q.x, Drive.car.z - q.z) < 9) || Folk.crowd.some(p => !p.off && Math.hypot(p.p.x - q.x, p.p.z - q.z) < 3)) continue; if (!World.los(new V3(q.x, 1.8, q.z), G.player.eye)) return q; if (q.l > 66) far ||= q; } return far;
  },

  // ---- 毎フレーム ----
  tick(dt) {
    const away = Race.on || Range.on || Hall.on || Base.on || Fz.key || Term.fl != null, s = this.now, j = Roam.job; if (s) { if (s.mir ? !Duo.guest : Duo.guest) this.clear(); else if (!s.mir && (away || j || Heat.on)) this.cancel(); }
    this.sweep(); this.keep(); if (away) return this.mark(); if (!this.now) { this.mark(); if (!Duo.guest && !j && this.ok() && (this.t -= dt) < 0) { const k = inYami(G.player.p.x) ? 'intruder' : !this.last ? 'cashvan' : Math.random() < .3 ? this.last : this.last === 'cashvan' ? 'intruder' : 'cashvan'; this.t = this.begin(k) ? rand(...STREET.gap) : 5; } return; }
    if (Coop.place) return this.mark(); const n = this.now; n.t += dt; this.scene(n, dt); if (!n.mir) { if (n.k === 'cashvan') n.hp = Math.max(40, n.hp - dt * .5); const F = this.foes(); if (F.some(e => !e.calm) || this.close(n)) return this.join(n); if (!F.length || n.t > STREET.life || Duo.dist(n) > 150) { if (Duo.dist(n) < 100) Radio.say('pass'); this.cancel(); } } this.mark();
  },
  // だれかが歩いて近づいたか。乗り物で通りすぎるだけなら、加わらない
  close(s) { const P = G.player; return (!G.rider && P.hp > 0 && Roam.far(s) < STREET.join) || (Duo.host && Duo.pals().some(m => Math.hypot(m.P.p.x - s.x, m.P.p.z - s.z) < STREET.join)); },
  // 遠くからでも騒ぎがわかるように、ときどき撃たせる。近くの人は逃げだす
  scene(s, dt) {
    if ((this.sT -= dt) > 0) return; this.sT = rand(1.3, 2.8); Folk.panic(s, 30); if (s.mir) return; const F = this.foes().filter(e => e.calm && e.T.id !== 'sniper'), e = F.length && pick(F); if (!e || Duo.dist(e.p) > 120) return;
    for (let i = 0; i < 3; i++) G.later(i * .13, () => { if (!e.alive || !e.calm || this.now !== s) return; const a = new V3(0, .004, .5).applyMatrix4(e.bones[BONE.gun].matrixWorld), d = s.k === 'cashvan' ? new V3(s.x + rand(-.7, .7) - a.x, 1.4 + rand(-.5, .7) - a.y, s.z + rand(-.7, .7) - a.z) : new V3(Math.sin(e.yaw) + rand(-.3, .3), rand(1.2, 2), Math.cos(e.yaw) + rand(-.3, .3)); d.normalize(); const h = World.ray(a, d, 40); FX.streak.tracer(a, a.clone().addScaledVector(d, h ? h.t : 40), [4.6, 2.9, 1.1]); if (h) FX.impact(a.clone().addScaledVector(d, h.t), h.n, h.s, .8, true); e.kick = 1; e.flash(a, d); });
  },
  // 加わる。ここからは仕事として進む
  join(s) {
    const J = JOBS[s.k]; this.now = null; Offer.hide(); G.hurtN = 0; Roam.job = { kind: s.k, J, d: s.d, x: s.x, z: s.z, yaw: s.yaw, lv: s.lv, hard: s.hard, boss: s.boss, title: J.name, reward: s.reward, stage: 'go', face: s.boss?.geo || 0, t: 0, left: 0, limit: 0, hp: s.hp, bag: 0, sudden: true, life: 999, burst: 1 }; this.mark();
  },
  start(j) {
    j.stage = 'on'; j.left = Math.max(1, j.J.n - (j.kind === 'cashvan' ? this.foes().length : 0)); Roam.spT = 2; Roam.alert(j, 40); Folk.panic(j, 45); Sound.play('down', { vol: .7 }); if (j.kind === 'cashvan') G.banner('輸送車を守れ!!', `現金を守るほど謝礼が増える　最大 ${yen(j.reward)}`); else G.banner('賞金首の乱入!!', `その場で ${yen(j.reward)}`);
  },
  // 加わらないまま終わった。残った敵は、見えないところで立ち去る
  cancel() { this.leave(this.foes()); this.now = null; this.t = Math.max(this.t, rand(60, 110)); this.mark(); },
  // seeT を大きくすると相手を探さなくなる。もう撃ってこない
  leave(L) { const P = G.player.p; for (const e of L) { const a = Math.atan2(e.p.x - P.x, e.p.z - P.z), q = World.pos(World.around(clamp(e.p.x + Math.sin(a) * 40, CITY.x0 + 4, CITY.x1 - 4), clamp(e.p.z + Math.cos(a) * 40, CITY.z0 + 4, CITY.z1 - 4), 8)); Foes.off(e); e.job = e.goal = false; e.flee = null; e.home = { x: q.x, z: q.z, r: 9 }; this.rest(e); e.path = World.path(e.p.x, e.p.z, q.x, q.z); e.pi = 0; this.left.push([e, e.gen]); } },
  rest(e) { e.calm = true; e.state = 'calm'; e.see = false; e.spot = 0; e.seeT = 1e9; },
  sweep() { if (this.left.length) this.left = this.left.filter(([e, g]) => { if (!e.alive || e.gen !== g || e.job) return false; if (!e.calm) this.rest(e); if (this.seen(e.p, 60)) return true; Foes.off(e); e.alive = e.root.visible = false; return false; }); },
  // 画面に映っているか、すぐ近くにいるか
  seen(p, r) { const P = G.player.p, x = p.x - P.x, z = p.z - P.z, d = Math.hypot(x, z), E = G.camera.matrixWorld.elements; return d < 14 || (d < r && -(x * E[8] + z * E[10]) / d > .2 && World.los(new V3(p.x, 1.6, p.z), G.player.eye)); },
  // 地区を移ったとき、街を出るときに、すぐ片づける
  clear() { if (this.now && !this.now.mir) for (const e of this.foes()) { Foes.off(e); e.alive = e.root.visible = e.job = false; } this.now = null; this.left = []; if (!this.need()) this.lower(); this.mark(); this.t = Math.max(this.t, 30); },

  // ---- 進み方 ----
  cashvan(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') return Street.start(j); Quest.fill(R, j, mine, j.J.max, 28); mine = Street.foes(); if (Quest.away(j, dt, D)) return;
    // 車のそばの強盗が、扉をこじ開けて現金を持ちだす
    const n = Math.min(3, mine.filter(e => !e.flee && Math.hypot(e.p.x - j.x, e.p.z - j.z) < 11).length); j.hp = Math.max(0, j.hp - n * .75 * dt); if (j.hp < 50 && !j.half) { j.half = 1; G.feed('現金が半分になった'); Sound.play('stone', { vol: .7, pos: new V3(j.x, 1, j.z), ref: 14 }); }
    const B = $('bossbar'); B.hidden = false; B.classList.add('ally'); $('bossname').textContent = '輸送車の現金'; $('bossfill').style.transform = `scaleX(${j.hp / 100})`; if (j.hp <= 0) return R.fail('現金をすべて奪われた');
    // 残りが少なくなると、ひとりが袋を持って走りだす
    if (!j.bag && j.left <= 0 && mine.length && mine.length <= 2) { const e = mine.find(e => !e.T.shield) || mine[0]; Foes.off(e); e.calm = false; e.flee = { i: 0, far: 0 }; e.goal = true; e.crT = 0; e.goto(); j.runner = e; j.bag = 1; j.time = STREET.bag; j.hp = Math.max(5, j.hp - 20); G.banner('持ち逃げだ!!', '袋を持った強盗を倒せば、現金が戻る'); Radio.say('bag'); }
    if (j.bag === 1) { const e = j.runner; if (!e.alive) { j.bag = 2; j.hp = Math.min(100, j.hp + 20); G.feed('現金の袋を取り返した'); Sound.play('coin', { vol: .7 }); } else if ((j.time -= dt) <= 0) { j.bag = 3; e.flee = null; e.goal = false; e.job = false; e.calm = true; e.state = 'calm'; e.see = false; e.spot = 0; Foes.off(e); e.alive = e.root.visible = false; G.feed('袋を持った強盗に逃げられた'); } }
    if (j.left <= 0 && !Street.foes().length) R.done();
  },
  intruder(j, dt, D, mine) {
    const R = Roam, b = G.bossE; if (j.stage === 'go') return Street.start(j); if (!b.alive || !b.job) return R.done(); if (Quest.away(j, dt, D)) return;
    if (!b.calm && $('bossbar').hidden) { $('bossbar').classList.remove('ally'); $('bossbar').hidden = false; $('bossname').textContent = j.boss.name; Radio.cutin(j.boss.name, Thumb.face(j.boss.geo), j.boss.cry || ''); } $('bossfill').style.transform = `scaleX(${clamp(b.hp / b.maxHp, 0, 1)})`;
    // 体力が半分を切ると、手下を呼ぶ
    if (!j.half && b.hp < b.maxHp / 2) { j.half = 1; G.feed(`${j.boss.name}が手下を呼んだ`); Sound.play('gate', { vol: .6 }); } if (j.half) Quest.fill(R, j, mine, j.J.max, 26);
  },
  aim(j) { if (j.kind === 'cashvan') return j.bag === 1 ? this.foes().find(e => e.goal)?.p || null : Roam.far(j) > 16 ? j : null; const b = G.bossE; return b.alive && b.job ? b.p : null; },

  // ---- 終わり。報酬は、その場で受けとる ----
  pay(j) { return Math.round(j.reward * (j.kind === 'cashvan' ? STREET.keep + (1 - STREET.keep) * clamp(j.hp / 100, 0, 1) : 1) * (1 + G.mods.gold) * Duo.pay(j)); },
  won(j) {
    Duo.over('done'); Duo.cast = 0; if (Duo.out) return Duo.sat(); const van = j.kind === 'cashvan', n = this.pay(j), xp = Book.xp(j), ex = Result.extra(n), all = n + ex, cut = Duo.cut(j); Hunter.earn(all); Life.log(j.title, all); Life.stat('street'); Life.stat('jobs'); Life.stat('j_' + j.kind); if (j.boss) Life.stat('b_' + j.boss.name); if (van && j.hp >= 90) Life.stat('vanfull'); Life.gain(xp); Buddy.gain(12);
    const rest = this.foes().filter(e => !e.isBoss); Roam.drop(); if (!Duo.guest) this.leave(rest); G.slow = Math.max(G.slow, .7); Result.show({ head: van ? '輸送車を守った!!' : '賞金首を倒した!!', name: j.title, n: all, ex, xp, note: [van && `現金 ${Math.round(j.hp)}%`, cut && `倒れた分 -${cut}%`].filter(Boolean).join('　') }); Sound.play('rare', { vol: .6 }); Radio.say(van ? 'vanwon' : 'intwon'); Link.on('done', j); Roam.evT = rand(80, 140); this.t = rand(...STREET.gap); Hunter.save();
  },

  // ---- 輸送車 ----
  need() { const j = Roam.job; return this.now?.k === 'cashvan' ? this.now : j?.kind === 'cashvan' && Number.isFinite(j.yaw) ? j : null; },
  keep() {
    const q = this.need(), V = this.V; if (q && (!V?.on || V.x !== q.x || V.z !== q.z)) this.raise(q); else if (!q && V?.on && !this.seen(V, 90) && Roam.far(V) > 22) this.lower(); if (!this.V?.on) return; const o = q && q.hp < 50 ? 1.9 : q && q.hp < 85 ? .7 : this.V.open; this.V.open = o; this.V.doors.forEach((m, i) => { m.rotation.y = damp(m.rotation.y, (i ? 1 : -1) * o, 5, G.dt || .016); });
  },
  make() {
    const b = new Builder(), g = new THREE.Group(), A = (m, G, q, c) => b.add(m === 'lit' ? 'lit' : 'metal', G, q, c), W = 0xe8ebf0, N = 0x24345c, Y = 0xf0b428, K = 0x15161c;
    A('m', rbox(2.06, 1.98, 3.5, .06), xf(0, 1.6, .98), W); A('m', rbox(2.09, .34, 3.52, .02), xf(0, 1.05, .98), N); A('m', Box(2.1, .07, 3.5), xf(0, 1.28, .98), Y); A('m', profZ([[-2.78, .42], [-2.82, 1.1], [-2.6, 1.28], [-2.1, 2.14], [-1.86, 2.24], [-.8, 2.24], [-.8, .42]], 1.94, .06), null, N); A('m', Box(1.98, .2, 5.4), xf(0, .5, 0), K); A('m', Box(1.96, .3, .14), xf(0, .56, -2.84), 0x8a909c);
    A('m', Box(1.6, .02, .9), xf(0, 1.74, -2.37, -1.04), K); for (const s of [-1, 1]) { A('m', profZ([[-2.3, 1.32], [-1.98, 2], [-1.1, 2], [-1.1, 1.32]], .02, .003), xf(s * .985, 0, 0), K); A('m', Cyl(.34, .34, .03, 20).rotateZ(Math.PI / 2), xf(s * 1.04, 1.9, 1), Y); A('m', Cyl(.24, .24, .04, 20).rotateZ(Math.PI / 2), xf(s * 1.045, 1.9, 1), N); A('m', Box(.05, .22, .1), xf(s * 1.05, 1.9, 1), Y); for (const w of [-1.9, 1.75]) { A('m', Cyl(.42, .42, .28, 16).rotateZ(Math.PI / 2), xf(s * .9, .42, w), 0x18171a); A('m', Cyl(.24, .24, .3, 8).rotateZ(Math.PI / 2), xf(s * .9, .42, w), 0xb9bcc4); } A('lit', Box(.36, .13, .06), xf(s * .72, .92, -2.84), 0xeaf2ff); A('lit', Box(.14, .3, .05), xf(s * .92, .8, 2.75), 0xc00010); } A('m', Box(1.7, 1.56, .03), xf(0, 1.62, 2.74), K); A('lit', rbox(1, .12, .24, .03), xf(0, 2.3, -1.5), 0xffa020);
    for (const [x, y, c] of [[-.4, 1.1, 0xc8a060], [.35, 1.12, 0xc8a060], [-.05, 1.5, 0xb88c4c]]) A('m', rbox(.5, .38, .1, .04), xf(x, y, 2.76), c); const a = new THREE.Mesh(b.geometry('metal', .5), World.mats.metal), l = new THREE.Mesh(b.geometry('lit', 1), World.mats.lit); a.castShadow = a.receiveShadow = true; g.add(a, l);
    const doors = [-1, 1].map(s => { const b = new Builder(); b.add('metal', rbox(.96, 1.72, .06, .02), xf(-s * .48, 0, 0), W); b.add('metal', Box(.97, .3, .07), xf(-s * .48, -.6, 0), N); b.add('metal', Box(.04, .4, .1), xf(-s * .88, 0, .02), 0x6a7080); const m = new THREE.Mesh(b.geometry('metal', .5), World.mats.metal); m.position.set(s * .97, 1.62, 2.8); m.castShadow = true; g.add(m); return m; }); G.scene.add(g); return { g, doors, on: false, sol: [], old: [], open: 0 };
  },
  raise(q) {
    this.lower(); const V = this.V ||= this.make(); Object.assign(V, { on: true, x: q.x, z: q.z, open: 0 }); V.g.position.set(q.x, 0, q.z); V.g.rotation.y = q.yaw; V.g.visible = true; for (const m of V.doors) m.rotation.y = 0; const s = Math.abs(Math.sin(q.yaw)) > .5, a = s ? 2.8 : 1.02, b = s ? 1.02 : 2.8;
    V.sol.push(World.solid(q.x - a, 0, q.z - b, q.x + a, 2.5, q.z + b, 'metal')); for (let z = Math.floor(q.z - b - .4); z <= q.z + b + .4; z++) for (let x = Math.floor(q.x - a - .4); x <= q.x + a + .4; x++) { const c = World.cell(x + .5, z + .5); V.old.push([c, World.grid[c]]); World.grid[c] = 1; } World.last = null; for (const c of Traffic.cars) if (c.on && Math.hypot(c.x - q.x, c.z - q.z) < 9) Traffic.off(c);
  },
  lower() { const V = this.V; if (!V?.on) return; V.on = false; V.g.visible = false; for (const b of V.sol) World.unsolid(b); for (const [c, v] of V.old) World.grid[c] = v; V.sol = []; V.old = []; World.last = null; },
  // 街の車は、輸送車の手前で止まる
  blocks(c) { const V = this.V; return !!V?.on && Traffic.ahead(c, V.x, V.z, 8 + c.v * .5, 1.9); },

  // ---- 2人以上のとき。加わる前の事件を伝える（加わったあとは、仕事として伝わる） ----
  pack() { const s = this.now; return s ? [s.no, s.k, coRnd(s.x), coRnd(s.z), coRnd(s.yaw, 1000), s.reward, Math.round(s.hp), s.boss?.name || ''] : 0; },
  read(o) {
    if (!Array.isArray(o) || !Object.hasOwn(JOBS, o[1]) || !JOBS[o[1]].street) { if (this.now?.mir) { this.now = null; this.mark(); } return; } let s = this.now; const x = coNum(o[2], CITY.x0, CITY.x1), z = coNum(o[3], CITY.z0, CITY.z1); if (!s?.mir || s.no !== o[0]) { s = this.now = { mir: 1, no: o[0], k: o[1], x, z, yaw: coNum(o[4], -7, 7), d: districtAt(x, z), reward: coNum(o[5], 0, 99999), t: 0, boss: INTRUDERS.find(b => b.name === o[7]) || null }; if (!Coop.place) this.tell(s); } s.hp = coNum(o[6], 0, 100);
  },

  // ---- 表示 ----
  mark() {
    const s = Coop.place || Race.on || Fz.key || !Roam.on ? null : this.now; let e = this.el; if (!e) { if (!s) return; e = this.el = document.createElement('div'); e.id = 'stmark'; e.innerHTML = '<i>!</i><p><b></b><span class="num"></span></p>'; $('hud').append(e); } if (e.hidden === !!s) e.hidden = !s; if (!s) return;
    const v = (this.v3 ||= new V3()).set(s.x, 3.6, s.z).applyMatrix4(G.camera.matrixWorldInverse), back = v.z > 0; v.applyMatrix4(G.camera.projectionMatrix); let x = back ? -v.x : v.x, y = back ? -1 : v.y; const m = Math.max(Math.abs(x) / .72, Math.abs(y) / .5, back ? 1 : 0); if (m > 1 || back) { x = clamp(x / m, -.72, .72); y = clamp(y / m, -.5, .5); if (back) x = x < 0 ? -.72 : .72; }
    e.style.transform = `translate(${((x + 1) / 2 * G.W).toFixed(1)}px,${((1 - y) / 2 * G.H).toFixed(1)}px)`; const t = `${JOBS[s.k].name}|${Roam.far(s)}m　${yen(s.reward)}`; if (t !== this.txt) { this.txt = t; const [a, b] = t.split('|'); e.children[1].firstChild.textContent = a; e.children[1].lastChild.textContent = b; }
  },
  radar(c) { const s = this.now; if (!s || Coop.place) return; const P = G.player.p, x = s.x - P.x, z = s.z - P.z, m = Math.min(1, 18 / (Math.hypot(x, z) || 1)); c.fillStyle = '#ff4a3a'; c.strokeStyle = '#fff'; c.lineWidth = .6; c.beginPath(); c.arc(P.x + x * m, P.z + z * m, 2 + Math.sin(G.time * 6) * .5, 0, 7); c.fill(); c.stroke(); },
};
Quest.cashvan = Street.cashvan; Quest.intruder = Street.intruder;
{ const f = Roam.done; Roam.done = function () { const j = this.job; return Street.is(j) ? Street.won(j) : f.call(this); }; }
