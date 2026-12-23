import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import type { BlockKind, ContentBlock } from "@/lib/content-blocks";
import { ICON_NAMES } from "@/lib/icons";

export const fieldCls =
  "w-full px-3.5 py-2.5 rounded-xl bg-secondary text-sm focus:outline-none focus:ring-2 focus:ring-gold";
export const labelCls =
  "text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

/** Moves an item within a list; returns a new array. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const KIND_LABEL: Record<BlockKind, string> = {
  text: "Text section",
  list: "Bullet list",
  cards: "Highlight cards",
  facts: "Facts table",
  people: "People list",
};

const NEW_BLOCK: Record<BlockKind, () => ContentBlock> = {
  text: () => ({ kind: "text", heading: "New section", body: "" }),
  list: () => ({ kind: "list", heading: "New list", items: [] }),
  cards: () => ({ kind: "cards", heading: "New highlights", items: [] }),
  facts: () => ({ kind: "facts", heading: "Quick facts", items: [{ label: "", value: "" }] }),
  people: () => ({
    kind: "people",
    heading: "Members",
    items: [{ name: "", role: "", position: "" }],
  }),
};

const ALL_KINDS = Object.keys(KIND_LABEL) as BlockKind[];

/** Drops the blank rows an admin left behind, so they don't render as empty lines. */
export function tidyBlocks<B extends ContentBlock>(blocks: B[]): B[] {
  return blocks.map((block) => {
    switch (block.kind) {
      case "list":
        return { ...block, items: block.items.map((v) => v.trim()).filter(Boolean) };
      case "cards":
        return { ...block, items: block.items.filter((c) => c.title.trim() || c.text.trim()) };
      case "facts":
        return { ...block, items: block.items.filter((f) => f.label.trim() || f.value.trim()) };
      case "people":
        return { ...block, items: block.items.filter((p) => p.name.trim()) };
      default:
        return block;
    }
  });
}

const rowBtn = "p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30";
const removeBtn = "p-2.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500";

