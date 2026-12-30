// 物語「長い夜」：全4章。相棒と黒幕を追い、章の山場で大型ボスと戦う
// 進み具合は Hunter.s.saga（ch: いまの章 1から5、st: 章の中の段、won: 倒した大型の数、parry: 大型相手に見切った回数）
CAST.yonaga = { name: 'ヨナガ', org: '極光市　灯務局長', bio: '極光市の灯りを一手に預かる男。二十年、極光市は一晩も暗くなったことがない。その代わりに暗くなった場所を、彼は地図で指せる。', col: '#b58aff', v: .74, look: { top: 0x1c1a38, inn: 0xf0ecfa, pants: 0x1a1830, tie: 0xb58aff, coat: 1, hair: 0xe4e0f4, tip: 0x9a8ad0, hs: 'slick', eye: 'narrow', glasses: 'clear', iris: ['#2a1a5a', '#b08af8'], skin: 0xf6e4e0, old: 1, h: 1.04 }, at: { get dawn() { return Saga.host(); }, get noon() { return Saga.host(); }, get dusk() { return Saga.host(); }, get night() { return Saga.host(); } }, more: [[() => Saga.over(), '倒れたあと、最初に尋ねたのは街の灯りの数だったという。全部点いていると聞いて、黙ってうなずいた。']] };
JOBS.titan = { name: '大型の討伐', tab: 'saga', cls: 'dire', pay: 0, up: 0, n: 0, max: 5, text: d => `${d}に現れた大型の相手を倒す。`, goal: '大型の相手を倒す' };
MINATO.kind.titan = ['sad|計測器の針が、振り切れたままです。', '赤い模様が満ちた瞬間に、来ます。ぎりぎりでかわせば、向こうの体勢が崩れます。'];
const CHAPS = [
  { no: '第一章', name: '灯りの行き先', boss: 'iron', pay: 2500, again: 10000, hard: 3, lines: '無人の重機が、夜ごと街灯を食べている。',
    steps: [{ talk: 'jin', goal: 'ジンの話を聞く' }, { job: { x: 150.5, z: -59.5, d: 'works', pre: 'sweep', n: 6, lv: 4, who: 'jin', title: '街灯を食うもの', text: '工業地区の空き地へ。居座る連中の奥に、街灯を食う重機がいる。' } }, { talk: 'doujima', goal: 'ドウジマに残骸のことを聞く' }] },
  { no: '第二章', name: '灯を喰う蛾', boss: 'moth', pay: 3500, again: 12000, hard: 4, lines: '沖から来る何かが、観覧車の灯りを吸っている。',
    steps: [{ talk: 'nagi', goal: '港のナギを訪ねる' }, { job: { x: -79.5, z: 127.5, d: 'bay', pre: 'guard', n: 0, lv: 5, who: 'nagi', title: '観覧車を守る夜', text: '予備の電源を45秒守り、灯りに寄ってくる蛾を落とす。' } }, { talk: 'nagi', goal: 'ナギと残骸を調べる' }] },
  { no: '第三章', name: '名前のない注文書', boss: 'wolf', pay: 5000, again: 15000, hard: 5, lines: '部品を打った鍛冶。手を焼いた技師。消された名前。',
    steps: [{ talk: 'ritsu', goal: '鉄火のリツに部品を見せる' }, { talk: 'kuroe', goal: '夕闇市のクロエに話を聞く' }, { job: { x: -310.5, z: -71.5, d: 'yami', pre: 'sweep', n: 8, lv: 7, mix: ['gun', 'gun', 'sniper', 'shield', 'bomber', 'shade'], who: 'kuroe', title: '番犬の巣', text: '積層団地に、秘密を守る四つ足がいる。追っ手をさばき、番犬を倒す。' } }, { talk: 'kuroe', goal: 'クロエに録音を届ける' }] },
  { no: '終章', name: '長い夜', boss: 'king', pay: 9000, again: 25000, hard: 8, lines: '一晩も暗くならない街の、灯りの持ち主。',
    steps: [{ talk: 'rei', goal: '極光市のレイに会う' }, { talk: 'yonaga', goal: 'ヨナガと話す' }, { job: { x: 4.5, z: 130.5, d: 'bay', pre: 'sweep', n: 6, lv: 9, mix: ['shade', 'gun', 'heavy', 'bomber', 'gun'], who: 'yonaga', title: '長い夜', text: '観覧車の下で、極夜が立ち上がる。街の灯りを取り戻す、最後の夜。' } }, { talk: 'gonzo', goal: 'ゴンゾウに報告する' }] },
];
const first1 = k => Life.s.heard['met_' + k] === 1; // 初対面かどうか（話しはじめた時点で1になっている）
const Saga = {
  get s() { return Hunter.s.saga; },
  fresh() { return { ch: 1, st: 0, won: {}, parry: 0, told: 0 }; },
  load(o) { const s = this.fresh(), n = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0; if (o && typeof o === 'object') { s.ch = clamp(n(o.ch), 1, CHAPS.length + 1); s.st = CHAPS[s.ch - 1] ? Math.min(n(o.st), CHAPS[s.ch - 1].steps.length - 1) : 0; for (const c of CHAPS) if (n(o.won?.[c.boss])) s.won[c.boss] = n(o.won[c.boss]); s.parry = n(o.parry); s.told = o.told ? 1 : 0; } return s; },
  over() { return this.s.ch > CHAPS.length; }, chap() { return CHAPS[this.s.ch - 1]; }, step() { return this.chap()?.steps[this.s.st]; },
  // いま話すべき相手か。st を渡すと、その章のその段だけを調べる
  at(k, ch, st) { const q = this.step(); return q?.talk === k && (!ch || (this.s.ch === ch && this.s.st === st)); },
  host() { return this.at('yonaga') ? [357, -57, 2.7, '極光庁の前庭', 'hip'] : null; },
  // 段を進める。次が人なら、その人の居場所に印をつける
  next() {
    const s = this.s; s.st++; Roam.pin = null; if (s.st >= this.chap().steps.length) { const c = this.chap(); s.ch++; s.st = 0; Press.add({ c: '事件', w: PRESS[c.boss][0], t: PRESS[c.boss][1], b: PRESS[c.boss][2] }); if (this.chap()) setTimeout(() => this.card(), 1400); else setTimeout(() => this.card({ no: '長い夜', name: '夜明け', lines: 'この街の灯りは、この街のものになった。' }), 1400); } Folk.shift(); this.pin(); Hunter.save();
  },
  pin() { const q = this.step(); if (!q?.talk || Buddy.away === q.talk) return; const a = this.where(q.talk); if (a && Roam.on) Roam.pin = { x: a[0], z: a[1], name: CAST[q.talk].name }; },
  where(k) { return Folk.where(k) || Object.values(CAST[k].at).find(Boolean); },
  // 章の扉
  card(c = this.chap()) { if (!c) return; const e = $('chap'); e.innerHTML = `<i>THE LONG NIGHT</i><small>${c.no}</small><b>${c.name}</b><p>${c.lines}</p>`; e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); Sound.play('down', { vol: .5 }); clearTimeout(this.cT); this.cT = setTimeout(() => { e.hidden = true; }, 4600); },
  // ---- 依頼 ----
  // 再戦の賞金。評判 Lv.30 で満額、それより低いうちは少なめ
  again(i) { return Math.max(1000, Math.round(CHAPS[i].again * Math.min(1, Life.peak() / 30) / 100) * 100); },
  make(i, again) { const c = CHAPS[i], q = c.steps.find(s => s.job).job, j = Roam.make('titan', DISTRICTS.find(d => d.id === q.d), false, { at: { x: q.x, z: q.z }, title: again ? `再戦　${TITANS[c.boss].name}` : q.title, text: q.text, who: q.who, pay: again ? this.again(i) : c.pay, hard: c.hard, lv: q.lv }); Object.assign(j, { saga: i + 1, tt: c.boss, pre: again ? '' : q.pre, left: again ? 0 : q.n, mix: q.mix, again: again ? 1 : 0 }); return j; },
  go(i = this.s.ch - 1, again) { const j = this.make(i, again); if (i === 3 && Life.phase() !== 'night' && !Coop.on) Life.until('night'); Roam.take(j); Titan.get(j.tt); Haz.init(); return j; },
  // 会話の途中から仕事に出る
  start() { this.go(); },
  free() { return !Roam.job; },
  // 大型を倒した
  won(j) {
    Duo.over('won'); Duo.cast = 0; if (Duo.out) return Duo.sat(); const s = this.s, n = Math.round(j.reward * (1 + G.mods.gold) * Duo.pay(j)), ex = Result.extra(n), all = n + ex, cut = Duo.cut(j), xp = 60 + j.reward / (j.again ? 300 : 30) | 0, T = TITANS[j.tt], first = !s.won[j.tt]; s.won[j.tt] = (s.won[j.tt] || 0) + 1; Hunter.earn(all); Life.log(j.title, all); Life.stat('jobs'); Life.stat('titan'); Life.gain(xp); Buddy.gain(j.again ? 40 : 70); Roam.drop(); Roam.evT = Math.max(Roam.evT, 60); Life.pass(30); Result.show({ head: `${T.name}　撃破!!`, name: j.title, n: all, ex, xp, note: cut ? `倒れた分 -${cut}%` : '' }); Sound.play('rare', { vol: .7 }); Buddy.say('win', 2, 1);
    if (!j.again && this.step()?.job) { this.next(); const c = CHAPS[j.saga - 1], q = c.steps[s.st]; if (j.saga === 4) { Life.until('dawn'); G.later(4, () => { Radio.push('rei', 'こちら特務警護課。……対象を保護しました。灯務局長として、ではなく、怪我人として。', 3); Radio.push('minato', 'smile|……見えますか。街灯が、端から順に消えていきます。朝だから、です。', 3); }); } else if (q) G.later(4, () => Radio.push('minato', { iron: '残骸に、銘板がついています。ドウジマさんなら、読めるかも。', moth: 'smile|灯りが戻りました！　ナギさんが、岸で手を振ってます。', wolf: '中から録音機が見つかりました。……クロエさんに届けましょう。' }[j.tt], 3)); } if (first) Link.note('request', `${T.name}と再戦できます`, '依頼の「物語」から、いつでも', { go: 'saga' }); Hunter.save();
  },
  phase(e, n) { const L = PHASE[e.titan][n - 1]; if (L) { Radio.push(L[0], L[1], 3); G.banner(L[2], L[3]); } G.gun.supply(.25); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); G.feed('弾薬を補給'); if (e.titan === 'king' && n === 2 && Life.look() === 'night') Life.pass((90 - Life.s.min + 1440) % 1440); },
  // ---- 物語の一覧 ----
  posters() {
    const s = this.s, stuck = Link.mid || (Roam.on && Arena.shut); return CHAPS.map((c, i) => {
      const open = i < s.ch, done = i < s.ch - 1, q = done ? null : open && this.step(), T = TITANS[c.boss], w = s.won[c.boss], on = Roam.job?.saga === i + 1, a = q?.talk && this.where(q.talk), with1 = q?.talk && Buddy.away === q.talk, now = q?.talk && (Folk.where(q.talk) || with1), days = q?.talk && Object.entries(CAST[q.talk].at).filter(e => e[1]).map(e => TIMES[e[0]].name);
      const pic = !open ? '<b>？</b>' : `<img src="${w ? Titan.face(c.boss) : Folk.portrait(q?.talk || q?.job?.who || 'minato')}" alt="">`, say = !open ? 'sad|ひとつ前の章が終わると、続きがわかります。' : done ? `smile|${T.name}、いまでも夢に出ます。……もう一度、行きますか？` : q.talk ? with1 ? `${CAST[q.talk].name}さんなら、すぐ隣にいますよ。話しかけてみてください。` : `${CAST[q.talk].name}さんは${(now || a)[3] ? `「${(now || a)[3]}」` : 'いつもの場所'}にいます。${now ? '' : `会えるのは${days.join('と')}です。`}` : 'sad|準備はいいですか。弾と、回復と、……相棒と。';
      return `<article class="poster saga ${open ? '' : 'lock'} ${open && !done ? 'next' : ''}" data-say="${say}"><div class="pic">${pic}<em>${c.no}</em>${done ? '<i class="done">完了</i>' : ''}</div><h3>${open ? c.name : '続きの章'}</h3><p>${!open ? 'ひとつ前の章を終えると読めます。' : q?.job ? q.job.text : c.lines}</p><p class="goal">${!open ? '' : done ? `大型　${T.name}` : q.talk ? q.goal : q.job.pre === 'guard' ? '電源を守り、大型を倒す' : '大型の相手を倒す'}${open && (done || q?.job) ? dangerDots(c.hard) : ''}</p><div class="pay num">${!open ? '' : done ? `${yen(this.again(i))}<small>再戦</small>` : q.job ? yen(c.pay) : ''}</div>${!open ? '<button class="go" disabled>未公開</button>' : on ? '<button class="go" disabled>受注中</button>' : done ? `<button class="go" data-sg="again${i}" ${stuck ? 'disabled' : ''}>もう一度戦う</button>` : q.job ? `<button class="go" data-sg="go" ${stuck ? 'disabled' : ''}>${stuck ? '戦闘エリアの中' : '引き受ける'}</button>` : with1 ? '<button class="go" disabled>隣にいる</button>' : `<button class="go" data-sg="pin" ${Link.mid ? 'disabled' : ''}>居場所に印をつける</button>`}</article>`;
    }).join('');
  },
  press(v) { if (Link.deny() || Fz.cut()) return; const run = f => { Home.street = false; if (!Roam.on) Roam.start(); else Roam.back(); f(); }; const go = () => run(() => v === 'pin' ? (this.pin(), Roam.pin && G.banner(`${Roam.pin.name}に会いに行く`, '地図と画面に印をつけた')) : v === 'go' ? this.go() : this.go(+v.slice(5), 1)); Hunter.s.how ? go() : Home.how(go); },
  // 街に出て少ししたら、物語が始まったことを一度だけ知らせる
  tick(dt) { if (this.s.told || Roam.job || Roam.fight || !G.safe || Talk.on || Fz.key) return; if ((this.nT = (this.nT ?? 14) - dt) > 0) return; this.s.told = 1; if (!Link.s.met.minato) Link.on('meet', 'minato'); Mail.send('minato', ['sad|消えかけの街灯が、また増えています。今度は「食べられた」跡があるそうです。', 'ジンさんが、あなたを探していました。話を聞いてあげてください。', 'smile|それと、所長に許可をもらいました。今日から私も、現場に出ます。よろしくお願いしますね、相棒さん。'], { g: ['request', 'saga', '物語を見る'] }); this.card(); if (!Roam.pin) this.pin(); Hunter.save(); },
};
const PRESS = {
  iron: ['工業地区', '街灯を食う重機、止まる', '工業地区で街灯を根元からかじっていた無人の重機が、賞金稼ぎに止められた。機体には「灯務局　備品　第七号」の銘板。黄昏製作所は「うちが極光市へ売ったものに間違いない」と話している。極光市からの回答はまだない。'],
  moth: ['臨海地区', '観覧車に灯りが戻る', '夜ごと暗くなっていた観覧車の灯りが戻った。沖から飛んできた機械の蛾が原因だったという。荷役頭のナギさんは「灯りがあれば船は帰れる。それだけのことさ」と話した。'],
  wolf: ['夕闇市', '団地の遠吠え、止む', '積層団地で住民を怯えさせていた四つ足の機械が壊された。中から見つかった録音機の中身について、賞金稼ぎ事務所は「調べている」とだけ答えた。'],
  king: ['黄昏市', '長い夜が明ける　灯務局長を保護', '黄昏市と夕闇市の灯りを吸い上げていた装置「極夜」が、臨海地区の観覧車の下で倒された。指揮していた灯務局長は特務警護課が保護。止まっていた街灯は、朝までにすべて点いたことが確かめられた。そのあと、朝なので消えた。'],
};
const PHASE = {
  iron: [['minato', 'surprise|出力が上がりました！　回りながら来ます。壁を背にして誘えば、ぶつけられます！', '鉄喰い、暴走', '突進を壁へ誘うと、大きくよろめく']],
  moth: [['minato', 'surprise|灯りを吐き出してます！　突っこんで来たあとが、低くて狙いどきです！', '灯喰い蛾、灯りを放つ', '急降下のあとは低い所で止まる']],
  wolf: [['yonaga', '「灯りに近づく者を、通すな」……録音が、繰り返し流れている。', '番犬、鎖を切る', '背中の赤い灯りが弱点'], ['minato', 'surprise|速い……！　でも、跳ぶ前にかならず沈みます。そこで横へ！', '番犬、最後の牙', '連続の突進をかわせ']],
  king: [['yonaga', 'まぶしいでしょう。これは全部、あなたの街の灯りです。', '極夜、灯りを広げる', '胸の結晶を狙え'], ['yonaga', '一晩だけでいい。……一晩だけ、誰も暗がりを知らずに眠れる夜を。', '長い夜', '街の灯りが落ちる。光は、敵の中だけ']],
};
// 大型の依頼。前半（見張りの掃討、電源の防衛）から、そのまま大型が降りてくる
Quest.titan = (j, dt, D, mine) => {
  const R = Roam, T = TITANS[j.tt], P = Duo.who(j); if (j.stage === 'go') { if (D > (j.pre ? 74 : 34)) return; Quest.open(R, j); Titan.get(j.tt); j.gap = j.pre ? 1.2 : .6; if (j.pre === 'sweep') { for (let i = 0; i < 4 && j.left > 0; i++) if (R.tag(R.foe(j, 13, true))) j.left--; } if (j.pre === 'guard') { const c = Quest.crate(); c.position.set(j.x, 0, j.z); c.visible = true; j.hp = 100; j.gauge = 0; } return; }
  const e = Titan.now, up = j.up; if (!up) {
    if (j.pre === 'guard') { if (!j.live) { if (D < 12) { j.live = 1; R.vip = { p: new V3(j.x, 0, j.z), chestP: new V3(j.x, .9, j.z) }; G.banner('予備の電源を守れ', '灯りが点くまで45秒'); j.left = 99; R.spT = 1; } return; } j.gauge += dt; $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${clamp(j.gauge / 45, 0, 1)})`; $('bossbar').hidden = false; $('bossbar').classList.add('ally'); $('bossname').textContent = '予備の電源'; $('bossfill').style.transform = `scaleX(${clamp(j.hp / 100, 0, 1)})`; if (j.hp <= 0) return R.fail('電源が壊された'); if (j.gauge < 45) return Quest.fill(R, j, mine, 3 + (j.gauge > 20), 30); j.pre = ''; R.vip = null; j.left = 0; $('prog').hidden = true; $('bossbar').hidden = true; $('bossbar').classList.remove('ally'); Quest.crate().visible = false; for (const q of mine) q.kill(new V3(q.p.x - j.x, 0, q.p.z - j.z)); Radio.push('minato', 'smile|点きました！　……待って。何か、来ます。灯りに向かって、まっすぐ！', 3); j.gap = 3; return; }
    if (j.pre === 'sweep') { if (!mine.length || mine.some(q => !q.calm)) Quest.fill(R, j, mine, 5); if (mine.length || j.left > 0) { if (D > 130 && (j.t += dt) > 12) R.fail('現場を離れた'); return; } j.pre = ''; j.gap = 2.6; Radio.push('minato', { iron: 'surprise|地面が揺れてます。……街灯の列が、端から消えていきます！', wolf: 'surprise|静かに。……上です。団地の屋根を、何かが走ってます！', king: 'sad|観覧車の灯りが、全部、一か所に集まっていきます。……来ます！' }[j.tt] || '来ます！', 3); return; }
    if ((j.gap -= dt) > 0) return; j.up = 1; j.sup = 24; let x = j.x, z = j.z; if (Math.hypot(P.x - x, P.z - z) < 9) for (let i = 0; i < 40; i++) { const a = rand(6.283), r = rand(10, 16), q = { x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r }, t = Titan.all[j.tt]; if (t.fits(q.x, q.z, 1.4) && World.path(P.x, P.z, q.x, q.z).length) { x = q.x; z = q.z; break; } } const b = Titan.get(j.tt); { const w = Titan.power(); b.spawn(x, z, j.lv, { k: 1 + (w - 1) * .5, pow: Math.sqrt(w) }); } G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); $('bossbar').hidden = false; $('bossbar').classList.add('titan'); $('bossname').textContent = T.name; $('bossmk').innerHTML = T.ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); Music.play('boss'); Sound.play('down', { vol: 1 }); Post.burst(1); G.later(1.2, () => { Radio.cutin(T.name, Titan.face(j.tt), CRY[j.tt]); Buddy.say('boss', 2, 1); }); return;
  }
  $('bossfill').style.transform = `scaleX(${clamp(e.hp / e.maxHp, 0, 1)})`; $('bossst').style.transform = `scaleX(${clamp(e.stag / 100, 0, 1)})`; $('bossbar').classList.toggle('dn', e.downT > 0); if (!e.alive) { if (!j.end) j.end = 3.5; if ((j.end -= dt) <= 0) Saga.won(j); return; }
  // 長引いても弾が尽きないように、ときどき補給する
  if ((j.sup -= dt) < 0) { j.sup = 26; const g = G.gun; if (g.order.some(k => g.w[k].left < g.w[k].mag * 3)) { g.supply(.3); G.feed('弾薬を補給'); } } if (D > 130 && (j.t += dt) > 12) R.fail('現場を離れた');
};
Quest.titan.own = 1;
const CRY = { iron: '街灯を食う、無人の解体重機', moth: '灯りに集まる、鋼の羽音', wolf: '灯務局　警備機　対になる牙', king: '灯りは、ひとつの場所にあればいい' };
{ const g = Quest.goal; Quest.goal = j => j.kind !== 'titan' ? g(j) : j.up ? Titan.cur?.downT > 0 ? '弱点を撃て！' : `${TITANS[j.tt].name}を倒す` : j.pre === 'guard' ? j.live ? `電源を守る　あと${Math.max(0, Math.ceil(45 - j.gauge))}秒` : '予備の電源のそばへ' : j.pre === 'sweep' ? `残り ${G.enemies.filter(e => e.alive && e.job).length + j.left}人` : '何かが近づいてくる'; const a = Quest.aim; Quest.aim = j => j.kind === 'titan' ? (j.pre === 'guard' ? j : null) : a(j); }

// ---- 会話。いまの段の相手に話しかけたときだけ、先にこちらが出る ----
{
  const add = (k, ch, st, id, nodes) => { TALK[k].start.unshift([() => Saga.at(k, ch, st), id]); Object.assign(TALK[k].nodes, nodes); }, take = { if: () => Saga.free() && Saga.step()?.job, do: () => Saga.start(), tag: '物語' }, late = ['準備をしてから行く', null], next = () => Saga.next();
  add('jin', 1, 0, 'sg1', {
    sg1: { t: [() => first1('jin') ? 'smile|おっと、有名人だ。俺はジン。同業だよ。……ちょうどあんたを探してた。' : 'よう。ちょうど、あんたを探してた。', () => F('st4') ? 'シグレは倒れた。なのに、街灯がまた消えはじめてる。今度は工業地区だ。' : '工業地区の街灯が、根元から消えてる。盗まれたんじゃない。……かじられてるんだ。', 'surprise|見たやつの話じゃ、無人の重機が夜中に勝手に歩いて、街灯を食ってるんだと。'], ch: [['重機が、街灯を？', 'sg1b'], ['飲みすぎだ', 'sg1x']] },
    sg1x: { t: ['smile|俺もそう言った。で、昨日見に行ったら、足跡があった。俺が寝そべっても余るやつが。'], ch: [['……続けてくれ', 'sg1b']] },
    sg1b: { do: () => { next(); Buddy.join('jin'); }, t: ['ひとりじゃ分が悪い。組まないか。', 'smile|獲物は早い者勝ち。ただし今回だけは、山分けだ。'], ch: [['乗った', 'sg1c', take], late] }, sg1c: { t: ['smile|決まりだ。工業地区の空き地へ。足元に気をつけろよ、いろんな意味で。'], ch: [['行こう', null]] },
  });
  add('doujima', 1, 2, 'sd1', {
    sd1: { t: ['surprise|こいつは……うちの解体機じゃねえか！　三年前に、極光市へ売ったやつだ！', '待て、腹の中を見ろ。かじった街灯が溶けてねえ。灯りだけ、きれいに抜かれてる。'], ch: [['抜いた灯りは、どこへ', 'sd2'], ['この銘板は？', 'sd2']] },
    sd2: { do: next, t: ['銘板は後付けだな。「灯務局　備品　第七号」。灯務局ってのは、極光市の役所だ。灯りの番人さ。', 'sad|太い線を引きずった跡が、海のほうへ延びてたろ。……港のナギに聞いてみろ。あいつは夜の海を、誰より見てる。'], ch: [['役所が、街灯を盗むのか', 'sd3'], ['ナギだな', null]] }, sd3: { t: ['angry|知るか！　だが第七号ってことは、あと六つはいるってことだろうが！'], ch: [['頼もしい計算だ', null]] },
  });
  add('nagi', 2, 0, 'sn1', {
    sn1: { t: [() => first1('nagi') ? 'あんたが噂の仮面か。荷役頭のナギだ。いいところに来たよ。' : 'いいところに来た。見せたいものがあるんだ。', '観覧車の灯りが、夜ごと暗くなってる。沖から何かが飛んできて、灯りにとまるのさ。', 'surprise|蛾だよ。家よりでかい、鉄の蛾。羽の音で、うちの窓が三枚割れた。'], ch: [['灯りを吸っているのか', 'sn2']] },
    sn2: { do: next, t: ['sad|あの観覧車はね、船の目印なんだ。暗くなってから、二隻が帰りの道をなくした。', '今夜、予備の電源を入れる。点くまでの間、守ってくれるかい。点いたら、たぶん、あいつが来る。'], ch: [['引き受けた', 'sn3', take], late] }, sn3: { t: ['smile|頼んだよ。帰ってくる船の分も、礼を言っとく。'], ch: [['行ってくる', null]] },
  });
  add('nagi', 2, 2, 'sn4', {
    sn4: { t: ['smile|見たかい、観覧車。沖の船が、汽笛を鳴らしてったよ。……聞こえたろ。', 'それでね、蛾の腹から送り状が出てきた。届け先は「極光市　中央」。差出人は空っぽ。'], ch: [['やはり極光市か', 'sn5']] },
    sn5: { do: () => { next(); Buddy.join('nagi'); }, t: ['この羽の継ぎ目、機械の仕事じゃない。人の手だ。うちに来る鍛冶なら、見ればわかるだろうね。鉄火のリツさ。', 'smile|それと、あんたの隣、空けときな。荷が片づいた日は、私も行くから。'], ch: [['心強い', null], ['荷役頭が留守にしていいのか', 'sn6']] }, sn6: { t: ['smile|うちの連中は優秀だよ。私がいないほうが、よく働くくらいさ。'], ch: [['そうは見えないが', null]] },
  });
  add('ritsu', 3, 0, 'sr1', {
    sr1: { t: [() => first1('ritsu') ? '客か。……いや、その手に持ってるものを見せろ。先に。' : '……その部品。どこで拾った。', 'shut|この鎚の跡、二代目の癖だ。親父の。死ぬ前の年に、名前のない注文を受けてた。'], ch: [['注文書は残っているか', 'sr2'], ['言いにくいことなら', 'sr3']] },
    sr3: { t: ['いや、言う。知らずに打った物が人を困らせてるなら、それは店の借りだ。'], ch: [['注文書は残っているか', 'sr2']] },
    sr2: { do: () => { next(); Buddy.join('ritsu'); }, t: ['これだ。依頼人の欄は空白。だが紙を見ろ。裏が処方箋だ。夕闇市の、闇医院の。', 'angry|私も行く。親父の仕事に、片をつけたい。……店？　鍵をかければ店は逃げない。'], ch: [['クロエに聞こう', null]] },
  });
  add('kuroe', 3, 1, 'sk1', {
    sk1: { t: [() => first1('kuroe') ? '怪我は？　……ないなら、早く用件を。ここは待合室じゃないの。' : '傷が増えたわけじゃなさそうね。……その紙、どこで。', '三年前よ。極光市の若い技師を診た。両手が、光で焼けていた。名前は聞かない。それがここの決まり。'], ch: [['その技師は何と言っていた', 'sk2']] },
    sk2: { t: ['sad|「局長は、よその灯りを引いている」。「極光市が暗くならないのは、よそが暗くなるからだ」。', '薬を取りに奥へ入って、戻ったら、窓が割れていた。床に、四つ足の爪の跡。'], ch: [['連れ去られたのか', 'sk3']] },
    sk3: { do: next, t: ['番犬よ。灯務局の秘密を嗅ぎまわる者を、噛む。いまは積層団地に巣を作ってる。', 'angry|私は決まりを守って、患者の名前を聞かなかった。だから、捜すこともできなかった。……お願い。'], ch: [['引き受けた', 'sk4', take], late] }, sk4: { t: ['噛まれたら戻りなさい。噛まれなくても、戻りなさい。'], ch: [['必ず', null]] },
  });
  add('kuroe', 3, 3, 'sk5', {
    sk5: { t: ['……録音機？　番犬の中に。再生して。', '「灯りに近づく者を通すな。……すまない。君の手は、私が焼いた。工房は用意した。名前を変えて、生きなさい。ヨナガ」', 'surprise|……生きてる。あの子、生きてるのね。'], ch: [['ヨナガというのが局長だ', 'sk6']] },
    sk6: { do: () => { next(); Buddy.join('kuroe'); }, t: ['矛盾した男。灯りを盗んで、技師は逃がした。……一度、診てみたいわ。', '診察室は閉める。往診に切りかえる。極光庁に行くなら、門のところの警護に声をかけて。レイ、だったかしら。融通は利かないけど、耳は利く。'], ch: [['一緒に来るか', 'sk7'], ['行ってくる', null]] }, sk7: { t: ['smile|隣が空いているなら。……怪我の理由を、今度こそ先に見ておきたいの。'], ch: [['頼りにしている', null]] },
  });
  add('rei', 4, 0, 'se1', {
    se1: { t: ['ここから先は、許可のある者だけが通ります。', () => '……ヨナガ局長に、面会を？　お答えできません。', 'shut|……。'], ch: [['黄昏市の灯りが消えている', 'se2'], ['この録音を聞いてくれ', 'se2']] },
    se2: { do: next, t: ['sad|……。三年前、部下がひとり辞めました。両手に包帯を巻いて。理由は、記録にありません。', '局長は毎晩、塔の灯りを見に前庭へ出ます。ちょうど、いまも。', '以上は独り言です。記録には残りません。……お気をつけて。'], ch: [['恩に着る', null]] },
  });
  TALK.yonaga = { start: [[() => Saga.at('yonaga'), 'y1'], [null, 'hub']], nodes: {
    y1: { t: ['きれいでしょう。二十年、この街は一晩も暗くなったことがありません。', '……仮面の方。黄昏市から、歩いて来られたのですか。暗かったでしょう、途中が。'], ch: [['あなたが暗くした', 'y2'], ['灯りを返してもらう', 'y2']] },
    y2: { t: ['ええ。地図で指せますよ。どの角の、何番目の街灯か、すべて。', 'sad|子どものころ、この街が一度だけ停電しました。朝になっても、母は帰ってこなかった。暗がりの、たった三十歩のところで。', '灯りの数は、決まっているのです。足りないなら、誰かが暗がりに立つしかない。私は、自分の街を選んだ。'], ch: [['選ばれなかった街にも、人がいる', 'y3'], ['誰かに頼めばよかった', 'y4']] },
    y4: { t: ['surprise|……頼む？', 'smile|それは、二十年、考えたこともありませんでした。……もう、遅いのですが。'], ch: [['遅くはない', 'y3']] },
    y3: { do: next, t: ['shut|今夜、黄昏市の灯りをすべて集めて、朝の来ない装置を動かします。名を、極夜といいます。', '観覧車の下でお待ちしましょう。止められるなら……どうか、止めてみせてください。'], ch: [['止める。今夜だ', 'y5', take], late] }, y5: { t: ['お気をつけて。帰り道は、もう暗い。'], ch: [['灯りなら、連れがいる', null]] },
    hub: { t: ['……。'], ch: [['じゃあ', null]] },
  } };
  add('gonzo', 4, 3, 'sz1', {
    sz1: { t: ['……戻ったか。座れ。いや、立ってろ。顔がよく見える。', 'ヨナガは白状したよ。街灯の番号を、端からぜんぶな。ドウジマのところの連中が、朝から走り回ってる。', 'smile|灯りの数が足りないって話だがな。極光市と黄昏市と夕闇市で、同じ机につくことになった。配電盤はもともと、ひとつの街のものだったんだとよ。'], ch: [['あの男はどうなる', 'sz2'], ['仲間のおかげだ', 'sz3']] },
    sz2: { t: ['裁きは受ける。だが、灯りの配り方をいちばん知ってるのも、あいつだ。……クロエが週に一度、往診に行くそうだ。', 'あの技師も名乗り出た。両手は、もう動くとさ。'], ch: [['そうか', 'sz4']] },
    sz3: { t: ['smile|知ってる。お前が誰かと並んで歩いてるのを見て、ミナトが三回泣いた。通信に乗ってたぞ。'], ch: [['聞かなかったことにする', 'sz4']] },
    sz4: { do: () => { next(); Life.gain(120); }, t: ['smile|今日は休め。……と言っても、行くんだろうな。', '夕方になったら、窓の外を見ろ。端から順に点くぞ。お前たちの灯りだ。'], ch: [['行ってくる', null]] },
  });
}
TABS.splice(1, 0, ['saga', '物語']);
