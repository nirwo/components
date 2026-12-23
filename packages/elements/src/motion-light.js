// Motion group, "light" family, as custom elements. Entry for the family: Aurora, BeamBorder,
// Magnetic and TiltCard are here, FlipCard and ConfettiBurst in motion-light-2.js, Refraction,
// HuePicker and SchemeToggle in motion-light-3.js. Every prop is
// applied in place, so no element here re-renders while its loop or pointer effect is running.
import { setAuroraPaused, setBeamActive } from "../../html/src/motion-light.js";
import { define, el } from "./base.js";
import { MotionLightElement, clamp, numberOr } from "./motion-light-2.js";
import "./motion-light-3.js";

export {
  burst,
  irisFrom,
  setAuroraPaused,
  setBeamActive,
  setFlipped,
  setRefractionPaused,
} from "../../html/src/motion-light.js";

const AURORA_RAYS = ["hue", "warm", "cool", "spark"];
const DEFAULT_INTENSITY = 0.7;
const DEFAULT_DURATION_S = 6;
const DEFAULT_STRENGTH = 0.35;
const DEFAULT_RADIUS_PX = 80;
const DEFAULT_MAX_TILT_DEG = 7;
const TILT_LIMIT_DEG = 10;

/** A slow backdrop of drifting light behind its children, such as a hero. */
class PzAurora extends MotionLightElement {
  static props = { isPaused: "boolean", intensity: "number" };
  static rootClass = "pz-aurora";

  get #intensity() {
    return clamp(numberOr(this.intensity, DEFAULT_INTENSITY), 0, 1);
  }

  render() {
    const isPaused = Boolean(this.isPaused);
    return el(
      "div",
      {
        class: "pz-aurora",
        "data-pz-paused": isPaused,
        "data-paused": isPaused,
        style: `--pz-aurora-intensity:${this.#intensity}`,
      },
      el(
        "div",
        { class: "pz-aurora__light", "aria-hidden": "true" },
        AURORA_RAYS.map((ray) => el("span", { class: "pz-aurora__ray", "data-ray": ray })),
      ),
      this.hasSlotted() && el("div", { class: "pz-aurora__content" }, this.slotted()),
    );
  }

  update(name) {
    const root = this.root;
    if (!root) return false;
    if (name === "isPaused") setAuroraPaused(root, Boolean(this.isPaused));
    else root.style.setProperty("--pz-aurora-intensity", String(this.#intensity));
    return true;
  }
}

/** A card frame with a bead of light travelling round its border, for the one live item. */
class PzBeamBorder extends MotionLightElement {
  // isActive defaults to true, which a boolean attribute cannot say: is-active="false" turns it off.
  static props = { isActive: "string", duration: "number" };
  static rootClass = "pz-beam";

  get #isActive() {
    return this.isActive !== false && this.isActive !== "false";
  }

  get #duration() {
    return `${Math.max(0, numberOr(this.duration, DEFAULT_DURATION_S))}s`;
  }

  render() {
    return el(
      "div",
      { class: "pz-beam", "data-active": this.#isActive, style: `--pz-beam-duration:${this.#duration}` },
      el("span", { class: "pz-beam__glow", "aria-hidden": "true" }),
      el("div", { class: "pz-beam__body" }, this.slotted()),
      el("span", { class: "pz-beam__ring", "aria-hidden": "true" }),
    );
  }

  update(name) {
    const root = this.root;
    if (!root) return false;
    if (name === "isActive") setBeamActive(root, this.#isActive);
    else root.style.setProperty("--pz-beam-duration", this.#duration);
    return true;
  }
}

/** Wraps one control so it leans toward a nearby mouse or pen and springs back. */
class PzMagnetic extends MotionLightElement {
  static props = { strength: "number", radius: "number" };
  static rootClass = "pz-magnetic";

  get #strength() {
    return numberOr(this.strength, DEFAULT_STRENGTH);
  }

  get #radius() {
    return numberOr(this.radius, DEFAULT_RADIUS_PX);
  }

  render() {
    return el(
      "span",
      { class: "pz-magnetic", "data-pz-strength": this.#strength, "data-pz-radius": this.#radius },
      el("span", { class: "pz-magnetic__pull" }, this.slotted()),
    );
  }

  /** The behaviour reads both attributes live on every pointer move. */
  update() {
    const root = this.root;
    if (!root) return false;
    root.setAttribute("data-pz-strength", String(this.#strength));
    root.setAttribute("data-pz-radius", String(this.#radius));
    return true;
  }
}

/** A card that tilts toward a mouse or pen in 3D, with a glare that follows the pointer. */
class PzTiltCard extends MotionLightElement {
  static props = { maxTilt: "number" };
  static rootClass = "pz-tilt";

  get #maxTilt() {
    return `${clamp(numberOr(this.maxTilt, DEFAULT_MAX_TILT_DEG), 0, TILT_LIMIT_DEG)}deg`;
  }

  render() {
    return el(
      "div",
      { class: "pz-tilt", style: `--pz-tilt-max:${this.#maxTilt}` },
      el(
        "div",
        { class: "pz-tilt__card" },
        el("div", { class: "pz-tilt__content" }, this.slotted()),
        el("span", { class: "pz-tilt__glare", "aria-hidden": "true" }),
      ),
    );
  }

  update() {
    const root = this.root;
    if (!root) return false;
    root.style.setProperty("--pz-tilt-max", this.#maxTilt);
    return true;
  }
}

define("pz-aurora", PzAurora);
define("pz-beam-border", PzBeamBorder);
define("pz-magnetic", PzMagnetic);
define("pz-tilt-card", PzTiltCard);
