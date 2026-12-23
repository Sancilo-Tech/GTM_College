import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHero, Section, Reveal } from "@/components/site/PageShell";
import { SITE } from "@/lib/site-data";
import { loadFaculty } from "@/lib/faculty";
import type { FacultyProfile } from "@/lib/faculty";
import { ArrowRight, GraduationCap, Search } from "lucide-react";
import { sized } from "@/lib/image";

export const Route = createFileRoute("/faculty/")({
  head: () => ({
    meta: [
      { title: `Faculty — ${SITE.name}` },
      {
        name: "description",
        content: `Faculty profiles and bio-data of ${SITE.name}, Gudiyattam.`,
      },
      { property: "og:url", content: "/faculty" },
    ],
    links: [{ rel: "canonical", href: "/faculty" }],
  }),
  loader: () => loadFaculty(),
  component: FacultyPage,
});

function FacultyPage() {
  const faculty = Route.useLoaderData() as FacultyProfile[];
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All");

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(faculty.map((f) => f.dept).filter(Boolean))).sort()],
    [faculty],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faculty.filter(
      (f) =>
        (dept === "All" || f.dept === dept) &&
        (!q || [f.name, f.role, f.dept, f.qual, f.focus].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [faculty, query, dept]);

  return (
    <>
      <PageHero
        eyebrow="Our People"
        title="Experienced faculty dedicated to student success."
        subtitle="Open any profile for the full bio-data — qualifications, experience, publications and research."
      />
      <Section>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-8 md:mb-10">
          <label className="relative flex-1 max-w-md">
            <span className="sr-only">Search faculty</span>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, department or subject"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </label>
          <label className="sm:w-64">
            <span className="sr-only">Department</span>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-sm font-medium text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === "All" ? "All departments" : d}
                </option>
              ))}
            </select>
          </label>
          <span className="text-sm text-muted-foreground sm:ml-auto">
            {shown.length} of {faculty.length} member{faculty.length === 1 ? "" : "s"}
          </span>
        </div>

        {shown.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">No faculty match your search.</p>
        ) : (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {shown.map((f, i) => (
              <Reveal key={f.slug} delay={Math.min(i, 8) * 0.04}>
                <Link
                  to="/faculty/$facultyId"
                  params={{ facultyId: f.slug }}
                  className="group h-full flex flex-col rounded-2xl border border-border bg-card overflow-hidden hover:shadow-elegant hover:border-gold/40 transition-all"
                >
                  <div className="aspect-[4/3] bg-gradient-to-br from-primary/10 via-gold/10 to-primary/5 grid place-items-center overflow-hidden">
                    {f.image ? (
                      <img
                        src={sized(f.image, 800)}
                        alt={f.name}
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="size-20 rounded-full bg-gradient-to-br from-primary to-primary-deep grid place-items-center text-3xl font-extrabold text-gold">
                        {f.name ? (
                          f.name
                            .replace(/^(dr|prof)\.?\s*/i, "")
                            .trim()[0]
                            ?.toUpperCase()
                        ) : (
                          <GraduationCap className="size-8" />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-gold-deep mb-1">
                      {f.dept}
                    </div>
                    <div className="font-bold text-primary leading-snug">{f.name}</div>
                    <div className="text-sm text-muted-foreground mt-1">{f.role}</div>
                    {f.qual && (
                      <div className="text-xs text-gold-deep mt-2 font-semibold">{f.qual}</div>
                    )}
                    <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:text-gold-deep transition-colors">
                      View bio-data{" "}
                      <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
