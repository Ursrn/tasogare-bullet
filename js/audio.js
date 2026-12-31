// 銃声・環境音。すべて波形を計算して作る（音声ファイルなし）
const UIVOL = { uiTap: .5, uiTab: .5, uiGo: .7, uiBack: .5 };
const Sound = {
  ctx: null, vol: .9, buf: {}, n: 0, // n: 鳴らした回数
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); c.resume().catch(() => {});
    this.master = c.createGain(); this.master.gain.value = this.vol;
    this.muffle = c.createBiquadFilter(); this.muffle.type = 'lowpass'; this.muffle.frequency.value = 20000;
    const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .002; k.release.value = .16;
    this.duck = c.createGain(); this.out = k; // duck: 被弾の音が鳴る間だけ下げる。out: 被弾の音はここへ直接（pain.js）
    this.master.connect(this.duck).connect(this.muffle).connect(k).connect(c.destination);
    // 街区に反射する残響
    const sr = c.sampleRate, n = sr * 2.2 | 0, ir = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; lp += (.5 * Math.exp(-t * 2) + .04) * (Math.random() * 2 - 1 - lp); d[i] = lp * Math.exp(-t * 3.6) * (t < .012 ? 0 : 1) * .5; }
      for (const [t, g] of [[.045, .5], [.11, .42], [.19, .3], [.33, .22], [.52, .13]]) { const s = (t + ch * .011) * sr | 0; for (let i = 0; i < 500; i++) d[s + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / 130); }
    }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .55; this.rev.connect(rg).connect(this.master);
    this.make(); this.menu(); this.buttons(); this.wind(); Music.sync();
  },
  gen(name, dur, fn, vars = 1) {
    this.buf[name] = Array.from({ length: vars }, () => {
      const sr = this.ctx.sampleRate, n = dur * sr | 0, b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0), f = fn(sr);
      for (let i = 0; i < n; i++) d[i] = f(i / sr) * Math.min(1, (n - i) / 200); return b;
    });
  },
  shot(name, o) {
    this.gen(name, o.dur, sr => {
      let a1 = 0, a2 = 0, tl = 0, tl2 = 0, ph = 0, hp = 0; const v = 1 + (Math.random() - .5) * .12;
      return t => {
        const n = Math.random() * 2 - 1, fc = 260 + o.bright * v * Math.exp(-t * 26), k = 1 - Math.exp(-6.283 * fc / sr);
        a1 += k * (n - a1); a2 += k * (a1 - a2);
        ph += 6.283 * (42 + o.f * v * Math.exp(-t * 30)) / sr;
        const kt = 1 - Math.exp(-6.283 * (180 + 1400 * Math.exp(-t * 7)) / sr); tl += kt * (n - tl); tl2 += kt * (tl - tl2);
        hp += .3 * (n - hp);
        let s = (n - hp) * Math.exp(-t * 420) * o.crack + a2 * Math.exp(-t * o.bodyD) * o.body * 2.4 + Math.sin(ph) * Math.exp(-t * o.boomD) * o.boom + tl2 * Math.exp(-t * o.tailD) * (1 - Math.exp(-t * 70)) * o.tail * 4;
        if (o.mech && t > .035) { const q = t - .035; s += (Math.sin(q * 13800) + Math.sin(q * 21900) * .6 + n * .5) * Math.exp(-q * 95) * o.mech; }
        return Math.tanh(s * o.drive) * .9;
      };
    }, 3);
  },
  clicks(name, list, dur) { // [時刻,音量,周波数,減衰]
    this.gen(name, dur, () => { let l = 0; return t => { let s = 0; const n = Math.random() * 2 - 1; l += .45 * (n - l); for (const [a, g, f, d] of list) if (t >= a) { const q = t - a; s += g * Math.exp(-q * d) * (l * 1.1 + Math.sin(q * f * 6.283) * .4 + Math.sin(q * f * 1.73 * 6.283) * .25); } return s * .8; }; });
  },
  make() {
    this.shot('rifle', { dur: 1.1, crack: 1.5, body: 1.5, bodyD: 17, bright: 6500, f: 150, boom: .95, boomD: 17, tail: .34, tailD: 5, mech: .1, drive: 1.9 });
    this.shot('pistol', { dur: .9, crack: 1.3, body: 1.25, bodyD: 26, bright: 5200, f: 210, boom: .75, boomD: 24, tail: .24, tailD: 6, mech: .1, drive: 1.6 });
    this.shot('shotgun', { dur: 1.5, crack: 1.3, body: 1.8, bodyD: 10, bright: 4200, f: 110, boom: 1.4, boomD: 9, tail: .5, tailD: 3.6, drive: 2.2 });
    this.shot('sniper', { dur: 2.4, crack: 2.2, body: 2, bodyD: 9, bright: 7600, f: 120, boom: 1.5, boomD: 8, tail: .75, tailD: 2, mech: .06, drive: 2.3 });
    this.shot('smg', { dur: .7, crack: 1.2, body: 1.1, bodyD: 34, bright: 5600, f: 230, boom: .5, boomD: 30, tail: .2, tailD: 8, mech: .16, drive: 1.5 });
    this.shot('lmg', { dur: 1.2, crack: 1.3, body: 1.8, bodyD: 14, bright: 4600, f: 120, boom: 1.25, boomD: 14, tail: .4, tailD: 4.4, mech: .14, drive: 2.1 });
    this.shot('launch', { dur: .9, crack: .4, body: 1.3, bodyD: 15, bright: 1100, f: 190, boom: 1.7, boomD: 12, tail: .3, tailD: 5, drive: 1.5 });
    this.shot('ak', { dur: 1.2, crack: .9, body: 1.5, bodyD: 14, bright: 3600, f: 130, boom: 1, boomD: 14, tail: .42, tailD: 4.3, drive: 1.8 });
    this.shot('boom', { dur: 2.8, crack: 1, body: 1.9, bodyD: 5, bright: 2600, f: 75, boom: 1.8, boomD: 4, tail: .9, tailD: 1.7, drive: 2.4 });
    this.gen('shell', .5, () => { const f = 4300 + Math.random() * 1700, d = .07 + Math.random() * .05; return t => { let s = 0; for (const [a, g] of [[0, 1], [d, .5], [d * 1.7, .3], [d * 2.1, .18]]) if (t > a) { const q = t - a; s += g * Math.exp(-q * 60) * (Math.sin(q * f * 6.283) + Math.sin(q * f * 1.51 * 6.283) * .6); } return s * .28; }; }, 4);
    this.gen('sand', .3, () => { let l = 0; return t => { l += .16 * (Math.random() * 2 - 1 - l); return l * Math.exp(-t * 22) * 2.2; }; }, 3);
    this.gen('stone', .35, () => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .4 * (n - l); return (n - l) * Math.exp(-t * 130) * .8 + l * Math.exp(-t * 28) * .8 * (Math.random() < .3 + t ? .4 : 1); }; }, 3);
    this.gen('ping', .7, () => { const f = 1700 + Math.random() * 1200; return t => (Math.sin(t * f * 6.283) + Math.sin(t * f * 2.76 * 6.283) * .5) * Math.exp(-t * 14) * .35 + (Math.random() - .5) * Math.exp(-t * 170); }, 3);
    this.gen('rico', .6, sr => { const f = 2600 + Math.random() * 1500; let p = 0; return t => { p += 6.283 * f * Math.exp(-t * 2.1) / sr; return Math.sin(p) * Math.exp(-t * 7) * .22 * Math.min(1, t * 60); }; }, 3);
    this.gen('woodhit', .25, () => { let l = 0; return t => { l += .25 * (Math.random() * 2 - 1 - l); return (l * 1.6 + Math.sin(t * 2300) * .4) * Math.exp(-t * 36); }; }, 2);
    this.gen('step', .22, () => { let l = 0, m = 0; return t => { const n = Math.random() * 2 - 1; l += .22 * (n - l); m += .03 * (n - m); return ((l - m) * Math.exp(-t * 34) * 1.5 + (l - m) * .7 * Math.exp(-Math.abs(t - .07) * 80) + Math.sin(t * 900) * Math.exp(-t * 70) * .35) * 1.05 * Math.min(1, t * 200); }; }, 5);
    this.gen('body', .5, () => { let l = 0; return t => { l += .07 * (Math.random() * 2 - 1 - l); return l * 3.4 * Math.exp(-t * 14) + Math.sin(t * 380) * .3 * Math.exp(-t * 26); }; }, 2);
    // 体への命中（湿った打撃音）、頭への命中（硬い破裂音）、撃破の重低音
    this.gen('flesh', .3, sr => { let l = 0, m = 0, p = 0; const f = 120 + Math.random() * 50; return t => { const n = Math.random() * 2 - 1; l += .5 * (n - l); m += .1 * (n - m); p += 6.283 * (f + 260 * Math.exp(-t * 60)) / sr; return Math.tanh((Math.sin(p) * Math.exp(-t * 26) * 1.3 + m * 3 * Math.exp(-t * 24) + (l - m) * (Math.exp(-t * 90) * 1.6 + Math.exp(-Math.abs(t - .045) * 60) * .7)) * 1.5) * .9; }; }, 4);
    this.gen('skull', .5, sr => { let l = 0, p = 0; return t => { const n = Math.random() * 2 - 1; l += .6 * (n - l); p += 6.283 * (90 + 500 * Math.exp(-t * 50)) / sr; return Math.tanh((Math.sin(p) * Math.exp(-t * 20) * 1.4 + l * Math.exp(-t * 60) * 2 + (Math.sin(t * 15700) + Math.sin(t * 23600) * .6) * Math.exp(-t * 13) * .3) * 1.4) * .9; }; }, 3);
    this.gen('down', .6, sr => { let p = 0; return t => { p += 6.283 * (48 + 90 * Math.exp(-t * 18)) / sr; return Math.sin(p) * Math.exp(-t * 8) * .95; }; });
    this.gen('drip', .35, () => { let l = 0; return t => { l += .22 * (Math.random() * 2 - 1 - l); return l * (Math.random() < .5 ? 1 : .3) * Math.exp(-Math.abs(t - .08) * 16) * 1.1; }; }, 3);
    this.gen('hit', .14, () => { let l = 0; return t => { l += .3 * (Math.random() * 2 - 1 - l); return (l * 1.3 + Math.sin(t * 6.283 * 190) * .8) * Math.exp(-t * 42); }; }, 2);
    this.gen('whiz', .28, () => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .55 * (n - l); return (n * Math.exp(-t * 500) * 1.2 + l * Math.exp(-Math.abs(t - .05) * 26) * .5); }; }, 3);
    // 赤い壁：閉じる重い音と、触れたときの電気の音
    this.gen('gate', .9, sr => { let p = 0, l = 0; return t => { p += 6.283 * (44 + 150 * Math.exp(-t * 9)) / sr; l += .3 * (Math.random() * 2 - 1 - l); return Math.tanh((Math.sin(p) * Math.exp(-t * 5) * 1.1 + l * Math.exp(-t * 16) * 1.4 + Math.sin(t * 5200) * Math.sin(t * 7900) * Math.exp(-t * 7) * .25) * 1.1); }; });
    this.gen('wall', .3, () => t => (Math.sin(t * 1400 + Math.sin(t * 380) * 5) * .5 + (Math.random() * 2 - 1) * .25) * Math.exp(-t * 13) * Math.min(1, t * 300));
    this.clicks('magout', [[0, .5, 1900, 90], [.07, .35, 900, 60], [.1, .2, 3000, 110]], .3);
    this.clicks('magin', [[0, .3, 1200, 90], [.06, .9, 1500, 65], [.075, .4, 2900, 100]], .3);
    this.clicks('bolt', [[0, .6, 2300, 70], [.02, .25, 3400, 40], [.11, .95, 1700, 55], [.12, .4, 3600, 80]], .4);
    this.clicks('pump', [[0, .8, 1100, 45], [.03, .3, 2600, 60], [.15, 1, 1400, 48], [.16, .4, 3000, 80]], .45);
    this.clicks('shellin', [[0, .4, 1500, 100], [.05, .7, 1900, 70]], .25);
    this.clicks('dry', [[0, .55, 2600, 150]], .1); this.clicks('swap', [[0, .3, 800, 40], [.09, .35, 1900, 90]], .3); this.clicks('pin', [[0, .5, 4200, 90], [.09, .3, 5200, 60]], .3);
    this.clicks('mark', [[0, .5, 3100, 120]], .08); this.clicks('mark2', [[0, .6, 2500, 70], [.05, .6, 3750, 70]], .2);
  },
  // 画面のボタンの音。撃鉄のような硬い芯に、短い電子音を重ねる
  buttons() {
    const osc = (q, f) => q < 0 ? 0 : Math.tanh((Math.sin(q * f * 6.283) + Math.sin(q * f * 2 * 6.283) * .35) * 1.4), tick = (q, k) => q < 0 ? 0 : (Math.random() * 2 - 1) * Math.exp(-q * k), fade = (q, k) => q < 0 ? 0 : Math.exp(-q * k) * Math.min(1, q * 900);
    this.gen('uiTap', .09, () => t => tick(t, 700) * .5 + osc(t, 1480) * fade(t, 70) * .32 + Math.sin(t * 1500) * Math.exp(-t * 90) * .3);
    this.gen('uiTab', .12, () => t => tick(t, 900) * .35 + osc(t, 1760) * fade(t, 85) * .22 + osc(t - .035, 2350) * fade(t - .035, 65) * .24);
    this.gen('uiGo', .42, sr => { let p = 0; return t => { p += 6.283 * (70 + 190 * Math.exp(-t * 42)) / sr; return Math.sin(p) * Math.exp(-t * 20) * .75 + tick(t, 320) * .45 + tick(t - .045, 420) * .28 + osc(t - .02, 880) * fade(t - .02, 24) * .2 + osc(t - .075, 1319) * fade(t - .075, 13) * .24; }; });
    // LINK≡ の起動、終了、通知
    this.gen('lkOn', .62, () => t => [[0, 659], [.09, 988], [.18, 1319], [.27, 1976]].reduce((a, [d, f]) => a + Math.sin((t - d) * f * 6.283) * fade(t - d, 9) * .2, 0) + tick(t, 60) * .06 + Math.sin(t * 6.283 * (90 + 260 * t)) * fade(t, 6) * .22);
    this.gen('lkOff', .34, () => t => [[0, 1319], [.07, 880], [.14, 523]].reduce((a, [d, f]) => a + Math.sin((t - d) * f * 6.283) * fade(t - d, 15) * .24, 0));
    this.gen('lkNote', .5, () => t => [[0, 1568], [.1, 2093]].reduce((a, [d, f]) => a + (Math.sin((t - d) * f * 6.283) + Math.sin((t - d) * f * 2.01 * 6.283) * .3) * fade(t - d, 11) * .24, 0));
    this.gen('uiBack', .2, () => t => tick(t, 600) * .35 + osc(t, 1175) * fade(t, 55) * .24 + osc(t - .045, 784) * fade(t - .045, 34) * .28);
  },
  // どのボタンでも鳴らす。固有の音を持つボタン（装備、移動、ガチャなど）では、その音だけにする
  press(e) {
    const b = e.target.closest?.('button,summary,input[type=checkbox]'); if (!b || b.disabled || b.matches('#act') || b.closest('#offer,[data-b]')) return; const n = this.n, k = b.type === 'checkbox' ? 'uiTab' : b.matches('.back,#resume,#howok,#quit,#tskip,[data-o="0"],[data-a=drop]') || /^(戻る|閉じる)$/.test(b.textContent.trim()) ? 'uiBack' : b.matches('.go,.tile,#toCity') ? 'uiGo' : b.closest('.tabs,#slots') ? 'uiTab' : 'uiTap';
    setTimeout(() => { if (this.n === n) this.ui(k, b.type === 'checkbox' && !b.checked ? .8 : 1); }, 0);
  },
  // 最初の1回は、音が使えるようになるのを待って鳴らす
  ui(k, rate = 1) { this.init(); const c = this.ctx; if (!c) return; const f = () => this.play(k, { vol: UIVOL[k], rate }); c.state === 'running' ? f() : c.resume().then(f, () => {}); },
  // 賞金とガチャの音
  menu() {
    const bell = (f, q) => q < 0 ? 0 : (Math.sin(q * f * 6.283) + Math.sin(q * f * 2.76 * 6.283) * .3) * Math.exp(-q * 9);
    // 店に入ったときの音：ドアベル、入店のチャイム、のれん、低い鐘、きしむ扉、湯おけ。報告のはんこ
    const ting = (f, q, d) => q < 0 ? 0 : (Math.sin(q * f * 6.283) + Math.sin(q * f * 2.41 * 6.283) * .45 + Math.sin(q * f * 4.17 * 6.283) * .2) * Math.exp(-q * d) * Math.min(1, q * 900);
    this.gen('bell', 1.7, () => t => ([[0, 1], [.11, .7], [.2, .85], [.34, .45], [.47, .5], [.66, .25], [.85, .14]].reduce((a, [w, g], i) => a + ting(i % 2 ? 2489 : 2093, t - w, 5.5) * g, 0)) * .2);
    this.gen('chime', 2, () => t => [[784, 0], [988, .2], [1175, .4], [880, .72], [1319, .92]].reduce((a, [f, w]) => { const q = t - w; return q < 0 ? a : a + (Math.sin(q * f * 6.283) + Math.sin(q * f * 2 * 6.283) * .25) * Math.exp(-q * 3.4) * Math.min(1, q * 200); }, 0) * .2);
    this.gen('noren', .7, () => { let l = 0; return t => { l += .25 * (Math.random() * 2 - 1 - l); return l * Math.sin(Math.min(1, t / .5) * Math.PI) * .5 + [0, .13, .22].reduce((a, w) => { const q = t - .12 - w; return q < 0 ? a : a + (Math.sin(q * 5200) + Math.sin(q * 7900) * .5) * Math.exp(-q * 55) * .3; }, 0); }; });
    this.gen('lowbell', 2.4, () => t => (ting(392, t, 1.9) + ting(589, t - .16, 2.2) * .6) * .34);
    this.gen('creak', 1.1, sr => { let p = 0, l = 0; return t => { p += 6.283 * (150 + 90 * Math.sin(t * 5) + 40 * Math.sin(t * 31)) / sr; l += .2 * (Math.random() * 2 - 1 - l); const e = Math.sin(Math.min(1, t / .75) * Math.PI); return (Math.tanh(Math.sin(p) * 3) * .16 * (.5 + .5 * Math.sin(t * 95)) + l * .25) * e + (t > .8 ? Math.sin((t - .8) * 700) * Math.exp(-(t - .8) * 30) * .8 + l * Math.exp(-(t - .8) * 40) : 0); }; });
    this.gen('kapon', 1.6, () => { const k = (q, f) => q < 0 ? 0 : (Math.sin(q * f * 6.283) + Math.sin(q * f * 1.52 * 6.283) * .4) * Math.exp(-q * 24); return t => { let s = 0; for (let i = 0; i < 6; i++) s += k(t - i * .19, 620) * Math.pow(.42, i); return s * .7; }; });
    this.gen('stamp', .4, sr => { let p = 0, l = 0; return t => { p += 6.283 * (60 + 160 * Math.exp(-t * 40)) / sr; l += .35 * (Math.random() * 2 - 1 - l); return Math.tanh((Math.sin(p) * Math.exp(-t * 16) + l * Math.exp(-t * 60) * 1.6) * 1.5) * .8; }; });
    // ガチャの演出：鼓動、街灯がともる音、昇格、せり上がる音、★5の鐘
    this.gen('heart', .7, sr => { let p = 0; return t => { const q = t < .2 ? t : t - .2, g = t < .2 ? 1 : .7; p += 6.283 * (46 + 50 * Math.exp(-q * 30)) / sr; return Math.sin(p) * Math.exp(-q * 14) * g; }; });
    this.gen('lamp', .7, () => t => (ting(1568, t, 9) * .3 + (Math.random() * 2 - 1) * Math.exp(-t * 120) * .5 + Math.sin(t * 755) * Math.exp(-t * 7) * .12));
    this.gen('rise', 2.2, sr => { let p = 0, l = 0; return t => { const k = t / 2.2; p += 6.283 * (90 + 900 * k * k) / sr; l += (.03 + .4 * k) * (Math.random() * 2 - 1 - l); return (Math.tanh(Math.sin(p) * 1.5) * .22 + l * .7) * k * Math.min(1, (2.2 - t) * 30); }; });
    this.gen('promo', 1.4, () => t => [784, 1175, 1568, 2349].reduce((a, f, i) => a + ting(f, t - i * .055, 4), 0) * .17);
    this.gen('grand', 4, sr => { let p = 0, l = 0; const C = [[131, 0], [196, 0], [262, 0], [392, .1], [523, .2], [659, .3], [784, .42], [1047, .56], [1319, .7]]; return t => { p += 6.283 * (40 + 120 * Math.exp(-t * 12)) / sr; l += .3 * (Math.random() * 2 - 1 - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 3) * .9 + l * Math.exp(-t * 6) * .6 + C.reduce((a, [f, w]) => { const q = t - w; return q < 0 ? a : a + (Math.sin(q * f * 6.283) + Math.sin(q * f * 1.004 * 6.283) + Math.sin(q * f * 2 * 6.283) * .4) * Math.exp(-q * 1.3) * Math.min(1, q * 60); }, 0) * .1) * .85; }; });
    this.gen('heal', 1.1, () => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .35 * (n - l); return (n - l) * .2 * Math.min(1, t * 60) * Math.exp(-Math.max(0, t - .22) * 16) + (bell(784, t - .16) + bell(1175, t - .27) + bell(1568, t - .4)) * .15; }; });
    this.gen('coin', .5, () => t => (bell(1319, t) + bell(1976, t - .07)) * .3);
    this.gen('rare', 1.6, () => t => [523, 659, 784, 1047, 1319].reduce((a, f, i) => a + bell(f, (t - i * .09) * .5) * .24, 0));
    this.gen('train', 7, () => { let l = 0, m = 0; return t => { const n = Math.random() * 2 - 1, e = Math.sin(Math.min(1, t / 7) * Math.PI), k = (t * 1.45) % 1; l += .09 * (n - l); m += .4 * (n - m); return (l * 2.2 + m * .5 * (Math.exp(-k * 26) + Math.exp(-Math.abs(k - .16) * 40))) * e * .8; }; });
    this.gen('door', .5, () => { let l = 0; return t => { l += .2 * (Math.random() * 2 - 1 - l); return l * Math.sin(Math.min(1, t / .45) * Math.PI) * .9 + Math.sin(t * 5200) * Math.exp(-t * 30) * .1; }; });
    this.gen('blip', .07, () => t => Math.tanh(Math.sin(t * 2300 + Math.sin(t * 1150) * .8) * 1.6) * Math.exp(-t * 46) * Math.min(1, t * 500) * .5); // 話し声と無線
    this.gen('radio', .16, () => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .5 * (n - l); return (n - l) * .35 * Math.exp(-t * 26) + (t > .05 && t < .13 ? Math.sin(t * 9200) * .3 : 0); }; });
    this.gen('flip', .16, () => { let l = 0; return t => { l += .5 * (Math.random() * 2 - 1 - l); return l * Math.exp(-Math.abs(t - .04) * 50) * .9; }; }, 3);
  },
  wind() {
    const c = this.ctx, sr = c.sampleRate, n = sr * 6, b = c.createBuffer(1, n, sr), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { l += .06 * (Math.random() * 2 - 1 - l); d[i] = l; } for (let i = 0; i < 4000; i++) d[i] = lerp(d[n - 4000 + i], d[i], i / 4000);
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / sr; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7;
    this.windG = c.createGain(); this.windG.gain.value = .5; this.windF = f; s.connect(f).connect(this.windG).connect(this.master); s.start();
  },
  // 雨音：風と同じ雑音の高いところだけを鳴らす
  setRain(v) { if (!this.ctx) return; const c = this.ctx; if (!this.rainG) { if (!v) return; const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (.6 + (Math.random() < .004 ? 1.6 : 0)); const s = c.createBufferSource(); s.buffer = b; s.loop = true; const h = c.createBiquadFilter(), l = this.rainF = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 900; l.type = 'lowpass'; l.frequency.value = 6500; this.rainG = c.createGain(); this.rainG.gain.value = 0; s.connect(h).connect(l).connect(this.rainG).connect(this.master); s.start(); }
    if (Math.abs(v - (this.rainV ?? -1)) > .02) { this.rainV = v; this.rainG.gain.setTargetAtTime(v * .075, c.currentTime, .5); this.rainF.frequency.setTargetAtTime(v < .6 ? 1700 : 6500, c.currentTime, .3); } },
  setWind(g) { if (this.ctx) { this.windG.gain.setTargetAtTime(.3 + g * .9, this.ctx.currentTime, .4); this.windF.frequency.setTargetAtTime(320 + g * 420, this.ctx.currentTime, .4); } },
  // o: vol, rev, rate, pos（位置つきなら距離減衰・遅延・左右）
  play(name, o = {}) {
    if (name !== 'radio') this.n++;
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (!this.buf[name]) return; // 起動してすぐは、まだ作り終えていない音がある。鳴らさずに先へ進む
    const s = c.createBufferSource(); s.buffer = pick(this.buf[name]); s.playbackRate.value = (o.rate || 1) * rand(.96, 1.04);
    const g = c.createGain(); let v = o.vol ?? 1, node = s, delay = o.delay || 0, rev = o.rev || 0;
    if (o.pos) {
      const L = this.listener, dx = o.pos.x - L.x, dy = o.pos.y - L.y, dz = o.pos.z - L.z, dist = Math.hypot(dx, dy, dz), ref = o.ref || 4;
      v *= ref / (ref + Math.max(0, dist - 1)); if (v < .004) return;
      delay += dist / 343; rev *= 1 + dist / 25;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(900, 18000 * Math.exp(-dist / 22)) * (o.block ? .35 : 1); node.connect(f); node = f;
      if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp((dx * L.rx + dz * L.rz) / Math.max(dist, .5), -1, 1) * .8; node.connect(p); node = p; }
    }
    g.gain.value = v; node.connect(g); g.connect(this.master);
    if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r).connect(this.rev); }
    s.start(c.currentTime + delay);
  },
  listener: { x: 0, y: 0, z: 0, rx: 1, rz: 0 },
  deafen() { if (!this.ctx) return; const f = this.muffle.frequency, t = this.ctx.currentTime; f.cancelScheduledValues(t); f.setValueAtTime(500, t); f.exponentialRampToValueAtTime(20000, t + 2.6); },
  setVol(v) { this.vol = v; if (this.ctx) this.master.gain.value = v; },
};
