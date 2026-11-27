import type { Metadata } from "next";
import Script from "next/script";
import { Fraunces, Outfit } from "next/font/google";
import { SiteFooter } from "@/components/gallery/footer";
import { SiteHeader } from "@/components/gallery/header";
import { ThemeProvider } from "@/components/gallery/theme";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Cairn",
    template: "%s · Cairn",
  },
  description:
    "Cairn is an original React and Tailwind library of dashboard instruments: gauges, controls, and quiet status panels.",
  icons: { icon: "/favicon.svg" },
};

const themeBoot = `try{var k="cairn.theme.v1";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body>
        <Script id="cairn-theme" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <ThemeProvider>
          <a
            href="#content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#1d1a16] focus:px-4 focus:py-2 focus:text-sm focus:text-[#f4efe6]"
          >
            Skip to content
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
