import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { FileText, FileSpreadsheet, Download, ExternalLink, ChevronRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/PageShell";
import { SITE, iqacGroup } from "@/lib/site-data";

const getComplianceData = (id: string) => {
  const dataset: Record<string, { title: string; file: string; desc: string }> = {
    "12b-2f": {
      title: "12B & 2F Status",
      file: "ugc_12b_2f.pdf",
      desc: "Official UGC recognition documentation validating institutional compliance under relevant statutory sections.",
    },
    "naac-certificate": {
      title: "NAAC B+ Certificate",
      file: "naac_b_plus_certificate.pdf",
      desc: "Official institutional framework accreditation certificate alongside verified peer group review matrices.",
    },
    aicte: {
      title: "AICTE Approvals",
      file: "aicte_approval.pdf",
      desc: "All India Council for Technical Education formal regulatory structural expansions and authorization logs.",
    },
    "recognition-certificates": {
      title: "Certificates of Recognition",
      file: "recognition_certificates.pdf",
      desc: "State university structural affiliations and board of higher education certification records.",
    },
  };
  return dataset[id.toLowerCase()] || null;
};

// Structured lists for SSR Files Criteria & Narrative logs
const ssrCriteriaFiles = [
  { metric: "1.3.1", title: "Criterion 1.3.1 Documentation", file: "ssr_1_3_1.pdf" },
  { metric: "2.3.1", title: "Criterion 2.3.1 Documentation", file: "ssr_2_3_1.pdf" },
  { metric: "2.5.1", title: "Criterion 2.5.1 Documentation", file: "ssr_2_5_1.pdf" },
  { metric: "2.6.1", title: "Criterion 2.6.1 Documentation", file: "ssr_2_6_1.pdf" },
  { metric: "3.2.2", title: "Criterion 3.2.2 Documentation", file: "ssr_3_2_2.pdf" },
  { metric: "4.1.1", title: "Criterion 4.1.1 Documentation", file: "ssr_4_1_1.pdf" },
  { metric: "4.3.1", title: "Criterion 4.3.1 Documentation", file: "ssr_4_3_1.pdf" },
  { metric: "4.3.2", title: "Criterion 4.3.2 Documentation", file: "ssr_4_3_2.pdf" },
  { metric: "5.4.1", title: "Criterion 5.4.1 Documentation", file: "ssr_5_4_1.pdf" },
  { metric: "6.1.1", title: "Criterion 6.1.1 Documentation", file: "ssr_6_1_1.pdf" },
  { metric: "6.3.1", title: "Criterion 6.3.1 Documentation", file: "ssr_6_3_1.pdf" },
  { metric: "6.4.1", title: "Criterion 6.4.1 Documentation", file: "ssr_6_4_1.pdf" },
  { metric: "7.1.1", title: "Criterion 7.1.1 Documentation", file: "ssr_7_1_1.pdf" },
  { metric: "7.1.4", title: "Criterion 7.1.4 Documentation", file: "ssr_7_1_4.pdf" },
];

const ssrNarrativeFiles = [
  {
    title: "Course Outcomes",
    desc: "Program specific and course level performance framework data.",
    file: "course_outcomes.pdf",
  },
  {
    title: "Ecosystem for Innovations",
    desc: "Institutional initiatives, incubation cells, and research resource creation hubs.",
    file: "ecosystem_for_innovations.pdf",
  },
  {
    title: "Extension Activities Consolidated",
    desc: "Community outreach campaigns, camp summaries, and student participation records.",
    file: "extension_activities_consolidated.pdf",
  },
  {
    title: "IQAC Activities",
    desc: "Internal Quality Assurance Cell annual workflows, feedback monitoring, and action plans.",
    file: "iqac_activities.pdf",
  },
];

const DOCS = "/assets/docs/naac";

const NIRF_FILES = [
  {
    title: "NIRF Details Spreadsheet",
    desc: "Operational, structural and infrastructure data.",
    file: "nirf_details.xls",
  },
  {
    title: "NIRF 2022 Details",
    desc: "Discipline parameters and faculty details.",
    file: "nirf_2022_details.pdf",
  },
  {
    title: "NIRF 2022 Overall Detail",
    desc: "Institutional summary data and ranking profile.",
    file: "nirf_2022_overall_detail.pdf",
  },
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  nirf: {
    title: "National Institutional Ranking Framework (NIRF)",
    subtitle: "Data the college submitted to the NIRF portal of the Ministry of Education.",
  },
  "ssr-files": {
    title: "Files Required for SSR",
    subtitle: "Supporting documents for the NAAC Self-Study Report, by criterion metric.",
  },
};

export const Route = createFileRoute("/compliance/$id")({
  head: ({ params }) => {
    const id = params.id.toLowerCase();
    const title = PAGE_META[id]?.title ?? getComplianceData(id)?.title ?? "Compliance";
    return { meta: [{ title: `${title} — ${SITE.name}` }] };
  },
  component: ComplianceDetailsLayout,
});

function DocRow({ title, desc, file }: { title: string; desc?: string; file: string }) {
  const href = `${DOCS}/${file}`;
  const isSheet = /\.xlsx?$/i.test(file);
  const Icon = isSheet ? FileSpreadsheet : FileText;
  return (
    <li className="flex items-center gap-3 sm:gap-4 p-4 hover:bg-muted/20 transition-colors">
      <span
        className={`size-10 rounded-xl grid place-items-center shrink-0 ${isSheet ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-500"}`}
      >
        <Icon className="size-5" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-foreground text-sm">{title}</span>
        {desc && (
          <span className="block text-xs text-muted-foreground mt-0.5 line-clamp-2">{desc}</span>
        )}
      </span>
      <span className="flex items-center gap-1.5 shrink-0">
        {!isSheet && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="size-3.5" /> <span className="hidden sm:inline">View</span>
          </a>
        )}
        <a
          href={href}
          download
          aria-label={`Download ${title}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary text-xs font-semibold hover:bg-secondary/80 transition-colors"
        >
          <Download className="size-3.5" /> <span className="hidden sm:inline">Download</span>
        </a>
      </span>
    </li>
  );
}

function DocList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <h2 className="px-5 py-4 border-b border-border bg-muted/30 font-bold text-sm text-primary">
        {title}
      </h2>
      <ul className="divide-y divide-border">{children}</ul>
    </div>
  );
}

function ComplianceDetailsLayout() {
  const { id } = Route.useParams();
  const normalizedId = id.toLowerCase().trim();
  const staticDoc = getComplianceData(normalizedId);
  const meta =
    PAGE_META[normalizedId] ??
    (staticDoc ? { title: staticDoc.title, subtitle: staticDoc.desc } : null);
  const docs = iqacGroup("Compliance").items;

  if (!meta) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 gap-4">
        <h1 className="text-xl font-bold text-primary">Page Not Found</h1>
        <p className="text-sm text-muted-foreground">This compliance document doesn't exist.</p>
        <Link to="/compliance" className="text-sm font-bold text-primary underline">
          All compliance documents
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHero eyebrow="IQAC · Compliance" title={meta.title} subtitle={meta.subtitle} />

      <Section>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground mb-6 md:mb-8"
        >
          <Link
            to="/iqac"
            className="font-semibold text-primary hover:text-gold-deep transition-colors"
          >
            IQAC
          </Link>
          <ChevronRight className="size-3.5" />
          <Link
            to="/compliance"
            className="font-semibold text-primary hover:text-gold-deep transition-colors"
          >
            Compliance
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground/70 line-clamp-1">{meta.title}</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0 space-y-8">
            {normalizedId === "nirf" && (
              <DocList title="Submission documents">
                {NIRF_FILES.map((f) => (
                  <DocRow key={f.file} {...f} />
                ))}
              </DocList>
            )}

            {normalizedId === "ssr-files" && (
              <>
                <DocList title="Key criterion metrics">
                  {ssrCriteriaFiles.map((f) => (
                    <DocRow
                      key={f.file}
                      title={`Metric ${f.metric}`}
                      desc={f.title}
                      file={f.file}
                    />
                  ))}
                </DocList>
                <DocList title="Narrative documents">
                  {ssrNarrativeFiles.map((f) => (
                    <DocRow key={f.file} {...f} />
                  ))}
                </DocList>
              </>
            )}

            {staticDoc && (
              <DocList title="Document">
                <DocRow title={staticDoc.title} desc={staticDoc.desc} file={staticDoc.file} />
              </DocList>
            )}
          </div>

          <aside className="rounded-2xl border border-border bg-card overflow-hidden lg:sticky lg:top-32">
            <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-xs font-bold uppercase tracking-[0.16em] text-gold-deep">
              Compliance
            </h2>
            <ul className="p-2">
              {docs.map((d) => {
                const active = d.to === `/compliance/${normalizedId}`;
                return (
                  <li key={d.to}>
                    <Link
                      to={d.to}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-foreground/80 hover:bg-secondary hover:text-primary"
                      }`}
                    >
                      <span className="line-clamp-1">{d.label}</span>
                      <ChevronRight
                        className={`size-3.5 shrink-0 ${active ? "text-gold" : "text-muted-foreground"}`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </Section>
    </>
  );
}
