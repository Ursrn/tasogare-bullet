// フレンド：フレンドコードでの登録、個別チャット、部屋への誘い。LINK≡ の MESSAGES の「フレンド」に出る
// 2人だけの合鍵（k）で決まる部屋を、ゲームを開いている間だけ端末どうしで持つ。相手が閉じている間に書いた分は、通知サーバー（push.js）に預け、自分の端末にも残しておいて、次にそろったときに届ける
const PALSET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', PALMAX = 12, PALSAY = ['やっほー！', 'いっしょに遊ぼう！', 'おっけー！', 'ちょっと待ってね', 'ありがとう！', 'またね！'];
const Pals = {
  cur: null, L: new Map(), out: new Map(), asks: [], no: new Set(), door: null,
  get s() { return Hunter.s.net ||= this.fresh(); },
  fresh() { return { on: 0, code: '', fr: [], pend: [], gr: [], gi: [], gl: [] }; }, // gr、gi、gl はグループ（groups.js）
  okCode(c) { return typeof c === 'string' && c.length === 8 && [...c].every(q => PALSET.includes(q)); }, okId(v, a, b = a) { return typeof v === 'string' && v.length >= a && v.length <= b && /^[a-z0-9]+$/.test(v); },
  load(o) {
    const s = this.fresh(), A = v => Array.isArray(v) ? v : []; if (!o || typeof o !== 'object') return s; s.on = o.on ? 1 : 0; if (this.okCode(o.code)) s.code = o.code;
    for (const f of A(o.fr).slice(0, PALMAX)) if (f && this.okCode(f.c) && this.okId(f.k, 32) && !s.fr.some(q => q.c === f.c)) s.fr.push({ c: f.c, k: f.k, n: this.okId(f.n, 16) ? f.n : '', card: f.card && typeof f.card === 'object' ? f.card : {}, log: A(f.log).slice(-60).map(m => this.msg(m)).filter(Boolean), ...(f.w ? { w: 1 } : {}) /* 承認したことを、まだ知らせていない */, ...Dev.kept(f), ...Prof.kept(f) });
    for (const p of A(o.pend).slice(0, 5)) if (p && this.okCode(p.c) && this.okId(p.n, 16)) s.pend.push({ c: p.c, n: p.n, p: p.p ? 1 : 0 }); Groups.load(s, o); return s;
  },
  msg(m) { if (!m || !this.okId(m.i, 8, 20)) return null; const t = Card.text(m.t, 200), r = /^\d{6}$/.test(m.r) ? m.r : undefined; return t || r ? { i: m.i, t, a: Number.isFinite(m.a) ? m.a : Date.now(), me: m.me ? 1 : 0, ok: m.ok ? 1 : 0, p: m.p ? 1 : undefined /* 通知サーバーに預けた */, r } : null; },
  of(c) { return this.s.fr.find(f => f.c === c); }, card(f) { return Dev.keep(f.card); }, online(c) { return !!this.L.get(c)?.user; },
  fmt(c) { return c.slice(0, 4) + '-' + c.slice(4); },

  // ---- つなぐ ----
  init() { $('mbox').addEventListener('click', e => this.click(e)); $('mtab').addEventListener('click', e => { const b = e.target.closest('[data-mt]'); if (b) { Mail.tab = b.dataset.mt; Mail.draw(); } }); $('mbox').addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; if (e.target.id === 'ptext') this.say(); if (e.target.id === 'pcode') this.ask(e.target.value); if (e.target.id === 'gname') Groups.enter(); }); if (this.s.on) setTimeout(() => this.start(), 2500); },
  start() { const s = this.s; if (!s.code) { s.code = Net.id(8, PALSET); } s.on = 1; Hunter.save(); s.fr.forEach((f, i) => this.link(f, Math.max(0, i - 3) * 700)); if (!this.door) this.open(s.fr.length ? 3000 : 0); for (const p of s.pend) this.knock(p); Groups.start(); this.draw(); }, // 中継所の回数の制限を使い切らないように、フレンドを先に、入口とグループは少しあとにつなぐ
  stop() { this.s.on = 0; Groups.stop(); Hunter.save(); this.door?.leave(); this.door = null; for (const q of this.out.values()) q.leave(); this.out.clear(); for (const l of this.L.values()) l.seat.leave(); this.L.clear(); this.asks = []; this.draw(); },
  // 自分のコードの入口。申請を受けとる
  open(wait) { this.door = new Seat('d:' + this.s.code, { wait, set: r => { const q = r.makeAction('req'), ok = this.okAct = r.makeAction('ok'); q.onMessage((d, { userId }) => this.asked(d, userId)); r.onUserLeave(({ userId }) => { for (const a of this.asks) if (a.u === userId) a.u = null; }); } }); },
  // 相手のコードの入口へ申請を届ける。相手が開くまで待つ
  knock(p) {
    if (this.out.has(p.c)) return; this.out.set(p.c, new Seat('d:' + p.c, { set: r => { const q = r.makeAction('req'), ok = r.makeAction('ok'); r.onUserJoin(({ userId }) => netSend(q, { v: NETV, c: this.s.code, n: p.n, card: Card.mine() }, userId)); ok.onMessage(d => { if (d?.c === p.c && d.n === p.n && this.okId(d.k, 32) && this.s.pend.includes(p)) this.add(p.c, d.k, '', d.card); }); } }));
  },
  asked(d, u) {
    if (!d || !this.okCode(d.c) || d.c === this.s.code || !this.okId(d.n, 16)) return; const f = this.of(d.c), q = { c: d.c, n: d.n, u, card: Card.read(d.card) }; if (f && f.n === d.n) return this.reply(q, f.k); if (this.s.pend.some(p => p.c === d.c)) return this.accept(q); if (this.no.has(d.n)) return;
    const was = this.asks.find(a => a.c === d.c); if (was) return void Object.assign(was, q); if (this.asks.length > 7) return; this.asks.push(q); Link.note('messages', 'フレンド申請が届きました', q.card.n, { k: 'fr_ask', go: 'fr_add', one: 1 }); this.draw();
  },
  reply(q, k) { if (q.u) netSend(this.okAct, { c: this.s.code, n: q.n, k, card: Card.mine() }, q.u); },
  // 合鍵は2人の乱数を並べて作る。同時に申請しあっても同じ鍵になる
  accept(q) { this.asks = this.asks.filter(a => a.c !== q.c); if (!this.of(q.c) && this.s.fr.length >= PALMAX) return Link.say(`フレンドは${PALMAX}人までです。`); const p = this.s.pend.find(p => p.c === q.c), k = [q.n, p?.n || Net.id(16)].sort().join(''); this.reply(q, k); this.add(q.c, k, q.n, q.card); const f = this.of(q.c); if (f && !q.u) { f.w = 1; Hunter.save(); Push.soon(); } },
  add(c, k, n, card) {
    const s = this.s; let f = this.of(c); s.pend = s.pend.filter(p => p.c !== c); const o = this.out.get(c); this.out.delete(c); setTimeout(() => o?.leave(), 1500); if (f) { if (f.k !== k) { f.k = k; this.L.get(c)?.seat.leave(); this.L.delete(c); } f.n = n || f.n; } else { if (s.fr.length >= PALMAX) return; f = { c, k, n, card: Card.read(card), log: [] }; s.fr.push(f); Link.note('messages', this.card(f).n, 'フレンドになりました', { k: 'fr_' + c, go: 'fr_' + c, one: 1 }); if (this.cur === 'add') this.cur = c; }
    Hunter.save(); this.link(f); this.draw();
  },
  ask(v) {
    const c = String(v).normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g, ''), s = this.s, no = !this.okCode(c) ? 'コードは8文字です。もう一度確かめてください。' : c === s.code ? 'それは自分のコードです。' : this.of(c) ? 'もうフレンドです。' : s.pend.some(p => p.c === c) ? 'もう申請しています。' : s.pend.length >= 5 ? '申請は同時に5件までです。' : ''; if (no) return Link.say(no);
    const a = this.asks.find(a => a.c === c); if (a) return this.accept(a); const p = { c, n: Net.id(16) }; s.pend.push(p); Hunter.save(); document.activeElement?.blur?.(); if ($('pcode')) $('pcode').value = ''; this.knock(p); Push.soon(); Link.say(Push.ok ? '申請しました。相手が通知をオンにしていれば、スマホにも知らせます。' : '申請しました。相手がゲームを開いていると届きます。'); this.draw();
  },
  remove(f) { this.L.get(f.c)?.seat.leave(); this.L.delete(f.c); this.s.fr = this.s.fr.filter(q => q !== f); Groups.unfriend(f.c); Bank.unfriend(f.c); Link.read(q => q.k === 'fr_' + f.c); this.cur = null; Hunter.save(); this.draw(); },
  // ---- 2人の部屋 ----
  link(f, wait) {
    if (this.L.has(f.c)) return; const l = { c: f.c, user: null, room: null, got: [] }; this.L.set(f.c, l); l.seat = new Seat('p:' + f.k, { wait, reset: () => { l.user = l.room = null; this.draw(); }, set: r => {
      l.hi = r.makeAction('hi'); l.tx = r.makeAction('msg'); l.ack = r.makeAction('ack'); l.gi = r.makeAction('gi'); l.ga = r.makeAction('ga'); l.pay = r.makeAction('pay'); l.pok = r.makeAction('pok'); r.onUserJoin(({ userId }) => netSend(l.hi, this.pres(l), userId)); r.onUserLeave(({ userId }) => { if (l.user === userId) { l.user = l.room = null; this.draw(); } });
      l.hi.onMessage((d, { userId }) => { if (d?.c !== f.c) return; const first = l.user !== userId; l.user = userId; l.v = Number.isFinite(d.v) ? d.v : 0; l.p = !!d.p; Bank.tally(f.c, d.rt); l.room = /^\d{6}$/.test(d.room) ? d.room : null; f.card = Dev.card(d.card, userId, l.seat.id, c => { if (f.card === c) { Hunter.save(); this.draw(); } }); Dev.got(f, d); Prof.got(f, d); if (d.q) netSend(l.hi, this.pres(l), userId); if (first) { Hunter.save(); for (const m of f.log) if (m.me && !m.ok && this.live(m)) this.push(l, m); Groups.deliver(f, l); Bank.flush(f); } this.draw(); });
      l.pay.onMessage((d, { userId }) => { if (userId === l.user) Bank.recv(f, l, d); }); l.pok.onMessage((i, { userId }) => { if (userId === l.user) Bank.acked(f, i); });
      l.gi.onMessage((d, { userId }) => { if (userId === l.user) Groups.invited(f, l, d); }); l.ga.onMessage((d, { userId }) => { if (userId === l.user) Groups.answered(f, d); });
      l.tx.onMessage((d, { userId }) => { if (userId === l.user) this.take(f, l, d); }); l.ack.onMessage((i, { userId }) => { const m = userId === l.user && f.log.find(m => m.me && m.i === i); if (m && !m.ok) { m.ok = 1; Hunter.save(); this.draw(); } });
    } });
  },
  pres(l) { return Dev.seal({ v: NETV, p: 1, /* 送金を受け取れる */ c: this.s.code, card: Card.mine(), pf: Prof.mine(), room: Coop.open ? Coop.code : null, rt: Bank.s.rcv[l.c] || 0, /* この相手から受け取った合計 */ ...Dev.give(l.c) }, l.seat); },
  // まだ届ける意味のあるもの。誘いは、その部屋で待っている間だけ
  live(m) { return !m.r || (m.r === Coop.code && Coop.open); },
  // 最初の合図が届かなかった相手に、もう一度合図を送る。q: 返事がほしい
  beat() { for (const l of this.L.values()) if (!l.user && l.hi && l.seat.peers().length) netSend(l.hi, { ...this.pres(l), q: 1 }); Groups.beat(); Bank.beat(); },
  // 相手がいないときに出す言葉。まだ調べている間は、オフラインと言い切らない
  off(seat) { return !Net.lbl ? '接続しています…' : seat && (!seat.at || Date.now() - seat.at < 40000) ? '探しています…' : 'オフライン'; },
  redo() { Net.refresh(true); Link.say('つなぎ直しています。相手もゲームを開いていれば、少し待つとつながります。'); this.draw(); },
  tellAll() { for (const l of this.L.values()) if (l.user) netSend(l.hi, this.pres(l), l.user); Groups.tellAll(); },
  push(l, m) { netSend(l.tx, { i: m.i, t: m.t, a: m.a, r: m.r }, l.user); },
  put(f, m) { f.log.push(m); if (f.log.length > 60) f.log.splice(0, f.log.length - 60); Hunter.save(); },
  take(f, l, d) { const now = Date.now(); l.got = l.got.filter(t => now - t < 10000); if (l.got.length > 25) return; l.got.push(now); this.come(f, l, d); },
  come(f, l, d) {
    const now = Date.now(), m = this.msg({ ...d, me: 0, ok: 1, p: 0, a: Math.min(now, Number.isFinite(d?.a) ? d.a : now) }); if (!m) return; netSend(l.ack, m.i, l.user); if (f.log.some(q => q.i === m.i)) return;
    this.put(f, m); const seen = this.showing(f.c), q = Link.note('messages', this.card(f).n, m.r ? 'いっしょに遊ぼうと誘われました' : m.t.slice(0, 40), { k: 'fr_' + f.c, go: 'fr_' + f.c, one: 1, quiet: seen }); if (seen) { Link.read(p => p.id === q.id); Sound.play('lkNote', { vol: .2 }); } Hunter.save(); this.draw();
  },
  send(f, t, r) { const l = this.L.get(f.c), m = this.msg({ i: Net.id(12), t, a: Date.now(), me: 1, r }); if (!m) return; this.put(f, m); if (l?.user) this.push(l, m); Push.soon(); this.draw(); $('mlog').scrollTop = 1e6; },
  say(t) { const f = this.of(this.cur), g = Groups.at(this.cur), e = $('ptext'); if (!f && !g) return; if (t === undefined) { t = e.value; e.value = ''; } if (Card.text(t, 200)) g ? Groups.send(g, t) : this.send(f, t); },
  // 誘える部屋を用意する
  room() { if (Coop.on && !Coop.open) { Link.say(`いまの部屋は、もう${Coop.MAX}人そろっています。`); return false; } return Coop.st !== 'off' || Coop.go(Net.id(6, '0123456789'), true); },
  // 部屋へ誘う。部屋がなければ作る。相手は、こちらの街に来る
  invite(f) {
    const on = this.online(f.c); if (!this.room()) return; if (on || !f.log.some(m => m.me && !m.ok && m.r === Coop.code)) this.send(f, 'いっしょに遊ぼう！', Coop.code); Link.say(on ? '誘いを送りました。遊びながら待てます。' : Push.ok ? '誘いを送りました。相手が通知をオンにしていれば、ゲームを閉じていても届きます。' : 'いまはつながっていません。待っている間に相手とつながると、誘いが届きます。');
  },

  // ---- 画面 ----
  showing(c) { return G.state === 'messages' && Mail.tab === 'pal' && this.cur === c; },
  show(k) { Mail.tab = 'pal'; const c = String(k).slice(3); this.cur = c === 'ask' || c === 'add' ? 'add' : c === 'room' || (c === 'push' && Push.ok) ? c : this.of(c) || Groups.has(c) ? c : this.cur; Groups.mem = null; Mail.draw(); if (G.state !== 'messages') G.go('messages'); $('mlog').scrollTop = this.cur === 'room' ? 0 : 1e6; },
  time(a) { const d = new Date(a); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }, day(a) { const d = new Date(a); return d.toDateString() === new Date().toDateString() ? '今日' : `${d.getMonth() + 1}月${d.getDate()}日`; },
  tabs() { const n = Link.s.nt.filter(q => !q.r && q.app === 'messages'), p = n.filter(q => String(q.k).startsWith('fr_')).length, b = (k, t, c) => `<button data-mt="${k}" aria-pressed="${(Mail.tab || 'city') === k}">${t}${c ? `<em class="num">${c}</em>` : ''}</button>`; $('mtab').innerHTML = b('city', '街の人', n.length - p) + b('pal', 'フレンド', p) + b('board', '掲示板', 0); $('mbox').classList.toggle('pal', Mail.tab !== 'city'); },
  draw() {
    if (G.state === 'taso') Bank.redraw(); if (G.state === 'range' && Range.tab === 'pal') Range.draw(); if (Mail.tab !== 'pal') return; const s = this.s, f = this.of(this.cur); if (!f && this.cur !== 'room' && !(this.cur === 'push' && Push.ok) && !Groups.has(this.cur)) this.cur = s.fr.length && this.cur !== 'add' ? s.fr[0].c : 'add'; if (this.showing(this.cur) && this.cur !== 'g:' + Groups.mem) Link.read(q => q.app === 'messages' && q.k === (this.cur === 'add' ? 'fr_ask' : 'fr_' + this.cur)); this.tabs();
    const last = q => { const m = q.log.at(-1); return m ? (m.me ? 'あなた：' : '') + m.t : 'まだやりとりはありません'; };
    $('mlist').innerHTML = `<button data-f="room" aria-pressed="${this.cur === 'room'}" class="${Coop.on ? 'on' : ''}"><span class="cic plus">３</span><span><b>いっしょに遊ぶ</b><small>${Coop.on ? Coop.names() + 'とつながっています' : Coop.st === 'wait' ? '番号 ' + Coop.code + ' で待っています' : '番号で部屋を作る、入る'}</small></span></button><button data-f="add" aria-pressed="${this.cur === 'add'}"><span class="cic plus">＋</span><span><b>フレンドを追加</b><small>${s.on ? 'コード ' + this.fmt(s.code) : 'はじめに、ここをオンにします'}</small></span>${this.asks.length ? `<em class="num">${this.asks.length}</em>` : ''}</button>${s.on ? `<button data-f="gnew" aria-pressed="${this.cur === 'gnew'}"><span class="cic plus">＃</span><span><b>グループを作る</b><small>フレンドを招待して、みんなで会話</small></span></button>` : ''}${Push.live ? '' : Push.row()}` + [...Groups.rows(), ...s.fr.map(q => { const c = this.card(q), n = Link.unread('messages', 'fr_' + q.c), on = this.online(q.c); return { on: +on, a: q.log.at(-1)?.a || 0, h: `<button data-f="${q.c}" aria-pressed="${q.c === this.cur}" class="${on ? 'on' : ''}">${Card.icon(c)}<span><b>${c.n}</b><small>${last(q)}</small></span>${n ? `<em class="num">${n}</em>` : ''}</button>` }; })].sort((a, b) => b.on - a.on || b.a - a.a).map(q => q.h).join('') + (Push.live ? Push.row() : '');
    if (this.cur === 'room') return this.drawRoom(); if (this.cur === 'add') return this.drawAdd(); if (this.cur === 'push') return Push.draw(); if (Groups.has(this.cur)) return Groups.draw(this.cur); this.drawTalk(this.of(this.cur));
  },
  // 返事の欄は、書いている途中で消えないように、相手が替わったときだけ作り直す
  foot(k, h) { if (this.fk === k && $('mre').querySelector('[data-pk]')) return; this.fk = k; $('mre').className = 'pre'; $('mre').innerHTML = `<i data-pk hidden></i>${h}`; },
  drawRoom() {
    $('mhead').style.setProperty('--c', '#48dcf0'); $('mhead').innerHTML = '<span><b>いっしょに遊ぶ</b><small>部屋を作った人の街に、3人まで入れます</small></span>'; this.foot('room', '<p>お金はかかりません。全員が同じ番号を使います。</p>'); const h = Coop.html(), E = $('mlog'); if (E._h === h && E.querySelector('.crm')) return; const y = E._st === Coop.st ? E.scrollTop : 0; E._st = Coop.st; E._h = h; E.innerHTML = `<div class="crm">${h}</div>`; E.scrollTop = y;
  },
  drawAdd() {
    const s = this.s; $('mhead').style.setProperty('--c', '#48dcf0'); $('mhead').innerHTML = `<span><b>フレンドを追加</b><small>${s.on ? '2人ともゲームを開いていると、すぐにつながります' : 'コードを交換して、チャットと誘いを送れます'}</small></span>${s.on ? '<button data-pa="off">オフにする</button>' : ''}`; this.foot('add', '<p>お金はかかりません。登録もいりません。</p>');
    if (!s.on) { $('mlog').innerHTML = `<div class="padd"><p>オンにすると、相手を探すために外部の公開中継所へ接続し、つながった相手とは端末どうしで直接やりとりします。</p><p>つながった相手の端末には、あなたの IP アドレス（回線の番号）が伝わります。<b>コードは、知っている人にだけ教えてください。</b></p>${Push.about()}<button class="go" data-pa="on">フレンド機能をオンにする</button></div>`; return; }
    const top = `<div class="pmy"><small>あなたのコード</small><b class="num">${this.fmt(s.code)}</b><button data-pa="copy">コピー</button></div>`, asks = this.asks.map(a => `<div class="prq">${Card.view(a.card)}${Groups.shared(a.c) ? `<small>${Groups.shared(a.c)}のメンバー</small>` : ''}<button class="go" data-py="${a.c}">承認</button><button data-pn="${a.c}">断る</button></div>`).join(''), pend = s.pend.map(p => `<div class="prq wait"><span>${this.fmt(p.c)} に申請中</span><button data-pc="${p.c}">取り消す</button></div>`).join('');
    if (!$('pcode')) $('mlog').innerHTML = '<div class="padd"><div id="ptop"></div><div class="pin"><input id="pcode" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" maxlength="12" enterkeyhint="send" placeholder="相手のコード" aria-label="相手のフレンドコード"><button class="go" data-pa="ask">申請する</button></div><div id="plst"></div></div>'; $('ptop').innerHTML = top; $('plst').innerHTML = asks + pend || '<p>相手のコードを入れて申請し、相手が承認すると登録できます。</p>';
  },
  drawTalk(f) {
    const c = this.card(f), on = this.online(f.c), l = this.L.get(f.c), sure = this.sure === f.c; let d = ''; $('mhead').style.setProperty('--c', CARDCOL[c.c]); $('mhead').innerHTML = `<button class="pfc" data-pa="prof" aria-label="${c.n}のプロフィールを見る">${Card.view(c)}<i class="pfo" aria-hidden="true">›</i></button><em class="pon ${on ? 'on' : ''}">${on ? 'オンライン' : this.off(l?.seat)}</em>${on ? '' : '<button data-pa="re">つなぎ直す</button>'}<button data-pa="del">${sure ? '本当に外す' : '外す'}</button>`;
    const E = $('mlog'), end = E.scrollHeight - E.scrollTop - E.clientHeight < 60 || this.lc !== f.c; this.lc = f.c; E.innerHTML = f.log.map(m => { const q = this.day(m.a), h = q !== d ? `<p class="dy">${q}</p>` : ''; d = q; const live = m.r && on && l.room === m.r; return `${h}<div class="ms1 ${m.me ? 'me' : ''}">${m.t}${m.r && !m.me ? `<button data-pj="${m.r}" ${live ? '' : 'disabled'}>${Coop.code === m.r ? '参加しています' : live ? '参加する' : 'この誘いは終わりました'}</button>` : ''}<time class="num">${m.me && !m.ok ? (m.p ? '預けました　' : this.live(m) ? 'つながると届きます　' : '') : ''}${this.time(m.a)}</time></div>`; }).join('') || '<p class="none0">まだメッセージはありません。下から送れます。</p>'; E.insertAdjacentHTML('beforeend', Dev.row(f)); if (end) E.scrollTop = 1e6;
    this.talkFoot(f.c, on);
  },
  talkFoot(k, on) {
    this.foot(k, `<div class="pqs">${PALSAY.map((t, i) => `<button data-ps="${i}">${t}</button>`).join('')}</div><button data-pa="inv" class="inv">いっしょに遊ぶ</button><input id="ptext" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="メッセージ" aria-label="メッセージ"><button data-pa="send" class="go">送る</button>`); 
  },
  click(e) {
    const b = e.target.closest('button'), d = b?.dataset; if (!b || Mail.tab !== 'pal') return; if (Coop.click(d) || Push.click(d) || Groups.click(d)) return; if (d.pa !== 'del') this.sure = null; if (d.pa !== 'gift') Dev.sure = null; if (d.f) { this.cur = d.f; Groups.mem = null; return this.draw(); } if (d.ps) return this.say(PALSAY[d.ps]); if (d.py || d.pn) { const a = this.asks.find(a => a.c === (d.py || d.pn)); if (!a) return; if (d.py) this.accept(a); else { this.no.add(a.n); this.asks = this.asks.filter(q => q !== a); } return this.draw(); }
    if (d.pc) { Push.unask(d.pc); this.out.get(d.pc)?.leave(); this.out.delete(d.pc); this.s.pend = this.s.pend.filter(p => p.c !== d.pc); Hunter.save(); return this.draw(); } if (d.pj) return void (Coop.code !== d.pj && Coop.go(d.pj) && (this.cur = 'room', this.draw())); const f = this.of(this.cur);
    ({ prof: () => f && Prof.open(f.c), gift: () => f && Dev.gift(f), re: () => this.redo(), on: () => this.start(), off: () => this.stop(), ask: () => this.ask($('pcode').value), copy: () => { const no = () => Link.say('コピーできませんでした。コードを見て伝えてください。'); navigator.clipboard ? navigator.clipboard.writeText(this.fmt(this.s.code)).then(() => Link.say('コードをコピーしました。'), no) : no(); }, send: () => this.say(), inv: () => { const g = Groups.at(this.cur); g ? Groups.play(g) : f && this.invite(f); }, del: () => { if (!f) return; if (this.sure === f.c) return this.remove(f); this.sure = f.c; this.draw(); } })[d.pa]?.();
  },
};
