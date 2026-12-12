---
sidebar_position: 1
title: 認証
description: API キーによる GotoAI API の認証方法。
---

# 認証

GotoAI API のすべてのリクエストには、API キーが必要です。API キーは `Authorization` ヘッダーに Bearer トークンとして指定します。

```http
Authorization: Bearer gtai_...
```

```bash
curl https://embed.api.gotoai.com/v1/models \
  -H "Authorization: Bearer $GOTOAI_API_KEY"
```

## API キー

- API キーは `gtai_` で始まる文字列で、マイページで作成します（[API キーの管理](../account/api-keys.md)）。
- API キーを使った利用は、そのキーを作成したアカウントの使用量として記録されます。
- API キーには有効期限があります。期限が切れたキーや無効にしたキーは使えません。

## 認証のエラー

| HTTP | `code` | 意味 |
| --- | --- | --- |
| 401 | `invalid_api_key` | API キーがない、または正しくありません。 |
| 401 | `api_key_expired` | API キーの有効期限が切れています。新しいキーを作成してください。 |
| 401 | `api_key_revoked` | API キーは無効にされています。新しいキーを作成してください。 |
| 403 | `account_inactive` | アカウントが利用できない状態です。マイページを確認してください。 |

## 安全に使うために

- API キーは、サーバーなど自分だけが管理する環境から使ってください。Web ページのコードやスマートフォンアプリに埋め込むと、第三者に読み取られます。
- ソースコードに直接書かず、環境変数やシークレット管理の仕組みから読み込んでください。
- 漏えいの疑いがある場合は、すぐにマイページでキーを無効にしてください。無効化は通常 15 分以内に API へ反映されます。
