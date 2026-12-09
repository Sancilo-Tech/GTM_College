import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, ClipboardList, FileBarChart, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getDynamicSections } from "./content-fns";
import type { DynamicSection } from "./content-fns";
import { NAV } from "./site-data";
import type { NavGroup, NavLink } from "./site-data";

const toLinks = (items: DynamicSection[], prefix: string): NavLink[] =>
  items.map((s) => ({ label: s.title, to: `/${prefix}/${s.slug}`, desc: s.subtitle }));

/**
 * The IQAC menu's blocks. IQAC and AQAR pages are managed in Admin → IQAC / NIRF
 * / AQAR, so those two blocks come from the database once it answers; the rest
 * are fixed. Shared by the menu and the IQAC landing pages (same query keys, so
 * one fetch serves both).
 */
export function useIqacGroups(): { groups: NavGroup[]; ready: boolean } {
  const iqac = useQuery({
    queryKey: ["nav-iqac"],
    queryFn: () => getDynamicSections("iqac"),
    staleTime: 60000,
  });
  const aqar = useQuery({
    queryKey: ["nav-aqar"],
    queryFn: () => getDynamicSections("aqar"),
    staleTime: 60000,
  });
  const base = NAV.find((n) => n.groups)?.groups ?? [];

  const groups = base.map((g) => {
    if (g.label === "IQAC" && iqac.data?.length) return { ...g, items: toLinks(iqac.data, "iqac") };
    if (g.label === "AQAR" && aqar.data?.length) return { ...g, items: toLinks(aqar.data, "aqar") };
    return g;
  });

  // Settled = answered or failed; either way the list won't change under the reader.
  return { groups, ready: !iqac.isPending && !aqar.isPending };
}

export type IqacGroupLabel = "IQAC" | "AQAR" | "Compliance" | "Reports";

export const IQAC_PAGES: Record<
  IqacGroupLabel,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    listTitle: string;
    noun: string;
    icon: LucideIcon;
    blurb: string;
  }
> = {
  IQAC: {
    eyebrow: "Quality Assurance",
    title: "Internal Quality Assurance Cell",
    subtitle:
      "IQAC plans, monitors and records the quality of teaching, learning and administration at the college. Find its team, activities, outcomes and records here.",
    listTitle: "IQAC documents",
    noun: "document",
    icon: ShieldCheck,
    blurb: "Team, activities, best practices, outcomes and minutes.",
  },
  AQAR: {
    eyebrow: "IQAC · AQAR",
    title: "Annual Quality Assurance Reports",
    subtitle:
      "The yearly quality self-review the college prepares through its IQAC for NAAC, year by year.",
    listTitle: "Reports by year",
    noun: "report",
    icon: FileBarChart,
    blurb: "Year-wise Annual Quality Assurance Reports.",
  },
  Compliance: {
    eyebrow: "IQAC · Compliance",
    title: "Statutory Compliance",
    subtitle:
      "Recognition, accreditation and approval documents — UGC 2(f) & 12(B), NAAC, NIRF, AICTE and SSR files.",
    listTitle: "Compliance documents",
    noun: "document",
    icon: BadgeCheck,
    blurb: "UGC, NAAC, NIRF, AICTE and SSR documents.",
  },
  Reports: {
    eyebrow: "IQAC · Reports",
    title: "Activity Reports",
    subtitle:
      "Reports from the college's NCC, NSS, IQAC, placement, sports, RRC and YRC activities.",
    listTitle: "All reports",
    noun: "report",
    icon: ClipboardList,
    blurb: "NCC, NSS, IQAC, placement, sports, RRC and YRC.",
  },
};
