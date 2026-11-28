// Loaded by the interactive monitoring components through a <script> tag. Astro bundles it once per page.
import { init } from "../../../html/src/monitoring.js";
import { wire } from "./wire";

wire(init);
