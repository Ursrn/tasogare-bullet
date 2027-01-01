// 「遊び人」遊佐 玄：戦いをゲームとして楽しむ、強すぎる老人。街を歩いていると、予告なしに向こうから歩いてくる
// 倒しても3回起き上がり、そのたびに銃を替え、難易度が上がる。同じ種類の銃ばかり当てると、避け方を覚える
// 3段目からは、見えない相棒（旧軍の試作無人機）と二人がかりで来る。無人機はふだん透明で、雨、霧、煙、銃の光の中でだけ輪郭が見える
// 起こり方と報酬の受けとりは street.js の仕組みに乗る。2人以上のときは部屋を作った人の端末で進める
// 強さと出やすさはここで変える。lv: 出はじめる評判、near far: 現れる距離（m）、talk: 話しかけてくる近さ、life: 相手をしないと帰るまでの秒数
// pay: はじめて勝ったとき、again: 2回目から（街で会ったとき）、tower: 2回目から（無限の塔で挑む依頼。何度でも受けられるので低くしてある）
// learn: 1つの種類の銃で、段の体力のこの割合を削ると覚える、dull: 覚えた銃の効き、hide: 隠れ続けると回復を始める秒数、heal: 1秒の回復の割合
const YUSA = { lv: 15, near: 30, far: 62, talk: 9, life: 80, pay: 100000, again: 50000, tower: 10000, rate: { new: .6, lost: .3, won: .1 }, learn: .3, dull: .3, hide: 7, heal: .025, down: 2.4, up: 3.6 };
// 段ごとの体力、銃、動き。aim: 近くで当たる割合、離れるほど下がる度合い（m）、いちばん低い割合。走っても、当たりにくさは2割しか変わらない
// T はふつうの敵と同じ書き方（foes.js）
const YUSAT = [
  { lv: 'かんたん', gun: '拳銃', hp: 8500, dmg: 1.35, dash: .5, aim: [.42, 75, .16], T: { range: 12, spd: 1.25, burst: [3, 2], gap: .14, rest: [.55, .85], acc: 1.6, dmg: 1.2 } },
  { lv: 'ふつう', gun: '散弾銃', hp: 10000, dmg: 1.25, dash: .9, aim: [.85, 16, .13], T: { range: 4, push: 1, stand: 1, spd: 1.6, burst: [1, 0], rest: [.6, .9], acc: 1.5, dmg: 2.2, reach: 13 } },
  { lv: 'むずかしい', gun: '狙撃銃', hp: 10000, dmg: 1.3, dash: 1, aim: [.6, 80, .3], T: { range: 16, far: 6, own: 1, spd: 1.35, stand: 1, burst: [1, 0], rest: [1, 1.5], acc: 1, dmg: 1 } },
  { lv: '鬼', gun: '軽機関銃', hp: 18000, dmg: 1.3, dash: 1.4, aim: [.24, 170, .08], T: { range: 10, spd: 1.35, stand: 1, burst: [14, 8], gap: .075, rest: [.65, 1.2], acc: .85, dmg: .95 } },
];
// 段ごとの大技。a: 体力が半分になるまで、b: そのあと。cd: 大技と大技の間（秒）。中身は Yusa.MV
const YUSAMV = [
  { cd: [6.5, 8.5], a: ['leap'], b: ['leap', 'bombs'] },
  { cd: [6, 8], a: ['fan', 'leap'], b: ['fan', 'leap', 'rows'] },
  { cd: [5.5, 7.5], a: ['shells', 'rows', 'leap'], b: ['shells', 'rows', 'fan', 'leap'] },
  { cd: [4.5, 6], a: ['grid', 'shells', 'fan', 'leap'], b: ['grid', 'shells', 'fan', 'leap', 'rows'] },
];
// 大技の痛さ。fan: 扇の散弾、rows: 床の帯、grid: 床の格子、shell: てき弾、leap: 跳び降り、ring: そのあとの輪（跳んで避ける）
const YUSAHIT = { fan: 36, rows: 36, grid: 36, shell: 33, leap: 42, ring: 18 };
const YUSABOSS = { name: '遊佐 玄', geo: 25, hp: YUSAT[0].hp, burst: 0, dmg: YUSAT[0].dmg, type: 'yusa', yusa: 1, cry: 'いい夜だねえ。ちょっと撃ち合おうか' };
Object.assign(JOBS, { yusa: { name: '遊び人、遊佐 玄', tab: '', street: 1, cls: 'boss', pay: YUSA.pay, up: 0, n: 0, max: 0, text: d => `${d}に、強すぎる老人が現れた。`, goal: '遊佐 玄に勝つ' } });
// 特殊任務にいつも出ている依頼。種類は同じ yusa のまま、場所が無限の塔なら Yusa.up が真になる
const YUSAJ = { ...JOBS.yusa, name: '遊佐 玄からの招待', tab: 'special', goal: '無限の塔で遊佐 玄に勝つ' };
JOBNEWS.yusa = d => [`${d}で深夜の銃撃戦、相手は老人ひとり`, '倒れたはずの男は、担架が着く前に姿を消していた。目撃者によると「楽しかった」と言っていたという。'];

// 戦いのあいだの空。時間や街によらず、赤みを残した暗い夜にする。人の姿は見えるように、まわりの光は残す
FSKY.yusa = { at: 'night', mul: .34, sat: .55, tint: [1.25, .82, .95], sun: .8, hemi: 1.05, dens: .0062, win: [1.3, 1.3], sign: [1.3, 1.3], lit: 2.6, glow: [1.6, 1.6], neon: C3(.34, .07, .09), gun: .9, aer: 1, fog: C3(.07, .025, .04), fk: .55, blm: 1.1, gsat: 1.05, lift: C3(.006, .001, .004), gain: C3(1.04, .98, .95) };

// 「プレイボール！」の間だけの空。影が落ちて、遊佐の輪郭だけが残る
FSKY.yusab = { ...FSKY.yusa, mul: .05, sat: .9, tint: [1.9, .35, .4], sun: .16, hemi: .17, dens: .05, lit: .25, glow: [.2, .2], neon: C3(.05, 0, .005), fog: C3(.012, .001, .003), blm: 1.3, lift: C3(.004, 0, .001), gain: C3(1.12, .82, .82) };

// ---- 台詞。段ごとに、始まりと、体力が半分になったとき ----
const YUSASAY = {
  // 気さくで、よく笑い、相手をほめる。けれど、命の話だけは最後まで噛み合わない。怒らせない、脅させない、理由を語らせない
  call: ['やあ、こんばんは。いい夜だねえ。ご飯はもう食べた？', 'そう、よかった。じゃあ、ちょっと撃ち合おうか。'],
  tower: ['やあ、来てくれたんだ。ここ、眺めがいいだろう？', '待ってたよ。弾なら、たくさん用意してある。', 'いいねえ。勝つまで帰らない顔だ。'],
  ball: 'プレイボール！',
  back: ['やあ、また会えたね。元気そうで、うれしいよ。', 'この前の傷、もういいの？　……うん、じゃあ始めよう。'],
  open: ['まずは拳銃だけで遊ぼう。縛りがあるほうが、燃えるんだ。', 'いやあ、今のは痛かった。うまいねえ、君。続きからいこう。', 'ここから二人プレイだ。相方は、恥ずかしがり屋でね。', 'ガチで行くよ。'],
  mi: ['縛って、その構えですか……。本気で行ってください！', 'surprise|起き上がった！？　……いま、確かに倒しましたよね？', 'surprise|何か飛んでいます！　雨や煙、銃の光で輪郭が出ます！', '……声が、少しも変わらない。お願いです、帰ってきて。'],
  half: ['おっと。いいねえ、ちゃんと狙ってる。親御さんも鼻が高いね。', '近いねえ。君の顔がよく見えて、うれしいよ。', 'さっきの、見えてた？　いい目だ。大事にしなさいね。', 'いやあ、まいった。君のこと、本当に気に入ったよ。'],
  // 段の途中の掛け合い。m ミナト、f 遊佐
  talk: [
    [['m', 'あの、どうしてこんなことを？　誰かに頼まれたんですか。'], ['f', 'いや、誰にも。天気がよかったからかな。']],
    [['m', '何度も撃たれて、怖くないんですか！'], ['f', '怖い？　ああ、みんなそれを聞くねえ。どんな感じなの、それ。']],
    [['m', 'ふたりとも死ぬかもしれないんですよ！'], ['f', 'うん。だから楽しいんじゃない。……あれ、違った？']],
    [['m', '……話は通じるのに、何も届いていない気がします。'], ['f', 'そうかい？　私は、仲よくなれたと思ってたけどなあ。']],
  ],
  learn: ['その銃はもう覚えたよ。ほかのも見せてくれるかな。', '同じ手が続くねえ。大丈夫、焦らなくていいよ。'],
  heal: ['隠れるの？　じゃあ、その間に回復しておこうかな。', '休憩かい。いいね、水分もとるんだよ。'],
  low: ['顔色が悪いねえ。無理しないで。……撃つけどね。', '痛いかい。うんうん、がんばってるねえ。'],
  reload: ['弾切れかい。待つよ。……うそだけどね。'], nade: ['投げ物ね。はいはい、それは避けるやつだ。'],
  // 大技を出しながら
  laugh: ['ははははははは'],
  grid: ['ははははははは', 'マス目のゲームは得意かい？　踏む所を、間違えないようにね。'], shells: ['ははははははは', 'これ、派手でいいだろう？　ご近所には内緒だよ。'],
  eye: ['あ、相方が落とされた。直すの、けっこう面倒なんだよ。'],
  bye: ['気分じゃないか。いいよ、風邪ひかないようにね。'],
  end: '負けた負けた。……ああ、楽しかったよ。君も、楽しかったろう？', mi2: 'surprise|……え？　倒れていた場所に、もう誰もいません。',
};
BOSSTALK[YUSABOSS.name] = { get open() { return YUSASAY.open[Yusa.k]; }, get mi() { return YUSASAY.mi[Yusa.k]; }, get half() { return YUSASAY.half[Yusa.k]; }, end: YUSASAY.end, mi2: YUSASAY.mi2 };
Object.assign(RADIO, { yusa: ['minato', 3, 0, 'surprise|……待って。前から、おじいさんがひとり。歩き方が、普通じゃありません。', 'surprise|あの人……銃を持っています。なのに、散歩みたいに歩いてくる。'] });
FEATS.push(
  { id: 'yusam', g: 'foe', r: 3, name: 'プレイボール', text: '遊佐 玄に出会う', k: 'yusam', n: 1 },
  { id: 'yusa', g: 'foe', r: 4, name: '楽しかったよ', text: '遊佐 玄に勝つ', k: 'yusa', n: 1 },
  { id: 'yusa1', g: 'foe', r: 4, name: 'ノーコンティニュー', text: '遊佐 玄に、相棒も仲間もなしで勝つ', k: 'yusa1', n: 1 },
  { id: 'yusae', g: 'foe', r: 3, name: '見えない相方', text: '遊佐 玄の無人機を3回落とす', k: 'yusaeye', n: 3 },
);

