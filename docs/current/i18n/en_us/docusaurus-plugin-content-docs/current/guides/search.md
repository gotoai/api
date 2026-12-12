---
sidebar_position: 2
title: Building document search
description: From splitting documents and embedding them in batches to storing vectors and searching them.
---

# Building document search

Document search with embeddings (the search part of RAG) works like this:

1. Split your documents into chunks of a suitable length.
2. Embed the chunks with `input_type: "document"` and store the vectors.
3. Embed the text you search with, using `input_type: "query"`.
4. Return the chunks whose vectors have the highest cosine similarity to it.

## 1. Split the documents

A vector sums up the meaning of its whole input. If a long document becomes a single vector, each topic in it is diluted and becomes harder to find.

- Split at paragraphs or headings, aiming for a few hundred to about 1,000 characters per chunk.
- A common technique is to overlap each chunk a little with its neighbours, so that context isn't cut at the boundaries.
- Store what you will want to show later with each chunk, such as the document's name or the heading.

The best length depends on your documents and what they are used for. Tune it by checking the results for real questions.

## 2. Embed in batches

One request can carry up to 128 inputs; send more chunks in batches of 128. An account can have up to 4 requests in progress at once.

The example below embeds chunks 128 at a time with the OpenAI Python SDK. When the API answers `429` or `503`, the SDK retries on its own, following `Retry-After` (`max_retries` sets how many times). With no credit left (`insufficient_quota`), a retry can't succeed, so the example stops.

```python
import os
import openai
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
    max_retries=5,
)
MODEL = "harrier-oss-v1-0.6b@32k"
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
                raise SystemExit("No credit left. Check your balance on your account page.")
            raise
        vectors.extend(item.embedding for item in response.data)
    return vectors
```

## 3. Store the vectors

Store the vectors in a database that supports vector search. For example, with the PostgreSQL extension [pgvector](https://github.com/pgvector/pgvector), the table looks like this. Match the dimensions to the model (768 for `ruri-v3-310m@8k`, 1024 for `harrier-oss-v1-0.6b@32k`).

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
    id        bigserial PRIMARY KEY,
    source    text NOT NULL,          -- the document's name, etc.
    content   text NOT NULL,          -- the chunk's text
    model     text NOT NULL,          -- the model ID used to embed it
    embedding vector(1024) NOT NULL
);

-- An index for searching by cosine distance
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

## 4. Search

Embed the text you search with using `input_type: "query"`, and return the chunks in order of cosine distance (`<=>`), smallest first.

```sql
SELECT source, content, 1 - (embedding <=> $1) AS similarity
FROM chunks
WHERE model = 'harrier-oss-v1-0.6b@32k'
ORDER BY embedding <=> $1
LIMIT 5;
```

`$1` is the vector of the text you search with.

## Tips for running it

- **Stay with one model**: index and search with the same model. To change models, embed every chunk again before switching.
- **Re-embed only what changed**: store a hash of each chunk's text, so unchanged chunks aren't sent again. This saves usage.
- **Retry only the failed batch**: requests that fail are not charged. Save each successful batch's results before moving on, so a run that stops can resume where it left off.
