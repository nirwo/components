import type { Metadata } from "next";

import { PrismShowcase } from "./PrismShowcase";
import "./prism-page.css";

export const metadata: Metadata = {
  title: "Prism",
  description: "Prism is a React kit where one hue sets every colour.",
};

export default function PrismPage() {
  return (
    <main id="content">
      <PrismShowcase />
    </main>
  );
}
