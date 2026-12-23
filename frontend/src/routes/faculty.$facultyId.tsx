import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Section, Reveal } from "@/components/site/PageShell";
import { SITE } from "@/lib/site-data";
import { loadFaculty, hasBiodata } from "@/lib/faculty";
import type { FacultyProfile } from "@/lib/faculty";
import {
  ArrowLeft,
  Mail,
  Phone,
  Download,
  GraduationCap,
  BookOpen,
  FlaskConical,
  Award,
  Users,
  UserRound,
  FileText,
  ChevronRight,
} from "lucide-react";
import { sized } from "@/lib/image";

export const Route = createFileRoute("/faculty/$facultyId")({
  loader: async ({ params }) => {
    const all = await loadFaculty();
    const member = all.find((f) => f.slug === params.facultyId || f.id === params.facultyId);
    if (!member) throw notFound();
    const colleagues = all
      .filter((f) => f.dept === member.dept && f.slug !== member.slug)
      .slice(0, 6);
    return { member, colleagues };
  },
  head: ({ loaderData }) => {
    const m = loaderData?.member;
    return {
      meta: [
        { title: m ? `${m.name} — Bio-data — ${SITE.name}` : `Faculty — ${SITE.name}` },
        {
          name: "description",
          content: m ? `${m.name}, ${m.role}, Department of ${m.dept}, ${SITE.name}.` : "",
        },
      ],
    };
  },
  component: BiodataPage,
});

/** Cloudinary serves raw files inline; `fl_attachment` makes them download. */
function toDownloadUrl(url: string) {
  return url.includes("/raw/upload/")
    ? url.replace("/raw/upload/", "/raw/upload/fl_attachment/")
    : url;
}

const initialOf = (name: string) =>
  name
    .replace(/^(dr|prof)\.?\s*/i, "")
    .trim()[0]
    ?.toUpperCase() ?? "";

