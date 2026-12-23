import { CommitteeEditor } from "@/components/admin/CommitteeEditor";
import { SectionPagesEditor } from "@/components/admin/SectionPagesEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COMMITTEE_META } from "@/lib/committees";
import { NAV } from "@/lib/site-data";

const code = "bg-secondary px-1 py-0.5 rounded";

/**
 * Admin page for a committee that has its own menu on the site (ICC, SGRC): the
 * committee's main page, plus the extra pages listed under it in that menu.
 */
export function CommitteeSectionPage({ committeeKey }: { committeeKey: "icc" | "sgrc" }) {
  const { label, path } = COMMITTEE_META[committeeKey];
  const fullName = NAV.find((n) => n.label === label)?.title;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">{label}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {fullName ? `${fullName} — ` : ""}edit its main page and the extra pages in the {label}{" "}
          menu.
        </p>
      </div>
      <Tabs defaultValue="main">
        <TabsList className="mb-4">
          <TabsTrigger value="main">Main page</TabsTrigger>
          <TabsTrigger value="pages">More pages</TabsTrigger>
        </TabsList>
        <TabsContent value="main">
          <CommitteeEditor committeeKey={committeeKey} />
        </TabsContent>
        <TabsContent value="pages">
          <SectionPagesEditor
            group={committeeKey}
            label={label}
            note={
              <>
                They appear in the {label} menu below its main page{" "}
                <code className={code}>{path}</code>, which is edited in the “Main page” tab.
              </>
            }
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
