// 重いときに自動で画質を下げ、軽くなったら元へ戻す
// 段 lv は 0 が設定どおりの画質。下げても速くならないとき（省電力で毎秒30枚に抑えられているときなど）は、画質を元へ戻す
const Auto = {
  PR: [1, .86, .74, .64, .55, .47, .4], WAIT: 5000,
  reset() { Object.assign(this, { lv: 0, avg: 16, dev: 0, n: 0, now: 0, at: 0, up: 0, wait: this.WAIT, cap: 0, from: null, twice: false }); G.lean = 0; },
  // 段を、解像度、小物を描く距離、雨の映り込み、影の更新、後処理へ反映する
  go(n) {
    const q = Gfx.q, weak = q < 1, top = this.PR.length - 1, dry = Post.dry, was = Post.q; this.lv = n = clamp(n, 0, top); this.at = this.now;
    const l = G.lean = Math.min(3, n); G.pr = Math.min(G.prMax, Math.max(Gfx.lite ? .6 : .8, G.prMax * this.PR[n]));
    World.quality = Gfx.reach() * [1, .88, .76, .64][l]; World.last = null; Post.dry = l > 1; const p = !weak && n === top ? q - 1 : q; if (p !== was) Post.level(p); if (Post.dry !== dry && Env.cur) Env.apply(); G.resize();
  },
  // ms: 前の1枚からの時間。読み込みなどの一瞬の引っかかりに振られないよう、上限を付けてならす
  frame(ms) {
    if (ms >= 200) return; const m = Math.min(ms, 60); this.now += ms; this.avg = lerp(this.avg, m, .04); this.dev = lerp(this.dev, Math.abs(m - this.avg), .04); if (++this.n > 70) { this.n = 0; this.check(); }
  },
  check() {
    const a = this.avg, top = this.PR.length - 1, weak = Gfx.q < 1, even = a > 31.5 && a < 35 && this.dev < 2.5; // even: 毎秒30枚で一定
    if (this.cap && a < this.cap * .8) this.cap = 0;
    if (a <= Math.max(23, this.cap * 1.2)) {
      this.twice = false; this.from = null; if (this.up && this.now - this.up > 12000) { this.up = 0; this.wait = this.WAIT; }
      if (this.lv && this.now - this.at > this.wait && a < (this.cap ? this.cap * 1.08 : weak ? 17.4 : 20)) { this.go(this.lv - 1); this.up = this.now; } return;
    }
    if (!weak && a < 34 && !even && !this.twice) { this.twice = true; return; } // 1回だけの重さでは下げない
    this.twice = false; if (this.up) { this.wait = Math.min(80000, this.wait * 2); this.up = 0; } // 上げてすぐ重くなったら、次に試すまでを長くする
    const f = this.from ||= { lv: this.lv, a }; if ((this.lv === top || this.lv - f.lv >= 4) && a > f.a * .88 && (even || !weak)) { this.cap = a; this.from = null; return this.go(f.lv); }
    if (this.lv < top) this.go(this.lv + (even ? 4 : a > 34 ? 2 : 1));
  },
};
