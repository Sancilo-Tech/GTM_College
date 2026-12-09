import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useRef, useMemo } from "react";
import { getFaculty, saveFaculty, uploadImage, uploadFile } from "@/lib/content-fns";
import type { FacultyMember, FacultyEducation, FacultySection } from "@/lib/content-fns";
import { FACULTY as STATIC_FACULTY } from "@/lib/site-data";
import { withSlugs, hasBiodata } from "@/lib/faculty";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  GraduationCap,
  Upload,
  Loader2,
  ExternalLink,
  FileText,
  Search,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/admin/_layout/faculty")({
  loader: async () => {
    try {
      const data = await getFaculty();
      if (data && data.length > 0) return data;
    } catch {
      // API unreachable — start from the bundled list.
    }
    return STATIC_FACULTY.map((f, i) => ({
      ...f,
      id: String(i + 1),
      image: null,
    })) as FacultyMember[];
  },
  component: AdminFacultyPage,
});

const EMPTY: Omit<FacultyMember, "id"> = {
  name: "",
  role: "",
  dept: "",
  qual: "",
  focus: "",
  image: null,
  email: "",
  phone: "",
  shift: "",
  joined: "",
  experience: "",
  bio: "",
  education: [],
  publications: [],
  research: [],
  awards: [],
  memberships: [],
  sections: [],
  biodataPdf: "",
};

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl bg-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary border border-transparent focus:border-primary";
const labelCls = "text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5";

const LIST_FIELDS = [
  {
    key: "publications",
    label: "Publications",
    hint: "One per line — journal papers, books, chapters.",
  },
  {
    key: "research",
    label: "Research & Guidance",
    hint: "One per line — projects, Ph.D./M.Phil. scholars guided.",
  },
  { key: "awards", label: "Awards & Honours", hint: "One per line." },
  { key: "memberships", label: "Professional Memberships", hint: "One per line." },
] as const;

/** Drops blank rows/lines that were left while typing. */
function clean(m: FacultyMember): FacultyMember {
  const lines = (xs?: string[]) => (xs ?? []).map((x) => x.trim()).filter(Boolean);
  return {
    ...m,
    education: (m.education ?? []).filter((e) => e.degree.trim() || e.institution.trim()),
    publications: lines(m.publications),
    research: lines(m.research),
    awards: lines(m.awards),
    memberships: lines(m.memberships),
    sections: (m.sections ?? [])
      .map((s) => ({ title: s.title.trim(), items: lines(s.items) }))
      .filter((s) => s.title && s.items.length),
  };
}

