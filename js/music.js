// BGMの再生。曲は tools/bgm.js で作り、audio/ にMP3で置いてある
const Music = {
  vol: .55, low: false, buf: {}, raw: {}, want: null, cur: null,
  songs: { home: 60 / 90 * 64, battle: 60 / 142 * 64, boss: 60 / 156 * 64, shop: 60 / 112 * 64, yami: 60 / 84 * 64, gacha: 60 / 122 * 64, term: 60 / 96 * 64, fslum: 60 / 78 * 64, fruin: 60 / 60 * 64, gargan: 60 / 132 * 64, yusa: 60 / 168 * 128 }, // 1周の秒数（16小節。yusa だけ32小節）
  // 広げた曲は1曲で10MBを超えるので、いまの曲だけを持つ。ほかの曲は小さいMP3のまま待たせておく
  file(name) { return this.raw[name] ||= fetch(`audio/${name}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(e => { delete this.raw[name]; throw e; }); },
  // 超軽量では、音の細かさを半分にして広げる
  tool() { try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (Lite.on) return new O(1, 1, 24000); } catch (e) {} return Sound.ctx; },
  load(name) {
    return this.buf[name] ||= this.file(name).then(d => new Promise((ok, ng) => this.tool().decodeAudioData(d.slice(0), ok, ng)))
      .catch(e => { console.warn('BGMを読み込めませんでした', name, e); setTimeout(() => { delete this.buf[name]; }, 5000); return null; });
  },
  // 場面に合わせて曲を替える。音が使えるようになる前なら、使えるようになったときに始める
  play(name) { this.want = name; if (!name) this.hush(); this.sync(); },
  // 曲を止めて、静けさを作る（演出で使う）
  hush() { const o = this.cur, c = Sound.ctx; if (!o || !c) return; this.cur = null; o.g.gain.cancelScheduledValues(c.currentTime); o.g.gain.setTargetAtTime(0, c.currentTime, .5); o.s.stop(c.currentTime + 3); },
  async sync() {
    const c = Sound.ctx, name = this.want; if (!c || !name || this.mute || this.cur?.name === name) return; const b = await this.load(name); if (!b || this.mute || this.want !== name || this.cur?.name === name) return;
    const t = c.currentTime, old = this.cur; if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, .25); old.s.stop(t + 1.5); }
    if (!this.out) { this.out = c.createGain(); this.out.gain.value = this.level(); this.out.connect(Sound.master); }
    // MP3の前後の余白を避けて、内側の1周だけを繰り返す
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + (this.songs[name] || FM.len(name)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (['boss', 'yusa'].includes(name) ? .03 : .6)); s.connect(g).connect(this.out); s.start(t, .25); this.cur = { name, s, g };
    for (const k in this.buf) if (k !== name && k !== this.want) delete this.buf[k]; for (const k in this.songs) if (!['fslum', 'fruin', 'gargan', 'yusa'].includes(k) || (!['gargan', 'yusa'].includes(k) && Fz.key)) this.file(k).catch(() => {}); // 残りの曲も先に読んでおく。旧払暁市の曲は、都市に入ってから
  },
  level() { return this.vol * this.vol * (this.low ? .35 : 1) * 1.3; },
  setVol(v) { this.vol = v; this.apply(); }, duck(on) { this.low = on; this.apply(); },
  apply() { if (this.out) this.out.gain.setTargetAtTime(this.level(), Sound.ctx.currentTime, .15); },
};
