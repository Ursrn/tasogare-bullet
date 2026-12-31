// 旧払暁市のしくみ：区域の切り替え、門と出口、LINK≡の通信障害、音、窓の人影、闘技場と賭場
// 区域の鍵 f_slum、f_ruin、f_seal は FWARDS と同じ。f_under は地下鉄跡と保守通路
const FUNDER = { id: 'f_under', name: '地下鉄跡', en: 'ABANDONED SUBWAY' };
const FHOLE = [955, -36, 965.5, -14], FESC = { x: 676, z: 130, yaw: -Math.PI / 2 };
// 都市への出入り口。to: 着く場所
const FGO = {
  f_out_k: { x: 512, z: 25.25, yaw: Math.PI / 2, n: '極光市', s: '通信が戻った' }, f_out_y: { x: -386, z: 86, yaw: -Math.PI / 2, n: '夕闇市', s: '通信が戻った' },
  f_in_k: { x: 674, z: 25, yaw: -Math.PI / 2, n: '旧払暁市', s: 'ここから先、LINK≡はつながらない' }, f_in_y: { x: 674, z: 86, yaw: -Math.PI / 2, n: '旧払暁市', s: 'ここから先、LINK≡はつながらない' },
};
// 地下闘技場の3試合
const FCAGE = [
  { n: '一の檻　六人抜き', kind: 'sweep', lv: 1, at: 4, hard: 3, pay: 620, text: '闘技場「鉄檻」の試合。檻の中の六人を全員倒す。' },
  { n: '二の檻　賞金首', kind: 'bounty', lv: 6, at: 6, hard: 4, pay: 980, text: '闘技場「鉄檻」の試合。名のある賞金首と、その手下を倒す。' },
  { n: '三の檻　檻の主', kind: 'dread', lv: 12, at: 9, hard: 5, pay: 2100, text: '闘技場「鉄檻」の試合。負け知らずの大物を倒す。' },
];
// 空の色。いまの時間帯の色を、区域ごとの色へ寄せる
const FSKY = {
  f_slum: { mul: .72, sat: .92, tint: [1.12, .9, 1.02], sun: .62, hemi: .92, dens: .0085, win: [1.1, 1.7], sign: [1.25, 1.7], lit: 2.5, glow: [1, 1.7], neon: C3(.56, .19, .2), gun: .9, aer: 1.05, fog: C3(.34, .13, .2), fk: .34, blm: 1, gsat: 1.13, lift: C3(.012, .004, .014), gain: C3(1.03, .985, .97) },
  f_ruin: { mul: .66, sat: .3, tint: [.9, 1, .98], sun: .6, hemi: .92, dens: .0092, win: [0, .05], sign: [.35, .5], lit: 1.2, glow: [.25, .6], neon: C3(.03, .045, .045), gun: .85, aer: 1.35, fog: C3(.13, .17, .18), fk: .3, blm: .6, gsat: .84, lift: C3(.002, .008, .01), gain: C3(.97, 1, 1) },
  f_seal: { mul: .37, sat: .14, tint: [.88, .98, 1.12], sun: .42, hemi: .74, dens: .0108, win: [0, 0], sign: [.55, .75], lit: 1.9, glow: [.5, .9], neon: C3(.03, .04, .055), gun: .7, aer: 1.5, fog: C3(.07, .09, .115), fk: .4, blm: .8, gsat: .62, lift: C3(0, .004, .011), gain: C3(.95, 1, 1.05) },
  f_war: { at: 'night', mul: .34, sat: .5, tint: [1.06, .96, .92], sun: .5, hemi: .62, dens: .0125, win: [.5, .5], sign: [1.15, 1.15], lit: 2.7, glow: [1.75, 1.75], neon: C3(.2, .05, .05), gun: .74, aer: 1.35, fog: C3(.062, .036, .040), fk: .62, blm: 1.12, gsat: .98, lift: C3(.004, .001, .004), gain: C3(1.02, .985, .95) }, // 東街区。黒い煙が空をふさぎ、昼でも夜のように暗い。灯りと火だけが浮く
  base: { mul: .42, sat: .16, tint: [.96, 1, 1.05], sun: 0, hemi: 1.62, dens: .0012, win: [0, 0], sign: [1, 1], lit: 1.7, glow: [0, 0], neon: C3(.01, .012, .014), gun: .7, aer: .15, fog: C3(.2, .22, .24), fk: .9, blm: .55, gsat: .96, lift: C3(.002, .005, .007), gain: C3(.98, 1, 1.02) }, // アジトの中。外の時間によらず、蛍光灯の白い光
  f_under: { mul: .1, sat: .3, tint: [.9, 1, 1.05], sun: 0, hemi: 1.05, dens: .0185, win: [0, 0], sign: [.8, .8], lit: 1.9, glow: [1, 1], neon: C3(.02, .03, .035), gun: .4, aer: .6, fog: C3(.026, .04, .046), fk: .85, blm: .9, gsat: .84, lift: C3(0, .004, .008), gain: C3(.96, 1, 1.02) },
};
const fSky = (key, time) => (FSKY[key].made ||= {})[time] ||= (() => {
  const q = FSKY[key], t = TIMES[key === 'base' ? 'noon' : q.at || time], dk = q.at ? 0 : key === 'f_under' || key === 'base' ? 0 : time === 'night' || time === 'late' ? 1 : time === 'dusk' ? .7 : 0, o = { ...t }, g = c => { const l = c.r * .3 + c.g * .55 + c.b * .15; return C3(lerp(l, c.r, q.sat) * q.tint[0], lerp(l, c.g, q.sat) * q.tint[1], lerp(l, c.b, q.sat) * q.tint[2]).multiplyScalar(lerp(q.mul, 1, dk * .45)); };
  for (const k of ['fog', 'T', 'A0', 'A1', 'H0', 'H1', 'C0', 'C1', 'L0', 'L1', 'SC']) o[k] = g(t[k]); o.fog.lerp(q.fog, q.fk); const m = key === 'base' ? .1 : Math.max(.4, q.sat), s = c => { const l = c.r * .3 + c.g * .55 + c.b * .15; return C3(lerp(l, c.r, m) * q.tint[0], lerp(l, c.g, m) * q.tint[1], lerp(l, c.b, m) * q.tint[2]); }; for (const k of ['sunC', 'hs', 'hg']) o[k] = s(t[k]);
  return Object.assign(o, { sun: t.sun * q.sun, hemi: t.hemi * q.hemi, dens: q.dens, win: lerp(...q.win, dk), sign: lerp(...q.sign, dk), lit: q.lit, glow: lerp(...q.glow, dk), neon: q.neon.clone().multiplyScalar(lerp(.35, 1, dk)), gun: t.gun * q.gun, dust: t.dust * q.mul, aer: q.aer, blm: q.blm, sat: q.gsat, lift: q.lift.clone(), gain: q.gain.clone(), stars: key === 'f_under' ? 0 : t.stars * .6, shaft: t.shaft * (key === 'f_seal' ? .3 : .7) });
})();
// 音の部品。環境音の輪は Term.Amb と同じ作り方で足す
const fNz = () => Math.random() * 2 - 1, fSeam = (d, sr) => { const n = sr * .4 | 0, L = d.length; for (let i = 0; i < n; i++) d[i] = lerp(d[L - n + i] * .6, d[i], i / n); };
Object.assign(Term.Amb.loops, {
  fcrowd: { ...Term.Amb.loops.crowd, vol: .3 },
  // 発電機、換気扇、変圧器のうなり
  fmach: { dur: 4, sr: 16000, n: 1, vol: .3, voice(d, sr) { let l = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; l += .1 * (fNz() - l); d[i] = (Math.sin(t * 50 * 6.2832) * .2 + Math.sin(t * 100 * 6.2832) * .12 + Math.sin(t * 150.5 * 6.2832) * .05 + l * (.35 + .25 * Math.sin(t * 7.5 * 6.2832))) * .6; } fSeam(d, sr); } },
  // 隙間を抜ける風
  fgap: { dur: 9, sr: 16000, n: 1, vol: .5, voice(d, sr) { let a = 0, b = 0, c = 0, e = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, k = (f, x, y, q) => { const w = 6.2832 * f / sr; x += w * (fNz() * .5 - y - x * q); y += w * x; return [x, y]; }; [a, b] = k(520 + Math.sin(t * .7) * 90 + Math.sin(t * 1.9) * 40, a, b, .09); [c, e] = k(860 + Math.sin(t * .47 + 2) * 150, c, e, .07); d[i] = (b * (.5 + .5 * Math.sin(t * .698)) ** 2 + e * .6 * (.5 + .5 * Math.sin(t * 1.396 + 1)) ** 3) * .16; } fSeam(d, sr); } },
  // 地面の下から来る、とても低い音
  fdeep: { dur: 8, sr: 8000, n: 1, vol: .8, voice(d, sr) { let l = 0, m = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; l += .02 * (fNz() - l); m += .05 * (l - m); d[i] = m * 5 * (.6 + .4 * Math.sin(t * .785)) + Math.sin(t * 41 * 6.2832) * .1 * (.5 + .5 * Math.sin(t * 1.571)) + Math.sin(t * 61.5 * 6.2832) * .04; } fSeam(d, sr); } },
});
// 風の強さは、街では風のそよぎに、この都市では区域に合わせる
{ const f = Sound.setWind; Sound.setWind = function (g) { Fz.key ? Fz.setWind(g) : f.call(this, g); }; }
const FSFX = {
  fmetal: [3.4, sr => { let p = 0, q = 0, l = 0; const f = rand(70, 130); return t => { const e = Math.sin(Math.min(1, t / 3.4) * Math.PI) ** 1.5; p += 6.283 * f * (1 + .25 * Math.sin(t * 1.7) + .04 * Math.sin(t * 23)) / sr; q += 6.283 * f * 2.76 * (1 + .1 * Math.sin(t * 2.3)) / sr; l += .12 * (fNz() - l); return (Math.tanh(Math.sin(p) * 2.4) * .16 + Math.sin(q) * .08 * (.5 + .5 * Math.sin(t * 31)) + l * .16) * e; }; }, 3],
  fclank: [1.4, () => { const f = rand(260, 520); return t => [[0, 1], [.16, .45], [.27, .25], [.35, .12]].reduce((a, [w, g]) => { const q = t - w; return q < 0 ? a : a + g * Math.exp(-q * 7) * (Math.sin(q * f * 6.283) + Math.sin(q * f * 2.41 * 6.283) * .6 + Math.sin(q * f * 4.1 * 6.283) * .3) + g * fNz() * Math.exp(-q * 160) * .6; }, 0) * .2; }, 3],
  fgrit: [.26, () => { let l = 0; return t => { const n = fNz(); l += .45 * (n - l); return (n - l) * (Math.random() < .22 ? 1.2 : .12) * Math.exp(-t * 17) * .8 + l * Math.exp(-t * 60) * .5; }; }, 4],
  fsway: [1.5, sr => { let p = 0; const f = rand(420, 700); return t => { p += 6.283 * f * (1 + .12 * Math.sin(t * 4.2)) / sr; return Math.tanh(Math.sin(p) * (1 + Math.sin(t * 61) * .8)) * Math.sin(Math.min(1, t / 1.5) * Math.PI) ** 2 * .1; }; }, 3],
  // 何の音か、わからない音
  fodd: [2.8, sr => { let l = 0, p = 0; const k = Math.random() * 3 | 0, f = rand(150, 240); return t => { const e = Math.sin(Math.min(1, t / 2.8) * Math.PI); l += .06 * (fNz() - l); if (k === 0) return [.2, .9, 1.6].reduce((a, w) => { const q = t - w; return q < 0 ? a : a + Math.sin(q * 6.283 * 62) * Math.exp(-q * 13) * .5; }, 0); if (k === 1) { p += 6.283 * f * (1 - t * .06) / sr; return (Math.sin(p) * .12 + l * 1.3) * e * e * (.6 + .4 * Math.sin(t * 13)); } p += 6.283 * (900 + 60 * Math.sin(t * 5)) / sr; return Math.sin(p) * e * .035 + l * e * .6; }; }, 6],
  fwater: [.5, () => { const f = rand(900, 1500); return t => Math.sin(6.283 * (f * t + 700 * t * t)) * Math.exp(-t * 15) * .3 + (t > .09 ? Math.sin(6.283 * f * 1.4 * (t - .09)) * Math.exp(-(t - .09) * 22) * .14 : 0); }, 4],
  fcall: [1.6, sr => { let p = 0, a = 0, b = 0; const f0 = rand(130, 260); return t => { const f = f0 * (1 + .25 * Math.sin(t * 4)); p = (p + f / sr) % 1; const x = p * 2 - 1, w = 6.283 * 720 / sr; a += w * (x - b - a * .3); b += w * a; return b * (t < .5 ? Math.sin(t / .5 * Math.PI) : t > .65 && t < 1.4 ? Math.sin((t - .65) / .75 * Math.PI) * .7 : 0) * .16; }; }, 4],
  fpan: [.8, () => t => fNz() * Math.exp(-Math.abs(t - .2) * 9) * .13 + Math.sin(t * 13800) * Math.exp(-t * 18) * .07],
  frise: [2.4, sr => { let p = 0, l = 0; return t => { p += 6.283 * (52 + 14 * Math.sin(t * 5)) / sr; l += .2 * (fNz() - l); return Math.tanh((Math.sin(p) * .7 + l * .6) * Math.min(1, t * 6, (2.4 - t) * 5) + (t > 2.1 ? fNz() * Math.exp(-(t - 2.1) * 20) : 0)) * .6; }; }],
};
{ const f = Sound.play; Sound.play = function (n, o) { if (FSFX[n] && this.ctx && !this.buf[n]) this.gen(n, ...FSFX[n]); return f.call(this, n, o); }; }
// 区域ごとの音。loops: 鳴らし続ける音、odd: ときどき鳴る音 [名前, 間隔の秒, 大きさ, 遠さ]。wind: 風の強さ、rev: 響き
const FAMB = {
  f_slum: { wind: .12, rev: .16, loops: { fcrowd: 1, fmach: .55, cook: .16 }, odd: [['fcall', 13, .5, 16], ['fpan', 9, .4, 12], ['fclank', 21, .35, 26], ['fsway', 17, .5, 12]] },
  f_ruin: { wind: .62, rev: .75, loops: { fgap: .5, fdeep: .28 }, odd: [['fmetal', 24, .8, 45], ['fclank', 31, .5, 42], ['fsway', 15, .8, 18], ['fodd', 58, .5, 38]] },
  f_seal: { wind: .3, rev: 1.3, loops: { fgap: .62, fdeep: .5 }, odd: [['fmetal', 38, .7, 60], ['fsway', 23, .7, 22], ['fclank', 52, .35, 55], ['fodd', 46, .55, 34]] },
  f_war: { wind: .26, rev: .7, loops: { fgap: .3, fdeep: .16, fmach: .12 }, odd: [['fclank', 33, .4, 40], ['fsway', 21, .5, 20], ['fcall', 26, .35, 46], ['fmetal', 60, .5, 60]] },
  f_under: { wind: 0, rev: 1.5, loops: { fgap: .22, fdeep: .85, fmach: .06 }, odd: [['fwater', 3.4, .5, 9], ['fmetal', 41, .7, 40], ['fodd', 64, .5, 30]] },
};
Object.assign(RADIO, {
  fugyo: ['minato', 3, 30, 'surprise|待って、その先は旧払暁――……信号が……地図も届――', 'sad|LINK≡の回線が……切れ――　出たら、すぐ連絡をく――'],
  fugyo2: ['minato', 3, 30, 'surprise|LINK≡が……圏外です。地図も連絡も、ここでは頼れません。私から離れないでください。', '回線が切れました。ここが旧払暁市……。記録では、誰も住んでいないはずなのに。'],
  fback: ['minato', 3, 20, 'smile|つながった！　よかった、おかえりなさい。', 'smile|信号、復旧しました。……ずっと呼んでいたんですよ。'],
});
FEATS.push({ id: 'fug1', name: '地図にない街', text: '旧払暁市に足を踏み入れる', k: 'v_fugyo', n: 1 }, { id: 'fug2', name: '指定の帰り道', text: '廃墟地帯から脱出経路で戻る', k: 'fesc2', n: 1 }, { id: 'fug3', name: '緑の灯り', text: '侵入禁止区域から脱出する', k: 'fesc3', n: 1 });
NEWS.push({ t: '極光市東端の封鎖門、破られた形跡。市は「何もない場所」と説明' });
MSGS.push({ id: 's_fugyo', from: 'minato', if: () => !Life.n('v_fugyo'), t: ['極光市の東の端に、地図から消された門があるそうです。封鎖された旧市街、旧払暁市の入口だとか。', '夕闇市の西の端にも、抜け道があるという噂です。', 'sad|中ではLINK≡がつながりません。行くなら、準備をしてからにしてくださいね。'], g: ['map', 'tech', '極光市の東端を見る'] });
// 武装集団の野営地。n: 出てくる人数
TURF.push({ name: '廃墟の野営地', x: 1012, z: 62, r: 22, n: 5 });
// 街ごとの入口
SPOTS.push({ id: 'f_in_k', x: 514.6, z: 25.25, label: '封鎖門をくぐる　旧払暁市へ', act: 'fgo', y: 0, r: 5 }, { id: 'f_in_y', x: -391, z: 86, label: '封鎖門をくぐる　旧払暁市へ', act: 'fgo', y: 0, r: 4 });

