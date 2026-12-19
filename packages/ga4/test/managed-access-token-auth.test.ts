import { ConnectorSdkError } from "@osva-ai/connector-sdk";
import { describe, expect, it } from "vitest";

import { GA4_ACCESS_TOKEN_ENV } from "../src/constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  resolveGa4AccessTokenProvider,
} from "../src/managed-access-token-auth.js";
import { FAKE_GA4_ACCESS_TOKEN } from "./fixtures/mock-ga4-http-server.js";

describe("resolveGa4AccessTokenProvider", () => {
  it("uses injected bearer token when access token env is set", async () => {
    const provider = resolveGa4AccessTokenProvider({
      [GA4_ACCESS_TOKEN_ENV]: FAKE_GA4_ACCESS_TOKEN,
    });
    await expect(provider.getAuthorizationHeader()).resolves.toBe(
      `Bearer ${FAKE_GA4_ACCESS_TOKEN}`,
    );
  });

  it("fails closed for managed stdio without access token", () => {
    expect(() =>
      resolveGa4AccessTokenProvider({
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "true",
      }),
    ).toThrow(ConnectorSdkError);
  });

  it("does not require access token for standalone execution without managed flag", () => {
    expect(() => resolveGa4AccessTokenProvider({})).not.toThrow();
  });
});
