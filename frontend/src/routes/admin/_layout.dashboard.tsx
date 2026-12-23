import { createFileRoute, Link } from "@tanstack/react-router";
import { getAllNews } from "@/lib/content-fns";
import { getAllEvents } from "@/lib/content-fns";
import { getAllAnnouncements } from "@/lib/content-fns";
import { listUsers } from "@/lib/admin-fns";
import { getApplicationStats } from "@/lib/student-fns";
import {
  Newspaper,
  Calendar,
  Megaphone,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  ImageIcon,
  Trophy,
  Building2,
} from "lucide-react";

export const Route = createFileRoute("/admin/_layout/dashboard")({
  loader: async () => {
    const [news, events, announcements, users, appStats] = await Promise.all([
      getAllNews(),
      getAllEvents(),
      getAllAnnouncements(),
      listUsers(),
      getApplicationStats(),
    ]);
    return { news, events, announcements, users, appStats };
  },
  component: Dashboard,
});

function Dashboard() {
  const { news, events, announcements, users, appStats } = Route.useLoaderData();

  // Each figure opens the screen where that content is managed.
  const stats = [
    {
      label: "News Articles",
      value: news.length,
      icon: Newspaper,
      color: "text-blue-600",
      to: "/admin/news",
    },
    {
      label: "Events",
      value: events.length,
      icon: Calendar,
      color: "text-green-600",
      to: "/admin/events",
    },
    {
      label: "Announcements",
      value: announcements.length,
      icon: Megaphone,
      color: "text-yellow-600",
      to: "/admin/announcements",
    },
    {
      label: "Admin Users",
      value: users.length,
      icon: Users,
      color: "text-purple-600",
      to: "/admin/users",
    },
  ] as const;

  const appCards = [
    {
      label: "Total Applications",
      value: appStats.total,
      icon: FileText,
      color: "text-foreground",
      bg: "bg-secondary",
    },
    {
      label: "Pending",
      value: appStats.pending,
      icon: Clock,
      color: "text-yellow-700",
      bg: "bg-yellow-50",
    },
    {
      label: "Under Review",
      value: appStats.underReview,
      icon: FileText,
      color: "text-blue-700",
      bg: "bg-blue-50",
    },
    {
      label: "Accepted",
      value: appStats.accepted,
      icon: CheckCircle2,
      color: "text-green-700",
      bg: "bg-green-50",
    },
    {
      label: "Rejected",
      value: appStats.rejected,
      icon: XCircle,
      color: "text-red-700",
      bg: "bg-red-50",
    },
    {
      label: "Waitlisted",
      value: appStats.waitlisted,
      icon: Clock,
      color: "text-purple-700",
      bg: "bg-purple-50",
    },
  ];

  // The screens opened most often, one tap away.
  const shortcuts = [
    {
      label: "Applications",
      hint: "Review admissions",
      icon: ClipboardList,
      to: "/admin/applications",
    },
    { label: "News", hint: "Post or edit", icon: Newspaper, to: "/admin/news" },
    { label: "Events", hint: "Add an event", icon: Calendar, to: "/admin/events" },
    { label: "Faculty", hint: "Profiles and bio-data", icon: GraduationCap, to: "/admin/faculty" },
    { label: "Departments", hint: "Pages and staff", icon: Building2, to: "/admin/departments" },
    { label: "Activities", hint: "NCC, NSS, Sports…", icon: Trophy, to: "/admin/activities" },
    { label: "Site Images", hint: "Slides and gallery", icon: ImageIcon, to: "/admin/images" },
    {
      label: "Announcements",
      hint: "Scrolling ticker",
      icon: Megaphone,
      to: "/admin/announcements",
    },
  ] as const;

  const cardLink =
    "group block rounded-2xl border border-border bg-card shadow-card transition-colors hover:border-primary/40 focus-visible:border-primary/40";

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl font-extrabold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your college site content</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, to }) => (
          <Link key={label} to={to} className={`${cardLink} p-4 sm:p-6`}>
            <div className="flex items-center justify-between mb-3">
              <Icon className={`size-5 ${color}`} />
              <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </div>
            <div className="text-3xl font-extrabold text-foreground">{value}</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{label}</div>
          </Link>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="font-bold text-foreground mb-4">Go to</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {shortcuts.map(({ label, hint, icon: Icon, to }) => (
            <Link
              key={label}
              to={to}
              className={`${cardLink} flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/5 text-primary">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 max-w-full">
                <span className="block truncate text-sm font-bold text-foreground">{label}</span>
                <span className="block truncate text-xs text-muted-foreground">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Application Stats */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-bold text-foreground">Admission Applications</h2>
          <Link
            to="/admin/applications"
            className="-my-2 inline-flex shrink-0 items-center gap-1 py-2 text-sm font-semibold text-primary hover:underline"
          >
            Open applications <ChevronRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {appCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-3 sm:p-4 text-center`}>
              <Icon className={`size-4 ${color} mx-auto mb-1`} />
              <div className={`text-2xl font-extrabold ${color}`}>{value}</div>
              <div className="text-xs text-muted-foreground font-medium mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="min-w-0 bg-card rounded-2xl border border-border p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-bold text-foreground">Recent News</h2>
            <Link
              to="/admin/news"
              className="-my-2 py-2 pl-3 text-sm font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {news
              .slice(0, 5)
              .map(
                (n: {
                  id: string;
                  title: string;
                  published: boolean;
                  date: string;
                  category: string;
                }) => (
                  <div key={n.id} className="flex items-start gap-3 text-sm">
                    <span
                      className={`mt-1.5 size-2 rounded-full shrink-0 ${n.published ? "bg-green-500" : "bg-gray-300"}`}
                      title={n.published ? "Published" : "Draft"}
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-foreground truncate">{n.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {n.date} · {n.category}
                      </div>
                    </div>
                  </div>
                ),
              )}
            {news.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No news yet. Post the first article from the News screen.
              </p>
            )}
          </div>
        </div>

        <div className="min-w-0 bg-card rounded-2xl border border-border p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-bold text-foreground">Upcoming Events</h2>
            <Link
              to="/admin/events"
              className="-my-2 py-2 pl-3 text-sm font-semibold text-primary hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {events
              .slice(0, 5)
              .map(
                (e: { id: string; day: string; month: string; title: string; venue: string }) => (
                  <div key={e.id} className="flex items-start gap-3 text-sm">
                    <div className="shrink-0 size-10 rounded-xl bg-primary/5 grid place-items-center text-center">
                      <div className="text-xs font-extrabold text-primary leading-none">
                        {e.day}
                      </div>
                      <div className="text-[9px] text-gold-deep font-bold">{e.month}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-foreground truncate">{e.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{e.venue}</div>
                    </div>
                  </div>
                ),
              )}
            {events.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No events yet. Add one from the Events screen.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
