---
sidebar_position: 3
title: Credit and usage
description: How to get credit, how to check usage, and what happens when credit runs out.
---

# Credit and usage

Using the GotoAI API spends credit. Credit is shown in tokens and goes down by the number of tokens processed (`usage.prompt_tokens` in each response).

## Getting credit

| How | What you get |
| --- | --- |
| Sign-up bonus | Sign up while a sign-up campaign is running, and you are given credit for free. |
| Card bonus | While a campaign is running, adding a credit card may give you credit. |
| Coupons | Under **Campaigns** on your account page, enter an entry code to get a coupon; redeem it to receive credit. |
| Monthly plans | Sign up for a plan under **Billing** on your account page to receive credit every month. |
| Pay-as-you-go | With a monthly plan, turn this on to keep using the API after your credit runs out and pay for what you use afterwards. |

- Free credit has an expiry date and lapses after it.
- A monthly plan's credit lapses at the end of that month's period; it doesn't carry over.
- Campaign conditions, the plans and their prices, and the pay-as-you-go rate are shown on your account page and in the notice under the Specified Commercial Transactions Act.

## Checking your usage

Under **Usage** on your account page, you can see for each month:

- Credit left
- Tokens used
- API requests
- A chart of tokens used per day

The latest usage takes from a few minutes up to about 15 minutes to appear.

The credit you hold, by type, amount granted, amount left and expiry, and its history are under **Billing**.

## How usage is counted

- The `usage.prompt_tokens` of each successful request is its usage. It includes the `input_type` prefix.
- Requests that fail with an error are not counted.
- Sending the same text again counts again each time. Not resending unchanged text saves usage.

## When credit runs out

- New requests return `429 insufficient_quota`. Retrying won't help: add credit, for example by redeeming a coupon or signing up for a monthly plan.
- On a monthly plan with a slow lane, you can keep using the API at no extra charge after your credit runs out, up to a number of tokens per hour. A request beyond that returns `429 rate_limit_exceeded`; retry after the seconds in `Retry-After`. A request too large to be handled at once returns `413 request_too_large`; split it into smaller requests.
- With pay-as-you-go turned on, you can keep using the API, paid afterwards, up to the spending limit you set.
