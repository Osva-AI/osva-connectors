import { ConnectorSdkError } from "@osva-ai/connector-sdk";
import { describe, expect, it } from "vitest";

import { GSC_ACCESS_TOKEN_ENV } from "../src/constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  resolveGscAccessTokenProviders,
} from "../src/managed-access-token-auth.js";

describe("resolveGscAccessTokenProviders", () => {
  it("uses injected bearer for both providers when token env is set", async () => {
    const { tokenProvider, urlInspectionTokenProvider } =
      resolveGscAccessTokenProviders({
        [GSC_ACCESS_TOKEN_ENV]: "gsc-static-token",
      });
    await expect(tokenProvider.getAuthorizationHeader()).resolves.toBe(
      "Bearer gsc-static-token",
    );
    await expect(
      urlInspectionTokenProvider.getAuthorizationHeader(),
    ).resolves.toBe("Bearer gsc-static-token");
  });

  it("fails closed for managed stdio without access token", () => {
    expect(() =>
      resolveGscAccessTokenProviders({
        [OSVA_MANAGED_CONNECTOR_STDIO_ENV]: "1",
      }),
    ).toThrow(ConnectorSdkError);
  });
});
