import type { ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { FileText, Download, Users, Phone, ListChecks, ChevronRight } from "lucide-react";
import { PageHero, Section, Reveal } from "@/components/site/PageShell";
import type { CommitteeData } from "@/lib/committees";

/** Cloudinary serves raw files inline; `fl_attachment` makes them download. */
function toDownloadUrl(url: string) {
  return url.includes("/raw/upload/")
    ? url.replace("/raw/upload/", "/raw/upload/fl_attachment/")
    : url;
}

const card = "bg-card border border-border rounded-2xl shadow-sm";

/** Public page for a committee, managed from Admin → Administration, ICC or SGRC. */
export function CommitteePage({
  data,
  icon: Icon,
  pages = [],
}: {
  data: CommitteeData;
  icon: ComponentType<{ className?: string }>;
  /** Sub-pages managed in Admin → ICC / SGRC (“More pages”), listed in the sidebar. */
  pages?: { label: string; to: string; desc?: string }[];
}) {
  const members = data.members.filter((m) => m.name.trim());
  const showPosition = members.some((m) => m.position.trim());
  const docs = data.documents.filter((d) => d.url);

  return (
    <>
      <PageHero eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} />

      <Section>
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {data.about.length > 0 && (
              <Reveal>
                <div className={`${card} p-6 sm:p-8`}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="grid place-items-center size-11 rounded-xl bg-gold/15 text-gold-deep shrink-0">
                      <Icon className="size-5" />
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-primary">
                      {data.aboutTitle || "About"}
                    </h2>
                  </div>
                  <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-foreground/85">
                    {data.about.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}

            {data.points.length > 0 && (
              <Reveal delay={0.04}>
                <div className={`${card} p-6 sm:p-8`}>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-primary mb-4">
                    <ListChecks className="size-5 text-gold-deep" />{" "}
                    {data.pointsTitle || "Key points"}
                  </h2>
                  <ol className="space-y-3">
                    {data.points.map((p, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                        <span className="grid place-items-center size-6 shrink-0 rounded-full bg-primary text-primary-foreground text-xs font-bold tabular-nums">
                          {i + 1}
                        </span>
                        <span className="pt-0.5">{p}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            )}

            <Reveal delay={0.08}>
              <div className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-3 px-5 sm:px-6 py-4 border-b border-border bg-muted/30">
                  <Users className="size-5 text-gold-deep" />
                  <h2 className="font-bold text-primary">{data.membersTitle || "Members"}</h2>
                  {members.length > 0 && (
                    <span className="ml-auto text-xs font-semibold text-muted-foreground">
                      {members.length} member{members.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                {members.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                    Committee members will be listed here soon.
                  </p>
                ) : (
                  <>
                    {/* Table from md up */}
                    <table className="hidden md:table w-full text-left text-sm">
                      <thead>
                        <tr className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                          <th className="px-5 py-3 font-semibold w-16 text-center">S.No</th>
                          <th className="px-5 py-3 font-semibold">Name</th>
                          <th className="px-5 py-3 font-semibold">Designation</th>
                          {showPosition && <th className="px-5 py-3 font-semibold">Position</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {members.map((m, i) => (
                          <tr key={m.id} className="hover:bg-muted/20 transition-colors">
                            <td className="px-5 py-3.5 text-center text-muted-foreground tabular-nums">
                              {i + 1}
                            </td>
                            <td className="px-5 py-3.5 font-bold text-primary">{m.name}</td>
                            <td className="px-5 py-3.5 text-foreground/80">{m.designation}</td>
                            {showPosition && (
                              <td className="px-5 py-3.5">
                                {m.position && (
                                  <span className="inline-flex px-2.5 py-1 rounded-full bg-gold/10 text-gold-deep border border-gold/25 text-xs font-semibold whitespace-nowrap">
                                    {m.position}
                                  </span>
                                )}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Stacked list on phones */}
                    <ol className="md:hidden divide-y divide-border">
                      {members.map((m, i) => (
                        <li key={m.id} className="flex gap-3 px-5 py-4">
                          <span className="text-xs font-semibold text-muted-foreground tabular-nums pt-0.5 w-5 shrink-0">
                            {i + 1}.
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-primary text-sm">{m.name}</div>
                            {m.designation && (
                              <div className="text-xs text-foreground/75 mt-0.5">
                                {m.designation}
                              </div>
                            )}
                            {m.position && (
                              <span className="inline-flex mt-2 px-2 py-0.5 rounded-full bg-gold/10 text-gold-deep border border-gold/25 text-[11px] font-semibold">
                                {m.position}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            </Reveal>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32">
            {pages.length > 0 && (
              <Reveal>
                <div className={`${card} overflow-hidden`}>
                  <h3 className="px-5 py-4 border-b border-border bg-muted/30 text-xs font-bold uppercase tracking-[0.16em] text-gold-deep">
                    More pages
                  </h3>
                  <ul className="p-2">
                    {pages.map((p) => (
                      <li key={p.to}>
                        <Link
                          to={p.to}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground/80 hover:bg-secondary hover:text-primary transition-colors"
                        >
                          <span className="line-clamp-1">{p.label}</span>
                          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {data.contact.trim() && (
              <Reveal>
                <div className="rounded-2xl p-6 bg-primary text-primary-foreground shadow-elegant">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold mb-3">
                    <Phone className="size-4" /> {data.contactTitle || "Contact"}
                  </h3>
                  <p className="text-sm leading-relaxed whitespace-pre-line text-primary-foreground/90 break-words">
                    {data.contact}
                  </p>
                </div>
              </Reveal>
            )}

            <Reveal delay={0.04}>
              <div className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-2 px-5 py-4 border-b border-border bg-muted/30">
                  <FileText className="size-4 text-red-500" />
                  <h3 className="text-sm font-bold text-primary">Documents</h3>
                </div>
                {docs.length === 0 ? (
                  <p className="px-5 py-6 text-sm text-muted-foreground">
                    Orders and minutes will be published here.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {docs.map((d, i) => (
                      <li key={i} className="flex items-center gap-3 px-5 py-3">
                        <a
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-0 text-sm font-semibold text-primary hover:text-primary-glow truncate"
                        >
                          {d.name || `Document ${i + 1}`}
                        </a>
                        <a
                          href={toDownloadUrl(d.url)}
                          aria-label={`Download ${d.name || "document"}`}
                          className="grid place-items-center size-8 rounded-lg text-muted-foreground hover:bg-secondary hover:text-primary shrink-0"
                        >
                          <Download className="size-4" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          </aside>
        </div>
      </Section>
    </>
  );
}
