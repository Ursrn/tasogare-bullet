// 極光市中央駅の音：効果音、発車メロディ、人のざわめき、店ごとの音、構内アナウンス、舞台の演奏
const TSFX = (() => {
  const S = Math.sin, E = Math.exp, T = 6.2832, nz = () => Math.random() * 2 - 1, bel = (f, q, d) => q < 0 ? 0 : (S(q * f * T) + S(q * f * 2.01 * T) * .35 + S(q * f * 3.98 * T) * .12) * E(-q * d) * Math.min(1, q * 220), seq = (L, d, v) => () => t => { let s = 0; for (const [w, f] of L) if (t >= w && t < w + 5 / d) s += bel(f, t - w, d); return s * v; }, m = n => 440 * 2 ** ((n - 69) / 12), mel = (st, L, v = .2, d = 3.4) => seq(L.map(([w, n]) => [w * st, m(n)]), d, v);
  return {
    gatebeep: [.22, () => t => (t < .07 ? S(t * 1975 * T) : t > .09 && t < .19 ? S(t * 2637 * T) : 0) * .35], pinpon: [2, seq([[0, 988], [.42, 784]], 2.6, .32)], liftbell: [1.6, seq([[0, 1175], [.16, 1568]], 3, .26)],
    airdoor: [1.1, () => { let l = 0; return t => { l += .5 * (nz() - l); return (l * .6 * Math.min(1, t * 30) * E(-Math.abs(t - .16) * 5.5) + S(t * 190 * T) * .05 * (t < .8 ? 1 : 0) + (t > .82 ? nz() * E(-(t - .82) * 60) * .5 : 0)) * .9; }; }],
    lifthum: [2.6, () => { let l = 0; return t => { const e = Math.sin(Math.min(1, t / 2.6) * Math.PI); l += .04 * (nz() - l); return (S(t * (92 + 26 * e) * T) * .3 + S(t * (184 + 52 * e) * T) * .1 + l * .8) * e * .6; }; }],
    // 発車メロディ。路線ごとに3種
    mel1: [4.6, mel(.21, [[0, 67], [1, 71], [2, 74], [3, 79], [5, 78], [6, 74], [7, 76], [9, 72], [10, 74], [11, 71], [12, 67], [12, 74], [12.1, 79]])], mel2: [4.6, mel(.17, [[0, 74], [0, 62], [2, 81], [3, 78], [4, 86], [7, 85], [8, 81], [9, 83], [11, 79], [12, 76], [13, 81], [15, 86], [15, 74], [15.1, 90]])], mel3: [4.2, mel(.19, [[0, 72], [1, 76], [2, 79], [3, 76], [4, 81], [6, 79], [7, 76], [8, 77], [9, 74], [10, 79], [11, 83], [12, 84], [12, 76], [12.1, 88]])],
    // 話し声に似せた放送の声
    anno: [3.4, sr => { let p = 0, a = 0, b = 0, c = 0, d = 0, n = 0, F = [500, 1500], up = 0; return t => { if (t >= n) { n = t + .1 + Math.random() * .1; F = [[750, 1200], [320, 2500], [350, 1300], [520, 1950], [500, 900]][Math.random() * 5 | 0]; up = Math.random() < .12 ? 0 : 1; } const f = 232 + S(t * 2.1) * 22 - t * 9; p = (p + f / sr) % 1; const x = (p < .5 ? 1 - p * 4 : p * 4 - 3) * .5 + (p < .06 ? 1 : 0), k = (X, y, z, fr) => { const r = .985, w = 2 * S(Math.PI * fr / sr); y += w * (X - z - y * .16); z += w * y; return [y, z]; }; [a, b] = k(x, a, b, F[0]); [c, d] = k(x, c, d, F[1]); return Math.tanh((a * .5 + c * .35) * .5) * up * Math.min(1, t * 9, (3.4 - t) * 4) * .5; }; }],
    clap: [2.8, () => { const h = Array.from({ length: 90 }, () => [Math.random() * 2.3, .3 + Math.random() * .7]); let l = 0; return t => { let e = 0; for (const [w, g] of h) { const q = t - w; if (q >= 0 && q < .05) e += g * E(-q * 130); } l += .55 * (nz() - l); return l * e * .5; }; }], pan: [.9, () => { let l = 0; return t => { const n = nz(); l += .3 * (n - l); return (n - l) * E(-t * 3.4) * .25 * Math.min(1, t * 40) + S(t * 2310 * T) * E(-t * 16) * .08; }; }], cup: [.5, seq([[0, 3120], [.05, 4210]], 16, .12)], chew: [.24, () => { let l = 0; return t => { l += .3 * (nz() - l); return l * E(-Math.abs(t - .05) * 40) * .8; }; }, 3], sip: [.7, () => { let l = 0, k = 0; return t => { const n = nz(); l += .5 * (n - l); k += .2 * (l - k); return (l - k) * Math.sin(Math.min(1, t / .6) * Math.PI) * (.6 + .4 * S(t * 60)) * .5; }; }],
    drip: null, arc: [.9, () => { const L = Array.from({ length: 6 }, (_, i) => [i * .13, 330 * 2 ** ([0, 4, 7, 12, 9, 16][Math.random() * 6 | 0] / 12) * 2]); return t => { let s = 0; for (const [w, f] of L) { const q = t - w; if (q >= 0 && q < .12) s += Math.sign(S(q * f * T)) * E(-q * 14); } return s * .13; }; }, 3], drop: [.4, () => t => S(T * (900 * t + 1400 * t * t)) * E(-t * 16) * .3],
  };
})();
delete TSFX.drip;
// 駅の音は、駅に近づいてから少しずつ作る。間に合わないときは鳴らす直前に作る
{ const f = Sound.play; Sound.play = function (n, o) { if (TSFX[n] && this.ctx && !this.buf[n]) this.gen(n, ...TSFX[n]); return f.call(this, n, o); }; }

