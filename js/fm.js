// 運転中のラジオ：6つの局と、車とバイクの操作ボタン（アクセル、ブレーキ、ドリフト）、ワンタップの呼び出し
// 曲は tools/bgm.js の fm_*。1曲を2周流し、合間にDJがひとこと話して次の曲へ移る
const FM = {
  ST: [
    { f: '99.9', name: 'ナイトコア特急', dj: 'DJ ルナ', c: '#b48cff', L: ['n1', 'n2', 'n3'], T: ['99.9、ナイトコア特急！ 乗り遅れた人は、走って追いついて！', '早口？ ちがうよ、世界のほうが遅いの！', 'BPM165以下の曲は、うちでは子守唄って呼んでます！', 'サビまで息止めてた人、もう吸っていいよ！', 'この曲を聴くと、信号が全部青に見えます。気のせいです。止まって！', '泣きながら踊れる曲、いっぱいあるからね。いくよ！'] },
    { f: '66.0', name: 'アイアンロード', dj: 'DJ ジャック', c: '#ffb02e', L: ['e1', 'e2', 'e3'], T: ['66.0、アイアンロード。革ジャンは着たか？ なら出発だ。', '目的地？ ガソリンが切れたところだ。', 'ギターは歪んでるほうがいい。人生と同じでな。', '橋の上で一台すれ違った。手を上げてたぞ。いいやつだ。', '飛ばすな、流せ。いい曲は、ゆっくり走るやつの味方だ。', 'コーヒーは黒、バイクも黒、次の曲も黒だ。'] },
    { f: '77.0', name: '重低音アンダーグラウンド', dj: 'DJ ゴウ', c: '#ff3048', L: ['d1', 'd2', 'd3'], T: ['77.0、重低音アンダーグラウンド。急がなくていい。重くいけ。', '窓が震えてる？ 正常だ。', '速さじゃない。腹に来るかどうかだ。', '首が勝手に動いたら、それがテンポだ。', '近くの犬が吠えてる。ノッてる証拠だな。', '次のやつは低いぞ。奥歯、噛んどけ。'] },
    { f: '80.6', name: 'ミッドナイト湾岸', dj: 'DJ ヨル', c: '#5ad1ff', L: ['a1', 'a2'], T: ['80.6、ミッドナイト湾岸。眠れない人のほうが、道はよく知ってる。', '窓、少しだけ開けて。この曲は、夜風を入れて完成なので。', 'リクエスト、橋の上から。「帰りたくない」だって。じゃあ、もう一曲。', '高速の灯りって、等間隔でしょ。あれ、リズムなんだよね。', '信号待ちのあなた。青になるまで、聴いてていいよ。', '目的地は聞かない。着いたら、曲が終わっちゃうから。'] },
    { f: '91.3', name: '爆音ガレージ', dj: 'DJ ボルト', c: '#ff7a3a', L: ['b1', 'b2'], T: ['91.3、爆音ガレージ！ ボリュームは、近所に謝れるところまでだ！', 'エンジンとドラム、どっちが鳴ってるか分からなくなったら合格！', 'スピーカーから煙？ それは仕様だ。続けるぞ！', '整備中のやつも手を止めろ。いや、止めるな。リズムで締めろ！', 'おい、いま聴いてるお前。前を見ろ。曲は耳で聴け。', '次の曲は、赤信号で聴くと損をする。止まるなとは言ってない！'] },
    { f: '87.9', name: 'ネオン・オーバードライブ', dj: 'DJ ミライ', c: '#ff5ac8', L: ['c1', 'c2'], T: ['87.9、ネオン・オーバードライブ！ 極光市のてっぺんから、全速でお届け！', '心拍数、上がってる？ こっちはもう、曲より速い！', 'ただいま上空、異常なし！ 地上、だいぶ異常あり！', 'サビ、来るよ。つかまって！', 'ドリフトしながら聴いてる人、手拍子は心の中でお願いしまーす！', '重力オフの準備はいい？ シートベルトは、オンのままで！'] },
  ],
  SONG: { a1: ['ネオンの向こう岸', 60 / 112 * 96], a2: ['湾岸ゼロ時', 60 / 128 * 96], b1: ['鉄と火花', 60 / 172 * 96], b2: ['青になるまで', 60 / 144 * 96], c1: ['極光ブースト', 60 / 156 * 96], c2: ['重力オフ', 60 / 138 * 96], n1: ['閃光ラブコール', 60 / 172 * 160], n2: ['暴走エンジェル', 60 / 178 * 160], n3: ['深紅ノイズ', 60 / 165 * 160], e1: ['鉄の馬と一本道', 60 / 110 * 96], e2: ['砂漠の給油所', 60 / 110 * 96], e3: ['黒いガソリン', 60 / 110 * 96], d1: ['鬼の巣', 60 / 124 * 96], d2: ['地鳴り', 60 / 120 * 96], d3: ['鉄馬乱舞', 60 / 104 * 96] },
  on: false, i: {}, n: {}, t: 0,
  // いま合わせている局。ST の数と同じ番号は切
  get no() { const v = G.opt.fm; return Number.isInteger(v) && v >= 0 && v <= this.ST.length ? v : 0; }, get st() { return this.ST[this.no]; },
  get song() { const s = this.st; return s && s.L[(this.i[this.no] || 0) % s.L.length]; },
  len(name) { return this.SONG[name.slice(3)]?.[1]; },
  start() { this.on = true; document.body.classList.add('driving'); this.tune(); },
  stop() { if (!this.on) return; this.on = false; document.body.classList.remove('driving'); Drive.pd = {}; for (const b of document.querySelectorAll('.dv')) b.classList.remove('on'); Music.tune(null); },
  // 局を替える、または次の曲へ。hush: 雑音を鳴らさない
  tune(hush) { this.sounds(); const s = this.st; this.t = 0; this.say = 0; if (s && !hush) Sound.play('fmtune', { vol: .4 }); Music.tune(s ? 'fm_' + this.song : null); if (s && !hush) this.talk(1); this.draw(); },
  next() { this.sounds(); G.opt.fm = (this.no + 1) % (this.ST.length + 1); G.save(); if (!this.st) Sound.play('fmoff', { vol: .4 }); this.tune(); },
  // DJのひとこと。局を合わせた直後は、局の名前から
  talk(first) { const k = this.no, T = this.st.T; let j = first && !this.n[k] ? 0 : 1 + ((this.n[k] || 0) + (Math.random() * 3 | 0)) % (T.length - 1); if (j === this.last) j = 1 + j % (T.length - 1); this.last = j; this.n[k] = (this.n[k] || 0) + 1; this.line = T[j]; this.say = 2.6 + T[j].length * .09; },
  tick(dt) {
    if (!this.on) return; this.sounds(); const s = this.st; if (!s) return; if (this.say > 0 && (this.say -= dt) <= 0) this.draw(); if (Music.cur?.name !== 'fm_' + this.song) return;
    if ((this.t += dt) > this.SONG[this.song][1] * 2) { this.i[this.no] = (this.i[this.no] || 0) + 1; Sound.play('fmtune', { vol: .22 }); this.tune(1); this.talk(); this.draw(); }
  },
  draw() { const e = $('fm'), s = this.st, dj = s && this.say > 0; e.style.setProperty('--c', s ? s.c : '#8a90a8'); e.classList.toggle('off', !s); e.innerHTML = s ? `<b class="num">${s.f}</b><span><i>${dj ? s.dj : s.name}</i><u>${dj ? this.line : '♪ ' + this.SONG[this.song][0]}</u></span>` : '<b class="num">OFF</b><span><i>ラジオ</i><u>押すと局が替わります</u></span>'; e.classList.toggle('dj', !!dj); },
  sounds() {
    if (!Sound.ctx || Sound.buf.fmtune) return; const T = 6.283185; Sound.gen('fmtune', .7, sr => { let l = 0, p = 0; return t => { const n = Math.random() * 2 - 1; l += .35 * (n - l); p += T * (700 + 1500 * Math.abs(Math.sin(t * 9))) / sr; return (l * .5 + Math.sin(p) * .07) * Math.min(1, t * 40) * Math.max(0, 1 - t / .62) + [[880, .3], [1318, .38], [1760, .46]].reduce((a, [f, w]) => a + (t < w ? 0 : Math.sin((t - w) * f * T) * Math.exp(-(t - w) * 11) * .1), 0); }; });
    Sound.gen('fmoff', .25, () => t => (Math.random() * 2 - 1) * Math.exp(-t * 30) * .5 + Math.sin(t * T * 300 * Math.exp(-t * 6)) * Math.exp(-t * 16) * .3);
  },
};
// 場面の曲の代わりに、運転中はラジオを流す。降りると場面の曲に戻る
{ const play = Music.play; Object.assign(Music, { base: null, air: null, play(n) { this.base = n; play.call(this, this.air && !['gacha', 'shop'].includes(n) ? this.air : n); }, tune(n) { this.air = n; if (this.base) this.play(this.base); else if (n) play.call(this, n); } }); }

Object.assign(Bike, {
  // ワンタップで呼んで、そのまま乗る。そばに出してあれば、それに乗る
  hop() { if (G.rider) return; const no = this.no(); if (no) { Sound.play('dry', { vol: .5 }); return G.feed(no); } const c = Drive.car, P = G.player.p; if (!(c?.two && c.g.visible && Drive.near(P)) && !this.call()) return; Drive.enter(); },
  // 呼べない場所ではボタンを隠す
  show(dt) { if ((this.bt = (this.bt || 0) - dt) > 0) return; this.bt = .25; const h = !!this.no(); if ($('bb').hidden !== h) $('bb').hidden = h; },
});
