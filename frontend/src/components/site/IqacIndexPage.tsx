import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHero, Section, Reveal } from "@/components/site/PageShell";
import { IQAC_PAGES, useIqacGroups } from "@/lib/iqac-menu";
import type { IqacGroupLabel } from "@/lib/iqac-menu";
import type { NavGroup, NavLink } from "@/lib/site-data";

/** Reports read best in families — "NCC Report 1" → "NCC". */
function byFamily(items: NavLink[]) {
  const families = new Map<string, NavLink[]>();
  for (const item of items) {
    const key =
      item.label.split(/\s+/)[0].toUpperCase() === "PLACEMENT"
        ? "Placement"
        : item.label.split(/\s+/)[0];
    families.set(key, [...(families.get(key) ?? []), item]);
  }
  return [...families.entries()];
}

function DocCard({ item, icon: Icon }: { item: NavLink; icon: LucideIcon }) {
  return (
    <Link
      to={item.to}
      className="group h-full flex items-start gap-4 p-5 rounded-2xl border border-border bg-card hover:shadow-elegant hover:border-gold/40 transition-all"
    >
      <span className="grid place-items-center size-11 rounded-xl bg-primary/5 text-primary group-hover:bg-gold/15 group-hover:text-gold-deep transition-colors shrink-0">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-primary leading-snug">{item.label}</span>
        {item.desc && (
          <span className="block text-sm text-muted-foreground mt-1 leading-relaxed line-clamp-2">
            {item.desc}
          </span>
        )}
      </span>
      <ArrowUpRight className="size-4 mt-1 text-muted-foreground group-hover:text-gold-deep group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all shrink-0" />
    </Link>
  );
}

function DocGrid({ items, icon, dense }: { items: NavLink[]; icon: LucideIcon; dense?: boolean }) {
  return (
    <div className={`grid sm:grid-cols-2 gap-4 ${dense ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((item, i) => (
        <Reveal key={item.to} delay={Math.min(i, 9) * 0.03}>
          <DocCard item={item} icon={icon} />
        </Reveal>
      ))}
    </div>
  );
}

function GroupCard({ group }: { group: NavGroup }) {
  const meta = IQAC_PAGES[group.label as IqacGroupLabel];
  const Icon = meta.icon;
  return (
    <Link
      to={group.to}
      className="group h-full flex flex-col p-6 rounded-2xl bg-primary text-primary-foreground hover:bg-primary-deep shadow-elegant transition-colors"
    >
      <span className="flex items-center justify-between">
        <span className="grid place-items-center size-11 rounded-xl bg-white/10 text-gold">
          <Icon className="size-5" />
        </span>
        <span className="text-xs font-semibold text-white/60 tabular-nums">
          {group.items.length} {meta.noun}
          {group.items.length === 1 ? "" : "s"}
        </span>
      </span>
      <span className="mt-5 text-lg font-bold">
        {group.label === "IQAC" ? "IQAC Home" : meta.title}
      </span>
      <span className="mt-1 text-sm text-white/70 leading-relaxed">{meta.blurb}</span>
      <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-bold text-gold">
        View all <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
      </span>
    </Link>
  );
}

/** Landing page for one block of the IQAC menu: /iqac, /aqar, /compliance, /reports. */
export function IqacIndexPage({ group }: { group: IqacGroupLabel }) {
  const { groups, ready } = useIqacGroups();
  const current = groups.find((g) => g.label === group);
  const others = groups.filter((g) => g.label !== group);
  const meta = IQAC_PAGES[group];
  const items = current?.items ?? [];

  return (
    <>
      <PageHero eyebrow={meta.eyebrow} title={meta.title} subtitle={meta.subtitle} />

      <Section>
        {group !== "IQAC" && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6"
          >
            <Link
              to="/iqac"
              className="font-semibold text-primary hover:text-gold-deep transition-colors"
            >
              IQAC
            </Link>
            <ChevronRight className="size-3.5" />
            <span>{group}</span>
          </nav>
        )}

        <div className="flex flex-wrap items-end justify-between gap-2 mb-6 md:mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-primary">
            {meta.listTitle}
          </h2>
          {ready && (
            <span className="text-sm text-muted-foreground">
              {items.length} {meta.noun}
              {items.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {!ready ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-[88px] rounded-2xl border border-border bg-muted/40 animate-pulse"
              />
            ))}
          </div>
        ) : group === "Reports" ? (
          <div className="space-y-10">
            {byFamily(items).map(([family, list]) => (
              <div key={family}>
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-deep mb-3 pb-2 border-b border-gold/30">
                  {family}{" "}
                  <span className="text-muted-foreground font-semibold tracking-normal normal-case">
                    · {list.length}
                  </span>
                </h3>
                <DocGrid items={list} icon={meta.icon} dense />
              </div>
            ))}
          </div>
        ) : (
          <DocGrid items={items} icon={meta.icon} />
        )}
      </Section>

      <Section className="pt-0">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-primary mb-6">
          {group === "IQAC" ? "Quality records" : "More from IQAC"}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {others.map((g) => (
            <Reveal key={g.label}>
              <GroupCard group={g} />
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