Term.Amb = {
  // 小さな音の輪。f(i, sr): 波形を1声ずつ足していく
  loops: {
    crowd: { dur: 7, sr: 16000, n: 12, vol: .34, voice(d, sr) { const L = d.length, f = rand(105, 250), w = f / sr, fo = f < 160 ? 620 : 860; let p = Math.random(), e = 0, t = 0, g = 0, a = 0, b = 0, sp = Math.random() < .6 ? 1 : 0; for (let i = 0; i < L; i++) { if (i >= t) { t = i + sr * rand(.09, .24); if (Math.random() < .12) sp = Math.random() < .55 ? 1 : 0; g = sp * rand(.2, 1); } e += .0016 * (g - e); p += w * (1 + .06 * Math.sin(i * .0011)); p -= p | 0; const x = (p < .5 ? p : 1 - p) * 4 - 1 + (Math.random() - .5) * .3, k = 6.2832 * fo / sr; a += k * (x - b - a * .5); b += k * a; const q = Math.min(1, i / 1600, (L - i) / 1600); d[i] += b * e * .05 * q; } } },
    esc: { dur: 2, sr: 11025, n: 1, vol: .5, voice(d, sr) { let l = 0; const L = d.length; for (let i = 0; i < L; i++) { const t = i / sr; l += .12 * (Math.random() * 2 - 1 - l); const k = t * 5 % 1; d[i] = (Math.sin(t * 100 * 6.2832) * .12 + Math.sin(t * 150 * 6.2832) * .06 + l * .35 * (.5 + Math.exp(-k * 14))) * .6; } } },
    cook: { dur: 4, sr: 22050, n: 1, vol: .42, voice(d, sr) { let l = 0, g = .4; const L = d.length; for (let i = 0; i < L; i++) { const n = Math.random() * 2 - 1; l += .35 * (n - l); if (Math.random() < .0009) g = rand(.25, 1); d[i] = (n - l) * .16 * g + (Math.random() < .0011 ? n * .7 : 0); d[i] *= Math.min(1, i / 900, (L - i) / 900); } } },
  },
  SHOP: { burger: ['cook', 1, 'pan', 5], resto4: ['cook', .8, 'pan', 7], bakery: ['cook', .35, 'cup', 9], cafe4: ['cook', .3, 'cup', 4], grand: ['cook', .22, 'cup', 6], sky: ['cook', .15, 'cup', 5], kissa: [null, 0, 'drop', 2.6], lounge: [null, 0, 'cup', 9], book: [null, 0, 'flip', 5], game: [null, 0, 'arc', 1.3], store: [null, 0, 'gatebeep', 7], super: [null, 0, 'gatebeep', 5], gadget: [null, 0, 'uiTab', 6], event: [null, 0, 'cup', 20] },
  g: {}, warm: null,
  start(k) { const c = Sound.ctx, L = this.loops[k]; if (!c || this.g[k]) return; if (!L.b) { L.b = c.createBuffer(1, L.dur * L.sr | 0, L.sr); L.i = 0; } if (L.i < L.n) { L.voice(L.b.getChannelData(0), L.sr); L.i++; return; } const s = c.createBufferSource(), g = this.g[k] = c.createGain(); s.buffer = L.b; s.loop = true; g.gain.value = 0; s.connect(g).connect(Sound.master); s.start(0, rand(L.dur)); g.s = s; },
  set(k, v) { const g = this.g[k]; if (!g) return v > .01 ? this.start(k) : 0; v *= this.loops[k].vol; if (Math.abs(v - (g.v ?? 0)) > .006) { g.v = v; g.gain.setTargetAtTime(v, Sound.ctx.currentTime, .5); } },
  off() { for (const k in this.g) this.set(k, 0); },
  tick(dt) {
    const c = Sound.ctx; if (!c || c.state !== 'running') return; if ((this.wT = (this.wT || 0) - dt) < 0) { this.wT = .12; const n = Object.keys(TSFX).find(k => !Sound.buf[k]); if (n) Sound.gen(n, ...TSFX[n]); }
    if ((this.t = (this.t || 0) - dt) > 0) return; this.t = .2; const P = G.player.p, inn = Term.fl != null, h = City.here?.term ? City.here.shop : null, ride = G.rider === Term.Ride || G.rider === Rail;
    const q = Life.phase(), n = { dawn: 1, noon: .85, dusk: .9, night: .45 }[q]; this.set('crowd', ride ? .12 : inn ? n * ({ c: 1, b: .8, s: .7, o: .35, p: .75, m: .8, g: .4 }[Term.fl] ?? .5) * (h ? .5 : 1) : Term.near() ? .16 * n : 0);
    let b = 1e9; for (const r of Term.lanes) { const x = r.X ? clamp(P.x, Math.min(r.a, r.a + r.dir * r.run), Math.max(r.a, r.a + r.dir * r.run)) : r.c, z = r.X ? r.c : clamp(P.z, Math.min(r.a, r.a + r.dir * r.run), Math.max(r.a, r.a + r.dir * r.run)), k = clamp((r.X ? (x - r.a) : (z - r.a)) * r.dir / r.run, 0, 1); b = Math.min(b, Math.hypot(P.x - x, P.z - z, (P.y - lerp(r.y0, r.y1, k)) * 1.6)); } this.set('esc', ride ? 0 : Math.max(0, 1 - b / 9) ** 1.5);
    const A = h && this.SHOP[h], open = h && Folk.open('t_' + h); this.set('cook', A && A[0] && open ? A[1] : 0); if (A && open && (this.sT = (this.sT || 1) - .2) < 0) { this.sT = A[3] * rand(.6, 1.5); Sound.play(A[2], { vol: { gatebeep: .1, uiTab: .16, arc: .3, flip: .35, drop: .3 }[A[2]] || .28, rate: rand(.9, 1.1), rev: h === 'kissa' ? .6 : .1 }); }
  },
};
// 高さの正しい音をその場で鳴らす。演奏に使う
Term.note = function (n, at, len, vol = .12, kind = 'piano') {
  const c = Sound.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime + at, f = 440 * 2 ** ((n - 69) / 12), g = c.createGain(), L = kind === 'piano' ? [[1, 1, 'triangle'], [2, .3, 'sine'], [3, .1, 'sine']] : [[1, .6, 'sawtooth'], [1.004, .6, 'sawtooth'], [2, .2, 'sine']], lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'piano' ? 3200 : 1500;
  if (kind === 'piano') { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len + 1.1); } else { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.35, len * .4)); g.gain.setValueAtTime(vol, t + len); g.gain.linearRampToValueAtTime(0, t + len + .5); }
  for (const [r, a, ty] of L) { const o = c.createOscillator(), q = c.createGain(); o.type = ty; o.frequency.value = f * r; q.gain.value = a; o.connect(q).connect(lp); o.start(t); o.stop(t + len + 1.2); } lp.connect(g); g.connect(Sound.master); const r = c.createGain(); r.gain.value = .5; g.connect(r).connect(Sound.rev); (this.notes ||= []).push(g); if (this.notes.length > 200) this.notes.splice(0, 100);
};
Term.hush = function () { const c = Sound.ctx; for (const g of this.notes || []) { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .12); } this.notes = []; };

