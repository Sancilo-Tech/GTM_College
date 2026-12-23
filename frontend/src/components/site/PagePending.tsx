import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Placeholders shown while a screen's data is on its way. They take the place
 * of the screen itself, so the header, menu and footer stay put and the page
 * never looks frozen after a tap.
 */

const Line = ({ className = "" }: { className?: string }) => (
  <div className={`rounded-md bg-secondary ${className}`} />
);

/** The content area of an admin screen. */
export function AdminPending() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 animate-pulse" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <Line className="h-7 w-44" />
      <Line className="mt-3 h-4 w-72 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5">
            <Line className="h-4 w-2/3" />
            <Line className="mt-4 h-3 w-full" />
            <Line className="mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The whole admin area, before the menu itself is ready (first entry, right after sign-in). */
export function AdminShellPending() {
  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:block w-64 shrink-0 bg-primary-deep" />
      <div className="flex-1 min-w-0">
        <div className="lg:hidden h-14 bg-primary-deep" />
        <AdminPending />
      </div>
    </div>
  );
}

/** A public page: a title band like the real one, then blocks of content. */
export function PublicPending() {
  const isHome = useRouterState({ select: (s) => s.location.pathname === "/" });
  // The page being left may be scrolled far down; the placeholder starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div role="status" aria-busy="true" className="min-h-[80vh]">
      <span className="sr-only">Loading…</span>
      <div className="bg-gradient-hero">
        <div
          className={`max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse ${
            isHome ? "py-28 sm:py-40" : "py-12 sm:py-16 md:py-20 lg:py-24"
          }`}
        >
          <div className="h-3 w-40 rounded bg-white/20" />
          <div className="mt-5 h-9 sm:h-14 w-4/5 max-w-2xl rounded-xl bg-white/20" />
          <div className="mt-5 h-4 w-2/3 max-w-xl rounded bg-white/15" />
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 animate-pulse">
        <Line className="h-6 w-56" />
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-6">
              <Line className="h-4 w-1/2" />
              <Line className="mt-4 h-3 w-full" />
              <Line className="mt-2 h-3 w-5/6" />
              <Line className="mt-2 h-3 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Picks the placeholder for wherever the visitor is heading. */
export function PagePending() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/admin/login") return <div className="min-h-screen bg-primary-deep" />;
  return pathname.startsWith("/admin") ? <AdminPending /> : <PublicPending />;
}
