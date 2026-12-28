// 街での暮らしの記録：時計、評判、出会った人、聞いた話、実績。Hunter のセーブに life として入る
const PHASES = [['dawn', '朝', 300], ['noon', '昼', 600], ['dusk', '夕方', 960], ['night', '夜', 1170]];
const Life = {
  get s() { return Hunter.s.life ||= this.fresh(); },
  fresh() { return { min: 1000, day: 1, xp: 0, flags: {}, info: {}, heard: {}, stat: {}, log: [], tune: {}, parts: Parts.fresh(), news: {}, bag: {}, cars: {}, car: 'std', bikes: {}, bike: 'b_tsubame', bmod: {}, bown: {}, blog: [], exam: { t: 0, n: 0 }, link: Link.fresh(), hof: Hof.fresh() }; },
  load(o) { const s = this.fresh(), n = v => Number.isFinite(v) ? v : 0; if (o && typeof o === 'object') { s.min = clamp(n(o.min), 0, 1439); s.day = Math.max(1, n(o.day) | 0); s.xp = Math.max(0, n(o.xp) | 0); s.car = String(o.car || 'std'); s.bike = String(o.bike || 'b_tsubame'); if (Array.isArray(o.blog)) s.blog = o.blog.filter(q => Array.isArray(q) && ITEM[q[0]]?.slot === 'bike').slice(0, BIKEPULL.log).map(q => [q[0], n(+q[1]), q[2] ? 1 : 0]); for (const k of ['flags', 'info', 'heard', 'stat', 'news', 'bag', 'cars', 'bikes']) for (const i in o[k] || {}) s[k][i] = n(+o[k][i]); for (const i in o.tune || {}) if (ITEM[i]) s.tune[i] = String(o.tune[i]); if (o.exam) s.exam = { t: Math.max(0, n(o.exam.t)), n: clamp(n(o.exam.n) | 0, 0, 99) }; s.parts = Parts.load(o.parts); Tune.load(o, s); if (Array.isArray(o.log)) s.log = o.log.slice(-40).map(l => ({ d: n(l?.d), t: String(l?.t || '').slice(0, 60), p: n(l?.p) })); s.link = Link.load(o.link); s.hof = Hof.load(o.hof); } return s; },
  // ---- 時計。歩いている間はゆっくり、移動や仕事ではまとめて進む ----
  phase(m = this.s.min) { return m < 300 || m >= 1170 ? 'night' : m >= 960 ? 'dusk' : m >= 600 ? 'noon' : 'dawn'; },
  look() { const m = this.s.min; return m >= 60 && m < 300 ? 'late' : this.phase(); },
  clock() { const m = this.s.min | 0; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },
  pass(min, now) { const s = this.s, was = this.phase(); s.min += min; while (s.min >= 1440) { s.min -= 1440; s.day++; } const p = this.phase(); if (this.look() !== Env.time && (Roam.on || now)) Env.set(this.look(), null, now); if (p !== was) { Folk.shift(); Link.on('phase', p); if (Roam.on) { G.feed(`${TIMES[p].name}になった`); Radio.say(p); } } },
  until(p) { const t = PHASES.find(q => q[0] === p)[2] + 20; this.pass((t - this.s.min + 1440) % 1440 || 1440, true); },
  // ---- 評判 ----
  level(x = this.s.xp) { let l = 1; while (x >= this.need(l + 1)) l++; return l; },
  // いちばん高かった評判。殿堂入りで評判を戻しても、一度開いた店や場所は閉じない。依頼と敵は、いまの level で決まる
  peak() { return Math.max(this.level(), this.s.hof.n ? HOF.lv : 1); },
  need(l) { return 60 * l * (l - 1); },
  gain(n) { const a = this.level(); this.s.xp += n; const b = this.level(); if (b > a) { for (let l = a + 1; l <= b; l++) Link.on('level', l); setTimeout(() => { if (G.state === 'play') G.banner(`評判 Lv.${b}`, '街で顔が売れてきた'); }, 2600); Sound.play('rare', { vol: .4, delay: 2.4 }); } },
  stat(k, n = 1) { this.s.stat[k] = (this.s.stat[k] || 0) + n; this.check(); },
  n(k) { return this.s.stat[k] || 0; },
  flag(k) { return !!this.s.flags[k]; }, set(k, v = 1) { this.s.flags[k] = v; },
  log(t, p = 0) { this.s.log.push({ d: this.s.day, t, p }); if (this.s.log.length > 40) this.s.log.shift(); },
  learn(id) { if (this.s.info[id] || !INFO[id]) return false; this.s.info[id] = 1; this.s.news[id] = 1; this.stat('info'); if (Roam.on) G.feed(`情報を記録：${INFO[id].name}`); Hunter.save(); return true; },
  // 実績。中身と知らせ方は feats.js
  check() { if (this.chk) return; this.chk = 1; try { Feat.check(); } finally { this.chk = 0; } },
  val(a) { return a.f ? a.f() : this.n(a.k); },
};
const FEATS = [
  { id: 'k50', name: '引き金の重み', text: '敵を50人倒す', k: 'kills', n: 50 }, { id: 'k300', name: '街の掃除屋', text: '敵を300人倒す', k: 'kills', n: 300 }, { id: 'h50', name: '眉間に一発', text: 'ヘッドショットで50人倒す', k: 'heads', n: 50 },
  { id: 'j1', name: '最初の仕事', text: '街の仕事を1件終える', k: 'jobs', n: 1 }, { id: 'j20', name: '頼れる稼業', text: '街の仕事を20件終える', k: 'jobs', n: 20 }, { id: 'esc', name: '盾の背中', text: '護衛を3件やりとげる', k: 'j_escort', n: 3 }, { id: 'pro', name: '足で稼ぐ', text: '調査を3件やりとげる', k: 'j_probe', n: 3 }, { id: 'res', name: '差しのべた手', text: '3人を救い出す', k: 'j_rescue', n: 3 },
  { id: 'met', name: '顔なじみ', text: '名前のある人物10人と話す', f: () => CAST_IDS().filter(i => Life.s.heard['met_' + i]).length, n: 10 }, { id: 'inf', name: '黄昏通', text: '街の情報を12件集める', f: () => Object.keys(Life.s.info).length, n: 12 }, { id: 'dis', name: '六つの街角', text: '6つの地区すべてを訪れる', f: () => DISTRICTS.filter(d => !['yami', 'kyoku'].includes(d.id) && Life.n('v_' + d.id)).length, n: 6 },
  { id: 'yam', name: '夕闇の歩き方', text: '夕闇市の6つの区画すべてを訪れる', f: () => WARDS.filter(d => Life.n('v_' + d.id)).length, n: 6 }, { id: 'fur', name: '帰る部屋', text: 'セーフハウスに家具を8つ置く', f: () => Hunter.s.room.put.length, n: 8 },
  { id: 'kyo', name: '光の都', text: '極光市の6つの地区すべてを訪れる', f: () => KWARDS.filter(d => Life.n('v_' + d.id)).length, n: 6 }, { id: 'drv', name: '夕焼けの運転手', text: '自分の車で5km走る', f: () => Math.floor(Life.n('km')), n: 5 }, { id: 'gaz', name: '眺める人', text: '飾り窓や絵や水槽を15か所眺める', k: 'gaze', n: 15 }, { id: 'gif', name: '包みの向こう', text: '5人に贈り物を渡す', f: () => Object.keys(Life.s.heard).filter(k => k.startsWith('love_')).length, n: 5 }, { id: 'toy', name: '景品棚の主', text: 'クレーンゲームで5個取る', k: 'toy', n: 5 },
  { id: 'eat', name: '一番星の常連', text: 'ラーメンを5杯食べる', k: 'ramen', n: 5 }, { id: 'mis', name: '主の座', text: '黄昏の主カグラを倒す', f: () => Hunter.s.cleared.m10 ? 1 : 0, n: 1 }, { id: 'sto', name: '宵闇の向こう', text: '「消えた荷」の真相を知る', f: () => Life.flag('st4') ? 1 : 0, n: 1 },
];
