import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Fraunces, Hanken_Grotesk, Outfit } from "next/font/google";

import "@prism/tokens/tokens.css";
import "@prism/react/styles.css";

import { PrismScope } from "@prism/react";

import { SiteFooter } from "@/components/gallery/footer";
import { SiteHeader } from "@/components/gallery/header";
import { ThemeProvider } from "@/components/gallery/theme";
import "./globals.css";
import "./cairn-shell.css";

/* Outfit and Fraunces stay loaded because the instruments themselves use them. */
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

/** Copper, to match the accents the instruments are drawn in. */
const CAIRN_HUE = 55;

const SHELL_FONTS = {
  "--pz-font-display": "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif",
  "--pz-font-body": "var(--font-hanken), ui-sans-serif, system-ui, sans-serif",
} as CSSProperties;

export const metadata: Metadata = {
  title: {
    default: "Cairn",
    template: "%s · Cairn",
  },
  description:
    "Cairn is an original React and Tailwind library of dashboard instruments: gauges, controls, and quiet status panels.",
  icons: { icon: "/favicon.svg" },
};

/* Runs while the page is parsed, before the first paint. next/script would hold it until the
   framework has loaded, and a dark-mode reader would see the light page flash first. */
const themeBoot = `try{var k="cairn.theme.v1";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fontVariables = [outfit, fraunces, display, body].map((font) => font.variable).join(" ");

  return (
    <html lang="en" className={`pz cs-root ${fontVariables}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <ThemeProvider>
          <PrismScope hue={CAIRN_HUE} className="cs-shell" style={SHELL_FONTS}>
            <a href="#content" className="cs-skip">
              Skip to content
            </a>
            <SiteHeader />
            {children}
            <SiteFooter />
          </PrismScope>
        </ThemeProvider>
      </body>
    </html>
  );
}
