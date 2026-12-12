---
sidebar_position: 1
title: Authentication
description: How to authenticate to the GotoAI API with an API key.
---

# Authentication

Every request to the GotoAI API needs an API key. Send it as a Bearer token in the `Authorization` header.

```http
Authorization: Bearer gtai_...
```

```bash
curl https://embed.api.gotoai.com/v1/models \
  -H "Authorization: Bearer $GOTOAI_API_KEY"
```

## API keys

- An API key is a string starting with `gtai_`. You create it on your account page (see [Managing API keys](../account/api-keys.md)).
- Use of an API key is recorded as usage of the account that created it.
- API keys expire. A key that has expired or been revoked no longer works.

## Authentication errors

| HTTP | `code` | Meaning |
| --- | --- | --- |
| 401 | `invalid_api_key` | The API key is missing or not valid. |
| 401 | `api_key_expired` | The API key has expired. Create a new one. |
| 401 | `api_key_revoked` | The API key has been revoked. Create a new one. |
| 403 | `account_inactive` | The account can't be used. See your account page. |

## Keeping keys safe

- Use API keys only from places you alone control, such as your own server. A key embedded in a web page's code or a phone app can be read by anyone.
- Don't write keys into source code; read them from environment variables or a secrets manager.
- If you suspect a key has leaked, revoke it on your account page straight away. A revocation normally reaches the API within 15 minutes.
