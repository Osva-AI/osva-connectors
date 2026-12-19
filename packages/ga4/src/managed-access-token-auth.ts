import { ConnectorSdkError } from "@osva-ai/connector-sdk";

import type { Ga4TokenProvider } from "./ga4-auth.js";
import {
  createGoogleAuthTokenProvider,
  createStaticBearerTokenProvider,
} from "./ga4-auth.js";
import { GA4_ACCESS_TOKEN_ENV } from "./constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

export {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

/**
 * Prefer OSVA-managed bearer token; use Application Default Credentials only for
 * standalone operator workflows when managed execution is not indicated.
 */
export function resolveGa4AccessTokenProvider(
  env: NodeJS.ProcessEnv = process.env,
): Ga4TokenProvider {
  const managed = parseManagedStdioExecutionFlag(
    env[OSVA_MANAGED_CONNECTOR_STDIO_ENV],
  );
  const token = env[GA4_ACCESS_TOKEN_ENV]?.trim();
  if (token !== undefined && token.length > 0) {
    return createStaticBearerTokenProvider(token);
  }
  if (managed) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      "GA4 managed execution requires OSVA_CONNECTOR_GA4_ACCESS_TOKEN.",
    );
  }
  return createGoogleAuthTokenProvider();
}
