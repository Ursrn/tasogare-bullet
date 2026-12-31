// 戦闘中の掛け合い：敵は頭の上のふきだし、ミナトと依頼主と相棒は無線で話す。台詞は serifu.js
// ひとこと（bark）はその場の様子に合わせて敵が言う。掛け合い（cv）は、だれかが話し終わるのを待って順に進む
// 2人以上で遊ぶときは、掛け合いを進めるのは親だけ。ひとことは、それぞれの端末で出す
const BANT = { far: 42, gap: [2.3, 4], own: 6, first: [2.4, 4], next: [12, 20], wait: 5 }; // メートルと秒
const NOCLIENT = ['riot', 'raid', 'tower', 'taboo', 'titan', 'cashvan', 'intruder'];
const Banter = {
  a: [], cv: null, bye: null, cl: null, clT: 0, t: 0, nb: 0, np: 0, nc: 0, lowT: 0, calmT: 0, hot: false, used: [], said: [], v: new V3(), rad: null,
  init() { for (let i = 0; i < 3; i++) { const el = document.createElement('div'); el.innerHTML = '<p><b></b><span></span></p>'; $('barks').append(el); this.a.push({ el, p: el.firstChild, b: el.querySelector('b'), s: el.querySelector('span'), t: 9, life: 0, who: null, w: 0, h: 0 }); } },
  clear() { for (const o of this.a) this.off(o); this.cv = this.bye = null; this.hot = false; this.lastJ = null; },
  off(o) { o.t = 9; o.life = 0; o.who = null; o.el.style.visibility = 'hidden'; },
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

  // ---- ふきだし ----
  put(e, text, cls = '', name = '') {
    let o = this.a.find(o => o.who === e) || this.a.find(o => !o.who) || this.a.reduce((a, b) => b.t / b.life > a.t / a.life ? b : a); Object.assign(o, { who: e, gen: e.gen, t: 0, life: 1.15 + text.length * .085, n: 0, seen: 0 });
    o.b.textContent = name; o.s.textContent = text; o.el.className = cls; void o.p.offsetWidth; o.el.classList.add('on'); o.w = o.p.offsetWidth; o.h = o.p.offsetHeight; o.len = Math.min(9, 2 + text.length * .35 | 0); o.rate = e.T ? (e.boss ? .62 : e.T.scale > 1 ? .66 : .74 + ((G.enemies.indexOf(e) * 7) % 10) * .032) : 1.22; e.bkT = G.time + BANT.own; return o.life;
  },
  // 話している人の頭の上へ動かす。ほかのふきだし、無線の枠、照準には重ねない。置けないときは出さない
  draw(dt) {
    const C = G.camera, W = G.W, H = G.H, rad = this.rad, up = [];
    for (const o of [...this.a].sort((a, b) => a.t - b.t)) {
      if (!o.who) continue; const e = o.who; o.t += dt; if (o.t > o.life || (e.gen !== o.gen) || !e.root.visible) { this.off(o); continue; }
      if (o.n < o.len && o.t > o.n * .075) { o.n++; Sound.play('blip', { vol: .42, rate: o.rate * rand(.92, 1.08), pos: e.headP, ref: 7 }); }
      const l = C.position.distanceTo(e.headP), v = this.v.copy(e.headP); v.y += e.T ? .34 + l * .012 : .3; v.project(C); if (v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.3) { o.el.style.visibility = 'hidden'; continue; }
      const k = clamp(1.12 - l / 90, .84, 1), w = o.w * k / 2, h = o.h * k + 10, X = (v.x + 1) / 2 * W; let x = clamp(X, w + 8, W - w - 8), y = Math.max((1 - v.y) / 2 * H - 15, h + 8), hit = null;
      if (Math.abs(x - W / 2) < w + 20 && y > H / 2 - 24 && y - h < H / 2 + 24) y = H / 2 - 24; // 照準は隠さない
      for (let i = 0; i < 5; i++) { hit = rad && x - w < rad.right + 4 && x + w > rad.left - 4 && y - h < rad.bottom + 4 && y > rad.top ? rad : up.find(q => Math.abs(q.x - x) < q.w + w + 4 && y > q.y - q.h && y - h < q.y); if (!hit) break; if (hit === rad) x = rad.right + 6 + w; else y = hit.y - hit.h - 3; } if (hit || y - h < 4 || x + w > W - 4) { o.el.style.visibility = 'hidden'; continue; }
      up.push({ x, y, w, h }); const S = o.el.style; S.visibility = 'visible'; S.opacity = o.t > o.life - .18 ? Math.max(0, (o.life - o.t) / .18).toFixed(2) : 1; S.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`; S.setProperty('--t', clamp((X - x) / k, -w / k + 16, w / k - 16).toFixed(1) + 'px');
    }
  },
  // 束から、最近言っていない台詞を選ぶ
  line(L) { const ok = L.filter(s => !this.said.includes(s) && !(/ひとりで来た/.test(s) && (this.mate() || Duo.out || Coop.here.length))), s = pick(ok.length ? ok : L); this.said.push(s); if (this.said.length > 26) this.said.shift(); return s; },
  // 名前のある相手は、決まった台詞だけを話す。ひとこと。pr 1 は急ぎ（手榴弾など）で、間をつめて割りこむ
  bark(e, key, pr = 0) {
    const T = G.time, L = BARK[key] || BARKT[key]; if (!e || !L || this.named(e) || T < (pr ? this.np : this.nb) || (this.cv && !pr) || this.cv?.sp === e || (e.bkT > T && key !== 'die')) return false; if (!this.see(e)) return false;
    this.nb = T + rand(...BANT.gap); this.np = T + 1.1; const c = ['nade', 'fallen', 'fear', 'spot', 'shield'].includes(key) ? 'sh' : ''; this.put(e, this.line(L), e.boss ? 'bs' : c); return true;
  },
  // 見えている敵からひとり。近い人ほど選ばれやすい
  some(L, not) { const P = G.player.p, S = L.filter(e => e !== not && !this.named(e) && !(e.bkT > G.time) && this.see(e)); if (!S.length) return null; return S.sort((a, b) => Math.hypot(a.p.x - P.x, a.p.z - P.z) - Math.hypot(b.p.x - P.x, b.p.z - P.z))[Math.random() * Math.min(3, S.length) | 0]; },

  // ---- 掛け合い ----
  // 出る人がそろうときだけ始める
  begin(L, o = {}) {
    const W = { ...o.who }, F = this.foes().filter(e => !e.calm); for (const [r] of L) {
      if (W[r]) continue; if (r === 'f') W.f = this.some(F); if (r === 'g') W.g = this.some(F, W.f); if (r === 'v') W.v = this.vip; if (r === 'b') W.b = this.mate(); if (r === 'c') W.c = this.cl; if (r === 'm') W.m = 'minato'; if (!W[r]) return false;
    }
    this.cv = { L, W, i: 0, w: o.delay || 0, late: 0 }; return true;
  },
  // 無線で話す。親なら、友達にも届く
  radio(who, text) { const c = Duo.cast; Duo.cast = Duo.host && Roam.job ? 1 : 0; this.mine = 1; try { Radio.push(who, text, 2); } finally { Duo.cast = c; this.mine = 0; } return Radio.cur; },
  speak(e, text, name) { const s = text.replace(/^\w+\|/, ''), i = e.T ? G.enemies.indexOf(e) : -1; if (Duo.host) Duo.send('bn', ['s', String(i), s]); return this.put(e, s, e.T ? e.boss ? 'bs' : '' : 'vp', name ?? this.name(e)); },
  name(e) { return e.T ? e.boss && !e.flee ? e.boss.name : '' : CAST[e.id]?.name || e.name || '依頼人'; },
  // 友達の端末から届いた、敵や守っている人の台詞
  hear(i, text) { if (!text || this.idle || G.state !== 'play') return; const e = i < 0 ? Roam.job?.p : G.enemies[i | 0]; if (e?.headP && e.root.visible && this.see(e)) this.put(e, text, e.T ? e.boss ? 'bs' : '' : 'vp', this.name(e)); },
  step(dt) {
    const c = this.cv; if (!c) return; if (c.hold) { if (Radio.cur && Radio.cur !== c.hold) return this.stop(); /* ほかの無線に割りこまれた */ if (Radio.cur && Radio.t > ('fgv'.includes(c.L[c.i]?.[0] || '-') ? 1 : .35)) return; /* 敵は、無線が消える前に言い返す */ c.hold = null; c.w = .1; }
    if ((c.w -= dt) > 0) return; const q = c.L[c.i]; if (!q) return this.stop(); const [r, s] = q, who = c.W[r]; c.sp = null;
    if (r === 'f' || r === 'g' || r === 'v') { if ((who.T && !who.alive) || who.off) return this.stop(); if (!this.see(who)) { if ((c.late += dt) > 2.5) this.stop(); return; } c.sp = who; c.w = this.speak(who, s) * .9 + .15; }
    else { if (Radio.cur || Radio.q.length) { if ((c.late += dt) > BANT.wait) this.stop(); return; } const text = s === '*' ? MATEBIG[who] && this.line(MATEBIG[who]) : s; if (!text) return this.stop(); c.hold = this.radio(who, text); } c.i++; c.late = 0;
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
    if (G.state !== 'play' && G.state !== 'dying' || this.idle) { if (this.cv || this.a.some(o => o.who)) this.clear(); return; } this.draw(dt); if (!Duo.guest) this.step(dt); if ((this.t -= dt) > 0) return; this.t = .15; this.scan();
  },
  // 変わったことを探す。敵の体は使い回すので、出てきた回の番号で見分ける
  scan() {
    const r = Radio.cur && !$('radio').hidden && $('radio').getBoundingClientRect(); this.rad = r && (G.rot ? { left: r.top, right: r.bottom, top: innerWidth - r.right, bottom: innerWidth - r.left } : r);
    const T = G.time, P = G.player, j = Roam.on ? Roam.job : G.mission; if (this.nb > T + 60) this.nb = this.np = this.nc = this.lowT = this.calmT = 0;
    const cl = this.client(j); if (cl !== this.cl) { if (cl || T > this.clT) { this.cl = cl; if (cl && !this.hot) for (const m of Lite.on ? ['n'] : ['n', 'smile']) Folk.portrait(cl, m); /* 戦いの最中に描くと引っかかるので、先に顔を描いておく */ } } else if (cl) this.clT = T + 15;
    const L = this.foes(), F = L.filter(e => !e.calm), live = F.some(e => e.see || e.spot > 0), big = Titan.now?.alive; let dead = null;
    for (const e of G.enemies) {
      if (e.titan || e.mark || !e.T) continue; const q = e.bq ||= {}, fresh = q.gen !== e.gen; if (fresh) Object.assign(q, { gen: e.gen, hp: e.hp, calm: e.calm, shp: e.shp, al: e.alive, op: 0, hf: 0, late: e.alive && !e.calm && this.hot && !e.boss ? T + 7 : 0 });
      if (q.al && !e.alive) { q.al = false; if (e.root.visible && (e.dieT || 0) < 1.2) { dead = e; if (!this.named(e) && Math.random() < .3) this.cry(e); } continue; } if (!e.alive) continue; q.al = true;
      if (q.calm && !e.calm) { q.calm = false; if (Math.random() < .75) this.bark(e, 'spot', 1); } q.calm = e.calm;
      if (q.shp > 0 && !(e.shp > 0)) this.bark(e, 'shield', 1); q.shp = e.shp;
      if (e.hp < q.hp - (e.maxHp || 100) * .2) { if (Math.random() < .3) this.bark(e, 'hurt'); q.hp = e.hp; } if (q.late > T && Math.random() < .12 && this.see(e)) { q.late = 0; this.bark(e, 'more'); }
      const B = this.named(e); if (B && !e.calm && !Duo.guest) { if (!q.op && Math.hypot(e.p.x - P.p.x, e.p.z - P.p.z) < 45) { q.op = T; this.meet(e, B); } else if (q.op && !q.hf && e.hp < e.maxHp / 2 && Roam.job?.story !== 'st4') { q.hf = 1; if (!this.cv) this.begin([['f', B.half]], { who: { f: e }, delay: .3 }); } }
    }
    if (this.bye && T > this.bye.t + 3) { if (!Radio.cur) this.radio('minato', this.bye.s); this.bye = null; }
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
  cry(e) { if (this.see(e)) this.put(e, this.line(BARK.die)); },
// 倒れたとき。仕事が終わると体はすぐ片づけられるので、台詞はその場所に残す
  fell(e, B) { this.cv = null; const o = this.put({ T: e.T, boss: e.boss, gen: e.gen, headP: e.headP.clone(), root: { visible: true } }, B.end, 'bs', e.boss.name); this.np = this.nb = G.time + o; this.bye = !Duo.guest && B.mi2 ? { s: B.mi2, t: G.time } : null; },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  // 掛け合いの途中は、急ぎでない無線をはさまない
  wrap(Radio, 'push', (g, who, text, pr = 1) => Banter.cv && !Banter.mine && pr < 2 ? undefined : g(who, text, pr));
  wrap(Radio, 'start', (g, o) => { g(o); if (o.who === Banter.cl && o.who !== Buddy.cur && o.who !== 'minato') $('rname').textContent += '　依頼主'; });
  // 終わったら、依頼主からもひとこと
  wrap(Minato, 'won', (g, j) => { const y = Banter.bye; Banter.bye = null; if (y && G.time < y.t + 3) { Minato.run = Math.max(0, Minato.run) + 1; Radio.push('minato', y.s, 2); } else g(j); if (!G.opt.talk) return; const k = Banter.client(j); if (k) { Banter.cl = k; Banter.clT = G.time + 15; Radio.push(k, Banter.line(CLIENTS[k].win), 2); } });
  wrap(Enemy.prototype, 'kill', function (g, ...a) { g(...a); const B = !this.titan && !this.war && !Banter.idle && G.state === 'play' && Banter.named(this); if (B) Banter.fell(this, B); });
  wrap(Hunter, 'load', g => { g(); if (!Banter.a.length) Banter.init(); });
}
