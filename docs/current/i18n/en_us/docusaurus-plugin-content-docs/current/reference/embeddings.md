---
sidebar_position: 2
title: Creating embeddings
description: The request and response of POST /v1/embeddings in detail.
---

# Creating embeddings

```http
POST https://embed.api.gotoai.com/v1/embeddings
```

Turns text into embedding vectors, in the same format as OpenAI's Embeddings API.

## Request

Headers:

| Header | Value |
| --- | --- |
| `Authorization` | `Bearer <API key>` (see [Authentication](./authentication.md)) |
| `Content-Type` | `application/json` |

Body (JSON):

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | string | ✓ | The model ID: `ruri-v3-310m@8k` or `harrier-oss-v1-0.6b@32k` (see [Listing models](./models.md)). |
| `input` | string, or array of strings | ✓ | The text to embed. An array holds 1 to 128 items. Empty strings are not allowed. Arrays of token IDs are not supported. |
| `input_type` | string |  | The kind of input: `query`, `document` or another value the model supports (see [Choosing a model](../guides/models.md#which-input_type-to-use)). The model's prefix is added to each input. |
| `encoding_format` | string |  | `float` (default) or `base64`. |

Any other parameter returns `400 invalid_request`, with its name in `param`.

:::note
OpenAI's `dimensions` (changing the number of output dimensions) doesn't work with the models offered now.
:::

### Example

```bash
curl https://embed.api.gotoai.com/v1/embeddings \
  -H "Authorization: Bearer $GOTOAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "harrier-oss-v1-0.6b@32k",
    "input": ["What colour is lapis lazuli?", "Lapis lazuli is a deep blue with a hint of violet."],
    "input_type": "document"
  }'
```

## Response

```json
{
  "object": "list",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0213, -0.0472, "…"] },
    { "object": "embedding", "index": 1, "embedding": [0.0118, -0.0391, "…"] }
  ],
  "model": "harrier-oss-v1-0.6b@32k",
  "usage": { "prompt_tokens": 21, "total_tokens": 21 }
}
```

| Field | Description |
| --- | --- |
| `data[].index` | The input's position, from 0. `data` is in the same order as the inputs. |
| `data[].embedding` | The embedding vector: an array of numbers for `encoding_format: "float"`, a string for `base64`. |
| `model` | The model ID used. |
| `usage.prompt_tokens` | The number of tokens processed, including the `input_type` prefix. This is the usage recorded. |

### The `base64` format

With `encoding_format: "base64"`, each vector comes back as a Base64 string of 32-bit floats (little-endian). The JSON is smaller, which helps when you process many inputs.

```python
import base64
import numpy as np

vector = np.frombuffer(base64.b64decode(item["embedding"]), dtype="<f4")
```

## Usage

- For a successful request, the tokens in `usage.prompt_tokens` are recorded as usage and taken from your credit.
- Requests that fail with an error are not charged.
- If you disconnect while a request is being processed, its usage is still recorded once processing completes.

## Errors

For the error format and the full list, see [Errors](./errors.md); for limits, see [Limits](./limits.md).
