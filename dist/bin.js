#!/usr/bin/env node

// src/cli.ts
function parseArgs(args) {
  const positionals = [];
  const flags = new Map;
  for (let index = 0;index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith("--")) {
      positionals.push(arg);
      continue;
    }
    const name = arg.slice(2);
    const next = args[index + 1];
    if (!next || next.startsWith("--"))
      flags.set(name, true);
    else {
      flags.set(name, next);
      index += 1;
    }
  }
  return { positionals, flags };
}
function value(flags, name) {
  const result = flags.get(name);
  return typeof result === "string" ? result : undefined;
}
function usage(runtime) {
  runtime.stderr("Usage: amberly auth status | reviews list|get | findings disposition. Set AMBERLY_API_TOKEN and AMBERLY_API_URL.");
  return 2;
}
async function apiRequest(runtime, path, init, flags) {
  const token = value(flags, "token") ?? runtime.env.AMBERLY_API_TOKEN;
  if (!token) {
    runtime.stderr("AMBERLY_API_TOKEN is required. Create a scoped token in Amberly and export it before running the CLI.");
    return { ok: false, code: 2 };
  }
  const base = (value(flags, "api-url") ?? runtime.env.AMBERLY_API_URL ?? "https://api.amberly.dev").replace(/\/$/, "");
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${token}`);
  headers.set("accept", "application/json");
  const response = await runtime.fetch(new Request(`${base}${path}`, { ...init, headers }));
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = typeof data === "object" && data !== null && "error" in data && typeof data.error === "object" && data.error !== null ? data.error : null;
    const code = error && "code" in error && typeof error.code === "string" ? error.code : "REQUEST_FAILED";
    const message = error && "message" in error && typeof error.message === "string" ? error.message : `HTTP ${response.status}`;
    runtime.stderr(`${code}: ${message}`);
    return { ok: false, code: 1 };
  }
  return { ok: true, data };
}
async function runCli(args, runtime) {
  const parsed = parseArgs(args);
  const [group, command, identifier] = parsed.positionals;
  if (group === "auth" && command === "status") {
    const response = await apiRequest(runtime, "/v1/me", {}, parsed.flags);
    if (!response.ok)
      return response.code;
    runtime.stdout(JSON.stringify(response.data, null, 2));
    return 0;
  }
  if (group === "reviews" && command === "list") {
    const query = new URLSearchParams;
    for (const name of ["repository", "status", "limit", "cursor"]) {
      const item = value(parsed.flags, name);
      if (item)
        query.set(name, item);
    }
    const response = await apiRequest(runtime, `/v1/reviews${query.size ? `?${query}` : ""}`, {}, parsed.flags);
    if (!response.ok)
      return response.code;
    runtime.stdout(JSON.stringify(response.data, null, 2));
    return 0;
  }
  if (group === "reviews" && command === "get" && identifier) {
    const response = await apiRequest(runtime, `/v1/reviews/${encodeURIComponent(identifier)}`, {}, parsed.flags);
    if (!response.ok)
      return response.code;
    runtime.stdout(JSON.stringify(response.data, null, 2));
    return 0;
  }
  if (group === "findings" && command === "disposition" && identifier) {
    const disposition = value(parsed.flags, "disposition");
    if (!disposition)
      return usage(runtime);
    const response = await apiRequest(runtime, `/v1/findings/${encodeURIComponent(identifier)}/dispositions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": value(parsed.flags, "idempotency-key") ?? crypto.randomUUID()
      },
      body: JSON.stringify({ disposition, reason: value(parsed.flags, "reason") ?? null })
    }, parsed.flags);
    if (!response.ok)
      return response.code;
    runtime.stdout(JSON.stringify(response.data, null, 2));
    return 0;
  }
  return usage(runtime);
}

// src/bin.ts
try {
  process.exitCode = await runCli(process.argv.slice(2), {
    env: process.env,
    fetch: (request) => fetch(request),
    stdout: (line) => process.stdout.write(`${line}
`),
    stderr: (line) => process.stderr.write(`${line}
`)
  });
} catch {
  process.stderr.write(`INTERNAL_ERROR: The Amberly CLI could not complete the request.
`);
  process.exitCode = 1;
}
