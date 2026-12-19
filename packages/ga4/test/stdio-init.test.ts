import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  GA4_ACCESS_TOKEN_ENV,
  GA4_ALLOW_TEST_API_HOST_ENV,
  GA4_ADMIN_API_HOST_OVERRIDE_ENV,
  GA4_DATA_API_HOST_OVERRIDE_ENV,
  GA4_METADATA_GET_TOOL,
  GA4_PROPERTY_ID_ENV,
} from "../src/constants.js";
import { OSVA_MANAGED_CONNECTOR_STDIO_ENV } from "../src/managed-access-token-auth.js";
import {
  FAKE_GA4_ACCESS_TOKEN,
  MOCK_PROPERTY_ID,
  startMockGa4HttpServer,
  type MockGa4HttpServer,
} from "./fixtures/mock-ga4-http-server.js";

const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const stdioEntry = path.join(packageRoot, "dist", "stdio.js");

describe("GA4 STDIO entrypoint", () => {
  let server: MockGa4HttpServer | undefined;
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

  it("initializes and calls a read-only tool with injected bearer auth", async () => {
    server = await startMockGa4HttpServer();
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [stdioEntry],
      env: {
        ...process.env,
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "true",
        [GA4_ACCESS_TOKEN_ENV]: FAKE_GA4_ACCESS_TOKEN,
        [GA4_PROPERTY_ID_ENV]: MOCK_PROPERTY_ID,
        [GA4_ALLOW_TEST_API_HOST_ENV]: "true",
        [GA4_DATA_API_HOST_OVERRIDE_ENV]: server.dataApiOrigin,
        [GA4_ADMIN_API_HOST_OVERRIDE_ENV]: server.adminApiOrigin,
      },
    });
    client = new Client({ name: "stdio-init-test", version: "1.0.0" });
    await client.connect(transport);
    const tools = await client.listTools({});
    expect(tools.tools.map((tool) => tool.name)).toContain(
      GA4_METADATA_GET_TOOL,
    );
    const result = await client.callTool({
      name: GA4_METADATA_GET_TOOL,
      arguments: { type: "all", limit: 5 },
    });
    expect(result.isError).not.toBe(true);
  }, 60_000);
});
