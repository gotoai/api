---
sidebar_position: 4
title: Errors
description: The error format of the GotoAI API, every error code, and what to do about each.
---

# Errors

Errors come back as an HTTP status code and JSON in OpenAI's format.

```json
{
  "error": {
    "message": "At most 128 inputs per request; split the request.",
    "type": "invalid_request_error",
    "param": "input",
    "code": "batch_too_large"
  }
}
```

| Field | Description |
| --- | --- |
| `message` | An explanation for people to read. Its wording may change, so check `code` in your program. |
| `type` | The class of error. |
| `param` | The parameter that caused it, if any. |
| `code` | A code for the kind of error. |

Requests that fail with an error are not charged.

## Error codes

The "Retry" column says whether sending the same request again can succeed.

### Request errors

| HTTP | `code` | Meaning and what to do | Retry |
| --- | --- | --- | --- |
| 400 | `invalid_request` | The body isn't JSON, a parameter isn't supported, `input` is empty, and similar. Check `message` and `param`. | ✗ |
| 400 | `model_required` | `model` is missing. | ✗ |
| 400 | `batch_too_large` | Too many inputs, or too long in total. Split the request (see [Limits](./limits.md)). | ✗ |
| 400 | `invalid_input_type` | The model doesn't support this `input_type`. | ✗ |
| 400 | (other) | An input is longer than the model's maximum tokens. Split it into shorter inputs. | ✗ |
| 404 | `model_not_found` | No model has this ID. | ✗ |
| 404 | `not_found` | No such path. Check the URL. | ✗ |

### Authentication and account

| HTTP | `code` | Meaning and what to do | Retry |
| --- | --- | --- | --- |
| 401 | `invalid_api_key` | The API key is missing or not valid. | ✗ |
| 401 | `api_key_expired` | The API key has expired. Create a new one. | ✗ |
| 401 | `api_key_revoked` | The API key has been revoked. Create a new one. | ✗ |
| 403 | `account_inactive` | The account can't be used. See your account page. | ✗ |

### Limits and credit

| HTTP | `code` | Meaning and what to do | Retry |
| --- | --- | --- | --- |
| 429 | `too_many_concurrent_requests` | The account has as many requests in progress as it may. Send again once one has finished. | ✓ |
| 429 | `too_many_requests` | Too many requests from the same IP address. Slow down and retry. | ✓ |
| 429 | `insufficient_quota` | No credit is left. Retrying won't help. Check your credit on your account page. | ✗ |
| 429 | `rate_limit_exceeded` | No credit is left, and the slow lane's amount for now is used up. Retry after the seconds in `Retry-After`. | ✓ |
| 413 | `request_too_large` | No credit is left, and the request is larger than the slow lane takes at once. Split it into smaller requests. | ✗ |

For the slow lane, see [Credit and usage](../account/credits.md).

### Service state

| HTTP | `code` | Meaning and what to do | Retry |
| --- | --- | --- | --- |
| 502 | `upstream_error` | The model service couldn't be reached. Retry after a while. | ✓ |
| 503 | `server_overloaded` | The service is busy. Retry in a few seconds. | ✓ |
| 503 | `model_busy` | The model is busy. Retry after the seconds in `Retry-After`. | ✓ |
| 503 | `model_loading` | The model is starting. Retry after the seconds in `Retry-After`. | ✓ |
| 503 | `model_unavailable` | The model is briefly unavailable. Retry after a while. | ✓ |
| 503 | `account_service_unavailable` | The account can't be checked right now. Retry after a while. | ✓ |
| 503 | `service_paused` | The service is paused for maintenance. Retry after a while. | ✓ |

## How to retry

- If there is a `Retry-After` header, wait that many seconds before retrying.
- If there isn't, wait 1 second, then 2, then 4 and so on, doubling each time, and cap the number of retries.
- OpenAI's SDKs retry `429` and `5xx` on their own (see [Client libraries](../guides/clients.md#retries)). Note that they retry `insufficient_quota` too, so it surfaces as an error only after the retries run out.
