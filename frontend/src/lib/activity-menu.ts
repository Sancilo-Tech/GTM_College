/**
 * The menu entry of each built-in Activities page: its address, its name in
 * the menu and the line shown with it.
 *
 * Kept apart from the pages themselves (`activity-defaults.ts`, about 40 KB of
 * text) so the site menu can be drawn without downloading them.
 */
export type ActivityMenuEntry = { slug: string; label: string; desc: string };

export const ACTIVITY_MENU_DEFAULTS: ActivityMenuEntry[] = [
  { slug: "clp", label: "CLP", desc: "Computer Literacy Programme initiatives" },
  { slug: "ncc", label: "NCC", desc: "National Cadet Corps updates and honors" },
  { slug: "nss", label: "NSS", desc: "National Service Scheme community camps" },
  { slug: "yrc", label: "YRC", desc: "Youth Red Cross humanitarian programs" },
  { slug: "sports", label: "Sports", desc: "Athletic achievements and tournament grids" },
  { slug: "extension", label: "Extension Activities", desc: "Institutional outreach frameworks" },
  {
    slug: "sc-st-welfare",
    label: "SC/ST Welfare Cell",
    desc: "Welfare community support tracking",
  },
  {
    slug: "college-committees",
    label: "College Committees",
    desc: "Statutory governance board and committee PDFs",
  },
  { slug: "womens-cell", label: "Women's Cell", desc: "Empowerment and gender parity logs" },
  { slug: "placement", label: "Placement Cell", desc: "Campus recruitment records and statistics" },
  {
    slug: "anti-ragging",
    label: "Anti-Ragging & Eve-teasing",
    desc: "Campus safety statutory policies",
  },
  {
    slug: "counseling",
    label: "Students Counselling Cell",
    desc: "Mental health and academic mentorship",
  },
];
