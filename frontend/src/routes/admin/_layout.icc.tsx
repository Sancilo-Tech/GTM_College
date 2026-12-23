import { createFileRoute } from "@tanstack/react-router";
import { CommitteeSectionPage } from "@/components/admin/CommitteeSectionPage";

export const Route = createFileRoute("/admin/_layout/icc")({
  component: () => <CommitteeSectionPage committeeKey="icc" />,
});
