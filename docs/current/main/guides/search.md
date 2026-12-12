---
sidebar_position: 2
title: 文書検索を作る
description: 文書の分割、まとめての埋め込み、ベクトルの保存、検索までの流れ。
---

# 文書検索を作る

埋め込みを使った文書検索（RAG の検索部分）は、次の流れで作ります。

1. 文書を適切な長さの断片（チャンク）に分割する
2. 断片を `input_type: "document"` で埋め込み、ベクトルを保存する
3. 検索する文を `input_type: "query"` で埋め込む
4. 保存したベクトルとのコサイン類似度が高い順に、断片を取り出す

## 1. 文書を分割する

1 つのベクトルは、入力全体の意味をまとめたものです。長い文書を 1 つのベクトルにすると、個々の話題が薄まり、検索で見つかりにくくなります。

- 数百〜1,000 文字程度を目安に、段落や見出しの区切りで分割します。
- 区切りで文脈が切れないよう、前後の断片と少し重ねる方法もよく使われます。
- 断片には、元の文書名や見出しなど、後で表示に使う情報を一緒に保存しておきます。

分割の長さは、文書の種類と用途によって最適な値が変わります。実際の質問で検索結果を確かめながら調整してください。

## 2. まとめて埋め込む

1 回のリクエストで最大 128 個の入力を送れます。断片が多い場合は 128 個ずつに分けて送ります。1 アカウントで同時に処理できるリクエストは 4 件までです。

次の例は、OpenAI Python SDK で断片を 128 個ずつ埋め込みます。SDK は、`429` や `503` が返ったときに `Retry-After` に従って自動で再送します（`max_retries` で回数を指定）。クレジットがない場合（`insufficient_quota`）は再送しても成功しないため、処理を止めます。

```python
import os
import openai
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
    max_retries=5,
)
MODEL = "ruri-v3-310m@8k"
BATCH = 128


def embed_documents(chunks):
    vectors = []
    for start in range(0, len(chunks), BATCH):
        batch = chunks[start:start + BATCH]
        try:
            response = client.embeddings.create(
                model=MODEL,
                input=batch,
                encoding_format="float",
                extra_body={"input_type": "document"},
            )
        except openai.RateLimitError as exc:
            if exc.code == "insufficient_quota":
                raise SystemExit("クレジットがありません。マイページで残高を確認してください。")
            raise
        vectors.extend(item.embedding for item in response.data)
    return vectors
```

## 3. ベクトルを保存する

ベクトルは、ベクトル検索に対応したデータベースに保存します。例として、PostgreSQL の拡張機能 [pgvector](https://github.com/pgvector/pgvector) を使う場合のテーブルは次のとおりです。次元数はモデルに合わせます（`ruri-v3-310m@8k` は 768、`harrier-oss-v1-0.6b@32k` は 1024）。

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
    id        bigserial PRIMARY KEY,
    source    text NOT NULL,          -- 元の文書名など
    content   text NOT NULL,          -- 断片のテキスト
    model     text NOT NULL,          -- 埋め込みに使ったモデル ID
    embedding vector(768) NOT NULL
);

-- コサイン距離で検索するための索引
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

## 4. 検索する

検索する文を `input_type: "query"` で埋め込み、コサイン距離（`<=>`）が小さい順に取り出します。

```sql
SELECT source, content, 1 - (embedding <=> $1) AS similarity
FROM chunks
WHERE model = 'ruri-v3-310m@8k'
ORDER BY embedding <=> $1
LIMIT 5;
```

`$1` には、検索する文のベクトルを渡します。

## 運用のヒント

- **同じモデルを使い続ける**: 登録と検索で同じモデルを使います。モデルを変えるときは、すべての断片を埋め込み直してから切り替えます。
- **変わった文書だけ埋め込み直す**: 断片のテキストのハッシュ値を保存しておくと、変更のない断片を再送せずに済み、使用量を節約できます。
- **失敗したバッチだけ再送する**: エラーになったリクエストは課金されません。成功したバッチの結果を保存してから次へ進むと、途中で止まっても続きから再開できます。
