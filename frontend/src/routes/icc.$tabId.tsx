import { createFileRoute } from "@tanstack/react-router";
import { DynamicSectionPage } from "@/components/site/DynamicSectionPage";

export const Route = createFileRoute("/icc/$tabId")({
  component: IccSubPage,
});

function IccSubPage() {
  const { tabId } = Route.useParams();
  return <DynamicSectionPage group="icc" slug={tabId} eyebrow="Internal Compliance Committee" />;
}