function BiodataPage() {
  const { member: m, colleagues } = Route.useLoaderData() as {
    member: FacultyProfile;
    colleagues: FacultyProfile[];
  };

  const facts = [
    { label: "Department", value: m.dept },
    { label: "Designation", value: m.role },
    { label: "Qualification", value: m.qual },
    { label: "Specialization", value: m.focus },
    { label: "Experience", value: m.experience },
    { label: "Date of Joining", value: m.joined },
    { label: "Shift", value: m.shift },
  ].filter((f) => f.value?.trim());

  const lists: { title: string; icon: typeof BookOpen; items?: string[] }[] = [
    { title: "Publications", icon: BookOpen, items: m.publications },
    { title: "Research & Guidance", icon: FlaskConical, items: m.research },
    { title: "Awards & Honours", icon: Award, items: m.awards },
    { title: "Professional Memberships", icon: Users, items: m.memberships },
    ...(m.sections ?? []).map((s) => ({ title: s.title, icon: FileText, items: s.items })),
  ].filter((l) => l.items && l.items.length > 0);

  const education = (m.education ?? []).filter((e) => e.degree.trim());

  return (
    <>
      {/* ── Profile header ── */}
      <section className="relative bg-gradient-hero text-primary-foreground overflow-hidden w-full">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_20%,oklch(0.78_0.13_85/.5),transparent_50%)]" />
        <div className="absolute -top-32 -right-32 size-[500px] bg-gold/10 rounded-full blur-[120px]" />
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 md:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-white/65 mb-8"
          >
            <Link to="/faculty" className="hover:text-gold transition-colors">
              Faculty
            </Link>
            <ChevronRight className="size-3" />
            <span>{m.dept}</span>
            <ChevronRight className="size-3" />
            <span className="text-white/90 truncate max-w-[60vw]">{m.name}</span>
          </nav>

          <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] md:grid-cols-[220px_1fr] gap-6 sm:gap-8 items-center">
            <div className="w-40 sm:w-full aspect-[3/4] rounded-2xl overflow-hidden ring-4 ring-gold/40 bg-gradient-to-br from-white/15 to-white/5 grid place-items-center shadow-elegant">
              {m.image ? (
                <img src={sized(m.image, 800)} alt={m.name} decoding="async" className="w-full h-full object-cover object-top" />
              ) : (
                <span className="text-6xl font-extrabold text-gold">
                  {initialOf(m.name) || <GraduationCap className="size-12" />}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold mb-3">
                Department of {m.dept}
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-balance">
                {m.name}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-white/85">{m.role}</p>
              {m.qual && <p className="mt-1 text-sm font-semibold text-gold">{m.qual}</p>}

              <div className="mt-6 flex flex-wrap gap-2.5">
                {m.email && (
                  <a
                    href={`mailto:${m.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors max-w-full"
                  >
                    <Mail className="size-4 text-gold shrink-0" />{" "}
                    <span className="truncate">{m.email}</span>
                  </a>
                )}
                {m.phone && (
                  <a
                    href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
                  >
                    <Phone className="size-4 text-gold" /> {m.phone}
                  </a>
                )}
                {m.biodataPdf && (
                  <a
                    href={toDownloadUrl(m.biodataPdf)}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gold text-primary-deep text-sm font-bold hover:brightness-105 transition"
                  >
                    <Download className="size-4" /> Download bio-data
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bio-data ── */}
      <Section>
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {m.bio?.trim() && (
              <Card title="Profile" icon={UserRound}>
                <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-foreground/85">
                  {m.bio.split(/\n\s*\n/).map((p, i) => (
                    <p key={i}>{p.trim()}</p>
                  ))}
                </div>
              </Card>
            )}

            {education.length > 0 && (
              <Card title="Educational Qualifications" icon={GraduationCap} flush>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                        <th className="px-5 sm:px-6 py-3 font-semibold">Degree</th>
                        <th className="px-5 sm:px-6 py-3 font-semibold">
                          Institution / University
                        </th>
                        <th className="px-5 sm:px-6 py-3 font-semibold text-right">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {education.map((e, i) => (
                        <tr key={i}>
                          <td className="px-5 sm:px-6 py-3.5 font-bold text-primary whitespace-nowrap">
                            {e.degree}
                          </td>
                          <td className="px-5 sm:px-6 py-3.5 text-foreground/80 min-w-[12rem]">
                            {e.institution}
                          </td>
                          <td className="px-5 sm:px-6 py-3.5 text-right tabular-nums text-muted-foreground">
                            {e.year}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {lists.map((l) => (
              <Card key={l.title} title={l.title} icon={l.icon}>
                <ol className="space-y-2.5">
                  {l.items!.map((item, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                      <span className="text-xs font-bold text-gold-deep tabular-nums pt-0.5 w-5 shrink-0 text-right">
                        {i + 1}.
                      </span>
                      <span className="min-w-0 break-words">{item}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}

            {!hasBiodata(m) && (
              <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
                <FileText className="size-8 text-muted-foreground mx-auto mb-3" />
                <p className="font-semibold text-primary">
                  Detailed bio-data will be updated soon.
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Qualifications, publications and research details are being compiled.
                </p>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32">
            {facts.length > 0 && (
              <Reveal>
                <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
                  <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-sm font-bold text-primary">
                    At a glance
                  </h2>
                  <dl className="divide-y divide-border">
                    {facts.map((f) => (
                      <div
                        key={f.label}
                        className="px-5 py-3 grid grid-cols-[7.5rem_1fr] gap-3 text-sm"
                      >
                        <dt className="text-muted-foreground">{f.label}</dt>
                        <dd className="font-semibold text-foreground break-words">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </Reveal>
            )}

            {colleagues.length > 0 && (
              <Reveal delay={0.05}>
                <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
                  <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-sm font-bold text-primary">
                    More from {m.dept}
                  </h2>
                  <ul className="divide-y divide-border">
                    {colleagues.map((c) => (
                      <li key={c.slug}>
                        <Link
                          to="/faculty/$facultyId"
                          params={{ facultyId: c.slug }}
                          className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors"
                        >
                          <span className="size-9 rounded-full overflow-hidden bg-gradient-to-br from-primary to-primary-deep grid place-items-center text-sm font-bold text-gold shrink-0">
                            {c.image ? (
                              <img
                                src={sized(c.image, 160)}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              initialOf(c.name)
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-primary truncate">
                              {c.name}
                            </span>
                            <span className="block text-xs text-muted-foreground truncate">
                              {c.role}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            <Link
              to="/faculty"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-gold-deep transition-colors"
            >
              <ArrowLeft className="size-4" /> All faculty
            </Link>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Card({
  title,
  icon: Icon,
  flush,
  children,
}: {
  title: string;
  icon: typeof BookOpen;
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <h2 className="flex items-center gap-2.5 px-5 sm:px-6 py-4 border-b border-border text-base font-bold text-primary">
          <Icon className="size-5 text-gold-deep" /> {title}
        </h2>
        <div className={flush ? "" : "p-5 sm:p-6"}>{children}</div>
      </div>
    </Reveal>
  );
}
