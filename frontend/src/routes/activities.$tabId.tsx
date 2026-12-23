import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight, FileWarning } from "lucide-react";
import { BlockCard, BlockGrid, hasContent } from "@/components/site/ContentBlocks";
import { PdfTable } from "@/components/site/DynamicSectionPage";
import { PageHero, Reveal, Section } from "@/components/site/PageShell";
import { ACTIVITIES_QUERY_KEY, activityPhoto, loadActivities } from "@/lib/activities";
import type { Activity } from "@/lib/content-fns";
import { SITE } from "@/lib/site-data";
import { sized, sizedSet } from "@/lib/image";

/**
 * Activity pages are managed in Admin → Activities. The list is fetched once
 * and shared with the Activities menu in the navbar (same query key).
 */
const activitiesQuery = {
  queryKey: ACTIVITIES_QUERY_KEY,
  queryFn: loadActivities,
  staleTime: 60000,
};

const findActivity = (list: Activity[], tabId: string) =>
  list.find((a) => a.slug === tabId.toLowerCase());

export const Route = createFileRoute("/activities/$tabId")({
  // The grievance cell is now the Students' Grievance Redressal Committee page.
  beforeLoad: ({ params }) => {
    if (params.tabId.toLowerCase() === "grievance") throw redirect({ to: "/sgrc", replace: true });
  },
  loader: ({ context }): Promise<Activity[]> =>
    context.queryClient.ensureQueryData(activitiesQuery),
  head: ({ params, loaderData }) => {
    const activity = findActivity(loaderData ?? [], params.tabId);
    return {
      meta: [
        { title: `${activity?.title || activity?.label || "Activities"} — ${SITE.name}` },
        {
          name: "description",
          content:
            activity?.subtitle ||
            activity?.desc ||
            "Student and campus activities at Govt. Thirumagal Mills College.",
        },
      ],
    };
  },
  component: ActivityPage,
});

function ActivityPage() {
  const { tabId } = Route.useParams();
  const loaded = Route.useLoaderData() as Activity[];
  const { data: activities = loaded } = useQuery(activitiesQuery);
  const activity = findActivity(activities, tabId);

  if (!activity) {
    return (
      <>
        <PageHero
          eyebrow="Student & Campus Activities"
          title="Activities"
          subtitle="Fostering academic excellence, community service, and holistic personal development."
        />
        <Section>
          <div className="max-w-2xl mx-auto text-center border border-dashed border-border rounded-2xl p-8 sm:p-10 bg-card space-y-5">
            <FileWarning className="size-8 text-gold-deep mx-auto" />
            <div className="space-y-2">
              <h2 className="text-base font-bold text-primary">We couldn’t find that activity</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The page may have been moved or renamed. Choose one of the activities below.
              </p>
            </div>
            {activities.length > 0 && (
              <ul className="flex flex-wrap justify-center gap-2">
                {activities.map((a) => (
                  <li key={a.slug}>
                    <Link
                      to="/activities/$tabId"
                      params={{ tabId: a.slug }}
                      className="inline-block px-3.5 py-2 rounded-xl bg-secondary text-sm font-semibold text-foreground/85 hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      {a.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all"
            >
              <ArrowLeft className="size-4" /> Back to home
            </Link>
          </div>
        </Section>
      </>
    );
  }

  const photo = activityPhoto(activity);
  const others = activities.filter((a) => a.slug !== activity.slug);
  const blocks = activity.blocks.filter(hasContent);
  const aside = activity.aside.filter(hasContent);
  const isEmpty = blocks.length === 0 && aside.length === 0 && activity.documents.length === 0;

  return (
    <>
      <PageHero
        eyebrow={activity.eyebrow || "Student & Campus Activities"}
        title={activity.title || activity.label}
        subtitle={activity.subtitle}
      />

      <Section>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground mb-6 md:mb-8"
        >
          <span className="font-semibold text-primary">Activities</span>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground/70">{activity.label}</span>
        </nav>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0 space-y-6">
            {photo && (
              <Reveal>
                <figure className="relative overflow-hidden rounded-3xl border border-border bg-muted shadow-card">
                  <img
                    src={sized(photo.src, 1600)}
                    srcSet={sizedSet(photo.src)}
                    sizes="(min-width: 1280px) 800px, (min-width: 1024px) 62vw, 100vw"
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="block w-full aspect-[16/9] object-cover"
                  />
                  {photo.caption && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-deep/85 to-transparent px-5 sm:px-6 pt-12 pb-4 text-sm font-semibold text-white">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              </Reveal>
            )}

            {blocks.length > 0 && <BlockGrid blocks={blocks} />}

            {activity.documents.length > 0 && (
              <Reveal>
                <PdfTable pdfs={activity.documents} title={activity.label} />
              </Reveal>
            )}

            {isEmpty && (
              <div className="text-center border border-dashed border-border rounded-2xl p-8 sm:p-10 bg-card space-y-3">
                <FileWarning className="size-8 text-gold-deep mx-auto" />
                <h2 className="text-base font-bold text-primary">Details coming soon</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Information and documents for {activity.label} are being prepared and will appear
                  here shortly.
                </p>
              </div>
            )}
          </div>

          <aside className="min-w-0 space-y-6">
            {aside.map((block, i) => (
              <Reveal key={i} delay={Math.min(i * 0.05, 0.25)}>
                <BlockCard block={block} compact />
              </Reveal>
            ))}

            {others.length > 0 && (
              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <h2 className="px-5 py-4 border-b border-border bg-muted/30 text-xs font-bold uppercase tracking-[0.16em] text-gold-deep">
                  More activities
                </h2>
                <ul className="p-2">
                  {others.map((a) => (
                    <li key={a.slug}>
                      <Link
                        to="/activities/$tabId"
                        params={{ tabId: a.slug }}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground/80 hover:bg-secondary hover:text-primary transition-colors"
                      >
                        <span className="line-clamp-1">{a.label}</span>
                        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Section>
    </>
  );
}
