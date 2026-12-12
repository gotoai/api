---
sidebar_position: 3
title: Listing models
description: The response of GET /v1/models in detail.
---

# Listing models

```http
GET https://embed.api.gotoai.com/v1/models
```

Lists the models available now. It needs a valid API key but uses no credit, which also makes it a handy way to check that a key works.

## Example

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

| Field | Description |
| --- | --- |
| `id` | The model ID. Use it as `model` in `/v1/embeddings`. |
| `dimensions` | The number of dimensions of the vectors. |
| `max_model_len` | The most tokens one input can have, including the `input_type` prefix. |
| `input_types` | The values `input_type` can take. |

`created` is always `0`.

:::note
The list shows only the models that can take requests at the moment. A model briefly stopped, for maintenance for example, may drop out of the list.
:::
