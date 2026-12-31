// 路地裏連合：素顔のスキン6着と、その6着だけのガチャ。ギャング、学ラン、スカジャン、特攻服の総長、スケーター、用心棒。形と絵は mdl/（gang、ran、ska、sou、skt、yoj）、顔と髪は kao2.js と kao4.js の Kao.ST
// ほかのガチャには出ない（roji: 1 を Skin.all が外す）。ramp などの色は、画質が「超軽量」のときの今までの体と、一覧や演出の色に使う
const ROJI = [
  { id: 'k_gang', star: 5, name: '陽だまりの顔役', pose: '胸の金の鎖をつまみ上げ、手招きで相手を呼ぶ。', note: '赤いバンダナに黒いスカーフ。この通りで揉めるなら、まず挨拶がいる。', ramp: [0x140c0c, 0x3a1c1e, 0x8c3a2c, 0xe8d4ac], glow: 0xffb83c, acc: 0xd0202c, mark: 0xffd070, plate: 0x1a1214 },
  { id: 'k_ran', star: 6, name: '黄昏上等', pose: '金髪を両手でかき上げ、学ランの襟を正す。', note: '炎のすそは自分で縫った。卒業式には出ていないが、喧嘩には全部出席している。', ramp: [0x08080c, 0x15151c, 0x7c1c18, 0xf4e6cc], glow: 0xffa62c, acc: 0xe01c20, mark: 0xffc84a, plate: 0x101016 },
  { id: 'k_ska', star: 5, name: '月夜の昇り鯉', pose: '襟をつかんで上着をはたき、親指で背中の鯉を指す。', note: '背中の鯉は、月まで登る途中。袖の波は、縫い目がひとつも途切れていない。', ramp: [0x0a0e20, 0x1c2850, 0x4a66b0, 0xf4ead2], glow: 0x9a9cff, acc: 0xe8482c, mark: 0xd8dcff, plate: 0x141a34 },
  { id: 'k_sou', star: 6, name: '夜露死苦', pose: '鉢巻きを両手で締め直し、腕を組んで見下ろす。', note: '白い特攻服は、一度も汚されたことがない。路地裏の揉めごとは、この人の前で終わる。', ramp: [0x1c1430, 0xb8b0c4, 0x5a34a0, 0xf6f0e4], glow: 0xb48cff, acc: 0x6a34c0, mark: 0xffd070, plate: 0xd8d2dc },
  { id: 'k_skt', star: 5, name: '夜風スライダー', pose: '首のヘッドホンに手をそえて拍子を取り、手を振る。', note: '終電のあとの広場は、ぜんぶ自分のもの。背中の板は、三枚目の相棒。', ramp: [0x14202a, 0x2a6a64, 0xe8688a, 0xf6e6cc], glow: 0x6ee8cc, acc: 0xf0648c, mark: 0xffd84a, plate: 0x1c4a48 },
  { id: 'k_yoj', star: 5, name: '牡丹の用心棒', pose: 'めがねを押し上げ、こぶしを手のひらに打ちつける。', note: '店の前に立つだけで、その夜は静かになる。牡丹の水やりは、毎朝欠かさない。', ramp: [0x120c0c, 0x2c161c, 0xb01c34, 0xe8dcc4], glow: 0xffb040, acc: 0xc81c38, mark: 0xf0c050, plate: 0x181216 },
];
for (const k of ROJI) { k.slot = 'skin'; k.roji = 1; ITEM[k.id] = k; }
// 一覧では、期間限定の前に並べる
{ const i = SKINS.findIndex(k => k.lim); SKINS.splice(i < 0 ? SKINS.length : i, 0, ...ROJI); }
// 待機モーション。決まりは idle.js と同じ
Object.assign(IDLES, {
  // 胸の鎖をつまんで揺らし、あごを上げて、手のひらで二度手招きする
  k_gang: { T: 9, f(t, I, E) {
    const a = E(t, .3, 1.1, 3.4, 4), b = E(t, 4.2, 5.1, 7.2, 8.4), s = Math.sin((t - 1.2) * 6) * E(t, 1.1, 1.4, 2.9, 3.3), w = Math.max(0, Math.sin((t - 5.1) * 5.2)) * E(t, 5, 5.2, 7, 7.3); I.lw = a + b;
    if (t < 4.1) I.lh.set(.08 + s * .012, .20 + Math.abs(s) * .035, .20); else I.lh.set(.33, .24 + w * .12, .44 - w * .10);
    I.lq = a * .3 - b * .7; I.hx = .30 * a - .20 * b; I.hy = .10 * a + .16 * b; I.hz = -.12 * b + .04 * a; I.cy = .06 * a - .14 * b; I.cx = .04 * a - .06 * b; I.cr = -.03 * b; I.px = .5 * a - .7 * b; I.gu = w * .2; I.fs = a * .75 + w * .5;
  } },
  // 両手で髪をかき上げ、襟を引いて前を向く
  k_ran: { T: 9, f(t, I, E) {
    const a = E(t, .3, 1.2, 3.1, 3.9), b = E(t, 4.4, 5.2, 7, 8.2), u = smooth(1.2, 2.9, t), p = Math.sin((t - 5.3) * 9) * E(t, 5.2, 5.4, 5.9, 6.2); I.lw = a + b;
    if (t < 4.1) { I.rw = a; I.lh.set(.15, lerp(.62, .70, u), lerp(.13, -.05, u)); I.rh.set(-.15, lerp(.62, .70, u), lerp(.13, -.05, u)); } else { I.rw = b; I.lh.set(.14 + p * .02, .27 - p * .02, .165); I.rh.set(-.14 - p * .02, .27 - p * .02, .165); }
    I.hx = .12 * a * (1 - u) - .24 * a * u - .10 * b; I.cx = -.08 * a * u + .03 * b; I.py = .010 * a * u; I.hy = .30 * E(t, 6, 6.4, 7, 7.8); I.hz = -.08 * E(t, 6, 6.4, 7, 7.8); I.px = -.4 * a + .5 * b; I.gu = a * u * .3 + Math.abs(p) * .3; I.fs = b * .8;
  } },
  // 襟をつかんで上着をはたき、体をひねって、親指で背中を指す
  k_ska: { T: 9.5, f(t, I, E) {
    const a = E(t, .3, 1, 3, 3.6), b = E(t, 4, 5, 7.4, 8.7), p = Math.max(0, Math.sin((t - 1.3) * 7)) * E(t, 1.2, 1.35, 2.7, 2.9), d = Math.sin((t - 5.4) * 6) * E(t, 5.2, 5.5, 6.6, 6.9); I.lw = a + b;
    if (t < 3.8) { I.rw = a; I.lh.set(.14 + p * .05, .22 - p * .02, .175 + p * .05); I.rh.set(-.14 - p * .05, .22 - p * .02, .175 + p * .05); } else I.lh.set(.27, .50 + d * .02, .10 - d * .03);
    I.hx = .14 * a - .08 * b; I.cy = -.34 * b; I.hy = .46 * b; I.hz = .10 * b; I.cx = .03 * a - .04 * b; I.px = -.6 * b; I.gu = p * .5; I.gx = p * .2; I.fs = Math.max(a * .85, b * .8);
  } },
  // 頭の後ろで鉢巻きの結び目を二度引き、腕を組んで、ゆっくりあごを上げる
  k_sou: { T: 9.5, f(t, I, E) {
    const a = E(t, .3, 1.2, 2.9, 3.7), b = E(t, 4, 5, 7.8, 9), p = Math.max(0, Math.sin((t - 1.4) * 7.5)) * E(t, 1.3, 1.45, 2.8, 2.95), n = E(t, 5.6, 6.4, 7.4, 8.4); I.lw = a + b; I.rw = t < 3.85 ? a : b;
    if (t < 3.85) { I.lh.set(.12 + p * .05, .56, -.10); I.rh.set(-.12 - p * .05, .56, -.10); } else { I.lh.set(-.165, .15, .175); I.rh.set(.165, .20, .125); }
    I.hx = .20 * a - .16 * n; I.hy = -.14 * n; I.cx = .03 * a - .05 * b; I.py = -.006 * b; I.px = .5 * b; I.gu = p * .5; I.fs = a * .85 + b * .9;
  } },
  // 首のヘッドホンに手をそえて、拍子に合わせて首と体をゆらし、顔の横で手を振る
  k_skt: { T: 9, f(t, I, E) {
    const a = E(t, .3, 1.1, 4, 4.8), b = E(t, 5, 5.8, 7.4, 8.4), s = Math.sin((t - 1) * 6.4), w = Math.sin((t - 5.7) * 9) * E(t, 5.6, 5.9, 7, 7.4); I.lw = a + b;
    if (t < 4.9) I.lh.set(.15, .33, .16); else I.lh.set(.30 + w * .05, .52, .22);
    I.hx = .10 * a + (.09 + .07 * s) * a; I.hz = .07 * s * a - .10 * b; I.hy = -.16 * a + .12 * b; I.cr = .035 * s * a; I.px = .7 * s * a - .6 * b; I.py = -.006 * Math.abs(s) * a; I.gu = Math.abs(w) * .2; I.fs = a * .35;
  } },
  // めがねを押し上げ、こぶしを手のひらに二度打ちつけて、首を鳴らす
  k_yoj: { T: 9.5, f(t, I, E) {
    const a = E(t, .3, 1.1, 2.1, 2.9), b = E(t, 3.4, 4.2, 6, 6.8), p = Math.max(0, Math.sin((t - 4.2) * 7.2)) * E(t, 4.1, 4.3, 5.8, 6), c = E(t, 6.4, 6.9, 7.2, 7.6) - E(t, 7.4, 7.9, 8.3, 9); I.lw = a + b; I.rw = b;
    if (t < 3.15) I.lh.set(.075, .485 + .012 * E(t, 1.2, 1.5, 1.8, 2), .235); else { I.lh.set(.055 + p * .10, .17, .30); I.rh.set(-.030, .155, .30); }
    I.hx = .10 * a + .10 * b; I.hy = -.10 * a; I.hz = .24 * c; I.cx = .03 * b; I.px = .5 * b; I.gu = (1 - p) * b * .35; I.fs = a * .35 + b * .8;
  } },
});
// ---- ガチャ「路地裏連合」。6着だけが出る。期限はない ----
// 値段は REAL MACHINE と同じ。★6が当たるまでの平均の額（50万 G）は、仕立屋の夜の★6とそろえてある
const ROJIPULL = { cost: 25000, rate: { 5: .95, 6: .05 } };
{
  const S = SkLim, is = S.is, list = S.list, odds = S.odds, from = S.from;
  S.is = T => T === 'roji' || is(T); S.list = function (T) { return T === 'roji' ? ROJI : list.call(this, T); }; S.from = k => k.roji ? '路地裏連合' : from(k);
  S.odds = function (T) { return T === 'roji' ? [6, 5].map(n => { const R = ROJI.filter(k => k.star === n); return { n, p: ROJIPULL.rate[n], L: R, U: [], R }; }) : odds.call(this, T); }; GPOOL.roji = '路地裏連合';
}
const Roji = {
  // 調達の画面
  page(btn) {
    const L = [...ROJI].sort((a, b) => b.star - a.star), left = Skin.left('roji').length, f = L.find(k => k.id === Market.look) || L[0], F = SKINPULL.frag;
    $('show').innerHTML = `<div class="sks sku rj"><div class="rjw" aria-hidden="true"><b>夕闇</b><i>TASOGARE</i></div><p class="lim"><b>路地裏連合</b><span class="num">${ROJI.length - left}/${ROJI.length}着${left ? '' : '　完成'}</span></p><div class="bigsk">${Skin.lazy(f)}</div><div class="nm"><h3><small>${stars(f.star)}${Skin.has(f.id) ? '　所持済み' : '　未所持'}</small>${f.name}</h3><p>${f.note}</p></div><div class="row12 n3">${L.map(k => `<figure data-k="${k.id}" class="s${k.star} ${k === f ? 'on' : ''}" title="${k.name}">${Skin.lazy(k)}${Skin.has(k.id) ? '<i>済</i>' : ''}<figcaption>★${k.star}</figcaption></figure>`).join('')}</div></div>`;
    Fitting.mount($('show').querySelector('.bigsk'), f); Home.sure = false; btn('pull1', '1着もらう', ROJIPULL.cost); btn('pull10', '10着もらう', ROJIPULL.cost * 10);
    $('pity').innerHTML = `<b>出るのは、この6着だけです。★4は出ません。かならず★5以上です。</b>この6着は、ほかのガチャには出ません。期限もありません。<br><b>立ち止まると</b>　${f.pose}<br>${left ? '' : '6着がそろいました。いま引くと、かならずかぶります。<br>'}持っているスキンも出ます。かぶると欠片をもらえます（★5 ${F[5]}個、★6 ${F[6]}個）。いま ${Hunter.s.frag.toLocaleString()} 個。<br>見た目だけの品で、強さは変わりません。スキンチケットは使えません。`;
    $('odds').innerHTML = SkLim.odds('roji').map(({ n, p, L: l }) => `<p><b class="s${n}">★${n}　${+(p * 100).toFixed(1)}%</b>${l.length > 1 ? `（1着あたり${(p * 100 / l.length).toFixed(1)}%）` : ''}<br>${l.map(i => i.name).join('、')}</p>`).join('') + '<p>確率はいつも同じです。何回引いたら必ず出る、という回数はありません。10着まとめて引いても、1着ごとの確率は変わりません。</p>';
  },
  // ---- 演出の絵。流れは tailor.js のまま、部屋を路地裏に、布を赤いバンダナの柄に、はさみをナイフに替える ----
  tag(g, t, x, y, s, a, c, o) { g.save(); g.translate(x, y); g.rotate(a); g.transform(1, 0, -.14, 1, 0, 0); g.font = `900 ${s}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [w, k] of [[.26, 'rgba(8,4,14,.85)'], [.15, o]]) { g.strokeStyle = k; g.lineWidth = s * w; g.strokeText(t, 0, 0); } const q = g.createLinearGradient(0, -s / 2, 0, s / 2); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillText(t, 0, 0); g.restore(); },
  neon(g, t, x, y, s, c) { const h = s * 1.12 * t.length + s * .5; g.save(); g.fillStyle = '#120a1c'; g.fillRect(x - s * .75, y, s * 1.5, h); g.shadowColor = c; g.shadowBlur = s * .7; g.strokeStyle = c; g.lineWidth = 2.5; g.strokeRect(x - s * .62, y + s * .12, s * 1.24, h - s * .24); g.font = `900 ${s}px "Zen Kaku Gothic New",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff4ea'; [...t].forEach((k, i) => { for (let n = 0; n < 2; n++) g.fillText(k, x, y + s * (.82 + i * 1.12)); }); g.restore(); },
  room(T) {
    const W = T.W, H = T.H, r = seeded(41), fy = H * .8, V = Math.min(H, W * 1.15), ww = Math.min(W * .40, H * .86), wx = W / 2 - ww / 2, wy = -H * .08, wh = fy - wy; T.win = { x: wx, y: wy, w: ww, h: wh }; T.moon = { x: W * .5 + ww * .2, y: H * .2, r: Math.min(H, W) * .075 };
    return T.mk(W, H, g => {
      // 左右の建物。レンガの壁
      for (const s of [0, 1]) {
        const x0 = s ? wx + ww : 0, q = g.createLinearGradient(s ? x0 : wx, 0, s ? W : 0, 0); q.addColorStop(0, '#3a2334'); q.addColorStop(1, '#140c18'); g.fillStyle = q; g.fillRect(x0, 0, wx, fy); g.save(); g.beginPath(); g.rect(x0, 0, wx, fy); g.clip();
        const bh = H * .032, bw = bh * 2.5; for (let j = 0; j * bh < fy; j++) for (let i = -1; i * bw < wx + bw; i++) { const k = r(); g.fillStyle = k < .16 ? 'rgba(190,96,84,.20)' : k < .4 ? 'rgba(130,70,84,.20)' : 'rgba(8,4,12,.18)'; g.fillRect(x0 + i * bw + (j % 2) * bw / 2 + 1.5, j * bh + 1.5, bw - 3, bh - 3); }
        g.restore(); g.fillStyle = '#0d0712'; g.fillRect(s ? x0 : x0 + wx - 5, 0, 5, fy);
      }
      // 左：シャッターと落書き、赤い看板
      const sx = wx * .10, sw = wx * .72, sy = H * .30; g.fillStyle = '#241a2e'; g.fillRect(sx - 6, sy - H * .05, sw + 12, H * .05); for (let y = sy; y < fy; y += H * .021) { const q = g.createLinearGradient(0, y, 0, y + H * .021); q.addColorStop(0, '#6c6480'); q.addColorStop(.5, '#4a4260'); q.addColorStop(1, '#2b2440'); g.fillStyle = q; g.fillRect(sx, y, sw, H * .021 + .5); }
      const u = Math.min(sw, H * .62); this.tag(g, '夕闇', sx + sw * .5, sy + (fy - sy) * .46, u * .42, -.09, ['#ffe08a', '#ff4a3c'], '#fff2e2'); g.strokeStyle = '#ff4a3c'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, l] of [[.3, .10], [.46, .16], [.62, .08], [.74, .13]]) { g.beginPath(); g.moveTo(sx + sw * x, sy + (fy - sy) * .66); g.lineTo(sx + sw * x, sy + (fy - sy) * (.66 + l)); g.stroke(); }
      g.strokeStyle = '#ffc84a'; g.lineWidth = u * .022; g.lineJoin = 'round'; g.beginPath(); const cx = sx + sw * .5, cy = sy + (fy - sy) * .17, cr = u * .12; g.moveTo(cx - cr, cy + cr * .5); g.lineTo(cx - cr * 1.1, cy - cr * .5); g.lineTo(cx - cr * .45, cy); g.lineTo(cx, cy - cr * .75); g.lineTo(cx + cr * .45, cy); g.lineTo(cx + cr * 1.1, cy - cr * .5); g.lineTo(cx + cr, cy + cr * .5); g.closePath(); g.stroke();
      this.neon(g, '喧嘩上等', wx * .93, H * .06, V * .058, '#ff3a5c');
      // 右：配管と室外機、青い看板、壁いっぱいの夕日と波
      const rx = wx + ww, mx = rx + wx * .52, my = H * .52, mr = Math.min(wx * .33, H * .24); let q = g.createLinearGradient(0, my - mr, 0, my + mr); q.addColorStop(0, '#ffc84a'); q.addColorStop(1, '#e8402c'); g.fillStyle = q; g.globalAlpha = .82; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(mx, my, mr * 1.02, 0, 7); g.clip(); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { const x = mx + i * mr * .5 + (j % 2) * mr * .25, y = my + mr * (.42 + j * .24); for (const [k, c] of [[1, '#1c2c5c'], [.74, '#e8ecff'], [.5, '#2c4a94']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y + mr * .12, mr * .28 * k, 3.1416, 0); g.fill(); } } g.restore(); g.globalAlpha = 1; this.tag(g, '連合', mx, my - mr * .15, mr * .66, .06, ['#ffffff', '#c8d4ff'], '#1c2c5c');
      g.fillStyle = '#4a4058'; g.fillRect(W - wx * .1, 0, H * .022, fy); g.fillStyle = '#6a5e7c'; g.fillRect(W - wx * .1 + 2, 0, 3, fy); for (const y of [.16, .47, .7]) { g.fillStyle = '#2e2638'; g.fillRect(W - wx * .1 - 4, H * y, H * .022 + 8, H * .02); } this.neon(g, '夜鳴き蕎麦', rx + wx * .09, H * .05, V * .05, '#38d8ff');
      // 奥の街。屋根の影と、電線、提灯、金網
      g.save(); g.beginPath(); g.rect(wx, 0, ww, fy); g.clip(); for (let x = wx - 6; x < wx + ww;) { const w = 16 + r() * 28, h = H * (.16 + r() * .24); g.fillStyle = '#0d0a20'; g.fillRect(x, fy - h, w, h); g.fillStyle = 'rgba(255,186,104,.6)'; for (let n = 0; n < 6; n++) if (r() < .55) g.fillRect(x + 3 + r() * (w - 8), fy - h + 6 + r() * (h * .6), 2.6, 3.6); x += w + 1; }
      g.strokeStyle = 'rgba(8,5,16,.9)'; g.lineWidth = 2; for (const [a, b, d] of [[.05, .12, .10], [.11, .06, .08], [.16, .19, .12]]) { g.beginPath(); g.moveTo(wx, H * a); g.quadraticCurveTo(W / 2, H * (Math.max(a, b) + d), wx + ww, H * b); g.stroke(); }
      for (let i = 0; i < 5; i++) { const k = (i + .5) / 5, x = wx + ww * k, y = H * (lerp(.16, .19, k) + .24 * k * (1 - k)), R = V * .021; g.save(); g.shadowColor = '#ff6a3c'; g.shadowBlur = 18; g.fillStyle = '#ff5a34'; g.beginPath(); g.ellipse(x, y + R * 1.4, R, R * 1.25, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#1a0a12'; g.fillRect(x - R * .5, y + R * .1, R, 3); g.fillRect(x - R * .5, y + R * 2.5, R, 3); }
      const f0 = fy - H * .23; g.strokeStyle = 'rgba(150,140,176,.42)'; g.lineWidth = 1.1; for (let x = -H * .3; x < ww; x += H * .026) { g.beginPath(); g.moveTo(wx + x, fy); g.lineTo(wx + x + H * .23, f0); g.moveTo(wx + x + H * .23, fy); g.lineTo(wx + x, f0); g.stroke(); } g.fillStyle = '#6a607e'; g.fillRect(wx, f0 - 3, ww, 4); for (const k of [.04, .5, .96]) g.fillRect(wx + ww * k - 2, f0 - H * .02, 4, H * .25); g.restore();
      // ぬれた地面。灯りの色が映る
      q = g.createLinearGradient(0, fy, 0, H); q.addColorStop(0, '#130c1c'); q.addColorStop(1, '#241a30'); g.fillStyle = q; g.fillRect(0, fy, W, H - fy); for (const [x, c, w] of [[wx * .93, '255,58,92', .05], [rx + wx * .09, '56,216,255', .05], [W / 2, '255,140,80', .16]]) { q = g.createLinearGradient(0, fy, 0, H); q.addColorStop(0, `rgba(${c},.42)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - W * w / 2, fy, W * w, H - fy); } g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 90; i++) g.fillRect(r() * W, fy + r() * (H - fy), 6 + r() * 26, 1); g.fillStyle = '#09050e'; g.fillRect(0, fy - 3, W, 5);
    });
  },
  // 赤いバンダナの柄の布
  cloth(T) {
    const o = T.cloth, c = document.createElement('canvas'), W = c.width = o.width, H = c.height = o.height, g = c.getContext('2d'), r = seeded(7); g.fillStyle = '#b8101e'; g.fillRect(0, 0, W, H); const drop = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); for (const [k, q] of [[1, '#fff4ea'], [.78, '#16080e'], [.56, '#fff4ea'], [.36, '#b8101e']]) { g.fillStyle = q; g.beginPath(); g.moveTo(-.15 * k, -.95 * k); g.bezierCurveTo(.75 * k, -.7 * k, .7 * k, .55 * k, 0, .55 * k); g.bezierCurveTo(-.62 * k, .55 * k, -.62 * k, -.3 * k, -.12 * k, -.32 * k); g.bezierCurveTo(.18 * k, -.45 * k, .1 * k, -.8 * k, -.15 * k, -.95 * k); g.fill(); } g.fillStyle = '#fff4ea'; for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283; g.beginPath(); g.arc(Math.cos(b) * .95, Math.sin(b) * .95 - .12, .055, 0, 7); g.fill(); } g.restore(); };
    const u = W * .135; for (let j = 0; j * u * 1.25 < H + u; j++) for (let i = 0; i < 6; i++) drop((i + (j % 2) * .5) * u * 1.5, j * u * 1.25, u * .40, (i + j) % 2 ? .5 : 3.5 + r() * .3); g.fillStyle = '#fff4ea'; for (let j = 0; j < H / u * 1.7; j++) for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i + .5 * (j % 2)) * u * .75, j * u * .625 + u * .31, u * .022, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'multiply'; g.drawImage(o, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(o, 0, 0); o.width = o.height = 0; return c;
  },
  // はじめに、手前のシャッターが上がる
  gate(g, W, H, k) { if (k <= 0) return; const h = H * 1.2 * k, s = H * .05; for (let y = h - s; y > -s; y -= s) { const q = g.createLinearGradient(0, y, 0, y + s); q.addColorStop(0, '#7a7290'); q.addColorStop(.45, '#4c4462'); q.addColorStop(1, '#221b34'); g.fillStyle = q; g.fillRect(-W * .1, y - H * .1, W * 1.2, s + .5); } g.fillStyle = '#ffc84a'; g.fillRect(-W * .1, h - H * .1, W * 1.2, 5); },
  knife(T) {
    const s = T.stage, q = T.t - T.at; if (s !== 'aim' && s !== 'snip') return; const g = T.x, H = T.H, W = T.W, L = H * .46, aim = s === 'aim', k = aim ? 1 - Math.pow(1 - clamp(q / .4, 0, 1), 3) : clamp(q / .16, 0, 1); g.save(); g.translate(aim ? lerp(W * 1.3, W * .5 + L * .95, k) : lerp(W * .5 + L * .95, -W * .5, k * k), H * .55 + (aim ? Math.sin(T.t * 5) * 3 : 0)); g.rotate(aim ? -.1 + .14 * (1 - k) : -.1); g.lineJoin = 'round'; g.strokeStyle = '#120a1e'; g.lineWidth = 3;
    let c = g.createLinearGradient(0, -L * .09, 0, L * .06); c.addColorStop(0, '#59627e'); c.addColorStop(.42, '#c9d2ea'); c.addColorStop(.6, '#ffffff'); c.addColorStop(1, '#8d98b8'); g.fillStyle = c; g.beginPath(); g.moveTo(0, -L * .065); g.lineTo(-L * .52, -L * .075); g.quadraticCurveTo(-L * .8, -L * .06, -L * .92, L * .03); g.quadraticCurveTo(-L * .6, L * .075, 0, L * .06); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(40,48,74,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-L * .05, -L * .025); g.lineTo(-L * .55, -L * .032); g.stroke();
    g.strokeStyle = '#120a1e'; g.lineWidth = 3; c = g.createLinearGradient(0, -L * .08, 0, L * .09); c.addColorStop(0, '#4a2a2c'); c.addColorStop(.4, '#8a1c26'); c.addColorStop(1, '#2a0c12'); g.fillStyle = c; g.beginPath(); g.moveTo(L * .06, -L * .075); g.lineTo(L * .66, -L * .06); g.quadraticCurveTo(L * .74, L * .02, L * .68, L * .10); g.quadraticCurveTo(L * .36, L * .06, L * .06, L * .075); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8a848'; for (const [x, w] of [[-.015, .085], [.60, .07]]) { g.beginPath(); g.rect(L * x, -L * .08, L * w, L * .165); g.fill(); g.stroke(); } for (const x of [.2, .34, .48]) { g.beginPath(); g.arc(L * x, L * .005, L * .016, 0, 7); g.fill(); } g.restore();
  },
};
{
  const T = Tailor, play = T.play, draw0 = T.draw0, plan = T.plan, ups = T.ups, sc = T.scissors;
  T.play = function (out, done) { this.alley = Market.tab === 'roji'; this.base = this.alley ? 5 : 0; const l = this.$('.tlload'); l.lastChild.textContent = this.alley ? '路地裏の灯りを待っています' : '針に糸を通しています'; return play.call(this, out, done); };
  T.draw0 = function () { draw0.call(this); if (!this.alley) return; this.room.width = this.room.height = 0; this.room = Roji.room(this); this.cloth = Roji.cloth(this); };
  // ★5より下は出ないので、色は★5から始める
  T.plan = function (b, r = Math.random) { return !this.alley ? plan.call(this, b, r) : b === 5 ? { L: [5, 5, 5], cut: [] } : r() < .3 ? { L: [5, 5, 6], cut: [] } : { L: [5, 5, 5], cut: [6] }; };
  T.ups = function (b, r = Math.random) { return Market.tab !== 'roji' ? ups.call(this, b, r) : b === 6 && r() < .85 ? [5] : null; };
  T.scissors = function () { return this.alley ? Roji.knife(this) : sc.call(this); };
}
