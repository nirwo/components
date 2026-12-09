const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for less motion. Check it before starting any movement from script. */
export function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Makes the observer report on the element afresh, even if nothing about it seems to have changed.
 * A removal noticed some other way (a timer, a hidden tab) can be followed by a return before the
 * observer has looked again; this makes sure the return is reported all the same.
 * @param {IntersectionObserver} observer
 * @param {Element} element
 */
function renew(observer, element) {
  observer.unobserve(element);
  observer.observe(element);
}

/**
 * Calls `onChange(isOnScreen)` so loops can stop when nobody can see them: at once, with whether
 * the tab is showing, then whenever the element enters or leaves the viewport or the tab is shown
 * or hidden. An element taken off the page counts as off screen and is watched again when it is
 * put back; the document is only listened to while the element is on the page.
 * @param {Element} element
 * @param {(isOnScreen: boolean) => void} onChange
 */
export function watchOnScreen(element, onChange) {
  let isInView = true;
  let isListening = false;
  const report = () => {
    const isOnPage = element.isConnected;
    if (isOnPage && !isListening) document.addEventListener("visibilitychange", report);
    if (!isOnPage && isListening) {
      document.removeEventListener("visibilitychange", report);
      renew(observer, element);
    }
    isListening = isOnPage;
    onChange(isOnPage && isInView && document.visibilityState === "visible");
  };
  const observer = new IntersectionObserver((entries) => {
    isInView = entries[entries.length - 1].isIntersecting;
    report();
  });
  observer.observe(element);
  report();
}

/**
 * Calls `onChange(isOnPage)` each time the element comes into or goes out of view, which is also
 * what happens when it is taken off the page while in view, or put back into view. Components use
 * it to stop their observers, timers and document listeners while removed and start them again
 * afterwards. The observer behind it holds the element weakly, so it does not keep it alive.
 * @param {Element} element
 * @param {(isOnPage: boolean) => void} onChange called with the same value more than once
 * @returns {() => void} asks for a fresh report; call it after noticing a removal some other way
 */
export function watchPresence(element, onChange) {
  const observer = new IntersectionObserver(() => onChange(element.isConnected));
  observer.observe(element);
  return () => renew(observer, element);
}

/**
 * Makes a check for observer callbacks: true once the element has been on the page and has left
 * it, which is when a one-off observer should disconnect. An element wired before it is first put
 * on the page has not left it.
 * @param {Element} element
 * @returns {() => boolean}
 */
export function createRemovalCheck(element) {
  let wasOnPage = element.isConnected;
  return () => {
    if (!element.isConnected) return wasOnPage;
    wasOnPage = true;
    return false;
  };
}
