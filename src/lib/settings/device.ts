export type DeviceKind = "computer" | "phone" | "tablet";

/** "Chrome on Mac" from a user agent, in words people use; never more detail than that. */
export function describeDevice(ua: string | null | undefined): { label: string; kind: DeviceKind } {
  const s = ua ?? "";
  const os = /iPad/.test(s) ? "iPad" : /iPhone|iPod/.test(s) ? "iPhone" : /Android/.test(s) ? "Android" : /CrOS/.test(s) ? "Chromebook" : /Mac OS X|Macintosh/.test(s) ? "Mac" : /Windows/.test(s) ? "Windows" : /Linux/.test(s) ? "Linux" : null;
  const browser = /Edg\//.test(s) ? "Edge" : /OPR\/|Opera/.test(s) ? "Opera" : /SamsungBrowser/.test(s) ? "Samsung Internet" : /Firefox\/|FxiOS/.test(s) ? "Firefox" : /Chrome\/|CriOS/.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : null;
  const kind: DeviceKind = os === "iPad" || (/Android/.test(s) && !/Mobile/.test(s)) ? "tablet" : os === "iPhone" || /Mobile/.test(s) ? "phone" : "computer";
  const label = browser && os ? `${browser} on ${os}` : browser ?? os ?? "Unknown device";
  return { label, kind };
}
