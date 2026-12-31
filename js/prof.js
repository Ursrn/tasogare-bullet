// フレンドのプロフィール：会話の上の名札を押すと開く。マイページの中身に、立ち姿、装備中の武器、愛車、実績を足して見せる
// 記録（pf）はフレンドとの合図にだけ添える。名札（card）は掲示板にも載るので、そちらには入れない。所持金と預金は送らない
// 届いた記録は端末に残すので、相手が閉じている間も、最後に届いた分を見られる
const PFBIG = 1e12, PFBIO = 50; // PFBIO: 自己紹介の文字数
const Prof = {
  c: null, T: 0,
  num(v, a = 0, b = PFBIG) { return Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a; },

  // ---- 送る ----
  mine() {
    const s = Hunter.s, L = Life.s, lv = Life.level(), a = Life.need(lv), b = Life.need(lv + 1), n = k => this.num(Life.n(k)), F = FEATS.filter(f => Feat.ok(f)).sort((p, q) => (q.r || 1) - (p.r || 1)), B = Bike.id;
    return { w: Card.s.p || '', x: this.num((L.xp - a) / (b - a) * 100, 0, 100), t: s.total, m: Object.keys(s.cleared).length, j: n('jobs'), k: n('kills'), h: n('heads'), q: n('talk'), d: L.day, f: [1, 2, 3, 4].map(r => F.filter(f => (f.r || 1) === r).length), i: F.slice(0, 6).map(f => f.id), g: GUNS.map(k => { const id = s.equip[k], f = L.parts.fit[id] || {}; return [id, s.owned[id] || 1, f.scope || '', f.muzzle || '', f.ammo || '']; }), b: B, bc: Tune.of(B) };
  },

  // ---- 受けとる。どんな中身でも安全に表示できる形だけを残す ----
  read(o) {
    if (!o || typeof o !== 'object') return null; const A = v => Array.isArray(v) ? v : [], n = (k, a, b) => this.num(o[k], a, b), r = { w: Card.text(o.w, PFBIO), x: n('x', 0, 100), d: n('d', 1) }; for (const k of ['t', 'm', 'j', 'k', 'h', 'q']) r[k] = n(k);
    r.f = [0, 1, 2, 3].map(i => this.num(A(o.f)[i], 0, 9999)); r.i = [...new Set(A(o.i).slice(0, 6))].filter(id => FEATS.some(f => f.id === id));
    r.g = A(o.g).slice(0, GUNS.length).filter(g => Array.isArray(g) && own(ITEM, g[0]) && isGun(ITEM[g[0]])).map(g => [g[0], this.num(g[1], 1, PULL.maxLv), ...['scope', 'muzzle', 'ammo'].map((c, i) => own(PARTS[c], g[i + 2]) && !Parts.no(c, g[i + 2], ITEM[g[0]]) ? g[i + 2] : '')]);
    r.b = own(ITEM, o.b) && ITEM[o.b].slot === 'bike' ? o.b : ''; r.bc = r.b ? Tune.ok(o.bc) : ''; return r;
  },
  kept(f) { const p = this.read(f.pf); return p ? { pf: p, pa: this.num(f.pa) } : {}; },
  // 合図が届いたとき。前の版の相手からは届かないので、残してある分をそのまま使う
  got(f, d) { const p = this.read(d.pf); if (p) { f.pf = p; f.pa = Date.now(); } },

  // ---- 画面 ----
  // 開いたときに、相手へ合図の返事を頼んで、いまの記録に替える
  open(c) { const f = Pals.of(c), l = this.L(c); if (!f) return; this.c = c; $('pfbox')._h = null; if (l?.user) netSend(l.hi, { ...Pals.pres(l), q: 1 }, l.user); G.go('prof'); this.draw(); $('pfbox').scrollTop = 0; },
  L(c) { return Pals.L.get(c); },
  when(a) { const d = new Date(a), q = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}月${d.getDate()}日 ${q(d.getHours())}:${q(d.getMinutes())}`; },
  gun([id, lv, scope, muzzle, ammo], i) {
    const it = ITEM[id], P = Object.entries({ scope, muzzle, ammo }).filter(([, k]) => k).map(([c, k]) => PARTS[c][k].name);
    return `<li class="s${it.star}"><img data-pg="${i}" alt=""><div><b>${it.name}</b><small>${stars(it.star)}${lv > 1 ? `　<span class="num">Lv.${lv}</span>` : ''}</small>${P.length ? `<small>${P.join('、')}</small>` : ''}</div></li>`;
  },
  html(f) {
    const c = Pals.card(f), p = f.pf, k = ITEM[c.k], on = Pals.online(f.c), n = v => v.toLocaleString(), dl = L => `<dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl>`, b = p?.b && ITEM[p.b], sum = p ? p.f.reduce((a, q) => a + q, 0) : 0;
    return `<figure>${Skin.lazy(k)}<figcaption>${k.star ? `<small>${stars(k.star)}</small>` : ''}<b>${k.name}</b></figcaption></figure>
      <section><div class="pfc pfn">${Card.view(c)}</div><p class="pfs"><em class="pon ${on ? 'on' : ''}">${on ? 'オンライン' : Pals.off(this.L(f.c)?.seat)}</em>${RANKS[c.r][1]}${p ? `　黄昏市 ${n(p.d)}日目` : ''}</p>${p?.w ? `<p class="pfw">${p.w}</p>` : ''}
        <div class="lv"><b class="num">Lv.${c.l}</b><div><span style="width:${p ? p.x : 0}%"></span></div><small>評判${c.h ? `　殿堂入り ★${c.h}` : ''}</small></div>
        ${dl([...(p ? [['通算の賞金', yen(p.t)], ['達成した依頼', `${p.m}/10`], ['街の仕事', n(p.j) + '件'], ['倒した敵', n(p.k) + '人'], ['ヘッドショット', n(p.h)], ['話した回数', n(p.q)]] : []), ['無限の塔', c.w ? `${c.w}階` : '–'], ['塔（ひとり）', c.o ? `${c.o}階` : '–']])}
        ${p ? (on ? '' : `<p class="pfa">${this.when(f.pa)} に届いた記録</p>`) : '<p class="pfa">自己紹介や武器、愛車、実績は、相手が最新版のゲームを開いてつながると届きます。</p>'}</section>
      ${p ? `<section><h3>装備中の武器</h3><ul class="pfg">${p.g.map((g, i) => this.gun(g, i)).join('')}</ul>${b ? `<h3>愛車</h3><div class="pfb s${b.star || 0}"><img data-pb alt=""><div><b>${b.name}</b><small>${stars(b.star)}${p.bc ? '　改造車' : ''}</small></div></div>` : ''}
        <h3>実績<span class="num">${sum}/${Math.max(sum, FEATS.length)}</span></h3><p class="pfr">${[3, 2, 1, 0].map(i => `<span class="cnm"><small class="tg tg${i + 1}">${FEATR[i + 1]}</small><b class="num">${p.f[i]}</b></span>`).join('')}</p>${p.i.length ? `<div class="pft cnm">${p.i.map(id => Feat.chip({ t: id })).join('')}</div>` : ''}</section>` : ''}`;
  },
  draw() {
    if (G.state !== 'prof') return; const f = Pals.of(this.c), E = $('pfbox'); if (!f) return void Link.back(); const h = this.html(f), k = h.replace(/<figure>.*?<\/figure>/s, Pals.card(f).k) + JSON.stringify(f.pf || 0); if (E._h === k) return; E._h = k; const y = E.scrollTop; E.innerHTML = h; E.scrollTop = y; this.fill();
  },
  // 銃と車の絵は、画面を出してから1枚ずつ描く。相手の改造のとおりに描く
  fill() {
    clearTimeout(this.T); this.T = setTimeout(() => {
      const p = Pals.of(this.c)?.pf, e = G.state === 'prof' && p && $('pfbox').querySelector('[data-pg],[data-pb]'); if (!e) return; if (Link.busy) return this.fill();
      try { if (e.dataset.pg) { const [id, , scope, muzzle, ammo] = p.g[e.dataset.pg]; e.src = Parts.as(id, { scope: scope || null, muzzle: muzzle || null, ammo: ammo || null, tune: null }, () => Thumb.gun(ITEM[id])); } else e.src = Car.icon(p.b, p.bc); } catch (x) { console.warn('プロフィールの絵', x); }
      e.removeAttribute('data-pg'); e.removeAttribute('data-pb'); this.fill();
    }, Gfx.lite ? 220 : 40);
  },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  // 端末の「メッセージ」の中の1画面として扱う。戻ると会話に戻る
  LAPP.prof = 'messages'; wrap(Pals, 'draw', g => { g(); Prof.draw(); });
  // ---- 自己紹介。Card.s.p に持ち、マイページで書く。Card.read は通さないので、掲示板やグループの名札には入らない ----
  const bio = v => Card.text(v, PFBIO), put = v => { if (Card.s.p === v) return; Card.s.p = v; Hunter.save(); const e = $('mybio'); e.textContent = v; e.hidden = !v; clearTimeout(Prof.st); Prof.st = setTimeout(() => Net.changed(), 800); };
  wrap(Card, 'fresh', g => ({ ...g(), p: '' })); wrap(Card, 'load', (g, o) => ({ ...g(o), p: bio(o?.p) }));
  wrap(Card, 'head', g => { const p = Card.s.p || ''; return `${g()}<p id="mybio" class="pfw" ${p ? '' : 'hidden'}>${p}</p>`; });
  wrap(Card, 'form', g => g().replace('<h4>アイコン</h4>', () => `<label for="cbio">自己紹介<span>${PFBIO}文字まで。フレンドだけが見られます</span></label><input id="cbio" type="text" autocomplete="off" enterkeyhint="done" placeholder="好きな武器や、よく遊ぶ時間など" value="${Card.s.p || ''}"><h4>アイコン</h4>`));
  wrap(Card, 'init', g => {
    g(); const E = $('pbox'), is = e => e.target.id === 'cbio'; E.addEventListener('input', e => { if (is(e) && !e.isComposing) put(bio(e.target.value)); });
    for (const t of ['compositionend', 'focusout']) E.addEventListener(t, e => { if (!is(e)) return; put(bio(e.target.value)); if (t === 'focusout') e.target.value = Card.s.p; });
    E.addEventListener('keydown', e => { if (is(e) && e.key === 'Enter' && !e.isComposing) e.target.blur(); });
  });
  // 戻るときは、ほかに新着があっても、見ていた相手の会話に戻る
  wrap(Mail, 'open', (g, k) => G.state === 'prof' && Link.popping ? Pals.show('fr_' + Prof.c) : g(k));
  // 知らせを押して会話へ移ったときは、戻る先に会話が2つ重ならないようにする
  wrap(Link, 'went', (g, was, s) => { g(was, s); if (was === 'prof' && s === 'messages' && !Link.popping) Link.stack = Link.stack.slice(0, -2); });
}
