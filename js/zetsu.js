// 絶級：依頼帳のいちばん上の段階。評判 Lv.30 まで上がりきった人のための、強さ Lv.31〜40 の依頼
// req は敵の強さと見返りを決める数、at は受けられる評判。殿堂入りで評判を戻しても、一度 Lv.30 に届いた人（Life.peak）なら受けられる
// 足すときは ZETSU の最後に足す。大物は BOOKBOSS の番号で指す（11 から先が絶級だけの大物）
Object.assign(JOBS, {
  parade: { name: '連続討伐', tab: 'book', cls: 'bounty', pay: 0, up: 0, n: 0, max: 5, text: d => `${d}に、賞金首が続けて現れる。`, goal: '賞金首を続けて倒す' },
});
BOOKBOSS.push(
  { name: '千発のゴウ', req: 30, z: 1, geo: 11, hp: 13000, burst: 14, dmg: 1.1, type: 'heavy', T: { gap: .075, rest: [.9, 1.7], spd: .8, go: 'ram', on: 'open' } },
  { name: '蜃気楼のユラ', req: 30, z: 1, geo: 20, hp: 11500, burst: 8, dmg: 1.15, type: 'veil', T: { dash: 1, rest: [.35, .75] } },
  { name: '花火師のヤシチ', req: 30, z: 1, geo: 21, hp: 12500, burst: 5, dmg: 1.1, type: 'mortar', T: { salvo: 8, rest: [1, 1.8] } },
  { name: '鬼面頭のゴウマ', req: 30, z: 1, geo: 24, hp: 17000, burst: 9, dmg: 1.2, type: 'oni', T: { rest: [.8, 1.5], spd: 1.05 } },
);
Object.assign(WTEXT, {
  k11: '機関銃を二つの弾倉でつなぎ、途切れずに撃つ。弾が切れると、赤い帯の上を突進してくる。横へよけて、止まった背中へ。', k12: '姿を消したまま横へ跳ぶ。白い煙が動く先を読むこと。目撃証言は十七件、似顔絵は十七枚とも別人。', k13: '一度に八発を打ち上げる。高い所にも落ちてくる。走り続けるか、近づいて砲を使わせないこと。', k14: '鬼面たちをまとめる男。跳びこむ円は広く、高い所へはグレネードを投げる。体力が半分を切ってからが長い。',
});
BANDS.push(['絶級', 31, 40, 30]); Book.HIGH.push(BANDS.at(-1));
// bs: 続けて出る賞金首（BOOKBOSS の番号）
const ZETSU = [
  { id: 'q63', req: 31, kind: 'heads', d: 'stack', title: '十四の眉間', need: 14, max: 6, tl: 180, mix: ['twin', 'rush', 'veil', 'medic', 'heavy', 'sniper'], text: '頭で十四人。三分で足りなければ、腕ではなく運のせいにしていい。' },
  { id: 'q64', req: 31, kind: 'bounty', d: 'works', title: '千発のゴウ', b: 11, n: 10, max: 5, mix: ['heavy', 'medic', 'shield', 'twin'], text: '撃ち終わるまでに千発。撃ち終わったあとは、本人が飛んでくる。' },
  { id: 'q65', req: 32, kind: 'defuse', d: 'bay', title: '埠頭の80秒', secs: 80, mix: ['veil', 'twin', 'rush', 'bulwark', 'flame'], text: '三つ止めるのに80秒。迷った分だけ、海が明るくなる。' },
  { id: 'q66', req: 33, kind: 'march', d: 'smug', title: '五つの関所', pts: 5, secs: 9, max: 7, mix: ['bulwark', 'mortar', 'twin', 'sniper', 'caller', 'flame', 'heavy'], text: '港から街へ抜ける五つの関所。通行料は、もう払わなくていい。' },
  { id: 'q67', req: 33, kind: 'bounty', d: 'old', title: '蜃気楼のユラ', b: 12, n: 9, max: 5, mix: ['veil', 'sniper', 'medic', 'caller'], text: '十七人が見た。十七人とも、ちがう顔を描いた。' },
  { id: 'q68', req: 34, kind: 'stand', d: 'scrap', title: '終わりのない150秒', secs: 150, max: 7, mix: ['oni', 'twin', 'flame', 'bulwark', 'veil', 'mortar', 'rush'], text: '150秒。前の記録を持っていた人の名前は、もう誰も覚えていない。' },
  { id: 'q69', req: 35, kind: 'parade', d: 'station', title: '四人の挨拶まわり', bs: [2, 4, 5, 7], n: 10, max: 4, mix: ['twin', 'gun', 'medic', 'rush'], text: '名の売れた四人が、順番に挨拶に来る。手土産は弾だけ。' },
  { id: 'q70', req: 36, kind: 'hunt', d: 'home', title: '六枚の手配書', marks: ['veil', 'mortar', 'flame', 'bulwark', 'caller', 'oni'], n: 8, max: 7, mix: ['twin', 'medic', 'rush'], text: '一枚ずつなら、どれも知っている顔。六枚そろうと、話が変わる。' },
  { id: 'q71', req: 36, kind: 'bounty', d: 'bay', title: '花火師のヤシチ', b: 13, n: 9, max: 5, mix: ['mortar', 'bulwark', 'flame', 'twin'], text: '季節はずれの花火が上がる。見物席は、落ちてくる側にある。' },
  { id: 'q72', req: 38, kind: 'waves', d: 'central', title: '百鬼、七つめの行列', wv: [6, 7, 7, 7, 8, 8], max: 7, b: 11, mix: ['oni', 'veil', 'flame', 'bulwark', 'caller', 'medic', 'twin', 'mortar', 'heavy'], text: '六つで終わりだと言ったのは、数えるのをやめた人だった。' },
  { id: 'q73', req: 39, kind: 'bounty', d: 'smug', title: '鬼面頭のゴウマ', b: 14, n: 12, max: 5, mix: ['oni', 'bulwark', 'veil', 'medic', 'caller'], text: '鬼の面は、この男が配っている。返しに行く者は、いなかった。' },
  { id: 'q74', req: 40, kind: 'parade', d: 'scrap', title: '絶級、最後の五人', bs: [11, 12, 13, 10, 14], n: 14, max: 4, mix: ['twin', 'medic', 'rush', 'heavy', 'veil'], text: '五人が五人とも、自分が最後だと思っている。ひとりを除いて、まちがっている。' },
].map(t => ({ ...t, at: 30 }));
BOOK.push(...ZETSU); for (const t of ZETSU) BOOKID[t.id] = t;

