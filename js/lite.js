// 超軽量モード。メモリの少ない端末でも落ちないように、街を組み立てる段階から絵と形を小さくする
// Lite.on は起動したときの状態で、読み込み直すまで変わらない。遊んでいる途中に変わる分は Gfx.lite を見る
const Lite = {
  KEY: 'dustfront.v1', ALIVE: 'tsg.alive', on: false, woke: -1, // ALIVE は端末ごとの目印なので、控えに入らない名前にする
  opt() { try { return JSON.parse(localStorage.getItem(this.KEY) || '{}') || {}; } catch (e) { return {}; } },
  init() {
    this.on = this.opt().gfx === -1; const f = v => { try { v ? localStorage.setItem(this.ALIVE, '1') : localStorage.removeItem(this.ALIVE); } catch (e) {} };
    try { this.fell = localStorage.getItem(this.ALIVE) === '1' && matchMedia('(pointer:coarse)').matches && !this.on; } catch (e) {}
    // 画面に出ている間だけ目印を置く。閉じる前に消せなければ、途中で落ちたとわかる
    f(!document.hidden); addEventListener('pagehide', () => f(false)); addEventListener('pageshow', () => f(!document.hidden)); document.addEventListener('visibilitychange', () => f(!document.hidden));
  },
  px(n) { return this.on ? n >> 1 : n; }, // 絵の1辺
  seg(n) { return this.on ? Math.max(5, Math.round(n * .6)) : n; }, // 円の分割数
  // 前回が途中で落ちていたら、街を組み立てる前にたずねる。起動中に落ちる端末でも、ここまでは必ず動く
  ask(go) {
    const L = document.getElementById('load'), p = document.createElement('p'), b = document.createElement('button'), n = document.createElement('button'), row = document.createElement('div'), end = () => { L.classList.remove('ask'); L.textContent = '街を準備しています…'; setTimeout(go, 60); };
    L.classList.add('ask'); L.textContent = ''; p.textContent = '前回、ゲームが途中で止まったようです。絵を簡単にした「超軽量」で始めますか？ 画質は、あとから設定で戻せます。'; b.textContent = '超軽量で始める'; b.className = 'go'; n.textContent = 'そのまま始める';
    b.onclick = () => { try { localStorage.setItem(this.KEY, JSON.stringify({ ...this.opt(), gfx: -1 })); } catch (e) {} this.on = true; end(); }; n.onclick = end; row.append(b, n); L.append(p, row);
  },
  reload() { if (Roam.on) Roam.keep(); G.save(); location.reload(); },
  // 影の代わりに、足もとへ置く丸い影
  feet() {
    if (!Gfx.lite) { if (this.m) this.m.visible = false; return; }
    const N = 48, m = this.m ||= (() => { const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: Tex.glow(), color: 0, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), N); q.frustumCulled = false; q.renderOrder = 1; G.scene.add(q); return q; })();
    const A = m.instanceMatrix.array; let n = 0; const put = (o, y, r) => { if (n >= N || !o.visible) return; const i = n++ * 16; A.fill(0, i, i + 16); A[i] = A[i + 5] = A[i + 10] = r; A[i + 12] = o.position.x; A[i + 13] = y + .03; A[i + 14] = o.position.z; A[i + 15] = 1; };
    const P = G.player, b = G.body; if (!P.air) this.py = P.p.y; put(b.root, Math.min(this.py ?? 0, P.p.y), 1.25); for (const e of G.enemies) put(e.root, e.root.position.y, e.titan ? 5 : 1.2); const F = p => { if (p.mesh.visible) put(p.root, p.y0, 1.15); }; for (const k in Folk.cast) F(Folk.cast[k]); for (const p of Folk.crowd) F(p); for (const p of Guard.list || []) F(p); for (const p of Deni.list || []) F(p); for (const p of Term.rigs || []) F(p); if (Buddy.p) F(Buddy.p); for (const m of Coop.L) put(m.g.root, m.g.root.position.y, 1.25);
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  },
};
Lite.init();
// 画面を描く仕組みが端末に取り上げられたら、続きから読み込み直す
addEventListener('DOMContentLoaded', () => document.getElementById('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); const go = () => { try { Lite.reload(); } catch (x) { location.reload(); } }; if (!document.hidden) return go(); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); }); }));
