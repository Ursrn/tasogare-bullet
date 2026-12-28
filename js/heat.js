// 指名手配度：夕闇市の交戦地帯で暴れると★が付き、追っ手がかかる。倒すほど★が増えて追っ手が強くなり、姿をくらますと賭け金がもらえる
// 2人のときは部屋を作った人の端末で進め、もう1人は h（★、振り切り具合など）を受けとって表示する
// pts: ★が付くまでに倒す人数、cap: 同時に来る人数、gap: 次が来るまでの秒数、need: 見つからずにいる秒数、pay: 逃げ切りの賭け金、lv: 追っ手の強さ
const HEAT = [
  { pts: 0, cap: 0, gap: 9, need: 8, pay: 0, lv: 4, mix: ['gun'] },
  { pts: 3, cap: 2, gap: 7, need: 8, pay: 1000, lv: 4, mix: ['gun', 'gun', 'rush'] },
  { pts: 7, cap: 3, gap: 6, need: 10, pay: 2500, lv: 5, mix: ['gun', 'rush', 'bomber'] },
  { pts: 13, cap: 4, gap: 5, need: 13, pay: 6000, lv: 7, mix: ['gun', 'rush', 'shield', 'sniper'] },
  { pts: 21, cap: 5, gap: 4.2, need: 19, pay: 12000, lv: 9, mix: ['rush', 'shield', 'bomber', 'sniper', 'heavy'] },
  { pts: 31, cap: 6, gap: 3.5, need: 26, pay: 20000, lv: 11, mix: ['shade', 'shade', 'heavy', 'sniper', 'bomber', 'rush'] },
];
// ★5で出てくる追っ手の頭。倒すと賭け金が増える
const HUNTER5 = { name: '掟番のクロガネ', geo: 11, hp: 2600, burst: 7, dmg: 1, type: 'heavy' }, HUNTER5PAY = 5000;
Object.assign(RADIO, {
  heat1: ['minato', 3, 20, 'surprise|手配がかかりました！　追っ手が来ます。見えない所まで逃げて！', 'surprise|顔が割れました。戦うか、姿をくらますか、決めてください！'],
  heat3: ['minato', 3, 30, 'surprise|追っ手が本気になってきました。盾と狙撃に気をつけて！', '人数が増えています。夕闇市の門を出れば、追っ手は増えません！'],
  heat5: ['minato', 3, 30, 'surprise|掟番のクロガネが動きました。まともに相手をしないで、逃げて！'],
  hide: ['minato', 1, 40, '見失ったようです。そのまま隠れていて。', '足音が迷っています。見つからないで。'],
  heatcar: ['minato', 2, 60, '車ですね。門まで一気に抜けましょう！', 'smile|運転、任せました。前だけ見て！'],
  away: ['azami', 3, 0, 'smile|あんたの逃げ切りに賭けた客が、赤目で大騒ぎだよ。取り分、送っとくね。', 'smile|見事な逃げ足。賭けの取り分だよ、持っていきな。'],
});
FEATS.push({ id: 'heat', name: '足の速い影', text: '指名手配から5回逃げ切る', k: 'heat', n: 5 }, { id: 'heat5', name: '夕闇のお尋ね者', text: '★5の指名手配から逃げ切る', k: 'heat5', n: 1 });
const Heat = {
  star: 0, pts: 0, lose: 0, hid: 0, found: false, bonus: 0, last: null, spT: 0, lastT: 0, coolT: 0, till: 0, boss: 0, bk: 0, out: 0, // out: 2人のうち自分だけ捕まった。この回の賭け金はもらえない
  get on() { return this.star > 0; },
  // 追われている間と、逃げ切った直後は、戦闘区域でも車に乗っていられる
  get car() { return this.on || G.time < this.till; },
  get riding() { return G.rider === Drive || G.rider === PalRide; },
  // 追っ手かどうか。敵の体は使い回すので、出てきた回の番号で見分ける
  is(e) { return e.hunt !== undefined && e.hunt === e.gen; },
  list() { return G.enemies.filter(e => e.alive && this.is(e)); },

  // ---- ★が増える ----
  kill(e) {
    if (Duo.guest || !Roam.on || Coop.place || e.job || e.titan) return; if (!this.on && (!wardAt(e.p.x, e.p.z)?.hot || ['on', 'meet'].includes(Roam.job?.stage))) return;
    if (this.is(e) && e.isBoss) { this.boss = 2; this.bonus += HUNTER5PAY; G.feed(`${HUNTER5.name}を倒した　賭け金 +${yen(HUNTER5PAY)}`); } this.pts++; this.coolT = 45; if (this.on) { this.hid = -6; this.spT = Math.min(this.spT, 2.5); } // 倒した直後は居場所が割れていて、次の追っ手も早い
    let n = this.star; while (n < 5 && this.pts >= HEAT[n + 1].pts) n++; if (n > this.star) { if (!this.on) this.begin(); this.star = n; this.spT = Math.min(this.spT, 1.5); this.up(); }
  },
  begin() { this.lose = this.hid = this.bonus = this.boss = 0; this.found = true; this.last = { x: G.player.p.x, z: G.player.p.z }; this.spT = 1.5; Arena.clear(); },
  up() { // どちらの端末でも、★が増えたら知らせる
    const n = this.star; Offer.hide(); this.lose = 0; G.banner(n > 1 ? `手配度 ${n}` : '指名手配', n > 1 ? `追っ手が強くなった　逃げ切れば ${yen(this.pay())}` : `追っ手から姿をくらませば ${yen(this.pay())}`); Sound.play('gate', { vol: .8 }); Sound.play('mark2', { vol: .6 }); Radio.say(n >= 5 ? 'heat5' : n >= 3 ? 'heat3' : 'heat1'); if (n === 5) Radio.cutin(HUNTER5.name, Thumb.face(HUNTER5.geo), 'この街の掟は、俺だ');
  },
  pay(n = this.star, b = this.bonus) { return Math.round((HEAT[n].pay + b) * (1 + G.mods.gold)); },

  // ---- 追っ手 ----
  // いま追われている人。夕闇市の中にいて、立っている人を先に選ぶ
  prey() { const a = G.player, L = [a, ...(Duo.host ? Duo.pals().map(m => m.P) : [])].filter(p => p && p.hp > 0); return L.find(p => inYami(p.p.x)) || L[0] || a; },
  // 追われる人から見えない、道のつながった場所。走って逃げる先へ回りこむ
  spot(P) {
    const ride = P === G.player && G.rider === Drive, v = ride ? Drive.car.v : 0, near = !this.found && !ride ? this.last : P.p, x = near.x + (ride ? -Math.sin(Drive.car.yaw) * v : P.v.x) * 3, z = near.z + (ride ? -Math.cos(Drive.car.yaw) * v : P.v.z) * 3, eye = new V3(P.p.x, P.p.y + 1.6, P.p.z);
    for (let i = 0; i < 24; i++) { const q = World.pos(World.around(x, z, 44)), d = Duo.dist(q); if (d < 24 || d > 95 || !inYami(q.x + 3)) continue; if (World.los(new V3(q.x, 1.5, q.z), eye)) continue; if (World.path(q.x, q.z, P.p.x, P.p.z).length) return q; } return null;
  },
  free() { return G.enemies.find(e => !e.isBoss && !e.root.visible) || G.enemies.find(e => !e.isBoss && !e.alive && e.dieT > 2.5); },
  send(boss) {
    const e = boss ? G.bossE : this.free(); if (!e || (boss && e.root.visible)) return false; const q = this.spot(this.prey()); if (!q) return false; const H = HEAT[this.star], on = k => G.enemies.filter(o => o.alive && o.T?.id === k).length;
    if (boss) e.boss = HUNTER5; else e.want = pick(H.mix.filter(k => !FOES[k].max || on(k) < FOES[k].max)) || 'gun'; e.spawn(q.x, q.z, H.lv); e.hunt = e.gen; if (boss) { if (this.bk > 0) e.hp = e.maxHp * this.bk; this.boss = 1; } this.aim(e); return true;
  },
  // 見つけている間は本人を、見失ったら最後に見た場所のまわりを探す
  aim(e) { e.home = this.found ? null : { x: this.last.x, z: this.last.z, r: 12 }; },
  hide(e) { Foes.off(e); e.alive = false; e.root.visible = false; e.home = null; },
  tick(dt) {
    if (Duo.guest) return this.hud(); if (!this.on) { if (this.pts && !Roam.fight && (this.coolT -= dt) < 0) this.pts = 0; return this.hud(); }
    const H = HEAT[this.star], P = this.prey(), out = !inYami(P.p.x), L = this.list(); G.wave = H.lv; Roam.evT = Math.max(Roam.evT, 25);
    const seen = G.enemies.some(e => e.alive && !e.calm && e.see && Duo.dist(e.p) < 46), was = this.found;
    if (P.hp > 0) { if (seen) { this.hid = 0; this.found = true; this.last = { x: P.p.x, z: P.p.z }; this.lose = Math.max(0, this.lose - dt * 1.5); } else if ((this.hid += dt) > 1.2) { this.found = false; this.lose += dt * (out ? 1.5 : 1); } }
    // 見失っている間も、少しずつ探す場所が近づいてくる
    if (this.found !== was) { for (const e of L) { this.aim(e); if (!this.found) e.goto(); } this.lastT = 4; if (!this.found) Radio.say('hide'); } else if (!this.found && (this.lastT -= dt) < 0) { this.lastT = 4; this.last = { x: lerp(this.last.x, P.p.x, .3), z: lerp(this.last.z, P.p.z, .3) }; for (const e of L) this.aim(e); }
    for (const e of L) if (Duo.dist(e.p) > (out ? 70 : 90)) { if (e.isBoss) { this.bk = e.hp / e.maxHp; this.boss = 0; } this.hide(e); }
    if (!out && (this.spT -= dt) < 0) { const boss = this.star === 5 && !this.boss; this.spT = (boss || L.filter(e => !e.isBoss).length < H.cap) && this.send(boss) ? H.gap * rand(.7, 1.2) : .7; }
    if (this.lose >= H.need) { const n = this.star, b = this.bonus; Duo.over('heat', [n, b]); this.end(); this.won(n, b); } this.hud();
  },

  // ---- 終わり ----
  won(n, b) {
    const g = this.pay(n, b); this.till = G.time + 8; Roam.fight = Roam.zT = 0; Hunter.earn(g); Life.log(`手配度${n}から逃げ切った`, g); Life.stat('heat'); if (n === 5) Life.stat('heat5'); Life.gain(8 + n * 8); Buddy.gain(4 + n * 3); G.slow = Math.max(G.slow, .5); G.banner('逃げ切った!!', `賭け金の取り分 +${yen(g)}`); Sound.play('rare', { vol: .6 }); Radio.say('away'); Hunter.save();
  },
  // 追っ手を引きあげ、残った縄張りの一団も落ちつかせる
  end() { for (const e of G.enemies) if (e.alive && !e.job) { if (this.is(e)) this.hide(e); else if (!e.titan && !Duo.guest) { e.calm = true; e.state = 'calm'; e.see = false; e.spot = 0; e.path = []; e.idle = 2; e.home ||= { x: e.p.x, z: e.p.z, r: 9 }; } } this.clear(); },
  clear() { this.star = this.pts = this.lose = this.hid = this.bonus = this.boss = this.bk = 0; this.found = false; },
  // 倒れた。賭け金は消える
  fail() { if (!this.on) return; if (!Duo.guest) this.end(); else { this.clear(); this.out = 1; } this.hud(); G.feed('追っ手に捕まった。賭け金はなし'); },
  // 移動や中断で、追跡そのものがなくなるとき
  reset() { if (this.on && !Duo.guest) for (const e of this.list()) this.hide(e); this.till = 0; this.clear(); this.hud(); },

  // ---- 車 ----
  // 走っている車には当たりにくい
  guard() { return this.on && this.riding ? lerp(.6, .25, clamp(Math.abs((G.rider === Drive ? Drive.car : PalRide.car)?.v || 0) / 18, 0, 1)) : 1; },
  // 追っ手にぶつかると、横へはね飛ばしてひるませる。車も遅くなる
  ram(c) {
    if ((!this.on && !c.two) || Duo.guest || Math.abs(c.v) < 4) return; const [A, B] = c.two ? [.85, 1.5] : [1.3, 2.7]; const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), bx = Math.sin(c.yaw), bz = Math.cos(c.yaw);
    for (const e of G.enemies) { if (!e.alive || e.titan || e.ramT > G.time) continue; const dx = e.p.x - c.x, dz = e.p.z - c.z, a = dx * rx + dz * rz, b = dx * bx + dz * bz; if (Math.abs(a) > A || Math.abs(b) > B) continue; const s = (Math.sign(a) || 1) * (A + .6 - Math.abs(a)); World.move(e.p, rx * s, rz * s, .28, 1.7); e.ramT = G.time + .8; e.hurt = .6; e.shotT = 1.6; e.chg = 0; e.shown = 2; e.burst = 0; if (e.calm) Roam.alert(e.p, 22); c.v *= e.isBoss ? .35 : .75; Sound.play('body', { vol: .9, pos: e.p, ref: 10 }); G.shake(.2); FX.pops.add(e.chestP, POP.star, 1.8, .16, [2.2, 1.9, 1.2]); }
  },

  // ---- 2人のとき ----
  pack() { const b = G.bossE; return this.on ? [this.star, coRnd(this.lose), this.found ? 1 : 0, this.bonus, this.boss === 1 && b.alive && this.is(b) ? coRnd(b.hp / b.maxHp) : 0] : 0; },
  read(d) {
    if (!Array.isArray(d)) { this.out = 0; if (this.on) { this.clear(); Roam.zT = 0; } return; } if (this.out) return; const n = coNum(d[0], 1, 5) | 0, was = this.star; this.star = n; this.bonus = coNum(d[3], 0, HUNTER5PAY); this.bk = coNum(d[4], 0, 1); if (n > was) this.up(); this.lose = coNum(d[1], 0, 60); this.found = !!d[2];
  },
  take(d) { if (!Array.isArray(d)) return; const n = coNum(d[0], 1, 5) | 0, b = coNum(d[1], 0, HUNTER5PAY), was = this.on; this.clear(); if (was && Coop.hm?.near) this.won(n, b); },

  // ---- 表示 ----
  goal() { return this.found ? this.riding ? '追っ手を振り切る' : '見えない所へ逃げる' : inYami(G.player.p.x) ? '見つからずに隠れる' : 'このまま離れる'; },
  hud() {
    let e = this.el; if (!e) { if (!this.on) return; e = this.el = document.createElement('div'); e.id = 'heat'; e.innerHTML = '<p><span>手配度</span><b></b><em class="num"></em></p><s><i></i></s>'; $('hud').append(e); }
    const show = this.on && !Coop.place; if (e.hidden === show) e.hidden = !show; document.body.classList.toggle('wanted', show); const bar = $('bossbar'), k = Duo.guest ? this.bk : this.boss === 1 && G.bossE.alive && this.is(G.bossE) ? G.bossE.hp / G.bossE.maxHp : 0, own = show && k > 0; if (own) { bar.hidden = false; $('bossname').textContent = HUNTER5.name; $('bossfill').style.transform = `scaleX(${clamp(k, 0, 1)})`; } else if (this.own) bar.hidden = true; this.own = own; if (!show) return document.body.classList.remove('wboss');
    e.classList.toggle('lost', !this.found); document.body.classList.toggle('wboss', own); const key = `${this.star} ${this.pay()}`; if (key !== this.key) { this.key = key; const p = e.firstChild; p.children[1].innerHTML = [1, 2, 3, 4, 5].map(i => `<i class="${i <= this.star ? 'f' : ''}">★</i>`).join(''); p.children[2].textContent = yen(this.pay()); }
    e.children[1].firstChild.style.transform = `scaleX(${clamp(this.lose / HEAT[this.star].need, 0, 1)})`;
  },
};
