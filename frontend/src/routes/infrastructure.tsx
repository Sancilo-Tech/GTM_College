import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero, Section, SectionHeader, Reveal } from "@/components/site/PageShell";
import { SITE } from "@/lib/site-data";
import { CAMPUS } from "@/lib/campus-images";
import type { CampusPhoto } from "@/lib/campus-images";

const SPACES: { photo: CampusPhoto; title: string; desc: string }[] = [
  { photo: CAMPUS.scienceBlock, title: "Science Block", desc: "Classrooms and practical laboratories for the science departments." },
  { photo: CAMPUS.mathsBlock, title: "Mathematics Block", desc: "Home of the Department of Mathematics, set around shaded lawns and walkways." },
  { photo: CAMPUS.tamilResearchBlock, title: "Tamil PG & Research Department", desc: "Dedicated building for postgraduate teaching and doctoral research in Tamil." },
  { photo: CAMPUS.classroomBlock, title: "12-Classroom Block", desc: "A three-storey academic block of twelve spacious, well-ventilated classrooms." },
  { photo: CAMPUS.newAcademicBlock, title: "New Academic Block", desc: "Modern block hosting the BCA and MCA programmes and computer laboratories." },
  { photo: CAMPUS.libraryReadingHall, title: "Library Reading Halls", desc: "Separate reading halls with long study tables, beside the central library stacks." },
  { photo: CAMPUS.playground, title: "Playground & Athletics", desc: "Open playground beside the administrative office for outdoor games and athletics." },
  { photo: CAMPUS.nccNssOffice, title: "NCC & NSS Office", desc: "Base of the college NCC unit and the National Service Scheme volunteers." },
  { photo: CAMPUS.canteen, title: "College Canteen", desc: "Affordable meals and refreshments for students and staff through the day." },
];

const FACTS = [
  { k: "47.26", v: "Acres of green campus" },
  { k: "1964", v: "Year established" },
  { k: "12+", v: "Academic departments" },
  { k: "2", v: "Shifts of classes" },
];

export const Route = createFileRoute("/infrastructure")({
  head: () => ({
    meta: [
      { title: `Infrastructure — ${SITE.name}` },
      { name: "description", content: "A 47-acre green campus in Gudiyattam with academic blocks, science laboratories, library reading halls, a playground and student amenities." },
      { property: "og:url", content: "/infrastructure" },
    ],
    links: [{ rel: "canonical", href: "/infrastructure" }],
  }),
  component: InfrastructurePage,
});

function InfrastructurePage() {
  return (
    <>
      <PageHero
        eyebrow="The campus"
        title="47 acres of green, built for learning."
        subtitle="Academic blocks, science laboratories, library reading halls, playgrounds and student amenities, all on one tree-lined campus in Gudiyattam."
      />

      {/* Intro: entrance photo beside the key facts */}
      <Section className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <Reveal>
          <figure className="relative overflow-hidden rounded-3xl shadow-elegant bg-muted">
            <img
              src={CAMPUS.entranceGate.src}
              alt={CAMPUS.entranceGate.alt}
              className="w-full aspect-[4/3] object-cover"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-deep/85 to-transparent px-5 pt-10 pb-4 text-sm font-semibold text-white">
              {CAMPUS.entranceGate.caption}
            </figcaption>
          </figure>
        </Reveal>
        <Reveal delay={0.1}>
          <SectionHeader eyebrow="Our campus" title="Everything a student needs, in one place." />
          <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
            The campus spreads over 47.26 acres and holds all the academic departments, the library and the computer centre.
            Separate buildings near the academic block house indoor games and the gym, and the playground beside the
            administrative office hosts outdoor games.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
            {FACTS.map((f) => (
              <div key={f.v} className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-card">
                <div className="text-2xl sm:text-3xl font-extrabold text-primary">{f.k}</div>
                <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{f.v}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* Buildings and facilities */}
      <section className="bg-gradient-soft border-y border-border">
        <Section>
          <SectionHeader eyebrow="Around the campus" title="Blocks, labs and amenities" desc="A walk through the spaces where our students learn, train and spend their day." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {SPACES.map((s, i) => (
              <Reveal key={s.title} delay={Math.min((i % 3) * 0.06, 0.18)}>
                <article className="group h-full flex flex-col rounded-3xl overflow-hidden border border-border bg-card shadow-card hover:shadow-elegant transition-shadow">
                  <div className="aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={s.photo.src}
                      alt={s.photo.alt}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-primary mb-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold hover:bg-primary-glow transition-colors"
            >
              View the full gallery <ArrowRight className="size-4" />
            </Link>
          </div>
        </Section>
      </section>
    </>
  );
}
