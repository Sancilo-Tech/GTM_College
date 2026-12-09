import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { CommitteePage } from "@/components/site/CommitteePage";
import { loadCommittee } from "@/lib/committees";
import type { CommitteeData } from "@/lib/committees";
import { SITE } from "@/lib/site-data";
import { getDynamicSections } from "@/lib/content-fns";

export const Route = createFileRoute("/icc/")({
  head: () => ({
    meta: [
      { title: `ICC — ${SITE.name}` },
      {
        name: "description",
        content: `Members, mandate and contact details of the ICC of ${SITE.name}, Gudiyattam.`,
      },
    ],
  }),
  loader: () => loadCommittee("icc"),
  component: IccPage,
});

function IccPage() {
  // Extra pages added under ICC in Admin → Section Pages (same query as the menu).
  const { data: pages = [] } = useQuery({
    queryKey: ["nav-icc"],
    queryFn: () => getDynamicSections("icc"),
    staleTime: 60000,
  });
  return (
    <CommitteePage
      data={Route.useLoaderData() as CommitteeData}
      icon={ShieldCheck}
      pages={pages.map((p) => ({ label: p.title, to: `/icc/${p.slug}`, desc: p.subtitle }))}
    />
  );
}