/** ↑ ↓ 🗑 for one row of a facts table or people list. */
function RowActions({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        className={rowBtn}
        title="Move up"
      >
        <ArrowUp className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        className={rowBtn}
        title="Move down"
      >
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500"
        title="Remove row"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

export function BlockEditor<B extends ContentBlock>({
  block,
  index,
  total,
  onChange,
  onRemove,
  onMove,
  allowHalf = true,
}: {
  block: B;
  index: number;
  total: number;
  onChange: (b: B) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  /** Side-by-side pairing only makes sense in a wide column. */
  allowHalf?: boolean;
}) {
  const set = (patch: Partial<ContentBlock>) => onChange({ ...block, ...patch } as B);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <GripVertical className="size-4 text-muted-foreground" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-gold-deep">
          {KIND_LABEL[block.kind]}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30"
            title="Move up"
          >
            <ArrowUp className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30"
            title="Move down"
          >
            <ArrowDown className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500"
            title="Remove block"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      <div
        className={`grid gap-3 items-end ${allowHalf ? "sm:grid-cols-[1fr_170px_auto]" : "sm:grid-cols-[1fr_170px]"}`}
      >
        <div>
          <label className={labelCls}>Heading</label>
          <input
            value={block.heading}
            onChange={(e) => set({ heading: e.target.value })}
            className={fieldCls}
          />
        </div>
        <div>
          <label className={labelCls}>Icon</label>
          <select
            value={block.icon ?? ""}
            onChange={(e) => set({ icon: e.target.value })}
            className={fieldCls}
          >
            <option value="">Default</option>
            {ICON_NAMES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        {allowHalf && (
          <label className="flex items-center gap-2 pb-2.5 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={!!block.half}
              onChange={(e) => set({ half: e.target.checked })}
              className="size-4 rounded"
            />
            <span className="text-xs font-semibold">Half width</span>
          </label>
        )}
      </div>

      {block.kind === "text" && (
        <>
          <div>
            <label className={labelCls}>Quote (optional)</label>
            <input
              value={block.quote ?? ""}
              onChange={(e) => set({ quote: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>
              Body — blank line starts a new paragraph, **bold** and *italic* supported
            </label>
            <textarea
              rows={8}
              value={block.body}
              onChange={(e) => set({ body: e.target.value })}
              className={`${fieldCls} resize-y`}
            />
          </div>
        </>
      )}

      {block.kind !== "text" && (
        <div>
          <label className={labelCls}>Intro (optional)</label>
          <textarea
            rows={2}
            value={block.intro ?? ""}
            onChange={(e) => set({ intro: e.target.value })}
            className={`${fieldCls} resize-y`}
          />
        </div>
      )}

      {block.kind === "list" && (
        <>
          <div>
            <label className={labelCls}>Bullet points — one per line</label>
            <textarea
              rows={6}
              value={block.items.join("\n")}
              onChange={(e) => set({ items: e.target.value.split("\n") })}
              onBlur={(e) =>
                set({
                  items: e.target.value
                    .split("\n")
                    .map((v) => v.trim())
                    .filter(Boolean),
                })
              }
              className={`${fieldCls} resize-y`}
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!block.twoCol}
              onChange={(e) => set({ twoCol: e.target.checked })}
              className="size-4 rounded"
            />
            <span className="text-xs font-semibold">Show bullets in two columns</span>
          </label>
        </>
      )}

      {block.kind === "cards" && (
        <div className="space-y-2">
          <label className={labelCls}>Cards</label>
          {block.items.map((item, i) => (
            <div key={i} className="grid sm:grid-cols-[200px_1fr_auto] gap-2 items-start">
              <input
                value={item.title}
                placeholder="Card title"
                onChange={(e) =>
                  set({
                    items: block.items.map((c, j) =>
                      j === i ? { ...c, title: e.target.value } : c,
                    ),
                  })
                }
                className={fieldCls}
              />
              <textarea
                rows={2}
                value={item.text}
                placeholder="Card text"
                onChange={(e) =>
                  set({
                    items: block.items.map((c, j) =>
                      j === i ? { ...c, text: e.target.value } : c,
                    ),
                  })
                }
                className={`${fieldCls} resize-y`}
              />
              <button
                aria-label="Remove item"
                title="Remove item"
                type="button"
                onClick={() => set({ items: block.items.filter((_, j) => j !== i) })}
                className={removeBtn}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ items: [...block.items, { title: "", text: "" }] })}
            className="text-xs font-bold text-primary hover:underline"
          >
            + Add card
          </button>
        </div>
      )}

      {block.kind === "facts" && (
        <div className="space-y-2">
          <label className={labelCls}>Rows — a label on the left, its value on the right</label>
          {block.items.map((item, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
              <input
                value={item.label}
                placeholder="Label — e.g. Students on roll"
                onChange={(e) =>
                  set({
                    items: block.items.map((f, j) =>
                      j === i ? { ...f, label: e.target.value } : f,
                    ),
                  })
                }
                className={fieldCls}
              />
              <input
                value={item.value}
                placeholder="Value — e.g. Around 867"
                onChange={(e) =>
                  set({
                    items: block.items.map((f, j) =>
                      j === i ? { ...f, value: e.target.value } : f,
                    ),
                  })
                }
                className={fieldCls}
              />
              <RowActions
                index={i}
                total={block.items.length}
                onMove={(dir) => set({ items: moveItem(block.items, i, i + dir) })}
                onRemove={() => set({ items: block.items.filter((_, j) => j !== i) })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ items: [...block.items, { label: "", value: "" }] })}
            className="text-xs font-bold text-primary hover:underline"
          >
            + Add row
          </button>
        </div>
      )}

      {block.kind === "people" && (
        <div className="space-y-2">
          <label className={labelCls}>People — post is optional, e.g. Convener or Unit I</label>
          {block.items.map((item, i) => (
            <div key={i} className="grid sm:grid-cols-[1fr_1.3fr_0.8fr_auto] gap-2 items-center">
              <input
                value={item.name}
                placeholder="Name"
                onChange={(e) =>
                  set({
                    items: block.items.map((p, j) =>
                      j === i ? { ...p, name: e.target.value } : p,
                    ),
                  })
                }
                className={fieldCls}
              />
              <input
                value={item.role}
                placeholder="Designation"
                onChange={(e) =>
                  set({
                    items: block.items.map((p, j) =>
                      j === i ? { ...p, role: e.target.value } : p,
                    ),
                  })
                }
                className={fieldCls}
              />
              <input
                value={item.position ?? ""}
                placeholder="Post"
                onChange={(e) =>
                  set({
                    items: block.items.map((p, j) =>
                      j === i ? { ...p, position: e.target.value } : p,
                    ),
                  })
                }
                className={fieldCls}
              />
              <RowActions
                index={i}
                total={block.items.length}
                onMove={(dir) => set({ items: moveItem(block.items, i, i + dir) })}
                onRemove={() => set({ items: block.items.filter((_, j) => j !== i) })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ items: [...block.items, { name: "", role: "", position: "" }] })}
            className="text-xs font-bold text-primary hover:underline"
          >
            + Add person
          </button>
        </div>
      )}
    </div>
  );
}

/** An ordered list of blocks with the buttons to add more. */
export function BlocksEditor<B extends ContentBlock>({
  blocks,
  onChange,
  kinds = ALL_KINDS as B["kind"][],
  allowHalf = true,
  empty,
}: {
  blocks: B[];
  onChange: (blocks: B[]) => void;
  /** Which kinds this page may add, in button order. */
  kinds?: readonly B["kind"][];
  allowHalf?: boolean;
  /** Shown above the add buttons while there are no blocks. */
  empty?: string;
}) {
  return (
    <div className="space-y-4">
      {blocks.length === 0 && empty && (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      )}
      {blocks.map((block, i) => (
        <BlockEditor
          key={i}
          block={block}
          index={i}
          total={blocks.length}
          allowHalf={allowHalf}
          onChange={(b) => onChange(blocks.map((x, j) => (j === i ? b : x)))}
          onRemove={() => onChange(blocks.filter((_, j) => j !== i))}
          onMove={(dir) => onChange(moveItem(blocks, i, i + dir))}
        />
      ))}
      <div className="flex flex-wrap gap-2">
        {kinds.map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => onChange([...blocks, NEW_BLOCK[kind]() as B])}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-sm font-bold hover:bg-secondary/70"
          >
            <Plus className="size-4" /> {KIND_LABEL[kind]}
          </button>
        ))}
      </div>
    </div>
  );
}
