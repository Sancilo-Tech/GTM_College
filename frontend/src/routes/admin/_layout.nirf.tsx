import { createFileRoute } from "@tanstack/react-router";
import { SectionPagesEditor } from "@/components/admin/SectionPagesEditor";

export const Route = createFileRoute("/admin/_layout/nirf")({
  component: AdminNirfPage,
});

function AdminNirfPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">NIRF</h1>
        <p className="text-muted-foreground text-sm mt-1">
          National Institutional Ranking Framework — the pages listed in the NIRF menu, with their
          text and documents.
        </p>
      </div>
      <SectionPagesEditor group="nirf" label="NIRF" />
    </div>
  );
}
