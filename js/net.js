// オンラインの土台：端末どうしを直接つなぐ。登録の要らない公開の中継所（Nostr）で相手を探し、つながったあとは中継所を通らない
// 使うときだけ部品（js/vendor/trystero.js）を読み込む。何も使っていない人は、どこにも接続しない
const NETV = 1;
const Net = {
  APP: 'ursrn.github.io/tasogare-bullet', relays: null, seats: new Set(), leaving: {},
  lib() { return this.wait ||= new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'js/vendor/trystero.js'; s.onload = () => window.Trystero ? ok(window.Trystero) : ng(new Error('部品が空です')); s.onerror = () => ng(new Error('部品を読み込めません')); document.head.append(s); }).catch(e => { this.wait = null; throw e; }); },
  id(n, set = '0123456789abcdefghijklmnopqrstuvwxyz') { let s = ''; const m = 256 - 256 % set.length; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < m && s.length < n) s += set[b % set.length]; return s; },
  // 文字を打っている間は、画面の大きさを変えない（キーボードで縦横の判定が変わるため）
  typing() { return !!document.activeElement?.matches?.('input[type=text]'); },
  // 名札が変わったら、つながっている相手へ送り直す
  changed() { clearTimeout(this.ct); this.ct = setTimeout(() => { Coop.hello(); Pals.tellAll(); }, 500); },
  init() {
    document.addEventListener('focusout', e => { if (e.target.matches?.('input[type=text]')) setTimeout(() => { if (this.typing()) return; scrollTo(0, 0); G.resize(); }, 120); });
    // 端末を閉じていた間に切れた接続は、戻ったときに作り直す
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hidAt = Date.now(); else if (this.hidAt && Date.now() - this.hidAt > 15000) for (const s of this.seats) s.again(); });
    addEventListener('online', () => { for (const s of this.seats) s.again(); }); Card.init(); Pals.init(); Coop.init();
  },
};
// 部屋の席。切れたらつなぎ直し、離れたら片づける。set(room): つないだ直後の準備、fail(code): うまくいかないとき
class Seat {
  constructor(id, { max, set, fail, reset } = {}) { Object.assign(this, { id, max, set, fail, reset, n: 0, room: null, dead: false }); Net.seats.add(this); this.go(); }
  async go() {
    const n = ++this.n; try {
      const T = await Net.lib(); await Net.leaving[this.id]; if (n !== this.n || this.dead) return;
      const r = this.room = T.joinRoom({ appId: Net.APP, identity: 'none', ...(this.max ? { maxUsers: this.max } : {}), relayConfig: { warnOnRelayFailure: false, ...(Net.relays ? { urls: Net.relays } : {}) } }, this.id); r.onError(e => { if (this.room === r) this.fail?.(e.code, e); }); this.set(r);
    } catch (e) { if (n !== this.n || this.dead) return; console.warn('オンラインの準備に失敗', e); this.fail?.('lib', e); this.rt = setTimeout(() => this.go(), 20000); }
  }
  drop() { this.n++; clearTimeout(this.rt); const r = this.room; this.room = null; if (r) { const p = Net.leaving[this.id] = Promise.resolve(r.leave()).catch(() => {}).then(() => { if (Net.leaving[this.id] === p) delete Net.leaving[this.id]; }); } this.reset?.(); }
  again() { if (this.dead) return; this.drop(); this.go(); }
  leave() { if (this.dead) return; this.dead = true; Net.seats.delete(this); this.drop(); }
}
// 送る。相手が離れた瞬間の失敗は無視する
const netSend = (a, d, target) => { if (a) Promise.resolve().then(() => a.send(d, target ? { target } : undefined)).catch(() => {}); };
