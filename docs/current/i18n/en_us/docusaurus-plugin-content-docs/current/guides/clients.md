---
sidebar_position: 3
title: Client libraries
description: Calling the GotoAI API from OpenAI's SDKs and from plain HTTP clients.
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

# Client libraries

The GotoAI API uses the same format as OpenAI's Embeddings API, so OpenAI's official SDKs work as they are. Set two things:

- The URL: `https://embed.api.gotoai.com/v1`
- The API key: the key starting with `gtai_` that you created on your account page

`input_type`, which OpenAI doesn't have, is added to the request body in the way each SDK allows.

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
    model="harrier-oss-v1-0.6b@32k",
    input=["What colour is lapis lazuli?"],
    encoding_format="float",
    extra_body={"input_type": "query"},
)
print(response.data[0].embedding[:5])
```

Pass `input_type` in `extra_body`. With `encoding_format="float"`, the vectors come back as lists of numbers.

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
  model: "harrier-oss-v1-0.6b@32k",
  input: ["What colour is lapis lazuli?"],
  encoding_format: "float",
  input_type: "query",
});
console.log(response.data[0].embedding.slice(0, 5));
```

Write `input_type` in the body like any other parameter. If TypeScript reports a type error, put `// @ts-expect-error` on that line.

  </TabItem>
  <TabItem value="http" label="Python (no SDK)">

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
        "model": "harrier-oss-v1-0.6b@32k",
        "input": ["What colour is lapis lazuli?"],
        "input_type": "query",
    },
    timeout=60,
)
response.raise_for_status()
print(response.json()["data"][0]["embedding"][:5])
```

  </TabItem>
</Tabs>

## Retries

OpenAI's SDKs retry on their own when the API answers `429` or `5xx`. A `503` when the service is busy carries `Retry-After`, and the SDK waits that many seconds before retrying. Set the number of retries with `max_retries` (Python) or `maxRetries` (Node.js).

Without an SDK, retry as the "Retry" column of [Errors](../reference/errors.md) says.

## Other tools

Tools and frameworks that support OpenAI-compatible embedding APIs work once you set the URL and the API key. Check these points:

- **Send text as text**: the GotoAI API doesn't accept inputs as arrays of token IDs. If a tool splits text with OpenAI's tokenizer before sending it, turn that off (for example, `check_embedding_ctx_length=False` for LangChain's `OpenAIEmbeddings`).
- **Whether it can send `input_type`**: a tool that can't sends the text to the model unchanged, which can lower search quality.
- **The model ID**: set `model` to a GotoAI API model ID such as `ruri-v3-310m@8k`. OpenAI's model names don't work.
