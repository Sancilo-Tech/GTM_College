import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Download, ExternalLink, ChevronRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/PageShell";
import { SITE, iqacGroup } from "@/lib/site-data";

// Helper mapper transforming route parameters into human-readable details
const getReportMetadata = (id: string) => {
  const normalized = id.toLowerCase().trim();

  const titles: Record<string, string> = {
    "ncc-report-1": "NCC Report - Part 1",
    "ncc-report-2": "NCC Report - Part 2",
    "ncc-report-3": "NCC Report - Part 3",
    "ncc-report-4": "NCC Report - Part 4",
    "nss-report": "National Service Scheme (NSS) Annual Report",
    "iqac-report-1": "IQAC Quality Performance Report 1",
    "iqac-report-2": "IQAC Quality Performance Report 2",
    "iqac-report-3": "IQAC Quality Performance Report 3",
    "iqac-report-4": "IQAC Quality Performance Report 4",
    "placement-report-1": "Placement Cell Records - Dossier 1",
    "placement-report-2": "Placement Cell Records - Dossier 2",
    "placement-report-3": "Placement Cell Records - Dossier 3",
    "rrc-reports": "Red Ribbon Club (RRC) Activity Report",
    "sports-report-1": "Institutional Athletic Profile - Report 1",
    "sports-report-2": "Institutional Athletic Profile - Report 2",
    "sports-report-3": "Institutional Athletic Profile - Report 3",
    "sports-report-4": "Institutional Athletic Profile - Report 4",
    "sports-report-5": "Institutional Athletic Profile - Report 5",
    "yrc-report": "Youth Red Cross (YRC) Humanitarian Activity Log",
  };

  const baseTitle = titles[normalized] || "Institutional Activity Report";

  // Format matching structural file names (e.g., ncc_report_1.pdf)
  const fileName = normalized.replace(/-/g, "_") + ".pdf";

  return {
    title: baseTitle,
    file: fileName,
  };
};

export const Route = createFileRoute("/reports/$id")({
  head: ({ params }) => ({
    meta: [{ title: `${getReportMetadata(params.id).title} — ${SITE.name}` }],
  }),
  component: ReportsDynamicLayout,
});

function ReportsDynamicLayout() {
  const { id } = Route.useParams();
  const report = getReportMetadata(id);
  const reports = iqacGroup("Reports").items;
  const href = `/assets/docs/reports/${report.file}`;

  return (
    <>
      <PageHero
        eyebrow="IQAC · Reports"
        title={report.title}
        subtitle="Activity report compiled by the college for the IQAC record."
      />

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
            to="/reports"
            className="font-semibold text-primary hover:text-gold-deep transition-colors"
          >
            Reports
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground/70 line-clamp-1">{report.title}</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0">
            <div className="rounded-2xl border border-border bg-card p-6 md:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="size-14 rounded-2xl bg-red-500/10 text-red-500 grid place-items-center shrink-0">
                <FileText className="size-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-lg text-primary">{report.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">PDF document</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  <ExternalLink className="size-4" /> View
                </a>
                <a
                  href={href}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-secondary text-sm font-semibold hover:bg-secondary/80 transition-colors"
                >
                  <Download className="size-4" /> Download
                </a>
              </div>
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card overflow-hidden lg:sticky lg:top-32">
            <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-xs font-bold uppercase tracking-[0.16em] text-gold-deep">
              All reports
            </h2>
            <ul className="p-2 max-h-[60vh] overflow-y-auto">
              {reports.map((r) => {
                const active = r.to === `/reports/${id}`;
                return (
                  <li key={r.to}>
                    <Link
                      to={r.to}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-foreground/80 hover:bg-secondary hover:text-primary"
                      }`}
                    >
                      <span className="line-clamp-1">{r.label}</span>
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