// ---- 専用の銃。勝った人だけがもらえる。cont: 倒れる一撃をこらえたあと、次に使えるまでの秒数 ----
const YUSAGUN = { id: 'ys_p', slot: 'pistol', star: 6, yusa: 1, lim: 1, name: '続きから', note: '電源を切るのは、負けた人の仕事だよ。', trait: ['コンティニュー', '構えている間、倒れる一撃を体力40でこらえる。次に使えるまで2分かかる。'], d: { cal: '縛りプレイ用フルオート', dmg: 66, head: 4, rpm: 460, auto: true, mag: 20, res: 180, hip: .012, ads: .002, kick: .013, reload: 1.35, reloadE: 1.6, speed: 1.14, flash: .34, cont: 120, arm: { ...ARMS.pistol, c: [2.4, 5.6, 1.4], c2: [5, 7, 3] } }, pal: { slide: 0xe8e0cc, blk: 0x4a4650, gm: 0x8a8478 }, opt: { comp: 1, glow: 0x9aff5a }, orn: 'arcade' };
ITEMS.push(YUSAGUN); ITEM[YUSAGUN.id] = YUSAGUN;
CUTS.ys_p = { ...CUTS.x_r, c: ['#141a10', '#7a8a4a', '#e8ffc0'], en: 'CONTINUE?' };
// 古い携帯ゲーム機の飾り：横に小さな緑の画面、十字のボタン、赤い丸ボタン、後ろに差したカセット
Star.ORN.arcade = (b, g) => {
  const I = 0xe8e0cc, K = 0x2a2830, R = 0xb0283c; for (const s of [-1, 1]) {
    const X = s * .0148; b.add('metal', rbox(.003, .020, .034, .002), xf(X, .004, -.034), K); b.add('glow', Box(.0012, .013, .024), xf(s * .0167, .004, -.034), g); b.add('metal', Box(.002, .0095, .0032), xf(s * .0152, .004, .006), K); b.add('metal', Box(.002, .0032, .0095), xf(s * .0152, .004, .006), K);
    for (const [y, z] of [[.0075, .032], [.0005, .042]]) b.add('metal', new THREE.SphereGeometry(.0036, 12, 8), xf(s * .0146, y, z), R); for (let i = 0; i < 3; i++) b.add('metal', Box(.0014, .0014, .010), xf(s * .0149, -.004 + i * .004, .064, .5), K);
  }
  b.add('metal', rbox(.019, .022, .026, .002), xf(0, .025, .052), 0x6a7a4a); b.add('metal', rbox(.014, .012, .0275, .001), xf(0, .027, .052), I); b.add('glow', new THREE.TorusGeometry(.0128, .0016, 6, 24), xf(0, .003, -.157), g);
};

// ---- 体。銃だけが違う5つの姿（29 は大技で持ち替えるてき弾銃）。表の番号 25〜29 は数え上げに出さず、会うまで作らない ----
{
  // つば広の中折れ帽。つばは横が少し反り、前は下がる。山は前をつまみ、上をへこませる。帯に十字ボタンの飾り
  const hat = (b, c, band) => {
    const P = (t, o) => new V3((.0765 + o) * Math.sin(t), 0, -.006 + (.097 + o) * Math.cos(t)), T = u => u * 6.2832 - 3.1416, Y = t => .150 - .004 * Math.cos(t), dk = new THREE.Color(c).multiplyScalar(.6).getHex();
    const brim = d => THAT.grid((u, v) => { const t = T(u), p = P(t, .012 + v * (.066 - .010 * Math.abs(Math.sin(t)))); p.y = Y(t) + d + v * v * (.020 * Math.sin(t) ** 2 - .015 * Math.max(0, Math.cos(t))); return p; }, 48, 5); b(brim(.001), c, null, 1); b(brim(-.001), dk);
    b(THAT.grid((u, v) => { const t = T(u), k = Math.min(1, v / .7), q = Math.max(0, (v - .7) / .3), p = P(t, .019 - .013 * k); p.x *= 1 - .26 * k * smooth(-.2, 1, Math.cos(t)); p.y = lerp(Y(t) - .004, .252 + .010 * Math.cos(t) - .012 * Math.exp(-((t / .32) ** 2)), k) + .007 * Math.sin(q * 3.1416) - .026 * q * q; p.x *= 1 - q; p.z = lerp(p.z, p.z * .72, q); return p; }, 48, 12), c);
    b(THAT.grid((u, v) => { const t = T(u), p = P(t, .0212 - .004 * v); p.y = Y(t) + .001 + .024 * v; return p; }, 48, 2), band);
    for (const [w, h] of [[.016, .0055], [.0055, .016]]) b(new THREE.BoxGeometry(.006, h, w), 0xd8b45a, xf(.0965, .163, .008));
  };
  // 帽子の下の白髪と、もみあげから続く豊かなひげ
  WKao.CUT.yusa = function (T) { this.CUT.under.call(this, T); this.CUT.beard.call(this, T); const { lk, j } = T; for (const s of [1, -1]) for (let i = 0; i < 10; i++) { const a = .96 + i * .058, y0 = lerp(.050, .132, smooth(.98, 1.36, a)), y1 = lerp(.010, .040, smooth(.96, 1.46, a)); lk([[s * a, y0, .002], [s * a, lerp(y0, y1, .35), .0095], [s * (a - .02) + j(.015), lerp(y0, y1, .75), .0105], [s * (a - .03) + j(.02), y1, .004]], .0125, .0058, .1, { r: .8, e: 2.5, sw: .08, n: 12 }); } };
  const N = { b: 'u', on: 'js lp co vf open', w: 1.19, h: 1.06, tint: { 1: '#3a3634', 2: '#26242a', 3: '#8f8a80', 4: '#1e1814', 5: '#54202a', 7: '#54202a' }, skin: 0xcc9f84, head: b => hat(b, 0x2a2626, 0x4a141c), f: { s: 'b', kx: 1.08, ky: .96, cut: 'yusa', hair: '#d4d2ce', tip: '#f4f2ee', bc: '#e8e6e2', iris: '#3a2a20', eye: [-.10, .0060, -.0042, 1], brow: [1.9, .002, -.004, 1.7], scar: 1, calm: [.9, 0, -.2, .88], hit: [1.5, .5, -.6, .92], dead: [1, 0, -.2, .95], lash: [.9, .5, .4, 0], skin: [0, .25, .2, 0], old: 1.1, g: { cz: .002, jw: .26, cw: .34, ch: .002, ck: .08, ft: .04, nw: .34, nz: .003, nb: .002, mw: .16, br: .004 } },
    // 腰に下げた古い携帯ゲーム機
    body: (A, B) => { A(B.hips, rbox(.030, .125, .080, .012), xf(.205, -.035, .055, .12, 0, .06), 0xd8d0bc, KD.gloss); A(B.hips, rbox(.006, .046, .056, .004), xf(.2215, -.006, .055, .12, 0, .06), 0x3a3a42, KD.gloss); A(B.hips, Box(.004, .034, .044), xf(.2245, -.006, .055, .12, 0, .06), 0xa8c46a, KD.gloss); A(B.hips, Box(.006, .007, .024), xf(.2195, -.064, .040, .12), 0x2a2830); A(B.hips, Box(.006, .024, .007), xf(.2195, -.064, .040, .12), 0x2a2830); for (const [y, z] of [[-.058, .074], [-.070, .082]]) A(B.hips, new THREE.SphereGeometry(.0065, 10, 8), xf(.2195, y, z), 0xb0283c, KD.gloss); A(B.hips, limb([.19, .06, .04], [.205, .025, .055], .005, .005, 6), null, 0x3a281c, KD.leather); } };
  // 回転式のてき弾銃。太い筒と、6発入りの丸い弾倉
  FGUN.gl = (z, g, c) => { const M = 0x1c1c22, S = 0x4c4e58, O = 0x3a4632; z(.0330, .30, .014, -.36, S); z(.0400, .05, .014, -.50, M); z(.0270, .006, .014, -.527, 0x060608); z(.0700, .135, .004, -.13, O, 20); z(.0740, .016, .004, -.055, M, 20); z(.0740, .016, .004, -.205, M, 20); for (let i = 0; i < 6; i++) { const a = i * 1.047; g(CylZ(.0215, .0215, .004, 12), xf(Math.cos(a) * .043, .004 + Math.sin(a) * .043, -.214), c); } g(prof([[-.13, -.038], [.06, -.038], [.06, .040], [-.10, .040]], .050, .008), null, M); g(prof([[-.05, -.03], [-.012, -.03], [-.045, -.128], [-.088, -.118]], .034, .006), null, M); g(prof([[-.10, .030], [-.34, .012], [-.352, -.090], [-.318, -.090], [-.10, -.030]], .036, .006), null, M); g(prof([[-.02, .0], [.02, .0], [.01, -.10], [-.015, -.10]], .030, .006), xf(0, -.02, -.34), M); g(Box(.012, .034, .05), xf(0, .060, -.24), M); };
  ['pistol', 'shot', 'long', 'lmg', 'gl'].forEach((gun, i) => {
    Object.defineProperty(FBODY, 25 + i, { value: [{ ...N, gun, gc: 0xa8c46a }], enumerable: false });
    SUIT2[25 + i] = { c: 0x3a3634, p: 0x26242a, s: 0x8f8a80, t: 0x8f8a80, smile: 1, vest: 0, h: 0xdcdad6, k: 0xcc9f84, hat: 0x2a2626, band: 0x6e1c28, coat: 1, gun: gun === 'gl' ? 'shot' : gun };
  });
}
FOES.yusa = { ...GUNNER, id: 'yusa', name: YUSABOSS.name, on: 'yusaHit', act: (e, dt, dist, sp) => Yusa.act(e, dt, dist, sp) };
Foes.yusaHit = (e, n, d, part, kind) => Yusa.struck(e, n, d, kind);

