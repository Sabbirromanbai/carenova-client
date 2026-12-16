/**
 * First-visit intro splash coordination.
 * The splash plays once per browser session, only on the homepage.
 * Hero/Navbar read this during first render (before IntroSplash marks
 * the session as seen) so their entrances stagger in as the curtain lifts.
 */
export const INTRO_KEY = "carenova_intro_seen";
/** Seconds hero/navbar entrances wait while the splash plays. */
export const INTRO_OFFSET = 1.05;

export function introWillPlay(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.location.pathname !== "/") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !window.sessionStorage.getItem(INTRO_KEY);
  } catch {
    return false;
  }
}
