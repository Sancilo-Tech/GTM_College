import { createFileRoute } from "@tanstack/react-router";
import { Landmark } from "lucide-react";
import { CommitteePage } from "@/components/site/CommitteePage";
import { loadCommittee } from "@/lib/committees";
import type { CommitteeData } from "@/lib/committees";
import { SITE } from "@/lib/site-data";

export const Route = createFileRoute("/governing-council")({
  head: () => ({
    meta: [
      { title: `Governing Council — ${SITE.name}` },
      {
        name: "description",
        content: `Members and mandate of the Governing Council of ${SITE.name}, Gudiyattam.`,
      },
    ],
  }),
  loader: () => loadCommittee("governing-council"),
  component: GoverningCouncilPage,
});

function GoverningCouncilPage() {
  return <CommitteePage data={Route.useLoaderData() as CommitteeData} icon={Landmark} />;
}