const Yusa = {
  k: 0, ct: 0, used: {}, dirty: false, // k: いまの段、ct: 「続きから」がまた使える時刻
  get e() { const b = G.bossE; return b?.boss?.yusa && b.alive ? b : null; },
  // 出会った数。1度の登場で1回だけ数える
  met() { if (this.mt && G.time - this.mt < 90) return; this.mt = G.time; this.s('yusam'); },
  s(k, n = 1) { Life.stat(k, n); },

  // ---- 現れる ----
  want() { if (Life.peak() < YUSA.lv || !this.ready()) return false; return Math.random() < (!Life.n('yusam') ? YUSA.rate.new : !Life.n('yusa') ? YUSA.rate.lost : YUSA.rate.won); },
  // 体をまだ読んでいなければ、先に読んでおく
  ready() { if (!FBod.on || FBod.ready) return true; FBod.want(); return false; },
  begin(at) {
    const P = G.player.p, q = at || Roam.spot(P.x, P.z, YUSA.near, YUSA.far); if (!q || (!at && (!World.path(P.x, P.z, q.x, q.z).length || TURF.some(t => Math.hypot(t.x - q.x, t.z - q.z) < t.r + 52)))) return false; const d = districtAt(q.x, q.z); if (!d.foes) return false; this.k = 0;
    const s = { no: ++Street.no, k: 'yusa', x: q.x, z: q.z, yaw: 0, d, hard: 5, lv: 12, hp: 100, t: 0, boss: { ...YUSABOSS }, reward: Life.n('yusa') ? YUSA.again : YUSA.pay }; Street.now = s; Street.last = 'yusa'; Roam.evT = Math.max(Roam.evT, 60); G.wave = s.lv; Thumb.face(YUSABOSS.geo);
    const e = Roam.tag(Roam.foe(s, 4, true, s.boss)); if (!e) { Street.now = null; return false; } this.used = {}; Object.assign(e, { yt: 0, ysaid: 0, ytalk: 0, yp: 0, ylv: 0 }); this.wear(e, 0); this.dirty = true; return true;
  },
  // 段に合う銃と強さにする
  wear(e, k) {
    this.k = k; const S = YUSAT[k], v = YUSABOSS.geo + k; e.boss.geo = v; e.boss.dmg = S.dmg; Object.assign(e.T, { push: 0, stand: 0, far: 0, own: 0, reach: 99, aim: d => clamp(S.aim[0] - d / S.aim[1], S.aim[2], S.aim[0]) * (G.moveAmt > .6 ? .8 : 1) * (G.player.crouch > .5 ? .85 : 1) }, S.T); if (e.nb) FBod.use(e, null); e.root.scale.setScalar(1.04); if (FBod.has(v)) FBod.dress(e, v); else { e.mesh.geometry = Foes.geo(v); e.root.scale.x = 1.18; }
    e.hp = e.maxHp = S.hp * Duo.more(1.5); Object.assign(e, { yl: {}, ylk: null, yhide: 0, ytk: 0, ytt: 0, yrT: 3, dcd: .6, ncd: 3, shotT: .8, burst: 0, chg: 0, lgC: 1.2, lg: null, vl: null, upT: 0, blk: 0, ym: null, ymc: 4, ymL: '', ygun: 0, yhs: 0 });
  },
  say(e, k, pr = 2) { const T = G.time, L = YUSASAY[k]; if (Banter.cv || (this.used[k] || 0) > T || !Banter.free(pr)) return false; this.used[k] = T + 24; Banter.speak(e, Banter.line(L)); return true; },
  // 歩いて近づいてくる。まだ撃たない。離れていけば、追いかけてはこない
  stroll(e, dt, dist) {
    const P = G.player, s = Street.now; e.yt += dt; const near = dist < YUSA.talk && !G.rider && P.hp > 0; let sp = 0; if (!e.ysaid && dist < 30 && World.los(e.eye, P.eye)) { e.ysaid = 1; Radio.say('yusa'); }
    if (e.ytalk || near) {
      if (!e.ytalk) { e.ytalk = 1; e.yw = 0; this.lines = Life.n('yusam') ? YUSASAY.back : YUSASAY.call; this.met(); } e.yw -= dt; if (e.yw <= 0) { if (e.ytalk > 2 || dist > 26) { if (dist > 26) { e.ytalk = 0; return this.idle(e, dt, 0); } return this.fight(e); } if (Banter.idle) return this.fight(e); Radio.clear(1); Banter.speak(e, this.lines[e.ytalk - 1]); e.yw = 1.4 + this.lines[e.ytalk - 1].length * .075; e.ytalk++; }
    } else if (s) {
      if ((e.yp -= dt) < 0) { e.yp = 1; e.path = World.path(e.p.x, e.p.z, P.p.x, P.p.z); e.pi = 0; } const n = e.path[e.pi]; if (n) { const x = n.x - e.p.x, z = n.z - e.p.z, l = Math.hypot(x, z); if (l < .35) e.pi++; else { sp = 1.5; e.v.x = x / l * sp; e.v.z = z / l * sp; const d = Math.atan2(x, z) - e.yaw; e.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 5); World.move(e.p, e.v.x * dt, e.v.z * dt, .28, 1.7); } }
      s.x = e.p.x; s.z = e.p.z;
    }
    if (!sp) { const d = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z) - e.yaw; e.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); } this.idle(e, dt, sp);
  },
  idle(e, dt, sp) { if (!sp) e.v.set(0, 0, 0); e.phase += sp * dt * 6.2832 / Gait.cycle(Math.max(.4, e.walk)); e.walk = damp(e.walk, sp, 8, dt); e.aim = damp(e.aim, 0, 6, dt); e.aimP = damp(e.aimP, 0, 6, dt); e.crouch = damp(e.crouch, 0, 6, dt); e.hurt = 0; e.pose(dt); },
  fight(e) { e.calm = false; e.spot = 1; e.see = true; e.home = { x: e.p.x, z: e.p.z, r: 16 }; e.goto(); },

  // ---- 無限の塔で、いつでも挑める依頼 ----
  up(j) { return j?.kind === 'yusa' && j.x === Tower.X; },
  gold() { return Life.n('yusa') ? YUSA.tower : YUSA.pay; },
  make() { const d = DISTRICTS[0], lv = YUSA.lv; return { kind: 'yusa', J: YUSAJ, d: { ...d, name: '無限の塔' }, x: Tower.X, z: Tower.Z, lv: 12, hard: 5, boss: { ...YUSABOSS }, title: YUSAJ.name, text: '「塔の上で待ってるよ。いつでもおいで」。強すぎる老人と、何度でも戦える。賞金はその場で受けとる。', reward: this.gold(), stage: 'go', face: YUSABOSS.geo, t: 0, left: 0, limit: 0, pal: 1, ...(Life.peak() < lv ? { req: lv } : {}) }; },
  board() { const L = Roam.list.filter(j => !this.up(j)); if (!this.up(Roam.job)) L.push(this.make()); Roam.list = L; },
  // 塔へ入る。入ったあとの決まり（壁、扉、街を隠す）は tower.js のものを使う
  enter(j) {
    if (G.fading || G.state !== 'play') return; this.ready(); Tower.build(); Sound.play('gate', { vol: .5 }); G.fade(() => {
      if (Roam.job !== j || Duo.out || G.state !== 'play') return; const at = { ...Roam.at }; Roam.arrive({ ...Tower.spawnAt(), z: Tower.Z + 10.4 }); Roam.at = at; Hunter.s.at = at; Hunter.save(); Offer.hide(); Tower.sign(41, 'PLAY'); Tower.view.position.y = -36; Tower.view.material.color.setRGB(...({ dawn: [1.25, 1.05, 1.15], noon: [1.5, 1.6, 1.9], dusk: [1.2, .95, 1], night: [.62, .6, .95] }[Life.phase()] || [1, 1, 1])); if (j.stage !== 'go') return; G.player.hp = G.maxHp; G.gun.supply(1); });
  },
  // 塔の毎フレーム。入るべき人を入れ、勝ったあとは少し待ってから外へ出す
  watch(g, dt) {
    const j = Roam.job, P = G.player, on = this.up(j) && !Duo.out, here = Tower.in && Tower.inside(P.p); if (!on) { if (here && !j && this.stay > G.time) return; return g(dt); } Tower.bye = 0;
    if (here) { Roam.area = areaAt(P.p.x, P.p.z); Roam.dist = districtAt(P.p.x, P.p.z); } else if (P.hp > 0 && !G.fading && (!Coop.place || Hall.on)) this.enter(j);
  },
  // 塔の中に遊佐を出す。体を読み終わるまで少し待つ
  call(j, dt) {
    j.wt = (j.wt || 0) + dt; if (!Tower.in || (!this.ready() && j.wt < 15)) return; for (const t of TURF) t.live = false; this.k = 0; this.used = {}; G.wave = j.lv; Thumb.face(YUSABOSS.geo); const e = Roam.tag(Roam.foe({ x: Tower.X, z: Tower.Z - 8 }, 4, false, { ...YUSABOSS })); if (!e) return;
    Object.assign(e, { yt: 0, ysaid: 1, ytalk: 0, yp: 0, ylv: 0 }); this.wear(e, 0); e.calm = false; e.p.set(Tower.X, 0, Tower.Z - 3.6); this.dirty = true; this.start(j);
  },

  // ---- 撃たれたとき ----
  // 同じ種類の銃で削りすぎると覚える。別の種類で当てれば忘れる
  struck(e, n, d, kind) {
    if (e.lg?.open || e.vl?.open) n *= 1.4; const by = kind === 'ally' ? '' : kind || '';
    if (by && n < e.hp) { if (e.ylk === by) { n *= YUSA.dull; if (Math.random() < .25) FX.pops.add(e.chestP, POP.ring, 1.2, .2, [1.4, 2.4, .8], { ring: 1 }); } else { const L = e.yl; L[by] = (L[by] || 0) + n; for (const q in L) if (q !== by) L[q] = Math.max(0, L[q] - n * .6); if (L[by] > e.maxHp * YUSA.learn) { e.ylk = by; e.yl = {}; this.learned(e, by); } else if (e.ylk && L[by] > e.maxHp * .08) { e.ylk = null; G.feed('遊佐 玄の読みが外れた。どの銃も効く'); } } }
    if (n >= e.hp && this.k < YUSAT.length - 1) { this.down(e, d); return 0; } return n;
  },
  learned(e, by) { G.feed(`${KINDS[by] || (by === 'knife' ? 'ナイフ' : '同じ攻撃')}を覚えられた。別の種類の武器に替えよう`); Sound.play('stone', { vol: .7, pos: e.p, ref: 14, rate: 1.5 }); this.say(e, 'learn'); },
  // 倒れる。少しのあいだ動かず、また起き上がる
  down(e, d) {
    Foes.off(e); this.quiet(e); e.hp = 1; const l = Math.hypot(d?.x || 0, d?.z || 0) || 1; e.fall = new V3((d?.x || 0) / l, 0, (d?.z || 1) / l); e.fallAx = new V3(e.fall.z, 0, -e.fall.x); e.dieT = 0; e.thud = false; e.lie = null; e.hop = 0; e.yd = { t: 0, c: 0 }; e.burst = 0; e.path = []; e.crT = 1;
    Banter.cv = null; Radio.clear(1); G.slow = Math.max(G.slow, .7); Post.impact(); Sound.play('down', { vol: .9 }); this.eye.sleep(); G.nades = G.nades.filter(n => !n.foe || (G.scene.remove(n.m, n.foe), false)); Duo.fx('yd', 3, e.fall.x, 0, e.fall.z);
  },
  // 友達の画面でも、同じように倒れて見せる
  fell(x, z) { const e = G.bossE; if (!Duo.guest || !e.alive || !e.boss?.yusa) return; this.quiet(e); e.fall = new V3(x, 0, z); e.fallAx = new V3(z, 0, -x); e.dieT = 0; e.thud = false; e.lie = null; e.yd = { t: 0, c: 0 }; Sound.play('down', { vol: .9 }); },
  lay(e, dt) {
    const y = e.yd, D = YUSA.down, U = YUSA.up; y.t += dt; e.v.set(0, 0, 0); e.mesh.visible = true; e.walk = 0; e.aim = 0; e.hurt = 0; const left = YUSAT.length - 1 - this.k; if (y.t > .9 && !y.c) { y.c = 1; G.banner('CONTINUE?', `残り ${left}回`); Sound.play('chime', { vol: .5, rate: .7 }); } if (y.t > .9 && y.t < D && Math.floor((y.t - .9) * 2) > (y.b || 0)) { y.b = Math.floor((y.t - .9) * 2); Sound.play('blip', { vol: .5, rate: .8 + y.b * .15 }); }
    if (y.t > 1.3 && !y.m && !Duo.guest) { y.m = 1; if (this.k === 1 && FBod.has(29)) FBod.make(e, 29, 0); } // 次の段で使うてき弾銃の体は、倒れている間に作っておく
    if (y.t > D) { e.fall.set(0, 0, 0); e.thud = true; e.dieT = lerp(.66, 0, Math.min(1, (y.t - D) / (U - D))) - dt; } else if (e.dieT > 3) e.dieT = 3; e.alive = false; try { e.dying(dt); } finally { e.alive = true; } if (y.t < U) return;
    if (Duo.guest) { e.yd = null; e.limp = 0; return; }
    // 番号を進めると、友達の画面でも新しい銃を持って立つ
    e.yd = null; e.limp = 0; e.crT = 0; e.gen++; this.wear(e, this.k + 1); const S = YUSAT[this.k], j = Roam.job; if (j?.kind === 'yusa') j.got = this.k; e.spot = 1; e.pose(0); e.goto(); Haz.init(); Haz.ring(e.p.x, e.p.z, 16, 9, 18); this.show('rise', e.p); G.banner(`難易度：${S.lv}`, `${S.gun}に持ち替えた`); this.supply(); if (this.k > 1) this.eye.wake(e);
  },
  supply() { G.gun.supply(.35); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); G.feed('弾薬を補給'); },
  show(k, p) { if (k === 'rise') Foes.show2('rage', { x: p.x, y: 1.2, z: p.z }); },

  // ---- 戦い方 ----
  act(e, dt, dist, sp) {
    const P = G.player, k = this.k, S = YUSAT[k], F = Foes, half = e.hp < e.maxHp * .5; e.spot = Math.max(e.spot, .6); this.chat(e, P);
    // 隠れ続けると、自分も回復する
    e.yhide = e.see || P.hp <= 0 ? 0 : (e.yhide || 0) + dt; if (e.yhide > YUSA.hide && e.hp < e.maxHp) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * YUSA.heal * dt); if ((e.yhT = (e.yhT || 0) - dt) < 0) { e.yhT = .5; F.show2('mend', e.hipP, e.headP); } this.say(e, 'heal'); }
    if (half && !e.yhs) { e.yhs = 1; this.supply(); this.say(e, 'laugh'); }
    if (e.ym) return this.move(e, dt, dist, sp);
    // 足もとに投げられた物は、必ず跳んで避ける
    if (e.dashT <= 0 && !e.lg && !e.vl) { const n = G.nades.find(n => !n.foe && !n.yd && Math.hypot(n.p.x - e.p.x, n.p.z - e.p.z) < 5.5 && (n.hot || n.t < 1.3)); if (n) { n.yd = 1; if (this.hop(e, e.p.x - n.p.x, e.p.z - n.p.z)) this.say(e, 'nade'); } }
    if (!e.lg && !e.vl) { e.dcd -= dt * S.dash; sp = F.dash(e, dt, sp); if (e.dashT > 0) return sp; }
    if (!e.lg && !e.vl && !(e.chg > 0) && P.hp > 0 && (e.ymc -= dt) < 0 && this.pick(e, dist, half)) return this.move(e, 0, dist, sp);
    if (k === 0) { F.toss(e, dt, dist, 9); return half ? F.strafe(e, dt, dist, sp) : sp; }
    if (k === 1) { if (P.p.y > 1.2) F.toss(e, dt, dist, 0); return e.vl || P.p.y > .45 || e.blk > 4 ? F.slash(e, dt, dist, sp) : F.lunge(e, dt, dist, sp, { T: .55, D: .2, R: .6, min: 1.2, max: 8, w: 1.5, dmg: 32, cd: half ? [1.4, 2.4] : [2.4, 3.6] }); }
    if (k === 2) { if (P.hp > 0) { e.shotT -= dt * (half ? 1.4 : .9); if (e.chg > 0) e.chg += dt * (half ? .8 : .4); } if (e.see && e.shotT < .1 && e.state === 'move') { e.state = 'fight'; e.relT = 2.2; e.path = []; } F.toss(e, dt, dist, 3); { const m = G.moveAmt; if (Math.random() < (half ? .6 : .35)) G.moveAmt = Math.min(m, .5); F.snipe(e, dt, dist, 9); G.moveAmt = m; } return e.chg > 0 ? 0 : sp; }
    e.ncd -= dt * .7; F.toss(e, dt, dist, 4); if (half && !e.yrage) { e.yrage = 1; F.show2('rage', e.chestP); } if (half) e.shotT -= dt * .35;
    if ((e.yrT -= dt * (half ? 1.5 : 1)) < 0 && e.see) { e.yrT = rand(5, 7); Haz.init(); Haz.ring(e.p.x, e.p.z, 20, 10, 22); Sound.play('stone', { vol: .9, pos: e.p, ref: 14, rate: .8 }); } return e.burst > 0 && half ? F.strafe(e, dt, dist, sp) : sp;
  },
  // ---- 大技。床に赤い予告を出してから当てる。段が進むほど、種類と数が増える ----
  TIP: { leap: '跳んでくる。赤い円から離れろ', fan: '散弾が来る。赤い帯の間へ', rows: '床が順に爆ぜる。帯の外へ', grid: '床が格子に爆ぜる。マスの中へ', shells: 'てき弾が降ってくる。走り続けろ', bombs: 'グレネードをまとめて投げてくる' },
  pick(e, dist, half) {
    const M = YUSAMV[this.k], far = dist > 30, L = (half ? M.b : M.a).filter(n => n !== e.ymL || M.a.length < 2 && !half).filter(n => n === 'fan' ? e.see && dist < 11 && Math.abs(G.player.p.y) < 1.2 : n === 'leap' ? e.see && dist > 3.5 && dist < 22 : n === 'bombs' ? e.see && !far : !far); if (!L.length) { e.ymc = .6; return false; }
    const n = pick(L); e.ymL = n; e.ym = { n, t: 0, i: 0, half }; e.burst = 0; e.path = []; if (!(this.used['tip' + n] > G.time)) { this.used['tip' + n] = G.time + 90; G.feed(this.TIP[n]); } this.say(e, n === 'grid' || n === 'shells' ? n : 'laugh'); if (this.k > 1) this.eye.cd = Math.max(this.eye.cd || 0, 2.4); return true;
  },
  // 大技の間だけ、別の銃に持ち替える。g: YUSAT の番号、4 はてき弾銃。友達の画面へは、番号を進めて伝える
  arm(e, g) { if ((e.ygun ||= 0) === g + 1 || !g && g !== 0) return; const v = YUSABOSS.geo + g; e.ygun = g + 1; e.boss.geo = v; if (e.nb) FBod.use(e, null); e.root.scale.setScalar(1.04); if (FBod.has(v)) FBod.dress(e, v); else { e.mesh.geometry = Foes.geo(v); e.root.scale.x = 1.18; } e.gen++; Sound.play('swap', { vol: .9, pos: e.p, ref: 10, rate: .8 }); },
  move(e, dt, dist, sp) { const m = e.ym; m.t += dt; e.shotT = Math.max(e.shotT, .45); e.burst = 0; const r = this.MV[m.n].call(this, e, m, dt, dist, sp); if (r >= 0) return r; if (this.k !== e.ygun - 1 && e.ygun) this.arm(e, this.k); e.ym = null; e.ymc = rand(...YUSAMV[this.k].cd) * (m.half ? .8 : 1); return sp; },
  MV: {
    // 跳び上がって、相手のいた所へ降りる。2段目からは輪が広がり、4段目の後半は続けて跳ぶ
    leap(e, m, dt) {
      e.v.x = e.v.z = 0; if (!m.T) { const P = G.player.p, V = G.player.v, c = World.near(World.cell(P.x + V.x * .25, P.z + V.z * .25)), q = World.pos(c); if (!Arena.has(q, .5) || Math.hypot(q.x - P.x, q.z - P.z) > 4) return -1; Object.assign(m, { T: m.i ? .95 : 1.25, t: 0, x0: e.p.x, z0: e.p.z, x: q.x, z: q.z }); e.yaw = Math.atan2(q.x - e.p.x, q.z - e.p.z); Haz.init(); Haz.circle(q.x, q.z, 3.1, m.T, YUSAHIT.leap); Sound.play('body', { vol: 1, pos: e.p, ref: 14, rate: .7 }); return 0; }
      if (m.T < 0) { e.crT = 1; if (m.t < .55) return 0; e.crT = 0; if (++m.i < (this.k > 2 && m.half ? 3 : 1)) { m.T = 0; return 0; } return -1; }
      const w = m.i ? .18 : .32; if (m.t < w) { e.crT = 1; return 0; } const k = Math.min(1, (m.t - w) / (m.T - w)); e.crT = 0; e.p.x = lerp(m.x0, m.x, k); e.p.z = lerp(m.z0, m.z, k); e.hop = Math.sin(k * Math.PI) * 3.6; if (k < 1) return 0;
      e.hop = 0; e.path = []; e.repath = 0; m.T = -1; m.t = 0; Foes.show2('land', e.p); if (this.k) Haz.ring(e.p.x, e.p.z, 7 + this.k * 3, 9, YUSAHIT.ring); return 0;
    },
    // 散弾を扇に撃つ。後半は、すき間をずらしてもう一度
    fan(e, m, dt) {
      e.v.x = e.v.z = 0; if (!m.s) { m.s = 1; this.arm(e, 1); m.t = 0; } const w = this.k === 1 ? 0 : .3; if (m.t < w) return 0; const T = .85;
      if (m.a === undefined) { const P = G.player.p; m.a = Math.atan2(P.x - e.p.x, P.z - e.p.z) + (m.i ? .2 : 0); m.t = w; this.cast(1, e.p.x, e.p.z, m.a, this.k > 1 ? 5 : 3); Sound.play('pump', { vol: 1, pos: e.p, ref: 14 }); } e.yaw = m.a;
      if (m.t < w + T) return 0; if (!m.f) { m.f = 1; e.kick = 3; const a = e.bones[BONE.gun].matrixWorld; e.flash(new V3(0, .012, .61).applyMatrix4(a), new V3(Math.sin(m.a), 0, Math.cos(m.a))); } if (m.t < w + T + .35) return 0; if (m.half && !m.i) { m.i = 1; m.a = undefined; m.f = 0; return 0; } return -1;
    },
    rows(e, m) { const P = G.player.p; this.cast(2, P.x, P.z, Math.random() < .5 ? 0 : Math.PI / 2, 5); return -1; },
    // 床いっぱいの格子。後半は、安全だったマスをもう一度ねらう
    grid(e, m, dt, dist, sp) { if (!m.s) { const P = G.player.p; m.s = { x: P.x, z: P.z }; this.cast(3, P.x, P.z, 0, 1.6); } if (!m.half || m.i) return m.t < 1.7 + m.i * 1.2 ? sp : -1; if (m.t > 1.65) { m.i = 1; this.cast(3, m.s.x + 2, m.s.z + 2, 0, 1.15); } return sp; },
    // てき弾銃に持ち替えて、続けて撃つ。1発目は足もと、あとは逃げる先とまわり
    shells(e, m, dt, dist, sp) { return this.volley(e, m, this.k > 2 ? (m.half ? 10 : 8) : m.half ? 7 : 5, .24, .4, sp); },
    bombs(e, m, dt, dist, sp) { m.s = 1; return this.volley(e, m, 3, .3, .1, sp); },
  },
  volley(e, m, n, gap, w, sp) {
    if (!m.s) { m.s = 1; this.arm(e, 4); m.t = 0; } const P = G.player; e.yaw = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z); if (m.i < n && m.t > w + m.i * gap) { const i = m.i++, a = i * 2.4 + (m.r ||= rand(6.3)), d = i % 3 ? rand(2.2, 5) : 0, l = i % 3 ? .6 : .9; let x = P.p.x + P.v.x * l + Math.sin(a) * d, z = P.p.z + P.v.z * l + Math.cos(a) * d; if (!Arena.has({ x, z })) { x = P.p.x; z = P.p.z; } this.cast(4, x, z, 0, 1.3); e.kick = 2; e.shown = 2; } return m.t < w + n * gap + .5 ? sp * .5 : -1;
  },
  // 床の予告を、自分と友達の画面に出す。t: 1 扇、2 順に爆ぜる帯、3 格子、4 てき弾。a: 向き、p: 数か、当たるまでの秒数
  cast(t, x, z, a, p) { const y = World.floor(x, z, G.player.p.y + .3); Duo.fx('yd', 3 + t, x, y, z, a, p); this.spawn(t, x, y, z, a, p); },
  spawn(t, x, y, z, a, p) {
    Haz.init(); const f = o => this.blast(o), lane = (x, z, a, t0, t1, w, T, dmg) => {
      const s = Math.sin(a), c = Math.cos(a); if (Tower.in) { const B = Tower.H - .4; for (const [o, d] of [[x - Tower.X, s], [z - Tower.Z, c]]) { if (Math.abs(d) < 1e-3) { if (Math.abs(o) > B) return; continue; } const u = (-B - o) / d, v = (B - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t1 - t0 < 1) return; }
      Haz.add({ k: 1, x: x + s * t0, z: z + c * t0, y, a, len: t1 - t0, w, T, dmg, f, ys: 1 }); };
    if (t === 1) { for (let i = 0; i < p; i++) { const A = a + (i - (p - 1) / 2) * .4, h = World.ray(new V3(x, .9, z), new V3(Math.sin(A), 0, Math.cos(A)), 12); lane(x, z, A, .5, h ? Math.max(1.6, h.t) : 12, 1.25, .85, YUSAHIT.fan); } }
    else if (t === 2) { for (let i = 0; i < p; i++) { const d = (i - (p - 1) / 2) * 3.1; lane(x + Math.cos(a) * d, z - Math.sin(a) * d, a, -11, 11, 1.9, 1.15 + i * .24, YUSAHIT.rows); } Sound.play('bolt', { vol: .9, rate: .8 }); }
    else if (t === 3) { for (let i = -2; i < 3; i++) { lane(x + i * 4, z, 0, -10, 10, 1.45, p, YUSAHIT.grid); lane(x, z + i * 4, Math.PI / 2, -10, 10, 1.45, p, YUSAHIT.grid); } Sound.play('gatebeep', { vol: .8 }); Sound.play('bolt', { vol: .9, rate: .6 }); }
    else if (t === 4) { const e = G.bossE, g = e.bones?.[BONE.gun], A = g ? new V3(0, .012, e.nb?.mz || .5).applyMatrix4(g.matrixWorld) : e.p.clone().setY(1.5); Haz.add({ k: 0, x, z, y, r: 2.3, T: p, dmg: YUSAHIT.shell, ys: 1, f: () => { const q = new V3(x, y + .4, z); FX.explode(q, true); Sound.play('boom', { vol: .55, pos: q, ref: 12, rate: 1.25 }); if (Math.hypot(G.player.p.x - x, G.player.p.z - z) < 9) G.shake(.2); } });
      let m = (this.bm ||= []).find(m => !m.visible); if (!m) { if (this.bm.length > 11) return; m = new THREE.Mesh(this.bg ||= new THREE.CapsuleGeometry(.085, .14, 4, 10), this.bt ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, .35), fog: false })); this.bm.push(m); G.scene.add(m); } m.visible = true; (this.fly ||= []).push({ m, a: A, x, y, z, T: p, t: 0 }); Sound.play('launch', { vol: .55, pos: A, ref: 12, rate: 1.3 }); }
  },
  // 飛んでいるてき弾
  flying(dt) { if (!this.fly?.length) return; const on = Roam.job?.kind === 'yusa'; for (const o of this.fly.slice()) { const k = (o.t += dt) / o.T; if (k >= 1 || !on) { o.m.visible = false; this.fly.splice(this.fly.indexOf(o), 1); continue; } const p = o.m.position, h = 4.5 * 4 * k * (1 - k); p.set(lerp(o.a.x, o.x, k), lerp(o.a.y, o.y + .2, k) + h, lerp(o.a.z, o.z, k)); o.m.rotation.set(o.t * 9, o.t * 5, 0); if ((o.s = (o.s || 0) - dt) < 0) { o.s = .05; FX.puff(p.x, p.y, p.z, [.8, .74, .72], { s0: .12, s1: .45, a: .35, life: .5 }); } } },
  // 帯が爆ぜる
  blast(o) { const s = Math.sin(o.a), c = Math.cos(o.a), n = Math.min(7, Math.ceil(o.len / 2.6)), P = G.player.p; for (let i = 0; i < n; i++) { const d = (i + .5) / n * o.len, x = o.x + s * d, z = o.z + c * d; FX.glow.emit({ x, y: o.y + .3, z, vx: rand(-.6, .6), vy: rand(2, 4.5), vz: rand(-.6, .6), r: 5, gC: rand(1, 2), b: .4, a: .8, s0: .7, s1: 2, life: rand(.25, .42) }); if (i % 2) FX.puff(x, o.y + .4, z, [.34, .28, .28], { vy: 1.4, s0: .6, s1: 1.9, a: .3, life: .8 }); } if (this.blT !== G.time) { this.blT = G.time; Sound.play('boom', { vol: .6, pos: new V3(o.x + s * o.len / 2, 1, o.z + c * o.len / 2), ref: 16, rate: 1.4 }); if (Math.hypot(P.x - o.x, P.z - o.z) < 24) G.shake(.22); } },
  // 倒れたら、残っている予告と、飛んでいる弾を消す
  quiet(e) { for (const o of Haz.L) if (o.k < 2) { o.dmg = 0; o.f = null; o.t = o.T; } for (const o of this.fly || []) o.m.visible = false; this.fly = []; if (e.ym && e.hop > .1) { const q = World.pos(World.near(World.cell(e.p.x, e.p.z))); e.p.x = q.x; e.p.z = q.z; } e.ym = null; e.hop = 0; },
  hop(e, x, z) { const l = Math.hypot(x, z) || 1; for (const a of [0, .8, -.8, 1.57, -1.57]) { const c = Math.cos(a), s = Math.sin(a), X = (x * c - z * s) / l, Z = (x * s + z * c) / l, q = { x: e.p.x + X * 2.6, z: e.p.z + Z * 2.6 }; if (World.grid[World.cell(q.x, q.z)] || !Arena.has(q)) continue; e.dx = X; e.dz = Z; e.dashT = .34; e.dcd = 1; Sound.play('swap', { vol: .7, pos: e.p, ref: 8, rate: 1.5 }); return true; } return false; },
  chat(e, P) { if (!e.ytk && (e.ytt = (e.ytt || 0) + (G.dt || .016)) > 14 && !Banter.cv && Banter.free(2) && !Banter.idle && !Duo.guest) { e.ytk = 1; Banter.begin(YUSASAY.talk[this.k], { who: { f: e } }); } if ((e.yct = (e.yct || 0) - (G.dt || .016)) > 0) return; e.yct = .5; if (P !== (Duo.real || G.player) || P.hp <= 0) return; if (P.hp < G.maxHp * .34) return this.say(e, 'low'); if (G.gun.reloading > 0 && Math.random() < .3) this.say(e, 'reload'); },

  // ---- 進み方 ----
  start(j) { j.stage = 'on'; j.got = 0; j.left = 0; const b = this.e; if (b) { if (b.calm) this.fight(b); b.home = { x: j.x, z: j.z, r: 20 }; } this.solo = !Buddy.cur && !Duo.pals().length; this.met(); G.hurtN = 0; Folk.panic(j, 45); this.show0(j); },

  // ---- 開戦の演出：画面が引き、空が暗くなり、間を置いて「プレイボール」。それぞれの端末で流す ----
  // 時間割り（秒）。pull: 引きのカメラの終わり、dark: 空が暗くなり始める、hush: 声も止む、ball: 告げる、shade: 影が落ち始める、go: 真っ暗から曲が鳴る、end: 戦いが始まる
  CUE: { pull: 3.4, dark: .9, hush: 3.5, shade: 4.35, ball: 5, go: 6.9, end: 7.1 },
  show0(j) {
    const b = G.bossE, P = G.player; if (this.sc || !b.alive) return; j.cut = 1; this.ready(); Music.load('yusa'); const s = this.sc = { j, e: b, t: this.up(j) ? 0 : .7, n: 0, old: Life.n('yusam') > 1, a: new V3(), l: new V3() }; Radio.clear(1); Banter.cv = null; if (!Duo.guest) b.calm = true; // 演出の間は、相棒も撃たない
    if (!G.rider && P.hp > 0 && !P.climb && G.state === 'play') { const x = b.p.x - P.p.x, z = b.p.z - P.p.z, l = Math.hypot(x, z) || 1; s.u = { x: x / l, z: z / l }; s.d = l; P.yaw = Math.atan2(-x, -z); P.pitch = 0; P.v.set(0, 0, 0); s.b = { x: -s.u.x, z: -s.u.z }; s.back = 10;
      // 街では、建物にめりこまず、いちばん遠くまで引ける向きを選ぶ
      if (!this.up(j)) { const o = new V3(P.p.x, P.p.y + 2.2, P.p.z); let m = -99; for (const a of [0, .35, -.35, .7, -.7, 1.1, -1.1]) { const c = Math.cos(a), n = Math.sin(a), X = -s.u.x * c + s.u.z * n, Z = -s.u.z * c - s.u.x * n; let d = 12; for (const w of [0, .07, -.07]) d = Math.min(d, (World.ray(o, new V3(X - Z * w || 1e-4, .06, Z + X * w || 1e-4).normalize(), 13)?.t ?? 13) - .9); if (d - Math.abs(a) * 2.5 > m) { m = d - Math.abs(a) * 2.5; s.b = { x: X, z: Z }; s.back = clamp(d, 1.4, 12); } } }
      document.body.classList.add('yscine'); Field.film(dt => this.cam(dt)); s.film = 1; }
  },
  // カメラ。前半は自分の後ろへ引き、後半は遊佐の足もとから見上げる
  cam() {
    const s = this.sc, C = G.camera; if (!s?.film) return; const Q = this.CUE, P = G.player.p, e = s.e.p, t = s.t, tall = C.aspect < 1 ? 1.4 : 1, ez = k => k * k * (3 - 2 * k), { x, z } = s.u; let f;
    if (t < Q.pull) { const k = ez(clamp(t / Q.pull, 0, 1)), d = lerp(1.4, s.back, k), w = .7 * (1 - k), j = Math.min(1, k * 2.5), bx = lerp(-x, s.b.x, j), bz = lerp(-z, s.b.z, j), l = Math.hypot(bx, bz) || 1; s.a.set(P.x + bx / l * d - z * w, P.y + lerp(1.75, 2.8, k), P.z + bz / l * d + x * w); s.l.set(e.x, e.y + lerp(1.4, 4.6, k), e.z); f = lerp(44, 60, k); }
    else if (t < Q.ball) { const k = (t - Q.pull) / (Q.ball - Q.pull), d = lerp(2.9, 2.45, k); s.a.set(e.x - x * d - z * .55, e.y + lerp(1, 1.12, k), e.z - z * d + x * .55); const r = .2 * d * Math.min(1, C.aspect / 2); s.l.set(e.x + z * r, e.y + 1.66, e.z - x * r); f = 44; } // 左上の声の枠に顔が隠れないよう、右へ寄せる
    else { const k = (t - Q.ball) / (Q.go - Q.ball), d = lerp(1.02, .78, k), r = .17 * Math.min(1, C.aspect / 2); s.a.set(e.x - x * d - z * .1, e.y + lerp(1.56, 1.6, k), e.z - z * d + x * .1); s.l.set(e.x + z * r, e.y + lerp(1.80, 1.83, k), e.z - x * r); f = 40; } // 告げる瞬間は、いきなり顔の前へ飛び、じわじわ寄る
    C.position.copy(s.a); C.lookAt(s.l); const g = G.trauma * G.trauma, T = G.time * 31; C.rotation.x += Math.sin(T * 1.1) * g * .03; C.rotation.y += Math.sin(T * .93 + 2) * g * .03; if (t > Q.ball) C.rotation.z += .05 + .02 * (t - Q.ball); C.fov = f * tall; C.updateProjectionMatrix(); C.updateMatrixWorld();
  },
  cap(k) { const c = this.$cap ||= (() => { const d = document.createElement('div'); d.id = 'yscap'; d.hidden = true; $('app').append(d); return d; })(); c.hidden = !k; if (k) c.innerHTML = k > 1 ? '<small>画面を押すと早送り</small>' : '<i></i>'; },
  // 影が上から落ちて、帽子と目を隠す。口もとの笑みだけが残る。k: 落ちた割合。顔の位置は、画面に写った所から決める
  gloam(k) { const s = this.sc, i = this.$cap?.querySelector('i'), b = s.e.bones?.[BONE.head]; if (!i || !b) return; const C = G.camera, p = this._q ||= new V3(), g = y => { p.setFromMatrixPosition(b.matrixWorld); p.y += y; p.project(C); return [50 + p.x * 50, 50 - p.y * 50]; }, [x, m] = g(.155), t = g(.214)[1], h = Math.abs(m - t), S = (n, v) => i.style.setProperty(n, v); S('--x', x.toFixed(2) + '%'); S('--m', m.toFixed(2) + '%'); S('--h', h.toFixed(2) + 'cqh'); S('--t', lerp(-40, t, k).toFixed(2) + '%'); S('--k', Math.min(1, k * 1.2).toFixed(3)); },
  showing(dt) {
    const s = this.sc, Q = this.CUE, t = s.t += dt, at = (n, f) => { if (s.n === n) { s.n++; f(); } }; if (Roam.job !== s.j || !s.e.alive || Duo.out) return this.close(0);
    if (Tower.in && t > Q.dark) { const c = Tower.view.material.color; const on = t > Q.shade && t < Q.go; (s.vc ||= new THREE.Color()).setRGB(...(on ? [.02, .004, .006] : [.5, .34, .5])); c.lerp(s.vc, Math.min(1, dt * (on ? 7 : 2.4))); }
    if (s.film && G.state === 'play' && G.player.hp <= 0) return this.close(1);
    at(0, () => { if (s.old && s.film) this.cap(2); if (this.up(s.j)) Banter.speak(s.e, pick(YUSASAY.tower)); });
    if (t > Q.dark) at(1, () => { this.night = 1; Env.shade('yusa', false, 2.2); Sound.play('ghum', { vol: .7, rate: .7 }); });
    if (t > Q.hush) at(2, () => { Radio.clear(1); });
    if (t > Q.shade) at(3, () => { if (s.film) this.cap(1); this.night = 2; Env.shade('yusab', false, .6); Sound.play('ghum', { vol: 1, rate: .42 }); }); // 影が落ちる
    if (s.film && s.n > 3) this.gloam(smooth(Q.shade, Q.ball - .15, t));
    if (s.film) Field.black(t > Q.go ? 1 : t > Q.ball - .16 && t < Q.ball ? 1 : 0);
    if (t > Q.ball) at(4, () => { Banter.speak(s.e, YUSASAY.ball); Sound.play('down', { vol: 1, rate: .55 }); Sound.play('heart', { vol: 1, rate: .8 }); });
    if (t > Q.go) at(5, () => { this.night = 1; Env.shade('yusa', false, .35); });
    if (t > Q.end) this.close(1);
  },
  close(ok) {
    const s = this.sc; if (!s) return; this.sc = null; this.cap(0); if (s.film) { document.body.classList.remove('yscine'); Field.film(null); } if (!ok) return; if (this.night !== 1) { this.night = 1; Env.shade('yusa', false, .35); } Post.burst(.8); G.shake(.35);
    if (!Duo.guest) { const b = this.e; if (b) { this.fight(b); b.shotT = Math.max(b.shotT, 1.1); } } G.banner('遊佐 玄', `「遊び人」　難易度：${YUSAT[this.k].lv}`);
  },
  // 2回目からは、押すと「プレイボール」の所まで早送りできる
  hurry() { const s = this.sc; if (s?.old && s.film && s.t > .6 && s.t < this.CUE.shade) { s.t = this.CUE.shade; return true; } return false; },
  // 流す曲。undefined ならふだんの決まりに任せる。null は静けさ
  song() { const j = Roam.job; if (this.sc) return this.sc.t < this.CUE.go ? null : 'yusa'; if (j?.kind === 'yusa' && j.stage === 'on' && !Duo.out) return 'yusa'; return this.hushT > G.time ? null : undefined; },
  work(j, dt, D) {
    if (j.stage === 'go') return Yusa.up(j) ? Yusa.call(j, dt) : Yusa.start(j); if (Yusa.sc) return; const b = G.bossE; if (!b.alive || !b.job) return Roam.done(); if (Buddy.cur || Duo.pals().length) Yusa.solo = false; if (Quest.away(j, dt, D)) return; if (b.calm) Yusa.fight(b);
    $('bossbar').hidden = false; $('bossbar').classList.remove('ally'); $('bossfill').style.transform = `scaleX(${b.yd ? 0 : clamp(b.hp / b.maxHp, 0, 1)})`;
  },
  // 体力の棒の名前と、残りの回数
  bar() {
    const j = Roam.job, on = j?.kind === 'yusa' && j.stage === 'on', B = $('bossbar'); let p = this.el; if (!on) { if (p && !p.hidden) p.hidden = true; return; } if (j.mir) { if (this.seen !== j) { this.met(); j.cut = 1; } if (!j.shown && G.bossE.alive && G.bossE.job && (!this.up(j) || Tower.in) && !G.fading) { j.shown = 1; if (!(j.got > 0) && !Duo.out && Math.hypot(G.bossE.p.x - G.player.p.x, G.bossE.p.z - G.player.p.z) < 60) this.show0(j); } const g = clamp(j.got | 0, 0, 3); if (g > this.k && this.seen === j) { G.banner(`難易度：${YUSAT[g].lv}`, `${YUSAT[g].gun}に持ち替えた`); this.supply(); } this.k = g; this.seen = j; }
    if (!p) { p = this.el = document.createElement('i'); p.id = 'yslife'; B.append(p); } p.hidden = false; const k = this.k, t = `${YUSABOSS.name}　難易度：${YUSAT[k].lv}`; if ($('bossname').textContent !== t) $('bossname').textContent = t; const n = YUSAT.length - 1 - k; if (p.dataset.n !== String(n)) { p.dataset.n = n; p.innerHTML = Array.from({ length: YUSAT.length - 1 }, (_, i) => `<u class="${i < n ? '' : 'x'}"></u>`).join(''); p.setAttribute('aria-label', `あと${n}回起き上がる`); }
  },
  // 勝ったとき。それぞれの端末で受けとる
  won() {
    const first = !Hunter.s.owned[YUSAGUN.id]; this.s('yusa'); if (this.solo && !Coop.here.length) this.s('yusa1'); if (!first) return; Hunter.s.owned[YUSAGUN.id] = 1; Hunter.save(); G.later(3.4, () => { G.banner('★6「続きから」を手に入れた', '装備のピストルで持ち替えられる'); Sound.play('rare', { vol: .7 }); });
  },
  // 負けたとき。もう一度遊ぶかを聞く
  lost(j) {
    if (Duo.guest || Coop.on || inFugyo(j.x)) return; if (this.up(j)) return G.later(2, () => { if (Roam.job || Offer.cur || Race.on || G.state !== 'play' || !Roam.on) return; Offer.ask({ title: 'もう一回、いいかな？', text: '遊佐 玄が、無限の塔で待っている', no: 'やめておく', yes: 'もう一回', sec: 25, job: 1, f: y => { if (!y || Roam.job) return; if (Roam.locked() || G.fading || Fz.out) return Again.say('いまは戻れない'); Roam.take(this.make()); } }); });
    const at = { x: j.x, z: j.z }; G.later(2, () => { if (Roam.job || Offer.cur || Race.on || G.state !== 'play' || !Roam.on) return; Offer.ask({ title: 'もう一回、いいかな？', text: '遊佐 玄が、同じ場所で待っている', no: 'やめておく', yes: 'もう一回', sec: 25, job: 1, f: y => { if (y) this.again(at); } }); });
  },
  again(at) { if (Roam.locked() || G.fading || Fz.out) return Again.say('いまは戻れない'); const q = Roam.spot(at.x, at.z, 26, 50) || Roam.spot(at.x, at.z, 20, 70); if (!q) return Again.say('道が見つからなかった'); Again.ride({ x: q.x, z: q.z, yaw: Math.atan2(q.x - at.x, q.z - at.z) }, () => { if (!Roam.job) { Street.clear(); this.begin(at); } }); },
  // 「続きから」：倒れる一撃をこらえる
  cont(P) { const w = G.gun.cur; if (!w?.cont || G.time < this.ct || !Roam.on) return false; this.ct = G.time + w.cont; P.hp = 40; G.slow = Math.max(G.slow, .8); G.banner('CONTINUE', '「続きから」が、一度だけこらえた'); Sound.play('rare', { vol: .6 }); FX.pops.add(P.eye, POP.ring, 4, .4, [1.4, 3, .8], { ring: 1 }); return true; },
  tick(dt) {
    this.flying(dt); if (this.sc) this.showing(dt); else if (this.night && Roam.job?.kind !== 'yusa') { this.night = 0; if (/^yusa/.test(Env.gloom)) Env.shade(Fz.sky(G.player.p), false, 5); } this.eye.tick(dt); this.bar(); if (this.dirty && !G.bossE.root.visible && !Roam.job && !Street.now) { this.dirty = false; this.free(); }
  },
  // 会い終わったら、体と銃の形を手放す
  free() {
    const e = G.bossE, C = e.fb || {}; for (const id in C) if (+id.split('_')[0] >= 25) { const z = C[id]; if (e.nb === z) FBod.use(e, null); for (const m of [z.mesh, z.gm, z.fm, z.line]) m?.skeleton?.dispose(); delete C[id]; }
    for (let v = 25; v < 30; v++) { const L = FBODY[v][0].L; if (L) { L.G?.dispose(); L.FG?.dispose(); L.G = L.FG = null; } }
  },
};

