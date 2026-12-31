# 黄昏バレットの通知サーバー

ゲームを閉じている相手へのメッセージを預かり、スマホに通知を送ります。Cloudflare Workers の無料プランで動きます。本文は端末の中で暗号化されてから届くので、ここからは読めません。

## 立て方

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ursrn/tasogare-bullet/tree/main/server)

1. 上のボタンを押し、Cloudflare の無料アカウントでログインします。
2. GitHub とつなぎ、何も変えずにデプロイします。
3. できたアドレス（`https://tasogare-push.〇〇.workers.dev`）を開き、「通知サーバーは動いています」と出れば成功です。
4. そのアドレスを、ゲームの `js/push.js` の PUSHURL に書きます。

設定する鍵はありません。通知の送信元の鍵は、最初に使われたときに自動で作り、保管庫（Durable Object）にしまいます。Worker を消すと鍵も消え、作り直すとゲームが自動で登録し直します。

## 上限

無料プランは1日100,000リクエストまでです。超えた分は断られ、ゲームは直接の通信だけで動き続けます。

## 手元で試す

```sh
npm install
npx wrangler dev --var DEV:1
```

`DEV` を付けると、手元のページと、手元の通知の受け口を使えます。公開するサーバーには付けません。
