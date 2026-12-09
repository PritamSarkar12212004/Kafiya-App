/**
 * Keep in sync with `android/app/build.gradle` (versionName) and the iOS
 * marketing version. The remote config compares this against
 * `minSupportedVersion` to force an update.
 */
export const APP_VERSION = '1.0.0';

/** Returns -1, 0 or 1 for a < b, a === b, a > b. */
export function compareVersions(a: string, b: string): number {
  const parse = (value: string): number[] =>
    value
      .split('.')
      .map((part) => Number.parseInt(part.replace(/\D/g, ''), 10))
      .map((part) => (Number.isFinite(part) ? part : 0));

  const left = parse(a);
  const right = parse(b);
  const length = Math.max(left.length, right.length);

  for (let i = 0; i < length; i += 1) {
    const l = left[i] ?? 0;
    const r = right[i] ?? 0;
    if (l < r) return -1;
    if (l > r) return 1;
  }
  return 0;
}
