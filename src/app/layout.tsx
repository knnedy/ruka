import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ruka",
  description:
    "Short links, QR codes and a bio page, with stats that don't track people.",
  keywords: [
    "link management",
    "link shortener",
    "link page",
    "link in bio",
    "link management tool",
    "link shortener tool",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={schibsted.variable} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange>
          {children}
          <Toaster position="bottom-right" toastOptions={{ className: "!rounded-xl !border-line-2 !bg-ink !text-bg !font-sans", classNames: { description: "!text-bg/75" } }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
