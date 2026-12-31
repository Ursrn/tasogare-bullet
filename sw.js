// 通知を出す係。ゲームを閉じていても、通知が届いたときだけ動く。ゲームのファイルはためない（fetch は扱わない）
// 本文は暗号化されて届くので、ゲーム（js/push.js）が端末の中に置いた鍵で元に戻す
const db = () => new Promise((ok, ng) => { const r = indexedDB.open('tasogare-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
const kv = async (k, v) => { const d = await db(); try { return await new Promise((ok, ng) => { const t = d.transaction('kv', v === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('kv'), r = v === undefined ? s.get(k) : s.put(v, k); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ng(t.error); }); } finally { d.close(); } };
const read = async (h, b, d) => { const v = Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), k = await crypto.subtle.importKey('raw', Uint8Array.from(h.match(/../g), q => parseInt(q, 16)), 'AES-GCM', false, ['decrypt']); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.slice(0, 12), additionalData: new TextEncoder().encode(b) }, k, v.slice(12)))); };
// メッセージ以外の知らせ。[見出し, 文, 押したときに開く所]。all: 中身を出してよい
const KIND = {
  pay: (o, all) => [o.n, all ? `${Number(o.g).toLocaleString('ja-JP')} G が届きました${o.m ? `「${o.m}」` : ''}` : '送金が届きました', 'taso'],
  gin: (o, all) => [o.n, all ? `グループ「${o.v.n}」に招待されました` : 'グループに招待されました', 'fr_i:' + o.v.id],
  gift: o => [o.n, '称号を贈ってくれました'], ask: o => ['フレンド申請', `${o.n}から届きました。ゲームを開いて承認できます`], acc: o => [o.n, 'フレンド申請が承認されました'],
};
const pages = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// 届いたら必ず1つ出す。出さないと、iPhone は通知の許可を取り消す
self.addEventListener('push', e => e.waitUntil((async () => {
  let title = '黄昏バレット', body = '新しいメッセージが届きました', go = null, tag; try {
    const p = e.data.json(); if (p.test) { body = '通知はちゃんと届いています！'; tag = 'test'; } else {
      const K = (await kv('keys'))?.[p.b], me = await kv('me'); tag = p.i; if (K) { go = K.go; const o = await read(K.k, p.b, p.d); const S = o.y && KIND[o.y]?.(o, me?.body !== 0); if (S) { title = S[0]; body = S[1]; go = S[2] || go; } else title = o.g || o.n || title; if (!S) body = me?.body === 0 ? (o.g ? `${o.n}からメッセージが届きました` : body) : (o.g ? o.n + '：' : '') + (o.r ? 'いっしょに遊ぼうと誘っています' : o.t || body); }
    }
  } catch (x) {}
  await self.registration.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { go } });
  try { for (const c of await pages()) c.postMessage({ pull: 1 }); await self.navigator.setAppBadge?.((await self.registration.getNotifications()).length); } catch (x) {}
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const go = e.notification.data?.go; e.waitUntil((async () => { const L = await pages(), c = L.find(q => q.visibilityState === 'visible') || L[0]; if (c) { if (go) c.postMessage({ go }); return c.focus(); } if (go) try { await kv('go', { go, t: Date.now() }); } catch (x) {} return self.clients.openWindow('./'); })()); });
