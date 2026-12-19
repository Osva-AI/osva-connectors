#!/usr/bin/env node
import { serveStdio } from "@osva-ai/connector-sdk";

import { loadGa4Config } from "./config.js";
import { createGa4Connector } from "./connector.js";
import { resolveGa4AccessTokenProvider } from "./managed-access-token-auth.js";
import { createGa4RestClient } from "./ga4-rest-client.js";

const config = loadGa4Config(process.env);
const tokenProvider = resolveGa4AccessTokenProvider(process.env);
const client = createGa4RestClient({
  tokenProvider,
  requestTimeoutMs: config.requestTimeoutMs,
  dataApiHost: config.dataApiHost,
  adminApiHost: config.adminApiHost,
});
const connector = createGa4Connector({
  client,
  ...(config.defaultPropertyId !== undefined
    ? { defaultPropertyId: config.defaultPropertyId }
    : {}),
});

await serveStdio(connector);
