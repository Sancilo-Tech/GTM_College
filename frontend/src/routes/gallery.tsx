import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Section, Reveal } from "@/components/site/PageShell";
import { SITE } from "@/lib/site-data";
import { getSiteImages } from "@/lib/content-fns";
import type { SiteImages } from "@/lib/content-fns";
import { CAMPUS_GALLERY } from "@/lib/campus-images";
import { sized } from "@/lib/image";

/** Shown until photos are uploaded to the gallery from the admin panel. */
const FALLBACK = CAMPUS_GALLERY.map((p) => ({ src: p.src, caption: p.caption, alt: p.alt }));

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: `Campus Gallery — ${SITE.name}` },
      { name: "description", content: "Moments from our campus, classrooms, labs and festivals." },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  loader: async (): Promise<SiteImages> => {
    try { return await getSiteImages(); } catch { return {}; }
  },
  component: GalleryPage,
});

function GalleryPage() {
  const images = Route.useLoaderData() as SiteImages;
  const items =
    images.gallery && images.gallery.length > 0
      ? images.gallery.map((g) => ({ src: g.url, caption: g.caption, alt: g.caption || "Campus photo" }))
      : FALLBACK;

  return (
    <>
      <PageHero eyebrow="Gallery" title="The campus, in moments." subtitle="Academic blocks, reading halls, NCC parades and everyday campus life at Govt. Thirumagal Mills College." />
      <Section>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {items.map((im, i) => (
            <Reveal key={i} delay={(i % 3) * 0.05}>
              <figure className="group relative overflow-hidden rounded-2xl bg-muted shadow-card">
                <img
                  src={sized(im.src, 800)}
                  alt={im.alt}
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[4/3] w-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {im.caption && (
                  /* Always shown on touch screens (no hover there); revealed on hover with a mouse. */
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-deep/90 via-primary-deep/40 to-transparent px-5 pt-10 pb-4 text-primary-foreground text-sm font-semibold lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    {im.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
