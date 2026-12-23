import { createFileRoute, redirect } from "@tanstack/react-router";

// "Section Pages" was split into one admin page per menu (IQAC, NIRF, ICC, SGRC).
// Kept so old bookmarks land somewhere useful.
export const Route = createFileRoute("/admin/_layout/dynamic-sections")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/iqac", replace: true });
  },
});
