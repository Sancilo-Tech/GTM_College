import { useState, useEffect, useRef } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, ChevronDown, Phone, Mail, MapPin } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { NAV, SITE, navLinks } from "@/lib/site-data";
import { ACTIVITIES_QUERY_KEY, activityNavLinks, loadActivities } from "@/lib/activities";
import type { NavGroup, NavItem, NavLink } from "@/lib/site-data";
import { useQuery } from "@tanstack/react-query";
import { getDynamicSections, getDepartments } from "@/lib/content-fns";
import type { DynamicSection } from "@/lib/content-fns";
import { useIqacGroups } from "@/lib/iqac-menu";

/** A menu entry — opens external links (the university syllabus) in a new tab. */
function MenuLink({ link, className }: { link: NavLink; className: string }) {
  if (link.isExternal) {
    return (
      <a href={link.to} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label} ↗
      </a>
    );
  }
  return (
    <Link to={link.to} className={className}>
      {link.label}
    </Link>
  );
}

/**
 * The IQAC mega menu: each group gets a titled block, groups that share a
 * `column` stack, and a two-column group (Reports) takes double width.
 */
function MegaMenu({ item }: { item: NavItem }) {
  const groups = item.groups ?? [];
  const columns = [...new Set(groups.map((g) => g.column))]
    .sort((a, b) => a - b)
    .map((c) => groups.filter((g) => g.column === c));
  const template = columns.map((col) => (col.some((g) => g.cols === 2) ? "2fr" : "1fr")).join(" ");

  return (
    <div className="grid" style={{ gridTemplateColumns: template }}>
      {columns.map((col, i) => (
        <div key={i} className={`space-y-5 ${i > 0 ? "border-l border-border/70 pl-5 ml-5" : ""}`}>
          {col.map((g) => (
            <MegaGroup key={g.label} group={g} />
          ))}
        </div>
      ))}
    </div>
  );
}

