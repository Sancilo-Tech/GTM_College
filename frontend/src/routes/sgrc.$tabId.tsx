import { createFileRoute } from "@tanstack/react-router";
import { DynamicSectionPage } from "@/components/site/DynamicSectionPage";

export const Route = createFileRoute("/sgrc/$tabId")({
  component: SgrcSubPage,
});

function SgrcSubPage() {
  const { tabId } = Route.useParams();
  return (
    <DynamicSectionPage
      group="sgrc"
      slug={tabId}
      eyebrow="Students' Grievance Redressal Committee"
    />
  );
}
