import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Save,
  Loader2,
  Upload,
  FileText,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  RotateCcw,
} from "lucide-react";
import { uploadFile } from "@/lib/content-fns";
import { COMMITTEE_DEFAULTS, COMMITTEE_META, loadCommittee, saveCommittee } from "@/lib/committees";
import type { CommitteeData, CommitteeKey, CommitteeMember } from "@/lib/committees";

export const Route = createFileRoute("/admin/_layout/committees")({
  component: AdminCommitteesPage,
});

const KEYS = Object.keys(COMMITTEE_META) as CommitteeKey[];

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl bg-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary border border-transparent focus:border-primary";
const labelCls = "text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

function AdminCommitteesPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground">Committees</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Edit the Governing Council, ICC and SGRC pages — text, members, contact details and
          documents.
        </p>
      </div>
      <Tabs defaultValue="governing-council">
        <TabsList className="mb-4">
          {KEYS.map((k) => (
            <TabsTrigger key={k} value={k}>
              {COMMITTEE_META[k].label}
            </TabsTrigger>
          ))}
        </TabsList>
        {KEYS.map((k) => (
          <TabsContent key={k} value={k}>
            <CommitteeTab committeeKey={k} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function CommitteeTab({ committeeKey }: { committeeKey: CommitteeKey }) {
  const { data, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["committee", committeeKey],
    queryFn: () => loadCommittee(committeeKey),
  });
  if (isLoading || !data) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-10">
        <Loader2 className="size-4 animate-spin" /> Loading…
      </div>
    );
  }
  // Remount the editor whenever fresh data arrives so the form shows it.
  return <CommitteeEditor key={dataUpdatedAt} committeeKey={committeeKey} initial={data} />;
}

/** Text fields are edited as raw text and split into lists only on save. */
type Draft = Omit<CommitteeData, "about" | "points"> & { aboutText: string; pointsText: string };

const toDraft = (d: CommitteeData): Draft => ({
  ...d,
  aboutText: d.about.join("\n\n"),
  pointsText: d.points.join("\n"),
});

const fromDraft = ({ aboutText, pointsText, ...rest }: Draft): CommitteeData => ({
  ...rest,
  about: aboutText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean),
  points: pointsText
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean),
  members: rest.members
    .map((m) => ({
      ...m,
      name: m.name.trim(),
      designation: m.designation.trim(),
      position: m.position.trim(),
    }))
    .filter((m) => m.name),
  documents: rest.documents.filter((d) => d.url),
});

