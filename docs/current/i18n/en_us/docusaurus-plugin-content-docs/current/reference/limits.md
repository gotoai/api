---
sidebar_position: 5
title: Limits
description: Per-request limits, requests in progress, and limits from credit in the GotoAI API.
---

# Limits

## Per request

| Item | Limit | When exceeded |
| --- | --- | --- |
| Number of inputs | 128 | `400 batch_too_large` |
| Total length of the inputs | About 400,000 characters | `400 batch_too_large` |
| Size of the request body | 4 MB | `413` |
| Tokens in one input | `ruri-v3-310m@8k`: 8,192; `harrier-oss-v1-0.6b@32k`: 32,768 | `400` |

- The total length is checked with a token count estimated from the characters (0.75 tokens per character, at most 300,000 tokens). What you are charged is the number of tokens actually processed.
- The tokens in one input include the `input_type` prefix.

## Requests in progress

| Item | Limit | When exceeded |
| --- | --- | --- |
| Requests in progress per account | 4 | `429 too_many_concurrent_requests` |

This counts all of the account's API keys together. When processing many documents, keep to 4 parallel requests or fewer.

Many requests in a short time from the same IP address may also be limited with `429 too_many_requests`.

## Limits from credit

- With no credit left, requests return `429 insufficient_quota`.
- On a monthly plan with a slow lane, you can keep using the API after your credit runs out, up to a number of tokens per hour. Beyond that, requests return `429 rate_limit_exceeded`.

For details, see [Credit and usage](../account/credits.md).

:::note
Limits may change to keep the service stable.
:::
