---
sidebar_position: 1
slug: /
title: Get started with the GotoAI API
sidebar_label: Quickstart
description: From creating an account and an API key to your first embedding request.
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

# Get started with the GotoAI API

The GotoAI API turns text into embedding vectors. It uses the same request and response format as OpenAI's Embeddings API, so existing OpenAI SDKs and tools work once you point them at a different URL. Use it for document search (RAG), finding similar documents, classification and more.

This tutorial walks you through these steps:

- ✅ Create an account
- ✅ Create an API key
- ✅ Send your first request
- ✅ Search documents with embeddings

Let's get started 🚀

## Create an account

1. Open the [account page](https://my.gotoai.com/signup), enter your email address and a password, and sign up.
2. Enter the 6-digit code from the email we send you. This completes sign-up and signs you in to your account page.

## Create an API key

1. In the menu on the left of your account page, open **API Keys** and click **Create New API Key**.
2. Give the key a name that says what it is for (for example, `search-test`), choose when it expires, and click **Create**.
3. The key, starting with `gtai_`, is shown. **This is the only time it is shown.** Copy it and keep it somewhere safe, such as a password manager.

This tutorial reads the key from the environment variable `GOTOAI_API_KEY`.

```bash
export GOTOAI_API_KEY="gtai_..."
```

:::warning
Don't share your API keys with others or put them in code others can see, such as a web page or an app. If you suspect a key has leaked, revoke it straight away under **API Keys** on your account page.
:::

## Send your first request

The API's base URL is:

```text
https://embed.api.gotoai.com/v1
```

Send your API key in the `Authorization: Bearer <API key>` header. First, list the available models to check that your key works.

```bash
curl https://embed.api.gotoai.com/v1/models \
  -H "Authorization: Bearer $GOTOAI_API_KEY"
```

If you get a list of models back, you're ready. Next, turn a text into an embedding vector.

<Tabs groupId="client">
  <TabItem value="curl" label="curl" default>

```bash
curl https://embed.api.gotoai.com/v1/embeddings \
  -H "Authorization: Bearer $GOTOAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "harrier-oss-v1-0.6b@32k",
    "input": ["Employees who have worked continuously for six months and attended at least 80% of all working days are granted paid annual leave."],
    "input_type": "document"
  }'
```

  </TabItem>
  <TabItem value="python" label="Python">

Install the [OpenAI Python SDK](https://pypi.org/project/openai/).

```bash
pip install openai
```

Set `base_url` to the GotoAI API. Pass `input_type`, which OpenAI doesn't have, in `extra_body`.

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
)

response = client.embeddings.create(
    model="harrier-oss-v1-0.6b@32k",
    input=["Employees who have worked continuously for six months and attended at least 80% of all working days are granted paid annual leave."],
    encoding_format="float",
    extra_body={"input_type": "document"},
)

vector = response.data[0].embedding
print(len(vector))                    # 1024
print(response.usage.prompt_tokens)   # tokens billed
```

  </TabItem>
</Tabs>

The response has the same format as OpenAI's (the numbers are examples):

```json
{
  "object": "list",
  "data": [
    {
      "object": "embedding",
      "index": 0,
      "embedding": [0.0213, -0.0472, 0.0089, "… (1,024 numbers)"]
    }
  ],
  "model": "harrier-oss-v1-0.6b@32k",
  "usage": { "prompt_tokens": 27, "total_tokens": 27 }
}
```

`input` takes one string or a list of strings. For a list, `data` holds the vectors in the same order (`index` is the input's position).

## Choose a model

| Model ID | Best for | Dimensions | Max tokens per input | `input_type` |
| --- | --- | --- | --- | --- |
| `ruri-v3-310m@8k` | Japanese text | 768 | 8,192 | `query`, `document`, `topic` |
| `harrier-oss-v1-0.6b@32k` | Multilingual text, long documents | 1,024 | 32,768 | `query`, `document`, `sts`, `bitext` |

`model` is required. For mostly Japanese text, choose `ruri-v3-310m@8k`. For English or mixed languages, or to embed long documents whole, choose `harrier-oss-v1-0.6b@32k`. For details, see [Choosing a model](./guides/models.md).

:::caution
Vectors from different models can't be compared. Always use the same model to index your documents and to search them. If you change models, embed all your documents again.
:::

## Set `input_type`

For search, the text you search with (the query) and the documents being searched are given to the model differently. With `input_type`, the API applies the right preparation for each model.

| `input_type` | Use it for |
| --- | --- |
| `query` | The text you search with, such as a user's question |
| `document` | The documents being searched (the chunks you index) |

Always set `input_type` for search. Without it, the text goes to the model unchanged. For the values each model takes, see [Choosing a model](./guides/models.md).

## Search documents with embeddings

Embed the query and the documents, then rank the documents by cosine similarity to find the ones closest in meaning.

```python
import math
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["GOTOAI_API_KEY"],
    base_url="https://embed.api.gotoai.com/v1",
)
MODEL = "harrier-oss-v1-0.6b@32k"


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
    "Employees who have worked continuously for six months and attended at least 80% of all working days are granted paid annual leave.",
    "The Nozomi on the Tokaido Shinkansen takes about 2 hours 30 minutes from Tokyo to Shin-Osaka.",
    "Employers must give regular employees a health check at least once a year.",
]
query = "When do new employees get paid leave?"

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

The document about paid leave comes first, with the highest similarity.

:::tip
Some models return vectors that are not normalized to length 1. Compare vectors by cosine similarity, not by dot product.
:::

## Limits and errors

| Item | Limit |
| --- | --- |
| Inputs per request | 128 |
| Total size per request | About 400,000 characters |
| Requests in progress at once (per account) | 4 |

If you have many documents, send them in batches of 128. Errors come back in OpenAI's format (`{"error": {"message", "type", "param", "code"}}`). The common ones:

| HTTP | `code` | What to do |
| --- | --- | --- |
| 401 | `invalid_api_key`, `api_key_expired`, `api_key_revoked` | Check the key. If needed, create a new one on your account page. |
| 400 | `batch_too_large` | Split the inputs over several requests. |
| 404 | `model_not_found` | Check the model ID in `model`. |
| 429 | `too_many_concurrent_requests` | Send again once a request in progress has finished. |
| 429 | `insufficient_quota` | No credit is left. Retrying won't help; check your balance on your account page. |
| 503 | `server_overloaded` and others | The service is busy. Wait a few seconds and retry (for the number of seconds in the `Retry-After` header, if there is one). |

You can see your usage and balance under **Usage** on your account page. For every error code, see [Errors](./reference/errors.md); for the limits in detail, see [Limits](./reference/limits.md).

## Next steps

- [Building document search](./guides/search.md): splitting documents, embedding in batches, storing and searching vectors
- [Client libraries](./guides/clients.md): using Node.js and other tools
- [Creating embeddings](./reference/embeddings.md): parameters and response in detail
- [Managing API keys](./account/api-keys.md), [Credit and usage](./account/credits.md)
