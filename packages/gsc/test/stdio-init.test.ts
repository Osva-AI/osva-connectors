import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  GSC_ACCESS_TOKEN_ENV,
  GSC_ALLOW_TEST_API_HOST_ENV,
  GSC_PROPERTY_LIST_TOOL,
  GSC_SEARCH_CONSOLE_API_HOST_OVERRIDE_ENV,
  GSC_SITE_URL_ENV,
  GSC_WEBMASTERS_API_HOST_OVERRIDE_ENV,
} from "../src/constants.js";
import { OSVA_MANAGED_CONNECTOR_STDIO_ENV } from "../src/managed-access-token-auth.js";
import {
  FAKE_GSC_ACCESS_TOKEN,
  MOCK_SITE_URL,
  startMockGscHttpServer,
  type MockGscHttpServer,
} from "./fixtures/mock-gsc-http-server.js";

const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const stdioEntry = path.join(packageRoot, "dist", "stdio.js");

describe("GSC STDIO entrypoint", () => {
  let server: MockGscHttpServer | undefined;
  let client: Client | undefined;

  afterEach(async () => {
    try {
      await client?.close();
    } catch {
      // ignore
    }
    client = undefined;
    await server?.close();
    server = undefined;
  });

  it("initializes and lists properties with injected bearer auth", async () => {
    server = await startMockGscHttpServer();
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [stdioEntry],
      env: {
        ...process.env,
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "true",
        [GSC_ACCESS_TOKEN_ENV]: FAKE_GSC_ACCESS_TOKEN,
        [GSC_SITE_URL_ENV]: MOCK_SITE_URL,
        [GSC_ALLOW_TEST_API_HOST_ENV]: "true",
        [GSC_WEBMASTERS_API_HOST_OVERRIDE_ENV]: server.webmastersApiOrigin,
        [GSC_SEARCH_CONSOLE_API_HOST_OVERRIDE_ENV]:
          server.searchConsoleApiOrigin,
      },
    });
    client = new Client({ name: "gsc-stdio-init-test", version: "1.0.0" });
    await client.connect(transport);
    const result = await client.callTool({
      name: GSC_PROPERTY_LIST_TOOL,
      arguments: {},
    });
    expect(result.isError).not.toBe(true);
    expect(server.getLastAuthorization()).toBe(
      `Bearer ${FAKE_GSC_ACCESS_TOKEN}`,
    );
  }, 60_000);
});
