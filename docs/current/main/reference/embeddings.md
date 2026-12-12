---
sidebar_position: 2
title: 埋め込みの作成
description: POST /v1/embeddings のリクエストとレスポンスの詳細。
---

# 埋め込みの作成

```http
POST https://embed.api.gotoai.com/v1/embeddings
```

テキストを埋め込みベクトルに変換します。OpenAI の Embeddings API と同じ形式です。

## リクエスト

ヘッダー:

| ヘッダー | 値 |
| --- | --- |
| `Authorization` | `Bearer <API キー>`（[認証](./authentication.md)） |
| `Content-Type` | `application/json` |

本文（JSON）:

| パラメーター | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `model` | 文字列 | ✓ | モデル ID。`ruri-v3-310m@8k` または `harrier-oss-v1-0.6b@32k`（[モデル一覧](./models.md)）。 |
| `input` | 文字列、または文字列の配列 | ✓ | 埋め込むテキスト。配列は 1〜128 個。空の文字列は指定できません。トークン ID の配列には対応していません。 |
| `input_type` | 文字列 |  | 入力の種類。`query`、`document` など、モデルが対応する値（[モデルの選び方](../guides/models.md#input_type-の使い分け)）。指定すると、モデルに合った接頭辞が各入力に付きます。 |
| `encoding_format` | 文字列 |  | `float`（既定）または `base64`。 |

上記以外のパラメーターを指定すると、`400 invalid_request` が返ります（`param` にパラメーター名が入ります）。

:::note
OpenAI の `dimensions`（出力の次元数の変更）は、現在提供中のモデルでは使えません。
:::

### 例

```bash
curl https://embed.api.gotoai.com/v1/embeddings \
  -H "Authorization: Bearer $GOTOAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "ruri-v3-310m@8k",
    "input": ["瑠璃色はどんな色？", "瑠璃色は、紫みを帯びた濃い青です。"],
    "input_type": "document"
  }'
```

## レスポンス

```json
{
  "object": "list",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0213, -0.0472, "…"] },
    { "object": "embedding", "index": 1, "embedding": [0.0118, -0.0391, "…"] }
  ],
  "model": "ruri-v3-310m@8k",
  "usage": { "prompt_tokens": 32, "total_tokens": 32 }
}
```

| フィールド | 説明 |
| --- | --- |
| `data[].index` | 入力の位置（0 から）。`data` は入力と同じ順序で並びます。 |
| `data[].embedding` | 埋め込みベクトル。`encoding_format` が `float` なら数値の配列、`base64` なら文字列。 |
| `model` | 使用したモデル ID。 |
| `usage.prompt_tokens` | 処理したトークン数。`input_type` の接頭辞を含みます。この数が使用量として記録されます。 |

### `base64` 形式

`encoding_format: "base64"` を指定すると、各ベクトルは 32 ビット浮動小数点数（リトルエンディアン）の並びを Base64 で表した文字列で返ります。JSON が小さくなるため、大量の入力を処理するときに便利です。

```python
import base64
import numpy as np

vector = np.frombuffer(base64.b64decode(item["embedding"]), dtype="<f4")
```

## 使用量

- 成功したリクエストは、`usage.prompt_tokens` のトークン数が使用量として記録され、クレジットから差し引かれます。
- エラーになったリクエストは課金されません。
- 処理中に接続を切った場合も、処理が完了していれば使用量は記録されます。

## エラー

エラーの形式と一覧は [エラー](./errors.md)、上限は [上限](./limits.md) を参照してください。
