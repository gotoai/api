---
sidebar_position: 3
title: モデル一覧
description: GET /v1/models のレスポンスの詳細。
---

# モデル一覧

```http
GET https://embed.api.gotoai.com/v1/models
```

現在利用できるモデルの一覧を返します。有効な API キーが必要です。クレジットは消費しません。API キーが使えるかを確かめるのにも便利です。

## 例

```bash
curl https://embed.api.gotoai.com/v1/models \
  -H "Authorization: Bearer $GOTOAI_API_KEY"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "harrier-oss-v1-0.6b@32k",
      "object": "model",
      "created": 0,
      "owned_by": "gotoai",
      "dimensions": 1024,
      "max_model_len": 32768,
      "input_types": ["bitext", "document", "query", "sts"]
    },
    {
      "id": "ruri-v3-310m@8k",
      "object": "model",
      "created": 0,
      "owned_by": "gotoai",
      "dimensions": 768,
      "max_model_len": 8192,
      "input_types": ["document", "query", "topic"]
    }
  ]
}
```

| フィールド | 説明 |
| --- | --- |
| `id` | モデル ID。`/v1/embeddings` の `model` に指定します。 |
| `dimensions` | ベクトルの次元数。 |
| `max_model_len` | 1 入力の最大トークン数（`input_type` の接頭辞を含みます）。 |
| `input_types` | 指定できる `input_type` の値。 |

`created` は常に `0` です。

:::note
一覧には、その時点で処理できる状態のモデルだけが表示されます。保守などで一時的に止まっているモデルは、一覧から消えることがあります。
:::
