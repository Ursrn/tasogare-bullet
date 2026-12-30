// 同じ依頼を回すと、その日のうちは賞金が減る。日本時間の0時に元へ戻る
// 対象は、決まった依頼（黒幕の高難度と依頼帳）。悪夢と通常は、同じ依頼として合わせて数える。街の依頼は毎回ちがうので対象外。経験値は減らない
// j.reward は元の額のまま。賞金を見せるときと払うときに、Worn.pay か Worn.k を通す
const WORN = { cut: 20, min: 20 }; // 1回やりとげるごとに減る%と、いちばん下の%
const Worn = {
  // 依頼の番号。友達から届いた依頼には番号がないことがあるので、題名でも調べる
  id(j) { const id = j?.bk?.id || j?.id; if (NM.of(id)) return id; const t = String(j?.title || '').replace(/^悪夢・/, ''); return (this.T ||= new Map(NM.all().map(id => [NM.of(id).title, id]))).get(t) || null; },
  load(o) { const s = { d: 0, n: {} }; if (o && typeof o === 'object' && Number.isInteger(o.d) && o.d > 0) { s.d = o.d; for (const id of NM.all()) { const v = o.n?.[id]; if (Number.isInteger(v) && v > 0) s.n[id] = Math.min(v, 9999); } } return s; },
  get s() { const s = Hunter.s.worn ||= this.load(), d = Clock.day(); if (d > s.d || d < s.d - 1) { s.d = d; s.n = {}; } return s; }, // 時計が1日ずれて戻っても消えない。2日以上なら、前の日付が間違っていたとみて数え直す
  n(j) { const id = this.id(j); return id ? this.s.n[id] || 0 : 0; },
  k(j) { return Math.max(WORN.min, 100 - WORN.cut * this.n(j)) / 100; },
  pay(j, base = j.reward) { const k = this.k(j); return k === 1 ? base : Math.round(base * k / 10) * 10; },
  add(j) { const id = this.id(j); if (id) this.s.n[id] = (this.s.n[id] || 0) + 1; },
  // 賞金の横に添える一言
  say(j) { const n = this.n(j); return n ? `今日${n + 1}回目　${Math.round(this.k(j) * 100)}%` : ''; },
  tag(j) { const t = this.say(j); return t ? `<small class="worn">${t}</small>` : ''; },
};
{ const f = Hunter.fresh, r = Hunter.read; Hunter.fresh = function () { return { ...f.call(this), worn: Worn.load() }; }; Hunter.read = function (o) { r.call(this, o); this.s.worn = Worn.load(o.worn); }; }