function MegaGroup({ group }: { group: NavGroup }) {
  return (
    <div>
      {/* The heading opens the group's own page (e.g. /aqar lists every AQAR). */}
      <Link
        to={group.to}
        className="group/h flex items-baseline justify-between gap-2 px-2.5 pb-2 mb-1.5 border-b border-gold/40 rounded-t-lg hover:bg-gold/5 transition-colors"
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-deep group-hover/h:text-primary transition-colors">
          {group.label}{" "}
          <span
            aria-hidden="true"
            className="inline-block group-hover/h:translate-x-0.5 transition-transform"
          >
            →
          </span>
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground tabular-nums">
          {group.items.length}
        </span>
      </Link>
      {/* Two-column groups flow down the first column, then the second. */}
      <ul className={group.cols === 2 ? "columns-2 gap-x-3" : ""}>
        {group.items.map((c) => (
          <li key={c.to} className="break-inside-avoid">
            <MenuLink
              link={c}
              className="block px-2.5 py-[5px] rounded-lg text-[13px] font-semibold leading-snug text-primary hover:bg-primary/5 hover:text-primary-glow transition-colors"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const path = useRouterState({ select: (r) => r.location.pathname });
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { groups: iqacGroups } = useIqacGroups();
  const { data: nirfItems = [] } = useQuery({
    queryKey: ["nav-nirf"],
    queryFn: () => getDynamicSections("nirf"),
    staleTime: 60000,
  });
  const { data: iccItems = [] } = useQuery({
    queryKey: ["nav-icc"],
    queryFn: () => getDynamicSections("icc"),
    staleTime: 60000,
  });
  const { data: sgrcItems = [] } = useQuery({
    queryKey: ["nav-sgrc"],
    queryFn: () => getDynamicSections("sgrc"),
    staleTime: 60000,
  });
  const { data: departments = [] } = useQuery({
    queryKey: ["nav-departments"],
    queryFn: getDepartments,
    staleTime: 60000,
  });
  // Until this resolves the menu shows the built-in activities from `NAV`.
  const { data: activities } = useQuery({
    queryKey: ACTIVITIES_QUERY_KEY,
    queryFn: loadActivities,
    staleTime: 60000,
  });

  function buildChildren(items: DynamicSection[], prefix: string): NavLink[] {
    return items.map((s) => ({ label: s.title, to: `/${prefix}/${s.slug}`, desc: s.subtitle }));
  }

  const dynamicNav: NavItem[] = NAV.flatMap((item): NavItem | NavItem[] => {
    // IQAC and AQAR blocks mirror the pages managed in Admin → IQAC.
    if (item.groups) return { ...item, groups: iqacGroups };
    if (item.label === "NIRF" && nirfItems.length > 0)
      return { ...item, children: buildChildren(nirfItems, "nirf") };
    // ICC / SGRC: the committee page first, then the pages added in Admin → ICC / SGRC.
    for (const [label, items, prefix] of [
      ["ICC", iccItems, "icc"],
      ["SGRC", sgrcItems, "sgrc"],
    ] as const) {
      if (item.label === label && items.length > 0) {
        return {
          ...item,
          children: [
            {
              label: `About ${label}`,
              to: item.to,
              desc: "Members, role and how to reach the committee",
            },
            ...buildChildren(items, prefix),
          ],
        };
      }
    }
    // Departments are managed in the admin panel — mirror them into the menu.
    if (item.label === "Departments" && departments.length > 0) {
      return {
        ...item,
        to: `/departments/${departments[0].slug}`,
        children: departments.map((d) => ({
          label: d.name,
          to: `/departments/${d.slug}`,
          desc: d.summary || `Department of ${d.name}`,
        })),
      };
    }
    // Activities are managed in the admin panel too. With none visible the
    // menu entry is dropped rather than left pointing at a missing page.
    if (item.label === "Activities" && activities) {
      if (activities.length === 0) return [];
      return {
        ...item,
        to: `/activities/${activities[0].slug}`,
        match: ["/activities/"],
        children: activityNavLinks(activities),
      };
    }
    return item;
  });

  function isItemActive(item: NavItem) {
    if (path === item.to) return true;
    if (item.match?.some((prefix) => path.startsWith(prefix))) return true;
    return navLinks(item).some((c) => c.to === path);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMobileExpanded(null);
    setActive(null);
  }, [path]);

  function handleMouseEnter(label: string) {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setActive(label);
  }

  function handleMouseLeave() {
    leaveTimer.current = setTimeout(() => setActive(null), 120);
  }

  function toggleMobileItem(label: string) {
    setMobileExpanded((v) => (v === label ? null : label));
  }

  return (
    <>
      {/* ── Banner: the college sign board, built in HTML rather than shown as a
          photo so the lettering stays sharp and readable at every width.
          Deliberately outside <header> so it scrolls away: a sticky element is
          bounded by its parent, so nesting the bar below inside it would stop
          the bar pinning. ── */}
      <div className="signboard-wall w-full">
        <div className="max-w-[1400px] mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-3 lg:py-4">
          <Link
            to="/"
            className="signboard block"
            aria-label="Government Thirumagal Mills College — home"
          >
            <div className="signboard-inner">
              <img
                src="/crest.webp"
                alt="Govt. Thirumagal Mills College crest"
                className="signboard-logo"
                width={410}
                height={514}
                decoding="async"
                fetchPriority="high"
              />
              <div className="signboard-text">
                <span className="signboard-title">Government Thirumagal Mills College</span>
                <span className="signboard-line signboard-line--place">
                  Gudiyattam, Vellore Dist – 632 602
                </span>
                <span className="signboard-line">
                  <span className="whitespace-nowrap">(NAAC Accredited B+ Grade College)</span>{" "}
                  <span className="whitespace-nowrap">Affiliated to Thiruvalluvar University</span>
                </span>
              </div>
              <img
                src="/tn-emblem.webp"
                alt="Government of Tamil Nadu emblem"
                className="signboard-logo"
                width={420}
                height={474}
                decoding="async"
                fetchPriority="high"
              />
            </div>
          </Link>
        </div>
      </div>

      {/* ── Sticky bar: contact details and navigation stay put on scroll. ── */}
      <header
        className={`sticky top-0 z-40 w-full transition-shadow duration-300 ${
          scrolled ? "shadow-elegant" : ""
        }`}
      >
        {/* ── Contact + actions strip, directly under the banner. One row at every
            width: on phones the number and e-mail collapse to icon buttons and
            Student Login moves into the menu, so nothing wraps. ── */}
        <div className="w-full bg-white border-b border-border/60">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[60px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 sm:gap-5 min-w-0 text-primary">
              <a
                href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}
                aria-label={`Call ${SITE.phone}`}
                className="flex items-center gap-2 text-[13px] sm:text-sm font-semibold hover:text-primary-glow transition-colors shrink-0"
              >
                <span className="grid place-items-center size-8 sm:size-auto rounded-full bg-gold/15 sm:bg-transparent">
                  <Phone className="size-4 text-gold-deep" />
                </span>
                <span className="hidden min-[360px]:inline">{SITE.phone}</span>
              </a>
              <a
                href={`mailto:${SITE.email}`}
                aria-label={`E-mail ${SITE.email}`}
                className="flex items-center gap-2 text-sm font-semibold hover:text-primary-glow transition-colors min-w-0"
              >
                <span className="grid place-items-center size-8 md:size-auto rounded-full bg-gold/15 md:bg-transparent shrink-0">
                  <Mail className="size-4 text-gold-deep" />
                </span>
                <span className="hidden md:inline truncate">{SITE.email}</span>
              </a>
              <span className="hidden xl:flex items-center gap-2 text-xs text-muted-foreground min-w-0">
                <MapPin className="size-4 text-gold-deep shrink-0" />
                <span className="truncate">{SITE.address}</span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/student/login"
                className="hidden sm:inline-flex items-center text-sm font-semibold px-5 py-2 rounded-full border-2 border-primary text-primary bg-white hover:bg-primary hover:text-white transition-colors whitespace-nowrap"
              >
                Student Login
              </a>
              <Link
                to="/admission"
                className="inline-flex items-center text-xs sm:text-sm font-bold px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gold text-primary-deep hover:brightness-105 transition whitespace-nowrap shadow-sm"
              >
                Apply Now
              </Link>
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className="xl:hidden shrink-0 size-9 sm:size-10 grid place-items-center rounded-full bg-primary text-white hover:bg-primary-glow transition-colors"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Desktop nav bar — single row ── */}
        <div className="bg-primary text-primary-foreground hidden xl:block w-full">
          {/* Same 1400px container as the contact strip and page content. */}
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            {/* `relative` so the full-width IQAC mega menu can anchor to the bar. */}
            <nav className="relative flex items-center justify-between flex-nowrap -mx-1.5 2xl:-mx-2">
              {dynamicNav.map((item, idx) => {
                const isActive = isItemActive(item);
                const isOpen = active === item.label;
                const hasMenu = Boolean(item.children || item.groups);

                return (
                  <div
                    key={item.label}
                    className={`${item.groups ? "" : "relative"} shrink-0`}
                    onMouseEnter={() => (hasMenu ? handleMouseEnter(item.label) : setActive(null))}
                    onMouseLeave={handleMouseLeave}
                  >
                    <Link
                      to={item.to}
                      title={item.title}
                      aria-haspopup={hasMenu ? "true" : undefined}
                      aria-expanded={hasMenu ? isOpen : undefined}
                      className={`flex items-center justify-center gap-0.5 px-1.5 2xl:px-2 py-3 text-[12px] 2xl:text-[13px] font-semibold transition-colors border-b-2 whitespace-nowrap ${
                        isActive
                          ? "border-gold text-gold"
                          : "border-transparent text-white/90 hover:text-gold hover:border-gold/50"
                      }`}
                    >
                      {item.label}
                      {hasMenu && (
                        <ChevronDown
                          className={`size-3 opacity-70 shrink-0 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                        />
                      )}
                    </Link>

                    <AnimatePresence>
                      {/* Grouped mega menu (IQAC) — spans the bar, centred */}
                      {item.groups && isOpen && (
                        <m.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.13 }}
                          className="absolute top-full inset-x-0 z-50 pt-1 px-2 pointer-events-none"
                        >
                          <div
                            onMouseEnter={() => {
                              if (leaveTimer.current) clearTimeout(leaveTimer.current);
                            }}
                            onMouseLeave={handleMouseLeave}
                            className="pointer-events-auto mx-auto max-w-[1080px] bg-white rounded-2xl shadow-elegant border border-border text-left max-h-[75vh] overflow-y-auto"
                          >
                            {item.title && (
                              <div className="flex items-center justify-between gap-4 px-6 py-2.5 border-b border-border bg-secondary/40 rounded-t-2xl">
                                <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">
                                  {item.title}
                                </span>
                                <Link
                                  to={item.to}
                                  className="text-xs font-semibold text-gold-deep hover:text-primary transition-colors"
                                >
                                  Go to {item.label} →
                                </Link>
                              </div>
                            )}
                            <div className="px-5 py-4">
                              <MegaMenu item={item} />
                            </div>
                          </div>
                        </m.div>
                      )}

                      {/* Simple dropdown */}
                      {item.children && isOpen && (
                        <m.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.13 }}
                          onMouseEnter={() => {
                            if (leaveTimer.current) clearTimeout(leaveTimer.current);
                          }}
                          onMouseLeave={handleMouseLeave}
                          className={`absolute top-full pt-1 z-50 ${idx >= dynamicNav.length - 3 ? "right-0" : "left-0"}`}
                        >
                          <div className="w-60 bg-white rounded-2xl shadow-elegant border border-border p-1.5 max-h-[70vh] overflow-y-auto text-left">
                            {item.children.map((c) => (
                              <MenuLink
                                key={c.to}
                                link={c}
                                className="block px-3 py-2 rounded-xl hover:bg-primary/5 transition-colors text-sm font-semibold text-primary"
                              />
                            ))}
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        <AnimatePresence>
          {mobileOpen && (
            <m.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="xl:hidden overflow-hidden bg-background border-t border-border w-full"
            >
              <div className="max-h-[78vh] overflow-y-auto divide-y divide-border/40">
                {dynamicNav.map((item) => {
                  const hasMenu = Boolean(item.children || item.groups);
                  const expanded = mobileExpanded === item.label;
                  const label = (
                    <span className="min-w-0 text-left">
                      <span
                        className={`block text-sm font-bold ${isItemActive(item) ? "text-gold-deep" : "text-primary"}`}
                      >
                        {item.label}
                      </span>
                      {item.title && (
                        <span className="block text-[11px] font-medium text-muted-foreground truncate">
                          {item.title}
                        </span>
                      )}
                    </span>
                  );
                  const linkClass =
                    "block py-2 px-2 text-sm text-muted-foreground hover:text-primary rounded-lg hover:bg-primary/5 transition-colors";

                  if (!hasMenu) {
                    return (
                      <Link key={item.label} to={item.to} className="flex items-center px-4 py-3">
                        {label}
                      </Link>
                    );
                  }

                  return (
                    <div key={item.label}>
                      <button
                        onClick={() => toggleMobileItem(item.label)}
                        aria-expanded={expanded}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3"
                      >
                        {label}
                        <ChevronDown
                          className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <m.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                            className="overflow-hidden bg-secondary/40"
                          >
                            {item.groups ? (
                              <div className="px-4 py-3 space-y-4">
                                {item.groups.map((g) => (
                                  <div key={g.label}>
                                    <Link
                                      to={g.to}
                                      className="flex items-center justify-between px-2 py-1.5 mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-deep border-b border-gold/30"
                                    >
                                      {g.label}
                                      <span className="text-[10px] font-semibold normal-case tracking-normal text-primary">
                                        View all →
                                      </span>
                                    </Link>
                                    <div
                                      className={g.cols === 2 ? "columns-2 gap-x-2" : "space-y-0.5"}
                                    >
                                      {g.items.map((c) => (
                                        <MenuLink
                                          key={c.to}
                                          link={c}
                                          className={`${linkClass} break-inside-avoid`}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="px-4 py-2 space-y-0.5">
                                {item.children?.map((c) => (
                                  <MenuLink key={c.to} link={c} className={linkClass} />
                                ))}
                              </div>
                            )}
                          </m.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                <div className="px-4 py-4 flex gap-3">
                  <a
                    href="/student/login"
                    className="flex-1 text-center py-2.5 rounded-full border border-border text-sm font-semibold text-foreground"
                  >
                    Student Login
                  </a>
                  <Link
                    to="/admission"
                    className="flex-1 text-center py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-bold"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
