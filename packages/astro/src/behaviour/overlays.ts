// Loaded by the interactive overlays components through a <script> tag. Astro bundles it once per page.
import { init } from "../../../html/src/overlays.js";
import { wire } from "./wire";

wire(init);
