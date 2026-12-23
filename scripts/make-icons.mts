// Renders Ruka's app icons from the logo mark (components/ruka/logo.tsx). Run: pnpm exec tsx scripts/make-icons.mts
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const BRAND = "#f2542d";
const BRAND_DARK = "#ff6a45";

// The mark in its own 40×30 box, centred on (20.3, 17).
const mark = (color: string) =>
  `<circle cx="6" cy="24" r="4.2" fill="${color}"/>` +
  `<path d="M6 24C10 6 28 2 33.5 20" fill="none" stroke="${color}" stroke-width="4.6" stroke-linecap="round"/>` +
  `<path d="M27.3 18.8 34 22.4l2.6-7" fill="none" stroke="${color}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const placed = (color: string, scale: number) => `<g transform="translate(20 20) scale(${scale}) translate(-20.3 -17)">${mark(color)}</g>`;

// Browser tabs: the bare mark, a little brighter on dark tabs.
const tabSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">` +
  `<style>.m{color:${BRAND}}@media (prefers-color-scheme:dark){.m{color:${BRAND_DARK}}}</style>` +
  `<g class="m">${placed("currentColor", 1.04)}</g></svg>`;
// Home screens can't show transparency: a white mark on a brand tile (design-system.md, Logo).
const tileSvg = (scale: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${BRAND}"/>${placed("#ffffff", scale)}</svg>`;

const png = (svg: string, size: number) => sharp(Buffer.from(svg), { density: (72 * size) / 40 }).resize(size, size).png().toBuffer();

// An .ico holding PNG images (supported by every current browser).
function ico(images: { size: number; data: Buffer }[]) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

const tabPng = tabSvg.replace(/<style>.*<\/style>/, "").replace('class="m"', `color="${BRAND}"`);
await writeFile("src/app/icon.svg", `${tabSvg}\n`);
await writeFile("src/app/favicon.ico", ico([{ size: 16, data: await png(tabPng, 16) }, { size: 32, data: await png(tabPng, 32) }, { size: 48, data: await png(tabPng, 48) }]));
await writeFile("src/app/apple-icon.png", await png(tileSvg(0.68), 180));
await writeFile("public/icon-192.png", await png(tileSvg(0.68), 192));
await writeFile("public/icon-512.png", await png(tileSvg(0.68), 512));
// Maskable: the mark stays inside the 80% safe circle whatever shape the launcher cuts.
await writeFile("public/icon-maskable-512.png", await png(tileSvg(0.5), 512));
console.log("icons written");
