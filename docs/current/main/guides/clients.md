---
sidebar_position: 3
title: クライアントライブラリ
description: OpenAI の SDK や HTTP クライアントから GotoAI API を呼び出す方法。
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

# クライアントライブラリ

GotoAI API は OpenAI の Embeddings API と同じ形式なので、OpenAI の公式 SDK をそのまま使えます。設定するのは次の 2 点です。

- 接続先 URL: `https://embed.api.gotoai.com/v1`
- API キー: マイページで作成した `gtai_` で始まるキー

OpenAI にないパラメーター `input_type` は、SDK ごとの方法でリクエスト本文に追加します。

<Tabs groupId="client">
  <TabItem value="python" label="Python" default>

```bash
pip install openai
```

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
)

response = client.embeddings.create(
    model="ruri-v3-310m@8k",
    input=["瑠璃色はどんな色？"],
    encoding_format="float",
    extra_body={"input_type": "query"},
)
print(response.data[0].embedding[:5])
```

`input_type` は `extra_body` で渡します。`encoding_format="float"` を指定すると、ベクトルを数値のリストで受け取ります。

  </TabItem>
  <TabItem value="node" label="Node.js">

```bash
npm install openai
```

```js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GOTOAI_API_KEY,
  baseURL: "https://embed.api.gotoai.com/v1",
});

const response = await client.embeddings.create({
  model: "ruri-v3-310m@8k",
  input: ["瑠璃色はどんな色？"],
  encoding_format: "float",
  input_type: "query",
});
console.log(response.data[0].embedding.slice(0, 5));
```

`input_type` は、他のパラメーターと同じように本文に書きます。TypeScript で型エラーになる場合は、その行に `// @ts-expect-error` を付けてください。

  </TabItem>
  <TabItem value="http" label="Python（SDK なし）">

```bash
pip install httpx
```

```python
import os
import httpx

response = httpx.post(
    "https://embed.api.gotoai.com/v1/embeddings",
    headers={"Authorization": f"Bearer {os.environ['GOTOAI_API_KEY']}"},
    json={
        "model": "ruri-v3-310m@8k",
        "input": ["瑠璃色はどんな色？"],
        "input_type": "query",
    },
    timeout=60,
)
response.raise_for_status()
print(response.json()["data"][0]["embedding"][:5])
```

  </TabItem>
</Tabs>

## 再送の設定

OpenAI の SDK は、`429` や `5xx` が返ったときに自動で再送します。混雑時の `503` には `Retry-After` が付くため、SDK はその秒数だけ待ってから再送します。再送の回数は `max_retries`（Python）、`maxRetries`（Node.js）で変更できます。

SDK を使わない場合は、[エラー](../reference/errors.md) の「再送」の列に従って再送してください。

## その他のツール

OpenAI 互換の埋め込み API に対応したツールやフレームワークでも、接続先 URL と API キーを設定すれば利用できます。その場合は次の点を確認してください。

- **テキストのまま送ること**: GotoAI API は、トークン ID の配列による入力に対応していません。テキストを OpenAI のトークナイザーで分割してから送るツールでは、その機能を無効にしてください（例: LangChain の `OpenAIEmbeddings` では `check_embedding_ctx_length=False`）。
- **`input_type` を送れるか**: `input_type` を送れないツールでは、テキストがそのままモデルに渡されるため、検索の精度が下がることがあります。
- **モデル ID**: `model` には GotoAI API のモデル ID（`ruri-v3-310m@8k` など）を指定します。OpenAI のモデル名は使えません。
