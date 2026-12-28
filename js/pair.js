// 2人からの依頼：ひとりでは先へ進めない仕掛けを、2人か3人で分担して解く。duo.js の上で動き、親が進めて、子はそれを写す。3人用の依頼は trio.js
// mul: 人数を集めて息を合わせるぶん、経験値にかける倍率。2人用は3倍、3人用は4倍（賞金は Pair.fit で決める）
// gate: 片方が操作盤に立っている間だけ扉が開く。twin: 離れた2つの鍵を同時に押さえる。haul: 片方が金庫を運び、もう片方が守る
Object.assign(JOBS, {
  gate: { name: '二重扉の保管庫', tab: 'pair', mul: 3, cls: 'survive', pay: 900, up: 120, n: 0, max: 4, text: () => '操作盤に立っている間だけ、扉が開く。片方が開けて守り、もう片方が中へ。金庫の中身を持ち出し、全員で外へ出る。', goal: '扉を開けあって金庫を開ける' },
  twin: { name: 'ふたつの鍵', tab: 'pair', mul: 3, cls: 'rush', pay: 760, up: 110, n: 0, max: 4, text: d => `${d}の警報装置を止める。離れた2つの鍵を、2人で同時に押さえる。それを3回。`, goal: '2つの鍵を同時に押さえる' },
  haul: { name: '重い金庫', tab: 'pair', mul: 3, cls: 'boss', pay: 820, up: 110, n: 0, max: 4, text: d => `${d}に残された金庫を届ける。運ぶ人は撃てない。もう片方が守り、疲れたら交代する。`, goal: '交代で守りながら金庫を運ぶ' },
});
TABS.splice(TABS.findIndex(t => t[0] === 'wanted'), 0, ['pair', 'ふたり']);
Object.assign(MINATO.kind, {
  gate: ['操作盤から離れると、扉はすぐ閉まります。……相棒を閉じこめないであげてくださいね。', '開ける人、入る人。途中で役が入れかわります。', '保管庫の壁には窓があります。中からでも、相手を援護できますよ。'],
  twin: ['鍵穴が二つ。離れすぎていて、ひとりでは腕の長さが足りません。', '「せーの」は、いりません。先に着いた人は、立って待っていてください。', '鍵を押さえている間に来ます。相手の側も、ときどき見てあげて。'],
  haul: ['重さ、百二十キロ。……中身は聞かないほうが、軽く感じます。', '運んでいる人は撃てません。前を歩くのは、守る人のほうです。', 'smile|腕が疲れたら交代です。じゃんけんは、敵がいないときに。'],
});
// 保管庫を建てる広い空き地。[中心の x, z, 地区]
const VAULTS = [[-174.5, -87, 'home'], [194.5, -79, 'works'], [117.5, 12, 'works']];
// 保管庫の形（中心からの位置）。左が手前の部屋、右が金庫室。A: 表の操作盤、B: 中の操作盤
const VAULT = { x0: -5.5, x1: 5.5, z0: -4, z1: 3, mid: .7, H: 3.4, A: { x: 4.2, z: 5.8 }, B: { x: -2.4, z: -1.9 }, safe: { x: 3.3, z: .9 }, D: [{ x0: -3.7, x1: -1.7, z: 3 }, { x0: 2.2, x1: 4.2, z: -4 }], C: [0xffb020, 0x35d0dc, 0xff6ab0] };
const PAIRT = { vault: 9, key: 7, arm: 14, rest: 7, near: 18 }; // 秒と、金庫のそばにいる距離
const Pair = {
  S: null, panels: [], gone: 0, sw: '',
  is(j) { return j?.J.tab === 'pair' || j?.J.tab === 'trio'; }, need(j) { return j.J.tab === 'trio' ? 3 : 2; },

  // ---- だれがどこにいるか。先頭が自分。倒れている人、画面を開いている人、3回倒れて外れた人は数えない ----
  men() { const L = [], a = G.player; if (a.hp > 0 && G.state !== 'dying' && !Duo.out) L.push({ p: a.p, no: Coop.no }); for (const m of Duo.pals()) if (!Duo.isOut(m)) L.push({ p: m.P.p, no: m.no }); return L; },
  // 現場の近くにいる人の数。倒れている人も数える
  crew(j) { return [...(Duo.out ? [] : [G.player.p]), ...Coop.here.filter(m => !Duo.isOut(m)).map(m => m.info)].filter(p => Math.hypot(p.x - j.x, p.z - j.z) < 130).length; },
  at(q, r) { return this.men().filter(m => Math.abs(m.p.y) < 1.2 && Math.hypot(m.p.x - q.x, m.p.z - q.z) < r); },
  L(q) { return { x: this.S.x + q.x, z: this.S.z + q.z }; },
  // 0: 外、1: 手前の部屋、2: 金庫室
  room(p) { const S = this.S; if (!S || !p) return 0; const x = p.x - S.x, z = p.z - S.z, V = VAULT; return x > V.x0 && x < V.x1 && z > V.z0 && z < V.z1 ? x < V.mid ? 1 : 2 : 0; },
  boxed(p, m = 0) { const S = this.S; return !!S && p.x > S.x + VAULT.x0 - m && p.x < S.x + VAULT.x1 + m && p.z > S.z + VAULT.z0 - m && p.z < S.z + VAULT.z1 + m; },

  // ---- 依頼の一覧 ----
  // 賞金と敵の強さは、受ける人の評判（pl）で決まる。賞金は同じ Lv. の依頼帳の、2人用が1.5倍、3人用が2倍
  PAY: { pair: 1.5, trio: 2 },
  fit(j, l = Life.level()) {
    const L = j.pl = clamp(l | 0, 1, 30), q = Book.rank({ req: L }), mix = BOOK.filter(t => t.kind === 'sweep' && t.req <= L).pop().mix; Object.assign(j, q, { mix, reward: Math.round(q.reward * this.PAY[j.J.tab] / 10) * 10 });
    if (j.boss) { const b = SHELLS.find(b => b.name === j.boss.name) || j.boss; j.boss = { ...b, hp: Math.round(b.hp * (1 + (L - 1) * .1)) }; } return j;
  },
  board() { if (!Roam.on) return; for (const j of Roam.list) if (j.pl && j.pl !== Math.min(30, Life.level())) this.fit(j); const L = Roam.list, ds = DISTRICTS.filter(d => d.foes); for (const k of ['gate', 'twin', 'haul', 'tri', 'fort', 'shell']) if (!L.some(j => j.kind === k) && Roam.job?.kind !== k) { const v = k === 'gate' && pick(VAULTS), j = Roam.make(k, v ? DISTRICTS.find(d => d.id === v[2]) : pick(ds), false, v ? { at: { x: v[0], z: v[1] } } : k === 'shell' ? { foe: pick(SHELLS), title: J3.shell } : {}); if (j) L.push(Object.assign(this.fit(j), { face: { gate: 3, twin: 1, haul: 4, tri: 5, fort: 11, shell: 15 }[k] })); } },
  // つながっていないときは、受けるボタンの代わりに、つなぐ画面への入口を出す
  open() { if (!Link.deny()) Pals.show('fr_room'); },
  deny(j) { if (!this.is(j) || Coop.size >= this.need(j)) return false; G.banner(`${this.need(j)}人${this.need(j) < 3 ? 'から' : 'そろって'}の依頼`, '「いっしょに遊ぶ」でつながると受けられる'); Sound.play('dry', { vol: .6 }); return true; },
  // 相手がいなくなったら、親の依頼は失敗にする（子の依頼は duo.js が片づける）
  alone() { const j = Roam.job; if (this.is(j) && !j.mir) Roam.fail('相手とのつながりが切れた'); },
  // 途中経過を、待たずに相手へ送る
  now() { Duo.tSt = 0; },
  wave(j, n) { j.left = (j.left || 0) + n; Roam.spT = Math.min(Roam.spT || 0, .6); Roam.alert(j, 60); },
  begin(j, n, r) { Quest.open(Roam, j); this.inside(() => { Arena.clear(); if (j.kind !== 'haul') Roam.ring(); }); for (let i = 0; i < n; i++) Roam.tag(Roam.foe(j, r, true)); this.now(); },
  lost(j, dt, D) { if (D > 130) { if ((j.t += dt) > 12) { Roam.fail('現場を離れた'); return true; } } else j.t = 0; return false; },

  // ---- 保管庫：親 ----
  gate(j, dt, D, mine) {
    const R = Roam; if (!this.S || this.gone) { const i = j.site ??= VAULTS.map((v, i) => [Math.hypot(v[0] - j.x, v[1] - j.z), i]).sort((a, b) => a[0] - b[0])[0][1], v = VAULTS[i]; j.x = v[0]; j.z = v[1]; if (this.men().some(m => Math.abs(m.p.x - j.x) < 8 && Math.abs(m.p.z - j.z) < 8)) return; this.raise(i); this.now(); }
    if (j.stage === 'go') { if (D > 74) return; j.step = 0; j.k = 0; this.begin(j, 3, 16); return; }
    const M = this.men(), V = VAULT, rm = M.map(m => this.room(m.p)), at = (q, r, n) => M.some((m, i) => rm[i] === n && Math.hypot(m.p.x - this.S.x - q.x, m.p.z - this.S.z - q.z) < r), crew = M.length > 1 && M.length >= this.crew(j), all = M.length > 1 && rm[0] && rm.every(r => r === rm[0]), out = rm.includes(2) && !rm.includes(1); // all: 全員が同じ部屋に入ったら、出られるように両方の扉を開ける。out: 中の人が倒れて外へ戻ると、金庫室の人が閉じこめられるので裏を開ける
    const mid = k => M.some(m => { const d = V.D[k], x = m.p.x - this.S.x, z = m.p.z - this.S.z; return x > d.x0 - .3 && x < d.x1 + .3 && Math.abs(z - d.z) < .6; }), a = +(at(V.A, 2.1, 0) || all || (j.a && mid(0))), b = +(at(V.B, 1.9, 1) || all || out || (j.b && mid(1))); if (a !== j.a || b !== j.b) { j.a = a; j.b = b; this.now(); }
    if (j.step === 0 && a && !j.w0) { j.w0 = 1; this.wave(j, 4); }
    if (j.step === 0 && at(V.B, 1.9, 1)) { j.step = 1; this.wave(j, 4); this.now(); G.banner('中の扉が開いた', '外の人は、裏へ回って金庫室へ'); Radio.push('minato', '役の交代です。中の人は操作盤から離れないで。', 3); }
    if (j.step === 1) { const on = at(V.B, 1.9, 1) && at(V.safe, 1.9, 2); if (on && !j.w1) { j.w1 = 1; this.wave(j, 4); } j.k = clamp(j.k + (on ? dt / PAIRT.vault : -dt * .06), 0, 1); if (j.k >= 1) { j.step = 2; this.wave(j, 3); this.now(); G.banner('金庫が開いた!!', '中身を持って外へ'); Sound.play('rare', { vol: .5 }); } }
    if (j.step === 2 && crew && !rm.includes(2)) { j.step = 3; this.wave(j, 2); this.now(); if (rm.includes(1)) { G.banner('相棒を外へ', '表の操作盤で、扉をもう一度開ける'); Radio.push('minato', 'surprise|中に、まだひとり残っています！　表の操作盤へ！', 3); } }
    if (j.step === 3) { if (rm.includes(2)) j.step = 2; else if (crew && !rm.some(Boolean)) return R.done(); }
    Quest.fill(R, j, mine, j.step ? 5 : 4); this.lost(j, dt, D);
  },

  // ---- ふたつの鍵：親 ----
  twin(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') {
      if (D > 70) return; this.begin(j, 3, 14); const P = [], ok = q => Arena.has(q, 5) && P.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 7); let best = null, bs = 1e9;
      for (let n = 0; n < 3; n++) { best = null; bs = 1e9; for (let i = 0; i < 50 && bs > 0; i++) { const a = World.pos(World.around(j.x, j.z, 34)), b = World.pos(World.around(j.x, j.z, 34)), l = Math.hypot(a.x - b.x, a.z - b.z); if (l < 12 || !ok(a) || !ok(b)) continue; const s = Math.max(0, 20 - l, l - 34); if (s < bs) { bs = s; best = [a, b]; } } if (!best) return R.fail('装置が見つからなかった'); P.push(...best); }
      j.pts = P; j.got = 0; j.k = 0; j.need = 3; this.now(); return;
    }
    const q = [j.pts[j.got * 2], j.pts[j.got * 2 + 1]], M = this.men(), on = q.map(p => M.map((m, i) => Math.abs(m.p.y) < 1.2 && Math.hypot(m.p.x - p.x, m.p.z - p.z) < 2.1 ? i : -1).filter(i => i >= 0)), a = +!!on[0].length, b = +!!on[1].length; if (a !== j.a || b !== j.b) { j.a = a; j.b = b; this.now(); }
    if ((a || b) && j.w !== j.got) { j.w = j.got; this.wave(j, 3 + j.got); } j.k = clamp(j.k + (a && b ? dt / PAIRT.key : -dt * .07), 0, 1);
    if (j.k >= 1) { j.k = 0; j.a = j.b = 0; j.got++; Sound.play('coin', { vol: .6 }); if (j.got >= 3) return R.done(); this.now(); G.banner(`鍵を解除 ${j.got}/3`, '次の2か所へ'); }
    Quest.fill(R, j, mine, 4 + (j.got > 1), 30); this.lost(j, dt, D);
  },

  // ---- 重い金庫：親 ----
  haul(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 60) return; j.to = R.spot(j.x, j.z, 80, 120) || R.spot(j.x, j.z, 50, 140); if (!j.to) return R.fail('届け先と連絡がつかない'); j.len = World.path(j.x, j.z, j.to.x, j.to.z).length || 100; Object.assign(j, { car: 0, k: 0, r1: 0, r2: 0, r3: 0, amb: 0 }); this.begin(j, 3, 12); return; }
    for (const k of ['r1', 'r2', 'r3']) j[k] = Math.max(0, j[k] - dt); if (j.car) {
      const M = this.men(), c = M.find(m => m.no + 1 === j.car), o = c && M.some(m => m !== c && Math.hypot(m.p.x - c.p.x, m.p.z - c.p.z) <= PAIRT.near); if (!c) this.put(j); else { j.x = c.p.x; j.z = c.p.z; j.k += dt / PAIRT.arm; if (!o) { this.put(j); G.feed('相手と離れて、金庫が持てなくなった'); } else if (j.k >= 1) { j['r' + j.car] = PAIRT.rest; this.put(j); G.feed('腕が疲れた。交代しよう'); } else if (Math.hypot(j.x - j.to.x, j.z - j.to.z) < 4.2) { this.put(j); return R.done(); } }
    } else j.k = Math.max(0, j.k - dt * .3);
    const left = Math.hypot(j.x - j.to.x, j.z - j.to.z), all = j.all ||= left; if (j.amb < 3 && left < all * [.86, .56, .28][j.amb]) { this.wave(j, 3 + (j.amb > 0)); j.amb++; Radio.say('more'); } Quest.fill(R, j, mine, 4, 26); this.lost(j, dt, D);
  },
  // n: 持つ人の番号に1を足した数。1 は親
  lift(n) {
    const j = Roam.job; if (j?.kind !== 'haul' || j.stage !== 'on' || j.car || j['r' + n] > 0) return; const M = this.men(), c = M.find(m => m.no + 1 === n), o = M.some(m => m !== c && Math.hypot(m.p.x - j.x, m.p.z - j.z) <= PAIRT.near - 2); if (!c || Math.hypot(c.p.x - j.x, c.p.z - j.z) > 3.2) return; if (!o) return G.feed('そばにもう1人いないと、持ち上がらない');
    j.car = n; Sound.play('body', { vol: .7 }); this.now();
  },
  put(j) { const c = World.cell(j.x, j.z), q = World.grid[c] ? World.pos(World.near(c)) : j; j.x = q.x; j.z = q.z; j.car = 0; Sound.play('body', { vol: .9 }); this.now(); },
  // 子からの頼みごと
  asked(j, k, m) { if (j.kind !== 'haul') return; if (k === 'lift') this.lift(m.no + 1); if (k === 'put' && j.car === m.no + 1) this.put(j); },
  // 自分が金庫を持っているか
  mine(j) { return j?.kind === 'haul' && j.stage === 'on' && j.car === Coop.no + 1; },

  // ---- 子へ写す ----
  pack(j) { if (own(Trio, j.kind)) return Trio.pack(j); const n = v => coRnd(v || 0); if (j.kind === 'gate') return this.S && !this.gone ? [j.site, j.step || 0, j.a || 0, j.b || 0, n(j.k)] : null; if (j.stage !== 'on') return null; if (j.kind === 'twin') return j.pts ? [j.a || 0, j.b || 0, n(j.k), ...j.pts.flatMap(p => [p.x, p.z])] : null; return [j.car || 0, n(j.k), n(j.r1), n(j.r2), n(j.r3)]; },
  read(j, e, was) {
    if (own(Trio, j.kind)) return Trio.read(j, e, was);
    if (!Array.isArray(e)) { if (j.kind !== 'haul' || j.stage !== 'on') j.stage = 'go'; return; } const n = (i, b = 1) => coNum(e[i], 0, b);
    if (j.kind === 'gate') { const i = n(0, VAULTS.length - 1) | 0; if (!this.S || this.gone || this.S.i !== i) this.raise(i); j.x0 = this.S.x; j.z0 = this.S.z; j.step = n(1, 3) | 0; j.a = n(2); j.b = n(3); j.k = n(4); }
    if (j.kind === 'twin') { j.a = n(0); j.b = n(1); j.k = n(2); j.got = clamp(j.got | 0, 0, 2); j.pts = Array.from({ length: 6 }, (_, i) => ({ x: coNum(e[3 + i * 2], CITY.x0, CITY.x1), z: coNum(e[4 + i * 2], CITY.z0, CITY.z1) })); }
    if (j.kind === 'haul') { const c = n(0, 4) | 0; if (c !== j.car && j.car !== undefined) Sound.play('body', { vol: .8 }); j.car = c; j.k = n(1); j.r1 = n(2, 9); j.r2 = n(3, 9); j.r3 = n(4, 9); if (!j.to) j.stage = 'go'; }
    if (j.stage === 'on' && was !== 'on') this.inside(() => { Arena.clear(); if (j.kind !== 'haul') Roam.ring(); });
  },
  // 戦闘エリアの範囲を決める間だけ、扉を通れることにする。中の部屋も、エリアの内側として扱うため
  inside(f) { const g = this.S?.door || []; for (const c of g) World.grid[c] = 0; try { f(); } finally { for (const c of g) World.grid[c] = 1; } },
  // 金庫を運ぶ間は赤い壁を出さない。true なら、ほかの決まりを使わない
  ring(j) { if (j.kind !== 'haul') return false; Arena.clear(); return true; },

  // ---- 建てる、片づける ----
  raise(i) {
    this.clear(); const [x, z] = VAULTS[i], V = VAULT, g = this.vault(), S = this.S = { i, x, z, sol: [], old: [], door: [], g, k: [0, 0], on: [0, 0] }; this.gone = 0; g.position.set(x, 0, z); g.visible = true;
    for (const [x0, z0, x1, z1, y0, y1] of this.walls()) S.sol.push(World.solid(x + x0, y0, z + z0, x + x1, y1, z + z1, 'concrete')); S.d = V.D.map(d => { const b = World.solid(x + d.x0, 0, z + d.z - .1, x + d.x1, 2.6, z + d.z + .1, 'metal'); S.sol.push(b); return b; });
    // 敵は中へ入れない
    for (let c = Math.floor(z + V.z0 - .5); c < z + V.z1 + .5; c++) for (let a = Math.floor(x + V.x0 - .5); a < x + V.x1 + .5; a++) { const q = World.cell(a + .5, c + .5), lx = a + .5 - x, lz = c + .5 - z, r = lx > V.x0 + .6 && lx < V.x1 - .6 && lz > V.z0 + .6 && lz < V.z1 - .6 && Math.abs(lx - V.mid) > .6 && !(lx > 1.7 && lz > 1.4); S.old.push([q, World.grid[q]]); if (r || V.D.some(d => lx > d.x0 + .3 && lx < d.x1 - .3 && Math.abs(lz - d.z) < 1.1)) S.door.push(q); World.grid[q] = 1; }
    this.panel(0); this.panel(1); World.last = null;
  },
  clear() { const S = this.S; for (const p of this.panels) p.visible = false; if (!S) return; this.S = null; this.gone = 0; for (const b of S.sol) World.unsolid(b); for (const [c, v] of S.old) World.grid[c] = v; S.g.visible = false; },
  // 依頼が終わった。保管庫は扉を開けたまま少し残し、離れてから消す
  tidy() { if (this.S && !this.gone) this.gone = 40; for (const p of this.panels) p.visible = false; if (this.safeM) this.safeM.visible = this.goalM.visible = false; Trio.tidy(); G.load = false; },

  // 壁。[x0, z0, x1, z1, y0, y1]
  walls() {
    if (this._w) return this._w; const V = VAULT, H = V.H, L = [], t = .15, X = (z, a, b, w) => w ? (L.push([a, z - t, b, z + t, 0, .95], [a, z - t, b, z + t, 2.05, H])) : L.push([a, z - t, b, z + t, 0, H]), Z = (x, a, b, w) => w ? (L.push([x - t, a, x + t, b, 0, .95], [x - t, a, x + t, b, 2.05, H])) : L.push([x - t, a, x + t, b, 0, H]);
    X(3, -5.65, -3.7); X(3, -1.7, -1.3); X(3, -1.3, .3, 1); X(3, .3, 5.65); X(-4, -5.65, -4.3); X(-4, -4.3, -.7, 1); X(-4, -.7, 2.2); X(-4, 4.2, 5.65); Z(-5.5, -3.85, -2.2); Z(-5.5, -2.2, .8, 1); Z(-5.5, .8, 2.85); Z(5.5, -3.85, 2.85); Z(V.mid, -3.85, -2.6); Z(V.mid, -2.6, 1, 1); Z(V.mid, 1, 2.85);
    for (const d of V.D) L.push([d.x0, d.z - t, d.x1, d.z + t, 2.6, H]); L.push([2.2, 1.9, 4.4, 2.85, 0, H]); return this._w = L;
  },
  glow(c, k = 1) { const q = new THREE.Color(c); return new THREE.MeshBasicMaterial({ color: q.multiplyScalar(k) }); },
  sign(t, w, c) { const e = document.createElement('canvas'), g = e.getContext('2d'); e.width = 512; e.height = 128; g.fillStyle = '#15121c'; g.fillRect(0, 0, 512, 128); g.fillStyle = c; g.fillRect(0, 0, 512, 10); g.fillRect(0, 118, 512, 10); g.font = '900 74px "Zen Kaku Gothic New","Hiragino Sans",sans-serif'; g.textAlign = 'center'; g.fillText(t, 256, 91); const m = new THREE.CanvasTexture(e); m.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: m })); },
  vault() {
    if (this.vg) return this.vg; const g = this.vg = new THREE.Group(), b = new Builder(), V = VAULT, H = V.H, B = (x0, z0, x1, z1, y0, y1, c, m = 'm') => b.add(m, Box(x1 - x0, y1 - y0, z1 - z0), xf((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c);
    B(V.x0, V.z0, V.x1, V.z1, 0, .03, 0x5c5866); for (const [x0, z0, x1, z1, y0, y1] of this.walls()) { B(x0, z0, x1, z1, y0, y1, 0xb9b6c6); if (y1 === H) B(x0 - .05, z0 - .05, x1 + .05, z1 + .05, H, H + .14, 0x3a3648); if (y0 === 0) B(x0 - .03, z0 - .03, x1 + .03, z1 + .03, 0, .28, 0x4a4658); if (y1 === .95) B(x0 - .06, z0 - .06, x1 + .06, z1 + .06, .9, .98, 0x2c2a38); if (y0 === 2.05) B(x0 - .04, z0 - .04, x1 + .04, z1 + .04, 2.02, 2.1, 0x2c2a38); }
    for (const x of [-3.2, 3]) B(x - .08, V.z0, x + .08, V.z1, H + .02, H + .2, 0x3a3648); for (const [i, d] of V.D.entries()) { const s = i ? -1 : 1; for (const x of [d.x0 - .12, d.x1 + .12]) for (let k = 0; k < 7; k++) B(x - .1, d.z + s * .15 - .03, x + .1, d.z + s * .15 + .06, k * .37, k * .37 + .37, k % 2 ? 0x221e2a : V.C[i]); B(d.x0 - .22, d.z + s * .15 - .03, d.x1 + .22, d.z + s * .15 + .06, 2.6, 2.75, V.C[i]); }
    // 金庫の扉
    b.add('m', CylZ(.82, .82, .16, 40), xf(3.3, 1.5, 1.84), 0x8c90a4); b.add('m', CylZ(.66, .66, .2, 40), xf(3.3, 1.5, 1.83), 0xc8ccd8); for (let k = 0; k < 8; k++) b.add('m', CylZ(.05, .05, .24, 10), xf(3.3 + Math.cos(k * .785) * .74, 1.5 + Math.sin(k * .785) * .74, 1.82), 0x4a4658); g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); g.children[0].castShadow = g.children[0].receiveShadow = true;
    { const w = new Builder(); w.add('m', new THREE.TorusGeometry(.34, .045, 8, 28), null, 0xffc040); for (let k = 0; k < 3; k++) w.add('m', Box(.68, .06, .06), xf(0, 0, 0, 0, 0, k * 1.047), 0xffc040); const m = g.wheel = new THREE.Mesh(w.geometry('m', 1), Toon.mat({}, { key: 'umb' })); m.position.set(3.3, 1.5, 1.64); g.add(m); }
    // 下へ沈む扉と、その上の灯り。床の線は、操作盤と扉のつながりを示す
    g.dr = V.D.map((d, i) => { const q = new Builder(), w = d.x1 - d.x0; for (let k = 0; k < 9; k++) q.add('m', Box(w, .27, k % 2 ? .12 : .17), xf(0, .145 + k * .289, 0), k % 2 ? 0x6a6478 : 0x8c869c); q.add('m', Box(w, .16, .2), xf(0, 1.3, 0), V.C[i]); const m = new THREE.Mesh(q.geometry('m', 1), Toon.mat({}, { key: 'umb' })); m.castShadow = true; m.position.set((d.x0 + d.x1) / 2, 0, d.z); g.add(m); return m; });
    g.lamp = V.D.map((d, i) => { const m = new THREE.Mesh(Box(1.1, .12, .42), this.glow(0xff3040, 2)); m.position.set((d.x0 + d.x1) / 2, 2.92, d.z); g.add(m); return m; }); const line = (i, P) => { const m = this.glow(V.C[i], .6); P.slice(1).forEach(([x, z], k) => { const [a, c] = P[k], q = new THREE.Mesh(Box(Math.abs(x - a) + .1, .02, Math.abs(z - c) + .1), m); q.position.set((x + a) / 2, .045, (z + c) / 2); g.add(q); }); return m; };
    g.line = [line(0, [[4.2, 5.8], [4.2, 4.3], [-2.7, 4.3], [-2.7, 3]]), line(1, [[-2.4, -1.9], [-2.4, -3.3], [3.2, -3.3], [3.2, -4]])]; for (const [t, x, z, r, c] of [['保管庫', 2.9, 3.2, 0, '#ffb020'], ['金庫室', .75, -4.2, Math.PI, '#35d0dc']]) { const m = this.sign(t, 2.2, c); m.position.set(x, 2.5, z); m.rotation.y = r; g.add(m); } G.scene.add(g); return g;
  },
  // 操作盤。0: 琥珀色、1: 水色。床の輪の中に立つと動く
  panel(i) {
    return this.panels[i] ||= (() => { const b = new Builder(), g = new THREE.Group(), c = VAULT.C[i]; b.add('m', rbox(.7, .1, .5, .02), xf(0, .05, 0), 0x3a3648); b.add('m', rbox(.26, .9, .22, .03), xf(0, .5, 0), 0x8c869c); b.add('m', rbox(.8, .1, .52, .03), xf(0, .98, 0, .45), 0x2c2a38); b.add('m', rbox(.84, .05, .06, .01), xf(0, .86, .26), c); b.add('m', Cyl(.03, .03, 1.5, 8), xf(.33, 1.6, -.2), 0x4a4658); g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); g.children[0].castShadow = true;
      const m = g.mat = this.glow(c, 1.5), s = new THREE.Mesh(Box(.62, .02, .34), m); s.position.set(0, 1.045, .01); s.rotation.x = .45; const l = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), m); l.position.set(.33, 2.4, -.2); const r = g.ring = new THREE.Mesh(new THREE.RingGeometry(1.86, 2.02, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: .85, depthWrite: false })); r.position.y = .07; g.add(s, l, r); G.scene.add(g); return g; })();
  },
  box() {
    if (this.safeM) return this.safeM; const b = new Builder(), g = this.safeM = new THREE.Group(); b.add('m', rbox(.74, .7, .6, .04), xf(0, .4, 0), 0x3f5a78); b.add('m', rbox(.6, .56, .04, .02), xf(0, .4, .31), 0x5c7c9c); for (const x of [-.29, .29]) for (const z of [-.22, .22]) b.add('m', rbox(.1, .1, .1, .02), xf(x, .05, z), 0x2a2a34); for (const x of [-.375, .375]) b.add('m', rbox(.05, .72, .62, .01), xf(x, .4, 0), 0xffb020); b.add('m', CylZ(.12, .12, .06, 24), xf(-.08, .44, .34), 0xe8e4ea); b.add('m', rbox(.05, .22, .06, .01), xf(.17, .42, .35), 0xffb020); g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); g.children[0].castShadow = true;
    const R = (r, w, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: .8, depthWrite: false })); m.position.y = .07; return m; }; g.ring = R(1.2, .1, 0xffb020); g.add(g.ring); this.goalM = R(4.2, .3, 0x35d0dc); G.scene.add(g, this.goalM); return g;
  },

  // ---- 毎フレーム。親と子の両方で、見た目を動かす ----
  tick(dt) {
    const j = this.is(Roam.job) ? Roam.job : null, on = j?.stage === 'on', t = G.time, S = this.S; if (Duo.guest && j?.kind === 'haul') for (const k of ['r1', 'r2', 'r3']) j[k] = Math.max(0, (j[k] || 0) - dt); G.load = this.mine(j); document.body.classList.toggle('load', G.load); for (const m of Coop.L) m.g.q.load = !!on && j.kind === 'haul' && j.car === m.no + 1; if (G.load && G.nadeOn) Aim.ready(false);
    if (S) { const P = G.player.p; if (this.gone && ((this.gone -= dt) < 0 ? !this.boxed(P, 1.5) : Math.hypot(P.x - S.x, P.z - S.z) > 60)) this.clear(); else this.doors(j?.kind === 'gate' ? j : null, dt); }
    if (on && j.kind === 'twin' && j.pts) [0, 1].forEach(i => { const p = this.panel(i), q = j.pts[(j.got || 0) * 2 + i]; if (!q) return; p.visible = true; p.position.set(q.x, 0, q.z); this.lit(p, i ? j.b : j.a, i, t); });
    if (on && j.kind === 'haul') { const g = this.box(), m = j.car && (G.load ? { p: G.player.p, y: G.body.byaw } : (c => c && { p: c.P.p, y: c.g.byaw })(Coop.by(j.car - 1))); g.visible = true; g.ring.visible = !m; if (m) { g.position.set(m.p.x + Math.sin(m.y) * .56, m.p.y + .62 - (G.load ? G.player.crouch : 0) * .3, m.p.z + Math.cos(m.y) * .56); g.rotation.y = m.y; } else { g.position.set(j.x, 0, j.z); g.ring.scale.setScalar(1 + (t * .8 % 1) * .3); } this.goalM.visible = !!j.to; if (j.to) this.goalM.position.set(j.to.x, .07, j.to.z); }
    if (!on || j.kind !== 'haul') { if (this.safeM?.visible) this.safeM.visible = this.goalM.visible = false; } if (j && own(Trio, j.kind)) Trio.tick(j, on, dt); this.bars(j, on);
  },
  lit(p, on, i, t) { p.ring.material.color.set(on ? 0x4af0a0 : VAULT.C[i]); p.ring.scale.setScalar(on ? 1 : 1 + Math.sin(t * 3) * .03); p.mat.color.set(on ? 0x4af0a0 : VAULT.C[i]).multiplyScalar(on ? 2 : 1 + Math.sin(t * 5) * .4); },
  doors(j, dt) {
    const S = this.S, g = S.g, V = VAULT, P = G.player.p; V.D.forEach((d, i) => {
      const on = j ? j.stage === 'on' && (i ? j.b : j.a) : 1; if (on !== S.on[i]) { S.on[i] = on; Sound.play('gate', { vol: .8, pos: new V3(S.x + (d.x0 + d.x1) / 2, 1, S.z + d.z), ref: 9 }); } S.k[i] = on ? Math.min(1, S.k[i] + dt / .7) : Math.max(0, S.k[i] - dt / .35); const k = S.k[i], b = S.d[i]; g.dr[i].position.y = -2.62 * k; b.y1 = k > .98 ? -1 : 2.6 * (1 - k); b.y0 = b.y1 - 2.6;
      g.lamp[i].material.color.set(on ? 0x40f090 : 0xff3040).multiplyScalar(2); g.line[i].color.set(V.C[i]).multiplyScalar(on ? 1.8 : .55); const z = P.z - S.z - d.z, x = P.x - S.x; if (k < .98 && P.y < b.y1 - .1 && x > d.x0 && x < d.x1 && Math.abs(z) < .4) P.z = S.z + d.z + (z < 0 ? -.42 : .42); // 閉まる扉に挟まれたら、近いほうへ押し出す
    }); g.wheel.rotation.z = j ? (j.step > 1 ? 9 : (j.k || 0) * 9) : 9; const show = !!j; [V.A, V.B].forEach((q, i) => { const p = this.panel(i); p.visible = show; p.position.set(S.x + q.x, 0, S.z + q.z); p.rotation.y = 0; if (show) this.lit(p, i ? j.b : j.a, i, G.time); });
  },
  // 進みぐあいの棒。自分の持つ力、鍵、金庫
  bars(j, on) { if (!j || own(Trio, j.kind)) return; $('bossbar').hidden = true; const k = !on ? 0 : j.kind === 'gate' ? (j.step === 1 ? j.k : 0) : j.kind === 'twin' ? j.k : j.car ? 1 - j.k : 0; $('prog').hidden = !(k > .01); $('prog').firstElementChild.style.transform = `scaleX(${clamp(k || 0, 0, 1)})`; },

  // ---- 近くで使うもの ----
  near(P) {
    const j = Roam.job; if (j?.kind !== 'haul' || j.stage !== 'on') return null; if (G.load) return { id: 'hput', act: 'hput', label: '金庫を置く' }; if (j.car || Math.hypot(j.x - P.x, j.z - P.z) > 2.2 || P.y > 1.2) return null; const r = Math.ceil(j['r' + (Coop.no + 1)] || 0); return r ? { id: 'hrest' + r, act: 'closed', label: `腕を休める　あと${r}秒` } : { id: 'hlift', act: 'hlift', label: '金庫を持つ' };
  },
  // ---- 画面の案内。2人の立場によって、別々の文と目印を出す ----
  role(j) {
    const P = G.player.p, A = q => Math.hypot(P.x - q.x, P.z - q.z), L = Duo.pals(), wait = !L.length, D = q => Math.min(1e9, ...L.map(m => Math.hypot(m.P.p.x - q.x, m.P.p.z - q.z))); if (own(Trio, j.kind)) return Trio.role(j, L); if (j.kind === 'haul') { const l = `届け先まで ${Roam.far(j.to)}m`; return wait ? ['相手を待つ', null] : G.load ? D(P) > PAIRT.near - 5 ? ['相手が離れている　そばで待つ', j.to] : [`金庫を運ぶ　${l}`, j.to] : j.car ? [`${Coop.name(j.car - 1)}を守る　${l}`, j.to] : [`金庫を持つ　${l}`, j]; }
    if (j.kind === 'twin') { const q = j.pts && [0, 1].map(i => j.pts[(j.got || 0) * 2 + i]); if (!q?.[1]) return ['', null]; const i = A(q[0]) < 2.1 ? 0 : A(q[1]) < 2.1 ? 1 : -1, n = `鍵 ${j.got || 0}/3　`; if (wait) return [n + '相手を待つ', null]; if (i >= 0) return [n + (j.a && j.b ? 'そのまま離れない' : '相手がもう片方に着くまで待つ'), null]; const m = this.share(q, L); if (m < 0) return [n + '鍵を押さえる2人を守る', q[0]]; return [n + `${m ? '水色' : '黄色'}の鍵の輪に立つ`, q[m]]; }
    if (!this.S) return ['保管庫へ', null]; const V = VAULT, a = this.L(V.A), b = this.L(V.B), d = V.D.map(d => this.L({ x: (d.x0 + d.x1) / 2, z: d.z })), r = this.room(P), dup = (q, r, n) => L.some(m => m.no < Coop.no && this.room(m.P.p) === n && Math.hypot(m.P.p.x - q.x, m.P.p.z - q.z) < r), onA = A(a) < 2.1 && !dup(a, 2.1, 0), onB = A(b) < 1.9, redo = j.step === 1 && r !== 1 && !L.some(m => this.room(m.P.p) === 1), s = redo ? 0 : j.step || 0; if (wait) return ['相手を待つ', null]; // redo: 中の人が倒れて外へ戻った。表からやり直す
    if (redo && r === 2) return ['いったん裏の扉から外へ出る', d[1]];
    if (s === 0) return r ? ['奥の水色の操作盤に立つ', b] : onA ? ['扉を開けている　相手を中へ', null] : L.some(m => this.room(m.P.p) === 1) ? ['中の人を待つ　まわりを守る', null] : j.a ? ['開いた扉から中へ入る', d[0]] : A(a) < D(a) ? ['黄色の操作盤に立って扉を開ける', a] : ['扉の前で待つ', d[0]];
    if (r === 1 && s < 3) return onB ? [s === 2 ? '相手が出るまで離れない' : '裏の扉を開けている　窓から援護', null] : D(b) < 1.9 ? ['窓から援護する', null] : ['水色の操作盤に立つ', b]; if (s === 1) return r === 2 ? [`金庫を開ける　${Math.floor(j.k * 100)}%`, this.L(V.safe)] : ['裏へ回って金庫室へ入る', d[1]]; if (s === 2) return r === 2 ? ['裏の扉から外へ出る', d[1]] : ['相手が出るのを待つ', null];
    return r ? ['表の扉が開いたら外へ', d[0]] : onA ? ['扉を開けている　相手を待つ', null] : [L.some(m => this.room(m.P.p)) ? '黄色の操作盤で相手を外へ出す' : '外で合流する', a];
  },
  // 持ち場の分担。全員の歩く距離がいちばん短くなる組み合わせの、自分の持ち場。余った人は -1
  share(q, L) { const W = [G.player.p, ...L.map(m => m.P.p)], n = Math.min(q.length, W.length); let bs = 1e9, me = -1; const go = (i, used, s, mine) => { if (s >= bs) return; if (used.length === n || i === W.length) { if (used.length === n) { bs = s; me = mine; } return; } q.forEach((p, k) => { if (!used.includes(k)) go(i + 1, [...used, k], s + Math.hypot(W[i].x - p.x, W[i].z - p.z), i ? mine : k); }); if (W.length - i > n - used.length) go(i + 1, used, s, mine); }; go(0, [], 0, -1); return me; },
  goal(j) { return this.role(j)[0]; }, aim(j) { return this.role(j)[1]; },
};
for (const k of ['gate', 'twin', 'haul']) { Quest[k] = (j, dt, D, mine) => Pair[k](j, dt, D, mine); Quest[k].own = 1; }
Roam.DO.hlift = () => Duo.guest ? Duo.send('ak', ['lift']) : Pair.lift(1); Roam.DO.hput = () => Duo.guest ? Duo.send('ak', ['put']) : Pair.put(Roam.job);
Roam.ACT.hlift = 'M5 11h14v9H5zM12 9V2M8.500 5.500L12 2l3.500 3.500'; Roam.ACT.hput = 'M5 13h14v8H5zM12 2v8M8.500 6.500L12 10l3.500-3.500';
