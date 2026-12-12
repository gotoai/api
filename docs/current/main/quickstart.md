---
sidebar_position: 1
slug: /
title: 今から始める GotoAI API
sidebar_label: クイックスタート
description: GotoAI API のアカウント作成から、API キーの発行、最初の埋め込みリクエストまで。
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

# 今から始める GotoAI API

GotoAI API は、テキストを埋め込みベクトル（embedding）に変換する API です。OpenAI の Embeddings API と同じ形式で呼び出せるため、既存の OpenAI SDK やツールを、接続先を変えるだけで利用できます。文書検索（RAG）、類似文書の検索、分類などに使えます。

このチュートリアルでは、次の手順を順番に進めます。

- ✅ アカウントを作成する
- ✅ API キーを作成する
- ✅ 最初のリクエストを送る
- ✅ 埋め込みで文書を検索する

それでは始めましょう 🚀

## アカウントを作成する

1. [マイページ](https://my.gotoai.com/signup) を開き、メールアドレスとパスワードを入力して「新規登録」します。
2. 届いたメールに記載された 6 桁の確認コードを入力すると、登録が完了し、マイページにサインインします。

## API キーを作成する

1. マイページ左側のメニューから「API キー」を開き、「新しい API キーを作成」をクリックします。
2. 用途がわかる名前（例: `検索テスト`）と有効期限を選び、「作成」をクリックします。
3. `gtai_` で始まるキーが表示されます。**キーが表示されるのはこの一度だけです。** コピーして、パスワード管理ツールなど安全な場所に保存してください。

このチュートリアルでは、キーを環境変数 `GOTOAI_API_KEY` に設定して使います。

```bash
export GOTOAI_API_KEY="gtai_..."
```

:::warning
API キーを他人と共有したり、Web ページやアプリなど外から見えるコードに埋め込んだりしないでください。漏えいの疑いがある場合は、マイページの「API キー」からすぐに無効にしてください。
:::

## 最初のリクエストを送る

API のベース URL は次のとおりです。

```text
https://embed.api.gotoai.com/v1
```

API キーは `Authorization: Bearer <API キー>` ヘッダーで送ります。まず、利用できるモデルの一覧を取得して、キーが有効かを確かめます。

```bash
curl https://embed.api.gotoai.com/v1/models \
  -H "Authorization: Bearer $GOTOAI_API_KEY"
```

モデルの一覧が返れば準備完了です。次に、テキストを埋め込みベクトルに変換します。

<Tabs groupId="client">
  <TabItem value="curl" label="curl" default>

```bash
curl https://embed.api.gotoai.com/v1/embeddings \
  -H "Authorization: Bearer $GOTOAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "ruri-v3-310m@8k",
    "input": ["年次有給休暇は、6か月継続して勤務し、全労働日の8割以上出勤した労働者に与えられます。"],
    "input_type": "document"
  }'
```

  </TabItem>
  <TabItem value="python" label="Python">

[OpenAI Python SDK](https://pypi.org/project/openai/) をインストールします。

```bash
pip install openai
```

`base_url` に GotoAI API を指定します。OpenAI にない `input_type` は `extra_body` で渡します。

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
)

response = client.embeddings.create(
    model="ruri-v3-310m@8k",
    input=["年次有給休暇は、6か月継続して勤務し、全労働日の8割以上出勤した労働者に与えられます。"],
    encoding_format="float",
    extra_body={"input_type": "document"},
)

vector = response.data[0].embedding
print(len(vector))                    # 768
print(response.usage.prompt_tokens)   # 課金対象のトークン数
```

  </TabItem>
</Tabs>

応答は OpenAI と同じ形式です（数値は例です）。

```json
{
  "object": "list",
  "data": [
    {
      "object": "embedding",
      "index": 0,
      "embedding": [0.0213, -0.0472, 0.0089, "…（768 個の数値）"]
    }
  ],
  "model": "ruri-v3-310m@8k",
  "usage": { "prompt_tokens": 31, "total_tokens": 31 }
}
```

`input` には 1 つの文字列、または文字列のリストを渡せます。リストで渡すと、`data` には同じ順序でベクトルが並びます（`index` が入力の位置です）。

## モデルを選ぶ

| モデル ID | 向いている用途 | 次元数 | 1 入力の最大トークン数 | `input_type` |
| --- | --- | --- | --- | --- |
| `ruri-v3-310m@8k` | 日本語の文書 | 768 | 8,192 | `query`、`document`、`topic` |
| `harrier-oss-v1-0.6b@32k` | 多言語の文書、長い文書 | 1,024 | 32,768 | `query`、`document`、`sts`、`bitext` |

`model` は必須です。日本語中心なら `ruri-v3-310m@8k`、英語など他の言語が混ざる場合や、長い文書をそのまま扱う場合は `harrier-oss-v1-0.6b@32k` を選びます。詳しくは [モデルの選び方](./guides/models.md) を参照してください。

:::caution
モデルが違うと、ベクトルどうしを比較できません。文書の登録と検索には、必ず同じモデルを使ってください。モデルを変える場合は、すべての文書を埋め込み直す必要があります。
:::

## `input_type` を指定する

検索では、検索する文（クエリ）と検索される文書とで、モデルへの渡し方が異なります。`input_type` を指定すると、モデルごとに適した前処理が自動で適用されます。

| `input_type` | 使う場面 |
| --- | --- |
| `query` | 検索する文（ユーザーの質問など） |
| `document` | 検索される文書（登録する文書の断片） |

検索に使う場合は、常に `input_type` を指定してください。指定しない場合は、テキストがそのままモデルに渡されます。各モデルが対応する値は [モデルの選び方](./guides/models.md) を参照してください。

## 埋め込みで文書を検索する

クエリと文書をそれぞれ埋め込み、コサイン類似度が高い順に並べると、意味の近い文書を検索できます。

```python
import math
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
)
MODEL = "ruri-v3-310m@8k"


