import { CAMPUS } from "./campus-images";
import type { CampusPhoto } from "./campus-images";
import { getActivities, getAllActivities } from "./content-fns";
import type { Activity } from "./content-fns";
import type { NavLink } from "./site-data";

/**
 * The Activities menu and its pages.
 *
 * The built-in pages (`ACTIVITY_DEFAULTS`) are what the site shows until an
 * admin saves the list in Admin → Activities; from then on the saved list is
 * the single source for the menu, the pages and their order.
 */

/** Shared by the navbar and the activity pages, so one fetch serves both. */
export const ACTIVITIES_QUERY_KEY = ["nav-activities"] as const;

/** `/activities/grievance` is an old address that redirects to SGRC. */
export const RESERVED_ACTIVITY_SLUGS = ["grievance"];

export const slugifyActivity = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * The built-in pages are about 40 KB of text, so they are fetched only when
 * they are actually shown — never once an admin has saved the list.
 */
const builtInActivities = async (): Promise<Activity[]> =>
  (await import("./activity-defaults")).ACTIVITY_DEFAULTS;

/** Fills in whatever a stored entry is missing, so a page never breaks on old data. */
export function normalizeActivity(raw: Partial<Activity> | null | undefined): Activity {
  const a = raw ?? {};
  const slug = a.slug ?? "";
  return {
    id: a.id || slug,
    slug,
    label: a.label ?? "",
    desc: a.desc ?? "",
    eyebrow: a.eyebrow ?? "",
    title: a.title ?? "",
    subtitle: a.subtitle ?? "",
    image: a.image ?? "",
    imageCaption: a.imageCaption ?? "",
    blocks: Array.isArray(a.blocks) ? a.blocks : [],
    aside: Array.isArray(a.aside) ? a.aside : [],
    documents: Array.isArray(a.documents) ? a.documents : [],
    active: a.active !== false,
  };
}

/**
 * Visible activities for the public site, in menu order. Falls back to the
 * built-in pages when nothing has been saved yet or the API is unreachable.
 */
export async function loadActivities(): Promise<Activity[]> {
  try {
    const saved = await getActivities();
    if (saved) return saved.map(normalizeActivity);
  } catch {
    // fall through to the built-in pages
  }
  return builtInActivities();
}

/**
 * Every activity, hidden ones included, for the admin panel. `saved` is false
 * while the site is still showing the built-in pages. Errors are not swallowed
 * here: an admin must never edit the defaults believing they are the live list.
 */
export async function loadAllActivities(): Promise<{ list: Activity[]; saved: boolean }> {
  const saved = await getAllActivities();
  return saved
    ? { list: saved.map(normalizeActivity), saved: true }
    : { list: await builtInActivities(), saved: false };
}

/** Menu entries for the Activities dropdown. */
export function activityNavLinks(list: Activity[]): NavLink[] {
  return list.map((a) => ({ label: a.label, to: `/activities/${a.slug}`, desc: a.desc }));
}

/** Bundled campus photos an activity page can use without uploading anything. */
export const ACTIVITY_PHOTO_CHOICES = Object.entries(CAMPUS as Record<string, CampusPhoto>).map(
  ([key, photo]) => ({ key, ...photo }),
);

/** Resolves an activity's `image` — a bundled photo key or an uploaded URL. */
export function activityPhoto(
  a: Pick<Activity, "image" | "imageCaption" | "title">,
): CampusPhoto | null {
  if (!a.image) return null;
  const bundled = (CAMPUS as Record<string, CampusPhoto>)[a.image];
  if (bundled) return { ...bundled, caption: a.imageCaption || bundled.caption };
  return { src: a.image, alt: a.title, caption: a.imageCaption };
}