function CommitteeEditor({
  committeeKey,
  initial,
}: {
  committeeKey: CommitteeKey;
  initial: CommitteeData;
}) {
  const qc = useQueryClient();
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const meta = COMMITTEE_META[committeeKey];

  function update(patch: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...patch }));
    setDirty(true);
  }

  function setMember(i: number, patch: Partial<CommitteeMember>) {
    update({ members: draft.members.map((m, idx) => (idx === i ? { ...m, ...patch } : m)) });
  }

  function moveMember(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= draft.members.length) return;
    const next = [...draft.members];
    [next[i], next[j]] = [next[j], next[i]];
    update({ members: next });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Max file size is 10MB");
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadFile(file, "gtmc/committees");
      update({ documents: [...draft.documents, { name: file.name.replace(/\.[^.]+$/, ""), url }] });
    } catch {
      toast.error("Upload failed. Check Cloudinary credentials.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const data = fromDraft(draft);
      await saveCommittee(committeeKey, data);
      qc.setQueryData(["committee", committeeKey], data);
      router.invalidate();
      setDirty(false);
      toast.success(`${meta.label} page saved`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function resetToDefault() {
    if (
      !confirm(
        "Replace this form with the original default content? Nothing is saved until you click Save.",
      )
    )
      return;
    setDraft(toDraft(COMMITTEE_DEFAULTS[committeeKey]));
    setDirty(true);
  }

  return (
    <div className="space-y-5">
      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={meta.path}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          View page <ExternalLink className="size-3.5" />
        </a>
        <span className={`text-xs ${dirty ? "text-amber-600" : "text-muted-foreground"}`}>
          {dirty ? "Unsaved changes" : "All changes saved"}
        </span>
        <div className="ml-auto flex gap-2">
          <button
            onClick={resetToDefault}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-secondary"
          >
            <RotateCcw className="size-3.5" /> Defaults
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Heading */}
      <Panel title="Page heading">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Small label</label>
            <input
              className={inputCls}
              value={draft.eyebrow}
              onChange={(e) => update({ eyebrow: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Title</label>
            <input
              className={inputCls}
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Subtitle</label>
          <textarea
            rows={2}
            className={`${inputCls} resize-y`}
            value={draft.subtitle}
            onChange={(e) => update({ subtitle: e.target.value })}
          />
        </div>
      </Panel>

      {/* About */}
      <Panel title="About">
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={draft.aboutTitle}
            onChange={(e) => update({ aboutTitle: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Text — leave a blank line between paragraphs</label>
          <textarea
            rows={5}
            className={`${inputCls} resize-y`}
            value={draft.aboutText}
            onChange={(e) => update({ aboutText: e.target.value })}
          />
        </div>
      </Panel>

      {/* Points */}
      <Panel
        title="Key points (optional)"
        hint="Shown as a numbered list — functions, procedure, or how to file a complaint."
      >
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={draft.pointsTitle}
            placeholder="How to raise a grievance"
            onChange={(e) => update({ pointsTitle: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Points — one per line</label>
          <textarea
            rows={4}
            className={`${inputCls} resize-y`}
            value={draft.pointsText}
            onChange={(e) => update({ pointsText: e.target.value })}
          />
        </div>
      </Panel>

      {/* Members */}
      <Panel title="Members" hint="Position is optional — e.g. Chairperson, Convener, Member.">
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={draft.membersTitle}
            onChange={(e) => update({ membersTitle: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          {draft.members.length === 0 && (
            <p className="text-sm text-muted-foreground">No members yet.</p>
          )}
          {draft.members.map((m, i) => (
            <div
              key={m.id}
              className="grid grid-cols-[auto_1fr_auto] gap-2 items-start p-2 rounded-xl border border-border bg-background"
            >
              <span className="pt-2.5 w-6 text-center text-xs font-semibold text-muted-foreground tabular-nums">
                {i + 1}
              </span>
              <div className="grid sm:grid-cols-[1.1fr_1.4fr_0.8fr] gap-2 min-w-0">
                <input
                  className={inputCls}
                  placeholder="Name"
                  value={m.name}
                  onChange={(e) => setMember(i, { name: e.target.value })}
                />
                <input
                  className={inputCls}
                  placeholder="Designation"
                  value={m.designation}
                  onChange={(e) => setMember(i, { designation: e.target.value })}
                />
                <input
                  className={inputCls}
                  placeholder="Position"
                  value={m.position}
                  onChange={(e) => setMember(i, { position: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-0.5 pt-1">
                <IconBtn label="Move up" onClick={() => moveMember(i, -1)} disabled={i === 0}>
                  <ChevronUp className="size-4" />
                </IconBtn>
                <IconBtn
                  label="Move down"
                  onClick={() => moveMember(i, 1)}
                  disabled={i === draft.members.length - 1}
                >
                  <ChevronDown className="size-4" />
                </IconBtn>
                <IconBtn
                  label="Remove member"
                  danger
                  onClick={() => update({ members: draft.members.filter((_, idx) => idx !== i) })}
                >
                  <Trash2 className="size-4" />
                </IconBtn>
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() =>
            update({
              members: [
                ...draft.members,
                { id: crypto.randomUUID(), name: "", designation: "", position: "" },
              ],
            })
          }
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          <Plus className="size-4" /> Add member
        </button>
      </Panel>

      {/* Contact */}
      <Panel
        title="Contact box (optional)"
        hint="Shown in the dark box beside the members. Line breaks are kept."
      >
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={draft.contactTitle}
            onChange={(e) => update({ contactTitle: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Details</label>
          <textarea
            rows={3}
            className={`${inputCls} resize-y`}
            value={draft.contact}
            onChange={(e) => update({ contact: e.target.value })}
          />
        </div>
      </Panel>

      {/* Documents */}
      <Panel
        title="Documents"
        hint="Constitution orders, minutes or circulars — PDF, up to 10MB each."
      >
        <div className="space-y-2">
          {draft.documents.length === 0 && (
            <p className="text-sm text-muted-foreground">No documents yet.</p>
          )}
          {draft.documents.map((d, i) => (
            <div
              key={i}
              className="flex items-center gap-2 p-2 rounded-xl border border-border bg-background"
            >
              <FileText className="size-4 text-red-500 shrink-0 ml-1" />
              <input
                className={inputCls}
                value={d.name}
                placeholder="Document title"
                onChange={(e) =>
                  update({
                    documents: draft.documents.map((x, idx) =>
                      idx === i ? { ...x, name: e.target.value } : x,
                    ),
                  })
                }
              />
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-semibold text-primary hover:underline px-1"
              >
                Open
              </a>
              <IconBtn
                label="Remove document"
                danger
                onClick={() => update({ documents: draft.documents.filter((_, idx) => idx !== i) })}
              >
                <Trash2 className="size-4" />
              </IconBtn>
            </div>
          ))}
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-sm font-semibold hover:bg-secondary/80 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "Uploading…" : "Upload PDF"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleUpload}
        />
      </Panel>

      {/* Bottom save — the long form makes the top bar scroll out of view. */}
      <div className="flex items-center justify-end gap-3 pt-1 pb-4">
        <span className={`text-xs ${dirty ? "text-amber-600" : "text-muted-foreground"}`}>
          {dirty ? "Unsaved changes" : "All changes saved"}
        </span>
        <button
          onClick={handleSave}
          disabled={saving || !dirty}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-card rounded-2xl border border-border p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="font-bold text-foreground">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`size-8 grid place-items-center rounded-lg text-muted-foreground transition-colors disabled:opacity-30 ${
        danger ? "hover:bg-red-50 hover:text-red-500" : "hover:bg-secondary hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
