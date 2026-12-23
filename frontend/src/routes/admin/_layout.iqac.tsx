import { createFileRoute } from "@tanstack/react-router";
import { SectionPagesEditor } from "@/components/admin/SectionPagesEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/admin/_layout/iqac")({
  component: AdminIqacPage,
});

/** The two blocks of the site's IQAC menu that are managed here. */
const BLOCKS = [
  { group: "iqac", label: "IQAC" },
  { group: "aqar", label: "AQAR" },
];

function AdminIqacPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">IQAC</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Internal Quality Assurance Cell — the IQAC and AQAR pages of the IQAC menu, with their
          text and documents. Its Compliance and Reports lists are fixed and are not edited here.
        </p>
      </div>
      <Tabs defaultValue="iqac">
        <TabsList className="mb-4">
          {BLOCKS.map((b) => (
            <TabsTrigger key={b.group} value={b.group}>
              {b.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {BLOCKS.map((b) => (
          <TabsContent key={b.group} value={b.group}>
            <SectionPagesEditor group={b.group} label={b.label} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
