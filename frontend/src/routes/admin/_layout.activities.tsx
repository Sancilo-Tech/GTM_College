import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImageIcon,
  Info,
  LayoutList,
  Loader2,
  PanelRight,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import {
  BlocksEditor,
  fieldCls as field,
  labelCls as label,
  moveItem,
  tidyBlocks,
} from "@/components/admin/BlockEditor";
import { PdfListEditor } from "@/components/admin/PdfListEditor";
import {
  ACTIVITIES_QUERY_KEY,
  ACTIVITY_PHOTO_CHOICES,
  RESERVED_ACTIVITY_SLUGS,
  activityPhoto,
  loadAllActivities,
  slugifyActivity,
} from "@/lib/activities";
import { ACTIVITY_DEFAULTS } from "@/lib/activity-defaults";
import { saveActivities, uploadImage } from "@/lib/content-fns";
import type { Activity } from "@/lib/content-fns";

export const Route = createFileRoute("/admin/_layout/activities")({
  component: AdminActivitiesPage,
});

const ADMIN_KEY = ["activities-admin"] as const;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

const newActivity = (): Activity => ({
  id: `activity-${Date.now().toString(36)}`,
  slug: "",
  label: "",
  desc: "",
  eyebrow: "",
  title: "",
  subtitle: "",
  image: "",
  imageCaption: "",
  blocks: [],
  aside: [],
  documents: [],
  active: true,
});

type Tab = "details" | "content" | "aside" | "documents";

// ── Page photo ───────────────────────────────────────────────────────────────

