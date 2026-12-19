#!/usr/bin/env node
import { serveStdio } from "@osva-ai/connector-sdk";

import { loadGscConfig } from "./config.js";
import { createGscConnector } from "./connector.js";
import { resolveGscAccessTokenProviders } from "./managed-access-token-auth.js";
import { createGscRestClient } from "./gsc-rest-client.js";

const config = loadGscConfig(process.env);
const { tokenProvider, urlInspectionTokenProvider } =
  resolveGscAccessTokenProviders(process.env);
const client = createGscRestClient({
  tokenProvider,
  urlInspectionTokenProvider,
  requestTimeoutMs: config.requestTimeoutMs,
  webmastersApiHost: config.webmastersApiHost,
  searchConsoleApiHost: config.searchConsoleApiHost,
});
const connector = createGscConnector({
  client,
  ...(config.defaultSiteUrl !== undefined
    ? { defaultSiteUrl: config.defaultSiteUrl }
    : {}),
});

await serveStdio(connector);
