import { createFileRoute } from "@tanstack/react-router";
import { IqacIndexPage } from "@/components/site/IqacIndexPage";
import { IQAC_PAGES } from "@/lib/iqac-menu";
import { SITE } from "@/lib/site-data";

export const Route = createFileRoute("/iqac/")({
  head: () => ({
    meta: [
      { title: `${IQAC_PAGES.IQAC.title} — ${SITE.name}` },
      { name: "description", content: IQAC_PAGES.IQAC.subtitle },
    ],
  }),
  component: IqacHomePage,
});

function IqacHomePage() {
  return <IqacIndexPage group="IQAC" />;
}