// ---- 見えない相方：旧軍の試作無人機 ----
// 姿は1つの形を、塗りと輪郭の2通りで描く。vis: 見えやすさ（0〜1）
const YEYE = { hp: 1500, r: .62, rest: 14, cd: [2.6, 4], aim: 1.05, dmg: 26, w: 1.3 };
class YusaEye {
  constructor() {
    this.mark = true; this.isBoss = true; this.on = false; this.hp = this.maxHp = YEYE.hp; this.see = false; this.shp = 0; this.shown = 0; this.hurt = 0; this.T = { id: 'eye', name: '見えない相方' }; for (const k of ['p', 'v', 'headP', 'chestP', 'hipP', 'to']) this[k] = new V3(); this.eye = this.headP; this.vis0 = 0; this.t = 0; this.cd = 3; this.lit = 0; this.off = 0; this.tw = 0;
    this.line = { visible: false, geometry: null }; this.mesh = { geometry: null }; this.tip = { visible: false, material: { map: null, opacity: 0 }, position: new V3(), scale: new V3() }; this.root = new THREE.Group(); this.root.visible = false;
  }
  get calm() { return true; } set calm(v) {} // 街の敵の数え上げや、相棒の狙いに入れない
  get alive() { return this.on; } set alive(v) { if (!v) this.sleep(); }
  get vis() { return this.vis0 > .45 && this.sight; } set vis(v) { this.sight = v; }
  get veil() { return this.vis0 < .45; } goto() {} tow() {} kill() {}
  make() {
    if (this.g) return; const b = new Builder(), O = 0x5a6048, D = 0x2a2c28, S = 0x8a8c80, A = (g, m, c) => b.add('m', g, m, c, 0, KD.metal);
    A(rbox(.36, .20, .62, .05), null, O); A(rbox(.26, .12, .40, .04), xf(0, .13, .02), D); A(prof([[-.30, -.05], [-.52, -.02], [-.52, .03], [-.30, .08]], .20, .01), null, O); for (const [x, y, r] of [[0, .02, .055], [-.075, -.035, .03], [.075, -.035, .03]]) { A(CylZ(r, r, .05, 14), xf(x, y, .325), D); A(CylZ(r * .7, r * .7, .012, 14), xf(x, y, .352), 0xc83a28); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { A(limb([x * .14, .03, z * .18], [x * .46, .07, z * .36], .028, .022, 8), null, D); A(new THREE.TorusGeometry(.235, .026, 8, 24), xf(x * .50, .08, z * .40, Math.PI / 2), O); A(Cyl(.035, .045, .09, 10), xf(x * .50, .08, z * .40), S); for (let i = 0; i < 3; i++) A(Box(.40, .008, .034), xf(x * .50, .115, z * .40, .12, i * 1.047, 0), 0x9a9c94); }
    A(CylZ(.028, .028, .34, 12), xf(0, -.155, .20), D); A(CylZ(.040, .040, .07, 12), xf(0, -.155, .385), S); A(rbox(.10, .10, .22, .02), xf(0, -.14, -.02), D); A(rbox(.13, .14, .12, .02), xf(-.10, -.13, -.06), O); for (const s of [-1, 1]) A(limb([s * .15, -.08, -.16], [s * .22, -.24, -.20], .012, .012, 6), null, S); A(limb([.10, .18, -.18], [.13, .46, -.26], .006, .003, 5), null, S);
    const g = this.g = b.geometry('m', 1.2, true); this.solid = new THREE.Mesh(g, Toon.mat({}, { flat: 1, rim: .6, kd: 'v', key: 'yusaeye' })); this.solid.castShadow = true; this.u = { v: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color(.75, 1.5, 1.7) } };
    this.ghost = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n;varying vec3 e;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float v,t;uniform vec3 c;varying vec3 n;varying vec3 e;varying float y;void main(){float r=pow(1.-abs(dot(normalize(n),normalize(e))),2.2),s=.72+.28*sin(y*70.-t*9.);gl_FragColor=vec4(c*(r*1.6+.05)*s*v,1.);}' })); this.ghost.renderOrder = 7; this.root.add(this.solid, this.ghost); G.scene.add(this.root);
  }
  wake(e) { this.make(); this.owner = e; this.on = true; this.hp = this.maxHp = YEYE.hp * (Yusa.k > 2 ? 1.3 : 1); this.off = 0; this.cd = 3; this.lit = 1.2; this.aim = 0; this.shot = null; this.p.set(e.p.x, 5, e.p.z); this.root.visible = true; if (!G.enemies.includes(this)) G.enemies.push(this); }
  sleep() { this.on = false; this.aim = 0; this.off = 0; this.root.visible = false; this.vis0 = 0; const i = G.enemies.indexOf(this); if (i >= 0) G.enemies.splice(i, 1); }
  get down() { return !this.on && this.off > 0; }
  hit(o, d, max) { if (!this.on) return null; const x = o.x - this.p.x, y = o.y - this.p.y, z = o.z - this.p.z, b = x * d.x + y * d.y + z * d.z, q = b * b - (x * x + y * y + z * z - YEYE.r ** 2); if (q < 0) return null; const t = -b - Math.sqrt(q); return t > 0 && t < max ? { t, part: 'body' } : null; }
  take(n) {
    if (!this.on) return; this.lit = Math.max(this.lit, .9); this.hurt = .2; const by = Duo.by; if (!by) { Dmg.hit(this, n, { kill: !Duo.guest && this.hp <= n }); const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = 'on'; Sound.play('stone', { vol: .6, pos: this.p, ref: 14, rate: 1.7 }); } FX.streak.spark(this.p, new V3(rand(-3, 3), rand(1, 4), rand(-3, 3)), .3, [6, 4, 1.4]);
    if (Duo.guest) return Duo.send('ak', ['yd', Math.round(n)]); if ((this.hp -= n) > 0) return; const p = this.p.clone(); this.sleep(); this.off = YEYE.rest; this.boom(p); Duo.fx('yd', 2, p.x, p.y, p.z); if (Yusa.e) Yusa.say(Yusa.e, 'eye');
  }
  boom(p) { FX.explode(p, true); Sound.play('boom', { vol: .7, pos: p, ref: 14, rate: 1.3 }); G.feed(`見えない相方を撃ち落とした。${YEYE.rest}秒は飛べない`); Yusa.s('yusaeye'); }
  // 光や煙の中でだけ見える。撃つ前は、必ず見える
  light(dt) {
    const w = Env.weather, near = (p, r) => Math.hypot(p.x - this.p.x, p.z - this.p.z) < r; let v = w === 'rain' ? .42 : w === 'fog' ? .3 : .03; this.lit = Math.max(0, this.lit - dt); if (G.gun.since < .12 && near(G.player.p, 22)) this.lit = Math.max(this.lit, .22); if (G.bossE.kick > .5 && near(G.bossE.p, 16)) this.lit = Math.max(this.lit, .2); if (G.nades.some(n => n.t < .1 && near(n.p, 11))) this.lit = Math.max(this.lit, 3); if (this.lit > 0) v = Math.max(v, .8); if (this.aim > 0) v = 1;
    this.vis0 = damp(this.vis0, v, v > this.vis0 ? 22 : 5, dt); this.u.v.value = this.vis0; this.u.t.value = G.time; this.u.c.value.setRGB(...(this.aim > 0 ? [1.7, .42, .3] : [.75, 1.5, 1.7])); this.solid.visible = this.aim > .3 || this.hurt > 0;
  }
  place(dt) { this.t += dt; this.hurt = Math.max(0, this.hurt - dt); this.root.position.copy(this.p); this.root.position.y += Math.sin(this.t * 2.3) * .08; this.root.rotation.set(clamp(this.v.length() * .03, 0, .25), this.yaw || 0, Math.sin(this.t * 1.7) * .05); this.headP.copy(this.p); this.chestP.copy(this.p); this.hipP.copy(this.p); this.light(dt); if ((this.tw -= dt) < 0) { this.tw = .34; Sound.play('whiz', { vol: .28, pos: this.p, ref: 5, rate: .38 }); const y = World.floor(this.p.x, this.p.z, this.p.y); if (this.p.y - y < 4.5) FX.puff(this.p.x + rand(-.5, .5), y + .1, this.p.z + rand(-.5, .5), [.9, .88, .84], { vx: rand(-1, 1), vy: .3, vz: rand(-1, 1), s0: .3, s1: 1.1, a: .16, life: .7 }); } }
  // 敵の一覧から呼ばれる。動きは tick で進める
  update() {}
  tick(dt) {
    if (Duo.guest) return this.mirror(dt); const e = Yusa.e; if (!e || !e.job || e.calm || Roam.job?.kind !== 'yusa') { if (this.on || this.off) this.sleep(); return; }
    if (!this.on) { if (this.off > 0 && !e.yd && (this.off -= dt) <= 0) this.wake(e); return; } if (e.yd) return this.sleep(); if (!G.enemies.includes(this)) G.enemies.push(this);
    // ねらう人の、背中の側へ回りこむ
    const m = Duo.host && e.duo ? Coop.by(e.duo)?.P : null, P = m || G.player, a = (P.yaw || 0) + Math.sin(this.t * .45) * 1.1, r = 8.5; this.to.set(P.p.x + Math.sin(a) * r, Math.max(P.p.y, World.floor(P.p.x, P.p.z, P.p.y + .3)) + 3.1 + Math.sin(this.t * .8) * .5, P.p.z + Math.cos(a) * r);
    const s = this.aim > 0 ? .4 : 1, d = this.to.clone().sub(this.p), l = d.length() || 1; d.multiplyScalar(Math.min(l * 1.6, 8.5) * s / l); this.v.lerp(d, Math.min(1, dt * 3)); this.p.addScaledVector(this.v, dt); this.p.y = Math.max(this.p.y, P.p.y + 1.8); const w = Math.atan2(P.p.x - this.p.x, P.p.z - this.p.z) - (this.yaw || 0); if (!(this.aim > 0)) this.yaw = (this.yaw || 0) + Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 5);
    // 赤い帯で予告してから撃つ
    if (this.aim > 0) { this.aim -= dt; } else if ((this.cd -= dt) < 0 && P.hp > 0) { const q = P.eye, L = Math.hypot(P.p.x - this.p.x, P.p.z - this.p.z); if (L < 17 && World.los(this.p, q)) { this.cd = rand(...YEYE.cd) * (Yusa.k > 2 ? .75 : 1); this.aim = YEYE.aim; const A = Math.atan2(P.p.x + (P.v?.x || 0) * .3 - this.p.x, P.p.z + (P.v?.z || 0) * .3 - this.p.z), y = P.p.y; this.yaw = A; Haz.init(); Haz.lane(this.p.x, this.p.z, A, L + 5, YEYE.w, YEYE.aim, YEYE.dmg, () => { if (!this.on) return; Haz.beam(this.p.clone(), new V3(this.p.x + Math.sin(A) * (L + 5), y + .1, this.p.z + Math.cos(A) * (L + 5)), .12, .22); Sound.play('sniper', { vol: .6, pos: this.p, ref: 14, rate: 1.4 }); }); Sound.play('bolt', { vol: .9, pos: this.p, ref: 14, rate: 1.7 }); } else this.cd = .4; }
    this.place(dt); if (Duo.host && (this.nt = (this.nt || 0) - dt) < 0) { this.nt = .1; Duo.fx('yd', 1, this.p.x, this.p.y, this.p.z, this.yaw, Math.max(0, this.aim)); }
  }
  // 友達の画面：届いた位置へ動かす
  got(k, x, y, z, yaw, aim) { if (!Duo.guest || Roam.job?.kind !== 'yusa') return; if (k === 3) return Yusa.fell(clamp(x, -1, 1), clamp(z, -1, 1)); if (k === 2) { this.sleep(); return this.boom(new V3(x, y, z)); } this.make(); if (!this.on) { this.on = true; this.root.visible = true; this.p.set(x, y, z); if (!G.enemies.includes(this)) G.enemies.push(this); } this.to.set(x, y, z); this.yaw = yaw; this.aim = aim; this.nt = 0; }
  mirror(dt) { if (!this.on) return; if ((this.nt += dt) > 1.2 || Roam.job?.kind !== 'yusa') return this.sleep(); const o = this.p.clone(); this.p.lerp(this.to, Math.min(1, dt * 10)); this.v.copy(this.p).sub(o).divideScalar(Math.max(dt, .001)); this.aim = Math.max(0, this.aim - dt); this.place(dt); }
}
Yusa.eye = new YusaEye();

