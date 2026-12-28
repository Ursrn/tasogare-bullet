// 極め打ち：買った「鉄火の誂え」を、お金で +1 から +99 まで鍛える。失敗はしない。威力は少しだけ上がり、10段ごとに斬光の色と、銃に入る刻印が変わる
// 段は Hunter.s.forge に { 銃の id: 段 }。画面は atelier.js の奥の棚の中に出す。支払いは手持ちから、足りない分は口座から
// cost: 次の1段の値段（base + step × いまの段）。+99 まで全部で約2,900万 G。gain: 1段ごとの威力と斬光の伸び（+99 で14.9%）
const KIWA = {
  max: 99, base: 50000, step: 5000, gain: .0015,
  // 10段ごとの [名前, 画面の色, 斬光の色, 火花の色, 銃の光る線]。最後は +99
  T: [
    ['素', '#c8bcd0'], ['藍', '#5a9cff', [.5, 1.6, 7], [1.6, 3.6, 7], 0x3a7cff], ['翠', '#4ae0a0', [.5, 5.6, 2.4], [2.4, 6.4, 3.4], 0x28e090], ['山吹', '#ffc83a', [6.4, 4, .5], [7, 5.4, 1.8], 0xffb818], ['緋', '#ff5a3c', [7, 1, .4], [7, 3, .9], 0xff3418], ['桜', '#ff9ac8', [6.4, 2.4, 4.4], [7, 4.4, 5.6], 0xff78b4],
    ['紫電', '#b478ff', [3.4, 1, 7], [5.4, 3, 7], 0x9a48ff], ['氷', '#a8f0ff', [2, 5.4, 7], [4.4, 6.6, 7], 0x8ae8ff], ['白銀', '#eef2fc', [5, 5.2, 6], [6.4, 6.4, 7], 0xe4ecff], ['黄金', '#ffdc6a', [7, 5, 1], [7, 6.2, 2.8], 0xffcc38], ['黄昏', '#ff8a5a', [7, 2.4, 1], [3.4, 1.4, 7], 0xff7a3a],
  ],
};
const Kiwa = {
  n(id) { return Hunter.s.forge?.[id] || 0; }, tier(n) { return n >= KIWA.max ? 10 : n / 10 | 0; }, T(id) { return KIWA.T[this.tier(this.n(id))]; },
  cost(n) { return KIWA.base + KIWA.step * n; },
  // いま払える額。口座にある分も使える
  purse() { return Hunter.s.money + (Bank.s.on ? Bank.s.bal : 0); },
  // 手持ちから先に払い、足りない分を口座から引く。k: 通帳での種類、t: 品の名前
  pay(n, k, t) { const s = Hunter.s, a = Math.min(n, s.money), b = n - a; if (!(n > 0) || b > (Bank.s.on ? Bank.s.bal : 0)) return false; s.money -= a; if (b) { Bank.s.bal -= b; Bank.log(k, b, t); } return true; },
  load(o) { const r = {}; for (const id of TEKKA.ids) { const n = o?.[id]; if (Number.isFinite(n) && n >= 1) r[id] = Math.min(KIWA.max, Math.floor(n)); } return r; },
  // ---- 鍛える ----
  busy: 0,
  hit() {
    const A = Atelier, id = A.id, n = this.n(id), c = this.cost(n); if (!A.here() || !A.own(id) || n >= KIWA.max || performance.now() < this.busy) return; if (this.purse() < c) { Sound.play('dry', { vol: .6 }); return A.say(`あと ${yen(c - this.purse())} 足りません。`); }
    if (!this.pay(c, 'kiwa', ITEM[id].name)) return; Hunter.s.forge[id] = n + 1; Life.stat('kiwa'); Hunter.save(); const up = this.tier(n + 1) !== this.tier(n), T = KIWA.T[this.tier(n + 1)]; this.busy = performance.now() + (up ? 900 : 240);
    if (up) { this.fresh(id); Slash.play('kiriUp', .8); Sound.play('grand', { vol: .7, delay: .12 }); } else Sound.play('stone', { vol: .7, rate: 1.5 + Math.random() * .2 }); Sound.play('bolt', { vol: .7, rate: .7 });
    A.sure = false; A.say(up ? `刃の色が「${T[0]}」に変わった。` : ''); this.fx(up);
  },
  // 形が変わったので、絵と立体を作り直す
  fresh(id) { for (const k in Thumb.img) if (k === id || k.startsWith(id + '~') || k.startsWith(id + '^')) delete Thumb.img[k]; Spin.stop(); },
  fx(up) {
    if (!G.opt.fxs) return; const b = $('fgbox').querySelector('.fgst'); if (!b) return; const e = document.createElement('div'); e.className = 'kwfx' + (up ? ' up' : ''); e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<b></b>' + Array.from({ length: up ? 26 : 12 }, () => { const a = Math.random() * 6.283, l = (up ? 90 : 50) + Math.random() * 90; return `<i style="--x:${(Math.cos(a) * l * 1.6).toFixed(0)}px;--y:${(Math.sin(a) * l - 20).toFixed(0)}px;--d:${(.35 + Math.random() * .4).toFixed(2)}s"></i>`; }).join(''); b.append(e); setTimeout(() => e.remove(), 1000);
  },
  // ---- 奥の棚の画面。持っている銃では、買う条件の代わりに出す ----
  panel(it, w) {
    const n = this.n(it.id), t = this.tier(n), T = KIWA.T, end = n >= KIWA.max, c = this.cost(n), x = 1 + KIWA.gain * n, y = x + KIWA.gain, no = this.purse() < c, nx = t < 10 && (t === 9 ? KIWA.max : (t + 1) * 10), d = v => (v * x).toFixed(1), row = (s, v) => `<p><span>${s}</span><b class="num">${d(v)}</b>${end ? '' : `<em class="num">→ ${(v * y).toFixed(1)}</em>`}</p>`;
    return [`<div class="kw" style="--k:${T[t][1]}"><p class="kwh"><strong class="num">+${n}</strong><span>極め打ち<small>${end ? '打ち止め。これより先はない。' : `次の色「${T[t + 1][0]}」まで、あと${nx - n}段`}</small></span></p><ol class="kwt">${T.map((q, i) => `<li class="${i < t ? 'ok' : i === t ? 'on' : ''}" style="--k:${q[1]}"><i></i><small>${i === 10 ? 99 : i * 10}</small></li>`).join('')}</ol><div class="kwd">${row('威力', w.dmg)}${row('斬光', w.slash.dmg)}</div></div>`,
      end ? '<button disabled>+99　打ち止め</button>' : `<button class="go ${no ? 'poor' : ''}" data-fgt="kiwa"><span>+${n + 1} へ鍛える<small>${no ? `あと ${yen(c - this.purse())}` : Hunter.s.money < c ? `手持ちで足りない ${yen(c - Hunter.s.money)}は口座から` : '失敗はしない'}</small></span><span class="num">${yen(c)}</span></button>`];
  },
};
Object.assign(BKIND, { kiwa: '極め打ち', auc: '闇オークション' });
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Hunter, 'fresh', g => ({ ...g(), forge: {} })); wrap(Hunter, 'read', function (g, o) { g(o); this.s.forge = Kiwa.load(o.forge); });
  // 性能。店の見本と認定試験（bare）には乗せない
  wrap(Hunter, 'weapon', (g, it, lv, bare) => {
    const w = g(it, lv, bare), n = it.made && !bare ? Kiwa.n(it.id) : 0; if (!n) return w; const x = 1 + KIWA.gain * n, T = KIWA.T[Kiwa.tier(n)]; w.dmg *= x; w.slash = { ...w.slash, dmg: Math.round(w.slash.dmg * x) }; w.name = `${it.name} +${n}`; if (T[2]) w.arm = { ...w.arm, c: T[2], c2: T[3] }; return w;
  });
  // 見た目。段の色で光る線を染め、金の銘板の下に、10段ごとに1つの刻印を並べる
  wrap(Parts, 'key', (g, it) => { const k = g(it), t = it.made ? Kiwa.tier(Kiwa.n(it.id)) : 0; return t ? `${k}^${t}` : k; });
  { const g = buildGun; buildGun = (slot, it, fit) => { Kiwa.own = !!fit; try { return g(slot, it, fit); } finally { Kiwa.own = false; } }; } // 店の見本や友達の銃（部品なしで作る銃）には、刻印を入れない
  wrap(Star, 'dress', (g, m, it) => { const t = it.made && Kiwa.own ? Kiwa.tier(Kiwa.n(it.id)) : 0; if (!t) return g(m, it); Forge.mark = t; try { return g(m, { ...it, opt: { ...it.opt, glow: KIWA.T[t][4] } }); } finally { Forge.mark = 0; } });
  wrap(Forge, 'plate', (g, b, x, y, z, l, h, c) => { g(b, x, y, z, l, h, c); const n = Forge.mark; if (!n) return; const p = Math.min(.011, l / n), q = p * .3; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const Z = z + (n - 1) * p / 2 - i * p, Y = y - h / 2 - .0085; b.add('metal', Box(.0022, .0105, p * .82), xf(s * (x + .0004), Y, Z), 0x120e16); b.add('glow', Box(.0012, .0062, q * .62), xf(s * (x + .0019), Y, Z, .5), c); b.add('glow', Box(.0012, .0022, q * 1.7), xf(s * (x + .0019), Y + (i % 2 ? .002 : -.002), Z), c); } });
  wrap(Atelier, 'click', (g, e) => e.target.closest('[data-fgt=kiwa]') ? Kiwa.hit() : g(e));
}
FEATS.push({ id: 'kw10', g: 'town', r: 2, name: '刃に色を差す人', text: '鉄火の誂えを1丁、+10まで極め打ちする', f: () => Math.max(0, ...Object.values(Hunter.s.forge || {})), n: 10 }, { id: 'kw50', g: 'town', r: 3, name: '紅い炉の番人', text: '鉄火の誂えを1丁、+50まで極め打ちする', f: () => Math.max(0, ...Object.values(Hunter.s.forge || {})), n: 50 }, { id: 'kw99', g: 'town', r: 4, name: '打ち止めの先', text: '鉄火の誂えを1丁、+99まで極め打ちする', f: () => Math.max(0, ...Object.values(Hunter.s.forge || {})), n: 99 });
