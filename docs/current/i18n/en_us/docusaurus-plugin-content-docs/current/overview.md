---
sidebar_position: 2
title: About the GotoAI API
sidebar_label: About the GotoAI API
description: What the GotoAI API is, its models and endpoints, and how it handles your data.
---

# About the GotoAI API

The GotoAI API turns text into embedding vectors. An embedding represents the meaning of a text as a list of numbers: texts with similar meanings get vectors that are close together. Use it for document search (RAG), finding similar documents, classification, clustering and more.

## Features

- **OpenAI-compatible**: call it in the same format as OpenAI's Embeddings API. OpenAI's SDKs and tools work once you change the URL and the API key.
- **Strong in Japanese**: `ruri-v3-310m@8k` for Japanese, and `harrier-oss-v1-0.6b@32k` for multilingual and long texts.
- **Search preparation applied for you**: set `input_type`, and the server adds the prefix (prompt) each model recommends.
- **Processed in Japan**: the text you send is processed on infrastructure in Japan.

## Endpoints

The base URL is `https://embed.api.gotoai.com/v1`.

| Method | Path | What it does |
| --- | --- | --- |
| `POST` | `/v1/embeddings` | Turns text into embedding vectors. See [Creating embeddings](./reference/embeddings.md). |
| `GET` | `/v1/models` | Lists the available models. See [Listing models](./reference/models.md). |

## Terms used here

| Term | Meaning |
| --- | --- |
| API key | The key you call the API with. It starts with `gtai_`; you create it on your account page. |
| Token | The unit text is processed in. Usage and limits are counted in tokens. |
| Credit | Your balance for using the API. It is shown in tokens and goes down as you use the API. |
| Account page | Where you manage your account, API keys, usage and credit ([my.gotoai.com](https://my.gotoai.com/)). |

## How your data is handled

- The text you send (input data) and the vectors returned (output data) are used only to answer the request, and are not stored afterwards.
- Input and output data are not kept in logs or other records, not viewed, and not used to train machine-learning models.
- To measure usage, apply limits, prevent abuse and handle incidents, we keep usage records: the time of each request, the API key's identifier, the model, the number of tokens, the result and similar. Usage records never contain the content of input or output data.
- Input data is processed on GotoAI's own infrastructure in Japan, or on computing resources in data centres in Japan.

The binding conditions are those of the GotoAI API Terms of Service.
