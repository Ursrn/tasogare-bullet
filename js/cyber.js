// 街の若者に流行している2Dアクションゲーム「Cyber;Alpha」
// 遊ぶ人（look.ca）、「C;A」のグッズ、広告、会話、ニュースをここにまとめる
const Cyber = {
  V: 0xb070ff, C: 0x19e0ff, R: 0xff2a4a,
  // 点で描いた「C;A」。1行ずつ、続いた点を1枚の板にまとめる
  GL: [['.####', '##..#', '##...', '##...', '##...', '##..#', '.####'], ['..', '##', '##', '..', '..', '##', '##', '.#', '#.'], ['.###.', '##.##', '##.##', '#####', '##.##', '##.##', '##.##']],
  runs() {
    if (this._r) return this._r; const L = []; let ox = 0; for (const G0 of this.GL) { G0.forEach((row, y) => { for (const m of row.matchAll(/#+/g)) L.push([ox + m.index, 6 - y, m[0].length]); }); ox += G0[0].length + 1; } const w = ox - 1; return this._r = L.map(([x, y, n]) => [x - w / 2 + (y - 3) * .22, y - 3.5, n]);
  },
  // 胴の丸みに沿わせた文字。side: 1 胸、-1 背中
  mark(k, f, side, cx, cy, px, out, dx = 0) {
    const pr = [[-.06, .156], [.05, f ? .118 : .148], [.15, f ? .13 : .16], [.26, .178], [.33, .184], [.395, .166]], rad = y => { for (let i = 1; i < pr.length; i++) if (y <= pr[i][0]) return lerp(pr[i - 1][1], pr[i][1], (y - pr[i - 1][0]) / (pr[i][0] - pr[i - 1][0])) * k; return .166 * k; };
    const P = [], N = [], at = (u, v) => { const x = (cx + (u + dx) * px) * side, y = cy + v * px, r = rad(y), z = .68 * Math.sqrt(Math.max(.0004, r * r - x * x)); P.push(x, y, side * (z + out)); const l = Math.hypot(x * .68, z / .68); N.push(x * .68 / l, 0, side * z / .68 / l); };
    for (const [x, y, n] of this.runs()) for (let i = 0; i < n; i++) { const a = x + i, b = a + 1, c = y + 1; at(a, y); at(b, y); at(b, c); at(a, y); at(b, c); at(a, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
  },
  // パーカーの「C;A」。folkGeo から呼ぶ。A: 部品を足す関数、k: 体の幅
  wear(A, c, k, far) {
    if (!c.ca.wear) return; const B = BONE, ink = c.ca.ink, f = c.f;
    if (!far) for (const [d, q, o] of [[-.45, this.C, .006], [.45, this.R, .007]]) A(B.chest, this.mark(k, f, -1, 0, .225, .0165, o, d), null, q);
    A(B.chest, this.mark(k, f, -1, 0, .225, .0165, .01), null, ink); if (!far) A(B.chest, this.mark(k, f, 1, .075, .3, .0062, .022), null, ink);
  },
  // ---- 携帯ゲーム機 ----
  // 画面は4こまの絵。貼る位置をずらすだけで動く
  screen() {
    return Tex.canvas([512, 64], g => { for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 128, 0); g.beginPath(); g.rect(0, 0, 128, 64); g.clip(); g.fillStyle = '#160a38'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#3a1f78'; for (let j = 0; j < 9; j++) { const h = 14 + (j * 37 % 23); g.fillRect((j * 18 - i * 5 + 160) % 160 - 18, 52 - h, 13, h); } g.fillStyle = '#19e0ff'; g.fillRect(0, 52, 128, 2); g.fillRect(4, 4, 44, 4); g.fillStyle = '#ff2a4a'; g.fillRect(72, 4, 52 - i * 9, 4);
      g.fillStyle = '#fff'; g.fillRect(34 + i * 3, 34 - (i % 2) * 5, 7, 18); g.fillStyle = '#ff2a4a'; g.fillRect(90, 24, 18, 28); g.fillStyle = '#ffd24a'; g.fillRect(94, 30, 5, 4); g.strokeStyle = i % 2 ? '#fff' : '#b070ff'; g.lineWidth = 5; g.beginPath(); g.arc(50 + i * 7, 38, 20, -1.3, 1); g.stroke(); g.restore(); } });
  },
  pad() {
    if (!this.padG) { const b = new Builder(); b.add('m', Box(.19, .085, .014), null, 0x1c1628); for (const s of [-1, 1]) { b.add('m', Box(.03, .085, .02), xf(s * .1, 0, 0), s < 0 ? this.C : this.R); b.add('m', Cyl(.009, .009, .008, 8), xf(s * .1, .012, -.013, 1.5708), 0x1c1628); } this.padG = b.geometry('m', 1); this.padM = Toon.mat({}, { key: 'umb' }); this.scM = new THREE.MeshBasicMaterial({ map: this.screen() }); this.scM.map.repeat.x = .25; this.scM.color.setScalar(1.3); this.scG = new THREE.PlaneGeometry(.16, .072).rotateY(Math.PI).translate(0, 0, -.009); }
    const q = new THREE.Group(); q.add(new THREE.Mesh(this.padG, this.padM), new THREE.Mesh(this.scG, this.scM)); q.position.set(0, .13, .3); q.rotation.x = .75; q.visible = false; return q;
  },
  // 手に持つ、しまう。遊んでいる間は画面をのぞきこむ
  hold(p, dt) {
    const on = p.post === 'play' && !!p.look.ca; if (on && !p.pad) p.bones[BONE.chest].add(p.pad = this.pad()); if (p.pad) p.pad.visible = on && p.walk < .5; if (Talk.p !== p && (on || p.padN)) { p.nod = damp(p.nod, on ? .3 : 0, 6, dt); p.padN = on; }
  },
  tick() { if (this.scM) this.scM.map.offset.x = (Math.floor(G.time * 5) % 4) / 4; },
  // ---- 街の広告。1枚の絵を、まとめて1回で描く。[x, y, z, 向き, 幅] ----
  AD: [[-35.7, 6.9, -11.2, Math.PI / 2, 7], [-19.9, 15, -35.7, 0, 7.6], [-23.85, 10, -103.3, Math.PI, 9], [381, 14.4, 33.6, Math.PI, 10]],
  poster() {
    return Tex.canvas([1024, 512], g => {
      const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', q = g.createRadialGradient(660, 250, 20, 560, 256, 640); q.addColorStop(0, '#4a1c98'); q.addColorStop(.55, '#1c0b42'); q.addColorStop(1, '#05030d'); g.fillStyle = q; g.fillRect(0, 0, 1024, 512);
      // 機械神の翼と日輪、手前に夜の街
      g.save(); g.translate(512, 236); g.strokeStyle = 'rgba(176,112,255,.55)'; g.lineWidth = 5; for (const r of [150, 168, 214]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.save(); g.scale(s, 1); g.rotate(-.95 + i * .17); g.fillStyle = `rgba(150,90,245,${.5 - i * .035})`; g.beginPath(); g.moveTo(120, -9); g.lineTo(470 - i * 20, 0); g.lineTo(120, 13); g.fill(); g.restore(); } g.restore();
      const r = seeded(77); g.fillStyle = '#080414'; for (let x = 0; x < 1024;) { const w = 26 + r() * 54, h = 40 + r() * 80; g.fillRect(x, 512 - h, w + 1, h); x += w; } g.fillStyle = '#19e0ff'; for (let i = 0; i < 40; i++) g.fillRect(r() * 1024, 440 + r() * 66, 5, 3);
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(24, 60); g.lineTo(60, 24); g.lineTo(1000, 24); g.lineTo(1000, 452); g.lineTo(964, 488); g.lineTo(24, 488); g.closePath(); g.stroke(); g.fillStyle = '#b070ff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(790 + i * 30, 72); g.lineTo(806 + i * 30, 72); g.lineTo(794 + i * 30, 96); g.lineTo(778 + i * 30, 96); g.fill(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; const T = (t, y, s, w, d) => { g.font = `italic 900 ${s}px "Helvetica Neue",Arial,${F}`; for (const [o, c] of [[-d, '#19e0ff'], [d, '#ff2a4a'], [0, '#fff']]) { g.fillStyle = c; g.fillText(t, 512 + o, y, w); } }; T('Cyber;Alpha', 240, 168, 900, 7); T('機械神を、撃ち落とせ。', 366, 56, 800, 3); g.fillStyle = '#d8c4ff'; g.font = `700 30px ${F}`; g.fillText('2D ACTION GAME　大流行中', 512, 432);
    });
  },
  ads() { const P = [], U = []; for (const [x, y, z, ry, w] of this.AD) { const g = new THREE.PlaneGeometry(w, w / 2).applyMatrix4(xf(x, y, z, 0, ry)).toNonIndexed(); P.push(...g.attributes.position.array); U.push(...g.attributes.uv.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const m = new THREE.MeshBasicMaterial({ map: this.poster() }); m.map.anisotropy = 4; m.color.setScalar(1.25); const q = this.adMesh = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = false; World.scene.add(q); },
  // ---- 会話 ----
  SAY: {
    play: ['smile|いま話しかけないで、あとちょっとで……。あ。SYSTEM DOWN。……どうぞ、話しかけて。', 'surprise|待って待って、BURSTがたまった！　……ふう。で、何でした？', 'smile|「Cyber;Alpha」、知らないんですか？　横に走って、機械の神さまを倒すゲームです。', 'sad|三回連続でSYSTEM DOWN。学校でも、駅でも、ここでも。', 'smile|ジャストシフトが決まると、まわりの音が消えるんですよ。いま、三回続けて決めました。'],
    fan: ['クラスの全員がやってます、「Cyber;Alpha」。先生も、たぶん隠れてやってます。', 'smile|昨日、やっとSERAPHIMを落としたんです。手、まだふるえてる。', '武器はREAPER派です。鎌。友だちはVIPER派なので、昼休みは口をききません。', 'surprise|その身のこなし……。もしかして「Cyber;Alpha」、相当やりこんでます？', 'OVERFLOWは255をこえると、あふれるんです。知らないで行った人の顔、見ものですよ。', 'smile|PENROSEで左右が逆になってから、改札でもまちがえるようになりました。', '最初のおすすめはBLADEです。連打しても強い、長押ししても強い。', 'ROSETTA、石板が三枚同時に来るんです。……目は、二つしかないのに。'],
    wear: ['smile|いいでしょ、このパーカー。背中の「C;A」、夜でも読めるんです。', 'smile|おそろいの子、今日だけで四人見ました。もう制服ですね、これ。'],
    more: ['「Cyber;Alpha」。真ん中はコロンじゃなくて、セミコロンです。ここ、テストに出ます。', '武器を選んで、機械の神さまに挑むんです。RA、ゼウス、オーディン……。勝てるまで帰れません。', 'smile|まずはBLADEで、ステージを一つ。気づいたら、朝ですよ。', '図鑑のAKASHAを全部うめた人が、この街にいるらしいです。誰も顔を知らないんですけど。', '負けても、すぐもう一回。……それがいけないんですよね。それがいいんですけど。'],
    old: ['若い子がみんな、下を向いて指を動かしとる。「さいばー」なんとか、だと。', 'smile|孫に「Cyber;Alpha」を教わったよ。三秒で終わった。わしのほうが。', '神さまを倒す遊びが流行っとるそうだ。……ばちは、当たらんのかね。'],
  },
  open(p) {
    const S = this.SAY, L = p.post === 'play' ? S.play : p.look.ca.wear && Math.random() < .3 ? S.wear : S.fan, one = (k, A) => { const q = A.filter(t => t !== this['l_' + k]); return this['l_' + k] = pick(q); };
    return { start: [[null, 'a']], nodes: { a: { t: [one(L === S.play ? 'p' : 'f', L)], ch: [['そんなに流行ってるのか', 'b'], ['じゃあ', null]] }, b: { t: [one('m', S.more)], ch: [['覚えておく', null]] } } };
  },
  init() {
    const passer = Talk.passer; Talk.passer = function (p) { const y = cityOf(G.player.p.x); if (!p.ask && (!y || y === 2)) { if (p.look.ca && Math.random() < .8) return Cyber.open(p); if (p.look.old && Math.random() < .25) { const t = passer.call(this, p); t.nodes.a.t = [pick(Cyber.SAY.old)]; return t; } } return passer.call(this, p); };
    this.ads();
  },
};
// 遊んでいる若者。wear があれば「C;A」のパーカーも着る
for (const [L, i, o] of [
  [LOOKS, 2, { top: 0x20143c, hood: 0xb070ff, pants: 0x2a2a3a, ca: { wear: 1, ink: 0xffffff } }], [LOOKS, 3, { ca: {} }], [LOOKS, 5, { top: 0xf2eefa, inn: undefined, hood: 0xb070ff, pants: 0x2a2440, ca: { wear: 1, ink: 0x3a1c78 } }], [LOOKS, 11, { top: 0x14121e, inn: undefined, hood: 0x19c8e8, ca: { wear: 1, ink: 0xffffff } }],
  [LOOKS_K, 5, { top: 0x5a2ea8, inn: undefined, scarf: undefined, hood: 0x20143c, ca: { wear: 1, ink: 0xffffff } }], [LOOKS_T, 0, { ca: {} }], [LOOKS_T, 1, { ca: {} }],
]) Object.assign(L[i], o);
PASSER.any.push('角を曲がるたびに「Cyber;Alpha」の話が聞こえるんです。もう、やったことある気がしてきました。');
PASSER.station.push('smile|駅のベンチ、みんな同じゲームをしてるんですよ。「Cyber;Alpha」。隣の人と、同じところで負けてて。');
PASSER.kyoku.push('官庁の昼休みも「Cyber;Alpha」です。会議より、みなさん真剣で。');
PASSER.yami.push('「Cyber:Alpha」、安くしとくよ。……点の形？　細かいことを言う客だね。');
TPSAY.学生.push('smile|「Cyber;Alpha」、次の駅までに一体倒せるか賭けてるんです。負けたほうがメロンパン。');
CHAT.yuzu.push('smile|「Cyber;Alpha」、写真部でも流行ってます！　暗室の中、画面の光でまっ白です！　現像、全部だめになりました！');
CHAT.jin.push('若いのに「Cyber;Alpha」ってやつを貸してもらった。……お前、これ、本物の撃ち合いより難しいぞ。');
CHAT.minato.push('smile|待機中に「Cyber;Alpha」を少しだけ。少しだけです。通信記録は、見ないでください。');
CHAT.mio.push('「Cyber;Alpha」の子たち、うちの台を素通りしていく。……くやしいから、わたしも始めた。もう六面。');
ARTICLES.unshift({ id: 'ca1', c: '地区', w: '黄昏市', t: '若者に「Cyber;Alpha」大流行　街角で神を撃つ', b: '2Dアクションゲーム「Cyber;Alpha」が、黄昏市と極光市の若者の間で大流行している。武器を選び、神話の名を持つ機械神に挑む内容で、駅前や広場では、立ち止まって遊ぶ姿が目立つ。背中に「C;A」と入ったパーカーも人気だ。学生の一人は「負けてからが本番」と話し、取材中に三回負けた。' });
ARTICLES.push({ id: 'ca2', c: '噂', w: '夕闇市', t: '一文字ちがい？　「Cyber:Alpha」出回る', b: '大流行中のゲーム「Cyber;Alpha」によく似た「Cyber:Alpha」が、夕闇市の露店に並んでいる。真ん中の記号がちがうほか、最初の敵が倒れない。買った学生は「二日がんばった」と肩を落とした。' });
