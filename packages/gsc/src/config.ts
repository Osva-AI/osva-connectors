import { ConnectorSdkError } from "@osva-ai/connector-sdk";

import {
  DEFAULT_REQUEST_TIMEOUT_MS,
  GSC_ALLOW_TEST_API_HOST_ENV,
  GSC_SEARCH_CONSOLE_API_HOST_OVERRIDE_ENV,
  GSC_SITE_URL_ENV,
  GSC_TIMEOUT_MS_ENV,
  GSC_WEBMASTERS_API_HOST_OVERRIDE_ENV,
  SEARCH_CONSOLE_API_HOST,
  WEBMASTERS_API_HOST,
} from "./constants.js";
import { gscConfigSchema, type GscConfig } from "./schemas.js";
import { parseSiteUrl } from "./site-url.js";

function readBoundedInt(
  raw: string | undefined,
  fallback: number,
  label: string,
): number {
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  const value = Number(raw.trim());
  if (!Number.isInteger(value)) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      `${label} must be an integer.`,
    );
  }
  return value;
}

function parseBooleanFlag(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  throw new ConnectorSdkError(
    "CONFIGURATION_ERROR",
    "Boolean environment flag must be true or false.",
  );
}

function resolveApiHostOverride(
  env: NodeJS.ProcessEnv,
  overrideEnv: string,
  productionDefault: string,
): string {
  const allowTest = parseBooleanFlag(env[GSC_ALLOW_TEST_API_HOST_ENV], false);
  const override = env[overrideEnv]?.trim();
  if (override !== undefined && override.length > 0) {
    if (!allowTest) {
      throw new ConnectorSdkError(
        "CONFIGURATION_ERROR",
        "Search Console API host override requires OSVA_CONNECTOR_GSC_ALLOW_TEST_API_HOST=true.",
      );
    }
    return override.replace(/\/$/, "");
  }
  return productionDefault;
}

export function loadGscConfig(env: NodeJS.ProcessEnv = process.env): GscConfig {
  const rawSiteUrl = env[GSC_SITE_URL_ENV];
  let defaultSiteUrl: string | undefined;
  if (rawSiteUrl !== undefined && rawSiteUrl.trim().length > 0) {
    try {
      defaultSiteUrl = parseSiteUrl(rawSiteUrl.trim());
    } catch (error) {
      if (error instanceof ConnectorSdkError) {
        throw error;
      }
      throw new ConnectorSdkError(
        "CONFIGURATION_ERROR",
        "Search Console default siteUrl is not valid.",
      );
    }
  }

  const requestTimeoutMs = readBoundedInt(
    env[GSC_TIMEOUT_MS_ENV],
    DEFAULT_REQUEST_TIMEOUT_MS,
    "Request timeout",
  );

  const parsed = gscConfigSchema.safeParse({
    defaultSiteUrl,
    requestTimeoutMs,
    webmastersApiHost: resolveApiHostOverride(
      env,
      GSC_WEBMASTERS_API_HOST_OVERRIDE_ENV,
      WEBMASTERS_API_HOST,
    ),
    searchConsoleApiHost: resolveApiHostOverride(
      env,
      GSC_SEARCH_CONSOLE_API_HOST_OVERRIDE_ENV,
      SEARCH_CONSOLE_API_HOST,
    ),
  });

  if (!parsed.success) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      "Search Console connector configuration is invalid.",
    );
  }

  return parsed.data;
}
