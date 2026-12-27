// ボタンの配置：画面のボタンを1つずつ、好きな場所と大きさに変える。端末ごとに覚える（セーブの控えには入れない）
// 元の場所からのずれ（x, y）と大きさ（s）だけを持ち、スタイルの1枚にまとめて当てる。横向きと縦向きは別々に覚える
const PADS = {
  // 置きかえる場面：[名前, その場面だけで出るボタン]
  fight: ['戦い', ['bf', 'bl', 'ba', 'bj', 'bd', 'bc', 'br', 'bs', 'bn', 'bh', 'bq', 'bv', 'act', 'bm', 'bp']],
  town: ['街', ['bj', 'bd', 'act', 'bb', 'bm', 'bp', 'bc']], ride: ['運転', ['dg', 'dk', 'dd', 'act', 'fm', 'bm', 'bp']],
};
const PADN = { bf: '撃つ', bl: '撃つ（左）', ba: '狙う', bj: 'ジャンプ', bd: '回避', bc: 'しゃがむ', br: 'リロード', bs: '武器の切替', bn: 'グレネード', bh: '回復', bq: '相棒の技', bv: 'ナイフ', act: '話す・調べる', bm: '地図', bp: 'LINK≡', bb: 'バイク', dg: 'アクセル', dk: 'ブレーキ', dd: 'ドリフト', fm: 'ラジオ' };
const Pad = {
  KEY: 'tsg.pad', s: null, tab: 'fight', sel: null, was: null, MIN: .6, MAX: 1.7,
  // act は場面ごとに元の場所が違うので、別々に覚える
  key(id, tab = this.tab) { return id === 'act' ? 'act_' + tab : id; },
  SEL: { act_fight: '.touch:not(.safe):not(.driving) #act', act_town: '.touch.safe:not(.driving) #act', act_ride: '.touch.driving #act', br: '.touch :is(#br,#arm)' },
  get way() { return document.body.classList.contains('tall') ? 't' : 'w'; },
  load() { const o = { w: {}, t: {} }; try { const r = JSON.parse(localStorage.getItem(this.KEY) || '{}'); for (const k of ['w', 't']) { const n = v => Number.isFinite(v); for (const id in r[k]?.b || {}) { const q = r[k].b[id]; if ((PADN[id] || this.SEL[id]) && q && n(q.x) && n(q.y) && n(q.s)) (o[k].b ||= {})[id] = { x: q.x, y: q.y, s: clamp(q.s, this.MIN, this.MAX) }; } if (o[k].b && n(r[k].W) && n(r[k].H)) Object.assign(o[k], { W: r[k].W, H: r[k].H }); } } catch (e) {} return o; },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.s)); } catch (e) {} },
  get L() { return this.s[this.way].b ||= {}; },
  init() {
    this.s = this.load(); this.css = document.createElement('style'); document.head.append(this.css); $('padopen').onclick = () => this.open(); $('padbar').onclick = e => { const b = e.target.closest('button')?.dataset; if (!b) return; if (b.t) { this.tab = b.t; this.sel = null; Sound.ui('uiTab'); this.show(); } if (b.a === 'one' && this.sel) { delete this.L[this.key(this.sel)]; this.put(); } if (b.a === 'all') this.reset(); if (b.a === 'flip') $('padset').classList.toggle('low'); if (b.a === 'undo') { this.s = JSON.parse(this.old); this.old = ''; this.put(); } if (b.a === 'done') this.close(); };
    $('padsize').oninput = e => { if (this.sel) { this.q(this.sel).s = +e.target.value; this.put(1); } }; const P = $('padset'); let d = null;
    P.onpointerdown = e => { if (e.target.closest('#padbar')) return; const b = e.target.closest('[data-p]'); this.sel = b?.dataset.p || null; if (b) { const p = G.pt(e), q = this.q(this.sel); d = { id: e.pointerId, x: p.x, y: p.y, ox: q.x, oy: q.y }; try { P.setPointerCapture(e.pointerId); } catch (x) {} P.classList.add('drag'); Sound.ui('uiTap'); } this.draw(); };
    P.onpointermove = e => { if (!d || e.pointerId !== d.id) return; const p = G.pt(e), q = this.q(this.sel); q.x = Math.round(d.ox + p.x - d.x); q.y = Math.round(d.oy + p.y - d.y); this.put(1); }; P.onpointerup = P.onpointercancel = e => { if (d?.id !== e.pointerId) return; d = null; P.classList.remove('drag'); this.put(); };
    this.apply();
  },
  q(id) { return this.L[this.key(id)] ||= { x: 0, y: 0, s: 1 }; },
  // いまの画面の大きさに合わせて当てる。覚えたときと画面の大きさが違えば、ずれも同じ割合で縮める
  apply() {
    if (!this.css) return; const S = this.s[this.way], kx = S.W ? G.W / S.W : 1, ky = S.H ? G.H / S.H : 1, w = this.way === 't' ? '.tall' : ':not(.tall)'; let t = ''; for (const id in S.b || {}) { const q = S.b[id]; if (!q.x && !q.y && q.s === 1) continue; const sel = this.SEL[id] || `.touch #${id}`; t += `body${w}${sel.replace('.touch', '.touch')}{transform:translate(${(q.x * kx).toFixed(1)}px,${(q.y * ky).toFixed(1)}px) scale(${q.s});transform-origin:${id === 'br' ? '100% 100%' : '50% 50%'}}\n`; } if (t !== this.t) this.css.textContent = this.t = t;
  },
  // ---- 置きかえる画面。ゲームの表示をそのまま出し、上に透明な板を重ねて動かす ----
  open() { if (!G.touch) return; this.old = JSON.stringify(this.s); this.from = Link.is(G.state) ? 'settings' : G.state; this.held = [...document.body.classList]; $('opts').hidden = true; G.go('pad'); document.body.dataset.s = 'play'; document.body.classList.add('padding'); this.hid = []; for (const id in PADN) if ($(id).hidden) { this.hid.push(id); $(id).hidden = false; } this.act = [$('act').innerHTML, $('act').className]; const g = Roam.on ? G.rider ? 'ride' : G.safe ? 'town' : 'fight' : 'fight'; this.tab = g; this.sel = null; this.show(); },
  show() { const B = document.body.classList, r = this.tab === 'ride'; B.toggle('safe', this.tab !== 'fight'); B.toggle('driving', r); B.toggle('riding', r); B.add('roam'); const a = $('act'); a.className = ''; a.innerHTML = `<span>${this.tab === 'town' ? '人の名前' : '場所の名前'}</span><b><svg viewBox="0 0 24 24"><path d="${Roam.ACT.talk}"/></svg></b>`; if (r) FM.draw?.(); this.S0(); this.draw(); },
  S0() { const S = this.s[this.way], k = S.W && S.W !== G.W ? G.W / S.W : 1, m = S.H && S.H !== G.H ? G.H / S.H : 1; if (k !== 1 || m !== 1) for (const id in S.b || {}) { S.b[id].x *= k; S.b[id].y *= m; } S.W = G.W; S.H = G.H; },
  // 画面の外へ出たら、ふちまで戻す
  box(id) { const r = $(id).getBoundingClientRect(); return G.rot ? { x: r.top, y: innerWidth - r.right, w: r.height, h: r.width } : { x: r.left, y: r.top, w: r.width, h: r.height }; },
  put(live) { this.apply(); const id = this.sel; if (id) { const r = this.box(id), q = this.L[this.key(id)]; if (q && r.w) { const dx = clamp(r.x, 2, Math.max(2, G.W - r.w - 2)) - r.x, dy = clamp(r.y, 2, Math.max(2, G.H - r.h - 2)) - r.y; if (dx || dy) { q.x += dx; q.y += dy; this.apply(); } } } this.draw(live); },
  reset() { this.s[this.way] = { W: G.W, H: G.H }; this.sel = null; this.put(); },
  draw() {
    const L = PADS[this.tab][1].map(id => [id, this.box(id)]).filter(q => q[1].w > 4), hit = (a, b) => a.x < b.x + b.w - 8 && b.x < a.x + a.w - 8 && a.y < b.y + b.h - 8 && b.y < a.y + a.h - 8, s = this.sel, q = s && (this.L[this.key(s)] || { x: 0, y: 0, s: 1 });
    $('padmap').innerHTML = L.map(([id, r]) => { const on = id === s, bad = L.some(o => o[0] !== id && hit(o[1], r)); return `<i data-p="${id}" class="${on ? 'on' : ''} ${bad ? 'bad' : ''}" style="left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px">${on ? `<b>${PADN[id]}</b>` : ''}</i>`; }).join('');
    for (const b of $('padbar').querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', b.dataset.t === this.tab); $('padnote').textContent = s ? `${PADN[s]}　${Math.round(q.s * 100)}%` : 'ボタンを指で動かせます。赤い枠は、ほかと重なっています'; $('padsize').disabled = !s; $('padsize').value = q ? q.s : 1; $('padone').disabled = !s || !this.L[this.key(s)]; $('padundo').disabled = !this.old || this.old === JSON.stringify(this.s);
  },
  close() { for (const id in this.L) { const q = this.L[id]; if (!q.x && !q.y && q.s === 1) delete this.L[id]; } this.save(); const B = document.body; B.classList.remove('padding'); for (const k of ['safe', 'driving', 'riding', 'roam']) B.classList.toggle(k, this.held.includes(k)); for (const id of this.hid) $(id).hidden = true; $('act').innerHTML = this.act[0]; $('act').className = this.act[1]; this.apply(); G.go(this.from); $('opts').hidden = this.from === 'play'; Sound.ui('uiBack'); },
};
