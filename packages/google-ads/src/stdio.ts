#!/usr/bin/env node
import { serveStdio } from "@osva-ai/connector-sdk";

import { loadGoogleAdsConfig } from "./config.js";
import { createGoogleAdsConnector } from "./connector.js";
import { resolveGoogleAdsAccessTokenProvider } from "./managed-access-token-auth.js";
import { createGoogleAdsRestClient } from "./google-ads-rest-client.js";

const config = loadGoogleAdsConfig(process.env);
const tokenProvider = resolveGoogleAdsAccessTokenProvider(process.env);
const client = createGoogleAdsRestClient({
  tokenProvider,
  requestTimeoutMs: config.requestTimeoutMs,
  apiHost: config.apiHost,
  ...(config.loginCustomerId !== undefined
    ? { loginCustomerId: config.loginCustomerId }
    : {}),
  ...(config.developerToken !== undefined
    ? { developerToken: config.developerToken }
    : {}),
});
const connector = createGoogleAdsConnector({
  client,
  maxRows: config.maxRows,
  ...(config.allowedCustomerIds !== undefined
    ? { allowedCustomerIds: config.allowedCustomerIds }
    : {}),
});

await serveStdio(connector);
