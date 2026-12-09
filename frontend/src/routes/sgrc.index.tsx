import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Scale } from "lucide-react";
import { CommitteePage } from "@/components/site/CommitteePage";
import { loadCommittee } from "@/lib/committees";
import type { CommitteeData } from "@/lib/committees";
import { SITE } from "@/lib/site-data";
import { getDynamicSections } from "@/lib/content-fns";

export const Route = createFileRoute("/sgrc/")({
  head: () => ({
    meta: [
      { title: `Students' Grievance Redressal Committee — ${SITE.name}` },
      {
        name: "description",
        content: `How students of ${SITE.name} can raise a grievance, and who sits on the SGRC.`,
      },
    ],
  }),
  loader: () => loadCommittee("sgrc"),
  component: SgrcPage,
});

function SgrcPage() {
  // Extra pages added under SGRC in Admin → Section Pages (same query as the menu).
  const { data: pages = [] } = useQuery({
    queryKey: ["nav-sgrc"],
    queryFn: () => getDynamicSections("sgrc"),
    staleTime: 60000,
  });
  return (
    <CommitteePage
      data={Route.useLoaderData() as CommitteeData}
      icon={Scale}
      pages={pages.map((p) => ({ label: p.title, to: `/sgrc/${p.slug}`, desc: p.subtitle }))}
    />
  );
}
