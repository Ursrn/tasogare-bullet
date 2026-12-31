// 侵入禁止区域 東街区の知らせ、音、レーダー、地図
// 音は「遠くの銃声、サイレン、ヘリ、車、人の声、店、火」。どれも間をあけて鳴らし、近づくほど大きくなる
Object.assign(Term.Amb.loops, {
  // 高く低くゆれる、遠くのサイレン
  wsiren: { dur: 6, sr: 11025, n: 1, vol: .3, voice(d, sr) { let p = 0, a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, f = 640 + 260 * Math.sin(t * 2.0944); p += f / sr; const x = Math.tanh(Math.sin(p * 6.2832) * 1.6); a += .22 * (x - a); b += .22 * (a - b); d[i] = b * .5; } fSeam(d, sr); } },
  // ヘリの羽根
  wheli: { dur: 4, sr: 11025, n: 1, vol: .6, voice(d, sr) { let l = 0, m = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, k = t * 12.5 % 1; l += .16 * (fNz() - l); m += .05 * (l - m); const e = Math.exp(-k * 7); d[i] = (l * 1.6 + Math.sin(k * 6.2832 * 5) * .5) * e * .55 + m * 1.4 + Math.sin(t * 6.2832 * 96) * .03; } } },
  // 燃える音
  wfire: { dur: 4, sr: 16000, n: 1, vol: .5, voice(d, sr) { let l = 0, c = 0; for (let i = 0; i < d.length; i++) { const n = fNz(); l += .06 * (n - l); if (Math.random() < .0009) c = rand(.3, 1); c *= .985; d[i] = l * 1.1 * (.7 + .3 * Math.sin(i / sr * 9.42)) + n * c * .7; } fSeam(d, sr); } },
  // 店の奥で鳴っている、古いラジオ
  wshop: { dur: 8, sr: 11025, n: 1, vol: .3, voice(d, sr) { const S = [0, 4, 7, 9, 7, 4, 2, 4, 0, -3, 0, 2, 4, 2, 0, -5]; let l = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, n = Math.floor(t * 2) % 16, q = t * 2 % 1, f = 392 * 2 ** (S[n] / 12), x = (Math.sin(6.2832 * f * t) + Math.sin(6.2832 * f * 2 * t) * .35) * Math.exp(-q * 2.6) * Math.min(1, q * 40) * .32 + Math.sin(6.2832 * 98 * 2 ** ((n >> 2) % 2 ? 5 / 12 : 0) * t) * .16; l += .5 * (x - l); d[i] = l + fNz() * .012; } fSeam(d, sr); } },
});
Object.assign(FSFX, {
  // 遠くの撃ち合い。壁に当たって、にごって届く
  wfar: [2.6, sr => { let l = 0, m = 0; const n = 2 + Math.random() * 6 | 0, T = []; let t0 = .05; for (let i = 0; i < n; i++) { T.push([t0, rand(.5, 1)]); t0 += Math.random() < .25 ? rand(.3, .6) : rand(.09, .14); } return t => { const x = fNz(); let e = 0; for (const [a, g] of T) for (const [o, k, q] of [[0, 1, 26], [.17, .34, 13], [.38, .16, 8]]) { const u = t - a - o; if (u > 0) e += g * k * Math.exp(-u * q); } l += .13 * (x - l); m += .3 * (l - m); return m * e * 2.1; }; }, 5],
  // 腹にひびく、遠くの爆発
  wboom: [3, () => { let l = 0, m = 0; return t => { l += .035 * (fNz() - l); m += .2 * (l - m); return m * (Math.exp(-t * 2.2) * Math.min(1, t * 30) + .4 * Math.exp(-Math.abs(t - .7) * 4)) * 4.6; }; }, 2],
});
FAMB.f_war.odd.push(['wfar', 27, .8, 95], ['wboom', 110, .7, 120]); FAMB.f_seal.odd.push(['wfar', 52, .55, 130]);
Object.assign(War, {
  // 区域へ入ったとき、街区が替わったとき
  ui(dt, P) {
    const k = Fz.key === 'f_war', b = k ? WARD.block(P.x, P.z) : null; this.sound(dt, P, k); if (!k) { this.inn = 0; return; } if (!this.inn && G.state === 'play') { this.inn = 1; this.bk = b; this.bkT = 0; G.banner('進入禁止区域', '戦闘区域　武装勢力と政府軍が交戦中'); Sound.play('frise', { vol: .4 }); if (!Life.n('warIn')) { Life.stat('warIn'); G.later(4.6, () => G.feed('政府軍は、撃たないかぎり撃ってこない')); G.later(8.4, () => G.feed('帰り道は、検問の先の緑の灯り「退避口」')); } }
    if (b !== this.bk) { if ((this.bkT = (this.bkT || 0) + dt) > .7 && G.state === 'play') { this.bk = b; this.bkT = 0; if (b) this.sign(b); } } else this.bkT = 0;
  },
  who(b) { return b.fac === 'N' ? (this.hold[b.id] || []).map(f => WFAC[f].name).join(' × ') || '抗争地帯' : WFAC[b.fac].name; },
  sign(b) { const e = $('dist'), c = WFAC[b.fac].col; e.hidden = false; e.innerHTML = `<b>${b.name}</b><i><span style="color:${c}">■</span> <span style="letter-spacing:.06em">${this.who(b)}　危険度 ${'●'.repeat(b.lv)}${'○'.repeat(5 - b.lv)}</span></i>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  // ---- 音 ----
  sound(dt, P, on) {
    if ((this.sdT = (this.sdT || 0) - dt) > 0) return; this.sdT = .25; const A = Term.Amb, t = G.time, inn = City.here ? .45 : 1, ev = (n, gap, len, k) => { const q = (this.evs ||= {})[n] ||= { at: t + rand(gap * .25, gap * .8), len }; let v = 0; if (t > q.at + q.len) q.at = t + gap * rand(.6, 1.5); else if (t > q.at) v = Math.sin((t - q.at) / q.len * Math.PI) ** 1.4 * k; return v * inn; };
    const hot = this.fights.length ? 1.5 : 1; A.set('wsiren', on ? ev('wsiren', 75, 19, .4 * hot) : 0); A.set('wheli', on ? ev('wheli', 105, 26, .6) : 0);
    if (!this.fires) { this.fires = []; for (const a of World.prefabs.fire?.cells.values() || []) for (const { m } of a) if (m[12] > WARD.x0) this.fires.push([m[12], m[14]]); this.open = WARD.spots.filter(s => s.k === 'shop' || s.k === 'in' && s.b !== 'danchi').map(s => [s.x, s.z]); }
    const near = (L, r) => { let b = 1e9; for (const [x, z] of L) b = Math.min(b, Math.hypot(x - P.x, z - P.z)); return clamp(1 - b / r, 0, 1) ** 1.5; }; A.set('wfire', on ? near(this.fires, 17) : 0); A.set('wshop', on && !this.fights.length ? near(this.open, 19) * .8 : 0); let v = 0; for (const u of this.live) if (u.fac === 'V' && !u.scare && u.d < 26) v += .16; A.set('fcrowd', on ? Math.min(.7, v) * (Life.phase() === 'night' ? .6 : 1) : 0);
  },
  hush() { for (const k of ['wsiren', 'wheli', 'wfire', 'wshop', 'fcrowd']) Term.Amb.set(k, 0); this.inn = 0; },
  // ---- 小さなレーダー。地面の座標で描く ----
  radar(c) {
    if (!this.on || Fz.key !== 'f_war') return; const P = G.player.p, edge = (q, r = 18.6) => { const x = q.x - P.x, z = q.z - P.z, l = Math.hypot(x, z) || 1, m = Math.min(1, r / l); return [P.x + x * m, P.z + z * m, l]; }; for (const u of this.live) if (u.alive && u.d < 22) { if (u.fac === 'G' && !this.hates(u)) { c.fillStyle = '#62cc78'; c.fillRect(u.p.x - .95, u.p.z - .95, 1.9, 1.9); } else if (u.fac === 'V') { c.fillStyle = '#fff'; c.beginPath(); c.arc(u.p.x, u.p.z, .8, 0, 7); c.fill(); } }
    for (const r of this.rides) if (r.on && Math.hypot(r.x - P.x, r.z - P.z) < 24) { c.save(); c.translate(r.x, r.z); c.rotate(-r.yaw); c.fillStyle = WFAC[r.fac].col; c.fillRect(-1.1, -2.3, 2.2, 4.6); c.restore(); }
    for (const f of this.fights) { const [x, z, l] = edge(f); if (l > 110) continue; const k = .5 + .5 * Math.sin(G.time * 7); c.strokeStyle = '#ff7a2a'; c.lineWidth = .7; c.beginPath(); c.arc(x, z, 1.5 + k * 1.6, 0, 7); c.stroke(); c.fillStyle = '#ff7a2a'; c.beginPath(); c.arc(x, z, 1.2, 0, 7); c.fill(); } { const [x, z] = edge(WARD.exit); c.fillStyle = '#20e080'; c.save(); c.translate(x, z); c.rotate(-G.player.yaw); c.beginPath(); c.moveTo(0, -2.2); c.lineTo(2, 1.4); c.lineTo(-2, 1.4); c.fill(); c.restore(); }
  },
  // ---- 地図 ----
  draw(g, X, Z, s, V, full) {
    const R = (x0, z0, x1, z1) => { const a = [X({ x: x0, z: z0 }), Z({ x: x0, z: z0 })], b = [X({ x: x1, z: z1 }), Z({ x: x1, z: z1 })]; return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]; }, F = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif', T = (t, x, y, px, col, w = 7) => { g.font = `900 ${px}px ${F}`; g.lineWidth = w; g.strokeStyle = '#0b090e'; const h = g.measureText(t).width / 2 + 5; x = clamp(x, h, g.canvas.width - h); g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (!full && !Life.n('v_f_war')) { g.restore(); return; } for (const b of WARD.blocks) { const r = R(b.x0 + 2, b.z0 + 2, Math.min(b.x1, WARD.x1) - 2, b.z1 - 2), c = WFAC[b.fac].col; g.globalAlpha = .2; g.fillStyle = c; g.fillRect(...r); if (b.fac === 'N') { g.beginPath(); g.rect(...r); g.save(); g.clip(); g.globalAlpha = .25; g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); for (let i = -r[3]; i < r[2]; i += 22) { g.moveTo(r[0] + i, r[1] + r[3]); g.lineTo(r[0] + i + r[3], r[1]); } g.stroke(); g.restore(); } g.globalAlpha = .9; g.strokeStyle = c; g.lineWidth = full ? 3 : 2; g.strokeRect(...r); g.globalAlpha = 1; if (full) { const x = r[0] + r[2] / 2, O = [...PLACES.filter(p => !p.hide), ...WARD.checks, ...Object.values(WARD.bases), WARD.exit].map(q => [X(q), Z(q)]); let y = 0, bs = -1; for (const k of [.5, .2, .82, .35, .66]) { const v = r[1] + r[3] * k; let n = 60; for (const [a, c] of O) if (Math.abs(a - x) < 80) n = Math.min(n, Math.abs(c - v)); if (n > bs) { bs = n; y = v; } } T(b.name, x, y - 13, 25, '#fff'); T(this.who(b), x, y + 16, 19, c, 6); } }
    if (full) {
      for (const q of WARD.sites) { if (['hq', 'exit'].includes(q.k) || PLACES.some(p => !p.hide && Math.hypot(p.x - q.x, p.z - q.z) < 14)) continue; const x = X(q), y = Z(q); g.fillStyle = '#e8e2d4'; g.strokeStyle = '#0b090e'; g.lineWidth = 4; g.fillRect(x - 6, y - 6, 12, 12); g.strokeRect(x - 6, y - 6, 12, 12); }
      for (const k in WARD.bases) { const b = WARD.bases[k], x = X(b), y = Z(b); g.fillStyle = WFAC[k].col; g.strokeStyle = '#0b090e'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 19); g.lineTo(x + 17, y - 9); g.lineTo(x + 13, y + 15); g.lineTo(x - 13, y + 15); g.lineTo(x - 17, y - 9); g.closePath(); g.stroke(); g.fill(); g.font = `900 20px ${F}`; g.fillStyle = '#0b090e'; g.fillText(WFAC[k].mark, x, y + 1); }
      for (const q of WARD.checks) { const x = X(q), y = Z(q); g.fillStyle = '#62cc78'; g.strokeStyle = '#0b090e'; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 15, y - 15, 30, 30, 6); g.stroke(); g.fill(); g.fillStyle = '#0b090e'; g.font = `900 19px ${F}`; g.fillText('検', x, y + 1); } { const x = X(WARD.exit), y = Z(WARD.exit); g.fillStyle = '#20e080'; g.strokeStyle = '#0b090e'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); g.fill(); T('退避口', x + 8, y + 27, 20, '#8affc4', 6); }
      for (const [t, x, z] of [['銀砂大通り', 1435, -12], ['中央通り', 1290, 100], ['高架道路', 1380, -140], ['南通り', 1440, 55]]) T(t, X({ x, z }), Z({ x, z }), 17, '#b8b4c4', 5);
    }
    for (const f of this.on ? this.fights : []) { const x = X(f), y = Z(f); g.strokeStyle = '#ff7a2a'; g.lineWidth = 5; for (const r of [15, 25]) { g.globalAlpha = r > 20 ? .5 : 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 5; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x - 8 * q, y - 8); g.lineTo(x + 8 * q, y + 8); g.stroke(); } if (full) T('交戦中', x, y - 36, 21, '#ffb07a', 6); } g.restore();
  },
});
// 画面のふちの暗さ。東街区でいちばん濃く、撃たれた直後と体力の少ないときは、さらに狭まる
Post.dark = () => { const k = Fz.key, P = G.player; if (Base.on || (k !== 'f_war' && k !== 'f_seal')) return 0; return Math.min(1, (k === 'f_war' ? .82 : .5) * (City.here ? .9 : 1) + (P.hp < 45 ? .14 : 0) + (P.hurtT < .6 ? .12 : 0)); };
// ---- つなぎ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }; wrap(War, 'stop', function (g) { g(); this.hush(); });
  wrap(Guide, 'radar', function (g, c) { War.radar(c); g(c); });
  wrap(Fz, 'noise', function (g, c, X, Z, s, on) { const full = Home.V?.id === 'ward'; if (!full) g(c, X, Z, s, on); War.draw(c, X, Z, s, Home.V, full); });
}
Home.VIEWS.ward = { id: 'ward', name: '東街区', rot: 1, x0: 1214, x1: 1460, z0: -168, z1: 146 };
FEATS.push({ id: 'war1', name: '東街区', text: '進入禁止区域の東街区に足を踏み入れる', k: 'warIn', n: 1 }, { id: 'war2', name: '五つ巴', text: '東街区で武装勢力を50人倒す', k: 'warK', n: 50 });
