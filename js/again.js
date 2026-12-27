// 失敗した依頼に、その場でもう一度挑む。倒れてセーフハウスに戻ったあとでも、現場の近くから始められる
// 受けたときの内容を控えておき、失敗したら画面の下で聞く。聞かれたときに押しそびれても、依頼の画面から挑める
const Again = {
  j: null, SEC: 20,
  // 受けた直後の控え。場所の動く依頼（追跡、護衛）もあるので、始まる前に取る
  keep(j) { if (!j || j.mir || j.J.tab === 'pair' || j.J.tab === 'trio') return; j.n0 = Roam.note(j); },
  // 失敗した。t: 理由
  lost(j, t = '') {
    this.j = null; if (!j?.n0 || Duo.guest || /去って|中断/.test(t)) return; const o = JSON.parse(JSON.stringify(j.n0)); delete o.sudden; delete o.life; if (inFugyo(o.x)) return; // 旧払暁市の中へは、近道で戻れない
    const q = Roam.build(o); if (!q) return; this.j = q; G.later(1.6, () => this.ask());
  },
  ask() { const j = this.j; if (!j || Roam.job || Offer.cur || Coop.place || Race.on || G.state !== 'play' || !Roam.on) return; Offer.ask({ title: 'もう一度挑みますか', text: `${j.title}　${j.d.name}　${yen(j.reward)}`, no: 'やめておく', yes: 'もう一度', sec: this.SEC, job: 1, f: y => { if (y) this.go(); } }); },
  // 現場の手前へ移って、同じ依頼を受けなおす
  go() {
    const j = this.j; if (!j || G.fading || !Roam.on) return; if (Roam.locked() || Fz.out) { this.say(Fz.out ? 'ここからは移れない。旧払暁市を出てから' : '戦いが終わってから'); return; } if (Hunter.packed() && !j.saga) return this.say('先に、事務所で仕事の報告を'); const q = Roam.spot(j.x, j.z, 82, 104) || Roam.spot(j.x, j.z, 76, 130); if (!q) return this.say('道が見つからなかった'); this.j = null; if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; }
    const yaw = Math.atan2(q.x - j.x, q.z - j.z); if (Duo.host) for (const m of Coop.here) Duo.send('ak', ['again', coRnd(q.x), coRnd(q.z), coRnd(yaw, 1000), j.title], m); this.ride({ x: q.x, z: q.z, yaw }, () => { if (!Roam.job) Roam.take(j); });
  },
  say(t) { G.feed(t); if (Link.is(G.state)) Link.say(t); Sound.play('dry', { vol: .5 }); },
  ride(a, f) { Sound.play('train', { vol: .5 }); G.fade(() => { Range.out(); Hall.out(); Base.out(true); G.player.hp = G.maxHp; Roam.arrive(a); f?.(); }); },
  // 街を貸している人がもう一度挑む。ついて行くかは自分で決める
  called(d) { const x = coNum(d[1], CITY.x0, CITY.x1), z = coNum(d[2], CITY.z0, CITY.z1), c = World.cell(x + (Coop.no > 1 ? -1.6 : 1.6), z + 1.2), at = World.pos(World.grid[c] ? World.near(c) : c); Offer.ask({ title: '仲間がもう一度挑みます', text: Card.text(d[4], 24), no: '残る', yes: '一緒に行く', sec: 14, f: y => { if (!y || Roam.locked() || Race.on || Fz.out) return; this.ride({ ...at, yaw: coNum(d[3], -7, 7) }); } }); },
  // 依頼の画面の上に出す1行
  row() { const j = this.j; return j && !Roam.job && !Duo.guest ? `<span><b>さっきの依頼</b>${j.title}　${yen(j.reward)}</span><button data-a="again">もう一度挑む</button>` : ''; },
};
{ const f = Roam.fail; Roam.fail = function (t) { const j = this.job; f.call(this, t); if (j) Again.lost(j, t); }; }
