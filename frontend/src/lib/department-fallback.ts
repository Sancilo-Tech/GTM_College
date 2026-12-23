import type { Department } from "./content-fns";

/**
 * The bundled copy of the department pages — a safety net for a cold or
 * unreachable database. It is about 75 KB of text, so it is fetched only in
 * that case instead of riding along with every page.
 */
export async function bundledDepartments(): Promise<Department[]> {
  const { DEPARTMENT_CONTENT } = await import("./department-content");
  return DEPARTMENT_CONTENT.filter((d) => d.active).map((d) => ({
    id: d.slug,
    ...d,
  })) as Department[];
}

export async function bundledDepartment(slug: string): Promise<Department | null> {
  const { findDepartmentContent } = await import("./department-content");
  const seed = findDepartmentContent(slug);
  return seed ? ({ id: seed.slug, ...seed } as Department) : null;
}
