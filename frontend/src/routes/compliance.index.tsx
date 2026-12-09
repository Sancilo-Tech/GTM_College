import { createFileRoute } from "@tanstack/react-router";
import { IqacIndexPage } from "@/components/site/IqacIndexPage";
import { IQAC_PAGES } from "@/lib/iqac-menu";
import { SITE } from "@/lib/site-data";

export const Route = createFileRoute("/compliance/")({
  head: () => ({
    meta: [
      { title: `${IQAC_PAGES.Compliance.title} — ${SITE.name}` },
      { name: "description", content: IQAC_PAGES.Compliance.subtitle },
    ],
  }),
  component: ComplianceIndexPage,
});

function ComplianceIndexPage() {
  return <IqacIndexPage group="Compliance" />;
}
