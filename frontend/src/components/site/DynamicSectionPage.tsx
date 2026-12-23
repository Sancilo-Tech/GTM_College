import { Link } from "@tanstack/react-router";
import { FileText, ExternalLink, Download, ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageHero, Section } from "@/components/site/PageShell";
import { getDynamicSection, getDynamicSections } from "@/lib/content-fns";
import type { PdfEntry } from "@/lib/content-fns";

/**
 * Browsers ignore the `download` attribute on cross-origin links, so a plain
 * Cloudinary URL opens the file instead of saving it. `fl_attachment` makes
 * Cloudinary send Content-Disposition: attachment, which does save it.
 */
function toDownloadUrl(url: string) {
  return url.includes("/raw/upload/")
    ? url.replace("/raw/upload/", "/raw/upload/fl_attachment/")
    : url;
}

export function PdfTable({ pdfs, title }: { pdfs: PdfEntry[]; title: string }) {
  if (!pdfs || pdfs.length === 0) return null;
  return (
    <div className="border border-border rounded-2xl overflow-hidden bg-card shadow-sm">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-muted/30">
        <FileText className="size-5 text-red-500" />
        <h3 className="font-bold text-sm">{title} — Documents</h3>
        <span className="ml-auto text-xs text-muted-foreground">
          {pdfs.length} file{pdfs.length > 1 ? "s" : ""}
        </span>
      </div>
      {/* Narrow screens scroll the table instead of clipping it. */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20">
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground w-10">
                #
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Document Title
              </th>
              <th className="text-right px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pdfs.map((pdf, i) => (
              <tr key={i} className="hover:bg-muted/20 transition-colors">
                <td className="px-5 py-3.5 text-muted-foreground text-xs">{i + 1}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="size-8 rounded-lg bg-red-500/10 grid place-items-center shrink-0">
                      <FileText className="size-4 text-red-500" />
                    </div>
                    <span className="font-medium text-foreground">{pdf.title}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2 justify-end">
                    <a
                      href={pdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <ExternalLink className="size-3.5" /> View
                    </a>
                    <a
                      href={toDownloadUrl(pdf.url)}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary text-xs font-semibold hover:bg-secondary/80 transition-colors"
                    >
                      <Download className="size-3.5" /> Download
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface Props {
  group: string;
  slug: string;
  eyebrow: string;
}

/** Where each group sits in the menu — for the breadcrumb and the side list. */
const GROUP_TRAIL: Record<string, { label: string; to: string }[]> = {
  iqac: [{ label: "IQAC", to: "/iqac" }],
  aqar: [
    { label: "IQAC", to: "/iqac" },
    { label: "AQAR", to: "/aqar" },
  ],
  nirf: [{ label: "Home", to: "/" }],
  icc: [{ label: "ICC", to: "/icc" }],
  sgrc: [{ label: "SGRC", to: "/sgrc" }],
};
const GROUP_LIST_TITLE: Record<string, string> = {
  iqac: "More from IQAC",
  aqar: "All AQARs",
  nirf: "NIRF",
  icc: "ICC pages",
  sgrc: "SGRC pages",
};

export function DynamicSectionPage({ group, slug, eyebrow }: Props) {
  const { data: section, isLoading } = useQuery({
    queryKey: ["dynamic-section", group, slug],
    queryFn: () => getDynamicSection(group, slug),
  });
  // Same key as the menu, so this is usually already cached.
  const { data: siblings = [] } = useQuery({
    queryKey: [`nav-${group}`],
    queryFn: () => getDynamicSections(group),
    staleTime: 60000,
  });
  const trail = GROUP_TRAIL[group] ?? [{ label: "Home", to: "/" }];

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!section) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 gap-4">
        <h1 className="text-xl font-bold text-primary">Page Not Found</h1>
        <p className="text-sm text-muted-foreground">
          This page doesn't exist or hasn't been published yet.
        </p>
        <Link
          to={trail.at(-1)!.to}
          className="text-sm font-bold text-primary underline inline-flex items-center gap-1"
        >
          <ArrowLeft className="size-3.5" /> Back to {trail.at(-1)!.label}
        </Link>
      </div>
    );
  }

  const pdfs = (section.pdfs as PdfEntry[]) ?? [];

  return (
    <>
      <PageHero eyebrow={eyebrow} title={section.title} subtitle={section.subtitle || undefined} />

      <Section>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground mb-6 md:mb-8"
        >
          {trail.map((c) => (
            <span key={c.to} className="inline-flex items-center gap-1.5">
              <Link
                to={c.to}
                className="font-semibold text-primary hover:text-gold-deep transition-colors"
              >
                {c.label}
              </Link>
              <ChevronRight className="size-3.5" />
            </span>
          ))}
          <span className="text-foreground/70 line-clamp-1">{section.title}</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0 space-y-8">
            {section.content && (
              <div className="rounded-2xl border border-border bg-card p-6 md:p-8 text-foreground/85 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                {section.content}
              </div>
            )}

            <PdfTable pdfs={pdfs} title={section.title} />

            {!section.content && pdfs.length === 0 && (
              <div className="text-center py-16 text-muted-foreground text-sm border-2 border-dashed rounded-2xl">
                Content coming soon. Please check back later.
              </div>
            )}
          </div>

          {siblings.length > 1 && (
            <aside className="rounded-2xl border border-border bg-card overflow-hidden lg:sticky lg:top-32">
              <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-xs font-bold uppercase tracking-[0.16em] text-gold-deep">
                {GROUP_LIST_TITLE[group] ?? "In this section"}
              </h2>
              <ul className="p-2 max-h-[60vh] overflow-y-auto">
                {siblings.map((s) => {
                  const active = s.slug === slug;
                  return (
                    <li key={s.slug}>
                      <Link
                        to={`/${group}/${s.slug}`}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-foreground/80 hover:bg-secondary hover:text-primary"
                        }`}
                      >
                        <span className="line-clamp-1">{s.title}</span>
                        <ChevronRight
                          className={`size-3.5 shrink-0 ${active ? "text-gold" : "text-muted-foreground"}`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}
        </div>
      </Section>
    </>
  );
}
