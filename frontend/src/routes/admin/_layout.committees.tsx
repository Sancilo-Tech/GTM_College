import { createFileRoute } from "@tanstack/react-router";
import { CommitteeEditor } from "@/components/admin/CommitteeEditor";

// The ICC and SGRC committee pages are edited from their own menus (Admin → ICC, Admin → SGRC).
export const Route = createFileRoute("/admin/_layout/committees")({
  component: AdminGoverningCouncilPage,
});

function AdminGoverningCouncilPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Governing Council</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Edit the Governing Council page — text, members, contact details and documents.
        </p>
      </div>
      <CommitteeEditor committeeKey="governing-council" />
    </div>
  );
}