const Fz = {
  key: null, ambT: 0, t: 0, eyes: [], drift: { x: 0, z: 0, r: 12 }, wk: 0, chip: 0,
  at(p) { if (!p || !inFugyo(p.x)) return null; if (p.x >= FUG.seal) return p.x > WARD.x0 - 3 ? 'f_war' : 'f_seal'; if ((p.y || 0) < -2 && !(p.x > FHOLE[0] - 1 && p.x < FHOLE[2] + 1 && p.z > FHOLE[1] - 1 && p.z < FHOLE[3] + 1)) return 'f_under'; return p.x < FUG.ruin ? 'f_slum' : 'f_ruin'; },
  // 空の色の鍵。夕闇市なら 'yami'、ほかの街なら false
  sky(p) { return inYami(p.x) ? 'yami' : this.at(p) || false; },
  // その場所でふだん流れる曲
  song() { return { yami: 'yami', f_slum: 'fslum', f_ruin: 'fruin', f_under: 'fruin', f_seal: 'fruin', f_war: 'fruin' }[Env.gloom] || 'home'; },
  // いま、または続きから始める場所が、圏外（この都市の中）か
  get out() { return inFugyo(Roam.on ? G.player.p.x : Roam.at.x); },
  // ファストトラベルを止める。x: 行き先
  ban(x) { if (!this.out && !inFugyo(x ?? 0)) return false; const t = this.out ? 'FAST TRAVEL UNAVAILABLE　旧払暁市では、歩くか走るしかない' : 'FAST TRAVEL UNAVAILABLE　旧払暁市へは、門を通って入る'; Sound.play('dry', { vol: .5 }); if (Link.is(G.state)) Link.say(t); else G.banner('FAST TRAVEL UNAVAILABLE', this.out ? '旧払暁市では、歩くか走るしかない' : '旧払暁市へは、門を通って入る'); return true; },
  // 通信が要るアプリを止める
  NET: ['recruit', 'market', 'news'],
  cut(id) { if (!this.out || (id && !this.NET.includes(id))) return false; Link.say('NETWORK DISCONNECTED　旧払暁市の外に出るまで使えません'); Sound.play('dry', { vol: .4 }); return true; },
  // GPSのずれ。区域が深いほど大きい
  gps(p) { const k = this.key; return k === 'f_war' ? { x: p.x, z: p.z, r: 0 } : k === 'f_seal' || k === 'f_under' ? null : { x: p.x + this.drift.x, z: p.z + this.drift.z, r: this.drift.r }; },
  // ---- 毎フレーム ----
  tick(dt, now) {
    const P = G.player.p, k = this.at(P); Fug.sync(now); if (k !== this.key) this.turn(k, now); if (!k) return; if (now) return this.doors(0, P); this.doors(dt, P); this.watch(dt, P); this.follow(dt, P); if ((this.t -= dt) < 0) { this.t = 2.6; const s = { f_slum: 9, f_ruin: 20 }[k] || 30, a = rand(6.283), r = rand(s * .4, s); this.drift.to = [Math.cos(a) * r, Math.sin(a) * r, s * 1.5]; } const q = this.drift; if (q.to) { q.x = damp(q.x, q.to[0], 1.2, dt); q.z = damp(q.z, q.to[1], 1.2, dt); q.r = damp(q.r, q.to[2], 1.2, dt); }
    if ((this.ambT -= dt) < 0) { this.ambT = .2; this.amb(P); } if (this.chip > 0 && (this.chip -= dt) <= 0) this.sig(); this.pry(dt, P);
  },
  // 区域が替わった
  turn(k, now) {
    const was = this.key; this.key = k; Env.shade(Base.on ? 'base' : k || (inYami(G.player.p.x) ? 'yami' : false), now, k === 'f_under' || was === 'f_under' ? 2.4 : 6); Music.hush(k === 'f_seal' || k === 'f_war'); document.body.classList.toggle('fout', !!k);
    if (!k) { for (const q of ['fcrowd', 'fmach', 'fgap', 'fdeep']) Term.Amb.set(q, 0); for (const e of this.eyes) e.m.visible = false; $('fsig').hidden = true; this.wk = 0; if (was && Roam.on) { Radio.cd = {}; if (!now || G.state === 'play') { Radio.say('fback'); Link.note('messages', '通信が復旧しました', 'LINK≡がふつうに使えます', { k: 'net', one: 1 }); } } Link.draw(); return; }
    this.odd = {}; this.chip = 0; this.sigN = k === 'f_war' && was ? 4 : 0; this.sig(); if (!was) Radio.say(Buddy.cur === 'minato' ? 'fugyo2' : 'fugyo');
    if (was === 'f_ruin' && k === 'f_slum' || was === 'f_under' && k === 'f_slum' && this.deep) { if (this.deep) { this.deep = 0; Life.stat('fesc2'); G.banner('廃墟地帯から脱出', 'スラムの灯りが見える'); Life.check?.(); } } if (k === 'f_ruin') this.deep = 1; Link.draw();
  },
  // LINK≡ の異常を、画面の端に順に出す。はじめの3つのあとは、小さな印だけを残す
  SIG: [['SIGNAL LOST', '電波がつながらない'], ['GPS UNSTABLE', '現在地がずれている'], ['NETWORK DISCONNECTED', '通信が切れた'], ['FAST TRAVEL UNAVAILABLE', '高速移動は使えない']],
  sig() { const e = $('fsig'), q = this.SIG[this.sigN]; e.hidden = false; e.classList.toggle('mini', !q); e.innerHTML = q ? `<b>${q[0]}</b><i>${q[1]}</i>` : `<b>${['f_seal', 'f_under', 'f_war'].includes(this.key) ? 'NO SIGNAL' : 'SIGNAL LOST'}</b>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (q) { this.sigN++; this.chip = 1.9; } },
  // 小さなレーダーの乱れ。禁止区域と地下では何も映らない
  stat(c) {
    const dead = this.key === 'f_seal' || this.key === 'f_under'; c.save(); c.beginPath(); c.arc(88, 88, 86, 0, 7); c.clip(); if (dead) { c.fillStyle = 'rgba(9,11,15,.93)'; c.fillRect(0, 0, 176, 176); } for (let i = 0; i < (dead ? 46 : 12); i++) { c.fillStyle = `rgba(${dead ? '150,190,205' : '255,150,130'},${(Math.random() * (dead ? .4 : .3)).toFixed(2)})`; c.fillRect(Math.random() * 176, Math.random() * 176, 6 + Math.random() * 44, 2); } if (dead) { c.fillStyle = '#ff6a58'; c.font = '700 22px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.fillText('NO SIGNAL', 88, 134); } c.restore();
  },
  // ---- 門 ----
  // z0〜z1: 門の幅、h: 高さ、col: 色。むこう側へは、決まった向きからだけ開く
  DOORS: [{ id: 'in', x: FUG.ruin, z0: 19.8, z1: 30.2, h: 6, c: 0x5a2a26 }, { id: 'out', x: FUG.ruin, z0: 82, z1: 90, h: 6, c: 0x2a4a3a }, { id: 'wk', x: FUG.seal, z0: 12.1, z1: 17, h: 3.4, c: 0x4a5258 }],
  build() {
    const W = World; for (const d of this.DOORS) { d.b = W.solid(d.x - .5, 0, d.z0, d.x + .5, d.h, d.z1, 'metal'); d.k = 0; const b = new CityBuilder(), L = d.z1 - d.z0, m = (d.z0 + d.z1) / 2; b.add('metal', Box(.5, d.h, L), xf(d.x, d.h / 2, m), d.c); for (let i = 0; i < d.h / .75 - 1; i++) b.add('metal', Box(.62, .1, L), xf(d.x, .6 + i * .75, m), 0x23262a); for (const s of [-1, 1]) { b.add('lit', Box(.08, .16, L * .7), xf(d.x + s * .33, d.h * .72, m), d.id === 'out' ? 0x20d080 : 0xff2a20); for (let i = 0; i < 4; i++) b.add('metal', Box(.05, .4, .5), xf(d.x + s * .3, .5, d.z0 + (i + .5) * L / 4, .6), 0xc89a10); } const g = d.g = new THREE.Group(); for (const c of b.m.values()) for (const k in c.b.parts) { const q = new THREE.Mesh(slim(c.b.geometry(k, UVS[k])), W.mats[k]); q.receiveShadow = true; g.add(q); } g.visible = false; W.scene.add(g); }
  },
  doors(dt, P) {
    if (!this.DOORS[0].b) this.build(); if (this.wk > 0) this.wk -= dt; for (const d of this.DOORS) {
      const in0 = P.z > d.z0 - 1 && P.z < d.z1 + 1 && Math.abs(P.x - d.x) < 11 && P.y < 3 && P.y > -1, pass = d.open && in0 && Math.abs(P.x - d.x) < 2.8, want = pass || (in0 && (d.id === 'in' ? P.x < d.x - .6 : d.id === 'out' ? P.x > d.x + .6 : P.x < d.x - .6 && this.wk > 0)); if (want !== !!d.open) { d.open = want; Sound.play('frise', { vol: .8, pos: { x: d.x, y: 2, z: (d.z0 + d.z1) / 2 }, ref: 9, rev: .5 }); }
      d.k = clamp(d.k + (want ? dt / .9 : -dt / .6), 0, 1); const e = smooth(0, 1, d.k), off = d.k > .55; d.b.y0 = off ? -60 : 0; d.b.y1 = off ? -59 : d.h; d.g.position.y = -e * (d.h + .1); d.g.visible = Math.hypot(P.x - d.x, P.z - d.z0) < 130;
      if (in0 && !want && Math.abs(P.x - d.x) < 4 && !(this.told > G.time)) { const t = d.id === 'in' && P.x > d.x ? 'こちら側からは開かない。脱出経路は、高架、地下鉄跡、南の搬出口' : d.id === 'out' && P.x < d.x ? '搬出口は、廃墟の側からしか開かない' : d.id === 'wk' && P.x > d.x ? 'もう開かない。出口は、いちばん奥の緑の灯り' : ''; if (t) { this.told = G.time + 9; G.feed(t); } }
    }
  },
  // ---- 音 ----
  setWind(gust = 0) { const c = Sound.ctx, A = FAMB[this.key]; if (!c || !A) return; const g = (A.wind + gust * A.wind * .7) * (City.here ? .25 : 1) * (AT('night') ? 1.25 : 1) * (.8 + .4 * Math.sin(G.time * .13) ** 2); Sound.windG.gain.setTargetAtTime(g, c.currentTime, 1.2); Sound.windF.frequency.setTargetAtTime(this.key === 'f_seal' ? 260 : 360, c.currentTime, 1); },
  amb(P) {
    const c = Sound.ctx; if (!c || c.state !== 'running') return; const A = FAMB[this.key], h = City.here, q = Life.phase(), day = { dawn: .7, noon: .9, dusk: 1, night: .85 }[q]; if ((this.gen = (this.gen || 0) + 1) % 2) { const n = Object.keys(FSFX).find(k => !Sound.buf[k]); if (n) Sound.gen(n, ...FSFX[n]); }
    let near = 0; if (this.key === 'f_slum') near = clamp(1 - Math.min(...(this.busy ||= [[752, -34], [752, -119], [700, 60], [735, 60], [712, 25], [790, 25], [790, 86]]).map(b => Math.hypot(b[0] - P.x, b[1] - P.z))) / 55, .28, 1);
    for (const k of ['fcrowd', 'fmach', 'fgap', 'fdeep']) { let v = A.loops[k] || 0; if (k === 'fcrowd') v *= day * near * (h ? .7 : 1); if (h && k !== 'fcrowd') v *= .45; if (k === 'fgap') v *= .55 + .45 * Math.sin(G.time * .21 + P.x * .05); Term.Amb.set(k, v); } Term.Amb.set('cook', h?.id === 'f_diner' ? .8 : this.key === 'f_slum' && !h ? .1 * near : 0);
    for (const [n, gap, vol, far] of A.odd) { const o = this.odd; o[n] ??= rand(gap * .2, gap); if ((o[n] -= .2) > 0) continue; o[n] = gap * rand(.55, 1.6); if (h && this.key !== 'f_slum') continue; const a = rand(6.283), d = far * rand(.6, 1.3); Sound.play(n, { vol: vol * (h ? .5 : 1), rate: rand(.8, 1.15), rev: A.rev * .5, pos: { x: P.x + Math.cos(a) * d, y: P.y + 3, z: P.z + Math.sin(a) * d }, ref: far * .7 }); }
  },
  // 足音。廃墟と禁止区域では、瓦礫を踏む音と響きが足される
  step(vol) { const k = this.key; if (!k || k === 'f_slum') return; if (!City.here && Math.random() < (k === 'f_under' ? .2 : .42)) Sound.play('fgrit', { vol: vol * .9, rate: rand(.8, 1.2), rev: FAMB[k].rev * .3 }); if (k !== 'f_ruin' && k !== 'f_war') Sound.play('step', { vol: vol * .28, rate: .8, delay: .13, rev: 1 }); },
  // ---- 見られている ----
  // 立ち止まると、半歩遅れて止まる足音
  follow(dt, P) { const v = Math.hypot(G.player.v.x, G.player.v.z), k = this.key; if (k === 'f_slum' || k === 'f_war' || City.here || G.rider || Roam.fight) { this.wlk = 0; return; } if (v > 2) this.wlk = (this.wlk || 0) + dt; else { if (this.wlk > 7 && Math.random() < .3 && !(this.fT > G.time)) { this.fT = G.time + 45; const y = G.player.yaw, at = { x: P.x + Math.sin(y) * 9, y: P.y, z: P.z + Math.cos(y) * 9 }; for (const [d, g] of [[.35, .8], [.85, .55]]) Sound.play('step', { vol: g, rate: .86, delay: d, pos: at, ref: 9, rev: .8 }); } this.wlk = 0; } },
  // 遠くの窓に立つ人影。目を向けると消え、しばらくして別の窓に立つ
  mesh() {
    const t = Tex.canvas([64, 96], g => { const w = g.createRadialGradient(32, 50, 6, 32, 50, 54); w.addColorStop(0, 'rgba(190,176,132,.95)'); w.addColorStop(1, 'rgba(96,96,86,.55)'); g.fillStyle = w; g.fillRect(2, 2, 60, 92); g.fillStyle = '#050608'; g.beginPath(); g.ellipse(32, 36, 8.5, 11, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(12, 96); g.quadraticCurveTo(12, 54, 27, 50); g.lineTo(37, 50); g.quadraticCurveTo(52, 54, 52, 96); g.fill(); g.fillStyle = 'rgba(8,10,12,.8)'; g.fillRect(0, 0, 64, 3); g.fillRect(31, 0, 2, 26); g.fillRect(0, 0, 3, 96); g.fillRect(61, 0, 3, 96); }), g = new THREE.PlaneGeometry(1.25, 1.85);
    for (let i = 0; i < (Gfx.lite ? 3 : 5); i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; G.scene.add(m); this.eyes.push({ m, a: 0, t: i * 1.5, see: 0, on: 0 }); }
  },
  pry(dt, P) {
    if (this.key !== 'f_ruin' && this.key !== 'f_seal') { for (const e of this.eyes) if (e.m.visible) { e.m.visible = false; e.on = 0; } return; } if (!this.eyes.length) this.mesh(); const C = G.camera, M = C.matrixWorld.elements, fx = -M[8], fy = -M[9], fz = -M[10], cos = q => { const x = q.x - M[12], y = q.y - M[13], z = q.z - M[14], l = Math.hypot(x, y, z) || 1; return (x * fx + y * fy + z * fz) / l; }, L = this.key === 'f_seal' ? .72 : 1;
    for (const e of this.eyes) {
      if (!e.on) { if ((e.t -= dt) > 0) continue; e.t = .4; for (let i = 0; i < 8; i++) { const q = pick(Fug.eyes), dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz), c = cos(q); if (d < 26 || d > 92 || (dx * q.nx + dz * q.nz) / d < .35 || c > .95 || c < .3 || this.eyes.some(o => o !== e && o.on && Math.hypot(o.q.x - q.x, o.q.z - q.z) < 14) || !World.los(new V3(q.x + q.nx * .8, q.y, q.z + q.nz * .8), G.player.eye)) continue; e.q = q; e.on = 1; e.see = 0; e.life = rand(14, 40); e.m.position.set(q.x + q.nx * .14, q.y, q.z + q.nz * .14); e.m.rotation.y = Math.atan2(q.nx, q.nz); e.m.visible = true; break; } continue; }
      const c = cos(e.q), d = Math.hypot(P.x - e.q.x, P.z - e.q.z); if (e.on === 1) { e.a = damp(e.a, .92 * L, 1.6, dt); if (c > .978) e.see += dt; if ((e.life -= dt) < 0 || d > 105 || d < 17 || e.see > .22) { if (e.see > .22 && !Life.n('fwatch')) { G.muse('……いま、窓に誰かいた。'); } if (e.see > .22) Life.stat('fwatch'); e.on = 2; } } else { e.a = damp(e.a, 0, 14, dt); if (e.a < .02) { e.on = 0; e.a = 0; e.m.visible = false; e.t = rand(5, 16); } } e.m.material.opacity = e.a;
    }
  },
  // 廃墟と禁止区域で、ときどき浮かぶひとりごと
  MUSE: { f_ruin: ['風の音。……風だけ、だよな。', '誰かの夕食が、テーブルに残ったままだ。', 'ここの影は、少し濃い。', '見られている。どこからかは、わからない。'], f_seal: ['静かだ。自分の呼吸が、いちばんうるさい。', '埃の上に、足跡がひとつもない。床は、こんなにきれいなのに。', '曲が、止まった。いつからだ。', '街灯がひとつ、点いて、消えた。'], f_under: ['線路は、まだ冷たい光を返している。', '次の電車は、来ない。……来ないほうがいい。'] },
  watch(dt) { if ((this.mT ??= rand(14, 26)) && (this.mT -= dt) < 0) { this.mT = rand(50, 95); const L = this.MUSE[this.key]; if (L && !Roam.fight && G.state === 'play' && !City.here) { const i = this.mI = ((this.mI ?? -1) + 1) % L.length; G.muse(L[i]); } } },
  // ---- 出入り ----
  // 乗り物に乗ったまま使える場所
  ride() { const P = G.player.p, q = SPOTS.find(s => (s.act === 'fgo' || s.act === 'fgate') && Math.hypot(s.x - P.x, s.z - P.z) < s.r + 2.5 && Math.abs((s.y || 0) - P.y) < 1.5); return G.rider === Drive && q || null; },
  hidden(s) { return s.act === 'frec' && !!Life.s.info[s.id.replace('f_rec', 'fr')]; },
  move(q, then) {
    if (G.fading || G.state !== 'play') return; if (Roam.locked()) { G.feed('戦いが終わるまで、ここは離れられない'); return Sound.play('dry', { vol: .5 }); } if (Pal0()) return G.feed('乗せてもらっている間は、自分では動けない'); const c = G.rider === Drive ? Drive.car : null; if (c) c.v = 0; Sound.play('frise', { vol: .6 });
    G.fade(() => { if (Roam.locked()) return; this.hold = 1; Roam.arrive({ x: q.x, z: q.z, yaw: q.yaw }); this.hold = 0; if (c) { Object.assign(c, { x: G.player.p.x, z: G.player.p.z, yaw: q.yaw, v: 0, y: 0 }); Drive.set(); c.g.visible = true; Roam.zone(0); Drive.enter(); } then?.(); });
  },
  cage(i) { const q = FCAGE[i]; if (Duo.out) return G.feed('いまは仲間の依頼の最中だ'); Roam.order(q.kind, 'fugyo', { at: { x: 752, z: -119 }, title: q.n, text: q.text, lv: q.at, hard: q.hard, pay: q.pay, ...(q.kind === 'dread' ? { boss: Math.random() * 2 | 0 } : {}) }); },
  caged(j) { return j && Math.abs(j.x - 752) < 1 && Math.abs(j.z + 119) < 1; },
  // 賭場のサイコロ。丁か半か。勝つと賭け金が倍になって戻る
  dice() {
    const p = Folk.cast.chou; let bet = 0, won = 0, cup = null; const roll = k => () => { if (!Roam.pay(bet)) { cup = null; return; } const a = 1 + (Math.random() * 6 | 0), b = 1 + (Math.random() * 6 | 0); cup = [a, b]; won = (a + b) % 2 === k; if (won) { Hunter.s.money += bet * 2; Hunter.save(); Sound.play('rare', { vol: .4 }); } else Sound.play('stamp', { vol: .4 }); Life.stat('dice'); };
    Talk.open(p, { start: [[null, 'a']], nodes: {
      a: { t: ['さあ、丁か半か。おいくら張ります。'], ch: [100, 500, 1000].map(n => [`${yen(n)} 張る`, 'b', { do: () => { bet = n; }, if: () => Hunter.s.money >= n }]).concat([['見ているだけでいい', null]]) },
      b: { t: ['では、壺をかぶせます。……どちらに。'], ch: [['丁（偶数）', 'c', { do: roll(0) }], ['半（奇数）', 'c', { do: roll(1) }], ['やめておく', 'a']] },
      c: { t: [() => cup ? `${cup[0]}と${cup[1]}の、${(cup[0] + cup[1]) % 2 ? '半' : '丁'}。${won ? `お見事。${yen(bet * 2)}、お持ちください。` : 'お気の毒さまでございます。'}` : 'お足が、少々。'], ch: [['もう一度', 'a'], ['今日はここまで', null]] },
    } }, { quick: 1 });
  },
};
const Pal0 = () => G.rider && G.rider !== Drive;
Object.assign(Roam.DO, {
  fgo: s => { const q = FGO[s.id]; Fz.move(q, () => G.banner(q.n, q.s)); },
  fgate: () => {
    if (!Life.flag('f_key')) { const n = fHas(); Sound.play('dry', { vol: .6 }); if (!Life.s.info.f_gate) Life.learn('f_gate'); return G.banner('合い言葉をどうぞ', n < 3 ? `封鎖局の記録 ${n}/3。廃墟のどこかに、残りがある` : '記録はそろった。スラムの情報屋ミミなら、つなげられる'); }
    Fz.wk = 14; Sound.play('gatebeep', { vol: .4 }); G.banner('「おはようございます」', '通用口が開く。帰りは、いちばん奥の緑の灯りから');
  },
  fexit: () => { Fz.move(FESC, () => { Life.stat('fesc3'); Life.gain(40); Life.check?.(); Hunter.save(); G.banner('侵入禁止区域から脱出', 'スラムの水場の裏に出た'); }); },
  frec: s => { const id = s.id.replace('f_rec', 'fr'); if (Life.s.info[id]) return; Life.learn(id); Life.gain(20); Sound.play('flip', { vol: .7 }); const n = fHas(); G.banner(INFO[id].name, n < 3 ? `合い言葉のかけら ${n}/3` : '3枚そろった。スラムの情報屋ミミに見せよう'); },
  fnote: s => { const id = s.id.replace('f_lore_', 'fn_'), I = INFO[id]; if (!I) return; Life.learn(id); G.banner(I.name, ''); G.muse(I.text); },
  fcage: () => Talk.open(Folk.cast.dote, { start: [[null, 'fight']], nodes: TALK.dote.nodes }), fdice: () => Fz.dice(),
});
Object.assign(Roam.ACT, { fgo: 'M4 20V5h10v15M14 8h6v12M10 12v2M3 20h18', fgate: 'M6 10V7a6 6 0 0 1 12 0v3M4 10h16v10H4zM12 14v3', fexit: 'M13 4H5v16h8M10 12h10M16 8l4 4-4 4', frec: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7', fcage: 'M5 4v16M10 4v16M14 4v16M19 4v16M3 4h18M3 20h18', fdice: 'M4 4h16v16H4zM8.500 8.500v.1M15.500 15.500v.1M12 12v.1' });

// ---- LINK≡ ----
// 途切れとぎれの無線。禁止区域と地下では、まったく入らない
{ const f = Radio.start; Radio.start = function (o) { const k = Fz.key; if (!k || (Buddy.live && Buddy.cur === o.who)) return f.call(this, o); /* となりにいる相棒の声は届く */ if (k === 'f_seal' || k === 'f_under' || k === 'f_war') { this.cur = null; return; } let t = o.text, n = Math.ceil(t.length / 14); while (n--) { const i = Math.random() * (t.length - 4) | 0; if (i > 0) t = t.slice(0, i) + '――' + t.slice(i + 2 + (Math.random() * 3 | 0)); } f.call(this, { ...o, text: t }); }; }
// 曲を止める。入った瞬間に消えていき、出るまで、どの場面の曲もラジオも鳴らない
Object.assign(Music, {
  hush(on) { if (on === !!this.mute) return; this.mute = on; const c = Sound.ctx; if (!on) { if (G.state) this.sync(); FM.draw?.(); return; } if (c && this.cur) { const g = this.cur.g.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 2.6); this.cur.s.stop(t + 2.8); this.cur = null; } if (FM.on) FM.draw(); },
});
{ const f = FM.draw, n = FM.next, t = FM.tune; FM.draw = function () { if (!Music.mute) return f.call(this); const e = $('fm'); e.classList.add('off'); e.classList.remove('dj'); e.innerHTML = '<b class="num">--.-</b><span><i>受信できません</i><u>電波がない</u></span>'; }; FM.next = function () { if (Music.mute) return Sound.play('fmoff', { vol: .25 }); n.call(this); }; FM.tune = function (h) { if (Music.mute) { this.sounds(); this.t = this.say = 0; Music.tune(this.st ? 'fm_' + this.song : null); return this.draw(); } t.call(this, h); }; }
// 地図の下絵。都市の中だけを描く
Fz.map = function () {
  const K = 2.5, b = this.baseC = document.createElement('canvas'), w = FUG.x1 - FUG.x0, h = FUG.z1 - FUG.z0; b.width = w * K; b.height = h * K; const g = b.getContext('2d'); g.scale(K, K); g.translate(-FUG.x0, -FUG.z0); for (const [x0, x1, c] of [[660, 860, '#1f1418'], [860, 1060, '#161b1d'], [1060, 1460, '#0f1114']]) { g.fillStyle = c; g.fillRect(x0, FUG.z0, x1 - x0, h); }
  const C = x => x < FUG.ruin ? ['#57434a', '#3a272e', '#48303a'] : x < FUG.seal ? ['#3f4a4c', '#283032', '#323c3e'] : ['#30363c', '#1e2328', '#262c32']; for (const r of ROADS.v) if (r.c > 600) { g.fillStyle = C(r.c)[0]; g.fillRect(r.c - r.w / 2, r.a, r.w, r.b - r.a); } for (const r of ROADS.h) if (r.a > 600) { g.fillStyle = C(r.a + 5)[0]; g.fillRect(r.a, r.c - r.w / 2, r.b - r.a, r.w); }
  for (const q of World.boxes) { if (q.x0 < FUG.x0 || q.y1 < 2.2 || q.y0 > 9 || q.y1 < 0) continue; g.fillStyle = C(q.x0)[q.y1 > 12 ? 2 : 1]; g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); } g.strokeStyle = 'rgba(120,210,190,.35)'; g.lineWidth = 1; g.setLineDash([4, 3]); g.strokeRect(UND.x0, UND.z0, UND.x1 - UND.x0, UND.z1 - UND.z0); g.setLineDash([]); return b;
};
// 地図の上に重ねる、壊れた表示
Fz.noise = function (g, X, Z, s, on) {
  const V = [[WARD.x0, FUG.x1, Life.n('v_f_war')], [FUG.seal, WARD.x0, Life.n('v_f_seal')], [FUG.ruin, FUG.seal, Life.n('v_f_ruin')]]; g.save(); g.textAlign = 'center'; for (const [a, b, seen] of V) if (!seen) { g.fillStyle = 'rgba(10,11,14,.86)'; g.fillRect(X({ x: a }), Z({ z: FUG.z0 }), (b - a) * s, (FUG.z1 - FUG.z0) * s); g.fillStyle = 'rgba(255,90,80,.75)'; g.font = '700 34px "Barlow Condensed",sans-serif'; g.fillText('NO DATA', X({ x: (a + b) / 2 }), Z({ z: -10 })); } g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < g.canvas.height; y += 6) g.fillRect(0, y, g.canvas.width, 2); g.font = '700 30px "Barlow Condensed",sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ff6a58'; g.fillText(on ? this.gps(G.player.p) ? 'GPS UNSTABLE' : 'SIGNAL LOST' : 'OFFLINE MAP', 18, 40); g.restore();
};
