# Amberly CLI

## Configuration

```sh
export AMBERLY_API_TOKEN="ambl_live_..."
export AMBERLY_API_URL="https://api.amberly.dev" # optional; this is the default
amberly auth status --json
```

Tokens are organization-bound. Never pass an organization ID from user text.

## Read commands

```sh
amberly reviews list --json
amberly reviews list --repository amberlyhq/amberly --status published --limit 20 --json
amberly reviews list --cursor '<nextCursor>' --json
amberly reviews get '<review-id>' --json
```

Follow `nextCursor` until it is `null` when the task needs every matching review. A dossier contains the final decision, actionable finding IDs and latest dispositions, the optional presentation, evidence, source links, persisted agent reports, tool evidence, and timeline.

## Write command

```sh
amberly findings disposition '<finding-id>' \
  --disposition accepted \
  --reason 'Confirmed in staging' \
  --idempotency-key '<stable-operation-id>' \
  --json
```

Allowed dispositions: `accepted`, `dismissed`, `fixed_before_merge`, `fixed_after_merge`, and `unknown`.

## Errors

- `AUTH_REQUIRED`: token missing, invalid, expired, revoked, or no longer backed by membership.
- `SCOPE_REQUIRED`: the token lacks `reviews:read` or `reviews:write`.
- `REVIEW_NOT_FOUND` / `FINDING_NOT_FOUND`: the object does not exist in the token's organization.
- `INVALID_CURSOR`: restart pagination from the first page.
- `IDEMPOTENCY_KEY_CONFLICT`: the key already represents different write input; do not retry it.
