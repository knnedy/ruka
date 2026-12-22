/** What a Link's QR code encodes: the short link marked so its scans count as QR. */
export function qrTarget(shortUrl: string) {
  const url = new URL(shortUrl);
  url.searchParams.set("qr", "1");
  return url.toString();
}
