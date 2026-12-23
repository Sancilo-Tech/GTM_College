import { useState } from "react";
import type { ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FileText, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PdfListEditor } from "@/components/admin/PdfListEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { deleteDynamicSection, getAllDynamicSections, saveDynamicSection } from "@/lib/content-fns";
import type { DynamicSection, PdfEntry } from "@/lib/content-fns";

const EMPTY: Omit<DynamicSection, "id"> = {
  group: "iqac",
  slug: "",
  title: "",
  subtitle: "",
  content: "",
  pdfUrl: "",
  pdfs: [],
  order: 0,
  active: true,
};

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ── Section Form ──────────────────────────────────────────────────────────────
function SectionForm({
  initial,
  group,
  onSave,
  onCancel,
  saving,
}: {
  initial: Omit<DynamicSection, "id"> & { id?: string };
  group: string;
  onSave: (d: Omit<DynamicSection, "id"> & { id?: string }) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [d, setD] = useState({ ...initial, group, pdfs: initial.pdfs ?? [] });
  const set = (k: string, v: unknown) => setD((p) => ({ ...p, [k]: v }));

  return (
    <Card className="border-primary/30">
      <CardContent className="pt-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Menu Label (Title) *</Label>
            <Input
              value={d.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!d.id) set("slug", slugify(e.target.value));
              }}
              placeholder="e.g. IQAC Team"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">URL Slug *</Label>
            <Input
              value={d.slug}
              onChange={(e) => set("slug", slugify(e.target.value))}
              placeholder="e.g. team"
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Page Subtitle</Label>
          <Input
            value={d.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
            placeholder="Brief description shown under the title"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Page Content</Label>
          <Textarea
            value={d.content}
            onChange={(e) => set("content", e.target.value)}
            rows={4}
            placeholder="Main content / description for this page..."
          />
        </div>

        <PdfListEditor pdfs={d.pdfs} onChange={(p) => set("pdfs", p)} />

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Display Order</Label>
            <Input
              type="number"
              value={d.order}
              onChange={(e) => set("order", Number(e.target.value))}
            />
          </div>
          <div className="flex items-center gap-2 pt-5">
            <Switch checked={d.active} onCheckedChange={(v) => set("active", v)} id="sec-active" />
            <Label htmlFor="sec-active" className="text-xs">
              Active (visible in menu)
            </Label>
          </div>
        </div>
        <div className="flex gap-2 justify-end pt-1">
          <Button variant="outline" size="sm" onClick={onCancel}>
            <X className="size-3.5 mr-1" />
            Cancel
          </Button>
          <Button size="sm" disabled={saving || !d.title || !d.slug} onClick={() => onSave(d)}>
            <Check className="size-3.5 mr-1" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Section pages ─────────────────────────────────────────────────────────────
/**
 * The pages of one menu section (IQAC, AQAR, NIRF, ICC, SGRC): each is a menu
 * item with its own page of text and documents at `/<group>/<slug>`.
 */
export function SectionPagesEditor({
  group,
  label: groupLabel,
  note,
}: {
  /** URL prefix and database group, e.g. "nirf". */
  group: string;
  /** Menu name shown to the admin, e.g. "NIRF". */
  label: string;
  /** Extra guidance shown under the intro line. */
  note?: ReactNode;
}) {
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const { data: sections = [], isLoading } = useQuery({
    queryKey: ["dynamic-sections-admin", group],
    queryFn: () => getAllDynamicSections(group),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["dynamic-sections-admin", group] });

  const save = useMutation({
    mutationFn: saveDynamicSection,
    onSuccess: () => {
      invalidate();
      setAdding(false);
      setEditId(null);
      toast.success("Saved!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: deleteDynamicSection,
    onSuccess: () => {
      invalidate();
      toast.success("Deleted!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56 text-sm text-muted-foreground space-y-1">
          <p>
            Menu items for <strong>{groupLabel}</strong> — each becomes a page at{" "}
            <code className="text-xs bg-secondary px-1.5 py-0.5 rounded">/{group}/slug</code>
          </p>
          {note && <p className="text-xs">{note}</p>}
        </div>
        {!adding && (
          <Button size="sm" className="shrink-0" onClick={() => setAdding(true)}>
            <Plus className="size-4 mr-1" /> Add Menu Item
          </Button>
        )}
      </div>

      {adding && (
        <SectionForm
          initial={{ ...EMPTY, group }}
          group={group}
          onSave={(d) => save.mutate({ data: d })}
          onCancel={() => setAdding(false)}
          saving={save.isPending}
        />
      )}

      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {!isLoading && sections.length === 0 && !adding && (
        <div className="text-center py-12 border-2 border-dashed rounded-2xl text-muted-foreground text-sm">
          No menu items yet. Click "Add Menu Item" to create the first one.
        </div>
      )}

      <div className="space-y-3">
        {sections.map((s) =>
          editId === s.id ? (
            <SectionForm
              key={s.id}
              initial={{ ...s, pdfs: (s.pdfs as PdfEntry[]) ?? [] }}
              group={group}
              onSave={(d) => save.mutate({ data: d })}
              onCancel={() => setEditId(null)}
              saving={save.isPending}
            />
          ) : (
            <Card key={s.id} className={!s.active ? "opacity-50" : ""}>
              <CardContent className="pt-4 flex gap-4 items-start">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{s.title}</span>
                    <code className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                      /{group}/{s.slug}
                    </code>
                    {!s.active && (
                      <Badge variant="secondary" className="text-[10px]">
                        Hidden
                      </Badge>
                    )}
                    {(s.pdfs as PdfEntry[])?.length > 0 && (
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <FileText className="size-2.5" /> {(s.pdfs as PdfEntry[]).length} doc
                        {(s.pdfs as PdfEntry[]).length > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </div>
                  {s.subtitle && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {s.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    aria-label="Edit menu item"
                    title="Edit menu item"
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    onClick={() => setEditId(s.id)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    aria-label="Delete menu item"
                    title="Delete menu item"
                    size="icon"
                    variant="ghost"
                    className="size-8 text-red-500 hover:text-red-600"
                    onClick={() => del.mutate({ data: { id: s.id } })}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ),
        )}
      </div>
    </div>
  );
}
