import { ConnectorSdkError } from "@osva-ai/connector-sdk";
import { describe, expect, it } from "vitest";

import { GOOGLE_ADS_ACCESS_TOKEN_ENV } from "../src/constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  resolveGoogleAdsAccessTokenProvider,
} from "../src/managed-access-token-auth.js";
import { FAKE_GOOGLE_ADS_ACCESS_TOKEN } from "./fixtures/mock-google-ads-http-server.js";

describe("resolveGoogleAdsAccessTokenProvider", () => {
  it("uses injected bearer token when access token env is set", async () => {
    const provider = resolveGoogleAdsAccessTokenProvider({
      [GOOGLE_ADS_ACCESS_TOKEN_ENV]: FAKE_GOOGLE_ADS_ACCESS_TOKEN,
    });
    await expect(provider.getAuthorizationHeader()).resolves.toBe(
      `Bearer ${FAKE_GOOGLE_ADS_ACCESS_TOKEN}`,
    );
  });

  it("fails closed for managed stdio without access token", () => {
    expect(() =>
      resolveGoogleAdsAccessTokenProvider({
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "true",
      }),
    ).toThrow(ConnectorSdkError);
  });

  it("does not require access token for standalone execution without managed flag", () => {
    expect(() => resolveGoogleAdsAccessTokenProvider({})).not.toThrow();
  });
});
