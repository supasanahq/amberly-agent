# Amberly for agents

The public CLI and agent skill for Amberly. Query exact-SHA review decisions, evidence, agent reports, and actionable findings without scraping the UI.

## CLI

Create a scoped token under **Settings → Agent access**, then:

```sh
npm install --global https://github.com/amberlyhq/amberly-agent/archive/refs/heads/main.tar.gz
export AMBERLY_API_TOKEN="ambl_live_..."
amberly auth status --json
amberly reviews list --repository owner/repository --json
amberly reviews get REVIEW_ID --json
```

Set `AMBERLY_API_TOKEN`. The default service is `https://api.amberly.dev`; override it with `AMBERLY_API_URL` for local or self-hosted installations.

## Agent skill

```sh
npx skills add amberlyhq/amberly-agent --skill amberly
```

The skill teaches an agent how to navigate Amberly, interpret Risk → Attention → Action decisions, keep exact revisions separate, and make safe idempotent writes through the CLI.

## Remote MCP

- URL: `https://api.amberly.dev/mcp`
- Authentication: `Authorization: Bearer <AMBERLY_API_TOKEN>`
- Tools: `whoami`, `list_reviews`, `get_review`, `record_finding_disposition`

The MCP server and CLI use the same tenant-scoped API, scopes, validation, and idempotency rules. A read-only token cannot call the write tool.

MCP client configuration differs by host. Set the URL and Bearer header in your host's remote MCP settings; do not put the token in a checked-in file.

## Development

```sh
bun install --frozen-lockfile
bun run check
```

The CLI requires Node.js 20 or newer at runtime. Source development uses Bun 1.4.0.

## Security

Please report vulnerabilities using the instructions in [SECURITY.md](SECURITY.md). Do not open a public issue for a suspected vulnerability.
