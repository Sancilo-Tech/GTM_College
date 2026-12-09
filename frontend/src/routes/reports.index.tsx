import { createFileRoute } from "@tanstack/react-router";
import { IqacIndexPage } from "@/components/site/IqacIndexPage";
import { IQAC_PAGES } from "@/lib/iqac-menu";
import { SITE } from "@/lib/site-data";

export const Route = createFileRoute("/reports/")({
  head: () => ({
    meta: [
      { title: `${IQAC_PAGES.Reports.title} — ${SITE.name}` },
      { name: "description", content: IQAC_PAGES.Reports.subtitle },
    ],
  }),
  component: ReportsIndexPage,
});

function ReportsIndexPage() {
  return <IqacIndexPage group="Reports" />;
}
