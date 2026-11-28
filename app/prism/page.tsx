import type { Metadata } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";

import "@prism/tokens/tokens.css";
import "@prism/react/styles.css";

import { PrismShowcase } from "./PrismShowcase";
import "./prism-page.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  title: "Prism",
  description: "Prism is a React kit where one hue sets every colour.",
};

export default function PrismPage() {
  return (
    <main id="content" className={`${display.variable} ${body.variable}`}>
      <PrismShowcase />
    </main>
  );
}