def embed(texts, input_type):
    response = client.embeddings.create(
        model=MODEL,
        input=texts,
        encoding_format="float",
        extra_body={"input_type": input_type},
    )
    return [item.embedding for item in response.data]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


documents = [
    "年次有給休暇は、6か月継続して勤務し、全労働日の8割以上出勤した労働者に与えられます。",
    "東京駅から新大阪駅までは、東海道新幹線「のぞみ」で約2時間30分です。",
    "健康診断は、常時使用する労働者に対して、1年以内ごとに1回行う必要があります。",
]
query = "有給休暇は入社してからいつもらえますか？"

doc_vectors = embed(documents, "document")
query_vector = embed([query], "query")[0]

ranked = sorted(
    zip(documents, doc_vectors),
    key=lambda pair: cosine(query_vector, pair[1]),
    reverse=True,
)
for text, vector in ranked:
    print(f"{cosine(query_vector, vector):.3f}  {text}")
```

有給休暇の文書が最も高い類似度で表示されます。

:::tip
ベクトルの長さはモデルによって 1 に正規化されていないことがあります。類似度は内積ではなく、コサイン類似度で計算してください。
:::

## 制限とエラー

| 項目 | 上限 |
| --- | --- |
| 1 リクエストの入力数 | 128 個 |
| 1 リクエストの合計サイズ | 約 400,000 文字 |
| 同時に処理中のリクエスト（アカウントごと） | 4 件 |

文書が多い場合は、128 個ずつに分けて送ってください。エラーは OpenAI と同じ形式（`{"error": {"message", "type", "param", "code"}}`）で返ります。よくあるものは次のとおりです。

| HTTP | `code` | 対処 |
| --- | --- | --- |
| 401 | `invalid_api_key`、`api_key_expired`、`api_key_revoked` | キーを確認し、必要ならマイページで新しいキーを作成します。 |
| 400 | `batch_too_large` | 入力を分けて送ります。 |
| 404 | `model_not_found` | `model` のモデル ID を確認します。 |
| 429 | `too_many_concurrent_requests` | 処理中のリクエストが終わってから再送します。 |
| 429 | `insufficient_quota` | 残高がありません。再送しても成功しないため、マイページで残高を確認してください。 |
| 503 | `server_overloaded` など | 混雑しています。数秒待って再送します（`Retry-After` ヘッダーがあれば、その秒数だけ待ちます）。 |

使用量と残高は、マイページの「使用量」で確認できます。すべてのエラーコードは [エラー](./reference/errors.md)、上限の詳細は [上限](./reference/limits.md) を参照してください。

## 次のステップ

- [文書検索を作る](./guides/search.md): 文書の分割、まとめての埋め込み、ベクトルの保存と検索
- [クライアントライブラリ](./guides/clients.md): Node.js や他のツールからの利用
- [埋め込みの作成](./reference/embeddings.md): パラメーターとレスポンスの詳細
- [API キーの管理](./account/api-keys.md)、[クレジットと使用量](./account/credits.md)
