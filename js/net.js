// オンラインの土台：端末どうしを直接つなぐ。登録の要らない公開の中継所（Nostr）で相手を探し、つながったあとは中継所を通らない
// 使うときだけ部品（js/vendor/trystero.js）を読み込む。何も使っていない人は、どこにも接続しない
const NETV = 45;
// 中継所。1つが止まっても、ほかで見つけられるように多めに持つ。全員が同じ一覧を使うこと。先頭の5つは版18までと同じ
// 送る回数の制限にかからないように、部屋ごとに6つずつ（先頭の5つから2つ、残りから4つ）へ散らす。どれを使うかは部屋の名前だけで決まるので、同じ部屋の人は必ず同じ中継所に集まる
const RELAYS = ['nostr.overmind.lol', 'fanfares.nostr1.com', 'yabu.me', 'bucket.coracle.social', 'relay.guggero.org', 'relay.primal.net', 'relay.nostr.net', 'relay.snort.social', 'nostr-pub.wellorder.net', 'relay.nostr.com', 'nostr-01.yakihonne.com', 'nostr.data.haus'].map(h => 'wss://' + h);
const Net = {
  APP: 'ursrn.github.io/tasogare-bullet', relays: RELAYS, freshAt: 0, wakeAt: 0, lbl: 0, seats: new Set(), leaving: {},
  lib() { return this.wait ||= new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'js/vendor/trystero.js?v=' + NETV; s.onload = () => window.Trystero ? ok(window.Trystero) : ng(new Error('部品が空です')); s.onerror = () => ng(new Error('部品を読み込めません')); document.head.append(s); }).catch(e => { this.wait = null; throw e; }); },
  id(n, set = '0123456789abcdefghijklmnopqrstuvwxyz') { let s = ''; const m = 256 - 256 % set.length; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < m && s.length < n) s += set[b % set.length]; return s; },
  // 文字を打っている間は、画面の大きさを変えない（キーボードで縦横の判定が変わるため）
  typing() { return !!document.activeElement?.matches?.('input[type=text]'); },
  // 名札が変わったら、つながっている相手へ送り直す
  changed() { this.seen = JSON.stringify(Card.mine()); clearTimeout(this.ct); this.ct = setTimeout(() => { Coop.hello(); Pals.tellAll(); }, 500); },
  // スキン、レベル、格は遊んでいる途中でも変わる。1秒ごとに見くらべて、違っていたら送る
  watch() { if (!this.seats.size) return; if (JSON.stringify(Card.mine()) !== this.seen) this.changed(); if ((this.wn = (this.wn || 0) + 1) % 5) return; this.care(); if (this.wn % 10 === 0) Pals.beat(); },
  near(id) { let h = 7; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = (h ^ h >>> 15) >>> 0; const L = this.relays, A = L.slice(0, 5), B = L.slice(5), P = (l, n, k) => l.length <= n ? l : Array.from({ length: n }, (_, i) => l[(k + i) % l.length]); return [...P(A, 2, h % 5), ...P(B, 4, (h >>> 8) % (B.length || 1))]; },
  socks() { try { return Object.values(window.Trystero?.getRelaySockets?.() || {}); } catch (e) { return []; } }, open() { return this.socks().filter(s => s.readyState === 1).length; },
  // 中継所の様子を見る。つながったままに見えて90秒なにも届かない線（端末が眠ったあとなどに残る）は、切れているとみなして引き直す。1つも残っていなければ、部屋ごと入り直す
  care() {
    const now = Date.now(), S = this.socks(), n = this.open(); let dead = false; for (const s of S) { if (!s._t) { s._t = now; s.addEventListener('message', () => { s._t = Date.now(); }); } if (s.readyState === 1 && now - s._t > 90000) dead = true; } if (n) this.upAt = now; else this.upAt ||= now;
    if (!document.hidden && window.Trystero && now - this.freshAt > 120000) { if (dead) this.redial(); else if (!S.length && now - this.upAt > 30000) this.refresh(true); } const k = `${!n} ${[...this.seats].filter(s => now - s.at < 40000).length}`; this.lbl = n; if (k !== this.lk) { this.lk = k; Pals.draw(); }
  },
  // 中継所への線だけを引き直す。つながっている相手とは切れない
  redial() { this.freshAt = Date.now(); const f = window.Trystero?.setRelayConnectivity; if (f) { f('offline'); f('auto'); } },
  // つなぎ直す。相手と話せている部屋はそのまま残す。all: だれもいない部屋にも入り直す
  refresh(all) { this.redial(); for (const s of [...this.seats]) s.check(all); },
  wake() { const now = Date.now(); if (now - this.wakeAt < 3000) return; this.wakeAt = now; this.refresh(); },
  init() {
    setInterval(() => this.watch(), 1000); document.addEventListener('focusout', e => { if (e.target.matches?.('input[type=text]')) setTimeout(() => { if (this.typing()) return; scrollTo(0, 0); G.resize(); }, 120); });
    // 端末を閉じていた間に切れた接続は、戻ったときに作り直す
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hidAt = Date.now(); else if (this.hidAt && Date.now() - this.hidAt > 15000) this.wake(); });
    addEventListener('online', () => this.wake()); Card.init(); Pals.init(); Board.init(); Coop.init(); Push.init();
  },
};
// 部屋の席。wait: 入るまで待つ時間（ミリ秒）。切れたらつなぎ直し、離れたら片づける。set(room): つないだ直後の準備、fail(code): うまくいかないとき
class Seat {
  constructor(id, { max, set, fail, reset, wait } = {}) { Object.assign(this, { id, max, set, fail, reset, n: 0, room: null, dead: false }); Net.seats.add(this); if (wait) this.rt = setTimeout(() => this.go(), wait); else this.go(); }
  async go() {
    const n = ++this.n; try {
      const T = await Net.lib(); await Net.leaving[this.id]; if (n !== this.n || this.dead) return;
      // trickleIce: 経路の候補を1通にまとめる。中継所へ送る回数が減り、回数の制限にかかりにくい
      this.at = Date.now(); const r = this.room = T.joinRoom({ appId: Net.APP, identity: 'none', trickleIce: false, ...(this.max ? { maxUsers: this.max } : {}), relayConfig: { warnOnRelayFailure: false, urls: Net.near(this.id) } }, this.id); r.onError(e => { if (this.room === r) this.fail?.(e.code, e); }); this.set(r);
    } catch (e) { if (n !== this.n || this.dead) return; console.warn('オンラインの準備に失敗', e); this.fail?.('lib', e); this.rt = setTimeout(() => this.go(), 20000); }
  }
  drop() { this.n++; clearTimeout(this.rt); const r = this.room; this.room = null; if (r) { const p = Net.leaving[this.id] = Promise.resolve(r.leave()).catch(() => {}).then(() => { if (Net.leaving[this.id] === p) delete Net.leaving[this.id]; }); } this.reset?.(); }
  again() { if (this.dead) return; this.drop(); this.go(); }
  peers() { return this.room ? Object.keys(this.room.getPeers()) : []; }
  // だれとも話せなくなっていたら、入り直す
  async check(all) { const r = this.room, L = this.peers(); if (!r) return; if (!L.length) return void (all && this.again()); const no = new Promise(ok => setTimeout(ok, 2500, 0)), up = (await Promise.all(L.map(p => Promise.race([r.ping(p).then(() => 1, () => 0), no])))).some(Boolean); if (!up && this.room === r) this.again(); }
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
