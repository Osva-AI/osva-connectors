import { ConnectorSdkError } from "@osva-ai/connector-sdk";

import type { GoogleAdsTokenProvider } from "./google-ads-auth.js";
import {
  createGoogleAuthTokenProvider,
  createStaticBearerTokenProvider,
} from "./google-ads-auth.js";
import { GOOGLE_ADS_ACCESS_TOKEN_ENV } from "./constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

export {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

export function resolveGoogleAdsAccessTokenProvider(
  env: NodeJS.ProcessEnv = process.env,
): GoogleAdsTokenProvider {
  const managed = parseManagedStdioExecutionFlag(
    env[OSVA_MANAGED_CONNECTOR_STDIO_ENV],
  );
  const token = env[GOOGLE_ADS_ACCESS_TOKEN_ENV]?.trim();
  if (token !== undefined && token.length > 0) {
    return createStaticBearerTokenProvider(token);
  }
  if (managed) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      "Google Ads managed execution requires OSVA_CONNECTOR_GOOGLE_ADS_ACCESS_TOKEN.",
    );
  }
  return createGoogleAuthTokenProvider();
}
