import { z } from "zod";

import { MAX_REQUEST_TIMEOUT_MS, MIN_REQUEST_TIMEOUT_MS } from "./constants.js";

export const gscConfigSchema = z
  .object({
    defaultSiteUrl: z.string().min(1).optional(),
    requestTimeoutMs: z
      .number()
      .int()
      .min(MIN_REQUEST_TIMEOUT_MS)
      .max(MAX_REQUEST_TIMEOUT_MS),
    webmastersApiHost: z.string().trim().min(1),
    searchConsoleApiHost: z.string().trim().min(1),
  })
  .strict();

export type GscConfig = z.infer<typeof gscConfigSchema>;
