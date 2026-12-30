/** What the page is being read on, as far as getting Loom goes: which store's link to lead with. */
export type Device = "mac" | "mobile" | "other";

/**
 * The device, from what the browser says of itself. An iPad's Safari calls itself a Mac, so a "Mac" with a touch screen
 * is an iPad: no Mac has one. Whole in itself (no imports, nothing from outside it): GetIt.astro writes its source into
 * the page.
 */
export function deviceOf(userAgent: string, touchPoints: number): Device {
  if (/iPhone|iPad|iPod/.test(userAgent)) return "mobile";
  if (/Macintosh/.test(userAgent)) return touchPoints > 1 ? "mobile" : "mac";
  return "other";
}
