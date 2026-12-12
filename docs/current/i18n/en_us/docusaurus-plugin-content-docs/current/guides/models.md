---
sidebar_position: 1
title: Choosing a model
description: The embedding models of the GotoAI API, and which input_type to use when.
---

# Choosing a model

## Available models

| Model ID | Original model | Language | Dimensions | Max tokens per input | License |
| --- | --- | --- | --- | --- | --- |
| `ruri-v3-310m@8k` | [cl-nagoya/ruri-v3-310m](https://huggingface.co/cl-nagoya/ruri-v3-310m) | Japanese | 768 | 8,192 | Apache-2.0 |
| `harrier-oss-v1-0.6b@32k` | [microsoft/harrier-oss-v1-0.6b](https://huggingface.co/microsoft/harrier-oss-v1-0.6b) | Multilingual | 1,024 | 32,768 | MIT |

Both are published models, used with their weights unchanged. The `@8k` and `@32k` in the model IDs give the most tokens one input can have.

## Which one to choose

- For **mostly Japanese text**, choose `ruri-v3-310m@8k`. It is built for Japanese, and its vectors are smaller (768 dimensions), so they take less storage.
- For **English or mixed languages**, or to **embed long documents without splitting them**, choose `harrier-oss-v1-0.6b@32k`.

:::caution
Vectors from different models can't be compared. Always use the same model to index your documents and to search them. If you change models, embed all your documents again. Storing the model ID with each vector keeps this safe.
:::

## Which `input_type` to use

With `input_type`, the server adds the prefix (prompt) recommended by the model's authors to the start of each input. Without it, the text goes to the model unchanged. An `input_type` the model doesn't support returns `400 invalid_input_type`.

### `ruri-v3-310m@8k`

| `input_type` | Prefix added | Use it for |
| --- | --- | --- |
| `query` | `検索クエリ: ` | The text you search with, such as a question |
| `document` | `検索文書: ` | The documents being searched |
| `topic` | `トピック: ` | Classification, clustering, vectors that capture a topic |
| (not set) | None | Comparing how close two texts are in meaning |

### `harrier-oss-v1-0.6b@32k`

| `input_type` | Prefix added | Use it for |
| --- | --- | --- |
| `query` | `Instruct: Given a web search query, retrieve relevant passages that answer the query` (new line) `Query: ` | The text you search with, such as a question |
| `document` | None | The documents being searched |
| `sts` | `Instruct: Retrieve semantically similar text` (new line) `Query: ` | Comparing how close two texts are in meaning |
| `bitext` | `Instruct: Retrieve parallel sentences` (new line) `Query: ` | Finding parallel sentences (translation pairs) |

:::note
The prefix goes into the model too, so it counts towards your usage (tokens).
:::

## About the vectors

- `ruri-v3-310m@8k` vectors are not normalized to length 1. `harrier-oss-v1-0.6b@32k` vectors are.
- For both models, compute similarity with cosine similarity. A dot product on vectors that aren't normalized gives the wrong ranking.
- An input longer than the model's maximum is refused with an error. It is not cut short for you, so split long documents first (see [Building document search](./search.md)).
