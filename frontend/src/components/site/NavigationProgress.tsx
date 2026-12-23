import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

/**
 * A thin bar across the top of the window while the next screen is loading, so
 * a tap is acknowledged straight away even on a slow connection. Screens that
 * are ready within a blink never show it.
 */
export function NavigationProgress() {
  const loading = useRouterState({ select: (s) => s.status === "pending" });
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (loading) {
      const show = setTimeout(() => setPhase("loading"), 100);
      return () => clearTimeout(show);
    }
    setPhase((p) => (p === "loading" ? "done" : p));
    const hide = setTimeout(() => setPhase("idle"), 350);
    return () => clearTimeout(hide);
  }, [loading]);

  if (phase === "idle") return null;
  return (
    <div className="nav-progress" data-phase={phase} role="progressbar" aria-label="Loading page">
      <div className="nav-progress-bar" />
    </div>
  );
}
