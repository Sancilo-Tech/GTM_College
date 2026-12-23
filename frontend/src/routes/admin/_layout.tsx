import {
  createFileRoute,
  Outlet,
  redirect,
  Link,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { adminLogout } from "@/lib/admin-fns";
import { adminSessionEnded, forgetAdminSession, getAdminSessionFast } from "@/lib/admin-session";
import { AdminShellPending } from "@/components/site/PagePending";
import { NAV } from "@/lib/site-data";
import { Toaster } from "@/components/ui/sonner";
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Home,
  ImageIcon,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  Newspaper,
  Phone,
  Scale,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  UsersRound,
  X,
} from "lucide-react";

export const Route = createFileRoute("/admin/_layout")({
  beforeLoad: async ({ location }) => {
    // Instant when the session was confirmed in the last minute; see admin-session.ts.
    const session = await getAdminSessionFast();
    if (!session) {
      throw redirect({ to: "/admin/login", search: { redirect: location.href } });
    }
    return { session };
  },
  pendingComponent: AdminShellPending,
  component: AdminLayout,
});

type AdminLink = {
  to: string;
  label: string;
  /** Section of the page to jump to, for screens that serve two menus. */
  hash?: string;
};
type AdminGroup = {
  label: string;
  /** Full name shown under the short one (IQAC, NIRF, ICC, SGRC), as on the site menu. */
  title?: string;
  icon: ComponentType<{ className?: string }>;
  links: AdminLink[];
};

/**
 * The admin screens that sit under each entry of the website's main menu,
 * keyed by that entry's label in `NAV`. The sidebar is built from `NAV`, so it
 * always carries the same names in the same order as the public site.
 */
const ADMIN_PAGES: Record<string, Omit<AdminGroup, "label" | "title">> = {
  Home: {
    icon: Home,
    links: [
      { to: "/admin/images", hash: "hero", label: "Hero Slides & About Image" },
      { to: "/admin/principal", label: "Principal's Message" },
      { to: "/admin/testimonials", label: "Testimonials" },
      { to: "/admin/content", label: "Site Content" },
    ],
  },
  Academics: { icon: GraduationCap, links: [{ to: "/admin/faculty", label: "Faculty" }] },
  Courses: { icon: BookOpen, links: [{ to: "/admin/courses", label: "Courses" }] },
  Administration: {
    icon: Landmark,
    links: [{ to: "/admin/committees", label: "Governing Council" }],
  },
  Admissions: {
    icon: ClipboardList,
    links: [
      { to: "/admin/applications", label: "Applications" },
      { to: "/admin/students", label: "Students" },
    ],
  },
  Departments: { icon: Building2, links: [{ to: "/admin/departments", label: "Departments" }] },
  Campus: { icon: ImageIcon, links: [{ to: "/admin/images", hash: "gallery", label: "Gallery" }] },
  IQAC: { icon: ShieldCheck, links: [{ to: "/admin/iqac", label: "IQAC" }] },
  NIRF: { icon: BarChart3, links: [{ to: "/admin/nirf", label: "NIRF" }] },
  ICC: { icon: Scale, links: [{ to: "/admin/icc", label: "ICC" }] },
  SGRC: { icon: MessageSquareWarning, links: [{ to: "/admin/sgrc", label: "SGRC" }] },
  Activities: { icon: Trophy, links: [{ to: "/admin/activities", label: "Activities" }] },
  News: {
    icon: Newspaper,
    links: [
      { to: "/admin/news", label: "News" },
      { to: "/admin/announcements", label: "Announcements" },
      { to: "/admin/events", label: "Events" },
    ],
  },
  Alumni: {
    icon: UsersRound,
    links: [
      { to: "/admin/alumni", label: "Alumni Association" },
      { to: "/admin/alumni-registrations", label: "Alumni Registrations" },
    ],
  },
  Contact: {
    icon: Phone,
    links: [
      { to: "/admin/enquiries", label: "Enquiries" },
      { to: "/admin/feedback", label: "Feedback" },
    ],
  },
};

const MENU: AdminGroup[] = [
  ...NAV.flatMap((item) =>
    ADMIN_PAGES[item.label]
      ? [{ label: item.label, title: item.title, ...ADMIN_PAGES[item.label] }]
      : [],
  ),
  // Should the site menu ever rename an entry, its screens stay reachable here.
  ...Object.entries(ADMIN_PAGES)
    .filter(([label]) => !NAV.some((item) => item.label === label))
    .map(([label, group]) => ({ label, ...group })),
];

const DASHBOARD: AdminLink = { to: "/admin/dashboard", label: "Dashboard" };
const ADMIN_USERS: AdminLink = { to: "/admin/users", label: "Admin Users" };
const ALL_LINKS = [DASHBOARD, ...MENU.flatMap((g) => g.links), ADMIN_USERS];

/** A group whose only screen has its own name is a plain link, not a dropdown. */
const isDirect = (g: AdminGroup) => g.links.length === 1 && g.links[0].label === g.label;