// ---- 連続討伐：賞金首がひとりずつ出る。倒すと弾を補給して、少しあとに次が来る。手下は合わせて n 人 ----
Quest.parade = function (j, dt, D, mine) {
  const R = Roam, B = j.bk.bs, b = G.bossE; if (j.stage === 'go') { if (D > 60) return; Quest.open(R, j); j.got = 0; j.need = B.length; j.up = 0; j.gap = 1.6; j.left = j.J.n; j.boss = BOOKBOSS[B[0]]; return; }
  Quest.bar(j); if (this.away(j, dt, D)) return; Quest.fill(R, j, mine, j.J.max, 28); if (j.up) {
    if (b.alive && b.job) return; j.up = 0; j.got++; j.gap = 4; if (j.got >= j.need) return R.done(); j.boss = BOOKBOSS[B[j.got]]; Thumb.face(j.boss.geo); G.gun.supply(.3); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); G.feed('弾薬を補給'); G.banner(`賞金首を撃破 ${j.got}/${j.need}`, `次は ${j.boss.name}`); Sound.play('coin', { vol: .6 }); return;
  }
  if ((j.gap -= dt) > 0) return; j.up = 1; const e = R.tag(R.foe(j, 22, false, j.boss)); if (!e) j.up = 0; else { e.spot = 1; Sound.play('down', { vol: .8 }); }
};
// 友達の画面。何人目かに合わせて、賞金首の名前と補給をそろえる
Book.follow = function (j) { if (j.kind !== 'parade' || j.stage !== 'on' || !j.bk || j.pg === j.got) return; const n = clamp(j.got | 0, 0, j.bk.bs.length - 1); if (j.pg !== undefined && j.got > j.pg) { G.gun.supply(.3); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); G.feed('弾薬を補給'); } j.pg = j.got; j.boss = BOOKBOSS[j.bk.bs[n]]; j.cut = 0; };
Book.GOAL.parade = j => `賞金首 ${Math.min((j.got || 0) + 1, j.need || j.bk.bs.length)}/${j.need || j.bk.bs.length}　${j.up ? j.boss.name : 'まもなく現れる'}`;
MINATO.kind.parade = ['ひとりずつ来るそうです。……律儀というか、見栄っぱりというか。', '倒すたびに弾を届けます。次が来るまで、四秒ほど。', '最後のひとりまで、数は私が数えます。あなたは目の前の人だけを。'];
INTEL.parade = j => `賞金首は${j.bk.bs.length}人。${j.bk.bs.map(b => BOOKBOSS[b].name).join('、')}の順です。ひとり倒すごとに、弾を補給します。`;
JOBNEWS.parade = d => [`${d}で賞金首が続けて倒れる`, `${d}に現れた賞金首が、順番に全員倒された。最後のひとりは、順番を代わってもらおうとしていたという。`];
FEATS.push(
  { id: 'zt1', g: 'job', r: 2, name: '絶級の入口', text: '絶級の依頼を1件、達成する', f: () => Book.zn(), n: 1 }, { id: 'zt6', g: 'job', r: 3, name: '断崖の賞金稼ぎ', text: '絶級の依頼を6件、達成する', f: () => Book.zn(), n: 6 },
  { id: 'ztall', g: 'job', r: 4, name: '絶級、踏破', text: `絶級の依頼${ZETSU.length}件を、すべて達成する`, f: () => Book.zn(), n: ZETSU.length }, { id: 'ztlast', g: 'foe', r: 4, name: '最後の五人の次', text: '「絶級、最後の五人」を達成する', k: 'q_q74', n: 1 },
);
Book.zn = () => ZETSU.filter(t => Book.n(t.id)).length;
MSGS.push({ id: 'czetsu', from: 'minato', if: () => Life.peak() >= 30, t: ['依頼帳に、新しい段階ができました。「絶級」です。評判 Lv.30 まで届いた人にだけ、お見せしています。', `n|全部で${ZETSU.length}件。所長は「やめておけ」と書いた付箋を貼っていました。……はがしておきますね。`], g: ['request', 'dire', '絶級を見る'] });
