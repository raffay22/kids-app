/**
 * Feature flag: NEXT_PUBLIC_HOME.
 * Zero-import module so HomeDashboard adds 0 bytes to the / route bundle!
 */
export function isHomeFeatureEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_HOME;
  if (flag === "false" || flag === "0") return false;
  return true;
}