const linkKey = (l: AdminLink) => (l.hash ? `${l.to}#${l.hash}` : l.to);

/** Every screen with the menu it sits under, for the "Find a screen" box. */
const SCREENS: { link: AdminLink; group: string; words: string }[] = [
  { link: DASHBOARD, group: "", words: "dashboard home overview" },
  ...MENU.flatMap((g) =>
    g.links.map((link) => ({
      link,
      group: isDirect(g) ? "" : g.label,
      words: `${link.label} ${g.label} ${g.title ?? ""}`.toLowerCase(),
    })),
  ),
  { link: ADMIN_USERS, group: "Admin", words: "admin users accounts passwords" },
];

/** The link for the current screen; a `#section` picks between links to one page. */
function findActive(pathname: string, hash: string) {
  const here = ALL_LINKS.filter((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));
  return here.find((l) => l.hash && l.hash === hash) ?? here[0] ?? null;
}

const rowBase =
  "w-full flex items-center gap-3 px-3 py-2.5 pointer-coarse:py-3 rounded-xl text-sm font-medium text-left transition-colors";
const rowIdle = "text-white/70 hover:text-white hover:bg-white/10";
const rowActive = "bg-gold/20 text-gold";

function AdminLayout() {
  const { session } = Route.useRouteContext();
  const router = useRouter();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  // Below `lg` the sidebar is a drawer — a fixed 256px rail left only ~120px of
  // usable width on a phone.
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const hash = useRouterState({ select: (r) => r.location.hash });
  const active = findActive(pathname, hash);
  const activeKey = active ? linkKey(active) : "";
  const activeGroup = MENU.find((g) => active && g.links.includes(active))?.label ?? "";
  const [expanded, setExpanded] = useState<string[]>(activeGroup ? [activeGroup] : []);

  // Close the drawer whenever the screen changes, and keep its menu open.
  useEffect(() => setSidebarOpen(false), [pathname, hash]);
  useEffect(() => {
    if (activeGroup)
      setExpanded((open) => (open.includes(activeGroup) ? open : [...open, activeGroup]));
  }, [activeGroup]);

  // The menu is taller than most screens: bring the current entry into view.
  // The router puts the menu's scroll position back once a screen has loaded,
  // so do it again then; and again when the entry's own group has just opened.
  const navRef = useRef<HTMLElement>(null);
  const activeShown = !activeGroup || expanded.includes(activeGroup);
  useEffect(() => {
    const reveal = () =>
      navRef.current?.querySelector("[data-current]")?.scrollIntoView({ block: "nearest" });
    reveal();
    return router.subscribe("onRendered", reveal);
  }, [router, activeKey, sidebarOpen, activeShown]);

  const currentProps = (l: AdminLink) =>
    activeKey === linkKey(l) ? ({ "data-current": "", "aria-current": "page" } as const) : {};

  const toggle = (label: string) =>
    setExpanded((open) =>
      open.includes(label) ? open.filter((l) => l !== label) : [...open, label],
    );

  // "Find a screen": type part of a name instead of hunting through the menu.
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const found = q ? SCREENS.filter((s) => s.words.includes(q)) : [];
  useEffect(() => setQuery(""), [pathname, hash]);
  // "/" jumps to the box from anywhere outside a form field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? "");
      if (e.key !== "/" || typing || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      setSidebarOpen(true);
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The guard lets a recently confirmed session through without a round trip;
  // each screen change still re-checks it here, in the background.
  useEffect(() => {
    let current = true;
    adminSessionEnded().then((ended) => {
      if (ended && current) {
        router.navigate({ to: "/admin/login", search: { redirect: router.state.location.href } });
      }
    });
    return () => {
      current = false;
    };
  }, [pathname, router]);

  // Fetch the other admin screens' code while idle, so opening one only waits for its data.
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
      return;
    const warm = () => {
      for (const route of Object.values(router.routesById)) {
        if (route.id.startsWith("/admin/_layout/")) void router.loadRouteChunk(route);
      }
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 1500);
    return () => clearTimeout(id);
  }, [router]);

  async function handleLogout() {
    await adminLogout();
    forgetAdminSession();
    router.navigate({ to: "/", replace: true });
  }

  const screenRow = (link: AdminLink, group: string) => (
    <Link
      key={linkKey(link)}
      to={link.to}
      hash={link.hash}
      {...currentProps(link)}
      className={`${rowBase} ${activeKey === linkKey(link) ? rowActive : rowIdle}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block">{link.label}</span>
        {group && <span className="block text-[11px] font-normal opacity-60">{group}</span>}
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Backdrop behind the drawer on small screens */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — drawer under lg, fixed rail from lg up */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-primary-deep text-primary-foreground flex flex-col transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-gold/20 grid place-items-center">
              <GraduationCap className="size-5 text-gold" />
            </div>
            <div>
              <div className="font-extrabold text-sm">GTM Admin</div>
              <div className="text-[10px] text-white/50 uppercase tracking-widest">
                Control Panel
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="ml-auto p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 lg:hidden"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/40" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
                if (e.key === "Enter" && found[0]) {
                  router.navigate({ to: found[0].link.to, hash: found[0].link.hash });
                }
              }}
              placeholder="Find a screen"
              aria-label="Find a screen"
              className="w-full rounded-xl bg-white/10 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-white/40 outline-none ring-gold/60 focus:bg-white/15 focus:ring-2 [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/20 px-1.5 text-[10px] font-semibold text-white/40 lg:block">
              /
            </kbd>
          </div>
        </div>

        {/* Scrolls on its own: the menu is taller than a phone screen. */}
        <nav
          ref={navRef}
          aria-label="Admin"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-1"
        >
          {q && (
            <>
              {found.map((s) => screenRow(s.link, s.group))}
              {found.length === 0 && (
                <p className="px-3 py-4 text-sm text-white/50">
                  No screen is called “{query.trim()}”. Try a menu name such as News or Faculty.
                </p>
              )}
            </>
          )}
          {!q && (
            <>
              <Link
                to={DASHBOARD.to}
                {...currentProps(DASHBOARD)}
                className={`${rowBase} ${activeKey === DASHBOARD.to ? rowActive : rowIdle}`}
              >
                <LayoutDashboard className="size-4 shrink-0" />
                {DASHBOARD.label}
              </Link>

              <div className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                Website menu
              </div>

              {MENU.map((group) => {
                const Icon = group.icon;
                const name = (
                  <span className="min-w-0 flex-1">
                    <span className="block">{group.label}</span>
                    {group.title && (
                      <span className="block text-[10px] font-normal leading-snug opacity-60">
                        {group.title}
                      </span>
                    )}
                  </span>
                );

                if (isDirect(group)) {
                  const link = group.links[0];
                  return (
                    <Link
                      key={group.label}
                      to={link.to}
                      hash={link.hash}
                      {...currentProps(link)}
                      className={`${rowBase} ${activeKey === linkKey(link) ? rowActive : rowIdle}`}
                    >
                      <Icon className="size-4 shrink-0" />
                      {name}
                    </Link>
                  );
                }

                const isOpen = expanded.includes(group.label);
                const holdsActive = group.label === activeGroup;
                const panelId = `admin-menu-${group.label.toLowerCase()}`;
                return (
                  <div key={group.label}>
                    <button
                      type="button"
                      onClick={() => toggle(group.label)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className={`${rowBase} ${holdsActive ? "text-white" : rowIdle}`}
                    >
                      <Icon className={`size-4 shrink-0 ${holdsActive ? "text-gold" : ""}`} />
                      {name}
                      <ChevronDown
                        className={`size-4 shrink-0 opacity-50 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="mt-1 ml-5 pl-3 border-l border-white/10 space-y-0.5"
                      >
                        {group.links.map((link) => (
                          <Link
                            key={linkKey(link)}
                            to={link.to}
                            hash={link.hash}
                            {...currentProps(link)}
                            className={`block px-3 py-2 pointer-coarse:py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                              activeKey === linkKey(link) ? rowActive : rowIdle
                            }`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="px-3 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                Admin
              </div>
              <Link
                to={ADMIN_USERS.to}
                {...currentProps(ADMIN_USERS)}
                className={`${rowBase} ${activeKey === ADMIN_USERS.to ? rowActive : rowIdle}`}
              >
                <Users className="size-4 shrink-0" />
                {ADMIN_USERS.label}
              </Link>
            </>
          )}
        </nav>

        <div className="p-3 border-t border-white/10 shrink-0">
          <div className="px-3 py-1.5 text-xs text-white/40 truncate">{session?.email}</div>
          <Link to="/" className={`${rowBase} ${rowIdle}`}>
            <ExternalLink className="size-4 shrink-0" /> View website
          </Link>
          <button
            onClick={handleLogout}
            className={`${rowBase} text-white/70 hover:text-red-400 hover:bg-red-400/10`}
          >
            <LogOut className="size-4 shrink-0" /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar — only under lg, where the sidebar is a drawer */}
        <div className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-3 py-2 bg-primary-deep text-primary-foreground">
          <button
            onClick={() => setSidebarOpen(true)}
            className="size-11 shrink-0 grid place-items-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[11px] text-white/55">
              {activeGroup && activeGroup !== active?.label ? activeGroup : "GTM Admin"}
            </div>
            <div className="truncate text-sm font-extrabold">{active?.label ?? "Admin"}</div>
          </div>
          <Link
            to="/"
            aria-label="View website"
            className="size-11 shrink-0 grid place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="size-5" />
          </Link>
        </div>

        <main className="admin-main flex-1 min-w-0 overflow-auto">
          <Outlet />
        </main>
        <Toaster position="top-right" richColors closeButton />
      </div>
    </div>
  );
}
