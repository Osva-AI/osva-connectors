import { ConnectorSdkError } from "@osva-ai/connector-sdk";

import {
  ANALYTICS_ADMIN_API_HOST,
  ANALYTICS_DATA_API_HOST,
  DEFAULT_REQUEST_TIMEOUT_MS,
  GA4_ADMIN_API_HOST_OVERRIDE_ENV,
  GA4_ALLOW_TEST_API_HOST_ENV,
  GA4_DATA_API_HOST_OVERRIDE_ENV,
  GA4_PROPERTY_ID_ENV,
  GA4_TIMEOUT_MS_ENV,
} from "./constants.js";
import { normalizePropertyIdInput } from "./property-id.js";
import { ga4ConfigSchema, type Ga4Config } from "./schemas.js";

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
  const allowTest = parseBooleanFlag(env[GA4_ALLOW_TEST_API_HOST_ENV], false);
  const override = env[overrideEnv]?.trim();
  if (override !== undefined && override.length > 0) {
    if (!allowTest) {
      throw new ConnectorSdkError(
        "CONFIGURATION_ERROR",
        "GA4 API host override requires OSVA_CONNECTOR_GA4_ALLOW_TEST_API_HOST=true.",
      );
    }
    return new URL(override).origin;
  }
  return productionDefault;
}

export function loadGa4Config(env: NodeJS.ProcessEnv = process.env): Ga4Config {
  const rawPropertyId = env[GA4_PROPERTY_ID_ENV];
  let defaultPropertyId: string | undefined;
  if (rawPropertyId !== undefined && rawPropertyId.trim().length > 0) {
    try {
      defaultPropertyId = normalizePropertyIdInput(rawPropertyId.trim());
    } catch (error) {
      if (error instanceof ConnectorSdkError) {
        throw error;
      }
      throw new ConnectorSdkError(
        "CONFIGURATION_ERROR",
        "GA4 default property ID is not valid.",
      );
    }
  }

  const requestTimeoutMs = readBoundedInt(
    env[GA4_TIMEOUT_MS_ENV],
    DEFAULT_REQUEST_TIMEOUT_MS,
    "Request timeout",
  );

  const parsed = ga4ConfigSchema.safeParse({
    defaultPropertyId,
    requestTimeoutMs,
    dataApiHost: resolveApiHostOverride(
      env,
      GA4_DATA_API_HOST_OVERRIDE_ENV,
      ANALYTICS_DATA_API_HOST,
    ),
    adminApiHost: resolveApiHostOverride(
      env,
      GA4_ADMIN_API_HOST_OVERRIDE_ENV,
      ANALYTICS_ADMIN_API_HOST,
    ),
  });

  if (!parsed.success) {
    throw new ConnectorSdkError(
      "CONFIGURATION_ERROR",
      "GA4 connector configuration is invalid.",
    );
  }

  return parsed.data;
}
