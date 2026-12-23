import qrcode from "qrcode-generator";

export type QrSvgParts = {
  /** Modules per side, excluding the quiet zone. */
  size: number;
  /** Rounded data modules as one SVG path, in module units offset by the quiet zone. */
  dots: string;
  /** Top-left corner of each 7x7 finder pattern, in module units. */
  finders: [number, number][];
  /** The cleared square in the middle for the Ruka tile, or null when too small to clear. */
  logo: { x: number; y: number; size: number } | null;
  /** Share of data modules hidden by the logo (error correction H recovers up to 30%). */
  logoCoverage: number;
  margin: number;
};

function inFinder(r: number, c: number, n: number): boolean {
  return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
}

/** Corner radii of a finder pattern's three squares, matching the dot shape. */
export function finderRadii(dots: "round" | "dot" | "square"): [number, number, number] {
  return dots === "square" ? [0, 0, 0] : dots === "dot" ? [3.5, 2.5, 1.5] : [1.8, 1.2, 0.8];
}

/** Lays out a QR code for `text` with error correction H and a cleared centre. */
export function qrParts(text: string, { margin = 2, logo = true, dots = "round" as "round" | "dot" | "square" } = {}): QrSvgParts {
  const qr = qrcode(0, "H");
  qr.addData(text, "Byte");
  qr.make();
  const n = qr.getModuleCount();
  // Version 7+ (45+ modules) has an alignment pattern in the middle, so nothing is cleared there.
  const side = n >= 25 && n < 45 ? (n % 2 ? 7 : 6) : 0;
  const start = Math.floor((n - side) / 2);
  const inLogo = (r: number, c: number) => logo && side > 0 && r >= start && r < start + side && c >= start && c < start + side;

  let dark = 0;
  let hidden = 0;
  // Wider gaps between dots stop crisp, high-resolution codes from reading (checked with jsQR up to 2048 px).
  const s = 0.92;
  const radius = 0.3;
  const dr = 0.5;
  const o = (1 - s) / 2;
  const cells: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.isDark(r, c) || inFinder(r, c, n)) continue;
      dark++;
      if (inLogo(r, c)) { hidden++; continue; }
      if (dots === "square") { cells.push(`M${c + margin} ${r + margin}h1v1h-1z`); continue; }
      if (dots === "dot") { cells.push(`M${c + margin + 0.5} ${r + margin + 0.5 - dr}a${dr} ${dr} 0 1 1 0 ${2 * dr}a${dr} ${dr} 0 1 1 0 ${-2 * dr}z`); continue; }
      const x = c + margin + o;
      const y = r + margin + o;
      cells.push(`M${x + radius} ${y}h${s - 2 * radius}a${radius} ${radius} 0 0 1 ${radius} ${radius}v${s - 2 * radius}a${radius} ${radius} 0 0 1 -${radius} ${radius}h-${s - 2 * radius}a${radius} ${radius} 0 0 1 -${radius} -${radius}v-${s - 2 * radius}a${radius} ${radius} 0 0 1 ${radius} -${radius}z`);
    }
  }
  return {
    size: n,
    dots: cells.join(""),
    finders: [[margin, margin], [margin + n - 7, margin], [margin, margin + n - 7]],
    logo: logo && side > 0 ? { x: start + margin, y: start + margin, size: side } : null,
    logoCoverage: dark === 0 ? 0 : hidden / dark,
    margin,
  };
}
