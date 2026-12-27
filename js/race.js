// バイクレース：いつもの街の道を、光る門を順にくぐって走る。ひとりなら自分の最速が影になって並び、友達となら3人までで競う
// 運転は Drive のまま。競走中は車と歩行者を消し、バイクどうしはぶつからない。仕事や追っ手がいる間は始められない
// 友達とは、同じ合図で数えはじめ、進み具合と記録だけを送りあう（'rc'）。時間は各自の端末で計る
// P: 曲がり角を順に。最初の点がスタートとゴールの線。medal: 金、銀、銅の秒数
const RACES = [
  { id: 'ring', name: '黄昏環状', en: 'TASOGARE RING', text: '街の真ん中をぐるりと回る、まっすぐの多い道。はじめての一本に。', col: '#ff9a3a', laps: 2, medal: [54, 62, 78], P: [[-20, -62], [80, -62], [80, 86], [-78, 86], [-78, -62]] },
  { id: 'alley', name: '九つ角', en: 'NINE CORNERS', text: '角を九つ。アクセルより、ブレーキの上手な人が勝つ。', col: '#ff4f7a', laps: 1, medal: [47, 55, 70], P: [[40, -62], [80, -62], [80, 25.25], [148, 25.25], [148, 86], [5.25, 86], [5.25, 130], [-78, 130], [-78, 25.25], [-146, 25.25], [-146, -62]] },
  { id: 'aurora', name: '極光高速', en: 'AURORA SPEEDWAY', text: '極光市の広い道を、いちばん速い音で。', col: '#40f0c0', laps: 2, medal: [62, 72, 90], P: [[360, -112], [448, -112], [448, 86], [272, 86], [272, -112]] },
  { id: 'grand', name: '黄昏大外回り', en: 'GRAND TOUR', text: '駅前から海沿いまで、街のふちを大きく一周する長い道。', col: '#a478ff', laps: 2, medal: [74, 86, 108], P: [[40, -112], [148, -112], [148, 130], [-78, 130], [-78, -112]] },
];
const RCPAY = { medal: [1200, 600, 300], win: { 2: [500, 300], 3: [600, 400, 300] } }, MEDAL = ['金', '銀', '銅'];
const rcT = t => { const m = t / 60 | 0, s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(2)}`; };
const Race = {
  KEY: 'tasogare.race', on: false, hold: false, kind: 'b_tsubame', same: false, view: 'list', c: null, men: [], inv: null, lob: null, G: [], t: 0, DNF: 45,
  // ---- 記録。best: コースと車両の決まりごとの最速、got: もらったメダル（1: 銅、2: 銀、4: 金） ----
  load() { const o = { best: {}, got: {} }; try { const r = JSON.parse(localStorage.getItem(this.KEY) || '{}'); for (const c of RACES) { o.got[c.id] = (r.got?.[c.id] | 0) & 7; for (const k of ['own', 'same']) { const b = r.best?.[c.id + ':' + k]; if (b && b.t > 5 && b.t < 3600 && CARS[b.k]?.two && Array.isArray(b.g) && b.g.every(Number.isFinite) && Array.isArray(b.s)) o.best[c.id + ':' + k] = b; } } } catch (e) {} return o; },
  get s() { return this._s ||= this.load(); }, save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); } catch (e) {} },
  bk(c = this.c) { return c.id + ':' + (this.same ? 'same' : 'own'); },
  init() { $('rcbox').onclick = e => this.click(e); },

  // ---- 道すじ。角の少し先と、長い直線の途中に門を置く ----
  path(c) {
    if (c.G) return c.G; const P = c.P, n = P.length, W = (a, b) => { const v = Math.abs(a[0] - b[0]) < .1, r = ROADS[v ? 'v' : 'h'].find(r => Math.abs(r.c - (v ? a[0] : a[1])) < .1 && !(r.y > 2)); return r?.w || 11; }, G = c.G = [], B = c.B = [];
    P.forEach((a, i) => { const b = P[(i + 1) % n], z = P[(i + n - 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = W(a, b), at = l => ({ x: a[0] + d[0] * l, z: a[1] + d[1] * l, dx: d[0], dz: d[1], w, yaw: Math.atan2(-d[0], -d[1]) }); if (i) { const l = Math.hypot(a[0] - z[0], a[1] - z[1]), u = [(a[0] - z[0]) / l, (a[1] - z[1]) / l], tn = Math.sign(u[0] * d[1] - u[1] * d[0]); B.push({ x: a[0] + u[0] * (w / 2 + 1.7), z: a[1] + u[1] * (w / 2 + 1.7), yaw: Math.atan2(-u[0], -u[1]), tn, cx: a[0], cz: a[1] }); G.push({ ...at(w / 2 + 7), tn }); } else G.push({ ...at(0), goal: 1 }); if (L > 130) G.push(at(i ? L * .55 : L * .6)); });
    c.len = P.reduce((s, a, i) => s + Math.hypot(P[(i + 1) % n][0] - a[0], P[(i + 1) % n][1] - a[1]), 0); return G;
  },
  // 門、曲がり角の矢印、ゴールの幕
  build() {
    if (this.root) return; const R = this.root = new THREE.Group(), M = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), fog: false }); this.gates = [[2.6, 1.3, .25], [.5, 1.5, 1.8]].map(c => { const g = new THREE.Group(), m = M(c), a = new THREE.Mesh(Box(.22, 5.2, .22), m), b = a.clone(), t = new THREE.Mesh(Box(1, .22, .22), m); g.add(a, b, t); const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 5).translate(0, 2.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false })); g.add(f); a.position.y = b.position.y = 2.6; t.position.y = 5.2; g.p = [a, b, t, f]; R.add(g); return g; });
    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, ar = tex(512, 128, g => { g.fillStyle = '#1a0a14'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#ffd23c'; for (let i = 0; i < 5; i++) { const x = 20 + i * 98; g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 42, 14); g.lineTo(x + 84, 64); g.lineTo(x + 42, 114); g.lineTo(x, 114); g.lineTo(x + 42, 64); g.fill(); } }), am = new THREE.MeshBasicMaterial({ map: ar, side: THREE.DoubleSide, fog: false }); am.color.setScalar(1.25); this.arrows = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), am); R.add(m); return m; });
    const gt = tex(1024, 128, g => { for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#f4f1ea' : '#17121c'; g.fillRect(x * 32, y * 32, 32, 32); } g.fillStyle = '#ff3f68'; g.fillRect(352, 0, 320, 128); g.fillStyle = '#fff'; g.font = 'italic 900 92px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('NIGHT RUN', 512, 96); }); this.line = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gt, side: THREE.DoubleSide, fog: false })); this.floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gt.clone(), transparent: true, opacity: .85, depthWrite: false })); R.add(this.line, this.floor); R.visible = false; G.scene.add(R);
  },
  lay() { const c = this.c, s = this.G[0], L = this.line, F = this.floor; L.position.set(s.x, 6, s.z); L.rotation.y = s.yaw; L.scale.set(s.w + 4, 1.5, 1); F.position.set(s.x, .07, s.z); F.rotation.y = s.yaw; F.scale.x = s.w; this.arrows.forEach((m, i) => { const b = c.B[i]; m.visible = !!b; if (!b) return; m.position.set(b.x, 1.5, b.z); m.rotation.y = b.yaw; m.scale.x = b.tn; }); this.root.visible = true; this.aim(); },
  aim() { this.gates.forEach((g, k) => { const n = this.i + k, q = this.G[n % this.G.length], last = this.lap * this.G.length + this.i + k; g.visible = !this.done && last <= this.c.laps * this.G.length; if (!g.visible) return; g.position.set(q.x, 0, q.z); g.rotation.y = q.yaw; const w = q.w / 2 + 1.2, [a, b, t, f] = g.p; a.position.x = -w; b.position.x = w; t.scale.x = f.scale.x = w * 2; }); },

  // ---- 始める前 ----
  // いま始められない理由
  no() { return Link.mid ? 'いまは依頼の途中です' : !Roam.on ? '街に出てから始められます' : Fz.out && !Base.on ? '旧払暁市の中からは行けません。門を出てから始めてください' : Heat.on ? '追っ手を振り切ってから' : Roam.locked() && !this.on ? '戦いが終わってから' : Roam.job?.limit ? '急ぎの仕事を終えてから' : Duo.out ? '仲間の依頼が終わってから' : ''; },
  busy() { G.feed('いまはレース中'); Sound.play('dry', { vol: .5 }); },
  open(v = 'list') { if (Link.deny() || (this.on && v !== 'end')) return; if (!Roam.on) Roam.start(true); this.view = this.lob ? 'lob' : v; this.note = ''; Home.street = true; G.go('race'); this.draw(); Sound.ui('uiGo'); },
  get pals() { return Coop.on ? Coop.L : []; },
  // 友達を誘う。sel: コースの番号
  ask(i) { const no = this.no(); if (no) return this.say(no); this.lob = { id: 1 + Math.random() * 1e9 | 0, c: i, same: this.same, ans: new Map() }; this.view = 'lob'; Coop.cast('rc', ['go', this.lob.id, i, this.same ? 1 : 0]); this.draw(); Sound.play('chime', { vol: .4 }); },
  cancel() { const l = this.lob; this.lob = null; this.view = 'list'; if (l) Coop.cast('rc', ['cx', l.id]); this.draw(); },
  // 参加する人がそろったら、全員に同じ合図を送る
  fire() { const l = this.lob, no = this.no(); if (!l) return; if (no) return this.say(no); const M = this.pals.filter(m => l.ans.get(m.key) === 1), K = [Coop.key, ...M.map(m => m.key)].sort(() => Math.random() - .5); if (!M.length) return; for (const m of M) Coop.to(m, 'rc', ['st', l.id, l.c, l.same ? 1 : 0, K]); this.lob = null; this.begin(RACES[l.c], l.same, K, l.id); },
  say(t) { this.note = t; Sound.play('dry', { vol: .5 }); if (G.state === 'race') this.draw(); else G.feed(t); },
  // 誘いに答える
  reply(y) { const v = this.inv; if (!v) return; this.inv = null; const no = y && this.no(); Coop.to(v.m, 'rc', [y && !no ? 'in' : 'no', v.id]); if (no) this.say(no); else if (y) { this.wait = v.id; this.waitT = performance.now(); this.note = '参加を伝えました。始まるのを待っています。'; G.feed('レースの始まりを待っている'); } if (G.state === 'race') this.draw(); },

  // ---- やりとり ----
  heard(d, m) {
    if (!Array.isArray(d) || !Number.isInteger(d[1])) return; const id = d[1], C = RACES[d[2] | 0];
    if (d[0] === 'go' && C) { if (this.on || this.lob || this.inv || Roam.job?.limit || Roam.locked()) return Coop.to(m, 'rc', ['no', id]); this.inv = { id, m, c: d[2] | 0, same: !!d[3] }; Sound.play('chime', { vol: .5 }); const t = `${C.name}　${d[3] ? '全員つばめ' : '自分のバイク'}`; if (G.state === 'race') return this.draw(); if (Link.is(G.state)) Link.say(`${m.card.n}がレースに誘っています。街に戻ると答えられます。`); Offer.ask({ title: `${m.card.n}がレースに誘っている`, text: t, no: 'やめておく', yes: '参加する', sec: 25, f: y => this.inv?.id === id && this.reply(y) }); return; }
    if (d[0] === 'cx') { if (this.inv?.id === id && this.inv.m === m) { this.inv = null; if (Offer.cur?.f && !Offer.cur.job) Offer.end(false); G.feed('レースの誘いが取りやめになった'); if (G.state === 'race') this.draw(); } if (this.wait === id) this.wait = 0; return; }
    if ((d[0] === 'in' || d[0] === 'no') && this.lob?.id === id) { this.lob.ans.set(m.key, d[0] === 'in' ? 1 : 0); if (G.state === 'race') this.draw(); else G.feed(`${m.card.n}が${d[0] === 'in' ? '参加する' : '見送った'}`); return; }
    if (d[0] === 'st' && this.wait === id && C && Array.isArray(d[4]) && d[4].includes(Coop.key)) { this.wait = 0; const no = this.no(); if (no) return Coop.cast('rc', ['out', id]); return this.begin(C, !!d[3], d[4].filter(Number.isFinite).slice(0, Coop.MAX), id); }
    if (!this.on || id !== this.id) return; const q = this.men.find(q => q.key === m.key); if (!q || q.end) return; if (d[0] === 'pg') q.p = Math.max(q.p, coNum(d[2], 0, 999)); if (d[0] === 'fin') { q.end = coNum(d[2], 5000, 36e5) / 1000; q.p = 1e3 - q.end / 1e4; this.first ||= performance.now(); if (!this.done) G.feed(`${q.n}がゴール　${rcT(q.end)}`); } if (d[0] === 'out') { q.end = -1; G.feed(`${q.n}がレースをやめた`); }
    if (this.view === 'end' && G.state === 'race') this.draw();
  },
  send(...d) { if (this.multi) for (const q of this.men) { const m = q.m; if (m && Coop.L.includes(m)) Coop.to(m, 'rc', [d[0], this.id, ...d.slice(1)]); } },

  // ---- 走る ----
  // K: 並ぶ順の合い札。ひとりなら省く
  begin(c, same, K, id) {
    const at = performance.now(), multi = !!K; if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } if (G.fading) return G.later(.3, () => this.begin(c, same, K, id)); Offer.hide(); Sound.play('train', { vol: .5 });
    G.fade(() => {
      if (!Roam.on) return; if (!this.on) { const P = G.player, y = Base.on; this.home = { base: y, x: Roam.at.x, z: Roam.at.z, yaw: Roam.at.yaw }; if (!y && !Coop.place && Math.abs(P.p.y) < 1 && !City.here) Object.assign(this.home, { x: P.p.x, z: P.p.z, yaw: P.yaw }); } else this.clean(); Range.out(); Hall.out(); Base.out(true); this.build(); Heat.reset(); Arena.clear(); Roam.fight = 0; for (const t of TURF) t.live = false; for (const e of G.enemies) { e.alive = false; e.root.visible = false; if (e.tip) e.tip.visible = false; }
      Object.assign(this, { on: true, c, same, id: id || 0, multi, G: this.path(c), i: 1, lap: 0, done: 0, t: 0, hold: true, view: 'run', first: 0, rec: [], recT: 0, sp: [], lapT: 0, laps: [], stuck: 0, bad: 0, cN: 9, endT: 0, back: 0, t0: at + 5200, kind: same ? 'b_tsubame' : Bike.id, dif: '', pgT: 0, ask2: 0, hud: '' });
      this.men = (K || [0]).map(k => { const m = k !== Coop.key && this.pals.find(m => m.key === k); return { key: k, me: !m && (!multi || k === Coop.key), m: m || null, n: m ? m.card.n : Card.mine().n, c: m ? m.card.c : Card.s.c, p: 0, end: 0 }; }).filter(q => q.me || q.m);
      const s = this.G[0], n = Math.max(0, this.men.findIndex(q => q.me)), o = this.men.length > 1 ? [-2.6, 0, 2.6][n] : 0, x = s.x - s.dx * (6 + n * 1.2) - s.dz * o, z = s.z - s.dz * (6 + n * 1.2) + s.dx * o; Roam.place({ x, z, yaw: s.yaw }); Roam.dist = Roam.area = null; Env.shade(Fz.sky(G.player.p), true); Fz.tick(0, true); Folk.hide(); Traffic.clear(); World.last = null; G.safe = true; document.body.classList.add('safe', 'racing'); $('zone').classList.remove('hot'); $('zone').textContent = 'レース';
      Drive.two = true; const v = Drive.mesh(); Object.assign(v, { x, z, yaw: s.yaw, v: 0, y: 0 }); Drive.set(); v.g.visible = true; Drive.enter(); if (!multi) this.t = -3.9; this.lay(); this.shade(); const cy = $('rchud'); cy.hidden = false; G.banner(c.name, `${c.laps}周　${multi ? `${this.men.length}人で競走` : this.gh ? `影は、自分の最速 ${rcT(this.gh.b.t)}` : 'はじめての一本。次からは、自分の影と走る'}`); Life.stat('race');
    });
  },
  // 自分の最速の影
  shade() {
    this.gone(); const b = !this.multi && this.s.best[this.bk()]; if (!b) return; const g = Car.make(b.k, CARS[b.k].col), m = this.gm ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.7, 2.2), transparent: true, opacity: .3, depthWrite: false, fog: false }); const Q = ITEM[b.k].seat, h = Q.hip, a = Q.hand, l = Q.lean, top = [0, h[0] + .52 * Math.cos(l * .8), h[1] - .52 * Math.sin(l * .8) - .06], add = q => g.add(new THREE.Mesh(q, m)); g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } });
    add(limb([0, h[0], h[1]], top, .15, .19)); add(new THREE.SphereGeometry(.13, 12, 10).translate(0, top[1] + .28, top[2] - .08)); for (const s of [-1, 1]) { add(limb([s * .2, top[1], top[2]], [s * a[0], a[1], a[2]], .05)); add(limb([s * .1, h[0], h[1]], [s * .2, h[0] - .06, h[1] - .42], .075)); add(limb([s * .2, h[0] - .06, h[1] - .42], [s * Q.foot[0], Q.foot[1], Q.foot[2]], .06)); } g.rig?.free?.(); G.scene.add(g); this.gh = { g, b };
  },
  gone() { const h = this.gh; if (!h) return; this.gh = null; G.scene.remove(h.g); Rig.drop(h.g.rig); },
  ghost() { const h = this.gh; if (!h) return; const L = h.b.g, n = L.length / 3 - 1, u = clamp(this.t * 10, 0, n), i = Math.min(n - 1, u | 0), k = u - i, q = j => lerp(L[i * 3 + j], L[i * 3 + 3 + j], k), x = q(0) / 10, z = q(1) / 10; h.g.visible = this.t < h.b.t + 1.5; h.x = x; h.z = z; h.g.position.set(x, 0, z); h.g.rotation.set(0, q(2) / 100, 0); const d = Math.hypot(x - G.player.p.x, z - G.player.p.z); this.gm.opacity = clamp(d / 14, .1, .34); },
  get N() { return this.G.length; },
  prog() { const q = this.G[this.i % this.N], o = this.G[(this.i + this.N - 1) % this.N], P = G.player.p, L = Math.hypot(q.x - o.x, q.z - o.z) || 1; return this.lap * this.N + this.i - clamp(Math.hypot(q.x - P.x, q.z - P.z) / L, 0, .999); },
  tick(dt) {
    Enter.tick(dt); Radio.tick(dt); Link.tick(dt); Music.play('battle'); G.wave = 0; if (this.view === 'end') { if (G.state === 'play') this.leave(); return; } const now = performance.now(), c = Drive.car, P = G.player.p; if (this.multi) this.t = (now - this.t0) / 1000; else this.t += dt;
    if (G.rider !== Drive) return this.leave(); const N = this.N;
    // 数えはじめ
    if (this.t < 0) { const n = Math.ceil(-this.t); if (n <= 3 && n !== this.cN) { this.cN = n; G.banner(String(n), ''); Sound.play('blip', { vol: .7 }); } this.ghost(); return this.show(); }
    if (this.hold && !this.done) { this.hold = false; this.lapT = 0; G.banner('GO!!', this.multi ? 'いちばん先にゴールへ' : ''); Sound.play('blip', { vol: .9, rate: 1.9 }); Post.burst(.4); }
    if (!this.done) {
      if (this.t >= this.recT) { this.recT += .1; if (this.rec.length < 9000) this.rec.push(Math.round(c.x * 10), Math.round(c.z * 10), Math.round(c.yaw * 100)); }
      const q = this.G[this.i % N], x = P.x - q.x, z = P.z - q.z, f = x * q.dx + z * q.dz, s = Math.abs(x * q.dz - z * q.dx); if (f >= 0 && f < 16 && s < q.w / 2 + 6) this.pass(q, Math.max(0, this.t - f / Math.max(8, c.v)));
      // 引っかかって進めないときは、ひとつ前の門へ戻す。逆に走っていたら知らせる
      const n = this.G[this.i % N], fw = -Math.sin(c.yaw) * (n.x - P.x) - Math.cos(c.yaw) * (n.z - P.z); this.stuck = Math.abs(c.v) < 1.3 ? this.stuck + dt : 0; if (this.stuck > 4) this.reset(); this.bad = c.v > 4 && fw < 0 && Math.hypot(n.x - P.x, n.z - P.z) > 25 ? this.bad + dt : 0;
      if (this.multi && now > this.pgT) { this.pgT = now + 200; this.send('pg', coRnd(this.prog(), 1000)); }
    }
    const me = this.men.find(q => q.me); if (!this.done) me.p = this.prog(); for (const q of this.men) if (q.m && !q.end && !Coop.L.includes(q.m)) { const m = this.pals.find(m => m.key === q.key); if (m) q.m = m; else q.end = -1; } if (this.multi) { if (this.first && !this.done && now - this.first > this.DNF * 1000) { me.end = -1; this.done = 1; this.hold = true; this.send('out'); G.banner('時間切れ', '先にゴールした人が待っている'); } if (this.men.every(q => q.end) && this.done) this.endT ||= G.time + 2.4; } else if (this.done) this.endT ||= G.time + 2.4;
    this.ghost(); this.show(); if (this.ask2 > 0) this.ask2 -= dt; Roam.show(this.done ? null : { id: this.ask2 > 0 ? 'rcq2' : 'rcq', act: 'rcquit', label: this.ask2 > 0 ? 'もう一度押すとやめる' : 'レースをやめる' }); if (this.endT && G.time > this.endT) this.finish();
  },
  pass(q, t) {
    const N = this.N; this.sp.push(Math.round(t * 1000)); const k = this.sp.length - 1, b = this.gh?.b.s[k]; if (b) { const d = t - b / 1000; this.dif = `<em class="${d <= 0 ? 'up' : 'dn'}">${d <= 0 ? '-' : '+'}${Math.abs(d).toFixed(2)}</em>`; this.difT = G.time + 2.6; } if (++this.i > N) { this.i = 1; this.lap++; this.laps.push(t - this.lapT); this.lapT = t; if (this.lap >= this.c.laps) return this.goal2(t); G.banner(this.lap === this.c.laps - 1 ? 'FINAL LAP' : `LAP ${this.lap + 1}`, rcT(this.laps[this.lap - 1])); Sound.play('chime', { vol: .5 }); } else Sound.play('blip', { vol: .45, rate: 1.4 }); this.aim();
  },
  goal2(t) {
    this.done = 1; this.i = 0; this.lap = 0; this.hold = true; const me = this.men.find(q => q.me); me.end = t; me.p = 1e3 - t / 1e4; this.first ||= performance.now(); this.send('fin', Math.round(t * 1000)); this.aim(); G.banner('GOAL!!', rcT(t)); Sound.play('rare', { vol: .6 }); Post.burst(1); Life.stat('raced');
    // 記録とメダル
    const k = this.bk(), b = this.s.best[k]; this.was = b?.t || 0; this.new = !b || t < b.t; if (this.new) this.s.best[k] = { t: Math.round(t * 1000) / 1000, k: this.kind, g: this.rec, s: this.sp, at: Date.now() }; const M = this.c.medal, r = M.findIndex(v => t <= v); this.medal = r; this.gain = 0; if (r >= 0) for (let i = r; i < 3; i++) { const bit = 1 << (2 - i); if (!(this.s.got[this.c.id] & bit)) { this.s.got[this.c.id] |= bit; this.gain += RCPAY.medal[i]; } } if (this.gain) { Hunter.earn(this.gain); Hunter.save(); } this.save();
  },
  // 順位。ゴールした人は時間、まだの人は進んだ距離で並べる
  rank() { return this.men.slice().sort((a, b) => (b.end >= 0) - (a.end >= 0) || b.p - a.p); },
  finish() { this.endT = 0; this.view = 'end'; const L = this.rank(), i = L.findIndex(q => q.me), W = RCPAY.win[L.length]; this.prize = 0; if (this.multi && W && L[i].end > 0) { this.prize = W[i]; Hunter.earn(this.prize); if (!i) Life.stat('racewin'); Hunter.save(); } Roam.show(null); $('rchud').hidden = true; Home.street = true; G.go('race'); this.draw(); },
  // 引っかかったとき、くぐった門へ戻す
  reset() { this.stuck = 0; const q = this.G[(this.i + this.N - 1) % this.N], c = Drive.car; Object.assign(c, { x: q.x, z: q.z, yaw: q.yaw, v: 0, y: 0 }); Drive.set(); Drive.cy = q.yaw; Drive.oy = 0; G.feed('コースに戻した'); Sound.play('swap', { vol: .5 }); },
  // 競走の表示と影を片づける
  clean() { this.gone(); if (this.root) this.root.visible = false; $('rchud').hidden = true; $('mark').hidden = true; this.hold = false; this.men = []; document.body.classList.remove('racing'); Roam.show(null); Roam.armed = null; },
  cut() { if (!this.on) return; this.send('out'); this.on = false; this.clean(); this.view = 'list'; },
  // やめる、終わる。始めた場所へ戻る
  leave() { if (!this.on || G.fading) return; if (!this.done) this.send('out'); if (G.state !== 'play') { Home.street = false; Roam.back(); } G.fade(() => { if (!this.on) return; const h = this.home; this.on = false; this.clean(); this.view = 'list'; Drive.leave(true); Drive.two = false; Duo.cars0 = null; if (h.base) { Roam.arrive({ x: Roam.at.x, z: Roam.at.z, yaw: Roam.at.yaw }); Base.go(1); } else Roam.arrive(h); }); },
  quit() { if (this.ask2 > 0) return this.leave(); this.ask2 = 3; Sound.ui('uiTap'); },

  // ---- 表示 ----
  goal() { return this.t < 0 ? 'まもなくスタート' : this.done ? 'ゴール' : `${this.lap + 1}/${this.c.laps}周`; },
  show() {
    const q = this.G[this.i % this.N], P = G.player.p; if (this.done) $('mark').hidden = true; else Roam.point(q, true); if ((this.hT = (this.hT || 0) - G.dt) > 0) return; this.hT = .08; const L = this.rank(), n = L.findIndex(q => q.me) + 1, b = this.c.B.map(b => [b, Math.hypot(b.cx - P.x, b.cz - P.z)]).filter(([b, d]) => d < 75 && d > 6 && (b.cx - P.x) * -Math.sin(Drive.car.yaw) + (b.cz - P.z) * -Math.cos(Drive.car.yaw) > d * .8).sort((a, b) => a[1] - b[1])[0];
    const h = `${this.multi ? `<b class="pos p${n}">${n}<small>/${L.length}</small></b>` : ''}<span><small>LAP</small><i class="num">${Math.min(this.c.laps, this.lap + 1)}/${this.c.laps}</i></span><span><small>TIME</small><i class="num tm">${rcT(Math.max(0, this.done ? this.men.find(q => q.me).end : this.t))}</i></span>${this.dif && G.time < this.difT ? this.dif : ''}${this.bad > 1.2 ? '<strong>逆走しています</strong>' : b && !this.done && this.t > 1.6 ? `<u class="${b[0].tn > 0 ? 'r' : 'l'}">${b[0].tn > 0 ? '右 ❯❯' : '❮❮ 左'}</u>` : ''}${this.multi && this.done && !this.endT ? '<strong>ほかの人を待っています</strong>' : ''}`; if (h !== this.hud) $('rchud').innerHTML = this.hud = h;
  },
  // 左上の小さな地図に、コースの全体と走っている人を描く
  radar(c) {
    const P = this.c.P, xs = P.map(p => p[0]), zs = P.map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), W = Math.max(...xs) - x0, H = Math.max(...zs) - z0, k = 112 / Math.max(W, H), X = x => 88 + (x - x0 - W / 2) * k, Z = z => 88 + (z - z0 - H / 2) * k; c.save(); c.beginPath(); c.arc(88, 88, 87, 0, 7); c.fillStyle = 'rgba(18,10,26,.94)'; c.fill(); c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(X(p[0]), Z(p[1])) : c.moveTo(X(p[0]), Z(p[1]))); c.closePath(); c.lineWidth = 11; c.strokeStyle = 'rgba(246,241,245,.22)'; c.stroke(); c.lineWidth = 5; c.strokeStyle = this.c.col; c.stroke(); const dot = (x, z, col, r) => { c.beginPath(); c.arc(X(x), Z(z), r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#12091a'; c.stroke(); }, s = this.G[0]; c.fillStyle = '#fff'; c.fillRect(X(s.x) - 2, Z(s.z) - 9, 4, 18); if (this.gh?.g.visible) dot(this.gh.x, this.gh.z, '#7fe8ff', 6); for (const q of this.men) if (q.m?.car && q.m.near) dot(q.m.car.x, q.m.car.z, CARDCOL[q.c], 8); dot(G.player.p.x, G.player.p.z, '#ffffff', 9); c.restore();
  },
  map(c, w = 150, h = 92) { const P = c.P, xs = P.map(p => p[0]), zs = P.map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), W = Math.max(...xs) - x0, H = Math.max(...zs) - z0, k = Math.min((w - 24) / W, (h - 22) / H), X = p => ((p[0] - x0 - W / 2) * k + w / 2).toFixed(1), Z = p => ((p[1] - z0 - H / 2) * k + h / 2).toFixed(1); return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${P.map(p => `${X(p)} ${Z(p)}`).join('L')}z"/><circle cx="${X(P[0])}" cy="${Z(P[0])}" r="4.500"/></svg>`; },
  draw() {
    const B = $('rcbox'), S = this.s, y = B.firstElementChild?.scrollTop || 0, nt = this.note ? `<p class="rcn" role="status">${this.note}</p>` : ''; B.dataset.v = this.view;
    if (this.view === 'lob') { const l = this.lob, C = RACES[l.c], M = this.pals, n = M.filter(m => l.ans.get(m.key) === 1).length, all = M.every(m => l.ans.has(m.key)); B.innerHTML = `<div class="rclob" style="--c:${C.col}"><h3>${C.name}<small>${C.laps}周　${l.same ? '全員つばめ' : '自分のバイク'}</small></h3><ul><li class="ok">${Card.icon(Card.mine())}<b>${Card.mine().n}</b><span>走る</span></li>${M.map(m => { const a = l.ans.get(m.key); return `<li class="${a === 1 ? 'ok' : a === 0 ? 'no' : ''}">${Card.icon(m.card)}<b>${m.card.n}</b><span>${a === 1 ? '参加する' : a === 0 ? '見送り' : '返事を待っています'}</span></li>`; }).join('')}</ul>${nt}<div class="row"><button data-r="fire" class="go" ${n ? '' : 'disabled'}>${n ? all ? 'スタート' : 'そろった人でスタート' : '返事を待っています'}</button><button data-r="cancel">取りやめる</button></div></div>`; return; }
    if (this.view === 'end' && this.c) { const c = this.c, L = this.rank(), me = L.find(q => q.me), wait = L.some(q => !q.end); B.innerHTML = `<div class="rcend" style="--c:${c.col}"><div class="rcr"><h3>${c.name}</h3>${this.multi ? `<ol>${L.map((q, i) => `<li class="${q.me ? 'me' : ''}"><i>${q.end > 0 ? i + 1 : '—'}</i>${Card.icon({ ...Card.mine(), ...(q.m ? q.m.card : {}) })}<b>${q.n}</b><span class="num">${q.end > 0 ? rcT(q.end) : 'リタイア'}</span></li>`).join('')}</ol>` : `<p class="rct num">${me.end > 0 ? rcT(me.end) : '—'}</p>`}${me.end > 0 ? `<p>${this.new ? this.was ? `自己最速を ${(this.was - me.end).toFixed(2)}秒 縮めた` : 'はじめての記録' : `自己最速まで ${(me.end - this.was).toFixed(2)}秒`}　いちばん速い周 ${rcT(Math.min(...this.laps))}</p>` : ''}</div>
        <div class="rcs">${me.end > 0 ? `<div class="md m${this.medal}">${this.medal >= 0 ? `<b>${MEDAL[this.medal]}</b><span>メダル</span>` : `<span>銅メダルまで</span><b class="num">${(me.end - c.medal[2]).toFixed(1)}秒</b>`}</div>` : ''}${this.gain ? `<p class="gn">初めてのメダル +${yen(this.gain)}</p>` : ''}${this.prize ? `<p class="gn">賞金 +${yen(this.prize)}</p>` : ''}${nt}${this.inv ? this.invite() : ''}<button data-r="again" class="go" ${wait ? 'disabled' : ''}>もう一度走る</button><button data-r="list">ほかのコース</button><button data-r="leave">${this.home.base ? 'アジトへ戻る' : '街へ戻る'}</button></div></div>`; return; }
    const no = this.no(), many = this.pals.length; B.innerHTML = `<div class="rclist">${this.inv ? this.invite() : ''}${nt || (no ? `<p class="rcn">${no}</p>` : '')}<div class="rckind"><span>走るバイク</span><button data-r="own" aria-pressed="${!this.same}">自分の${Bike.now.name}</button><button data-r="same" aria-pressed="${this.same}">全員つばめ<small>性能をそろえる</small></button></div>${RACES.map((c, i) => { this.path(c); const b = S.best[this.bk(c)], g = S.got[c.id]; return `<article style="--c:${c.col}">${this.map(c)}<div><h3>${c.name}<small>${c.en}</small></h3><p>${c.text}</p><p class="rcm"><span>${(c.len * c.laps / 1000).toFixed(1)}km　${c.laps}周　角${c.B.length * c.laps}</span>${MEDAL.map((m, k) => `<i class="m${k} ${g & (1 << (2 - k)) ? 'on' : ''}">${m}<b class="num">${c.medal[k]}秒</b></i>`).join('')}</p></div><footer><small>${b ? '自己最速' : '記録なし'}</small><b class="num">${b ? rcT(b.t) : '--'}</b><button data-r="solo" data-i="${i}" class="${many ? '' : 'go'}" ${no ? 'disabled' : ''}>${b ? '自分の影と走る' : 'ひとりで走る'}</button>${many ? `<button data-r="ask" data-i="${i}" class="go" ${no ? 'disabled' : ''}>友達を誘う</button>` : ''}</footer></article>`; }).join('')}${many ? '' : '<p class="rcf">部屋を作って友達を呼ぶと、3人まで一緒に競走できます。</p>'}</div>`; if (B.firstElementChild) B.firstElementChild.scrollTop = y;
  },
  invite() { const v = this.inv, C = RACES[v.c]; return `<div class="rcinv"><p><b>${v.m.card.n}</b>が誘っています<small>${C.name}　${v.same ? '全員つばめ' : '自分のバイク'}</small></p><button data-r="yes" class="go">参加する</button><button data-r="nope">やめておく</button></div>`; },
  click(e) {
    const b = e.target.closest('[data-r]'), r = b?.dataset.r, i = +b?.dataset.i; if (!r) return; if (r === 'own' || r === 'same') { this.same = r === 'same'; Sound.ui('uiTab'); return this.draw(); } if (r === 'yes' || r === 'nope') { if (Offer.cur?.f && !Offer.cur.job) Offer.hide(); return this.reply(r === 'yes'); } if (r === 'ask') return this.ask(i); if (r === 'fire') return this.fire(); if (r === 'cancel') return this.cancel(); if (r === 'list') { this.view = 'list'; this.pick = 1; return this.draw(); }
    if (r === 'solo') { const no = !this.on && this.no(); if (no) return this.say(no); return this.begin(RACES[i], this.same); } if (r === 'leave') return this.leave(); if (r === 'again') { if (this.multi && this.pals.length) return this.ask(RACES.indexOf(this.c)); this.begin(this.c, this.same); }
  },
};
Duo.on.rc = (d, m) => Race.heard(d, m);
Object.assign(Roam.DO, { rcquit: () => Race.quit(), rcopen: () => Race.open() });
Object.assign(Roam.ACT, { rcquit: Roam.ACT.quit, rcopen: 'M5 21V4M5 5h14l-3 4 3 4H5M9 5v8M13 5v8' });