function PhotoUploader({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Max file size is 5MB");
      return;
    }
    setError("");
    setUploading(true);
    try {
      onChange(await uploadImage(file, "gtmc/faculty"));
    } catch {
      setError("Upload failed. Check Cloudinary credentials.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="w-20 aspect-[3/4] rounded-xl border border-border overflow-hidden bg-secondary grid place-items-center shrink-0">
        {value ? (
          <img src={value} alt="preview" className="w-full h-full object-cover object-top" />
        ) : (
          <GraduationCap className="size-6 text-muted-foreground" />
        )}
      </div>
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-sm font-semibold hover:bg-secondary/80 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "Uploading…" : value ? "Change photo" : "Upload photo"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="block text-xs text-red-500 hover:underline"
          >
            Remove photo
          </button>
        )}
        <p className="text-[11px] text-muted-foreground">
          Portrait works best · JPG/PNG/WEBP · max 5MB
        </p>
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

function AdminFacultyPage() {
  const loaded = Route.useLoaderData() as FacultyMember[];
  const router = useRouter();
  const [members, setMembers] = useState<FacultyMember[]>(loaded);
  const [editing, setEditing] = useState<FacultyMember | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [query, setQuery] = useState("");

  const slugs = useMemo(() => new Map(withSlugs(members).map((m) => [m.id, m.slug])), [members]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? members.filter((m) => [m.name, m.dept, m.role].some((v) => v?.toLowerCase().includes(q)))
      : members;
  }, [members, query]);

  /** Writes the whole list — every add, edit and delete is published at once. */
  async function persist(next: FacultyMember[], message: string) {
    setSaving(true);
    try {
      await saveFaculty({ data: next });
      setMembers(next);
      router.invalidate();
      toast.success(message);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
      return false;
    } finally {
      setSaving(false);
    }
  }

  function openNew() {
    setEditing({ id: crypto.randomUUID(), ...EMPTY });
    setIsNew(true);
    setFormError("");
  }

  function openEdit(m: FacultyMember) {
    setEditing({ ...EMPTY, ...m });
    setIsNew(false);
    setFormError("");
  }

  function closeModal() {
    setEditing(null);
    setIsNew(false);
    setFormError("");
  }

  async function saveModal() {
    if (!editing) return;
    if (!editing.name.trim() || !editing.dept.trim()) {
      setFormError("Name and Department are required.");
      return;
    }
    const member = clean(editing);
    const next = isNew
      ? [...members, member]
      : members.map((m) => (m.id === member.id ? member : m));
    if (await persist(next, isNew ? `${member.name} added` : `${member.name} updated`))
      closeModal();
  }

  async function deleteMember(m: FacultyMember) {
    if (!confirm(`Delete ${m.name}? Their bio-data page will be removed.`)) return;
    await persist(
      members.filter((x) => x.id !== m.id),
      `${m.name} deleted`,
    );
  }

  const set = (patch: Partial<FacultyMember>) => setEditing((e) => (e ? { ...e, ...patch } : e));

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Faculty & Bio-data</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {members.length} members · each has a public bio-data page · changes publish as soon as
            you save
          </p>
        </div>
        <div className="flex gap-2 items-center">
          {saving && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          <button
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90"
          >
            <Plus className="size-4" /> Add Member
          </button>
        </div>
      </div>

      <label className="relative block max-w-sm mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, department, designation"
          className={`${inputCls} pl-10`}
        />
      </label>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {shown.map((m) => (
          <div
            key={m.id}
            className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col"
          >
            <div className="flex gap-3 p-4">
              <div className="w-14 aspect-[3/4] rounded-lg overflow-hidden bg-gradient-to-br from-primary to-primary-deep grid place-items-center shrink-0">
                {m.image ? (
                  <img
                    src={m.image}
                    alt={m.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-lg font-extrabold text-gold">
                    {m.name.replace(/^(dr|prof)\.?\s*/i, "").trim()[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gold-deep truncate">
                  {m.dept}
                </div>
                <div className="font-bold text-primary text-sm leading-tight">{m.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5 truncate">{m.role}</div>
                {hasBiodata(m) ? (
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-emerald-600">
                    <CheckCircle2 className="size-3" /> Bio-data added
                  </span>
                ) : (
                  <span className="inline-block mt-1.5 text-[10px] font-semibold text-amber-600">
                    Basic details only
                  </span>
                )}
              </div>
            </div>
            <div className="mt-auto flex border-t border-border text-xs font-semibold">
              <button
                onClick={() => openEdit(m)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 hover:bg-secondary text-primary"
              >
                <Pencil className="size-3.5" /> Edit
              </button>
              <a
                href={`/faculty/${slugs.get(m.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 hover:bg-secondary text-primary border-x border-border"
              >
                <ExternalLink className="size-3.5" /> View
              </a>
              <button
                onClick={() => deleteMember(m)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 hover:bg-red-50 text-red-500"
              >
                <Trash2 className="size-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-card rounded-2xl border border-border w-full max-w-3xl shadow-elegant max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="font-extrabold text-foreground">
                {isNew ? "Add Faculty Member" : `Edit — ${editing.name || "Faculty Member"}`}
              </h2>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="size-8 grid place-items-center rounded-full hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-7 overflow-y-auto">
              {formError && (
                <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}

              <FormBlock title="Basic details">
                <PhotoUploader
                  value={editing.image}
                  onChange={(url) => set({ image: url || null })}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field
                    label="Full name *"
                    value={editing.name}
                    placeholder="Dr. A. Example"
                    onChange={(v) => set({ name: v })}
                  />
                  <Field
                    label="Department *"
                    value={editing.dept}
                    placeholder="Computer Science"
                    onChange={(v) => set({ dept: v })}
                  />
                  <Field
                    label="Designation"
                    value={editing.role}
                    placeholder="Assistant Professor"
                    onChange={(v) => set({ role: v })}
                  />
                  <Field
                    label="Qualifications"
                    value={editing.qual}
                    placeholder="M.Sc., M.Phil., Ph.D."
                    onChange={(v) => set({ qual: v })}
                  />
                  <div className="sm:col-span-2">
                    <Field
                      label="Specialization / area of focus"
                      value={editing.focus}
                      placeholder="Data Structures & Algorithms"
                      onChange={(v) => set({ focus: v })}
                    />
                  </div>
                </div>
              </FormBlock>

              <FormBlock title="Contact & service">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field
                    label="E-mail"
                    type="email"
                    value={editing.email ?? ""}
                    placeholder="name@gtmc.edu.in"
                    onChange={(v) => set({ email: v })}
                  />
                  <Field
                    label="Phone"
                    value={editing.phone ?? ""}
                    placeholder="Optional"
                    onChange={(v) => set({ phone: v })}
                  />
                  <Field
                    label="Date of joining"
                    value={editing.joined ?? ""}
                    placeholder="e.g. 12 June 2008"
                    onChange={(v) => set({ joined: v })}
                  />
                  <Field
                    label="Teaching experience"
                    value={editing.experience ?? ""}
                    placeholder="e.g. 16 years"
                    onChange={(v) => set({ experience: v })}
                  />
                  <Field
                    label="Shift"
                    value={editing.shift ?? ""}
                    placeholder="Shift I / Shift II"
                    onChange={(v) => set({ shift: v })}
                  />
                </div>
              </FormBlock>

              <FormBlock
                title="Profile"
                hint="A short introduction. Leave a blank line between paragraphs."
              >
                <textarea
                  rows={4}
                  className={`${inputCls} resize-y`}
                  value={editing.bio ?? ""}
                  onChange={(e) => set({ bio: e.target.value })}
                />
              </FormBlock>

              <FormBlock title="Educational qualifications">
                <EducationEditor
                  rows={editing.education ?? []}
                  onChange={(education) => set({ education })}
                />
              </FormBlock>

              {LIST_FIELDS.map(({ key, label, hint }) => (
                <FormBlock key={key} title={label} hint={hint}>
                  <textarea
                    rows={4}
                    className={`${inputCls} resize-y`}
                    value={(editing[key] ?? []).join("\n")}
                    onChange={(e) => set({ [key]: e.target.value.split("\n") })}
                  />
                </FormBlock>
              ))}

              <FormBlock
                title="Custom sections"
                hint="Add any other heading — e.g. Seminars Attended, Books Published, Administrative Roles."
              >
                <SectionsEditor
                  sections={editing.sections ?? []}
                  onChange={(sections) => set({ sections })}
                />
              </FormBlock>

              <FormBlock
                title="Bio-data PDF"
                hint="Optional — visitors get a Download bio-data button."
              >
                <PdfUploader
                  value={editing.biodataPdf ?? ""}
                  onChange={(biodataPdf) => set({ biodataPdf })}
                />
              </FormBlock>
            </div>

            <div className="flex gap-3 px-5 py-4 border-t border-border">
              <button
                onClick={closeModal}
                className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={saveModal}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-60"
              >
                {saving && <Loader2 className="size-4 animate-spin" />}
                {isNew ? "Add & publish" : "Save & publish"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormBlock({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="border-b border-border pb-2">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

function EducationEditor({
  rows,
  onChange,
}: {
  rows: FacultyEducation[];
  onChange: (rows: FacultyEducation[]) => void;
}) {
  const update = (i: number, patch: Partial<FacultyEducation>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div
          key={i}
          className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_1.6fr_6rem_auto] gap-2 items-center"
        >
          <input
            className={inputCls}
            placeholder="Degree (e.g. Ph.D.)"
            value={r.degree}
            onChange={(e) => update(i, { degree: e.target.value })}
          />
          <input
            className={`${inputCls} col-span-2 sm:col-span-1 order-3 sm:order-none`}
            placeholder="Institution / University"
            value={r.institution}
            onChange={(e) => update(i, { institution: e.target.value })}
          />
          <input
            className={`${inputCls} order-4 sm:order-none`}
            placeholder="Year"
            value={r.year}
            onChange={(e) => update(i, { year: e.target.value })}
          />
          <button
            type="button"
            aria-label="Remove qualification"
            onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
            className="size-9 grid place-items-center rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-500 sm:order-none order-2"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...rows, { degree: "", institution: "", year: "" }])}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
      >
        <Plus className="size-4" /> Add qualification
      </button>
    </div>
  );
}

function SectionsEditor({
  sections,
  onChange,
}: {
  sections: FacultySection[];
  onChange: (s: FacultySection[]) => void;
}) {
  const update = (i: number, patch: Partial<FacultySection>) =>
    onChange(sections.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-3">
      {sections.map((s, i) => (
        <div key={i} className="rounded-xl border border-border p-3 space-y-2">
          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Section heading"
              value={s.title}
              onChange={(e) => update(i, { title: e.target.value })}
            />
            <button
              type="button"
              aria-label="Remove section"
              onClick={() => onChange(sections.filter((_, idx) => idx !== i))}
              className="size-10 shrink-0 grid place-items-center rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-500"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          <textarea
            rows={3}
            className={`${inputCls} resize-y`}
            placeholder="One item per line"
            value={s.items.join("\n")}
            onChange={(e) => update(i, { items: e.target.value.split("\n") })}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...sections, { title: "", items: [] }])}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
      >
        <Plus className="size-4" /> Add section
      </button>
    </div>
  );
}

function PdfUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Max file size is 10MB");
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadFile(file, "gtmc/faculty-biodata");
      onChange(url);
    } catch {
      toast.error("Upload failed. Check Cloudinary credentials.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <FileText className="size-4 text-red-500" /> Current bio-data PDF
        </a>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-sm font-semibold hover:bg-secondary/80 disabled:opacity-60"
      >
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
        {uploading ? "Uploading…" : value ? "Replace PDF" : "Upload PDF"}
      </button>
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="text-xs text-red-500 hover:underline"
        >
          Remove
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
