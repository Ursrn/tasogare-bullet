// BLACK DOSSIER の待機モーション12種と、その小さな音。決まりは idle.js と同じで、始まりと終わりは元の姿勢に戻る
// ここが読めなくても、IDLES に行がないだけなので、ふつうの立ち姿になる
// 追加の値：vz 頭や肩の動く装備（0〜1）、gl 表示の乱れ、gl2 表示の場面、ty 体ごとの向き。cue: [秒, 音, 大きさ, 速さ]
Object.assign(IDLES, {
  // GODFATHER：手袋 → 腕時計 → サングラス → コート → 正面を向いて止まる。どれも小さく、ゆっくり
  bd_god: { T: 15, cue: [[1.5, 'bdLeather', .5], [2.3, 'bdLeather', .35, .9], [4.5, 'bdTick', .5], [7.55, 'bdClick', .35], [9.8, 'bdCloth', .7]], f(t, I, E) {
    const a = E(t, .4, 1.4, 2.8, 3.5), b = E(t, 3.2, 4.1, 5.4, 6.2), c = E(t, 6, 7, 8, 8.8), d = E(t, 8.9, 9.7, 10.3, 11.2), pull = Math.max(0, Math.sin((t - 1.2) * 4)) * E(t, 1.2, 1.35, 2.6, 2.8);
    I.lw = Math.max(a, b, c * .25, d); I.rw = Math.max(a, c, d * .8); if (t < 3.3) { Idle.path(I.lh, t, [[0, .2, .1, .24], [1.4, .1, .23, .33], [3.3, .11, .24, .34]]); I.rh.set(.02 - pull * .035, .22 - pull * .012, .37); } else if (t < 6.1) { I.lh.set(.1, .33, .35); I.lq = .3 * b; } else I.lh.set(.31, .02, .05);
    if (t > 5.8 && t < 8.85) I.rh.set(-.085, .655 + E(t, 7.3, 7.6, 7.7, 8) * .012, .235); if (t >= 8.85) { const u = E(t, 9.4, 9.9, 10, 10.5); I.rh.set(-.19 - u * .03, .26 - u * .05, .27 + u * .03); I.lh.set(.19 + u * .03, .26 - u * .05, .27 + u * .03); }
    I.hx = .17 * a + .24 * b - .03 * c + .04 * E(t, 9, 9.6, 10.1, 11) - .035 * E(t, 11, 12, 13.6, 14.8); I.hy = .1 * a + .2 * b - .02 * c; I.hz = -.03 * b; I.cy = .05 * a + .07 * b; I.cx = .025 * b - .02 * E(t, 10.6, 11.8, 13.6, 14.8); I.py = .006 * E(t, 10.6, 11.8, 13.6, 14.8); I.px = .35 * E(t, 3.4, 4.6, 8, 9.4); I.gu = E(t, 9.5, 10, 10.3, 12.2) * .7 + .05; I.gx = E(t, 9.5, 10, 10.3, 12.2) * .16;
  } },
  // 義侠：手袋 → 襟 → ゆっくり正面 → 体を回して、背の龍を見せて止まる
  bd_gik: { T: 16, cue: [[1.7, 'bdLeather', .5], [4.4, 'bdCloth', .45], [8, 'bdStep', .4], [8.8, 'bdStep', .35], [13.4, 'bdStep', .35]], f(t, I, E) {
    const a = E(t, .9, 1.8, 3, 3.7), b = E(t, 3.7, 4.5, 5.5, 6.3), g = Math.max(0, Math.sin((t - 1.6) * 3.6)) * E(t, 1.6, 1.75, 2.8, 3), r = E(t, 7.6, 9.4, 12.4, 14.4), tug = E(t, 4.7, 5, 5.1, 5.4), k = I.st ? 2.35 : .55; I.ty = r * k;
    I.lw = Math.max(a, b); I.rw = Math.max(a, b, r * .55); if (t < 3.7) { I.rh.set(-.1, .2, .34); I.lh.set(-.01 + g * .03, .21 - g * .012, .375); } else { const u = tug * .025; I.lh.set(.1 + u, .38 - u, .25); I.rh.set(-.1 - u, .38 - u, .25); } if (t > 6.6) { I.rh.set(-.3, -.09, .06); I.lw = r * .55; I.lh.set(.3, -.09, .06); }
    I.hx = .14 * a - .07 * b - .02 * r; I.hy = -.08 * a + .06 * E(t, 5.4, 6, 6.2, 7) + r * (I.st ? .5 : .25); I.cy = -.06 * a + r * -.06; I.cx = -.03 * b - .035 * r; I.py = .008 * b + .008 * r; I.px = .5 * E(t, 6.4, 7.4, 8.4, 9.4); I.gu = E(t, 7.9, 8.8, 9.2, 10.6) * .45 + tug * .15;
  } },
  // ENFORCER：手首の装備を確かめ、拳を握る
  bd_enf: { T: 8.5, cue: [[1.9, 'bdBeep', .3], [2.5, 'bdBeep', .25, 1.2], [5.35, 'bdLeather', .8, .8]], f(t, I, E) {
    const a = E(t, .3, 1.2, 3.3, 4), b = E(t, 4.2, 5.1, 6.3, 7.4), tap = E(t, 1.7, 1.85, 1.95, 2.15) + E(t, 2.35, 2.5, 2.6, 2.8), sq = E(t, 5.2, 5.45, 6.1, 6.6); I.lw = Math.max(a, b * .5); I.rw = Math.max(a * .95, b); if (t < 4.1) { I.lh.set(.06, .24, .35); I.rh.set(-.0 + tap * .015, .27 - tap * .02, .4); } else { I.lh.set(.31, .0, .08); I.rh.set(-.17, .27 + sq * .035, .35 - sq * .03); }
    I.hx = .24 * a + .13 * b - sq * .1; I.hy = .13 * a - .15 * b; I.cy = .06 * a - .06 * b; I.cx = .04 * a + sq * .045; I.py = -.01 * a - sq * .012; I.cr = Math.sin(t * 40) * .003 * sq; I.gu = sq * .22;
  } },
  // FIELD MARSHAL：制帽のつばをつまんで直し、背筋を伸ばす
  bd_mar: { T: 9, cue: [[1.75, 'bdClick', .3], [4.5, 'bdStep', .45], [4.6, 'bdLeather', .3]], f(t, I, E) {
    const a = E(t, .4, 1.4, 2.7, 3.6), b = E(t, 3.8, 4.6, 7.3, 8.6), n = E(t, 1.6, 1.85, 2.1, 2.5); I.vz = n; I.rw = Math.max(a, b * .9); I.lw = b * .9; if (t < 3.7) I.rh.set(-.09, .72 + n * .008, .24); else I.rh.set(-.16, -.05, -.2); I.lh.set(.16, -.05, -.2); I.hx = .1 * a - .07 * b; I.hy = -.05 * a + .24 * E(t, 5.4, 6, 6.4, 7.2); I.cx = -.085 * b; I.py = .02 * b; I.cy = -.04 * a; I.gu = E(t, 4, 4.5, 4.8, 6) * .3;
  } },
  // IRONCLAD：重い肩を片方ずつ持ち上げて回す
  bd_iro: { T: 9.5, cue: [[.7, 'bdServo', .6], [3.1, 'bdServo', .6, .88], [5.5, 'bdServo', .7, .75], [6.5, 'bdThud', .6]], f(t, I, E) {
    const a = E(t, .5, 1.5, 2.2, 3.1), b = E(t, 2.9, 3.9, 4.6, 5.4), c = E(t, 5.4, 6.2, 6.5, 6.75), j = Math.exp(-Math.max(0, t - 6.65) * 5) * (t > 6.65 ? 1 : 0); I.vz = Math.max(a, b, c); I.cr = -.085 * a + .085 * b; I.cy = .12 * a - .12 * b; I.cx = -.05 * c + .03 * j * Math.cos(t * 30); I.lw = Math.max(a * .8, c); I.rw = Math.max(b * .8, c); I.lh.set(.42, .1 + a * .04 + c * .05, .16); I.rh.set(-.42, .1 + b * .04 + c * .05, .16); I.le = a * .5 + c * .3; I.hy = -.22 * a + .22 * b; I.hx = .06 * (a + b) - .06 * c; I.py = -.018 * (a + b) + .015 * c - .03 * j; I.px = -.6 * a + .6 * b;
  } },
  // EXECUTOR：立てた襟を、指先で一度だけなでる
  bd_exe: { T: 8, cue: [[1.7, 'bdLeather', .45], [2.8, 'bdLeather', .3, 1.1]], f(t, I, E) {
    const a = E(t, .5, 1.5, 3.4, 4.5), s = smooth(1.6, 3, t); I.lw = a; I.rw = a; I.lh.set(.115, .55 - s * .09, .2 + s * .03); I.rh.set(-.115, .55 - s * .09, .2 + s * .03); I.hx = -.05 * a + .1 * E(t, 4.4, 5.2, 6.4, 7.5); I.hy = .14 * E(t, 2.8, 3.6, 4, 4.8) - .22 * E(t, 4.6, 5.4, 6.4, 7.5); I.hz = .04 * a; I.cx = -.025 * a; I.px = .5 * E(t, 3.6, 4.8, 6.2, 7.6); I.gu = E(t, 3.2, 3.8, 4.4, 6) * .35;
  } },
  // FIXER：左の袖口を直し、そのまま腕時計を見る
  bd_fix: { T: 9, cue: [[1.5, 'bdCloth', .35], [2.1, 'bdClick', .3, 1.2], [4.4, 'bdTick', .55], [4.9, 'bdTick', .45], [5.4, 'bdTick', .4]], f(t, I, E) {
    const a = E(t, .4, 1.3, 3, 3.6), b = E(t, 3.2, 4.1, 6, 7), g = Math.max(0, Math.sin((t - 1.3) * 5)) * E(t, 1.3, 1.45, 2.6, 2.8), n = E(t, 6.9, 7.2, 7.4, 7.8); I.lw = Math.max(a, b); I.rw = a; I.lh.set(b > a ? .1 : .13, b > a ? .345 : .21, .345); I.rh.set(.055 + g * .03, .215, .345); I.lq = .3 * b; I.hx = .2 * a + .25 * b + n * .08; I.hy = .17 * a + .2 * b; I.hz = .05 * b; I.cy = .05 * a + .06 * b; I.px = -.7 * a - .8 * b; I.cr = .02 * b;
  } },
  // BLACK OPS：弾倉、無線、暗視ゴーグルの順に点検する
  bd_ops: { T: 10, cue: [[1.3, 'bdClick', .4], [2, 'bdClick', .4, .9], [4.1, 'bdBeep', .3, .8], [6.3, 'bdClick', .5, 1.2], [7.7, 'bdClick', .5, 1.1]], f(t, I, E) {
    const a = E(t, .3, 1.1, 2.6, 3.2), b = E(t, 3.1, 3.9, 5.1, 5.7), c = E(t, 5.5, 6.2, 7.8, 8.8), p = Math.max(0, Math.sin((t - 1.1) * 8)) * E(t, 1.1, 1.2, 2.4, 2.5); I.rw = a; I.rh.set(-.08 + smooth(1.6, 1.9, t) * .08, .08 - p * .02, .3); I.lw = Math.max(b, c); if (t < 5.6) I.lh.set(.11, .3, .275); else Idle.path(I.lh, t, [[5.6, .1, .6, .28], [6.3, .05, .69, .27], [6.8, .05, .8, .22], [7.4, .05, .8, .22], [7.9, .05, .69, .27]]); I.vz = E(t, 6.3, 6.8, 7.3, 7.8); I.hx = .24 * a + .08 * b - .05 * c; I.hy = .2 * b - .3 * E(t, 6.6, 7, 7.2, 7.7); I.hz = .1 * b; I.cx = .04 * a; I.py = -.012 * a;
  } },
  // AFTERBURN：バイザーを上げて空を見て、また下ろす
  bd_aft: { T: 9, cue: [[1.5, 'bdServo', .3, 1.5], [5.3, 'bdServo', .3, 1.35], [5.95, 'bdClick', .5]], f(t, I, E) {
    const u = E(t, 1.5, 2.3, 5.3, 6), a = E(t, .5, 1.4, 2.4, 3.2), b = E(t, 4.5, 5.2, 6.1, 7); I.vz = u; I.lw = a + b; Idle.path(I.lh, t, [[1.4, .13, .63, .25], [2.3, .13, .75, .22], [4.6, .13, .75, .22], [5.3, .13, .75, .22], [6, .13, .62, .25]]); I.hx = -.22 * E(t, 2.4, 3.2, 4.2, 5) + .04 * b; I.hy = .24 * E(t, 2.6, 3.3, 4.1, 4.8); I.cx = -.05 * E(t, 2.4, 3.2, 4.2, 5); I.rw = E(t, 6.6, 7.2, 7.6, 8.5) * .8; I.rh.set(-.12, .22, .32); I.px = .5 * u;
  } },
  // BLACK MARKET：ゴーグルを額へ持ち上げて品定めし、かけ直す
  bd_mkt: { T: 9.5, cue: [[1.5, 'bdLeather', .4, 1.2], [5.9, 'bdLeather', .4, 1.1], [6.3, 'bdClick', .35]], f(t, I, E) {
    const u = E(t, 1.4, 2, 5.7, 6.3), a = E(t, .4, 1.2, 2.3, 3), b = E(t, 5, 5.6, 6.5, 7.4); I.vz = u; I.rw = a + b; I.lw = b; const y = .655 + u * .1; I.rh.set(-.13, y, .235); I.lh.set(.13, y, .235); I.hx = .14 * E(t, 2.8, 3.5, 4.4, 5) - .05 * u; I.hy = -.32 * E(t, 2.7, 3.3, 3.7, 4.2) + .3 * E(t, 3.8, 4.3, 4.7, 5.3); I.hz = .07 * E(t, 2.7, 3.3, 4.6, 5.3); I.cx = .05 * E(t, 2.8, 3.5, 4.4, 5); I.cy = I.hy * .3; I.px = -.6 * u;
  } },
  // GHOST PROTOCOL：表示が乱れ、別の顔に切り替わる。体はほとんど動かない
  bd_gho: { T: 9, cue: [[1.6, 'bdGlitch', .4], [4.3, 'bdGlitch', .3, 1.3], [7, 'bdGlitch', .35, .85]], f(t, I, E) {
    const g = E(t, 1.55, 1.6, 2.15, 2.2) + E(t, 4.25, 4.3, 4.6, 4.65) + E(t, 6.95, 7, 7.4, 7.45), j = Math.floor(t * 18); I.gl = g; I.gl2 = t > 2.15 && t < 4.3 ? 4 : t > 4.6 && t < 7 ? 6 : 0; const a = E(t, .6, 1.4, 7.4, 8.6); I.hx = .1 * a + Math.sin(j * 7.3) * .035 * g; I.hy = Math.sin(j * 3.1) * .07 * g + .16 * E(t, 2.4, 2.9, 3.8, 4.2) - .16 * E(t, 4.8, 5.3, 6.4, 6.9); I.hz = Math.sin(j * 5.7) * .06 * g; I.lw = E(t, 4.7, 5.4, 6.3, 7); I.lh.set(.12, .56, .24); I.cx = .03 * a; I.py = -.006 * a;
  } },
  // WASTED：肩をぐるりと回し、首の布を引き上げる
  bd_was: { T: 9, cue: [[1.1, 'bdLeather', .5, .8], [2.2, 'bdThud', .25, 1.5], [5, 'bdCloth', .5]], f(t, I, E) {
    const a = E(t, .3, 1, 3.1, 3.9), p = (t - .8) * 3.4, b = E(t, 4, 4.8, 6.1, 7.1), tug = E(t, 5, 5.3, 5.5, 5.9); I.lw = Math.max(a * .85, b); I.lh.set(b > a ? .05 : .36 + Math.sin(p) * .05, b > a ? .46 + tug * .045 : .16 + Math.cos(p) * .07, b > a ? .24 : .12 + Math.cos(p) * .08); I.le = a * .4; I.cr = (.055 + Math.sin(p) * .05) * a; I.cy = Math.cos(p) * .08 * a; I.hz = -.16 * a + .08 * b; I.hy = -.2 * a + .1 * b; I.hx = .05 * a + .16 * b - tug * .14; I.py = -.01 * a; I.px = -.5 * a + .4 * b; I.cx = .05 * b; I.gu = tug * .25 + a * .1;
  } },
});
Object.assign(Idle, {
  // 音の合図。自分の体か、試着の体のときだけ、小さく鳴らす
  cue(id, t0, t1, k) { const q = IDLES[id]?.cue; if (!q || !Sound.ctx) return; for (const [t, n, v, r] of q) if (t0 < t && t1 >= t) { this.sounds(); Sound.play(n, { vol: v * k, rate: r || 1 }); } },
  sounds() {
    if (!Sound.ctx || Sound.buf.bdCloth) return; const T = 6.283185, G = (n, d, f, k) => Sound.gen(n, d, f, k), N = () => Math.random() * 2 - 1;
    G('bdCloth', .7, () => { let l = 0, m = 0; return t => { const n = N(); l += .35 * (n - l); m += .05 * (n - m); return (l - m) * Math.sin(Math.min(1, t / .7) * Math.PI) ** 2 * (.7 + .3 * Math.sin(t * 34)) * .8; }; }, 2);
    G('bdLeather', .5, () => { let l = 0, m = 0, p = 0; return t => { const n = N(); l += .16 * (n - l); m += .05 * (n - m); p += (Math.random() < .02 ? 1 : 0) - p * .08; return ((l - m) * 1.6 + (n * .12 + Math.sin(t * 900 + Math.sin(t * 40) * 8) * .1) * p) * Math.sin(Math.min(1, t / .5) * Math.PI); }; }, 3);
    G('bdTick', .09, () => t => (Math.sin(t * 5200 * T) * Math.exp(-t * 300) + Math.sin(t * 3100 * T) * Math.exp(-t * 180) * .5) * .5); G('bdClick', .12, () => { let l = 0; return t => { l += .5 * (N() - l); return l * Math.exp(-t * 130) + Math.sin(t * 2300 * T) * Math.exp(-t * 90) * .3 + l * Math.exp(-Math.abs(t - .05) * 300) * .6; }; }, 2);
    G('bdServo', .95, sr => { let p = 0, l = 0; return t => { const e = Math.min(1, t * 12) * Math.min(1, (.95 - t) * 9), f = 150 + 190 * smooth(0, .35, t) - 120 * smooth(.6, .95, t); p += T * f / sr; l += .3 * (N() - l); return (Math.tanh(Math.sin(p) * 1.6 + Math.sin(p * 3.01) * .5) * .2 + Math.sin(p * 7.02) * .06 + l * .16) * e; }; }); G('bdThud', .5, sr => { let p = 0, l = 0; return t => { p += T * (46 + 90 * Math.exp(-t * 26)) / sr; l += .12 * (N() - l); return Math.tanh(Math.sin(p) * Math.exp(-t * 9) * 1.2 + l * 2 * Math.exp(-t * 26) + Math.sin(t * 610 * T) * Math.exp(-t * 24) * .15) * .8; }; });
    G('bdBeep', .16, () => t => (Math.sin(t * 1850 * T) + Math.sin(t * 2775 * T) * .4) * .22 * Math.min(1, t * 300) * Math.exp(-t * 16)); G('bdGlitch', .42, () => { let h = 0, q = 0; return t => { const k = Math.floor(t * 46); if (k !== q) { q = k; h = Math.random(); } return (h < .28 ? 0 : h < .6 ? Math.sign(Math.sin(t * T * (300 + h * 2600))) * .16 : N() * .22) * Math.min(1, (.42 - t) * 10); }; }, 3); G('bdStep', .24, () => { let l = 0; return t => { l += .14 * (N() - l); return l * Math.exp(-t * 34) * 2 + Math.sin(t * 760) * Math.exp(-t * 60) * .3; }; }, 2);
  },
});
