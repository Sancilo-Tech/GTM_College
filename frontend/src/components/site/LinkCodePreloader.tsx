import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Each page's code is a separate file, fetched the first time the page is
 * opened. This fetches it a moment earlier — when a link to the page is
 * hovered, focused or touched — so the click itself does not wait for it.
 *
 * Only the code is fetched. The page's own sign-in checks and data requests
 * still run when it is opened, exactly as before, and never because of a hover.
 */
export function LinkCodePreloader() {
  const router = useRouter();

  useEffect(() => {
    const done = new Set<string>();

    const warm = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.origin !== window.location.origin) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      const path = link.pathname;
      if (done.has(path) || path.startsWith("/api/")) return;
      done.add(path);
      for (const route of router.getMatchedRoutes(path).matchedRoutes) {
        // A failed fetch is retried by the router when the page is opened.
        Promise.resolve(router.loadRouteChunk(route)).catch(() => done.delete(path));
      }
    };

    const options = { capture: true, passive: true } as const;
    document.addEventListener("pointerover", warm, options);
    document.addEventListener("touchstart", warm, options);
    document.addEventListener("focusin", warm, options);
    return () => {
      document.removeEventListener("pointerover", warm, options);
      document.removeEventListener("touchstart", warm, options);
      document.removeEventListener("focusin", warm, options);
    };
  }, [router]);

  return null;
}
