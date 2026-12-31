// 依頼を終えた直後に、少しの間だけ出す結果。操作は止めず、時間がたつと自分で消える
// トドメ：敵を倒して終わる依頼で、最後の1人（大物の依頼では、その大物）を倒した人だけ、賞金が少し増える
// だれのトドメかは、部屋を作った人の端末が決めて、終わりの知らせ（jo）と一緒に送る。上乗せの額は、それぞれの端末で自分の賞金から計算する
const LASTHIT = { rate: .1, max: 10000 }; // 自分が受けとる賞金に掛ける割合と、上乗せの上限（G）
const RESULTT = 3.2; // 出しておく秒数
const Result = {
  // 倒して終わるのではない依頼。トドメはない
  NO: new Set(['hold', 'guard', 'courier', 'defuse', 'escort', 'rescue', 'stand', 'march', 'gate', 'twin', 'haul', 'tri', 'fort', 'tower', 'survive', 'endless']),
  // 大物を倒すと終わる依頼
  BIG: new Set(['chase', 'shell', 'titan', 'raid', 'boss', 'taboo']),
  s: { j: null, t: 0, k: 0, h: 0, last: null }, fin: null, up: 0, next: null,
  get me() { return Coop.on ? Coop.no : 0; },
  begin(j) { this.s = { j, t: 0, k: 0, h: 0, last: null }; this.fin = null; this.close(); },
  // 1人倒れるたびに、それが依頼を終わらせる相手なら覚えておく。no: 倒した人の番号、-1 は相棒
  // tgt は、倒れる前の印（依頼の相手か、金色の標的か）
  mark(e, no, head, tgt) {
    const j = this.s.j, k = j?.type || j?.kind; if (!j || this.NO.has(k)) return; const big = e.isBoss || e.titan;
    if (k === 'heads' || k === 'head' ? !head : ['hunt', 'trio'].includes(k) ? !tgt.goal : this.BIG.has(k) || (j.boss && !['waves', 'cashvan'].includes(k)) ? !big : !tgt.job && !j.type) return; this.s.last = no;
  },
  // 依頼が終わった。部屋を作った人の側で決める
  seal() { const s = this.s, on = s.j && (s.j === Roam.job || s.j === G.mission); this.fin = { no: on ? s.last : null, t: Math.round(s.j?.tm?.t ?? s.t) }; return [this.fin.no ?? '', this.fin.t]; },
  read(d) { const a = Array.isArray(d) ? d : []; this.fin = { no: Number.isInteger(a[0]) && a[0] >= -1 && a[0] < Coop.MAX ? a[0] : null, t: coNum(a[1], 0, 35999) | 0 }; },
  // 自分がトドメを刺したときの上乗せ。n: 減額や割り増しを済ませた、自分の賞金
  extra(n) { return this.fin && this.fin.no === this.me ? Math.min(LASTHIT.max, Math.round(n * LASTHIT.rate / 10) * 10) : 0; },
  who() { const n = this.fin?.no; if (n === null || n === undefined) return null; if (n < 0) return { n: Buddy.cur ? CAST[Buddy.cur].name : '相棒' }; const c = n === this.me ? Card.mine() : Coop.by(n)?.card; return c && { n: c.n, c, me: n === this.me }; },
  // o: { head 見出し, name 依頼の名前, n 賞金（上乗せをふくむ）, ex 上乗せ, xp, due 事務所で受けとるか, note 減額などの一言 }
  show(o) {
    const s = this.s, w = this.who(), L = [['撃破', s.k], ['頭', s.h], ['時間', mmss(this.fin?.t || 0)]]; if (o.xp) L.unshift(['経験値', '+' + o.xp.toLocaleString()]); $('banner').classList.remove('on');
    const e = $('rslt'); e.innerHTML = `<header><b>${o.head}</b><span>${o.name}</span></header><div class="rsp"><strong class="num">${yen(o.n)}</strong><small>${o.due ? '事務所で受け取る' : '受け取った'}</small></div>${o.note ? `<p class="rsn">${o.note}</p>` : ''}<dl>${L.map(([a, b]) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl>${w ? `<p class="rsf${w.me ? ' me' : ''}"><em>トドメ</em>${w.c ? Card.icon(w.c) : ''}<b>${w.n}</b>${o.ex ? `<i class="num">+${yen(o.ex)}</i>` : ''}</p>` : ''}`;
    e.hidden = false; e.classList.remove('on', 'off'); void e.offsetWidth; e.classList.add('on'); document.body.classList.add('rslting'); this.up = RESULTT; this.next = null;
  },
  close() { if (!this.up) return; this.up = 0; $('rslt').hidden = true; document.body.classList.remove('rslting'); const n = this.next; this.next = null; if (n) G.banner(...n); },
  tick(dt) { if (!this.up) return; this.up -= dt; if (this.up < .25) $('rslt').classList.add('off'); if (this.up <= 0) { this.up = .001; this.close(); } },
};
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Duo, 'work', (g, dt) => { const j = Roam.job; if (j !== Result.s.j) Result.begin(j); if (j.stage !== 'go') Result.s.t += dt; g(dt); });
  wrap(G, 'missionTick', function (g, dt) { if (this.mission !== Result.s.j) Result.begin(this.mission); if (!this.done) Result.s.t += dt; g(dt); });
  wrap(G, 'newRun', g => { Result.next = null; Result.begin(null); g(); });
  wrap(G, 'damage', (g, e, n, dir, part, kind) => { const was = e.alive, tgt = { job: e.job, goal: e.goal }, by = Duo.by; g(e, n, dir, part, kind); if (was && !e.alive && !e.mark) Result.mark(e, kind === 'ally' ? -1 : by, part === 'head' && kind !== 'ally', tgt); });
  wrap(G, 'credit', (g, e, head, ally) => { if (!ally) { Result.s.k++; if (head) Result.s.h++; } g(e, head, ally); });
  wrap(Duo, 'over', (g, k, a) => g(k, (k === 'done' || k === 'won') && !Duo.guest ? Result.seal() : a));
  wrap(Duo.on, 'jo', (g, d, m) => { if (Duo.guest && Array.isArray(d) && (d[0] === 'done' || d[0] === 'won')) Result.read(d[1]); g(d, m); });
  // 結果が出ている間の知らせは、消えてから出す
  wrap(G, 'banner', (g, a, b) => { if (!Result.up) return g(a, b); Duo.tell('b', a, b); Result.next = [a, b]; });
  wrap(G, 'hud', (g, dt) => { g(dt); Result.tick(dt); });
}
