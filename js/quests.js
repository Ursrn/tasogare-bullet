// 街の仕事の追加：新しい種類、評判で解放される高難度、街角の揉め事と突然の臨時任務
Object.assign(JOBS, {
  defuse: { name: '爆弾処理', tab: 'normal', cls: 'rush', pay: 470, up: 110, n: 4, max: 4, text: d => `${d}に爆弾が3つ仕掛けられた。見張りをかわして、時間内にすべて止める。`, goal: '時間内に爆弾を3つ止める' },
  hunt: { name: '標的の一掃', tab: 'wanted', cls: 'boss', pay: 500, up: 110, n: 4, max: 4, text: d => `${d}に集まった腕利き3人だけを狙う。金色の矢印が標的。`, goal: '標的を3人倒す' },
  guard: { name: '荷物の防衛', tab: 'normal', cls: 'survive', pay: 440, up: 110, n: 0, max: 4, text: d => `${d}で立ち往生した荷を、迎えが来るまで70秒守る。`, goal: '荷物を70秒守る' },
  duel: { name: '決闘の申し込み', tab: 'wanted', cls: 'head', pay: 430, up: 90, n: 0, max: 0, text: d => `${d}で待つ、との果たし状。手下なし、1対1。`, goal: '1対1で勝つ' },
  courier: { name: '急ぎの届け物', tab: 'normal', cls: 'rush', pay: 360, up: 90, n: 0, max: 3, text: d => `${d}で荷を受け取り、時間内に届ける。戦わずに走り抜けてもいい。`, goal: '時間内に届ける' },
  riot: { name: '臨時任務', tab: '', cls: 'rush', pay: 420, up: 120, n: 6, max: 4, text: () => '目の前に現れた一団を、その場で追い払う。', goal: '襲ってきた一団を倒す' },
  purge: { name: '私兵の一掃', tab: 'dire', cls: 'dire', pay: 0, up: 0, n: 12, max: 6, text: d => `${d}に集まった黒幕の私兵を全員倒す。`, goal: '全員倒す' },
  shadow: { name: '黒幕の刺客', tab: 'dire', cls: 'dire', pay: 0, up: 0, n: 6, max: 5, text: d => `${d}に現れた刺客を倒す。`, goal: '刺客を倒す' },
  trio: { name: '三つの影', tab: 'dire', cls: 'dire', pay: 0, up: 0, n: 5, max: 6, text: d => `${d}に刺客が3人。`, goal: '刺客を3人倒す' },
});
const DUEL = [{ name: '早撃ちのクロウ', geo: 0, hp: 560, burst: 1, dmg: 1.15, type: 'gun', T: { rest: [.35, .8], spd: 1.15 } }, { name: '白刃のセツ', geo: 12, hp: 520, burst: 2, dmg: 1.05, type: 'shade' }, { name: '花火のイト', geo: 10, hp: 640, burst: 3, dmg: 1, type: 'gun', T: { toss: 1 } }, { name: '突進のリキ', geo: 7, hp: 620, burst: 1, dmg: 1, type: 'rush', T: { aim: 0 } }];
// 高難度。req は受けるのに必要な評判レベル、hard は危険度（6から8）
const DIRE = [
  { id: 'd1', kind: 'purge', title: '黒幕の私兵団', req: 5, hard: 6, lv: 10, pay: 3600, mix: ['gun', 'gun', 'shield', 'bomber', 'heavy', 'sniper', 'rush'], text: 'シグレの上に、まだ誰かいる。その誰かが、金で集めた12人。' },
  { id: 'd2', kind: 'shadow', title: '刺客「無銘」', req: 6, hard: 6, lv: 10, pay: 4800, mix: ['shade', 'gun', 'sniper', 'gun'], boss: { name: '無銘', geo: 13, hp: 3200, burst: 3, dmg: 1.3, type: 'shade' }, text: '黒幕が最初によこした刺客。名前も顔も、記録がない。' },
  { id: 'd3', kind: 'trio', title: '三つの影', req: 8, hard: 7, lv: 11, pay: 6600, mix: ['gun', 'bomber', 'sniper', 'rush'], text: '同じ顔、同じ歩幅の刺客が3人。金色の矢印を先に落とせ。' },
  { id: 'd4', kind: 'shadow', title: '「鉄槌」のガンテツ', req: 9, hard: 7, lv: 12, pay: 8000, mix: ['heavy', 'shield', 'rush', 'bomber'], boss: { name: '鉄槌のガンテツ', geo: 15, hp: 5000, burst: 9, dmg: 1, type: 'heavy' }, text: '黒幕の取り立て役。通りごと削る機関銃を、片手で持つ。' },
  { id: 'd5', kind: 'shadow', title: '「鴉」が鳴く夜', req: 12, hard: 8, lv: 14, pay: 12000, mix: ['shade', 'sniper', 'bomber', 'shade'], boss: { name: '鴉', geo: 14, hp: 5400, burst: 5, dmg: 1.4, type: 'shade' }, text: '黒幕の声を、直接聞ける唯一の刺客。戻った賞金稼ぎは、まだいない。' },
];
const dangerDots = lv => `<span aria-label="危険度 ${lv}">${lv > 5 ? `<b class="dire">${'◆'.repeat(lv - 5)}</b>` : ''}${'●'.repeat(Math.min(5, lv))}${'○'.repeat(Math.max(0, 5 - lv))}</span>`;
Object.assign(MINATO.kind, {
  defuse: ['時計の音が三つ、少しずつずれて聞こえます。', '赤い線か青い線か、なんて聞かないでくださいね。長押しで止まります。', '見張りは後回しで大丈夫。爆弾が先です。'],
  hunt: ['金色の矢印が標的です。ほかの人は、あいさつ程度で。', '腕利きが三人、同じ店でお茶。……嫌なお茶会ですね。', '三人の得意技はばらばらです。服の色を見て、戦い方を変えて。'],
  guard: ['荷物の中身は聞かないでほしい、だそうです。聞きました。お米です。', '箱のそばを離れすぎないで。撃たれるのは、あなたより箱です。', '迎えのトラック、七十秒で着くそうです。渋滞がなければ。'],
  duel: ['果たし状、達筆でした。額に入れてもいいくらい。', '一対一だそうです。……カメラで見ているのは、数に入りませんよね。', '相手も緊張しています。朝から三回、道を聞いてますから。'],
  courier: ['走ってもいいし、車でもいいです。速ければ何でも。', '途中で待ち伏せがありそうです。相手にしなくても構いません。', '「割れ物」って書いてあります。気持ちだけ、そっと。'],
  purge: ['sad|手配書に名前がありません。雇い主の欄も、黒く塗られています。', '装備が全員ばらばらです。服の色で、動きを読んで。'],
  shadow: ['sad|この人たち、賞金が目当てじゃありません。目当ては、あなたです。', 'sad|シグレさんより上の人から、直接の指示だそうです。', '私のところにも、無言の電話がありました。……平気です。続けましょう。'],
  trio: ['sad|三人とも、足音がひとつぶんしか聞こえません。', '跳んだあと、ほんの少し止まります。そこです。'],
});
for (const [k, L] of Object.entries({ lv: ['sad|丸では足りなくて、印を増やしました。そういう仕事です。', 'angry|止めても行くんですよね。だったら、最後まで無線を切らないでください。', 'sad|この封筒、所長と私しか開けていません。あなたで三人目です。'], take: ['sad|受理……しました。全部のカメラを、あなたに向けます。', '街の灯り、今夜はひとつも消させません。行ってらっしゃい。'], win: ['surprise|勝った……。勝ちました！　所長、勝ちましたよ！', 'smile|黒幕さん、いまごろ次の便せんを探してますね。……おかえりなさい。'], lose: ['sad|生きて戻った人がいない相手です。戻ったあなたの勝ち、でもいいですか。', 'sad|手口は全部、録りました。次は、向こうが怖がる番です。'], end: ['surprise|この報告書、金庫に入れます。あなたの名前は、まだ伏せておきますね。', 'smile|黒幕の手が、一本減りました。……お茶、特別なほうを出します。'] })) MINATO[k].push(L);
Minato.lvOf = m => m.type === 'endless' ? 0 : clamp(m.hard || Math.min(5, Math.ceil((m.lv || 1) / 2)), 1, 6);
RADIO.cargo = ['minato', 3, 12, 'surprise|荷物が撃たれています！　敵を引きはがして！', '箱がへこんできました。近い敵から！']; RADIO.bomb = ['minato', 2, 0, 'ひとつ停止。残りの音を追って。', 'smile|止まりました。手つきがいいですね。'];
RADIO.bombT = ['minato', 3, 60, 'surprise|あと三十秒です！　見張りは無視して、爆弾へ！'];
const Quest = {
  bombs: [], cargo: null,
  // 道具の見た目。初めて使うときに作る
  bomb(i) { return this.bombs[i] ||= (() => { const b = new Builder(), g = new THREE.Group(); b.add('m', rbox(.5, .3, .36, .04), xf(0, .16, 0), 0x2a2a34); for (const x of [-.14, 0, .14]) b.add('m', CylZ(.055, .055, .4, 12), xf(x, .36, 0), 0xd8304a); b.add('m', rbox(.22, .1, .06, .01), xf(0, .3, .22, -.3), 0xe8e4ea); g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); const l = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, .3, .3) })); l.position.set(0, .48, 0); const r = new THREE.Mesh(new THREE.RingGeometry(.8, .9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, .4, .4), transparent: true, opacity: .8, depthWrite: false })); r.position.y = .06; g.add(l, r); g.lamp = l; g.ring = r; G.scene.add(g); return g; })(); },
  crate() { return this.cargo ||= (() => { const b = new Builder(), g = new THREE.Group(); for (const [x, y, z, s, c] of [[0, .5, 0, 1, 0xc89458], [.95, .4, .2, .8, 0xb07c44], [-.2, 1.32, .05, .64, 0xd8a868], [-.9, .36, -.25, .72, 0xa87440]]) { b.add('m', rbox(s, s, s, .03), xf(x, y, z, 0, x * .3), c); b.add('m', rbox(s * 1.02, s * .14, s * 1.02, .01), xf(x, y, z, 0, x * .3), 0xff5a3c); } g.add(new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' }))); g.children[0].castShadow = true; G.scene.add(g); return g; })(); },
  tidy() { Pair.tidy(); for (const b of this.bombs) if (b) b.visible = false; if (this.cargo) this.cargo.visible = false; this.act = null; },
  open(R, j) { j.stage = 'on'; for (const e of G.enemies) if (e.alive && !e.see && !e.isBoss) { e.alive = false; e.root.visible = false; } Radio.say('near'); },
  // 仕事が始まっている場所での、増援の補充
  fill(R, j, mine, max, r = 28) { if (j.left > 0 && mine.length < max && (R.spT = (R.spT || 0) - G.dt) < 0) { R.spT = rand(1.5, 3.2); const e = R.tag(R.foe({ x: j.x, z: j.z }, r)); if (e) { e.home.r = 16; j.left--; Radio.say('more'); } } },
  defuse(j, dt, D, mine) {
    const R = Roam, P = Duo.who(j); if (j.stage === 'go') { if (D > 60) return; Quest.open(R, j); j.got = 0; j.time = (j.secs || 125) + (j.sudden ? -10 : 0); const L = []; for (let i = 0; i < 60 && L.length < 3; i++) { const q = World.pos(World.around(j.x, j.z, 26)); if (L.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 11) && World.path(j.x, j.z, q.x, q.z).length) L.push(q); } j.pts = L; j.need = L.length; L.forEach((q, i) => { const b = q.m = Quest.bomb(i); b.position.set(q.x, 0, q.z); b.visible = true; q.k = 0; }); for (let i = 0; i < 4; i++) { const q = L[i % L.length]; const e = R.tag(R.foe(q, 5, !j.sudden)); if (e && j.sudden) e.home.r = 14; } G.banner('爆弾処理', `${mmss(j.time)} 以内に${L.length}つ止めろ`); return; }
    j.time -= dt; if (j.time < 30) Radio.say('bombT'); for (const q of j.pts) if (!q.ok) { const f = (G.time * (j.time < 30 ? 4 : 1.6)) % 1; q.m.lamp.scale.setScalar(f < .3 ? 1.6 : .7); q.m.ring.scale.setScalar(1 + f * .3); if (f < q.f && Math.hypot(q.x - P.x, q.z - P.z) < 16) Sound.play('blip', { vol: .4, rate: 1.6, pos: new V3(q.x, .4, q.z), ref: 5 }); q.f = f; }
    if (j.time <= 0) { for (const q of j.pts) if (!q.ok) { G.explode(new V3(q.x, .5, q.z)); Duo.fx('boom', q.x, .5, q.z); } return R.fail('爆発を止められなかった'); }
    const q = j.pts.find(q => q.k > 0 && !q.ok); if (q) { if (Duo.dist(q) > 2.4) { q.k = 0; $('prog').hidden = true; G.feed('離れたので止まった'); } else { q.k += dt; $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${clamp(q.k / 2.2, 0, 1)})`; if (q.k > 2.2) { q.ok = 1; q.m.visible = false; $('prog').hidden = true; j.got++; j.left = Math.min(4, (j.left || 0) + 2); Sound.play('coin', { vol: .6 }); G.banner(`爆弾を停止 ${j.got}/${j.need}`, `残り ${mmss(j.time)}`); if (j.got >= j.need) return R.done(); Radio.say('bomb'); R.alert(P, 30); } } }
    if (j.got) Quest.fill(R, j, mine, 4);
  },
  hunt(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 74) return; Quest.open(R, j); const T = j.marks ? j.marks.slice() : j.kind === 'trio' ? ['shade', 'shade', 'shade'] : ['shield', 'sniper', 'bomber', 'heavy', 'rush'].sort(() => Math.random() - .5).slice(0, 3); j.need = 0; for (const k of T) { const e = Quest.want(R, j, k, 10, true); if (e) { e.goal = true; e.hp *= j.kind === 'trio' ? 4.2 : 1.7; e.maxHp = e.hp; j.need++; } } for (let i = 0; i < 3; i++) if (R.tag(R.foe(j, 11, true))) j.left--; return; }
    const n = mine.filter(e => e.goal).length; j.got = j.need - n; if (!n) return R.done(); if (mine.some(e => !e.calm)) Quest.fill(R, j, mine, j.J.max); if (D > 130 && (j.t += dt) > 12) R.fail('現場を離れた');
  },
  want(R, j, k, r, calm) { const keep = j.mix; j.mix = [k]; const e = R.tag(R.foe(j, r, calm)); j.mix = keep; if (e && e.T.id !== k) { e.want = k; Foes.dress(e, j.lv); } return e; },
  guard(j, dt, D, mine) {
    const R = Roam; if (j.stage === 'go') { if (D > 74) return; Quest.open(R, j); const c = Quest.crate(); c.position.set(j.x, 0, j.z); c.visible = true; j.hp = 100; j.gauge = 0; return; }
    if (!j.live) { if (D < 11) { j.live = 1; R.vip = { p: new V3(j.x, 0, j.z), chestP: new V3(j.x, .9, j.z) }; G.banner('荷物を守れ', '迎えが来るまで' + (j.secs || 70) + '秒'); j.left = 99; R.spT = 1; } return; }
    j.gauge += dt; $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${j.gauge / (j.secs || 70)})`; $('bossbar').hidden = false; $('bossbar').classList.add('ally'); $('bossname').textContent = '荷物'; $('bossfill').style.transform = `scaleX(${clamp(j.hp / 100, 0, 1)})`; if (j.hp <= 0) return R.fail('荷物が壊された'); Quest.fill(R, j, mine, Math.min(j.J.max, 2 + (j.gauge > 20) + (j.gauge > 45) + (j.gauge > 70)), 30); if (j.gauge >= (j.secs || 70)) return R.done(); if (D > 60 && (j.t += dt) > 12) R.fail('現場を離れた');
  },
  courier(j, dt, D, mine) {
    const R = Roam, P = G.player.p; if (j.stage === 'go') { if (D > 4.5) { const c = Quest.crate(); if (D < 60 && !c.visible) { c.position.set(j.x, 0, j.z); c.visible = true; } return; } j.stage = 'on'; j.to = R.spot(j.x, j.z, 110, 170) || R.spot(j.x, j.z, 60, 190); if (!j.to) return R.fail('届け先と連絡がつかない'); const L = World.path(j.x, j.z, j.to.x, j.to.z); j.way = L; j.len = L.length || 120; j.limit = Math.round(j.len / 4.1 + 16); Quest.crate().visible = false; Sound.play('swap', { vol: .7 }); G.banner('荷物を受け取った', `${mmss(j.limit)} 以内に届けろ`); return; }
    const l = Duo.dist(j.to); if (!j.amb && l < j.len * .55) { j.amb = 1; const w = j.way[clamp(j.way.length * .7 | 0, 0, j.way.length - 1)] || j.to; for (let i = 0; i < Math.min(3, 1 + j.d.danger); i++) { const e = R.tag(R.foe(w, 10)); if (e) e.home = { x: w.x, z: w.z, r: 16 }; } Radio.say('more'); } if (l < 4.5) return R.done();
  },
  goal(j) {
    if (Pair.is(j)) return Pair.goal(j); if (Book.GOAL[j.kind]) return Book.GOAL[j.kind](j);
    const n = G.enemies.filter(e => e.alive && e.job).length; return j.kind === 'defuse' ? `爆弾 ${j.got}/${j.need}　${mmss(Math.max(0, j.time))}` : j.kind === 'hunt' || j.kind === 'trio' ? `標的 ${j.got || 0}/${j.need}` : j.kind === 'guard' ? j.live ? `荷物を守る　あと${Math.ceil((j.secs || 70) - j.gauge)}秒` : '荷物のそばへ' : j.kind === 'courier' ? `届け先まで ${Roam.far(j.to)}m　${mmss(j.limit)}` : '';
  },
  // 目印を出す先
  aim(j) { if (Pair.is(j)) return Pair.aim(j); if (Street.is(j)) return Street.aim(j); if (j.kind === 'march' || (j.kind === 'stand' && !j.live)) return j; if (j.kind === 'defuse') return j.pts.filter(q => !q.ok).sort((a, b) => Roam.far(a) - Roam.far(b))[0]; if (j.kind === 'courier') return j.to; if (j.kind === 'guard') return j; return null; },
  // 近くで調べられるもの
  near(P) { const j = Roam.job; if (Pair.is(j)) return Pair.near(P); if (j?.kind !== 'defuse' || j.stage !== 'on') return null; const q = j.pts.find(q => !q.ok && !q.k && Math.hypot(q.x - P.x, q.z - P.z) < 2.1 && P.y < 1.2); return q && { id: 'bomb' + q.x, act: 'bomb', q, label: '爆弾を止める' }; },
  // その場で始まる臨時任務
  burst(kind, at, o = {}) {
    const R = Roam, d = districtAt(at.x, at.z), j = R.make(kind, d, false, { at, title: '臨時任務', ...o }); if (!j) return null; j.sudden = true; j.life = 999; j.burst = 1; R.job = j; R.pin = null; Offer.hide(); G.hurtN = 0; Sound.play('down', { vol: .8 }); Sound.play('rare', { vol: .4 }); Post.burst(.9); G.shake(.3); G.later(1.7, () => { if (R.job === j) G.banner(j.title + '!!', `${j.J.goal}　${yen(j.reward)}`); }); Radio.cutin('臨時任務', Folk.portrait('minato', 'surprise'), o.cry || 'その場で対応をお願いします！'); Radio.push('minato', 'surprise|' + (o.say || '応援は間に合いません。お願いします！'), 3); return j;
  },
  // 高難度は、いつも掲示板に並べておく。評判が足りなければ受けられない
  dire() { const L = Roam.list, ds = DISTRICTS.filter(d => d.foes && d.danger > 1); for (const t of DIRE) if (!L.some(j => j.id === t.id) && Roam.job?.id !== t.id) { const j = Roam.make(t.kind, pick(ds), false, { foe: t.boss, title: t.title, text: t.text, pay: t.pay, hard: t.hard, lv: t.lv }); if (j) L.push(Object.assign(j, { id: t.id, req: t.req, mix: t.mix, face: t.boss?.geo ?? (t.kind === 'trio' ? 12 : 11) })); } },
  // 受けられないときの札。k を渡すと、絵の上に出すほう
  lock(j, k) { return k ? `評判 Lv.${j.req}<small>いま Lv.${Life.level()}</small>` : `Lv.${j.req} から`; },
  open2(j) { return !j.req || (j.bk?.at ? Life.peak() : Life.level()) >= j.req; },
};
for (const k of ['defuse', 'hunt', 'guard', 'courier']) Quest[k].own = 1; Quest.trio = Quest.hunt;
Roam.DO.bomb = s => { if (Duo.guest) Duo.send('ak', ['bomb', Roam.job.pts.indexOf(s.q)]); s.q.k = .01; Sound.play('pin', { vol: .7 }); };
Roam.ACT.bomb = 'M8 8l8 8M16 8l-8 8M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18';

// ---- 街角の揉め事。仲裁すると丸く収まることも、そのまま臨時任務になることもある ----
const QUARRELS = [
  { a: ['会社員', 'angry|そっちがぶつかってきたんでしょう！　卵が全部だめになったんですよ！'], b: ['配達員', '「信号は青だった！　卵を頭にのせて歩くほうが悪い！」'], ch: [['卵の代金は、荷主の保険で出る', 1, 'smile|……出るんですか？　なんだ。怒って損しました。すみません、大きな声で。'], ['ふたりとも前を見ていなかった', 1, 'n|……それは、まあ。はい。おあいこ、ですかね。'], ['次は卵を足に巻け', 0, 'angry|真面目に聞いてください！　……もういいです、なんだか馬鹿らしくなってきた。']] },
  { a: ['行列の客', 'angry|割りこみですよ、割りこみ！　この人、さっきまでいなかった！'], b: ['もうひとりの客', '「トイレに行ってただけだ！　前の人に声もかけた！」'], ch: [['前の人に聞いてみよう', 1, 'surprise|……本当に頼まれてたんですか。ごめんなさい。先、どうぞ。'], ['並び直すまでに売り切れるぞ', 1, 'surprise|えっ、もうそんなに？　……休戦！　休戦です！'], ['ふたりとも後ろへ', 0, 'sad|そんなあ……。もう一時間並んだのに。']] },
  { a: ['散歩中の人', 'angry|この子の名前はシラタマです！　三年前からシラタマ！'], b: ['近所の人', '「うちではクロマメって呼んでる！　返事もする！」'], ch: [['猫は両方の名前で得をしている', 1, 'smile|……ご飯も二回もらってたのね。道理で丸いと思った。'], ['本人に決めてもらおう', 1, 'surprise|あ、逃げた。……呼ぶなってことですね。'], ['どう見てもタマだ', 0, 'angry|三人目が増えただけじゃないですか！']] },
  { a: ['学生', 'angry|それ、おれの傘！　柄に傷があるだろ！'], b: ['通行人', '「同じ傷なら、うちのにもある。ほら、ここ」'], ch: [['名前が書いてないか見てみろ', 1, 'surprise|……「ドウジマ」。どっちのでもないじゃん！　返しに行こう、一緒に。'], ['晴れたら忘れる話だ', 1, 'smile|……確かに。先週も、別の傘で同じことしてたわ。'], ['相合い傘で帰れ', 0, 'sad|それだけは、いやだ。']] },
  { a: ['買い物客', 'angry|お釣りが足りないの。数えたのよ、三回も！'], b: ['露店の主', '「四回数えて渡した！　言いがかりだよ！」'], ch: [['手袋の中を見てみろ', 1, 'surprise|……あった。やだ、ごめんなさい。お詫びにもうひとつ買うわ。'], ['足りない分は出そう', 1, 'sad|そんな、あなたに払わせるつもりじゃ……。もういいわ、私の数え違いかも。'], ['五回目を数えろ', 0, 'angry|もう日が暮れちゃうわよ！']] },
  { a: ['弟らしい人', 'angry|兄ちゃんはいつもそうだ！　金を借りる相手くらい選べよ！'], b: ['兄らしい人', '「選んだ結果が、あの人たちだったんだ……」'], loan: 1, ch: [['まずは相手の名前を聞こう', 1, 'n|……駅裏の金貸しです。でも、話したら少し落ち着きました。ちゃんと届けを出します。'], ['ミナトに相談しろ。力になる', 1, 'smile|賞金稼ぎの事務所に？　……はい。行ってみます、兄ちゃんと。'], ['借りた分だけ働け', 0, 'sad|それは、そうなんですけど……。']] },
];
const Quarrel = {
  cur: null, t: 40, n: 0,
  ok() { const P = G.player.p, w = areaAt(P.x, P.z); return Roam.on && !Coop.on && !Roam.job && !Roam.fight && G.safe && !City.here && !G.rider && Math.abs(P.y) < .5 && !Offer.cur && !(w?.hot); },
  tick(dt) {
    const c = this.cur, P = G.player.p; if (!c) { if ((this.t -= dt) > 0) return; this.t = 6; if (!this.ok()) return; const w = Folk.walkway(P.x, P.z, 15, 34); if (w) this.begin(w); return; }
    if (!c.p.busy || !c.q.busy) { this.cur = null; this.t = rand(90, 160); return; } const d = Math.hypot(c.p.p.x - P.x, c.p.p.z - P.z); if (c.done || Roam.job) return; if (d < 16 && !c.told) { c.told = 1; G.feed('言い争う声が聞こえる'); } if ((c.life -= dt) < 0 && d > 20 || d > 75) this.stop();
  },
  begin(w) {
    const D = QUARRELS, i = this.last = ((this.last ?? Math.random() * D.length | 0) + 1 + (Math.random() * (D.length - 1) | 0)) % D.length, S = D[i], v = w.v, p = Folk.hire(null, w.x - (v ? 0 : .7), w.z - (v ? .7 : 0)); if (!p) return; const q = Folk.hire(null, w.x + (v ? 0 : .7), w.z + (v ? .7 : 0)); if (!q) return Folk.free(p);
    const c = this.cur = { p, q, S, life: 100, x: w.x, z: w.z }; [p, q].forEach((a, i) => { const b = i ? p : q; a.name = i ? S.b[0] : S.a[0]; a.mute = false; a.face2(Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z), 9, 9); a.busy = dt => { if (c.hide) { a.post = 'fear'; a.mood = 'sad'; a.say = false; a.crouch = damp(a.crouch, .9, 6, dt); return; } if (Talk.p === a) return; a.face2(Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z), dt, 5); a.gaze(b.p, dt); const on = !c.done && Math.sin(G.time * 1.7) > 0 === !i; a.say = on; a.mood = c.done ? 'n' : 'angry'; a.post = on ? 'hip' : 'cross'; }; a.talk = () => this.talk(); });
  },
  talk() {
    const c = this.cur; if (!c || c.done) return; const S = c.S, boom = this.boom(c), after = i => { if (boom) return 'boom'; const [, good] = S.ch[i]; c.done = 1; Life.stat('peace'); if (good) { Life.gain(10); if (Math.random() < .6) { const n = 60 + (Math.random() * 5 | 0) * 20; Hunter.earn(n); Hunter.save(); Talk.note(`お礼に ${yen(n)} もらった`); } } return 'r' + i; };
    const nodes = { a: { t: [S.a[1], 'もうひとりが言い返す。' + S.b[1]], ch: S.ch.map((q, i) => [q[0], 'r' + i, { do: () => after(i) }]) }, boom: { t: ['surprise|それは……え？　いまの音、なに……？'], ch: [['伏せていろ', null]] } }; S.ch.forEach((q, i) => { nodes['r' + i] = { t: [q[2]], ch: [['じゃあ、これで', null]] }; });
    let hit = 0; const go = nodes.boom; go.do = () => { hit = 1; Sound.play('stone', { vol: .8 }); }; Talk.open(c.p, { start: [[null, 'a']], nodes }, { quick: 1, end: () => { if (hit) this.erupt(c, boom); else if (c.done) setTimeout(() => this.stop(c), 2500); else c.life = Math.max(c.life, 30); } });
  },
  // 臨時任務になるかどうか。最初の1件は必ず起きる。極光市と休戦の区画、報告が3件たまっているときは起きない
  boom(c) {
    if (Hunter.packed() || cityOf(c.x)) return null; if (Hunter.s.brawl && Math.random() > .55) return null; const lv = Life.level(), L = ['riot', 'riot', 'chase', 'defuse']; if (lv >= 4) L.push('shade'); return !Hunter.s.brawl || c.S.loan ? 'riot' : pick(L);
  },
  erupt(c, k) {
    Hunter.s.brawl = (Hunter.s.brawl || 0) + 1; c.done = 1; c.hide = 1; c.p.mute = c.q.mute = true; const at = { x: c.x, z: c.z }; let j;
    if (k === 'riot') j = Quest.burst('riot', at, { say: c.S.loan ? '取り立て屋の一団が、そのふたりを追って来ます！　守ってあげて！' : '武装した一団が、騒ぎに乗じて押し寄せてきます！　ここで食い止めて！', cry: '武装集団がこっちへ来ます！' }); if (j && Hunter.s.brawl < 2) j.mix = ['gun', 'gun', 'gun', 'rush'];
    if (k === 'shade') { j = Quest.burst('riot', at, { k: 1.8, hard: 5, title: '臨時任務・刺客', say: '揉め事は囮です！　黒幕の刺客が、あなたを囲んでいます！', cry: '罠です。狙いはあなた！' }); if (j) { j.mix = ['shade', 'gun', 'shade']; j.left = 5; j.lv = 7; } }
    if (k === 'defuse') j = Quest.burst('defuse', at, { say: '片方の鞄から、時計の音がします！　このあたりに爆弾が三つ！', cry: 'その鞄、爆弾です！' });
    if (k === 'chase') { j = Quest.burst('chase', at, { say: '照合できました。その人、手配中の運び屋です！　追って！', cry: 'その人、手配犯です！' }); if (j) j.run = c.q; }
    this.t = rand(140, 220); if (!j) this.stop();
  },
  stop(c = this.cur) { if (!c) return; for (const a of [c.p, c.q]) { a.talk = null; if (a.busy) Folk.free(a); } if (this.cur === c) this.cur = null; this.t = Math.max(this.t, rand(80, 150)); },
};
