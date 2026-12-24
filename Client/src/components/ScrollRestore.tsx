import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const KEY_PREFIX = "jessi_scroll_";

/**
 * Saves window.scrollY per history entry (sessionStorage) and restores it
 * when the user navigates back/forward (POP). Rendered once inside <Router>.
 */
export function ScrollRestore() {
  const location = useLocation();
  const navType = useNavigationType();

  // Continuously record scroll position for the current history entry.
  useEffect(() => {
    let raf = 0;
    const save = () => {
      try {
        sessionStorage.setItem(
          KEY_PREFIX + location.key,
          String(window.scrollY)
        );
      } catch {
        // storage unavailable — ignore
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(save);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      save();
    };
  }, [location.key]);

  // On POP (back/forward), restore the saved position once content paints.
  useEffect(() => {
    if (navType !== "POP") return;
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY_PREFIX + location.key);
    } catch {
      return;
    }
    if (!saved) return;
    const y = parseInt(saved, 10);
    if (Number.isNaN(y)) return;

    const timers = [0, 150, 500].map((delay) =>
      window.setTimeout(() => window.scrollTo(0, y), delay)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [location.key, navType]);

  return null;
}
