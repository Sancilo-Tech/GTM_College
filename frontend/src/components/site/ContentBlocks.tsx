import { m } from "framer-motion";
import { Reveal } from "@/components/site/PageShell";
import { RichText } from "@/components/site/RichText";
import { getIcon } from "@/lib/icons";
import type { ContentBlock } from "@/lib/content-blocks";

/** False for a block an admin has added but not filled in yet — those are not shown. */
export function hasContent(block: ContentBlock) {
  if (block.kind === "text") return !!(block.body.trim() || block.quote?.trim());
  return block.items.length > 0 || !!block.intro?.trim();
}

/**
 * One admin-built page section. `compact` is the narrow-column variant used in
 * page sidebars: tighter padding, smaller type, no justified text.
 */
export function BlockCard({ block, compact = false }: { block: ContentBlock; compact?: boolean }) {
  const Icon = getIcon(block.icon);
  const prose = compact
    ? "text-[13px] text-foreground/85 leading-relaxed"
    : "text-sm text-foreground/95 leading-relaxed text-justify";
  const intro = "intro" in block && block.intro && (
    <p className={prose}>
      <RichText text={block.intro} />
    </p>
  );

  return (
    <div
      className={`group h-full border border-border bg-card rounded-2xl shadow-sm hover:shadow-elegant transition-shadow ${
        compact ? "p-5 space-y-3" : "p-6 md:p-8 space-y-4"
      }`}
    >
      <div className="flex items-center gap-3 text-primary border-b border-border pb-3">
        <span
          className={`rounded-xl bg-gold/10 grid place-items-center shrink-0 group-hover:bg-gold/20 transition-colors ${
            compact ? "size-8" : "size-9"
          }`}
        >
          <Icon className={`${compact ? "size-4" : "size-4.5"} text-gold-deep`} />
        </span>
        <h2 className={`font-bold leading-tight ${compact ? "text-sm" : "text-lg"}`}>
          {block.heading}
        </h2>
      </div>

      {block.kind === "text" && (
        <>
          {block.quote && (
            <p className="text-sm italic text-muted-foreground font-medium bg-muted/40 p-3 rounded-xl border border-dashed text-center">
              {block.quote}
            </p>
          )}
          <div className={`${prose} space-y-3`}>
            {block.body
              .split(/\n{2,}/)
              .filter((para) => para.trim())
              .map((para, i) => (
                <p key={i}>
                  <RichText text={para} />
                </p>
              ))}
          </div>
        </>
      )}

      {block.kind === "list" && (
        <>
          {intro}
          <ul
            className={`grid text-foreground/90 ${compact ? "gap-2 text-[13px]" : "gap-3 text-sm"} ${
              block.twoCol ? (compact ? "grid-cols-2" : "md:grid-cols-2") : ""
            }`}
          >
            {block.items.map((item, i) => (
              <m.li
                key={i}
                initial={{ opacity: 0, x: -6 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.35 }}
                className={`flex items-start gap-2.5 bg-muted/20 rounded-xl border border-border/40 hover:border-gold/40 transition-colors ${
                  compact ? "p-2.5" : "p-3"
                }`}
              >
                <span className="text-gold-deep font-bold mt-0.5 leading-none">•</span>
                <span>
                  <RichText text={item} />
                </span>
              </m.li>
            ))}
          </ul>
        </>
      )}

      {block.kind === "cards" && (
        <>
          {intro}
          <div
            className={`grid text-foreground/90 ${compact ? "gap-2 text-[13px]" : "gap-3 text-sm"}`}
          >
            {block.items.map((item, i) => (
              <m.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.05, 0.3), duration: 0.4 }}
                className={`flex gap-3 bg-muted/10 rounded-xl border border-border/50 hover:bg-muted/20 transition-colors ${
                  compact ? "p-3" : "p-3.5"
                }`}
              >
                <span className="mt-1.5 size-1.5 rounded-full bg-gold-deep shrink-0" />
                <p>
                  {item.title && <strong className="text-primary">{item.title}: </strong>}
                  <RichText text={item.text} />
                </p>
              </m.div>
            ))}
          </div>
        </>
      )}

      {block.kind === "facts" && (
        <>
          {intro}
          <dl className={`divide-y divide-border/60 ${compact ? "text-[13px]" : "text-sm"}`}>
            {block.items.map((fact, i) => (
              <div
                key={i}
                className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <dt className="text-muted-foreground">{fact.label}</dt>
                <dd className="font-bold text-primary text-right">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      {block.kind === "people" && (
        <>
          {intro}
          <ul className="divide-y divide-border/60">
            {block.items.map((person, i) => (
              <li key={i} className="py-3 first:pt-0 last:pb-0">
                {person.position && (
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-gold-deep mb-0.5">
                    {person.position}
                  </span>
                )}
                <span className="block text-sm font-bold text-primary">{person.name}</span>
                {person.role && (
                  <span className="block text-xs text-muted-foreground mt-0.5">{person.role}</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Groups consecutive `half` blocks into two-column rows. */
export function BlockGrid({ blocks }: { blocks: ContentBlock[] }) {
  const rows: ContentBlock[][] = [];
  for (const block of blocks.filter(hasContent)) {
    const last = rows[rows.length - 1];
    if (block.half && last?.length === 1 && last[0].half) last.push(block);
    else rows.push([block]);
  }
  return (
    <div className="space-y-6">
      {rows.map((row, i) => (
        <Reveal key={i} delay={Math.min(i * 0.05, 0.25)}>
          <div className={row.length === 2 ? "grid md:grid-cols-2 gap-6" : ""}>
            {row.map((block, j) => (
              <BlockCard key={j} block={block} />
            ))}
          </div>
        </Reveal>
      ))}
    </div>
  );
}
