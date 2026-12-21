import { Archivo_Black, JetBrains_Mono, Schibsted_Grotesk, Space_Grotesk, Unbounded, Young_Serif } from "next/font/google";

// Self-hosted by next/font, so visitors never make a request to Google (spec #89).
const young = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--page-font-young-serif", display: "swap" });
const archivo = Archivo_Black({ subsets: ["latin"], weight: "400", variable: "--page-font-archivo-black", display: "swap" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--page-font-space-grotesk", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--page-font-jetbrains-mono", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--page-font-unbounded", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--page-font-schibsted", display: "swap" });

/** Class names that make every Page font's CSS variable available. */
export const pageFontVariables = [young, archivo, space, mono, unbounded, schibsted].map((f) => f.variable).join(" ");
