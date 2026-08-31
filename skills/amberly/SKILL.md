---
name: amberly
description: Query Amberly change reviews, inspect exact-SHA evidence and agent reports, or record the outcome of an actionable finding through the Amberly CLI.
---

# Amberly

Use the `amberly` CLI. It returns JSON, so inspect fields directly instead of scraping prose.

## Start

1. Require `AMBERLY_API_TOKEN`. Use `AMBERLY_API_URL` only for non-production or self-hosted Amberly.
2. Run `amberly auth status --json` before review work. Stop if the organization or scopes are wrong.
3. Read [references/review-model.md](references/review-model.md) before interpreting an Amberly decision.
4. Read [references/cli.md](references/cli.md) for commands, pagination, and stable errors.

## Review workflow

1. Use `amberly reviews list --json` and narrow by `--repository owner/name` when known.
2. Ignore superseded reviews unless the user explicitly asks for history.
3. Run `amberly reviews get <review-id> --json` before making a claim. The list response is only a manifest.
4. Ground every claim in the dossier's exact `headSha`, evidence, source links, reports, and named gaps.
5. Treat the final `decision.action` as Amberly's decision-support result. Do not turn a gap, an agent opinion, or likely overlap into a stronger conclusion.

## Writes

`findings disposition` records human outcome evidence. It does not edit the review or merge code.

- Use an `id` from `actionableFindings`, never a title, presentation `findingId`, or array position.
- Explain the intended write and require the user's authorization immediately before running it.
- Supply a stable `--idempotency-key` so a retry cannot create two outcomes.
- Do not retry `IDEMPOTENCY_KEY_CONFLICT`; choose a new key only for genuinely different input.
