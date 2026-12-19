import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { afterEach, describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  GOOGLE_ADS_ACCESS_TOKEN_ENV,
  GOOGLE_ADS_ALLOW_TEST_API_HOST_ENV,
  GOOGLE_ADS_API_HOST_OVERRIDE_ENV,
  ADS_CUSTOMER_LIST_TOOL,
  GOOGLE_ADS_DEVELOPER_TOKEN_ENV,
  GOOGLE_ADS_LOGIN_CUSTOMER_ID_ENV,
} from "../src/constants.js";
import { OSVA_MANAGED_CONNECTOR_STDIO_ENV } from "../src/managed-stdio-flag.js";
import {
  FAKE_GOOGLE_ADS_ACCESS_TOKEN,
  MOCK_CUSTOMER_ID,
  startMockGoogleAdsHttpServer,
  type MockGoogleAdsHttpServer,
} from "./fixtures/mock-google-ads-http-server.js";

const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const stdioEntry = path.join(packageRoot, "dist", "stdio.js");

describe("Google Ads STDIO entrypoint", () => {
  let server: MockGoogleAdsHttpServer | undefined;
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
    server = await startMockGoogleAdsHttpServer({
      expectedToken: FAKE_GOOGLE_ADS_ACCESS_TOKEN,
    });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [stdioEntry],
      env: {
        ...process.env,
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "true",
        [GOOGLE_ADS_ACCESS_TOKEN_ENV]: FAKE_GOOGLE_ADS_ACCESS_TOKEN,
        [GOOGLE_ADS_LOGIN_CUSTOMER_ID_ENV]: MOCK_CUSTOMER_ID,
        [GOOGLE_ADS_DEVELOPER_TOKEN_ENV]: "osva-fixture-developer-token",
        [GOOGLE_ADS_ALLOW_TEST_API_HOST_ENV]: "true",
        [GOOGLE_ADS_API_HOST_OVERRIDE_ENV]: server.apiOrigin,
      },
    });
    client = new Client({ name: "stdio-init-test", version: "1.0.0" });
    await client.connect(transport);
    const tools = await client.listTools({});
    expect(tools.tools.map((tool) => tool.name)).toContain(
      ADS_CUSTOMER_LIST_TOOL,
    );
    const result = await client.callTool({
      name: ADS_CUSTOMER_LIST_TOOL,
      arguments: { limit: 5 },
    });
    expect(result.isError).not.toBe(true);
    expect(server.getLastAuthorization()).toBe(
      `Bearer ${FAKE_GOOGLE_ADS_ACCESS_TOKEN}`,
    );
  }, 60_000);
});
