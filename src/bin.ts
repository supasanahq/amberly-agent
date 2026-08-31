#!/usr/bin/env node
import { runCli } from "./cli";

try {
  process.exitCode = await runCli(process.argv.slice(2), {
    env: process.env,
    fetch: (request) => fetch(request),
    stdout: (line) => process.stdout.write(`${line}\n`),
    stderr: (line) => process.stderr.write(`${line}\n`),
  });
} catch {
  process.stderr.write("INTERNAL_ERROR: The Amberly CLI could not complete the request.\n");
  process.exitCode = 1;
}
