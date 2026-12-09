import { getFaculty } from "./content-fns";
import type { FacultyMember } from "./content-fns";
import { FACULTY as STATIC_FACULTY } from "./site-data";

/** A faculty member with the URL slug of their bio-data page. */
export type FacultyProfile = FacultyMember & { slug: string };

/** "Dr. P. Kavitha" → "p-kavitha". Honorifics are dropped so URLs stay short. */
export function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/^\s*(dr|prof|mr|mrs|ms|thiru|tmt)\.?\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Gives every member a unique slug; repeated names get -2, -3… in list order. */
export function withSlugs(list: FacultyMember[]): FacultyProfile[] {
  const seen = new Map<string, number>();
  return list.map((m) => {
    const base = slugify(m.name) || `member-${m.id}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { ...m, slug: n === 1 ? base : `${base}-${n}` };
  });
}

export async function loadFaculty(): Promise<FacultyProfile[]> {
  try {
    const data = await getFaculty();
    if (data && data.length > 0) return withSlugs(data);
  } catch {
    // API unreachable — fall through to the bundled list.
  }
  return withSlugs(STATIC_FACULTY.map((f, i) => ({ ...f, id: String(i + 1), image: null })));
}

/** True when a member has anything beyond the basic card fields. */
export function hasBiodata(m: FacultyMember) {
  return Boolean(
    m.bio?.trim() ||
    m.education?.length ||
    m.publications?.length ||
    m.research?.length ||
    m.awards?.length ||
    m.memberships?.length ||
    m.sections?.some((s) => s.items.length) ||
    m.biodataPdf,
  );
}
