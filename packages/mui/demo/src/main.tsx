import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "../../../../prebuilt/prism.css";
import "../../../../app/prism/prism-page.css";
import "./demo.css";

import { PrismShowcase } from "../../../../app/prism/PrismShowcase";
import { MuiTour } from "./MuiTour";

const root = document.getElementById("app");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <MuiTour />
      <main id="content">
        <PrismShowcase />
      </main>
    </StrictMode>,
  );
}
