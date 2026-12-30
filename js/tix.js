// ガチャチケット：1枚で、そのガチャを1回引ける。枚数は Hunter.s.tix
// 種類を足すときは TIX に足す。tabs: 使えるガチャの札（Market.tab）、s: 券面の字、c: 券の色、cost: 1回の値段
const TIX = [
  { id: 'std', name: '常設チケット', s: '常設', tabs: ['std'], c: '#ffc94a', cost: () => PULL.one }, { id: 'day', name: '日替わりチケット', s: '日替', tabs: ['day'], c: '#ff9a5a', cost: () => PULL.one },
  { id: 'pick', name: '週替わりチケット', s: '週替', tabs: ['pick'], c: '#7fc8ff', cost: () => PULL.one }, { id: 'lim', name: '限定装備チケット', s: '限定', tabs: ['lim'], c: '#b9a2ff', cost: () => PULL.lim.one },
  { id: 'skin', name: 'スキンチケット', s: '衣装', tabs: ['skin', 'skup', 'sklim'], c: '#ff9cc0', cost: () => SKINPULL.cost }, { id: 'dos', name: '極秘名簿チケット', s: '極秘', tabs: ['dos'], c: '#2b2730', k: '#f3e6cf', cost: () => DOSPULL.cost },
  { id: 'bike', name: 'バイクチケット', s: '車両', tabs: ['bike', 'real'], c: '#7fdccb', cost: () => BIKEPULL.cost },
];
const Tix = {
  on: null, sure: '', MAX: 9999,
  load(o) { const s = {}; for (const { id } of TIX) { const v = o?.[id]; s[id] = Number.isInteger(v) && v > 0 ? Math.min(v, this.MAX) : 0; } return s; },
  get s() { return Hunter.s.tix ||= this.load(); },
  for(tab) { return TIX.find(t => t.tabs.includes(tab)); },
  add(id, n = 1) { this.s[id] = Math.min(this.MAX, this.s[id] + n); },
  art(t) { return `<svg class="tix" viewBox="0 0 96 58" aria-hidden="true" style="--t:${t.c};--k:${t.k || '#2a1a24'}"><path d="M5 5h86v15a9 9 0 0 0 0 18v15H5V38a9 9 0 0 0 0-18z"/><path class="pf" d="M63 9v41"/><text x="38.500" y="37" class="a">${t.s}</text><text x="73" y="27" class="b">1</text><text x="73" y="41" class="c">回</text></svg>`; },
  // 全部そろっているガチャか。かぶりだけになるので、1度止めて確かめる
  full(T) { return T === 'bike' || T === 'real' ? !Bike.left(T).length : T === 'dos' ? !DOS.left().length : SkLim.is(T) && !Skin.left(T).length; },
  // 1回分の代金を立てかえて、いつもと同じように引く。結果が決まったとき（GLog.add）に1枚減る。引けずに戻ったら、立てかえを消す
  pull() {
    const T = Market.tab, t = this.for(T); if (!t || !this.s[t.id] || this.on) return; if (this.full(T) && this.sure !== T) { this.sure = T; Sound.ui('uiTap'); $('pullmsg').textContent = '全部そろっています。もう一度押すと、かぶりだけでも引きます。'; return; }
    this.sure = ''; const s = Hunter.s, n = t.cost(); Home.sure = DOS.sure = 1; VA.sure = true; this.on = t.id; s.money += n; try { Home.pull(1); } finally { if (this.on) { this.on = null; s.money -= n; Home.sure = DOS.sure = VA.sure = false; Home.purse(); } }
  },
  draw() {
    const s = this.s, t = this.for(Market.tab), n = t ? s[t.id] : 0, e = this.e; this.sure = ''; e.hidden = !n; if (n) e.innerHTML = `${this.art(t)}<b>チケットで1回引く</b><span class="num">${n}枚</span>`;
    for (const b of $('bans').querySelectorAll('[data-b]')) { const q = this.for(b.dataset.b); if (q && s[q.id]) b.querySelector('i').insertAdjacentHTML('beforeend', `<em class="num">券${s[q.id]}</em>`); }
  },
  init() { this.e = Object.assign(document.createElement('button'), { id: 'pulltix', type: 'button', hidden: true }); $('pull1').parentNode.after(this.e); this.e.onclick = () => this.pull(); },
};
{
  const f = Hunter.fresh, r = Hunter.read, a = GLog.add, d = Market.draw, i = Market.init;
  Hunter.fresh = function () { return { ...f.call(this), tix: Tix.load() }; }; Hunter.read = function (o) { r.call(this, o); this.s.tix = Tix.load(o.tix); };
  GLog.add = function (...q) { if (Tix.on) { Tix.s[Tix.on]--; Tix.on = null; } return a.apply(this, q); };
  Market.init = function () { Tix.init(); i.call(this); }; Market.draw = function () { d.call(this); Tix.draw(); };
}
