// 更新のお知らせ：公開中のゲームが、いま動いているものより新しくなったら、押すだけで読み込み直せる知らせを出す
// 公開のたびに変わる日時（Last-Modified）を、自分の読み込んだものと見くらべる。日時が取れない所では何もしない
const Fresh = {
  on: false, at: 0, saw: 0, seen: 0, EVERY: 6e5, busy: false,
  mine: Date.parse(document.lastModified),
  init() { $('fresh').onclick = () => this.go(); if (!this.mine || !/^https?:$/.test(location.protocol)) return; setTimeout(() => this.look(), 8000); setInterval(() => this.look(), 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.look(); }); },
  async look(now) {
    if (this.on || document.hidden || (!now && Date.now() - this.at < this.EVERY)) return this.on; this.at = Date.now(); try { const r = await fetch('./', { method: 'HEAD', cache: 'no-store' }), t = Date.parse(r.headers.get('last-modified') || ''); if (r.ok && t > this.mine + 5000) { this.on = true; this.saw = t; } } catch (e) {} if (this.on) this.draw(); return this.on;
  },
  // 街では、戦いや会話のじゃまにならないときに10秒だけ出す。LINK≡のホームには、更新するまで出しておく
  tick() {
    if (!this.on || this.busy) return; const p = performance.now(), home = G.state === 'home', play = G.state === 'play' && Roam.on && G.safe && !G.rider && !Race.on && Link.calm() && !Link.cur; if (play && !this.show && p > this.seen) this.show = p + 10000; if (this.show && (p > this.show || (!play && !home))) { this.show = 0; this.seen = p + 6e5; } const h = !(home || (play && this.show)); if ($('fresh').hidden !== h) $('fresh').hidden = h;
  },
  draw() { this.tick(); if (Coop.st !== 'off') Coop.show(); },
  // 前の版が混ざらないように、部品をすべて取り直してから読み込み直す
  async go() {
    if (this.busy) return; this.busy = true; const e = $('fresh'); e.hidden = false; e.innerHTML = '<b>更新しています</b><small>そのままお待ちください</small>'; if (Roam.on) Roam.keep(); else Hunter.save(); const L = [location.pathname + location.search, 'js/vendor/trystero.js?v=' + NETV, ...[...document.scripts].map(s => s.src), ...[...document.querySelectorAll('link[rel=stylesheet]')].map(s => s.href)].map(u => u && new URL(u, location.href)).filter(u => u && u.origin === location.origin);
    await Promise.race([Promise.allSettled(L.map(u => fetch(u, { cache: 'reload' }).then(r => r.blob()))), new Promise(r => setTimeout(r, 20000))]); location.reload();
  },
};
setInterval(() => { try { Fresh.tick(); } catch (e) {} }, 500);
