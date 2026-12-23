import { m, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <section className="relative bg-gradient-hero text-primary-foreground overflow-hidden w-full">
      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_20%,oklch(0.78_0.13_85/.5),transparent_50%)]" />
      <div className="absolute -top-32 -right-32 size-[500px] bg-gold/10 rounded-full blur-[120px]" />
      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
        {eyebrow && (
          <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold mb-4">
            {eyebrow}
          </m.div>
        )}
        <m.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="text-[2rem] leading-[1.1] sm:text-5xl md:text-6xl font-extrabold tracking-tight text-balance max-w-3xl">
          {title}
        </m.h1>
        {subtitle && (
          <m.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-4 sm:mt-6 text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
            {subtitle}
          </m.p>
        )}
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  // Pages pass a plain `pt-*` / `pb-*` (e.g. `pb-0`) to tighten the gap between
  // two sections. A plain utility can't beat a responsive one like `md:py-24`
  // (media-query rules win), so the default padding is only applied on the
  // side the caller hasn't overridden, and the override holds at every width.
  const tokens = className.split(/\s+/).filter(Boolean);
  const topOverride = tokens.find((t) => /^pt-/.test(t));
  const bottomOverride = tokens.find((t) => /^pb-/.test(t));
  const top = topOverride ?? "pt-14 md:pt-20 lg:pt-24";
  const bottom = bottomOverride ?? "pb-14 md:pb-20 lg:pb-24";
  const rest = tokens.filter((t) => t !== topOverride && t !== bottomOverride).join(" ");
  return <section className={`w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 ${top} ${bottom} ${rest}`}>{children}</section>;
}

export function SectionHeader({
  eyebrow,
  title,
  desc,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  /** Smaller title for narrow columns, so side-by-side headers line up. */
  compact?: boolean;
}) {
  return (
    <div className="max-w-3xl mb-8 md:mb-12">
      {eyebrow && <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold-deep mb-3">{eyebrow}</div>}
      <h2
        className={`${compact ? "text-2xl md:text-3xl xl:text-4xl" : "text-3xl md:text-4xl lg:text-5xl"} font-extrabold text-primary tracking-tight text-balance leading-[1.1]`}
      >
        {title}
      </h2>
      {desc && <p className="mt-4 text-muted-foreground text-base md:text-lg leading-relaxed">{desc}</p>}
    </div>
  );
}

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  // Visitors who ask for reduced motion get the content immediately.
  const reduced = useReducedMotion();
  if (reduced) return <div>{children}</div>;
  return (
    // Content settles in as soon as its top edge enters the screen, quickly, so
    // nobody scrolling at normal speed is left looking at an empty band. A long
    // list never makes its last cards wait more than a moment.
    <m.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -24px 0px" }}
      transition={{ duration: 0.4, delay: Math.min(delay, 0.2), ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
  );
}