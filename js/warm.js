// 下ごしらえ：材質の計算（シェーダー）を、使う前に組み立てておく。撃ち始めや爆発の瞬間に、初めての材質を組み立てて画面が止まらないようにする
const Warm = {
  L: null, i: 0,
  // 形のない物（材質だけを持つまとまり）が1つでも混ざると three.js が止まるので、除く。下ごしらえに失敗しても、ゲームは止めない
  // list の物が G.scene（または S）の中で使う材質を、組み立て始める。待たないので、端末が得意なら何個も同時に進む
  make(list, S = G.scene, cam = G.camera) { list = list.filter(o => o.geometry); const R = G.R, t = R.getRenderTarget(); R.setRenderTarget(Post.rt); try { R.compile({ traverse: f => list.forEach(f), traverseVisible() {} }, cam, S); } catch (e) { console.warn('warm', e); } finally { R.setRenderTarget(t); } },
  dark: { isScene: true, fog: null, background: null, environment: null, traverseVisible: f => G.scene.traverseVisible(f) }, // 影を描くときの場面。光は同じで、霧がない
  // 最初の1枚に写る物。描く前にまとめて始めておく
  first() { if (!Coop.place && !Kura.on) World.cull(G.camera); const L = []; G.scene.traverseVisible(o => { if (o.material) L.push(o); }); this.make(L); },
  // まだ出ていない物の一覧を作りなおす。始めたときと、画質を変えたとき
  reset() { this.L = null; this.i = 0; this.w = 10; },
  // 遊んでいる間に、1コマに少しずつ進める
  tick() {
    if (this.w === undefined || this.w-- > 0) return; const R = G.R; this.w = 0;
    if (!this.L) { this.L = []; const seen = new Set(), D = this.D ||= [THREE.BackSide, THREE.DoubleSide].map(side => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side })); G.scene.traverse(o => { if (!o.material) return;
      if (o.castShadow && !Gfx.lite) { const d = +([o.material].flat()[0].side === THREE.DoubleSide), k = [d, !!o.isInstancedMesh, !!o.isSkinnedMesh, !!o.instanceColor].join(); if (!seen.has(k)) { seen.add(k); this.L.push(Object.create(o, { material: { value: D[d] } })); } } // 影を描く計算も、形の種類ごとに要る
      for (const m of [o.material].flat()) { const k = m.uuid + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '') + (o.receiveShadow ? 'r' : '') + (o.instanceColor ? 'c' : ''); if (!seen.has(k)) { seen.add(k); this.L.push(o); } } }); this.tex = [FX.dust, FX.glow, FX.pops].map(p => (p.mat || p.mesh.material).uniforms.map.value).concat(FX.dec.material.map, FX.blood.material.map); return; }
    const n = R.info.programs.length, t = performance.now(); while (this.i < this.L.length && R.info.programs.length === n && performance.now() - t < 2) { const o = this.L[this.i++]; this.make([o], this.D.includes(o.material) ? this.dark : G.scene); }
    if (this.i < this.L.length) { this.w = R.info.programs.length > n ? 3 : 0; return; }
    const x = this.tex.pop(); if (x) { R.initTexture(x); return; }
    if (!this.face) { this.face = true; const p = Folk.cast.minato; if (p) this.make([p.mesh, ...(p.fm ? [p.fm, p.hm] : [p.face])], Thumb.stage()); return; } // 無線の顔写真は、光の置き方が違うので別に要る
    this.w = undefined;
  },
};