// ---- 構内アナウンス ----
const TANNO = {
  any: ['極光市中央駅をご利用いただき、ありがとうございます。お出かけの際は、お忘れ物のないようお気をつけください', 'エスカレーターでは、手すりにおつかまりになり、立ち止まってご利用ください', '駅構内は安全区域です。武器のご使用は、固くお断りいたします', '案内所は、3階中央コンコース、光の輪の真下にございます', '迷子のお子さまのお知らせです。赤い風船をお持ちの方は、3階の案内所までお越しください'],
  dawn: ['おはようございます。ただいま通勤と通学のお客さまで、2階ホームが混み合っております', '地下1階、麦ノ音では、朝の焼きたてパンをご用意しております'], noon: ['4階商業フロアでは、全店が営業しております。どうぞごゆっくりお買い物をお楽しみください', '観光のお客さまへ。3階の観光案内所で、極光市の街あるき地図を配っております'], dusk: ['5階展望スペースから、夕焼けがご覧いただけます', '5階、天蓋とラウンジ薄明が、まもなく夜の営業を始めます'], night: ['夜の部の営業は、4階と5階の一部のお店、地下1階のルミマートでございます', '本日も極光市中央駅をご利用いただき、ありがとうございました。夜間は足もとにお気をつけください'],
};
Object.assign(Term, {
  anT: 14,
  say(t, quiet) { const e = $('tsay'); if (!e || G.state !== 'play') return; e.textContent = t; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); this.sayT = 7; this.anT = Math.max(this.anT, 24); if (!quiet) Sound.play('anno', { vol: .16, rev: .5, delay: .9 }); },
  announce(dt) { if (this.sayT > 0 && (this.sayT -= dt) <= 0) $('tsay').hidden = true; if (this.fl == null || G.rider || Talk.on || G.state !== 'play') return; if ((this.anT -= dt) < 0) { this.anT = rand(38, 70); Sound.play('pinpon', { vol: .22, rev: .5 }); this.say(pick(Math.random() < .5 ? TANNO.any : TANNO[Life.phase()])); } },
});