// ---- 街の仕組みへの差しこみ ----
Quest.yusa = Yusa.work; Book.GOAL.yusa = j => G.bossE.yd ? 'また起き上がってくる' : `${YUSABOSS.name}に勝つ`;
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }, me = () => Street.now?.k === 'yusa';
  // 無限の塔の依頼。一覧にいつも1件だけ置き、街の事件とは別に受けられるようにする
  const up = j => Yusa.up(j), at = () => ({ x: Hall.DOOR.x, z: Hall.DOOR.z }); wrap(Roam, 'board', g => { g(); Yusa.board(); }); wrap(Roam, 'build', (g, o) => up(o) ? null : g(o)); wrap(Duo, 'job', (g, o) => o?.kind === 'yusa' ? Life.peak() < YUSA.lv ? 2 : Yusa.make() : g(o)); wrap(Tower, 'watch', (g, dt) => Yusa.watch(g, dt)); wrap(Pair, 'ring', (g, j) => up(j) ? (Tower.ring(), true) : g(j));
  wrap(Muster, 'spot', (g, j) => up(j) ? at() : g(j)); wrap(Muster, 'exit', (g, j) => up(j) ? void (Base.on && Base.out(true)) : g(j));
  wrap(Street, 'begin', (g, k) => Yusa.want() && Yusa.begin() ? true : g(k));
  // 予告も、画面の印も、レーダーの点も出さない
  for (const k of ['tell', 'radar']) wrap(Street, k, (g, a) => (k === 'tell' ? a?.k === 'yusa' : me()) ? undefined : g(a)); wrap(Street, 'mark', (g) => { if (!me()) return g(); if (Street.el) Street.el.hidden = true; }); wrap(Street, 'scene', (g, s, dt) => s.k === 'yusa' ? undefined : g(s, dt)); wrap(Street, 'close', (g, s) => s.k === 'yusa' ? false : g(s));
  wrap(Street, 'join', (g, s) => { g(s); if (s.k === 'yusa') { Roam.job.boss = s.boss; Roam.job.x = G.bossE.p.x; Roam.job.z = G.bossE.p.z; } });
  // 相手をしないまま時間が過ぎると、ひとこと言って帰る
  wrap(Street, 'cancel', g => { if (me()) { const b = Yusa.e; if (b?.calm && b.ysaid && Math.hypot(b.p.x - G.player.p.x, b.p.z - G.player.p.z) < 40) Yusa.say(b, 'bye'); } g(); });
  wrap(Street, 'aim', (g, j) => j.kind === 'yusa' ? (G.bossE.alive && G.bossE.job ? G.bossE.p : null) : g(j)); wrap(Street, 'tick', (g, dt) => { g(dt); Yusa.tick(dt); });
  wrap(Street, 'won', (g, j) => { const out = Duo.out, up = Yusa.up(j); if (up) { j.reward = Yusa.gold(); Yusa.stay = G.time + 7; Yusa.hush = 1; } if (j.kind === 'yusa') Yusa.hushT = G.time + 9; try { g(j); } finally { Yusa.hush = 0; } if (j.kind === 'yusa' && !out) Yusa.won(); }); wrap(Radio, 'say', (g, k) => (k === 'pass' && me()) || (k === 'intwon' && Yusa.hush) ? undefined : g(k));
  wrap(Again, 'lost', (g, j, t) => { if (j?.kind === 'yusa') { if (!/去って|中断|降りた/.test(t || '')) Yusa.lost(j); return; } g(j, t); }); wrap(Duo, 'boss', (g, n) => n === YUSABOSS.name ? { ...YUSABOSS } : g(n));
  wrap(Duo, 'play', (g, d) => { if (d[0] !== 'yd') return g(d); const n = (i, a, b) => coNum(d[i], a, b); if (d[1] > 3) { if (Duo.guest && Roam.job?.kind === 'yusa') Yusa.spawn(clamp(d[1] | 0, 4, 7) - 3, n(2, -600, 1500), n(3, -20, 60), n(4, -600, 600), n(5, -10, 10), d[1] === 4 ? clamp(d[6] | 0, 1, 5) : d[1] === 5 ? 5 : n(6, .5, 3)); return; } Yusa.eye.got(d[1] | 0, n(2, -600, 1500), n(3, -20, 60), n(4, -600, 600), n(5, -1e4, 1e4), n(6, 0, 3)); });
  wrap(Duo, 'move', (g, e, dt) => e.yd && e.boss?.yusa ? Yusa.lay(e, dt) : g(e, dt));
  wrap(Duo.on, 'ak', (g, d, m) => { if (Array.isArray(d) && d[0] === 'yd') { if (Duo.host && Yusa.eye.on) { Duo.by = m.no; try { Yusa.eye.take(coNum(d[1], 0, 2000)); } finally { Duo.by = 0; } } return; } return g(d, m); });
  const E = Enemy.prototype; wrap(E, 'loiter', function (g, dt, dist) { return this.boss?.yusa && this.job && Street.now ? Yusa.stroll(this, dt, dist) : g(dt, dist); }); wrap(E, 'update', function (g, dt, w) { return this.yd && this.alive && this.boss?.yusa ? Yusa.lay(this, dt) : g(dt, w); });
  wrap(E, 'update', function (g, dt, w) { if (Yusa.sc?.e !== this || !this.alive) return g(dt, w); const P = G.player.p, d = Math.atan2(P.x - this.p.x, P.z - this.p.z) - this.yaw; this.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 7); Yusa.idle(this, dt, 0); });
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, e => { if (Yusa.hurry()) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  // 演出の間は、遊佐のほかは黙る
  wrap(Radio, 'push', (g, w, t, ...a) => Yusa.sc && t !== YUSASAY.ball && !YUSASAY.tower.includes(t) ? undefined : g(w, t, ...a));
  wrap(Fz, 'sky', (g, p) => Yusa.night && Roam.job?.kind === 'yusa' ? (Yusa.night > 1 ? 'yusab' : 'yusa') : g(p));
  wrap(E, 'kill', function (g, ...a) { if (this.boss?.yusa) Yusa.quiet(this); return g(...a); });
  wrap(E, 'hit', function (g, ...a) { return this.yd || Yusa.sc?.e === this ? null : g(...a); }); wrap(E, 'spawn', function (g, ...a) { this.yd = null; this.ylk = null; this.yrage = 0; this.ym = null; return g(...a); });
  // 顔の絵でも、いつもの笑顔にする
  wrap(FBod, 'stand', function (g, e, v, i) { g(e, v, i); const U = v > 24 && e.nb?.U, m = U && FBODY[v][0].f.calm; if (m) { U.kS.value = m[0]; U.kM.value = m[1]; U.kW.value = m[2]; U.kB.value = m[3]; } });
  wrap(G, 'finish', (g, ...a) => { Yusa.eye.sleep(); return g(...a); });
}
