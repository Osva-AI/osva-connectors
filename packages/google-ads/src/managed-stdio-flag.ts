/** Set by OSVA when spawning managed integration STDIO connectors. */
export const OSVA_MANAGED_CONNECTOR_STDIO_ENV = "OSVA_MANAGED_CONNECTOR_STDIO";

export function parseManagedStdioExecutionFlag(
  raw: string | undefined,
): boolean {
  if (raw === undefined || raw.trim().length === 0) {
    return false;
  }
  const normalized = raw.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}
