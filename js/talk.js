// 会話、通信、選んで受ける依頼、名乗りの演出。台詞は story.js にある
const Talk = {
  on: false, p: null, node: null, rot: {}, last: null,
  init() { for (const k in ONCE) $(k).addEventListener('animationend', v => { if (v.animationName === ONCE[k]) $(k).classList.remove('on'); });
    $('talk').onclick = e => { const b = e.target.closest('[data-c]'); if (b) this.pick(+b.dataset.c); else if (e.target.closest('#tskip')) this.skip(); else this.tap(); };
    addEventListener('keydown', e => { if (G.state !== 'talk' || e.repeat) return; const n = /^Digit([1-6])$/.exec(e.code); if (n && this.ready) this.pick(n[1] - 1); else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (document.activeElement?.dataset?.c && e.code !== 'KeyE') return; e.preventDefault(); this.tap(); } else if (e.code === 'Escape') this.skip(); });
    $('offer').onpointerdown = e => { if (e.pointerType !== 'mouse') return; e.stopPropagation(); /* 指のときは G.tap */ const b = e.target.closest('[data-o]'); if (b) Offer.answer(b.dataset.o === '1'); }; addEventListener('keydown', e => { if (G.state !== 'play' || !Offer.cur) return; if (e.code === 'KeyY') Offer.answer(true); if (e.code === 'KeyN') Offer.answer(false); });
  },
  // p: 話す相手、tree: 会話のデータ、o.end: 終わったあとの処理
  open(p, tree, o = {}) {
    if (this.on) return; G.rider?.leave?.(); tree ||= TALK[p.id] || this.passer(p); this.on = true; this.p = p; this.tree = tree; this.o = o; this.k = 0; p.say = false; p.act = 'stop'; p.wait = 6; const P = G.player; P.v.set(0, 0, 0); P.crT = 0; G.gun.ads = 0; const c = CAST[p.id]; $('tname').innerHTML = `<b>${c ? c.name : p.name || p.role}</b><i>${c ? c.org : p.org || Roam.dist?.name || ''}</i>`; $('talk').style.setProperty('--c', c?.col || '#cfc6da'); $('tnote').hidden = true;
    G.go('talk'); Sound.play('swap', { vol: .3 }); Life.stat('talk'); const a = o.node || tree.start.find(q => !q[0] || q[0]())[1]; if (p.id) { Life.s.heard['met_' + p.id] = (Life.s.heard['met_' + p.id] || 0) + 1; Life.check(); Link.on('meet', p.id); } this.hi = Skin.greet(p); this.go(a);
  },
  go(id) {
    const n = this.node = this.tree.nodes[id]; this.id = id; if (!n) return this.end(); if (n.f) Life.set(n.f); let L = n.t; if (n.r) { const k = (this.p.id || '') + id, i = this.rot[k] = ((this.rot[k] ?? (Math.random() * n.r.length | 0)) + 1) % n.r.length; L = n.r[i]; }
    this.lines = L.map(q => typeof q === 'function' ? q() : q).filter(Boolean); if (this.hi) { this.lines.unshift(this.hi); this.hi = null; } this.i = -1; $('tch').innerHTML = ''; this.ready = false; $('tskip').hidden = false; this.line();
    if (n.i && Life.learn(n.i)) this.note(`情報を記録：${INFO[n.i].name}`); n.do?.();
  },
  line() { // 次の台詞へ
    const s = this.lines[++this.i]; if (s === undefined) return this.choices(); const m = /^(n|smile|angry|surprise|sad|shut)\|/.exec(s); this.p.mood = m ? m[1] : 'n'; this.text = m ? s.slice(m[0].length) : s; if (this.p.feel) this.p.mood = this.p.feel(this.p.mood, this.text); this.c = 0; $('ttext').textContent = ''; $('tnext').hidden = true; if (this.p.mood === 'surprise' || this.p.mood === 'angry') this.hop = 1;
  },
  tap() { if (this.ready) return; Sound.ui('uiTap', .9); if (this.c < this.text.length) { this.c = this.text.length; this.show(); } else this.line(); },
  skip() { if (this.ready) return this.end(); this.i = this.lines.length - 1; const s = this.lines[this.i]; this.i--; this.line(); this.c = this.text.length; this.show(); this.choices(); },
  show() { $('ttext').textContent = this.text.slice(0, this.c | 0); if (this.c >= this.text.length) { this.p.say = false; $('tnext').hidden = this.ready; if (this.i >= this.lines.length - 1 && !this.ready) this.choices(); } },
  choices() { if (this.ready) return; this.ready = true; const n = this.node; let all = typeof n.ch === 'function' ? n.ch() : n.ch || [['じゃあな', null]]; if (this.id === 'hub' && this.p.id && this.tree === TALK[this.p.id] && Gift.any().length && all.length < 7) { Gift.nodes(this.tree); all = [...all.slice(0, -1), ['贈り物を渡す', 'gift'], all[all.length - 1]]; } this.ch = all.filter(c => !c[2]?.if || c[2].if()); if (!this.ch.length) this.ch = [['じゃあな', null]]; $('tnext').hidden = $('tskip').hidden = true; $('tch').innerHTML = this.ch.map((c, i) => `<button data-c="${i}" class="${c[2]?.tag === '重要' ? 'key' : ''}" style="--i:${i}">${c[2]?.tag ? `<i>${c[2].tag}</i>` : ''}${c[0]}</button>`).join(''); },
  pick(i) { const c = this.ch?.[i]; if (!c || !this.ready) return; Sound.ui('uiGo'); this.ready = false; const [, next, o] = c, r = o?.do?.(); if (!this.on) return; const to = typeof r === 'string' ? r : next; to ? this.go(to) : this.end(); },
  note(t) { const e = $('tnote'); e.textContent = t; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; Sound.play('coin', { vol: .4 }); },
  end(then) { if (!this.on) return; const p = this.p, o = this.o; this.on = false; p.say = false; p.mood = 'n'; this.p = null; if (p.id && !o.quick) Life.pass(5); Hunter.save(); if (then) { Home.street = true; then(); } else G.play(); o.end?.(); },
  tick(dt) {
    if (!this.on) return; const p = this.p, P = G.player; this.k = Math.min(1, this.k + dt * 2.4); p.face2(Math.atan2(P.p.x - p.p.x, P.p.z - p.p.z), dt, 4); p.gaze(G.camera.position, dt, .8); p.nod = damp(p.nod, this.hop > 0 ? -.12 : 0, 12, dt); this.hop = Math.max(0, (this.hop || 0) - dt * 3); let d = Math.atan2(-(p.p.x - P.p.x), -(p.p.z - P.p.z)) - P.yaw; P.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6); P.pitch = damp(P.pitch, 0, 6, dt);
    if (this.text && this.c < this.text.length) { const a = this.c | 0, w = '。、？！…'.includes(this.text[a - 1]) ? .28 : 1; this.c = Math.min(this.text.length, this.c + dt * 34 * w); p.say = !'。、？！…'.includes(this.text[this.c | 0] || '。'); if ((this.c | 0) !== a) { if ((this.c | 0) % 2 === 0 && p.say) Sound.play('blip', { vol: .13, rate: CAST[p.id]?.v || (p.look.f ? 1.2 : .85) }); this.show(); } }
  },
  // 相手の顔に寄る
  cam(dt) {
    const C = G.camera, p = this.p, P = G.player.p, H = p.headP, a = Math.atan2(P.x - p.p.x, P.z - p.p.z) + .42, near = p.mood !== 'n' && p.id ? 1.12 : 1.32, tall = C.aspect < 1, dir = new V3(Math.sin(a), .05, Math.cos(a)).normalize(), h = World.ray(H, dir, 1.9), L = Math.min(near * (tall ? 1.35 : 1), h ? Math.max(.75, h.t - .2) : 9), to = H.clone().addScaledVector(dir, L), right = new V3(dir.z, 0, -dir.x), at = H.clone().addScaledVector(right, tall ? 0 : .24 * L / 1.3); at.y -= .155 * L / 1.3; const e = 1 - Math.exp(-dt * lerp(4, 7, this.k)); if (this.k < .05 || !this.cp) { this.cp = C.position.clone(); this.cq = C.quaternion.clone(); } this.cp.lerp(to, e); const m = new THREE.Matrix4().lookAt(this.cp, at, UP2); this.cq.slerp(new THREE.Quaternion().setFromRotationMatrix(m), e); C.position.copy(this.cp); C.quaternion.copy(this.cq); C.fov = damp(C.fov, 37, 5, dt); if (this.k > .3) G.body.root.visible = false;
  },
  // 名前のない人の会話を組み立てる
  passer(p) {
    const w = Env.weather, pool = cityOf(G.player.p.x) ? PASSER[['', 'yami', 'kyoku', 'fug'][cityOf(G.player.p.x)]].filter(l => !this.said?.includes(l)) : [...PASSER.any, ...PASSER[Life.phase()], ...PASSER[Life.phase()], ...(PASSER[Roam.dist?.id] || []), ...(w === 'clear' ? [] : [...PASSER[w], ...PASSER[w]]), ...(F('st4') ? PASSER.good : [])].filter(l => !this.said?.includes(l)), t = pick(pool), u = pick((PASSER[Roam.dist?.id] || PASSER.any).filter(l => l !== t)); this.said = [...(this.said || []).slice(-14), t, u];
    if (p.ask && !Roam.job && !Hunter.packed()) { const q = p.ask; return { start: [[null, 'a']], nodes: { a: { t: [q.t], ch: [['引き受ける', 'y', { do: () => { p.ask = null; Roam.order(q.kind, Roam.dist.id, { near: true }); }, tag: '依頼' }], ['いまは無理だ', 'n']] }, y: { t: [q.yes], ch: [['任せろ', null]] }, n: { t: ['sad|そうですか……。ごめんなさい、急に。'], do: () => { p.ask = null; }, ch: [['すまない', null]] } } }; }
    return { start: [[null, 'a']], nodes: { a: { t: [t], ch: [['このあたりのことを聞く', 'b'], ['じゃあ', null]] }, b: { t: [u], ch: [['ありがとう', null]] } } };
  },
};
const UP2 = new V3(0, 1, 0);
// 一度きりの演出。終わるか、別の画面へ移ったら印を外す。残したままだと、街へ戻って画面が表示し直されるたびに同じ演出が再生される
const ONCE = { cutin: 'ci', dist: 'ds', enter: 'ent', banner: 'bn' }, onceOff = () => { for (const k in ONCE) $(k).classList.remove('on'); };
// 無線。優先度の高いものが割りこみ、同じ台詞は続けて流さない
// 物語の人物ではない、無線だけの声。{ 名前, 色 }
const RVOICE = {};
const Radio = {
  q: [], cur: null, t: 0, cd: {}, last: {},
  say(key) { const r = RADIO[key]; if (!r || this.cd[key] > G.time) return; const n = r.length - 3; let i = Math.random() * n | 0; if (n > 1 && i === this.last[key]) i = (i + 1) % n; this.last[key] = i; this.cd[key] = G.time + r[2]; this.push(r[0], r[3 + i], r[1]); },
  push(who, text, pr = 1) { Duo.tell('r', who, text); const m = /^(\w+)\|/.exec(text), o = { who, pr, mood: m ? m[1] : 'n', text: m ? text.slice(m[0].length) : text }; if (this.cur) { if (pr > this.cur.pr) this.q = this.q.filter(q => q.pr >= pr); else { if (pr < 1 || this.q.length > 1) return; this.q.push(o); return; } } this.start(o); },
  start(o) { this.cur = o; if (o.who === 'minato') o.mood = MiWear.feel(o.mood, o.text); this.t = o.life || 1.7 + o.text.length * .085; const c = o.foe ? o : CAST[o.who] || RVOICE[o.who] || { name: 'シグレ', col: '#ff3f68' }, e = $('radio'); e.hidden = false; document.body.classList.add('rad'); e.style.setProperty('--c', c.col); e.classList.toggle('foe', !!o.foe && !o.vip); const has = o.mood === 'angry' && o.who !== 'minato' ? 'n' : o.mood; const pic = () => { if (this.cur === o) $('rimg').src = o.foe ? o.img : o.who === 'shigure' ? Thumb.face(5) : Thumb.img['por_' + o.who + has] || Thumb.img['por_' + o.who + 'n'] || Folk.portrait(o.who); }; G.boot ? setTimeout(pic, 250) : pic(); /* 起動中は、街が見えてから顔を描く */ $('rname').textContent = c.name; $('rtext').textContent = o.text; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (!o.foe) Sound.play('radio', { vol: .35 }); },
  tick(dt) { if (this.cur && (this.t -= dt) < 0) { this.cur = null; const n = this.q.shift(); if (n) this.start(n); else this.clear(1); } },
  clear(keep) { this.q = []; this.cur = null; if (!keep) this.cd = {}; $('radio').hidden = true; document.body.classList.remove('rad'); if (!keep) $('cutin').classList.remove('on'); },
  // 戦いの様子に合わせて話す。街でも、ホームから受けた依頼でも使う
  watch(dt) {
    this.tick(dt); const P = G.player, foes = G.enemies.filter(e => e.alive), hot = foes.some(e => !e.calm && e.see); if (hot && !this.hot) this.say('seen'); this.hot = hot || (this.hot && foes.some(e => !e.calm)); if (P.hp > 0 && P.hp < G.maxHp * .34) this.say('low'); const g = G.gun.cur; if (this.hot && g.left + g.ammo < g.mag * .8) this.say('empty'); if (G.combo > 2 && G.time - G.killAt < .1) this.say('kill3'); const b = G.bossE; if (b.alive && b.boss && !b.flee && b.hp < b.maxHp / 2 && !b.saidH) { b.saidH = 1; if (Roam.job?.story === 'st4') { this.say('sig2'); this.cutin('宵闇のシグレ', Thumb.face(5), '消してやる。街も、お前の名前も。'); } else this.say('bosshalf'); }
  },
  cutin(name, img, line) { if (!G.opt.fxs) return; const e = $('cutin'); e.innerHTML = `<div><img src="${img}" alt=""><b>${name}</b><span>${line}</span></div>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); G.slow = Math.max(G.slow, .55); },
};
// 歩いているときに舞いこむ仕事。受けるか断るかを選ぶ
const Offer = {
  cur: null, t: 0,
  show(j, text) { if (this.cur?.f) return; this.cur = j; this.t = this.T = 14; this.names(); const e = $('offer'); $('otext').innerHTML = `<b>${j.title}</b><span>${text || j.text || j.J.text(j.d.name)}　${yen(j.reward)}</span>`; e.hidden = false; Sound.play('coin', { vol: .5 }); },
  // 仕事のほかのことを聞く。{ title, text, no, yes, sec: 待つ秒数, job: 仕事を受けたら消すか, f(はいか): 答え }。時間切れは「いいえ」と同じ
  ask(q) { if (this.cur?.f) this.end(false); this.cur = q; this.t = this.T = q.sec || 14; const e = $('offer'); $('otext').innerHTML = `<b>${q.title}</b><span>${q.text}</span>`; this.names(q.no, q.yes); e.hidden = false; Sound.play('chime', { vol: .4 }); },
  names(n = '断る', y = '受ける') { const b = $('offer').querySelectorAll('button'); b[0].textContent = n; b[1].textContent = y; }, end(y) { const f = this.cur?.f; this.hide(); f?.(y); },
  answer(y) { const j = this.cur; if (!j) return; Sound.ui(y ? 'uiGo' : 'uiBack'); if (j.f) return this.end(y); this.hide(); if (y) Roam.take(j); else { Radio.push('minato', 'わかりました。ほかの賞金稼ぎに回しますね。', 1); } },
  hide() { this.cur = null; $('offer').hidden = true; },
  tick(dt) { if (!this.cur) return; if ((this.t -= dt) < 0 || (Roam.job && (!this.cur.f || this.cur.job))) return this.end(false); $('ofill').style.transform = `scaleX(${this.t / this.T})`; },
};
