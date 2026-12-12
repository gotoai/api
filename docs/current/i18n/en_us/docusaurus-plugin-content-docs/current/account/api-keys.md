---
sidebar_position: 2
title: Managing API keys
description: Creating API keys, their expiry, renaming and revoking them.
---

# Managing API keys

Create and manage API keys under **API Keys** on your account page.

## Create a key

1. Click **Create New API Key**.
2. Choose a name and an expiry, and click **Create**.
   - **Name**: something that says what the key is for (for example, `search-server` or `dev-laptop`). You can change it later.
   - **Expires after**: 3 months, 6 months, 1 year (the default) or 3 years.
3. The key, starting with `gtai_`, is shown. Copy it and keep it somewhere safe, such as a password manager.

:::warning
The key is shown only once, right after it is created. GotoAI doesn't store the key itself, so it can't be shown again. If you lose it, create a new one.
:::

An account can have up to 10 active API keys.

## The list of keys

The **API Keys** list shows each key's name, the end of the key, its status (Active, Expired or Revoked), when it was created and when it expires. The full key is never shown.

## Expiry

- A key past its expiry stops working (`401 api_key_expired`). Expiry can't be extended.
- We email you as the expiry approaches. Before then, create a new key and replace the old one wherever it is used.

## Revoke a key

If a key has leaked or is no longer needed, revoke it with **Revoke** in the list.

- A revocation normally reaches the API within 15 minutes. Use of the key until then counts as your account's usage.
- A revoked key can't be restored.

## Tips for keeping keys safe

- **One key per use**: create a separate key for each server or device, so that if one leaks you can revoke just that key.
- **Keep keys out of code**: read them from environment variables or a secrets manager. Don't commit keys to Git or any other repository.
- **Don't use keys where others can see them**: a key embedded in a web page's code or a phone app can be read by anyone.

For important actions such as creating or revoking a key, you may be asked for your password again.
