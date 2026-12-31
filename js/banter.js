// 戦闘中の掛け合い：敵も、ミナトも、依頼主も、相棒も、左上の無線の枠で順番に話す。台詞は serifu.js
// ひとこと（bark）はその場の様子に合わせて敵が言う。掛け合い（cv）は、だれかが話し終わるのを待って順に進む
// 2人以上で遊ぶときは、掛け合いを進めるのは親だけ。ひとことは、それぞれの端末で出す
const BANT = { far: 42, gap: [4.2, 7], own: 6, first: [2.4, 4], next: [12, 20], wait: 5 }; // メートルと秒
const NOCLIENT = ['riot', 'raid', 'tower', 'taboo', 'titan', 'cashvan', 'intruder'];
const Banter = {
  cv: null, bye: null, cl: null, clT: 0, t: 0, nb: 0, np: 0, nc: 0, lowT: 0, calmT: 0, hot: false, used: [], said: [], v: new V3(),
  clear() { if (Radio.cur?.foe) Radio.clear(1); this.cv = this.bye = null; this.hot = false; this.lastJ = null; },
  get idle() { return !G.opt.talk || Field.in || Range.on || Hall.on || Base.on || Race.on || Coop.place; },

  // ---- だれが話せるか ----
  // 大型や的は話さない。東街区の人は、戦っているときだけ
  foes() { return G.enemies.filter(e => e.alive && !e.titan && !e.mark && !e.pal && e.root.visible && e.headP && (!e.war || e.tgt)); },
  see(e) {
    const P = e.headP, C = G.camera, v = this.v.copy(P); if (C.position.distanceTo(P) > BANT.far) return false; v.project(C); if (v.z > 1 || Math.abs(v.x) > .9 || v.y > .95 || v.y < -.9) return false;
    return e.T ? !e.veil && !!(e.vis || e.shown > 0) : World.los(C.position, P);
  },
  get vip() { const j = Roam.on && Roam.job; return j && ['escort', 'rescue'].includes(j.kind) && j.stage === 'on' && !j.ok && j.p?.headP && !j.p.off ? j.p : null; },
  mate() { return Buddy.live && Buddy.cur; },
  // 依頼主。依頼書の題と場所から決まるので、続きから始めても、友達の端末でも同じ人になる
  client(j) {
    if (!j) return null; const id = j.bk?.id || j.id; let k; if (!j.kind) { if (!j.reward || j.type === 'endless') return null; k = CLIENTOF[id] || 'gonzo'; }
    else { if (NOCLIENT.includes(j.kind) || j.J?.street || j.tale || j.saga || j.story) return null; const w = !['escort', 'rescue'].includes(j.kind) && j.who; const L = CLIENTAT[areaAt(j.x0 ?? j.x, j.z0 ?? j.z)?.id] || CLIENTAT[j.d?.id]; let h = 0; for (const c of j.title || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; k = CLIENTS[w] ? w : CLIENTOF[id] || (j.J?.tab === 'dire' || !L ? 'gonzo' : L[h % L.length]); }
    return k === Buddy.cur || k === j.p?.id ? 'gonzo' : k;
  },

  // ---- 左上の枠 ----
  // 話す人の顔。同じ人は一度だけ描く。撃ち合いの最中は画面が引っかからないように、同じ種類の描いてある顔で代える
  pic(e, make = !this.hot) {
    if (!e.T || e.war) {
      if (!e.war && CAST[e.id]) return Folk.portrait(e.id); if (!e.war && e.vipJ !== Roam.job) { e.vipJ = Roam.job; e.vipN = this.vn = (this.vn || 0) + 1; }
      const k = e.war ? 'por_' + e.key : 'por_vip' + e.vipN, I = Thumb.img, C = Folk.cast; if (I[k]) return I[k]; C.tmp_ = e; try { I[k] = (e.war && e.nb ? this.shotW(e) : Folk.portrait('tmp_')) || ''; } finally { delete C.tmp_; delete I.por_tmp_n; } return I[k];
    }
    const b = e.nb; if (!b) return Thumb.face(e.boss ? e.boss.geo : e.T.geo ?? e.base ?? 0); const L = FBod.T[b.v], i = L.indexOf(b.L.n), has = q => Thumb.img[`fp${b.v}_${q}`], o = make || has(i) ? -1 : L.findIndex((_, q) => has(q)); return this.shot(b.v, o < 0 ? i : o);
  },
  shot(v, i) {
    const k = `fp${v}_${i}`; if (Thumb.img[k]) return Thumb.img[k]; const S = Thumb.stage(), e = Thumb.model2 ||= new Enemy(0, G.bossE.mesh.material); S.children[0].intensity = 2.5; S.children[1].intensity = 1.9; FBod.stand(e, v, i); e.yaw = .34; e.pose(); S.add(e.root); const { x, y } = e.headP;
    return Thumb.img[k] = Thumb.shoot(180, 180, a => { const c = new THREE.PerspectiveCamera(24, a, .05, 600); c.position.set(x, y + .06, 1.26); c.lookAt(x, y + .005, 0); Post.render(G.R, S, c); });
  },
  // 東街区の人。銃を下ろして立った姿で描き、元の様子に戻す
  shotW(u) {
    const K = ['yaw', 'y0', 'walk', 'post', 'mood', 'turn', 'nod', 'reach', 'crouch', 'aim', 'aimP', 'hurt', 'kick'], was = K.map(k => u[k]), at = u.p.clone(), par = u.root.parent, vis = u.root.visible, arm = u.armed, S = Thumb.stage(); S.children[0].intensity = 2.5; S.children[1].intensity = 1.9; for (const k of K) if (typeof u[k] === 'number') u[k] = 0; u.yaw = .34; u.p.set(0, 0, 0); u.root.visible = true; u.look0(0); u.pose(0); S.add(u.root); const { x, y } = u.headP;
    try { return Thumb.shoot(180, 180, a => { const c = new THREE.PerspectiveCamera(24, a, .05, 600); c.position.set(x, y + .06, 1.26); c.lookAt(x, y + .005, 0); Post.render(G.R, S, c); }); } finally { par ? par.add(u.root) : S.remove(u.root); K.forEach((k, i) => { u[k] = was[i]; }); u.p.copy(at); u.root.visible = vis; u.armed = arm; u.pose(0); }
  },
  // 枠に出せるか。pr が高ければ割りこめる
  free(pr) { return Radio.cur ? pr > Radio.cur.pr : !Radio.q.length; },
  // 枠に出す。pr: 0 ひとこと、.5 急ぎのひとこと、2 掛け合い、2.5 名前のある相手の最後の台詞
  put(e, text, pr = 0) {
    if (!this.free(pr)) return null; const T = e.T, o = { who: '@', foe: e, vip: !T, pr, mood: 'n', text, name: this.name(e), col: !T ? '#5fd8ea' : e.war ? WFAC[e.fac].col : '#ff3f68', img: this.pic(e), life: (pr < 1 ? 1.2 : 1.7) + text.length * .085, n: 0, t: 0, len: Math.min(9, 2 + text.length * .35 | 0), rate: T ? (e.boss ? .62 : T.scale > 1 ? .66 : .74 + ((G.enemies.indexOf(e) * 7 + 70) % 10) * .032) : 1.22 };
    Radio.q = Radio.q.filter(q => q.pr >= pr); Radio.start(o); e.bkT = G.time + BANT.own; return o;
  },
  // 話し声の音
  voice(dt) { const o = Radio.cur; if (!o?.foe) return; o.t += dt; if (o.n < o.len && o.t > o.n * .075) { o.n++; Sound.play('blip', { vol: .42, rate: o.rate * rand(.92, 1.08), pos: o.foe.headP, ref: 7 }); } },
  // 束から、最近言っていない台詞を選ぶ
  line(L) { const ok = L.filter(s => !this.said.includes(s) && !(/ひとりで来た/.test(s) && (this.mate() || Duo.out || Coop.here.length))), s = pick(ok.length ? ok : L); this.said.push(s); if (this.said.length > 26) this.said.shift(); return s; },
  // 名前のある相手は、決まった台詞だけを話す。ひとこと。pr 1 は急ぎ（手榴弾など）で、間をつめて割りこむ
  bark(e, key, pr = 0) {
    const T = G.time, L = BARK[key] || BARKT[key]; if (!e || !L || this.named(e) || T < (pr ? this.np : this.nb) || (this.cv && !pr) || this.cv?.sp === e || (e.bkT > T && key !== 'die') || !this.free(pr / 2)) return false; if (!this.see(e)) return false;
    this.nb = T + rand(...BANT.gap); this.np = T + 1.1; this.put(e, this.line(L), pr / 2); return true;
  },
  // 見えている敵からひとり。近い人ほど選ばれやすい
  some(L, not) { const P = G.player.p, S = L.filter(e => e !== not && !this.named(e) && !(e.bkT > G.time) && this.see(e)); if (!S.length) return null; return S.sort((a, b) => Math.hypot(a.p.x - P.x, a.p.z - P.z) - Math.hypot(b.p.x - P.x, b.p.z - P.z))[Math.random() * Math.min(3, S.length) | 0]; },

  // ---- 掛け合い ----
  // 出る人がそろうときだけ始める
  begin(L, o = {}) {
    const W = { ...o.who }, F = this.foes().filter(e => !e.calm); for (const [r] of L) {
      if (W[r]) continue; if (r === 'f') W.f = this.some(F); if (r === 'g') W.g = this.some(F, W.f); if (r === 'v') W.v = this.vip; if (r === 'b') W.b = this.mate(); if (r === 'c') W.c = this.cl; if (r === 'm') W.m = 'minato'; if (!W[r]) return false;
    }
    this.cv = { L, W, boss: !!o.who?.f, i: 0, w: o.delay || 0, late: 0 }; return true;
  },
  // 無線で話す。親なら、友達にも届く
  radio(who, text) { const c = Duo.cast; Duo.cast = Duo.host && Roam.job ? 1 : 0; this.mine = 1; try { Radio.push(who, text, 2); } finally { Duo.cast = c; this.mine = 0; } return Radio.cur; },
  speak(e, text) { const s = text.replace(/^\w+\|/, ''), o = this.put(e, s, 2); if (o) this.tell(e, s); return o; },
  tell(e, s) { if (Duo.host) Duo.send('bn', ['s', String(e.T ? G.enemies.indexOf(e) : -1), s]); },
  name(e) { return e.T ? e.boss ? e.boss.name : e.T.name === '敵' ? '一味の構成員' : e.T.name : CAST[e.id]?.name || e.name || '依頼人'; },
  // 友達の端末から届いた、敵や守っている人の台詞
  hear(i, text) { if (!text || this.idle || G.state !== 'play') return; const e = i < 0 ? Roam.job?.p : G.enemies[i | 0]; if (e?.headP && (i < 0 || e.T)) this.put(e, text, 2.5); },
  step(dt) {
    const c = this.cv; if (!c) return; if (c.hold) { if (Radio.cur && Radio.cur !== c.hold) return this.stop(); /* ほかの無線に割りこまれた */ if (Radio.cur) return; c.hold = null; c.w = .05; }
    if ((c.w -= dt) > 0) return; const q = c.L[c.i]; if (!q) return this.stop(); const [r, s] = q, who = c.W[r]; c.sp = null; if (Radio.cur || Radio.q.length) { if ((c.late += dt) > (c.boss ? 10 : BANT.wait)) this.stop(); return; }
    if (r === 'f' || r === 'g' || r === 'v') { if ((who.T && !who.alive) || who.off) return this.stop(); if (!this.see(who)) { if ((c.late += dt) > 2.5) this.stop(); return; } c.sp = who; c.hold = this.speak(who, s); }
    else { const text = s === '*' ? MATEBIG[who] && this.line(MATEBIG[who]) : s; if (!text) return this.stop(); c.hold = this.radio(who, text); } c.i++; c.late = 0;
  },
  stop() { this.cv = null; this.nc = Math.max(this.nc, G.time + rand(...BANT.next)); this.nb = Math.max(this.nb, G.time + .8); },
  // 場面に合う束から、まだ使っていない掛け合いを選ぶ
  chat(big) {
    const j = Roam.on ? Roam.job : G.mission, k = j?.stage === 'on' || !Roam.on ? { boss: 'bounty', dread: 'bounty', intruder: 'bounty' }[j.kind || j.type] || j.kind || j.type : Heat.on ? 'heat' : '', B = this.mate(), L = [], add = (S, w) => { for (const c of S || []) L.push([c, w * rand(.4, 1)]); };
    if (big) { if (k === 'titan') add(TALKS.titan, 1); add(TALKB[B]?.filter(c => c.every(q => q[0] === 'b' || q[0] === 'm')), .8); }
    else if (Fz.key === 'f_war') { add(TALKS.war, 1); add(TALKS.foes, .7); }
    else { if (!['any', 'foes', 'last', 'low', 'war', 'titan'].includes(k)) add(TALKS[k], 1.1); if (this.cl && (Roam.on ? j?.stage === 'on' : 1)) add(CLIENTS[this.cl].chat, 1.5); add(TALKB[B], 1.1); add(TALKS.any, .9); add(TALKS.foes, .85); }
    const alone = !B && !Duo.out && !Coop.here.length; for (const [c] of L.filter(([c]) => !this.used.includes(c) && (alone || !/ひとりだぞ|耳がふたつ/.test(c[0][1]))).sort((a, b) => b[1] - a[1])) if (this.begin(c)) { this.used.push(c); if (this.used.length > 45) this.used.shift(); return true; }
    if (this.used.length > 12) this.used.splice(0, 6); return false;
  },

  // ---- 毎フレーム ----
  tick(dt) {
    if (G.state !== 'play' && G.state !== 'dying' || this.idle) { if (this.cv || Radio.cur?.foe) this.clear(); return; } this.voice(dt); if (!Duo.guest) this.step(dt); if ((this.t -= dt) > 0) return; this.t = .15; this.scan();
  },
  // 変わったことを探す。敵の体は使い回すので、出てきた回の番号で見分ける
  scan() {
    const T = G.time, P = G.player, j = Roam.on ? Roam.job : G.mission; if (this.nb > T + 60) this.nb = this.np = this.nc = this.lowT = this.calmT = 0;
    const cl = this.client(j); if (cl !== this.cl) { if (cl || T > this.clT) { this.cl = cl; if (cl && !this.hot) for (const m of Lite.on ? ['n'] : ['n', 'smile']) Folk.portrait(cl, m); /* 戦いの最中に描くと引っかかるので、先に顔を描いておく */ } } else if (cl) this.clT = T + 15;
    const L = this.foes(), F = L.filter(e => !e.calm), live = F.some(e => e.see || e.spot > 0), big = Titan.now?.alive; let dead = null;
    // 撃ち合いになる前に、出てきた人の顔を1人ずつ描いておく
    if (!this.hot && !live && (this.pt = (this.pt || 0) - 1) < 0) { this.pt = 2; const v = this.vip, e = v && v.vipJ !== j ? v : L.find(e => e.pd !== e.gen); if (e) { e.pd = e.gen; this.pic(e, true); } }
    for (const e of G.enemies) {
      if (e.titan || e.mark || !e.T) continue; const q = e.bq ||= {}, fresh = q.gen !== e.gen; if (fresh) Object.assign(q, { gen: e.gen, hp: e.hp, calm: e.calm, shp: e.shp, al: e.alive, op: 0, hf: 0, late: e.alive && !e.calm && this.hot && !e.boss ? T + 7 : 0 });
      if (q.al && !e.alive) { q.al = false; if (e.root.visible && (e.dieT || 0) < 1.2) { dead = e; if (!this.named(e) && Math.random() < .3) this.cry(e); } continue; } if (!e.alive) continue; q.al = true;
      if (q.calm && !e.calm) { q.calm = false; if (Math.random() < .75) this.bark(e, 'spot', 1); } q.calm = e.calm;
      if (q.shp > 0 && !(e.shp > 0)) this.bark(e, 'shield', 1); q.shp = e.shp;
      if (e.hp < q.hp - (e.maxHp || 100) * .2) { if (Math.random() < .3) this.bark(e, 'hurt'); q.hp = e.hp; } if (q.late > T && Math.random() < .12 && this.see(e)) { q.late = 0; this.bark(e, 'more'); }
      const B = this.named(e); if (B && !e.calm && !Duo.guest) { if (!q.op && Math.hypot(e.p.x - P.p.x, e.p.z - P.p.z) < 45) { q.op = T; this.meet(e, B); } else if (q.op && !q.hf && e.hp < e.maxHp / 2 && Roam.job?.story !== 'st4') { q.hf = 1; if (!this.cv) this.begin([['f', B.half]], { who: { f: e }, delay: .3 }); } }
    }
    if (this.bye && T > this.bye.t + 3) { this.radio('minato', this.bye.s); this.bye = null; }
    // 掛け合い
    if (live && !this.hot) this.nc = Math.max(this.nc, T + rand(...BANT.first)); this.hot = live || (this.hot && F.length > 0); if (big && !this.cv && this.nc < T - 40) this.nc = T + rand(7, 11);
    if (!this.cv && !Duo.guest && P.hp > 0) {
      const lone = F.length === 1 && !F[0].boss && !F[0].flee && !big && (Roam.on ? j?.stage === 'on' && j.left <= 0 && ['sweep', 'rush', 'riot'].includes(j.kind) : ['kill', 'rush'].includes(j?.type) && G.leftN === 1);
      if (this.hot && P.hp < G.maxHp * .34 && T > this.lowT) { this.lowT = T + 40; const c = this.cl && Math.random() < .5 ? [['c', CLIENTS[this.cl].low]] : pick(TALKS.low); this.begin(c, { delay: .4 }); }
      else if (lone && this.lastJ !== j && this.begin(pick(TALKS.last), { delay: .4 })) this.lastJ = j;
      else if ((this.hot || big) && T > this.nc && !this.chat(big)) this.nc = T + 2.5;
    }
    // ひとこと
    if (dead && F.length && Math.random() < .5) { const e = this.some(F, dead); if (e) this.bark(e, F.length === 1 && Math.random() < .5 ? 'last' : G.combo > 2 ? 'fear' : 'fallen', 1); }
    const nd = G.nades.find(n => !n.foe && !n.hot && n.t < 1.6 && !n.bk && F.some(e => e.headP.distanceTo(n.p) < 7)); if (nd) { nd.bk = 1; this.bark(F.filter(e => e.headP.distanceTo(nd.p) < 7)[0], 'nade', 1); }
    if (this.hot) { if (T > this.nb) this.chatter(F, P); } else if (T > this.calmT && T > this.nb) { const e = this.some(L.filter(e => e.calm && !e.war)); this.calmT = T + (e ? rand(8, 14) : 1.5); if (e) this.bark(e, 'calm'); }
  },
  chatter(F, P) {
    const e = this.some(F); if (!e) return; const r = Math.random(), k = e.T.id; if (e.flee) return this.bark(e, 'flee'); if (P.hp <= 0) return;
    const key = P.hp < G.maxHp * .34 && r < .6 ? 'low' : P.hurtT < .8 && r < .6 ? 'hit' : G.gun.reloading > 0 && r < .7 ? 'reload' : !F.some(q => q.see) ? 'lost' : this.mate() && r < .12 ? 'allyhit' : BARKT[k] && Math.random() < .6 ? k : 'shoot'; this.bark(e, key);
  },
  // ---- 名前のある相手 ----
  named(e) { return e.boss && !e.flee ? BOSSTALK[e.boss.name] : null; },
  meet(e, B) { this.cv = null; this.begin([['f', B.open], ['m', B.mi]], { who: { f: e }, delay: 2.4 }); },
  cry(e) { if (this.free(.5) && this.see(e)) this.put(e, this.line(BARK.die), .5); },
  // 倒れたとき
  fell(e, B) { this.cv = null; if (this.put(e, B.end, 3.5)) this.tell(e, B.end); this.np = this.nb = G.time + 4; this.bye = !Duo.guest && B.mi2 ? { s: B.mi2, t: G.time } : null; },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  // 掛け合いの途中は、急ぎでない無線をはさまない
  wrap(Radio, 'push', (g, who, text, pr = 1) => Banter.cv && !Banter.mine && pr < 2 ? undefined : g(who, text, pr));
  // 同じ枠を使うので、撃ち合いの間は、ミナトのお決まりの合いの手と敵の声を交互にする。体力や目標の知らせは止めない
  wrap(Radio, 'say', (g, k) => { if (['seen', 'more', 'kill3', 'head'].includes(k) && !Banter.idle && G.state === 'play' && Banter.foes().length) { if (Banter.own1) return; if (Radio.cur || Radio.q.length) return; Banter.own1 = 1; } g(k); });
  wrap(Radio, 'start', (g, o) => { g(o); if (o.foe) Banter.own1 = 0; if (o.who === Banter.cl && o.who !== Buddy.cur && o.who !== 'minato') $('rname').textContent += '　依頼主'; });
  // 終わったら、依頼主からもひとこと
  wrap(Minato, 'won', (g, j) => { const y = Banter.bye; Banter.bye = null; if (y && G.time < y.t + 3) { Minato.run = Math.max(0, Minato.run) + 1; Radio.push('minato', y.s, 2); } else g(j); if (!G.opt.talk) return; const k = Banter.client(j); if (k) { Banter.cl = k; Banter.clT = G.time + 15; Radio.push(k, Banter.line(CLIENTS[k].win), 2); } });
  wrap(Enemy.prototype, 'kill', function (g, ...a) { g(...a); const B = !this.titan && !this.war && !Banter.idle && G.state === 'play' && Banter.named(this); if (B) Banter.fell(this, B); });
// 敵の顔は、ホームにいる間などに少しずつ描いておく
  wrap(Foes, 'warm', g => { if (g()) return true; if (!FBod.on || !FBod.ready || !G.opt.talk) return false; const lv = Life.level(), Q = Banter.pq ||= Object.keys(FBODY).filter(v => !(Object.values(FOES).find(t => t.geo === +v)?.req > lv)).flatMap(v => FBODY[v].map((_, i) => [+v, i])); while (Q.length) { const [v, i] = Q.shift(); if (Thumb.img[`fp${v}_${i}`]) continue; Banter.shot(v, i); return true; } return false; });
}
