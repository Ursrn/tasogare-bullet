// BGMの作曲と音色。tools/bgm.html で1周分を書き出し、audio/ のMP3にする（ゲーム本体は読み込まない）
const Compose = {
  hz: n => 440 * 2 ** ((n - 69) / 12),
  songs: {
    // ホーム：夕暮れのジャズ風。4小節の和音を4回
    home: { bpm: 90, bars: 16, swing: .12, make(k) {
      const ch = [[46, [57, 62, 65, 69]], [45, [55, 61, 64, 70]], [38, [57, 60, 64, 65]], [36, [58, 62, 63, 67], 41, [57, 60, 63, 67]]], lead = [[0, 81, 3], [3, 79, 1], [4, 77, 2], [6, 74, 4], [12, 72, 2], [14, 74, 2], [16, 76, 3], [19, 73, 1], [20, 70, 6], [32, 69, 2], [34, 72, 2], [36, 77, 3], [39, 76, 1], [40, 74, 6], [48, 75, 3], [51, 74, 1], [52, 70, 4], [56, 72, 3], [59, 69, 1], [60, 67, 3]];
      for (let b = 0; b < 16; b++) {
        const c = ch[b % 4], o = b * 16, late = b >= 8, split = c.length > 2;
        for (const [s, l, v] of [[0, 5, .8], [6, 3, .5], [10, 5, .62]]) { const n = split && s >= 8 ? c[3] : c[1]; n.forEach((q, i) => k.keys(o + s + i * .06, q, l, .15 * v)); }
        const r = c[0], r2 = split ? c[2] : r; for (const [s, n, l] of [[0, r, 5], [6, r + 12, 1.5], [8, r2, 3], [11, r2 + 7, 2], [14, r2 + 12, 1.5]]) k.bass(o + s, n, l, .15);
        k.kick(o, .75); k.kick(o + 7, .4); k.kick(o + 10, .6); k.snare(o + 4, .32); k.snare(o + 12, .34); if (b % 4 === 3) { k.snare(o + 15, .15); k.kick(o + 14, .4); } for (let i = 0; i < 16; i += 2) k.hat(o + i, i % 4 ? .1 : .055, i === 14);
        k.pad(o, c[1].map(n => n - 12), 16, .036);
      }
      for (const p of [64, 192]) for (const [s, n, l] of lead) k.sax(p + s, n - 12, l, p > 100 ? .17 : .15);
      for (let i = 0; i < 64; i += 4) k.keys(128 + i + 2, [77, 76, 77, 75][i / 16 | 0], 2, .08);
    } },
    // 戦闘：走る低音とギター風の刻み
    battle: { bpm: 142, bars: 16, swing: 0, make(k) {
      const R = [40, 36, 38, 35], T = [[64, 67, 71], [64, 67, 72], [62, 66, 69], [63, 66, 71]], line = [[0, 76, 3], [3, 79, 3], [6, 78, 2], [8, 76, 4], [12, 74, 2], [14, 71, 2], [16, 72, 6], [22, 74, 2], [24, 76, 6], [32, 78, 3], [35, 81, 3], [38, 78, 2], [40, 74, 6], [48, 75, 4], [52, 78, 4], [56, 83, 7]];
      for (let b = 0; b < 16; b++) {
        const i4 = b % 4, r = R[i4], o = b * 16, B = b >= 8; for (let i = 0; i < 16; i++) k.saw(o + i, r + ([3, 6, 11, 14].includes(i) ? 12 : 0), .8, i % 4 ? .15 : .2);
        for (const s of B ? [0, 3, 6, 8, 11, 14] : [0, 6, 11]) k.gtr(o + s, r + 12, s === 0 ? 3 : 1.6, .11);
        for (const s of [0, 3, 8, 10]) k.kick(o + s, s ? .75 : .95); k.snare(o + 4, .6); k.snare(o + 12, .62); for (let i = 0; i < 16; i += 2) k.hat(o + i, i % 4 ? .13 : .09, i % 8 === 6); if (b % 8 === 0) k.crash(o, .22); if (i4 === 3) for (const s of [13, 14, 15]) k.snare(o + s, .22 + (s - 13) * .1);
        if (!B) for (let i = 0; i < 16; i += 2) k.pluck(o + i, T[i4][[0, 1, 2, 1][i / 2 % 4]] + 12, 1.6, .085); else k.pad(o, T[i4], 16, .032);
      }
      for (const p of [128, 192]) for (const [s, n, l] of line) k.leadS(p + s, n, l, .125);
    } },
    // 賞金首：半音のうなりと強い打ち込み
    boss: { bpm: 156, bars: 16, swing: 0, make(k) {
      const R = [38, 38, 39, 36], line = [[0, 74, 2], [2, 77, 2], [4, 81, 4], [8, 80, 2], [10, 77, 2], [12, 74, 4], [16, 74, 2], [18, 77, 2], [20, 82, 4], [24, 81, 6], [32, 79, 3], [35, 82, 3], [38, 87, 2], [40, 86, 6], [48, 84, 4], [52, 79, 4], [56, 81, 2], [58, 80, 2], [60, 77, 2], [62, 76, 2]];
      for (let b = 0; b < 16; b++) {
        const r = R[b % 4], o = b * 16; [0, 0, 12, 0, 0, 1, 0, 12, 0, 0, 12, 0, 6, 5, 3, 1].forEach((d, i) => k.saw(o + i, r + d, .8, .19)); for (const s of [0, 3, 6, 10, 12]) k.gtr(o + s, r, s === 6 ? 3.4 : 1.8, .13);
        for (const s of b % 2 ? [0, 2, 6, 8, 10, 11] : [0, 3, 6, 8, 10]) k.kick(o + s, .92); k.snare(o + 4, .66); k.snare(o + 12, .68); for (let i = 0; i < 16; i++) k.hat(o + i, i % 2 ? .05 : .12, i % 8 === 4); if (b % 4 === 0) k.crash(o, .26); if (b % 4 === 3) for (let i = 8; i < 16; i++) k.snare(o + i, .12 + i * .024);
        k.bell(o, r + 48, 6, .05); k.bell(o + 8, r + 49, 6, .04); k.pad(o, [r + 24, r + 31, r + 36], 16, .034);
      }
      for (const p of [64, 192]) for (const [s, n, l] of line) k.leadS(p + s, n, l, .125);
    } },
    // 店：軽いボサノバ。木琴風の音が品物を選ぶように跳ねる
    shop: { bpm: 112, bars: 16, swing: .06, make(k) {
      const ch = [[41, [57, 60, 64, 67]], [38, [57, 60, 65, 69]], [43, [58, 62, 65, 69]], [36, [58, 62, 64, 69]], [41, [57, 60, 64, 67]], [40, [55, 58, 62, 67], 45, [55, 61, 64, 70]], [38, [57, 60, 65, 69], 43, [58, 62, 65, 69]], [36, [58, 62, 64, 69]]];
      const a = [[0, 84, 2], [3, 81, 1], [4, 79, 2], [6, 81, 1.5], [10, 84, 1], [12, 86, 3], [16, 84, 1], [18, 81, 1], [20, 77, 3], [26, 79, 1], [28, 81, 3], [32, 82, 2], [35, 81, 1], [36, 79, 2], [38, 77, 1.5], [42, 79, 1], [44, 81, 3], [48, 79, 5], [58, 76, 1], [60, 77, 1], [62, 79, 1]], c = [[0, 81, 1], [2, 84, 1], [4, 88, 3], [8, 86, 1], [10, 84, 3], [16, 82, 1], [18, 79, 1], [20, 85, 3], [24, 82, 1], [26, 81, 1], [28, 79, 3], [32, 81, 1], [34, 84, 1], [36, 86, 2], [40, 82, 1], [42, 81, 1], [44, 77, 3], [48, 79, 2], [52, 82, 2], [56, 81, 2], [60, 76, 3]];
      for (let b = 0; b < 16; b++) {
        const q = ch[b % 8], o = b * 16, sp = q.length > 2; for (const [s, l, v] of [[0, 2, .7], [3, 2, .5], [6, 3, .62], [10, 2, .55], [13, 2, .5]]) (sp && s >= 8 ? q[3] : q[1]).forEach((n, i) => k.keys(o + s + i * .05, n, l, .1 * v));
        const r = q[0], r2 = sp ? q[2] : r; k.bass(o, r, 5, .17); k.bass(o + 6, r + 7, 1.6, .13); k.bass(o + 8, r2, 5, .16); k.bass(o + 14, r2 + 7, 1.6, .12);
        k.kick(o, .5); k.kick(o + 6, .3); k.kick(o + 8, .45); k.kick(o + 14, .28); for (const s of b % 2 ? [2, 5, 10, 13] : [0, 3, 6, 10, 12]) k.pluck(o + s, 96, .3, .035); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .085 : .035, 0); if (b >= 8) for (const s of [4, 12]) k.snare(o + s, .13);
        k.pad(o, q[1], 16, .018);
      }
      for (const p of [0, 128]) for (const [s, n, l] of a) { k.bell(p + s, n, l, .062); k.pluck(p + s, n, l * .7, .05); } for (const [s, n, l] of c) { k.bell(64 + s, n, l, .055); k.pluck(64 + s, n - 12, l, .06); k.sax(192 + s, n - 12, l, .1); k.pluck(192 + s, n, l * .7, .035); }
    } },
    // 調達：札がめくれる前の高鳴り。跳ねる低音と4つ打ち、鈴の駆け上がり、後半で主旋律が開く
    gacha: { bpm: 122, bars: 16, swing: .05, make(k) {
      const ch = [[46, [57, 62, 65, 69]], [45, [55, 61, 64, 67]], [38, [57, 60, 65, 69]], [41, [57, 60, 63, 67]]], a = [[0, 81, 3], [3, 84, 1], [4, 86, 4], [10, 84, 1], [11, 81, 1], [12, 79, 3], [16, 81, 3], [19, 79, 1], [20, 76, 4], [26, 73, 2], [28, 76, 4], [32, 77, 3], [35, 81, 1], [36, 84, 4], [42, 81, 2], [44, 77, 3], [48, 79, 2], [50, 81, 2], [52, 82, 2], [54, 84, 6]];
      for (let b = 0; b < 16; b++) {
        const c = ch[b % 4], o = b * 16, r = c[0], late = b >= 8, last = b % 8 === 7; for (const [s, d, l, v] of [[0, 0, 1.6, .2], [3, 12, .8, .14], [4, 0, 1, .15], [6, 12, 1, .16], [8, 0, 1.4, .18], [10, 7, 1, .15], [11, 12, .8, .14], [14, 10, 1, .15], [15, 12, .8, .13]]) { k.saw(o + s, r + d, l, v * .62); k.bass(o + s, r + d, l, v * .8); }
        for (const [s, l] of [[2, 1.6], [5, 1], [10, 1.6], [13, 1]]) c[1].forEach((n, i) => k.keys(o + s + i * .04, n + 12, l, .085)); k.pad(o, c[1], 16, late ? .032 : .024);
        for (const s of last ? [0, 4, 8] : [0, 4, 8, 12]) k.kick(o + s, .85); for (const s of [4, 12]) k.snare(o + s, .4); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .13 : .04, i % 4 === 2); if (last) for (let i = 8; i < 16; i++) k.snare(o + i, .08 + (i - 8) * .035);
        const up = [...c[1], ...c[1].map(n => n + 12)]; if (b % 2) for (let i = 0; i < 8; i++) k.bell(o + 8 + i, up[i] + 12, 1, .034); for (let i = 0; i < 16; i += late ? 1 : 2) k.pluck(o + i, up[(i * 3) % 8] + 12, .8, late ? .034 : .045); if (b % 8 === 0) k.crash(o, .2);
      }
      for (const p of [64, 128, 192]) for (const [s, n, l] of a) { if (p === 64) k.bell(p + s, n, l, .07); else k.leadS(p + s, n, l, p === 192 ? .1 : .08); if (p === 192) k.bell(p + s, n + 12, l, .04); } for (const [s, n, l] of a) k.sax(192 + s, n - 12, l, .07);
    } },
    // 夕闇市：低いうなりの上で、三味線風の音が陰った音階をたどる
    yami: { bpm: 84, bars: 16, swing: .04, make(k) {
      const R = [40, 40, 41, 38], line = [[0, 76, 2], [2, 77, 1], [3, 76, 1], [4, 71, 4], [10, 69, 1], [11, 71, 1], [12, 72, 3], [16, 71, 3], [19, 69, 1], [20, 65, 2], [22, 64, 6], [32, 76, 2], [34, 77, 2], [36, 81, 3], [39, 83, 1], [40, 81, 2], [42, 77, 2], [44, 76, 3], [48, 74, 2], [50, 76, 1], [51, 77, 1], [52, 76, 6], [60, 71, 1], [62, 72, 1]];
      for (let b = 0; b < 16; b++) {
        const r = R[b % 4], o = b * 16, late = b >= 8; k.pad(o, [r + 12, r + 19, r + 24], 16, .04); for (const [s, d, l] of [[0, 0, 5], [6, 0, 1.4], [7, 1, .9], [8, 0, 4], [13, 7, 1], [14, 5, 1.6]]) k.bass(o + s, r + d, l, .2); if (late) for (const s of [0, 6, 8, 14]) k.saw(o + s, r - 0, 1.4, .07);
        k.kick(o, .8); k.kick(o + 7, .45); k.kick(o + 10, .6); k.snare(o + 4, .16); k.snare(o + 12, .34); if (b % 4 === 3) { k.snare(o + 14, .14); k.snare(o + 15, .2); } for (let i = 0; i < 16; i += late ? 1 : 2) k.hat(o + i, i % 4 === 2 ? .08 : .04, i === 10);
        for (const [s, d] of b % 2 ? [[2, 12], [3, 13], [6, 17], [11, 19]] : [[1, 24], [6, 19], [9, 17], [10, 13]]) k.pluck(o + s, r + 24 + d - 12, 1, .06); k.bell(o + (b % 2 ? 8 : 0), r + 36 + (b % 4 === 2 ? 0 : 7), 6, .035); if (b % 8 === 0) k.crash(o, .1);
      }
      for (const p of [0, 128, 192]) for (const [s, n, l] of line) { k.pluck(p + s, n, l, p === 192 ? .11 : .13); if (p) k.pluck(p + s + .5, n, l * .5, .05); if (p === 192) k.sax(p + s, n - 12, l, .09); }
      for (const [s, n, l] of [[0, 64, 7], [8, 65, 7], [16, 69, 6], [24, 64, 7], [32, 65, 7], [40, 72, 6], [48, 71, 7], [56, 64, 7]]) k.sax(64 + s, n, l, .12);
    } },
    // 極光市中央駅：高い天井に響く、落ち着いた近未来の曲。鐘の分散和音と、ゆっくり動く和音
    term: { bpm: 96, bars: 16, swing: .06, make(k) {
      const C = [[38, [61, 64, 66, 69]], [35, [57, 61, 62, 66]], [43, [59, 62, 66, 69]], [45, [59, 62, 64, 67]], [42, [57, 61, 64, 68]], [35, [57, 62, 64, 66]], [40, [59, 62, 66, 67]], [45, [59, 61, 64, 66]]], arp = [0, 2, 1, 3, 2, 1, 3, 2];
      const line = [[0, 78, 3], [3, 76, 1], [4, 73, 4], [10, 74, 1], [11, 76, 1], [12, 78, 4], [16, 81, 3], [19, 78, 1], [20, 76, 6], [32, 74, 3], [35, 76, 1], [36, 78, 3], [39, 81, 1], [40, 83, 4], [46, 81, 2], [48, 78, 3], [51, 76, 1], [52, 73, 3], [56, 76, 2], [58, 74, 6]];
      for (let b = 0; b < 16; b++) {
        const [r, c] = C[b % 8], o = b * 16, mid = b >= 4, late = b >= 8 && b < 14; k.pad(o, c.map(n => n - 12), 16, .026); k.pad(o, [r + 12, c[3]], 16, .018);
        for (let i = 0; i < 16; i += 2) k.bell(o + i, c[arp[i / 2]] + (i % 8 === 6 ? 24 : 12), 2, i % 4 ? .014 : .024); if (mid) for (const i of [3, 7, 11, 13]) k.pluck(o + i, c[(i + b) % 4] + 12, 1, .02);
        for (const [s, l, v] of [[0, 6, .1], [6, 2, .06], [10, 5, .08]]) c.forEach((n, i) => k.keys(o + s + i * .08, n, l, v * .8)); for (const [s, d, l] of [[0, 0, 5], [6, 12, 1.2], [8, 0, 3], [12, 7, 2], [15, 12, .8]]) k.bass(o + s, r + d, l, .14);
        if (mid) { k.kick(o, .5); k.kick(o + 8, .4); k.kick(o + 14, .22); k.snare(o + 4, .1); k.snare(o + 12, .13); } for (let i = 0; i < 16; i += late ? 1 : 2) k.hat(o + i, i % 4 === 2 ? .045 : .02, i === 14 && mid); if (b % 8 === 0) k.crash(o, .05);
      }
      for (const [s, n, l] of line) { k.keys(64 + s, n, l, .15); k.leadS(128 + s, n, l, .035); k.keys(128 + s, n - 12, l, .08); } for (const [s, n, l] of [[0, 69, 14], [16, 66, 14], [32, 71, 14], [48, 69, 12]]) { k.sax(s, n, l, .045); k.sax(192 + s, n + (s === 32 ? 3 : 0), l, .06); }
    } },
    // ---- 車とバイクのラジオ（js/fm.js）。24小節。はじめの8小節で乗せて、次の8小節で主旋律、最後の8小節で開く ----
    // 夜の高速：刻む低音と、にじむ和音
    fm_a1: { bpm: 112, bars: 24, swing: 0, make(k) {
      const C = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]], [45, [57, 60, 64]], [41, [57, 60, 65]], [43, [55, 59, 62]], [40, [55, 59, 64]]];
      const line = [[0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 69, 4], [12, 72, 2], [14, 74, 2], [16, 77, 6], [22, 76, 2], [24, 72, 6], [32, 79, 3], [35, 76, 3], [38, 74, 2], [40, 76, 6], [48, 74, 4], [52, 71, 4], [56, 74, 3], [59, 76, 3], [64, 81, 4], [68, 79, 2], [70, 76, 4], [76, 74, 2], [78, 76, 2], [80, 77, 3], [83, 81, 3], [86, 84, 8], [96, 83, 4], [100, 81, 2], [102, 79, 4], [108, 76, 2], [110, 79, 2], [112, 76, 12]];
      for (let b = 0; b < 24; b++) {
        const [r, c] = C[b % 8], o = b * 16, top = b >= 16, fill = b % 8 === 7; for (let i = 0; i < 16; i++) k.saw(o + i, r - 12 + (i % 4 === 2 ? 12 : 0), .85, i % 4 ? .13 : .17); k.bass(o, r - 12, 14, .1);
        k.pad(o, c, 16, top ? .04 : .034); k.pad(o, c.map(n => n + 12), 16, .014); for (let i = 0; i < 16; i++) k.pluck(o + i, [...c, c[1] + 12][(i * 3) % 4] + 12, .9, top ? .034 : .044);
        for (const s of [0, 4, 8, 12]) k.kick(o + s, .85); if (b >= 2) for (const s of [4, 12]) k.snare(o + s, .56); for (let i = 0; i < 16; i += 2) k.hat(o + i, i % 4 ? .13 : .06, i % 8 === 6); if (fill) for (const [s, v] of [[10, .3], [11, .34], [13, .4], [14, .45], [15, .5]]) k.snare(o + s, v); if (b % 8 === 0) k.crash(o, .2);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) { k.leadS(p + s, n, l, p === 256 ? .11 : .1); if (p === 256) k.bell(p + s, n + 12, l, .035); } for (const [s, n, l] of line.slice(17)) k.sax(192 + s - 64, n - 12, l, .05);
    } },
    // 湾岸：速い4つ打ちと、跳ねる和音
    fm_a2: { bpm: 128, bars: 24, swing: 0, make(k) {
      const C = [[38, [57, 62, 65, 69]], [34, [58, 62, 65, 69]], [41, [57, 60, 65, 69]], [36, [55, 60, 64, 67]], [43, [58, 62, 67, 70]], [34, [58, 62, 65, 70]], [45, [57, 61, 64, 67]], [45, [57, 61, 64, 69]]];
      const line = [[0, 81, 2], [2, 81, 1], [4, 79, 2], [6, 77, 4], [12, 74, 4], [16, 77, 3], [19, 74, 3], [22, 70, 2], [24, 74, 6], [32, 72, 3], [35, 77, 3], [38, 81, 6], [46, 79, 2], [48, 79, 4], [52, 76, 4], [56, 72, 6], [64, 82, 3], [67, 81, 3], [70, 79, 2], [72, 74, 6], [80, 82, 3], [83, 84, 3], [86, 86, 8], [96, 85, 4], [100, 81, 4], [104, 76, 6], [112, 81, 2], [114, 82, 2], [116, 85, 2], [118, 88, 8]];
      for (let b = 0; b < 24; b++) {
        const [r, c] = C[b % 8], o = b * 16, top = b >= 16; for (const [s, d, v] of [[0, 0, .2], [3, 0, .15], [4, 12, .13], [6, 0, .17], [8, 0, .18], [11, 0, .15], [12, 12, .13], [14, 7, .15]]) { k.bass(o + s, r + d, 1.3, v * .9); k.saw(o + s, r + d, .9, v * .7); }
        for (const [s, l] of [[0, 1.4], [3, 1.4], [6, 1.6], [10, 1.4], [13, 2]]) c.forEach((n, i) => { k.keys(o + s, n + (top ? 12 : 0), l, .075); if (i < 3) k.pluck(o + s, n + 12, l * .6, .04); }); k.pad(o, c, 16, .024);
        for (const s of b === 15 ? [0, 4] : [0, 4, 8, 12]) k.kick(o + s, .9); for (const s of [4, 12]) k.snare(o + s, .45); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .15 : .045, i % 4 === 2); if (b % 8 === 7) for (let i = 8; i < 16; i++) k.snare(o + i, .1 + (i - 8) * .05); if (b % 8 === 0) k.crash(o, .22);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) { k.sax(p + s, n - 12, l, p === 256 ? .1 : .15); if (p === 256) k.leadS(p + s, n, l, .1); }
    } },
    // 爆音：速いギターの刻み
    fm_b1: { bpm: 172, bars: 24, swing: 0, make(k) {
      const R = [40, 43, 38, 45, 40, 43, 36, 35], line = [[0, 76, 2], [2, 79, 2], [4, 81, 4], [8, 79, 2], [10, 76, 4], [16, 74, 3], [19, 71, 3], [22, 74, 8], [32, 78, 2], [34, 81, 2], [36, 86, 4], [40, 81, 4], [44, 78, 3], [48, 76, 4], [52, 73, 4], [56, 69, 6], [64, 83, 3], [67, 81, 3], [70, 79, 2], [72, 76, 6], [80, 79, 3], [83, 83, 3], [86, 86, 8], [96, 84, 4], [100, 79, 4], [104, 76, 4], [108, 79, 3], [112, 78, 3], [115, 75, 3], [118, 71, 8]];
      for (let b = 0; b < 24; b++) {
        const r = R[b % 8], o = b * 16, top = b >= 16, mid = b >= 8 && !top; if (top) for (const [s, l] of [[0, 6], [6, 6], [12, 4]]) k.gtr(o + s, r, l, .13); else for (const [s, l] of b % 2 ? [[0, 1], [2, 1], [4, 2.4], [8, 1], [10, 1], [11, 1], [13, 2.6]] : [[0, 1], [2, 1], [3, 1], [6, 2.4], [10, 1], [12, 3]]) k.gtr(o + s, r, l, .13);
        for (let i = 0; i < 16; i += 2) { k.bass(o + i, r, 1.6, .15); k.saw(o + i, r, 1.4, .09); } for (const s of mid ? [0, 3, 8, 11] : [0, 2, 6, 8, 10]) k.kick(o + s, .92); k.snare(o + 4, .66); k.snare(o + 12, .68); for (let i = 0; i < 16; i += top ? 4 : 2) k.hat(o + i, top ? .2 : .13, top || i % 8 === 6);
        if (b % 4 === 3) for (const [s, v] of [[10, .35], [12, .5], [13, .4], [14, .55], [15, .6]]) k.snare(o + s, v); if (b % (top ? 2 : 4) === 0) k.crash(o, .24); if (top) k.pad(o, [r + 24, r + 31, r + 36], 16, .022);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) { k.leadS(p + s, n, l, .13); if (p === 256) k.leadS(p + s, n - 12, l, .05); } for (const s of [0, 32, 64, 96]) for (const [q, n] of [[8, 76], [9, 79], [10, 81], [12, 83], [13, 81], [14, 79]]) k.leadS(s + 16 + q, n, .9, .09);
    } },
    // 跳ねるロックンロール：歩く低音とサックス
    fm_b2: { bpm: 144, bars: 24, swing: .15, make(k) {
      const R = [45, 45, 38, 38, 45, 45, 40, 43], line = [[0, 81, 2], [2, 84, 1], [3, 81, 2], [6, 79, 2], [8, 76, 6], [16, 74, 2], [18, 75, 1], [19, 76, 3], [24, 72, 2], [26, 69, 5], [32, 81, 2], [34, 78, 2], [36, 74, 4], [42, 76, 2], [44, 78, 3], [48, 81, 3], [51, 84, 3], [54, 86, 8], [64, 88, 3], [67, 86, 1], [68, 84, 2], [70, 81, 6], [80, 79, 2], [82, 81, 2], [84, 84, 2], [86, 81, 8], [96, 80, 3], [99, 83, 3], [102, 88, 6], [110, 86, 2], [112, 83, 3], [115, 79, 3], [118, 74, 2], [120, 79, 6]];
      for (let b = 0; b < 24; b++) {
        const r = R[b % 8], o = b * 16, top = b >= 16; [0, 4, 7, 9, 10, 9, 7, 4].forEach((d, i) => { k.bass(o + i * 2, r - (r > 42 ? 12 : 0) + d, 1.6, .2); k.saw(o + i * 2, r - (r > 42 ? 12 : 0) + d, 1.2, .08); });
        for (const s of [2, 6, 10, 14]) k.gtr(o + s, r, .9, .09); if (top) for (const [s, l] of [[0, 2], [7, 3]]) k.gtr(o + s, r, l, .11); for (const s of b % 2 ? [3, 6, 11] : [0, 3, 10]) [r + 19, r + 24, r + 28].forEach(n => k.keys(o + s, n, 1.3, .07));
        for (const s of [0, 7, 8]) k.kick(o + s, .85); k.snare(o + 4, .6); k.snare(o + 12, .62); for (const s of [0, 3, 4, 7, 8, 11, 12, 15]) k.hat(o + s, s % 4 ? .07 : .15, 0); if (b % 8 === 7) for (const s of [8, 9, 10, 12, 13, 14, 15]) k.snare(o + s, .3 + s * .02); if (b % 8 === 0) k.crash(o, .22);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) { k.sax(p + s, n - 12, l, p === 256 ? .13 : .17); if (p === 256) k.leadS(p + s, n, l, .07); } for (const p of [0, 64]) for (const [s, n] of [[24, 81], [26, 84], [27, 81], [28, 79], [30, 81], [56, 86], [58, 84], [59, 81], [60, 79], [62, 81]]) k.sax(p + s, n - 12, 1.3, .13);
    } },
    // 高速の打ち込み：裏で跳ねる低音と、駆け上がる主旋律
    fm_c1: { bpm: 156, bars: 24, swing: 0, make(k) {
      const C = [[38, [57, 62, 66]], [40, [56, 59, 64]], [37, [56, 61, 64]], [42, [57, 61, 66]], [38, [57, 62, 66]], [40, [56, 59, 64]], [42, [57, 61, 66]], [42, [57, 61, 66]]];
      const line = [[0, 78, 2], [2, 81, 2], [4, 85, 3], [7, 83, 3], [10, 81, 4], [16, 80, 2], [18, 83, 2], [20, 88, 3], [23, 85, 3], [26, 83, 4], [32, 80, 3], [35, 83, 3], [38, 85, 2], [40, 88, 3], [43, 85, 4], [48, 85, 3], [51, 81, 3], [54, 78, 8], [64, 78, 2], [66, 81, 2], [68, 85, 3], [71, 86, 3], [74, 85, 4], [80, 83, 2], [82, 85, 2], [84, 88, 3], [87, 90, 3], [90, 88, 5], [96, 90, 4], [100, 88, 2], [102, 85, 4], [108, 81, 2], [110, 85, 2], [112, 90, 14]];
      for (let b = 0; b < 24; b++) {
        const [r, c] = C[b % 8], o = b * 16, top = b >= 16; for (let i = 0; i < 16; i++) if (i % 4) k.saw(o + i, r + (i % 4 === 2 ? 12 : 0), .8, i % 4 === 2 ? .2 : .13); k.bass(o, r, 1.4, .14); k.bass(o + 8, r, 1.4, .14);
        for (const [s, l] of [[0, 2], [3, 2], [6, 1.6], [8, 2], [11, 2], [14, 1.6]]) for (const n of c) k.pluck(o + s, n + 12, l, .036); k.pad(o, c, 16, .03); if (top) for (let i = 0; i < 16; i++) k.bell(o + i, c[i % 3] + 24, .8, .012);
        for (const s of [0, 4, 8, 12]) k.kick(o + s, .92); for (const s of [4, 12]) k.snare(o + s, .5); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .17 : .05, i % 4 === 2); if (b % 8 === 7) for (let i = 4; i < 16; i++) k.snare(o + i, .1 + i * .03); if (b % 8 === 0) k.crash(o, .24);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) { k.leadS(p + s, n, l, .11); if (p === 256) k.leadS(p + s, n - 12, l, .045); } for (let i = 0; i < 8; i++) for (const [s, d] of [[8, 0], [9, 1], [10, 2], [12, 1], [13, 2], [14, 3]]) k.pluck(i * 16 + s, [...C[i][1], C[i][1][0] + 12][d] + 24, .9, .06);
    } },
    // 浮く：長い旋律と、細かい分散和音。まん中で一度、音が抜ける
    fm_c2: { bpm: 138, bars: 24, swing: 0, make(k) {
      const C = [[36, [60, 63, 67]], [44, [60, 63, 68]], [39, [58, 63, 67]], [46, [58, 62, 65]], [36, [60, 63, 67]], [44, [60, 63, 68]], [41, [60, 65, 68]], [43, [59, 62, 67]]];
      const line = [[0, 79, 6], [6, 77, 2], [8, 75, 6], [14, 77, 2], [16, 72, 10], [28, 75, 4], [32, 79, 6], [38, 82, 2], [40, 79, 6], [46, 77, 2], [48, 74, 10], [60, 77, 4], [64, 84, 6], [70, 82, 2], [72, 79, 8], [80, 80, 6], [86, 84, 2], [88, 87, 8], [96, 84, 6], [102, 80, 4], [108, 77, 4], [112, 79, 6], [118, 83, 4], [124, 86, 4]];
      for (let b = 0; b < 24; b++) {
        const [r, c] = C[b % 8], o = b * 16, gap = b >= 8 && b < 14, rise = b >= 14 && b < 16, top = b >= 16; if (!gap) for (const s of [2, 6, 10, 14]) { k.saw(o + s, r, 1.6, .2); k.bass(o + s, r, 1.6, .14); } else k.bass(o, r, 14, .12);
        for (let i = 0; i < 16; i++) k.pluck(o + i, [...c, c[0] + 12, c[1] + 12][(i * 2 + (i >> 2)) % 5] + 12, .9, gap ? .036 : .05); k.pad(o, c, 16, gap ? .05 : .034); if (top) k.pad(o, c.map(n => n + 12), 16, .02);
        if (!gap && !rise) for (const s of [0, 4, 8, 12]) k.kick(o + s, .92); if (rise) for (let i = 0; i < 16; i += b === 14 ? 2 : 1) k.snare(o + i, .12 + (i + (b - 14) * 16) * .016); if (!gap && !rise) for (const s of [4, 12]) k.snare(o + s, .4); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .15 : .035, i % 4 === 2 && !gap); if (b % 8 === 0) k.crash(o, .24);
      }
      for (const p of [128, 256]) for (const [s, n, l] of line) p === 128 ? k.keys(p + s, n, l, .16) : (k.leadS(p + s, n, l, .12), k.leadS(p + s, n + 12, l, .03));
    } },
    // ---- 重低音の局。速さは控えめにして、重さで乗せる。3小節目までに低音を聞かせ、5小節目で落とす。13〜16小節で一度引いて、17小節目でもう一度落とす ----
    // 鬼の巣：半分の速さで刻むトラップ。滑る低音と、細かく転がる金物
    fm_d1: { bpm: 124, bars: 24, swing: 0, hi: 7, make(k) {
      const R = [29, 29, 30, 27], P = [[[0, 0, 5], [6, 0, 3, 12], [10, 0, 5.5]], [[0, 0, 3], [3, 0, 3], [7, 12, 2, 0], [10, 0, 3], [13, 3, 3, 0]]], bell = [[0, 77, 3], [3, 80, 3], [6, 84, 2], [8, 85, 3], [11, 84, 3], [14, 80, 2], [16, 77, 3], [19, 80, 3], [22, 84, 2], [24, 87, 3], [27, 84, 3], [30, 80, 2], [32, 78, 3], [35, 82, 3], [38, 85, 2], [40, 89, 4], [46, 85, 2], [48, 75, 3], [51, 79, 3], [54, 82, 2], [56, 84, 2], [58, 82, 2], [60, 79, 4]];
      for (let b = 0; b < 24; b++) {
        const r = R[b % 4], o = b * 16, rest = b >= 12 && b < 16, drop = b >= 4 && !rest, two = b >= 16, end = b % 4 === 3;
        for (const [s, d, l, to] of rest ? [[0, 0, 14]] : P[b % 2]) k.sub(o + s, r + d, l, drop ? .62 : .22, to === undefined ? null : r + to);
        if (drop) { for (const s of b % 2 ? [0, 3, 10, 13] : [0, 6, 10]) k.boom(o + s, s ? .8 : 1); k.clap(o + 8, .75); if (end) k.clap(o + 14, .4); if (two) k.snare(o + 8, .5); }
        if (!rest) for (let i = 0; i < 16; i += 2) k.hat(o + i, i % 4 ? .1 : .15, 0); if (drop) { const f = b % 2 ? 12 : 4, n = b % 4 === 1 ? 6 : 8; for (let i = 0; i < n; i++) k.hat(o + f + i * 4 / n, .06 + i * .012, 0); } if (drop && b % 2) k.hat(o + 6, .12, 1);
        k.pad(o, [r + 24, r + 31, r + 36], 16, rest ? .05 : .02); if (drop) for (const s of two ? [0, 3, 6] : [0]) k.brass(o + s, [r + 12, r + 24, r + 31], s === 6 ? 5 : 2.2, two ? .14 : .1);
        if (b === 4 || b === 16) k.crash(o, .3); if (drop && b % 2 === 0) k.shout(o + 4, .2); if (two) k.shout(o + 12, .2); if (b === 3 || b === 15) { k.rise(o, 16, .2); for (let i = 0; i < 8; i++) k.snare(o + 8 + i, .1 + i * .04); }
      }
      for (const p of [0, 64, 128, 192, 256, 320]) for (const [s, n, l] of bell) { k.bell(p + s, n, l, p === 192 ? .07 : .05); k.pluck(p + s, n - 12, l * .8, p >= 256 ? .06 : .04); if (p >= 256) k.leadS(p + s, n - 24, l, .06); }
    } },
    // 地鳴り：うねる低音が主役のダブステップ
    fm_d2: { bpm: 120, bars: 24, swing: 0, hi: 5, make(k) {
      const W = [[[0, 0, 4, 2], [4, 0, 4, 4], [8, 0, 4, 1], [12, 3, 4, 6]], [[0, 0, 6, 3], [6, 12, 2, 8], [8, 0, 3, 2], [11, 1, 5, 6]], [[0, 0, 4, 2], [4, 0, 4, 4], [8, 7, 4, 3], [12, 6, 4, 8]], [[0, 0, 2, 1], [3, 0, 2, 1], [6, 0, 2, 1], [8, -2, 4, 4], [12, 1, 2, 8], [14, 3, 2, 8]]], arp = [64, 71, 76, 79, 77, 76, 71, 67];
      for (let b = 0; b < 24; b++) {
        const r = 28, o = b * 16, rest = b >= 12 && b < 16, drop = b >= 4 && !rest, two = b >= 16;
        if (drop) { for (const [s, d, l, w] of W[b % 4]) { k.wob(o + s, r + 12 + d, l * .94, .3, two && w < 6 ? w * 1.5 : w); k.sub(o + s, r + d, l * .92, .42); } for (const s of b % 2 ? [0, 3, 11] : [0, 6]) k.boom(o + s, 1); k.snare(o + 8, .95); k.clap(o + 8, .6); for (let i = 0; i < 16; i += 2) k.hat(o + i, i % 4 ? .13 : .08, i === 6 || i === 14); if (two) for (const s of [0, 3, 6]) k.gtr(o + s, r + 12, 1.6, .1); }
        else { k.sub(o, r + (b % 4 === 2 ? 1 : 0), 15, .2); k.pad(o, [52, 59, b % 4 === 2 ? 65 : 64], 16, .05); for (const s of [0, 8]) k.boom(o + s, .6); k.clap(o + 8, .3); for (let i = 0; i < 16; i++) k.pluck(o + i, arp[(i * 3 + b) % 8], .9, .05 + (i % 4 ? 0 : .02)); }
        if (b === 3 || b === 15) { k.rise(o, 14, .24); for (let i = 0; i < 14; i++) k.snare(o + i, .08 + i * .03); k.shout(o + 14, .3); } if (b === 4 || b === 16) k.crash(o, .34); if (b % 4 === 3 && drop) for (const s of [13, 14, 15]) k.snare(o + s, .3);
        if (drop && b % 2) for (const [s, n] of [[2, 76], [5, 77], [10, 76], [13, 71]]) k.leadS(o + s, n, 1.2, two ? .1 : .07);
      }
    } },
    // 鉄馬乱舞：つぶれた4つ打ちの低音に、カウベルの旋律が乗るドリフト向けの曲
    fm_d3: { bpm: 104, bars: 24, swing: .06, hi: 5, make(k) {
      const R = [30, 30, 33, 28], line = [[0, 78, 2], [3, 78, 2], [6, 81, 1], [7, 80, 1], [8, 78, 2], [11, 76, 2], [14, 73, 2], [16, 78, 2], [19, 78, 2], [22, 85, 1], [23, 83, 1], [24, 81, 2], [27, 80, 2], [30, 78, 2], [32, 81, 2], [35, 81, 2], [38, 85, 2], [40, 83, 2], [43, 81, 2], [46, 80, 2], [48, 76, 2], [51, 76, 2], [54, 80, 1], [55, 78, 1], [56, 76, 2], [59, 73, 2], [62, 77, 2]];
      for (let b = 0; b < 24; b++) {
        const r = R[b % 4], o = b * 16, rest = b >= 12 && b < 16, drop = b >= 4 && !rest, two = b >= 16;
        if (drop) { for (const s of [0, 4, 8, 12]) k.boom(o + s, 1); if (b % 2) k.boom(o + 14, .7); for (const [s, d, l] of [[0, 0, 1.6], [2, 0, 1.8], [6, 0, 1.8], [7, 12, .8], [10, 0, 1.8], [11, 0, .9], [14, b % 4 === 3 ? 5 : 3, 1.8]]) k.sub(o + s, r + d, l, .6); for (const s of [4, 12]) k.clap(o + s, .7); for (let i = 0; i < 16; i++) k.hat(o + i, i % 4 === 2 ? .17 : .06, i % 4 === 2); if (two) for (const s of [2, 6, 10, 14]) k.brass(o + s, [r + 24, r + 31, r + 36], 1.4, .1); }
        else { k.sub(o, r, 7, .24); k.sub(o + 8, r, 6, .24, r - 2); for (const s of [0, 8]) k.boom(o + s, .7); k.clap(o + 4, .3); k.clap(o + 12, .3); k.pad(o, [r + 24, r + 31, r + 34], 16, .045); }
        if (b === 3 || b === 15) { k.rise(o, 16, .22); for (let i = 0; i < 16; i += i < 8 ? 2 : 1) k.snare(o + i, .1 + i * .028); } if (b === 4 || b === 16) k.crash(o, .3); if (b % 4 === 3 && drop) k.shout(o + 12, .3); if (two && b % 2 === 0) k.shout(o + 4, .22);
      }
      for (const p of [0, 64, 128, 192, 256, 320]) for (const [s, n, l] of line) { k.cow(p + s, n - 12, l, p === 0 || p === 192 ? .13 : .16); if (p >= 256) k.cow(p + s, n, l, .05); }
    } },
    // ---- 海外のバイク乗りが流していそうな、歪んだギターのロック。どれも BPM110 ----
    // 鉄の馬と一本道：腰の重い王道のハードロック。後半はギターソロ
    fm_e1: { bpm: 110, bars: 24, swing: 0, make(k) {
      // [位置, 音, 長さ, 1 なら和音]。0 の音は手のひらで弦を押さえた刻み
      const A = [[[0, 40, 2.6, 1], [3, 40, .9, 0], [4, 40, .9, 0], [6, 45, 1.8, 1], [8, 46, .9, 1], [9, 45, 2, 1], [12, 40, .9, 0], [13, 43, 1, 0], [14, 40, 1.8, 1]], [[0, 40, 2.6, 1], [3, 40, .9, 0], [4, 40, .9, 0], [6, 50, 1.8, 1], [8, 49, .9, 1], [9, 45, 3, 1], [13, 43, .9, 0], [14, 45, .9, 0], [15, 43, .9, 0]]], C = [40, 50, 45, 43];
      const solo = [[0, 71, 3, 2], [4, 74, 1.5], [6, 71, 1.5], [8, 69, 2], [10, 67, 1.5], [12, 64, 4], [16, 67, 1.4], [18, 69, 3, 2], [22, 67, 1.5], [24, 64, 6], [32, 76, 3], [35, 74, 1], [36, 71, 2], [38, 74, 2], [40, 76, 2], [42, 79, 5, 2], [48, 78, 1.5], [50, 76, 1.5], [52, 74, 1.5], [54, 71, 1.5], [56, 74, 2, 2], [58, 71, 1.5], [60, 69, 1], [61, 67, 1], [62, 64, 2]];
      for (let b = 0; b < 24; b++) {
        const o = b * 16, ch = b >= 12 && b < 16 || b >= 20, full = b >= 2, fill = b % 8 === 7 || b === 11, r = C[b % 4];
        if (ch) for (const [s, l] of [[0, 5.6], [6, 1.6], [8, 5.6], [14, 1.8]]) k.riff(o + s, r, l, 1, .9); else for (const [s, n, l, c] of A[b % 2]) k.riff(o + s, n, l, c, c ? .9 : .8);
        if (full) { if (ch) for (let i = 0; i < 16; i += 2) k.ebass(o + i, r - 12, 1.8, .5); else for (const [s, n, l] of A[b % 2]) k.ebass(o + s, n - 12, l, .55); for (const s of ch ? [0, 6, 8, 10] : [0, 3, 8, 10]) k.rkick(o + s, s ? .85 : 1); for (const s of [4, 12]) k.rsnare(o + s, .9); for (let i = 0; i < 16; i += 2) ch ? k.hat(o + i, i % 4 ? .1 : .16, 1) : k.hat(o + i, i % 4 ? .1 : .17, i === 14); if (!ch) for (const s of [0, 4, 8, 12]) k.cow(o + s, 80, .6, .07); }
        else { for (const s of [0, 4, 8, 12]) k.cow(o + s, 80, .6, .1); if (b) k.rkick(o, .8); } if (b === 1 || fill) for (const [s, n] of [[10, 57], [11, 57], [12, 52], [13, 52], [14, 45], [15, 45]]) k.tom(o + s, n, .8); if (b === 2 || b === 12 || b === 16 || b === 20) k.crash(o, .3);
      }
      for (const [s, n, l, bend] of solo) k.lead(256 + s, n, l, .5, bend); for (const [s, n, l] of [[0, 71, 7], [16, 69, 7], [24, 74, 7], [32, 73, 7], [48, 71, 5], [54, 74, 2], [56, 76, 7]]) { k.lead(192 + s, n, l, .4); k.lead(320 + s, n, l, .42); k.lead(320 + s, n + (n === 73 ? 3 : 4 - (n === 69 || n === 74 || n === 71 ? 1 : 0)), l, .22); }
    } },
    // 砂漠の給油所：跳ねるブギー。12小節のブルースを2回
    fm_e2: { bpm: 110, bars: 24, swing: 0, make(k) {
      const R = [45, 45, 45, 45, 50, 50, 45, 45, 52, 50, 45, 52], u = 8 / 3, lick = [[0, 69, 1.2], [u, 72, 1.2], [4, 74, 3, 1], [8, 72, 1.2], [8 + u, 69, 1.2], [12, 67, 1.2], [12 + u, 69, 5]], up = [[0, 76, 3.4, 2], [4, 76, 1.2], [4 + u, 74, 1.2], [8, 72, 1.2], [8 + 4 / 3, 74, 1.2], [8 + u, 72, 1.2], [12, 69, 3.6]];
      for (let b = 0; b < 24; b++) {
        const o = b * 16, r = R[b % 12], two = b >= 12, stop = b === 11 || b === 23; if (stop) { for (const s of [0, 4]) { k.riff(o + s, r, 2, 1, .95); k.ebass(o + s, r - 12, 2, .6); k.rkick(o + s, 1); k.rsnare(o + s, .6); } for (let i = 0; i < 6; i++) { k.tom(o + 8 + i * 4 / 3, 57 - i * 2, .8); k.riff(o + 8 + i * 4 / 3, [52, 50, 49, 47, 45, 43][i], 1.1, 0, .8); } continue; }
        for (let q = 0; q < 4; q++) { const x = o + q * 4, six = q % 2; k.boog(x, r, six ? 9 : 7, 2.3, .85); k.boog(x + u, r, six && q === 3 ? 10 : six ? 9 : 7, 1.1, .7); k.ebass(x, r - 12 + [0, 4, 7, 9][q], 2.4, .55); k.ebass(x + u, r - 12 + [0, 4, 7, 9][q], 1.1, .42); k.hat(x, .15, 0); k.hat(x + u, .1, two && q === 3); if (q % 2) k.rsnare(x, .9); else k.rkick(x, 1); if (q === 1 || q === 3) k.rkick(x + u, .7); }
        if (b % 12 === 0) k.crash(o, .3); if (b % 4 === 3) { k.rsnare(o + 12 + 4 / 3, .4); k.rsnare(o + 12 + u, .6); }
      }
      for (const b of [2, 6, 10]) for (const [s, n, l, d] of lick) k.lead(b * 16 + s, n, l, .42, d); for (const [b, L, t] of [[12, up, 0], [13, lick, 0], [14, up, 0], [15, lick, 12], [16, up, 5], [17, lick, 5], [18, lick, 0], [19, up, 0], [20, up, 0], [21, lick, 5], [22, lick, 0]]) for (const [s, n, l, d] of L) k.lead(b * 16 + s, n + t, Math.min(l, 16 - s), .46, d);
    } },
    // 黒いガソリン：弦を下げた重いリフに、重低音と太いビート
    fm_e3: { bpm: 110, bars: 24, swing: 0, make(k) {
      const A = [[[0, 38, 3, 1], [4, 38, .8, 0], [5, 38, .8, 0], [6, 41, 1.8, 1], [8, 38, .8, 0], [10, 43, 1.8, 1], [12, 44, 1.8, 1], [14, 43, 1.8, 1]], [[0, 38, 3, 1], [4, 38, .8, 0], [5, 38, .8, 0], [6, 41, 1.8, 1], [8, 38, .8, 0], [9, 38, .8, 0], [10, 36, 1.8, 1], [12, 38, 3.6, 1]]], C = [38, 46, 41, 36], mel = [[0, 74, 6], [6, 77, 2], [8, 76, 2], [10, 74, 5], [16, 74, 4], [20, 72, 4], [24, 70, 7], [32, 72, 6], [38, 74, 2], [40, 77, 7], [48, 76, 6], [54, 72, 2], [56, 74, 7]];
      for (let b = 0; b < 24; b++) {
        const o = b * 16, ch = b >= 10 && b < 14 || b >= 20, rest = b < 2 || b >= 14 && b < 16, r = C[(b - (b < 16 ? 10 : 20) + 8) % 4];
        if (ch) { for (const [s, l] of [[0, 7.6], [8, 5.6], [14, 1.8]]) k.riff(o + s, r, l, 1, .95); for (let i = 0; i < 16; i += 2) k.ebass(o + i, r - 12, 1.8, .5); k.sub(o, r - 12 < 26 ? r : r - 12, 13, .3); } else { for (const [s, n, l, c] of A[b % 2]) { k.riff(o + s, n, l, c, c ? .95 : .85); if (!rest) k.ebass(o + s, n - 12, l, .5); } if (!rest) { k.sub(o, 38, 3.4, .32); k.sub(o + 8, 38, 6, .26); } }
        if (rest) { k.hat(o, .16, 0); for (const s of [0, 8]) k.rkick(o + s, .8); if (b % 2) for (const [s, n] of [[8, 55], [10, 50], [12, 45], [13, 45], [14, 41], [15, 41]]) k.tom(o + s, n, .85); }
        else { for (const s of b % 2 ? [0, 5, 6, 10] : [0, 4, 6, 10, 11]) if (ch || s !== 4) k.rkick(o + s, s ? .85 : 1); if (ch) for (const s of [4, 12]) k.rsnare(o + s, .95); else { k.rsnare(o + 4, .95); k.rsnare(o + 12, 1); } for (let i = 0; i < 16; i += ch ? 4 : 2) k.hat(o + i, i % 4 ? .1 : .18, ch); if (b % 4 === 1) for (const s of [14, 15]) k.rsnare(o + s, .5); } if ([2, 10, 16, 20].includes(b)) k.crash(o, .32); if (b >= 16 && !ch && b % 2) k.shout(o + 14, .14);
      }
      for (const p of [160, 320]) for (const [s, n, l] of mel) { k.lead(p + s, n, l, .42); if (p > 200) k.lead(p + s, n - 5, l, .2); }
    } },
  },
  async render(name) {
    const S = this.songs[name], sr = 32000, st = 60 / S.bpm / 4, len = S.bars * 16 * st, OA = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OA(2, Math.ceil((len + 2) * sr), sr), hz = this.hz, at = s => (s + (s % 2 >= 1 ? S.swing * 2 : 0)) * st + .005;
    const out = c.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 3; if (S.hi) { const e = c.createBiquadFilter(); e.type = 'highshelf'; e.frequency.value = 450; e.gain.value = S.hi; out.connect(e); e.connect(c.destination); } else out.connect(c.destination); /* hi: 中高音を持ち上げる量 */ const dry = c.createGain(); dry.connect(out);
    const ir = c.createBuffer(2, sr * 1.4, sr); for (let h = 0; h < 2; h++) { const d = ir.getChannelData(h); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / sr * 4.5) * .5; } const rv = c.createConvolver(), rg = c.createGain(); rv.buffer = ir; rg.gain.value = .5; rv.connect(rg).connect(out);
    const nb = c.createBuffer(1, sr, sr), nd = nb.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1; const cv = new Float32Array(257); for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 5);
    const drive = c.createWaveShaper(); drive.curve = cv; const cab = c.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = 2600; const dg = c.createGain(); dg.gain.value = .3; drive.connect(cab).connect(dg).connect(dry);
    const env = (t, a, v, d, rel, to = dry, wet = 0, pan = 0) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * .55, t + a, Math.max(.03, d * .5)); g.gain.setTargetAtTime(0, t + d, rel); let n = g; if (pan) { const p = c.createStereoPanner?.(); if (p) { p.pan.value = pan; g.connect(p); n = p; } } n.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; n.connect(w).connect(rv); } return g; };
    const osc = (type, f, t, e, to, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(e); return o; }, lp = (f, q, to) => { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const noise = (t, d, v, type, f, wet) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(b).connect(g).connect(dry); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(rv); } s.start(t, Math.random() * .4, d + .02); };
    // ギター：弦のはじきを計算で作り（Karplus-Strong）、歪みと箱鳴りを通す。左右に別々の演奏を置いて厚くする
    const band = c.createGain(); band.connect(dry); const strs = {}, str = (n, long, side) => strs[[n, long, side]] ||= (() => { const f = hz(n), w = long === 2 ? .22 : long ? .32 : .5, N = Math.max(8, Math.floor(sr / f - w)), L = Math.round(sr * (long === 2 ? 4.5 : long ? 3.2 : .7)), b = c.createBuffer(1, L, sr), d = b.getChannelData(0), dec = long === 2 ? .9994 : long ? .9975 : .955, pk = Math.round(N * .14); let l = 0; const e = new Float32Array(N); for (let i = 0; i < N; i++) { l += (long ? .75 : .5) * (Math.random() * 2 - 1 - l); e[i] = l; } for (let i = 0; i < L; i++) d[i] = i < N ? (e[i] - (i >= pk ? e[i - pk] : 0)) * .7 : dec * ((1 - w) * d[i - N] + w * d[Math.max(0, i - N - 1)]); return { b, r: f * (N + w) / sr }; })();
    const bq = (type, f, g, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; b.Q.value = q; b.connect(to); return b; }, amp = (gain, pan, vol, wet) => { const p = c.createStereoPanner(), o = c.createGain(); p.pan.value = pan; o.gain.value = vol; o.connect(p).connect(band); if (wet) { const w = c.createGain(); w.gain.value = wet; p.connect(w).connect(rv); } const sh = c.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * gain; cu[i] = Math.tanh(x + .25) - Math.tanh(.25); } sh.curve = cu; sh.oversample = '4x'; sh.connect(bq('highpass', 75, 0, .7, bq('peaking', 130, 3, 1, bq('peaking', 330, 4, .8, bq('peaking', 2100, 1.5, .9, bq('lowpass', 3500, 0, .8, bq('lowpass', 4300, 0, .6, o))))))); return bq('highpass', 110, 0, .7, bq('peaking', 750, 5, .8, sh)); };
    const G = [amp(5.5, -.75, .15, .08), amp(5.5, .75, .15, .08)], Ld = amp(12, .08, .17, .5), Bs = amp(3, 0, .38, 0);
    const note = (t, n, d, v, long, side, to, rel = .03) => { const q = str(n, long, side), x = c.createBufferSource(), g = c.createGain(); x.buffer = q.b; x.playbackRate.value = q.r; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + rel); x.connect(g).connect(to); x.start(t); x.stop(t + d + rel + .01); return [x, q.r]; };
    // 重低音：低い音はスマートフォンのスピーカーから出ないので、歪ませて倍音を足す。キックのたびに一瞬引っこめる
    const low = c.createGain(), fz = c.createWaveShaper(), fc = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; fc[i] = Math.tanh(x * 4 + .35) - Math.tanh(.35); } fz.curve = fc; const fl = c.createBiquadFilter(), fg = c.createGain(); fl.type = 'lowpass'; fl.frequency.value = 2400; fg.gain.value = .5; fz.connect(fl).connect(fg).connect(low); low.connect(dry); const duck = (t, v) => { low.gain.setValueAtTime(1 - v * .75, t); low.gain.setTargetAtTime(1, t + .03, .045); };
    // 重いキック：胴の低い響き、歪ませた腹の部分、当たりの音を重ねる。まとめの圧縮を通さずに出し、鳴る瞬間はギターと低音を引っこめる
    const kb = c.createGain(), ks = c.createWaveShaper(), kc = new Float32Array(1025); kb.gain.value = .8; kb.connect(c.destination); for (let i = 0; i < 1025; i++) kc[i] = Math.tanh((i / 512 - 1) * 5 + .5) - Math.tanh(.5); ks.curve = kc; const kp = c.createBiquadFilter(), kg = c.createGain(); kp.type = 'lowpass'; kp.frequency.value = 1400; kg.gain.value = .85; ks.connect(kp).connect(kg).connect(kb);
    const thump = (t, v, top, end, len) => { duck(t, v); band.gain.setValueAtTime(1 - v * .5, t); band.gain.setTargetAtTime(1, t + .05, .05); const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(top, t); o.frequency.exponentialRampToValueAtTime(end * 1.5, t + .035); o.frequency.exponentialRampToValueAtTime(end, t + .12); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(v * .85, t + .09); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(ks); const q = c.createGain(); q.gain.value = .55; g.connect(q).connect(kb); o.start(t); o.stop(t + len + .02); noise(t, .025, v * .75, 'bandpass', 3200); noise(t, .05, v * .5, 'lowpass', 420); };
    const k = {
      // full: 1 は根音、5度、8度の和音。0 は短い刻み
      riff(s, n, l, full, v) { const t = at(s), d = l * st; for (const h of [0, 1]) { const x = t + h * .009 + Math.random() * .004; (full ? [0, 7, 12] : [0, 7]).forEach((i, j) => note(x + j * .003, n + i, d, v * (j ? .5 : .75), full ? 1 : 0, h, G[h])); } },
      // ブギーの2音：根音と、5度か6度か7度
      boog(s, n, i, l, v) { const t = at(s), d = l * st; for (const h of [0, 1]) { const x = t + h * .009 + Math.random() * .004; note(x, n, d, v * .7, 1, h, G[h]); note(x + .002, n + i, d, v * .55, 1, h, G[h]); } },
      // 単音のギター。bend: 何半音下から持ち上げるか。長い音は後半で揺らす
      lead(s, n, l, v, bend = 0) { const t = at(s), d = l * st, [x, r] = note(t, n, d * .96, v, 2, 2, Ld, .06), p = x.playbackRate; if (bend) { p.setValueAtTime(r * 2 ** (-bend / 12), t); p.setValueAtTime(r * 2 ** (-bend / 12), t + .05); p.linearRampToValueAtTime(r, t + .17); } if (d > .4) for (let y = t + .28; y < t + d; y += .045) p.linearRampToValueAtTime(r * (1 + .007 * Math.sin((y - t) * 34)), y); },
      ebass(s, n, l, v) { const t = at(s), d = l * st; note(t, n, d, v, 1, 3, Bs, .03); const g = env(t, .006, v * .5, d * .9, .03); osc('sine', hz(n), t, t + d + .2, g); },
      rkick(s, v) { thump(at(s), v, 260, 50, .34); },
      rsnare(s, v) { const t = at(s); noise(t, .24, v * .62, 'highpass', 1700, .55); noise(t, .1, v * .5, 'bandpass', 900, .3); for (const f of [196, 290]) { const g = c.createGain(), o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); g.gain.setValueAtTime(v * .32, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g).connect(dry); o.start(t); o.stop(t + .16); } },
      tom(s, n, v) { const t = at(s), g = c.createGain(), o = c.createOscillator(), w = c.createGain(); o.frequency.setValueAtTime(hz(n) * 1.5, t); o.frequency.exponentialRampToValueAtTime(hz(n), t + .06); g.gain.setValueAtTime(v * .6, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); w.gain.value = .4; o.connect(g).connect(dry); g.connect(w).connect(rv); o.start(t); o.stop(t + .32); noise(t, .03, v * .2, 'bandpass', 2500); },
      boom(s, v) { thump(at(s), v * .95, 300, 46, .38); },
      sub(s, n, l, v, to = null) { const t = at(s), d = l * st, g = c.createGain(), o = c.createOscillator(); o.frequency.setValueAtTime(hz(n), t); if (to !== null) { o.frequency.setValueAtTime(hz(n), t + d * .35); o.frequency.exponentialRampToValueAtTime(hz(to), t + d * .7); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.linearRampToValueAtTime(v * .7, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(fz); const q = c.createGain(); q.gain.value = .34; g.connect(q).connect(low); o.start(t); o.stop(t + d + .02); },
      wob(s, n, l, v, w) { const t = at(s), d = l * st, g = c.createGain(), f = lp(200, 9, g), N = 256, q = new Float32Array(N); for (let i = 0; i < N; i++) q[i] = 160 + 2600 * (.5 - .5 * Math.cos(i / N * d / (st * 4) * w * 2 * Math.PI)) ** 1.6; f.frequency.setValueCurveAtTime(q, t, d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setValueAtTime(v, t + d * .94); g.gain.linearRampToValueAtTime(0, t + d); g.connect(fz); const y = c.createGain(); y.gain.value = .35; g.connect(y).connect(low); osc('sawtooth', hz(n), t, t + d, f, -11); osc('sawtooth', hz(n), t, t + d, f, 11); osc('square', hz(n + 12), t, t + d, f, 4); },
      cow(s, n, l, v) { const t = at(s), d = l * st, b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = hz(n) * 1.6; b.Q.value = .8; b.connect(env(t, .002, v * 1.8, Math.min(d, .16), .07, dry, .35)); osc('square', hz(n), t, t + d + .5, b); osc('square', hz(n) * 1.504, t, t + d + .5, b); },
      clap(s, v) { const t = at(s); for (const [x, q] of [[0, .6], [.011, .7], [.022, 1]]) noise(t + x, q === 1 ? .2 : .02, v * q, 'bandpass', 1500, q === 1 ? .4 : 0); },
      brass(s, ns, l, v) { const t = at(s), d = l * st; ns.forEach((n, i) => { const f = lp(500, 2, env(t, .012, v, d * .8, .06, dry, .35, i * .3 - .3)); f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + d); osc('sawtooth', hz(n), t, t + d + .3, f, -8); osc('sawtooth', hz(n), t, t + d + .3, f, 8); }); },
      // 「ヘイ」に似せた掛け声。声の録音は使わず、口の形に当たる帯域だけを通す
      shout(s, v) { const t = at(s), g = env(t, .02, v * 1.6, .13, .05, dry, .5); for (const [f, q, m] of [[520, 6, 1], [1750, 9, .7], [2600, 9, .4]]) { const b = c.createBiquadFilter(), y = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * .9, t); b.frequency.linearRampToValueAtTime(f * (f > 1e3 ? 1.2 : .75), t + .16); y.gain.value = m * 2; b.connect(y).connect(g); for (const x of [-14, 0, 13]) { const o = osc('sawtooth', 175, t, t + .4, b, x); o.frequency.setValueAtTime(205, t); o.frequency.linearRampToValueAtTime(150, t + .2); } } },
      rise(s, l, v) { const t = at(s), d = l * st, n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = nb; n.loop = true; b.type = 'bandpass'; b.Q.value = 2; b.frequency.setValueAtTime(400, t); b.frequency.exponentialRampToValueAtTime(7000, t + d); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + d * .97); g.gain.linearRampToValueAtTime(0, t + d); n.connect(b).connect(g).connect(dry); n.start(t); n.stop(t + d); },
      kick(s, v) { const t = at(s), g = c.createGain(), o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .09); g.gain.setValueAtTime(v * .8, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g).connect(dry); o.start(t); o.stop(t + .28); noise(t, .012, v * .25, 'highpass', 2500); },
      snare(s, v) { const t = at(s); noise(t, .17, v * .7, 'highpass', 1500, .25); const g = c.createGain(), o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(150, t + .08); g.gain.setValueAtTime(v * .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g).connect(dry); o.start(t); o.stop(t + .14); },
      hat(s, v, open) { noise(at(s), open ? .2 : .045, v, 'highpass', 8000); }, crash(s, v) { noise(at(s), 1.5, v, 'highpass', 4800, .3); },
      bass(s, n, l, v) { const t = at(s), d = l * st; const g = env(t, .01, v, d * .8, .05); osc('sine', hz(n), t, t + d + .4, g); const q = c.createGain(); q.gain.value = .3; q.connect(g); osc('triangle', hz(n), t, t + d + .4, lp(700, 1, q)); },
      saw(s, n, l, v) { const t = at(s), d = l * st, f = lp(300, 5, env(t, .004, v, d * .8, .02)); f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(320, t + d); osc('sawtooth', hz(n), t, t + d + .15, f); osc('square', hz(n - 12), t, t + d + .15, f); },
      gtr(s, n, l, v) { const t = at(s), d = l * st, g = env(t, .003, v * 2.2, d * .7, .03, drive); for (const [i, x] of [[0, -6], [7, 5], [12, 7]]) osc('sawtooth', hz(n + i), t, t + d + .2, g, x); },
      keys(s, n, l, v) { const t = at(s), d = l * st, g = env(t, .006, v, d, .16, dry, .35, (n - 65) / 40), m = c.createGain(), f = hz(n), o = osc('sine', f, t, t + d + .9, g); m.gain.setValueAtTime(f * 1.3, t); m.gain.exponentialRampToValueAtTime(f * .1, t + .5); m.connect(o.frequency); osc('sine', f * 2, t, t + d + .9, m); },
      pad(s, ns, l, v) { const t = at(s), d = l * st; ns.forEach((n, i) => { const f = lp(1300, .5, env(t, .25, v, d - .2, .2, dry, .6, i * .4 - .5)); osc('sawtooth', hz(n), t, t + d + .8, f, -7); osc('sawtooth', hz(n), t, t + d + .8, f, 7); }); },
      sax(s, n, l, v) { const t = at(s), d = l * st, f = lp(1500, 2, env(t, .05, v, d * .9, .08, dry, .7, .15)), a = osc('sawtooth', hz(n), t, t + d + .5, f), b = osc('square', hz(n), t, t + d + .5, f, 6), w = c.createGain(); w.gain.setValueAtTime(0, t); w.gain.linearRampToValueAtTime(14, t + Math.max(.2, d)); osc('sine', 5.2, t, t + d + .5, w); w.connect(a.detune); w.connect(b.detune); a.frequency.setValueAtTime(hz(n) * .96, t); a.frequency.linearRampToValueAtTime(hz(n), t + .05); },
      leadS(s, n, l, v) { const t = at(s), d = l * st, f = lp(3400, 3, env(t, .012, v, d * .85, .05, dry, .5, -.1)); osc('sawtooth', hz(n), t, t + d + .3, f, -9); osc('sawtooth', hz(n), t, t + d + .3, f, 9); osc('square', hz(n - 12), t, t + d + .3, f); },
      pluck(s, n, l, v) { const t = at(s), d = l * st, f = lp(3800, 4, env(t, .003, v, d * .4, .06, dry, .5, s % 4 ? .45 : -.45)); f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(700, t + d); osc('square', hz(n), t, t + d + .3, f); },
      bell(s, n, l, v) { const t = at(s), g = env(t, .003, v, .1, .5, dry, .8); osc('sine', hz(n), t, t + 2, g); osc('sine', hz(n) * 2.76, t, t + 2, g); },
    };
    S.make(k); const r = await new Promise((ok, ng) => { c.oncomplete = e => ok(e.renderedBuffer); const p = c.startRendering(); p?.then?.(ok, ng); });
    // 最後の余韻を先頭へ重ねて、継ぎ目をなくす
    const n = Math.round(len * sr), o = c.createBuffer(2, n, sr); for (let h = 0; h < 2; h++) { const a = r.getChannelData(h), b = o.getChannelData(h); b.set(a.subarray(0, n)); for (let i = n; i < a.length; i++) b[i - n] += a[i]; } return o;
  },
};
