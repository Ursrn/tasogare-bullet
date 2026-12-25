// BGMの再生。曲は tools/bgm.js で作り、audio/ にMP3で置いてある
const Music = {
  vol: .55, low: false, buf: {}, want: null, cur: null,
  songs: { home: 60 / 90 * 64, battle: 60 / 142 * 64, boss: 60 / 156 * 64, shop: 60 / 112 * 64, yami: 60 / 84 * 64, gacha: 60 / 122 * 64, term: 60 / 96 * 64 }, // 1周の秒数（16小節）
  load(name) {
    return this.buf[name] ||= fetch(`audio/${name}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(d => new Promise((ok, ng) => Sound.ctx.decodeAudioData(d, ok, ng)))
      .catch(e => { console.warn('BGMを読み込めませんでした', name, e); setTimeout(() => { delete this.buf[name]; }, 5000); return null; });
  },
  // 場面に合わせて曲を替える。音が使えるようになる前なら、使えるようになったときに始める
  play(name) { this.want = name; this.sync(); },
  async sync() {
    const c = Sound.ctx, name = this.want; if (!c || !name || this.cur?.name === name) return; const b = await this.load(name); if (!b || this.want !== name || this.cur?.name === name) return;
    const t = c.currentTime, old = this.cur; if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, .25); old.s.stop(t + 1.5); }
    if (!this.out) { this.out = c.createGain(); this.out.gain.value = this.level(); this.out.connect(Sound.master); }
    // MP3の前後の余白を避けて、内側の1周だけを繰り返す
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + this.songs[name]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (name === 'boss' ? .05 : .6)); s.connect(g).connect(this.out); s.start(t, .25); this.cur = { name, s, g };
    for (const k in this.songs) this.load(k); // 残りの曲も先に読んでおく
  },
  level() { return this.vol * this.vol * (this.low ? .35 : 1) * 1.3; },
  setVol(v) { this.vol = v; this.apply(); }, duck(on) { this.low = on; this.apply(); },
  apply() { if (this.out) this.out.gain.setTargetAtTime(this.level(), Sound.ctx.currentTime, .15); },
};