function PhotoField({ draft, set }: { draft: Activity; set: (patch: Partial<Activity>) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const photo = activityPhoto(draft);
  const isCampusPhoto = ACTIVITY_PHOTO_CHOICES.some((c) => c.key === draft.image);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setError("");
    if (file.size > MAX_PHOTO_BYTES) {
      setError("That photo is larger than 8MB. Please choose a smaller one.");
      return;
    }
    setUploading(true);
    try {
      set({ image: await uploadImage(file, "gtmc/activities") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-5 space-y-4">
      <div>
        <span className={label}>Page photo (optional)</span>
        <p className="text-xs text-muted-foreground">
          Shown at the top of the page, above the content.
        </p>
      </div>

      <div className="grid sm:grid-cols-[220px_1fr] gap-5 items-start">
        <div className="aspect-[16/9] rounded-xl border border-border bg-secondary overflow-hidden grid place-items-center">
          {photo ? (
            <img src={photo.src} alt="" className="size-full object-cover" />
          ) : (
            <ImageIcon className="size-6 text-muted-foreground" />
          )}
        </div>

        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary text-sm font-bold hover:bg-secondary/70 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {uploading ? "Uploading…" : "Upload a photo"}
            </button>
            {draft.image && (
              <button
                type="button"
                onClick={() => set({ image: "", imageCaption: "" })}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold text-muted-foreground hover:text-red-500 hover:bg-red-50"
              >
                <X className="size-4" /> Remove photo
              </button>
            )}
          </div>

          <div>
            <label className={label}>Or use a campus photo</label>
            <select
              value={isCampusPhoto ? draft.image : ""}
              onChange={(e) => set({ image: e.target.value })}
              className={field}
            >
              <option value="">{draft.image && !isCampusPhoto ? "Uploaded photo" : "None"}</option>
              {ACTIVITY_PHOTO_CHOICES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.caption} — {c.alt}
                </option>
              ))}
            </select>
          </div>

          {draft.image && (
            <div>
              <label className={label}>Caption</label>
              <input
                value={draft.imageCaption}
                onChange={(e) => set({ imageCaption: e.target.value })}
                className={field}
                placeholder={isCampusPhoto ? photo?.caption : "Shown over the bottom of the photo"}
              />
            </div>
          )}
          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
        </div>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

function AdminActivitiesPage() {
  const qc = useQueryClient();
  const {
    data,
    isLoading,
    error: loadError,
    refetch,
  } = useQuery({
    queryKey: ADMIN_KEY,
    queryFn: loadAllActivities,
  });

  const [draft, setDraft] = useState<Activity | null>(null);
  /** The draft as last opened or saved, to tell whether there are unsaved edits. */
  const [baseline, setBaseline] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [tab, setTab] = useState<Tab>("details");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const set = (patch: Partial<Activity>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const dirty = !!draft && JSON.stringify(draft) !== baseline;

  /**
   * Every change is read-modify-write on the freshest list, because the whole
   * menu is stored as one record: this keeps one admin's save from undoing
   * what another saved a moment earlier.
   */
  async function persist(change: (list: Activity[]) => Activity[]) {
    const fresh = await loadAllActivities();
    const stored = await saveActivities({ data: change(fresh.list) });
    qc.setQueryData(ADMIN_KEY, { list: stored, saved: true });
    qc.invalidateQueries({ queryKey: ACTIVITIES_QUERY_KEY });
    return stored;
  }

  function open(activity: Activity, asNew: boolean) {
    setDraft(activity);
    setBaseline(JSON.stringify(activity));
    setIsNew(asNew);
    setTab("details");
    setError("");
    setSavedAt(null);
  }

  function close() {
    if (dirty && !confirm("Discard the changes you have not saved?")) return;
    setDraft(null);
  }

  async function handleSave(andClose = false) {
    if (!draft) return;
    const name = draft.label.trim();
    if (!name) {
      setError("Menu name is required.");
      setTab("details");
      return;
    }
    const slug = slugifyActivity(draft.slug || name);
    if (!slug) {
      setError("Page address needs at least one letter or number.");
      setTab("details");
      return;
    }
    if (RESERVED_ACTIVITY_SLUGS.includes(slug)) {
      setError(`“${slug}” is reserved — please choose another page address.`);
      setTab("details");
      return;
    }
    const entry: Activity = {
      ...draft,
      label: name,
      slug,
      title: draft.title.trim() || name,
      blocks: tidyBlocks(draft.blocks),
      aside: tidyBlocks(draft.aside),
      documents: draft.documents.filter((d) => d.url),
    };

    setSaving(true);
    setError("");
    try {
      await persist((list) => {
        if (list.some((a) => a.slug === slug && a.id !== entry.id)) {
          throw new Error(`Another activity already uses the page address “${slug}”.`);
        }
        return list.some((a) => a.id === entry.id)
          ? list.map((a) => (a.id === entry.id ? entry : a))
          : [...list, entry];
      });
      setSavedAt(Date.now());
      setIsNew(false);
      if (andClose) {
        setDraft(null);
      } else {
        setDraft(entry);
        setBaseline(JSON.stringify(entry));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  /** List-view actions: reorder, hide, delete, restore. */
  async function changeList(change: (list: Activity[]) => Activity[]) {
    setBusy(true);
    setListError("");
    try {
      await persist(change);
    } catch (e) {
      setListError(e instanceof Error ? e.message : "Could not save the change. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading activities…
      </div>
    );
  }
  if (loadError || !data) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-3 max-w-xl">
        <h1 className="text-2xl font-extrabold text-foreground">Activities</h1>
        <p className="text-sm text-red-500 font-medium">
          Could not load the activities{loadError instanceof Error ? `: ${loadError.message}` : "."}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2.5 rounded-xl bg-secondary text-sm font-bold hover:bg-secondary/70"
        >
          Try again
        </button>
      </div>
    );
  }

  const items = data.list;

  // ── List view ──────────────────────────────────────────────────────────────
  if (!draft) {
    const removedDefaults = ACTIVITY_DEFAULTS.filter(
      (d) => !items.some((a) => a.slug === d.slug || a.id === d.id),
    );

    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Activities</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {items.length} page{items.length === 1 ? "" : "s"} in the Activities menu — the order
              here is the order on the website.
            </p>
          </div>
          <button
            onClick={() => open(newActivity(), true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90"
          >
            <Plus className="size-4" /> New Activity
          </button>
        </div>

        {!data.saved && (
          <div className="mb-5 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-foreground/90">
            These are the pages the website already shows. Nothing changes until you save — open a
            page, edit it and press <strong>Save</strong>, and the website updates straight away.
          </div>
        )}
        {listError && <p className="mb-4 text-sm text-red-500 font-medium">{listError}</p>}

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center space-y-2">
            <Trophy className="size-8 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">
              The Activities menu is empty. Add an activity, or restore one of the built-in pages
              below.
            </p>
          </div>
        )}

        <div className={`space-y-3 ${busy ? "opacity-60 pointer-events-none" : ""}`}>
          {items.map((a, i) => (
            <div
              key={a.id}
              className="bg-card rounded-2xl border border-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="size-11 rounded-xl bg-primary/5 grid place-items-center text-primary shrink-0 text-sm font-extrabold">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-foreground">{a.label}</h3>
                    {!a.active && (
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-muted-foreground text-[10px] font-bold">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    /activities/{a.slug} · {a.blocks.length + a.aside.length} section
                    {a.blocks.length + a.aside.length === 1 ? "" : "s"}
                    {a.documents.length > 0 &&
                      ` · ${a.documents.length} document${a.documents.length === 1 ? "" : "s"}`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                <button
                  onClick={() => changeList((l) => moveItem(l, i, i - 1))}
                  disabled={i === 0}
                  className="p-2 rounded-lg hover:bg-secondary disabled:opacity-30"
                  title="Move up"
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  onClick={() => changeList((l) => moveItem(l, i, i + 1))}
                  disabled={i === items.length - 1}
                  className="p-2 rounded-lg hover:bg-secondary disabled:opacity-30"
                  title="Move down"
                >
                  <ArrowDown className="size-4" />
                </button>
                <button
                  onClick={() =>
                    changeList((l) =>
                      l.map((x) => (x.id === a.id ? { ...x, active: !x.active } : x)),
                    )
                  }
                  className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
                  title={a.active ? "Hide from the website" : "Show on the website"}
                >
                  {a.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>
                <a
                  href={`/activities/${a.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
                  title="View on the website"
                >
                  <ExternalLink className="size-4" />
                </a>
                <button
                  onClick={() => open(a, false)}
                  className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
                  title="Edit"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  onClick={() => {
                    if (
                      !confirm(`Remove “${a.label}” from the Activities menu and delete its page?`)
                    )
                      return;
                    changeList((l) => l.filter((x) => x.id !== a.id));
                  }}
                  className="p-2 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {removedDefaults.length > 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-5 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-foreground">Restore a built-in page</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                These original pages are no longer in the menu. Restoring one adds it back with its
                original text.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {removedDefaults.map((d) => (
                <button
                  key={d.id}
                  disabled={busy}
                  onClick={() =>
                    changeList((l) =>
                      l.some((a) => a.slug === d.slug || a.id === d.id) ? l : [...l, d],
                    )
                  }
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-xs font-bold hover:bg-secondary/70 disabled:opacity-60"
                >
                  <RotateCcw className="size-3.5" /> {d.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── Editor view ────────────────────────────────────────────────────────────
  const TABS: { id: Tab; label: string; icon: typeof Info; count?: number }[] = [
    { id: "details", label: "Details", icon: Info },
    { id: "content", label: "Page content", icon: LayoutList, count: draft.blocks.length },
    { id: "aside", label: "Side panel", icon: PanelRight, count: draft.aside.length },
    { id: "documents", label: "Documents", icon: FileText, count: draft.documents.length },
  ];
  const address = slugifyActivity(draft.slug || draft.label);

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-32">
      <button
        onClick={close}
        className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="size-4" /> Back to activities
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-foreground">
          {isNew ? "New activity" : draft.label || "Untitled activity"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">/activities/{address || "…"}</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-border">
        {TABS.map(({ id, label: text, icon: Icon, count }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-t-xl border-b-2 -mb-px transition-colors ${
              tab === id
                ? "border-gold text-primary bg-secondary/60"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="size-4" /> {text}
            {count !== undefined && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-secondary">{count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div className="grid lg:grid-cols-2 gap-5 max-w-4xl">
          <div>
            <label className={label}>Menu name *</label>
            <input
              value={draft.label}
              onChange={(e) => set({ label: e.target.value })}
              className={field}
              placeholder="NCC"
            />
          </div>
          <div>
            <label className={label}>Page address</label>
            <input
              value={draft.slug}
              onChange={(e) => set({ slug: e.target.value })}
              onBlur={(e) => set({ slug: slugifyActivity(e.target.value || draft.label) })}
              className={field}
              placeholder="ncc"
            />
            {!isNew && (
              <p className="text-xs text-muted-foreground mt-1.5">
                Changing this changes the page’s link — old links to it will stop working.
              </p>
            )}
          </div>
          <div className="lg:col-span-2">
            <label className={label}>Menu description — the line under the name in the menu</label>
            <input
              value={draft.desc}
              onChange={(e) => set({ desc: e.target.value })}
              className={field}
              placeholder="National Cadet Corps updates and honors"
            />
          </div>
          <div>
            <label className={label}>Small heading above the title</label>
            <input
              value={draft.eyebrow}
              onChange={(e) => set({ eyebrow: e.target.value })}
              className={field}
              placeholder="Ministry of Defence"
            />
          </div>
          <div>
            <label className={label}>Page title</label>
            <input
              value={draft.title}
              onChange={(e) => set({ title: e.target.value })}
              className={field}
              placeholder={draft.label || "National Cadet Corps (NCC)"}
            />
          </div>
          <div className="lg:col-span-2">
            <label className={label}>Line under the title</label>
            <textarea
              rows={2}
              value={draft.subtitle}
              onChange={(e) => set({ subtitle: e.target.value })}
              className={`${field} resize-y`}
            />
          </div>

          <PhotoField draft={draft} set={set} />

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => set({ active: e.target.checked })}
              className="size-4 rounded"
            />
            <span className="text-sm font-medium">Visible on the website</span>
          </label>
        </div>
      )}

      {tab === "content" && (
        <div className="max-w-4xl space-y-4">
          <p className="text-sm text-muted-foreground">
            The main column of the page. Add sections and use ↑ ↓ to put them in order.
          </p>
          <BlocksEditor
            blocks={draft.blocks}
            onChange={(blocks) => set({ blocks })}
            empty="No sections yet — add the first one below."
          />
        </div>
      )}

      {tab === "aside" && (
        <div className="max-w-4xl space-y-4">
          <p className="text-sm text-muted-foreground">
            The narrow column beside the content — good for quick facts, coordinators and committee
            members. On phones it appears below the page content.
          </p>
          <BlocksEditor
            blocks={draft.aside}
            onChange={(aside) => set({ aside })}
            kinds={["facts", "people", "list", "text", "cards"]}
            allowHalf={false}
            empty="Nothing in the side panel yet — add a facts table or a people list below."
          />
        </div>
      )}

      {tab === "documents" && (
        <div className="max-w-4xl space-y-4">
          <p className="text-sm text-muted-foreground">
            PDF files listed at the bottom of the page for visitors to view or download.
          </p>
          <PdfListEditor pdfs={draft.documents} onChange={(documents) => set({ documents })} />
        </div>
      )}

      {/* Sticky save bar */}
      <div className="fixed bottom-0 left-0 lg:left-64 right-0 z-20 bg-card/95 backdrop-blur border-t border-border px-4 sm:px-8 py-4 flex flex-wrap items-center gap-3">
        {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
        {!error && dirty && (
          <p className="text-sm text-muted-foreground font-medium">Unsaved changes</p>
        )}
        {!error && !dirty && savedAt && (
          <p className="text-sm text-green-600 font-medium">
            Saved — changes are live on the site.
          </p>
        )}
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={close}
            className="px-5 py-2.5 rounded-xl border border-border text-sm font-bold hover:bg-secondary"
          >
            Close
          </button>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-sm font-bold hover:bg-secondary/70 disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}{" "}
            Save
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-60"
          >
            Save & close
          </button>
        </div>
      </div>
    </div>
  );
}
