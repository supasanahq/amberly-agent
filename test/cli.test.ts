import { expect, test } from "bun:test";
import { runCli } from "../src/cli";

test("reviews list prints machine-readable JSON and sends configured credentials", async () => {
  let received: Request | undefined;
  const stdout: string[] = [];
  const exitCode = await runCli(["reviews", "list", "--repository", "amberlyhq/amberly", "--json"], {
    env: { AMBERLY_API_URL: "https://api.amberly.dev", AMBERLY_API_TOKEN: "ambl_test_secret" },
    fetch: async (request) => {
      received = request;
      return Response.json({ items: [{ id: "review-1" }], nextCursor: null });
    },
    stdout: (line) => stdout.push(line),
    stderr: () => {},
  });

  expect(exitCode).toBe(0);
  expect(received?.url).toBe("https://api.amberly.dev/v1/reviews?repository=amberlyhq%2Famberly");
  expect(received?.headers.get("authorization")).toBe("Bearer ambl_test_secret");
  expect(JSON.parse(stdout.join("\n"))).toEqual({ items: [{ id: "review-1" }], nextCursor: null });
});

test("auth status explains missing configuration without making a request", async () => {
  const stderr: string[] = [];
  const exitCode = await runCli(["auth", "status"], {
    env: {},
    fetch: async () => {
      throw new Error("unexpected request");
    },
    stdout: () => {},
    stderr: (line) => stderr.push(line),
  });

  expect(exitCode).toBe(2);
  expect(stderr.join("\n")).toContain("AMBERLY_API_TOKEN");
});
