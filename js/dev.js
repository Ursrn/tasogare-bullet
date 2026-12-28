// 開発者の称号：作った本人の名札だけに付く、特別な見た目
// 名札に「開発者」と書いて送るだけでは付かない。本人の端末だけが持つ合鍵（掲示板の署名の鍵）で、部屋と自分の接続番号に署名し、受けとった側が確かめる
// 確かめられた名札だけ、受けとった側で t を 'dev' にする。Card.read() は 'dev' を通さないので、まねをしても、ふつうの称号になる
const DEVS = ['51c0a8131b5e8c9fd9bbce1de3e67f0b9d2987f12e49db267fd9f84b7ea538d4']; // 開発者の掲示板ID（公開してよい側の鍵）
const Dev = {
  me: false, NAME: '開発者', S: new WeakMap(), V: new Map(), AGE: 3600, OLD: 86400, // S: 部屋ごとの自分の署名、V: 確かめた結果、AGE と OLD: 署名を作り直すまでと、受けとれる古さ（秒）
  MARK: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.600 5.200V13H9.400V6.200zM2.500 15h4.700a5 5 0 0 1 .7-2.200V10A8.300 8.300 0 0 0 3.700 15zM21.500 15h-4.700a5 5 0 0 0-.7-2.200V10a8.300 8.300 0 0 1 4.200 5zM1 16.800h22v1.800H1zM5 20.400h14v1.700H5z"/></svg>', // 沈む夕日と弾丸

  // ---- 本人か。端末の合鍵が、登録したIDと本当に組になっているかを確かめる ----
  async begin() {
    const s = Board.s; if (this.me || !DEVS.includes(s.p) || !s.k) return; try { const L = await Board.lib(); if (bToHex(L.schnorr.getPublicKey(bBytes(s.k))) !== s.p) return; } catch (e) { return void setTimeout(() => this.begin(), 20000); }
    this.me = true; if (!Life.flag('devt')) { Life.set('devt'); Card.s.t = 'dev'; Hunter.save(); Link.note('profile', '称号「開発者」が付きました', 'この世界を作った人だけの名札。ほかの人には付きません', { k: 'devt', one: 1 }); } Net.changed(); if (G.state === 'profile') Home.profile();
  },

  // ---- 送る ----
  hash(room, id, t) { return bBytes(bHex(bSha(bEnc.encode(`tasogare-dev-1|${room}|${id}|${t}`)))); },
  // 送る便の名札に署名を添える。まだなければ作り、できたら送り直す
  seal(d, seat) {
    const r = seat?.room; if (!this.me || d.card?.t !== 'dev' || !r) return d; const now = Math.floor(Date.now() / 1000), q = this.S.get(r); if (q?.x) d.card.x = q.x; if (q && now - q.t < this.AGE) return d;
    const n = { t: now, x: q?.x }; this.S.set(r, n); Promise.all([Board.lib(), r.getSelf()]).then(([L, me]) => L.schnorr.signAsync(this.hash(seat.id, me.userId, now), bBytes(Board.s.k))).then(s => { n.x = [now, bToHex(s)]; Net.changed(); }).catch(() => { if (this.S.get(r) === n) this.S.delete(r); }); return d;
  },

  // ---- 受けとる ----
  // 相手（接続番号 u）の名札を読む。署名を確かめ終わったら t を 'dev' にして、ok(名札) を呼ぶ
  card(o, u, room, ok) {
    const c = Card.read(o), x = o?.x; if (o?.t !== 'dev' || !Array.isArray(x) || !Number.isInteger(x[0]) || !/^[0-9a-f]{128}$/.test(x[1]) || Math.abs(Date.now() / 1000 - x[0]) > this.OLD) return c; const k = [room, u, x[0], x[1]].join('|'), v = this.V.get(k); if (v === true) { c.t = 'dev'; return c; } if (v === false) return c;
    if (!v && this.V.size > 200) this.V.clear(); const p = v || Board.lib().then(async L => { const h = this.hash(room, u, x[0]); for (const d of DEVS) if (await L.schnorr.verifyAsync(bBytes(x[1]), h, bBytes(d)).catch(() => false)) return true; return false; }); if (!v) { this.V.set(k, p); p.then(r => this.V.set(k, r), () => this.V.delete(k)); }
    p.then(r => { if (r) { c.t = 'dev'; ok(c); } }, () => {}); return c;
  },
  // この端末に残した名札。確かめ済みの印を保つ。相手から届いたものには使わない
  keep(o) { const c = Card.read(o); if (o?.t === 'dev') c.t = 'dev'; return c; },

  // ---- 見た目 ----
  chip() { return `<small class="dv${G.opt.fxs ? ' mv' : ''}">${this.MARK}${this.NAME}<u>DEVELOPER</u></small>`; },
};
{ const w = Link.wake; Link.wake = function (...a) { const r = w.apply(this, a); Dev.begin(); return r; }; }
