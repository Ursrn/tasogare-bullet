// オンラインの土台：端末どうしを直接つなぐ。登録の要らない公開の中継所（Nostr）で相手を探し、つながったあとは中継所を通らない
// 使うときだけ部品（js/vendor/trystero.js）を読み込む。何も使っていない人は、どこにも接続しない
const NETV = 15;
const Net = {
  APP: 'ursrn.github.io/tasogare-bullet', relays: null, seats: new Set(), leaving: {},
  lib() { return this.wait ||= new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'js/vendor/trystero.js'; s.onload = () => window.Trystero ? ok(window.Trystero) : ng(new Error('部品が空です')); s.onerror = () => ng(new Error('部品を読み込めません')); document.head.append(s); }).catch(e => { this.wait = null; throw e; }); },
  id(n, set = '0123456789abcdefghijklmnopqrstuvwxyz') { let s = ''; const m = 256 - 256 % set.length; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < m && s.length < n) s += set[b % set.length]; return s; },
  // 文字を打っている間は、画面の大きさを変えない（キーボードで縦横の判定が変わるため）
  typing() { return !!document.activeElement?.matches?.('input[type=text]'); },
  // 名札が変わったら、つながっている相手へ送り直す
  changed() { this.seen = JSON.stringify(Card.mine()); clearTimeout(this.ct); this.ct = setTimeout(() => { Coop.hello(); Pals.tellAll(); }, 500); },
  // スキン、レベル、格は遊んでいる途中でも変わる。1秒ごとに見くらべて、違っていたら送る
  watch() { if (this.seats.size && JSON.stringify(Card.mine()) !== this.seen) this.changed(); },
  init() {
    setInterval(() => this.watch(), 1000); document.addEventListener('focusout', e => { if (e.target.matches?.('input[type=text]')) setTimeout(() => { if (this.typing()) return; scrollTo(0, 0); G.resize(); }, 120); });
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

// つながるまでの様子を4段階で調べて、止まった所と、試せることを言葉で出す
const Diag = {
  on: 0, lib: 0, relay: 0, nat: '', code: '', t0: 0,
  start() { Object.assign(this, { on: 1, relay: 0, nat: '', code: '', t0: performance.now(), sw: '' }); this.lib = window.Trystero ? 1 : 0; this.probe(this.n = (this.n || 0) + 1); }, stop() { this.on = 0; this.n = (this.n || 0) + 1; },
  fail(c) { this.code = c; },
  // 自分の回線が、端末どうしの直接の通信を通すか。公開の STUN（自分の出口を教えてくれる所）に、2か所で聞き比べる
  async probe(n) {
    let pc; try { pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] }); const L = []; pc.onicecandidate = e => { const c = e.candidate; if (c?.type === 'srflx' && c.protocol === 'udp' && !String(c.address).includes(':')) L.push([c.relatedPort, c.port]); }; pc.createDataChannel('t'); await pc.setLocalDescription(await pc.createOffer()); for (let i = 0; i < 16 && pc.iceGatheringState !== 'complete'; i++) await new Promise(r => setTimeout(r, 500));
      if (n !== this.n) return; const by = {}; for (const [r, p] of L) if (r) (by[r] ||= new Set()).add(p); this.nat = !L.length ? 'shut' : Object.values(by).some(s => s.size > 1) ? 'vary' : 'ok'; } catch (e) { if (n === this.n) this.nat = 'none'; } finally { pc?.close(); if (n === this.n) Coop.show(); }
  },
  relays() { try { return Object.values(window.Trystero?.getRelaySockets?.() || {}).filter(s => s?.readyState === 1).length; } catch (e) { return 0; } },
  get sec() { return (performance.now() - this.t0) / 1000; },
  // 1: できた、0: 調べている、-1: 止まっている
  steps() { const t = this.sec, seen = /^(peer-connect|handshake)/.test(this.code), lib = this.lib ? 1 : this.code === 'lib' ? -1 : 0, rel = this.relay ? 1 : lib > 0 && t > 12 ? -1 : 0; return [['通信の準備', lib], ['相手を探す中継所', rel], ['この回線で直接つなげるか', this.nat === 'ok' ? 1 : this.nat ? -1 : 0], ['相手が見つかる', seen ? 1 : rel > 0 && t > 30 ? -1 : 0], ['相手と直接つながる', seen ? -1 : 0]]; },
  why() {
    const S = this.steps(), s = k => S[k][1]; if (s(0) < 0) return '通信の準備ができませんでした。電波を確かめてください。自動でもう一度試します。'; if (s(1) < 0) return '相手を探す中継所につながりません。Wi-Fi や見守りフィルターが止めている可能性があります。別の回線で試してください。';
    const net = { shut: 'この回線は、端末どうしの直接の通信を止めているようです。', vary: 'この回線は、直接の通信がつながりにくい種類のようです。', none: 'このブラウザでは、直接の通信が使えないようです。' }[this.nat] || ''; if (s(4) < 0) return `相手は見つかりましたが、直接つながりません。${net}全員が同じ Wi-Fi にすると、つながりやすくなります。`; if (s(3) < 0) return `相手がまだ見つかりません。番号が同じか、相手もゲームを開いてこの画面で待っているかを確かめてください。${net}`; return net ? net + '同じ Wi-Fi にすると、つながりやすくなります。' : '';
  },
  tick() { this.relay = Math.max(this.relay, this.relays()); const k = JSON.stringify([this.steps(), this.why()]); if (k !== this.sw) { this.sw = k; Coop.show(); } },
  html() { const w = this.why(); return `<div class="cbig diag"><small>つながるまで</small><ul>${this.steps().map(([t, v]) => `<li class="${v > 0 ? 'ok' : v < 0 ? 'ng' : ''}"><b>${v > 0 ? '✓' : v < 0 ? '×' : '…'}</b>${t}</li>`).join('')}</ul>${w ? `<p class="cmsg" role="status">${w}</p>` : ''}<button data-co="copy">調べた結果をコピー</button></div>`; },
  // 送ってもらうための文。番号やアドレスは入れない
  copy() { const no = () => Link.say('コピーできませんでした。画面を撮って送ってください。'), t = `黄昏バレット 接続の結果（版${NETV}）\n${this.steps().map(([t, v]) => `${v > 0 ? '○' : v < 0 ? '×' : '…'} ${t}`).join('\n')}\n中継所 ${this.relay}、回線 ${this.nat || '調べ中'}、合図 ${this.code || 'なし'}、${Math.round(this.sec)}秒`; navigator.clipboard ? navigator.clipboard.writeText(t).then(() => Link.say('結果をコピーしました。'), no) : no(); },
};
