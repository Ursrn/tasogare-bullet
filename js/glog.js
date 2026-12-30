// ガチャの時短と記録：演出の見かた（全部、★5から、結果だけ）、引いた履歴、同じ品を引いた回数
// 抽選と確率には触れない。各ガチャが結果を決めたあとに GLog.add で書きとめるだけ
const GPOOL = { pick: '週替わり', day: '日替わり', lim: '限定装備', std: '常設', skup: 'スキン週替わり', sklim: '期間限定スキン', skin: '仕立屋の夜', dos: 'BLACK DOSSIER', bike: '車両調達', real: 'REAL MACHINE' };
const GLog = {
  MAX: 100, SHOW: [['全部見る', '最初から最後まで見ます'], ['★5から', '★5と★6の登場だけ見ます'], ['結果だけ', '演出なしで、すぐに結果が出ます']], KIND: { '': 'すべて', gear: '武器と装備', skin: 'スキン', bike: 'バイク' }, tab: 'log', kind: '',
  // ---- 演出の見かた。0 全部、1 ★5から、2 結果だけ。画面の演出を切っている人は、いつも結果だけ ----
  get skip() { const n = G.opt.gskip; return n === 1 || n === 2 ? n : 0; },
  get mode() { return G.opt.fxs ? this.skip : 2; },
  bar() {
    const T = Market.tab, e = $('gset'); e.innerHTML = `${T === 'frag' ? '' : `<div role="group" aria-label="ガチャの演出"><span>演出</span>${this.SHOW.map(([n], i) => `<button data-sk="${i}" aria-pressed="${i === this.skip}">${n}</button>`).join('')}</div><p role="status">${G.opt.fxs ? this.SHOW[this.skip][1] : '設定の「集中線と決めの一瞬」がオフなので、演出は出ません'}</p>`}<button data-gl>引いた履歴とかぶり数</button>`;
  },
  // ---- 記録。s.glog: [時刻, ガチャ, [品…], 初入手のしるし（ビット）] を新しい順に、s.got: 品ごとの引いた回数 ----
  kindOf(id) { const k = ITEM[id].slot; return k === 'skin' || k === 'bike' ? k : 'gear'; },
  add(pool, out) { const s = Hunter.s; s.glog.unshift([Clock.now(), pool, out.map(r => r.it.id), out.reduce((a, r, i) => a | (r.isNew ? 1 << i : 0), 0)]); s.glog.length = Math.min(s.glog.length, this.MAX); for (const r of out) s.got[r.it.id] = (s.got[r.it.id] || 0) + 1; },
  // 保存データを読む。記録のない前の版のデータなら、残っているもの（強化の段階、持っているスキン、バイクの履歴）から最少の回数を数える
  load(o, s) {
    const n = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; s.glog = []; s.got = {};
    if (Array.isArray(o.glog)) { for (const q of o.glog.slice(0, this.MAX)) if (Array.isArray(q) && Object.hasOwn(GPOOL, q[1]) && Array.isArray(q[2]) && q[2].length && q[2].length <= 10 && q[2].every(i => Object.hasOwn(ITEM, i))) s.glog.push([n(q[0]), q[1], [...q[2]], n(q[3])]); for (const k in o.got || {}) if (Object.hasOwn(ITEM, k) && n(o.got[k])) s.got[k] = n(o.got[k]); return; }
    for (const k in s.owned) if (ITEM[k].star >= 3 && !ITEM[k].made && !ITEM[k].tek && !ITEM[k].auc) s.got[k] = s.owned[k]; for (const k in s.skins) if (ITEM[k].star && !ITEM[k].shop && !ITEM[k].dyed) s.got[k] = 1;
    const L = s.life.blog || []; for (const [id] of L) if (ITEM[id].star) s.got[id] = (s.got[id] || 0) + 1; for (const k in s.life.bikes) if (ITEM[k]?.star && !s.got[k]) s.got[k] = 1;
    for (const [id, t, isNew] of L) { let g = s.glog[s.glog.length - 1]; if (!g || g[0] !== t || g[2].length > 9) s.glog.push(g = [t, 'bike', [], 0]); g[2].unshift(id); g[3] = g[3] << 1 | (isNew ? 1 : 0); }
  },
  // ---- 画面 ----
  open(kind = '') { this.kind = kind; this.tab = 'log'; $('glog').hidden = false; this.draw(); Sound.ui('uiTap'); },
  close() { $('glog').hidden = true; document.activeElement?.blur?.(); Sound.ui('uiBack'); },
  draw() {
    const s = Hunter.s, ok = id => !this.kind || this.kindOf(id) === this.kind, L = Object.keys(s.got).filter(ok), sum = f => L.reduce((a, k) => a + f(k), 0), at = n => sum(k => ITEM[k].star === n ? s.got[k] : 0), num = n => n.toLocaleString(), e = $('glog'), all = sum(k => s.got[k]);
    e.querySelectorAll('[data-gt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gt === this.tab)); e.querySelectorAll('[data-gk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gk === this.kind));
    $('glsum').innerHTML = [['引いた数', all], ['★6', at(6)], ['★5', at(5)], ['かぶり', all - L.length]].map(([t, n]) => `<span>${t}<b class="num">${num(n)}</b></span>`).join('');
    const none = '<p class="none">まだ引いていません。</p>', B = $('glbody'); B.className = this.tab; B.scrollTop = 0; B.innerHTML = (this.tab === 'log' ? this.logs(s.glog.filter(q => ok(q[2][0]))) : this.dups(L)) || none;
    $('glnote').textContent = this.tab === 'log' ? `新しい順に、${this.MAX}回ぶんまで残ります。10回まとめて引いたら1回ぶんです。` : 'この一覧ができる前の分は、残っていた強化の段階や持ち物から数えた、最少の数です。';
  },
  logs(L) { const z = n => String(n).padStart(2, '0'); return L.map(([t, p, I, w]) => { const d = new Date(t); return `<section><h3>${GPOOL[p]}<small>${I.length > 1 ? `${I.length}回まとめて` : '1回'}</small><time class="num">${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${z(d.getMinutes())}</time></h3><ul>${I.map((id, i) => `<li class="s${ITEM[id].star}"><i>★${ITEM[id].star}</i><b>${ITEM[id].name}</b>${w >> i & 1 ? '<em>初</em>' : ''}</li>`).join('')}</ul></section>`; }).join(''); },
  dups(L) { const g = Hunter.s.got; return [6, 5, 4, 3].map(n => { const q = L.filter(k => ITEM[k].star === n).sort((a, b) => g[b] - g[a]); return q.length ? `<section><h3>${stars(n)}<small>${q.length}種類</small></h3><ul>${q.map(k => `<li class="s${n}"><b>${ITEM[k].name}</b><span>${g[k] > 1 ? `かぶり <b class="num">${g[k] - 1}</b>` : 'かぶりなし'}</span></li>`).join('')}</ul></section>` : ''; }).join(''); },
  init() {
    const b = (k, v, t) => `<button data-${k}="${v}">${t}</button>`, e = Object.assign(document.createElement('div'), { id: 'glog', className: 'panel', hidden: true, innerHTML: `<header><h2>ガチャの記録</h2><nav>${b('gt', 'log', '引いた履歴')}${b('gt', 'dup', 'かぶり数')}</nav><button id="glx">閉じる</button></header><div id="gltop"><nav>${Object.entries(this.KIND).map(([k, t]) => b('gk', k, t)).join('')}</nav><p id="glsum"></p></div><div id="glbody"></div><p id="glnote"></p>` }); e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'ガチャの記録'); $('bk').after(e);
    e.onclick = q => { const c = q.target.closest('button'); if (!c) return; if (c.id === 'glx') return this.close(); const d = c.dataset; if (d.gt) this.tab = d.gt; else this.kind = d.gk; Sound.ui('uiTab'); this.draw(); };
    $('gset').onclick = q => { const c = q.target.closest('button'); if (!c) return; if (c.dataset.sk === undefined) return this.open(Market.tab === 'frag' ? '' : ['bike', 'real'].includes(Market.tab) ? 'bike' : Market.tab === 'dos' || SkLim.is(Market.tab) ? 'skin' : 'gear'); G.opt.gskip = +c.dataset.sk; G.save(); Sound.ui('uiTab'); this.bar(); };
    addEventListener('keydown', q => { if (e.hidden || q.code !== 'Escape') return; q.stopImmediatePropagation(); this.close(); }, true);
  },
};
