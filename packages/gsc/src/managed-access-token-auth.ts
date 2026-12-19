import { ConnectorSdkError } from "@osva-ai/connector-sdk";

import type { GscTokenProvider } from "./gsc-auth.js";
import {
  createGoogleAuthTokenProvider,
  createStaticBearerTokenProvider,
} from "./gsc-auth.js";
import {
  GSC_ACCESS_TOKEN_ENV,
  GSC_READONLY_SCOPE,
  GSC_URL_INSPECTION_SCOPE,
} from "./constants.js";
import {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

export {
  OSVA_MANAGED_CONNECTOR_STDIO_ENV,
  parseManagedStdioExecutionFlag,
} from "./managed-stdio-flag.js";

export function resolveGscAccessTokenProviders(
  env: NodeJS.ProcessEnv = process.env,
): {
  readonly tokenProvider: GscTokenProvider;
  readonly urlInspectionTokenProvider: GscTokenProvider;
} {
  const managed = parseManagedStdioExecutionFlag(
    env[OSVA_MANAGED_CONNECTOR_STDIO_ENV],
  );
  const token = env[GSC_ACCESS_TOKEN_ENV]?.trim();
  if (token !== undefined && token.length > 0) {
    const staticProvider = createStaticBearerTokenProvider(token);
    return {
      tokenProvider: staticProvider,
      urlInspectionTokenProvider: staticProvider,
    };
  }
  if (managed) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      "Search Console managed execution requires OSVA_CONNECTOR_GSC_ACCESS_TOKEN.",
    );
  }
  return {
    tokenProvider: createGoogleAuthTokenProvider({
      scopes: [GSC_READONLY_SCOPE],
    }),
    urlInspectionTokenProvider: createGoogleAuthTokenProvider({
      scopes: [GSC_URL_INSPECTION_SCOPE],
    }),
  };
}
