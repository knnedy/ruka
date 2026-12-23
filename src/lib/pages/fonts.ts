import { Anton, Archivo_Black, Bodoni_Moda, Fraunces, Fredoka, Instrument_Serif, JetBrains_Mono, Pixelify_Sans, Schibsted_Grotesk, Space_Grotesk, Syne, Unbounded, Young_Serif } from "next/font/google";

// Self-hosted by next/font (no request to Google). No preload: a Page downloads only the fonts it uses.
const young = Young_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--page-font-young-serif" });
const archivo = Archivo_Black({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--page-font-archivo-black" });
const space = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-space-grotesk" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-jetbrains-mono" });
const unbounded = Unbounded({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-unbounded" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-schibsted" });
const instrument = Instrument_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", style: ["normal", "italic"], variable: "--page-font-instrument-serif" });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], variable: "--page-font-fraunces" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-syne" });
const anton = Anton({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--page-font-anton" });
const pixelify = Pixelify_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-pixelify" });
const fredoka = Fredoka({ subsets: ["latin"], display: "swap", preload: false, variable: "--page-font-fredoka" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], display: "swap", preload: false, style: ["normal", "italic"], variable: "--page-font-bodoni" });

/** Class names that make every Page font's CSS variable available. */
export const pageFontVariables = [young, archivo, space, mono, unbounded, schibsted, instrument, fraunces, syne, anton, pixelify, fredoka, bodoni].map((f) => f.variable).join(" ");
