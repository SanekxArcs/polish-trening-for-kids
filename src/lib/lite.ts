/**
 * Is this a weak device: a 2 GB tablet, or one with hardly any cores?
 *
 * Such a device gets the `lite` class on <html> (see index.css) and skips what
 * only decorates: confetti and blurred shadows.
 */
let lite: boolean | undefined;

export function isLite(): boolean {
  if (lite === undefined) {
    const device: { deviceMemory?: number; hardwareConcurrency?: number } =
      typeof navigator === "undefined" ? {} : navigator;
    lite = (device.deviceMemory ?? 8) <= 2 || (device.hardwareConcurrency ?? 8) <= 2;
  }
  return lite;
}

export function applyLite(): void {
  document.documentElement.classList.toggle("lite", isLite());
}
