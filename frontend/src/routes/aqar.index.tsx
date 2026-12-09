import { createFileRoute } from "@tanstack/react-router";
import { IqacIndexPage } from "@/components/site/IqacIndexPage";
import { IQAC_PAGES } from "@/lib/iqac-menu";
import { SITE } from "@/lib/site-data";

export const Route = createFileRoute("/aqar/")({
  head: () => ({
    meta: [
      { title: `${IQAC_PAGES.AQAR.title} — ${SITE.name}` },
      { name: "description", content: IQAC_PAGES.AQAR.subtitle },
    ],
  }),
  component: AqarIndexPage,
});

function AqarIndexPage() {
  return <IqacIndexPage group="AQAR" />;
}
