import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BadgeCheck,
  Download,
  ExternalLink,
  Eye,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  deleteAlumniRegistration,
  getAlumniRegistrations,
  setAlumniRegistrationVerified,
} from "@/lib/admin-fns";
import type { AlumniRegistration } from "@/lib/admin-fns";

export const Route = createFileRoute("/admin/_layout/alumni-registrations")({
  component: AdminAlumniRegistrationsPage,
});

const QUERY_KEY = ["alumni-registrations"];
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const controlCls =
  "px-3.5 py-2.5 rounded-xl bg-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary border border-transparent focus:border-primary";

const CSV_COLUMNS: [keyof AlumniRegistration, string][] = [
  ["name", "Name"],
  ["gender", "Gender"],
  ["email", "E-mail"],
  ["phone", "Mobile"],
  ["department", "Department"],
  ["programme", "Programme"],
  ["level", "Level"],
  ["joinYear", "Year of joining"],
  ["passYear", "Year of passing"],
  ["rollNo", "Register no."],
  ["occupation", "Current status"],
  ["organisation", "Organisation"],
  ["designation", "Designation"],
  ["city", "City"],
  ["address", "Address"],
  ["linkedin", "LinkedIn"],
  ["contribute", "Would like to"],
  ["message", "Message"],
  ["verified", "Verified"],
  ["submittedAt", "Submitted"],
];

function downloadCsv(rows: AlumniRegistration[]) {
  const cell = (v: unknown) => {
    const s = Array.isArray(v)
      ? v.join("; ")
      : typeof v === "boolean"
        ? v
          ? "Yes"
          : "No"
        : String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    CSV_COLUMNS.map(([, h]) => h).join(","),
    ...rows.map((r) =>
      CSV_COLUMNS.map(([k]) => cell(k === "submittedAt" ? fmtDate(r.submittedAt) : r[k])).join(","),
    ),
  ];
  // BOM so Excel opens Tamil names correctly.
  const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: `alumni-registrations-${new Date().toISOString().slice(0, 10)}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}

function AdminAlumniRegistrationsPage() {
  const qc = useQueryClient();
  const {
    data = [],
    isLoading,
    isError,
    error,
  } = useQuery({ queryKey: QUERY_KEY, queryFn: getAlumniRegistrations });
  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState("");
  const [dept, setDept] = useState("");
  const [state, setState] = useState<"all" | "new" | "verified">("all");
  const [open, setOpen] = useState<AlumniRegistration | null>(null);

  const verify = useMutation({
    mutationFn: setAlumniRegistrationVerified,
    onSuccess: (row) => {
      qc.setQueryData<AlumniRegistration[]>(QUERY_KEY, (rows) =>
        rows?.map((r) => (r.id === row.id ? row : r)),
      );
      setOpen((o) => (o?.id === row.id ? row : o));
      toast.success(row.verified ? `${row.name} marked verified` : `${row.name} marked unverified`);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const remove = useMutation({
    mutationFn: deleteAlumniRegistration,
    onSuccess: (_res, { id }) => {
      qc.setQueryData<AlumniRegistration[]>(QUERY_KEY, (rows) => rows?.filter((r) => r.id !== id));
      setOpen(null);
      toast.success("Registration deleted");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  function confirmDelete(r: AlumniRegistration) {
    if (confirm(`Delete the registration from ${r.name}? This cannot be undone.`))
      remove.mutate({ id: r.id });
  }

  const batches = useMemo(
    () => [...new Set(data.map((r) => r.passYear))].sort((a, b) => b.localeCompare(a)),
    [data],
  );
  const departments = useMemo(() => [...new Set(data.map((r) => r.department))].sort(), [data]);
  const unverified = data.filter((r) => !r.verified).length;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (r) =>
        (!batch || r.passYear === batch) &&
        (!dept || r.department === dept) &&
        (state === "all" || (state === "verified" ? r.verified : !r.verified)) &&
        (!q ||
          [r.name, r.email, r.phone, r.organisation, r.city, r.programme].some((v) =>
            v?.toLowerCase().includes(q),
          )),
    );
  }, [data, query, batch, dept, state]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Alumni Registrations</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {data.length} registered · {unverified} awaiting verification · from the{" "}
            <a
              href="/alumni/register"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              public form <ExternalLink className="inline size-3" />
            </a>
          </p>
        </div>
        <button
          onClick={() => downloadCsv(rows)}
          disabled={rows.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-50"
        >
          <Download className="size-4" /> Export CSV ({rows.length})
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <label className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, e-mail, phone, city…"
            className={`${controlCls} w-full pl-10`}
          />
        </label>
        <select
          value={batch}
          onChange={(e) => setBatch(e.target.value)}
          className={controlCls}
          aria-label="Year of passing"
        >
          <option value="">All batches</option>
          {batches.map((b) => (
            <option key={b} value={b}>
              Batch {b}
            </option>
          ))}
        </select>
        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className={controlCls}
          aria-label="Department"
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <div className="inline-flex rounded-xl bg-secondary p-1 text-sm font-semibold">
          {(["all", "new", "verified"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setState(s)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${state === s ? "bg-card shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-16 justify-center">
          <Loader2 className="size-4 animate-spin" /> Loading registrations…
        </div>
      ) : isError ? (
        <p className="py-16 text-center text-sm text-red-500">
          {error instanceof Error ? error.message : "Could not load registrations."}
        </p>
      ) : rows.length === 0 ? (
        <div className="py-16 text-center">
          <UserPlus className="size-8 text-muted-foreground mx-auto mb-3" />
          <p className="font-semibold text-foreground">
            {data.length === 0 ? "No registrations yet" : "No registrations match these filters"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {data.length === 0
              ? "Share /alumni/register with former students."
              : "Clear the search or filters to see everyone."}
          </p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* Table from lg */}
          <table className="hidden lg:table w-full text-sm text-left">
            <thead>
              <tr className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="px-4 py-3 font-semibold">Alumnus</th>
                <th className="px-4 py-3 font-semibold">Studied</th>
                <th className="px-4 py-3 font-semibold">Now</th>
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-muted/20 transition-colors align-top">
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => setOpen(r)}
                      className="font-bold text-primary hover:underline text-left"
                    >
                      {r.name}
                    </button>
                    {r.verified && (
                      <BadgeCheck
                        className="inline size-4 text-emerald-600 ml-1 -mt-0.5"
                        aria-label="Verified"
                      />
                    )}
                    <div className="text-xs text-muted-foreground mt-0.5 break-all">{r.email}</div>
                    <div className="text-xs text-muted-foreground">{r.phone}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-foreground">{r.programme}</div>
                    <div className="text-xs text-muted-foreground">
                      {r.department} · Batch {r.passYear}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-foreground">{r.occupation}</div>
                    {(r.designation || r.organisation) && (
                      <div className="text-xs text-muted-foreground">
                        {[r.designation, r.organisation].filter(Boolean).join(", ")}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-foreground/80">{r.city}</td>
                  <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                    {fmtDate(r.submittedAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <RowActions
                      r={r}
                      onView={() => setOpen(r)}
                      onVerify={() => verify.mutate({ id: r.id, verified: !r.verified })}
                      onDelete={() => confirmDelete(r)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Cards below lg */}
          <ul className="lg:hidden divide-y divide-border">
            {rows.map((r) => (
              <li key={r.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <button onClick={() => setOpen(r)} className="text-left min-w-0">
                    <span className="font-bold text-primary">{r.name}</span>
                    {r.verified && (
                      <BadgeCheck
                        className="inline size-4 text-emerald-600 ml-1 -mt-0.5"
                        aria-label="Verified"
                      />
                    )}
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {r.programme} · Batch {r.passYear} · {r.city}
                    </span>
                  </button>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                    {fmtDate(r.submittedAt)}
                  </span>
                </div>
                <div className="mt-3">
                  <RowActions
                    r={r}
                    onView={() => setOpen(r)}
                    onVerify={() => verify.mutate({ id: r.id, verified: !r.verified })}
                    onDelete={() => confirmDelete(r)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {open && (
        <DetailDrawer
          r={open}
          onClose={() => setOpen(null)}
          onVerify={() => verify.mutate({ id: open.id, verified: !open.verified })}
          onDelete={() => confirmDelete(open)}
          busy={verify.isPending || remove.isPending}
        />
      )}
    </div>
  );
}

function RowActions({
  r,
  onView,
  onVerify,
  onDelete,
}: {
  r: AlumniRegistration;
  onView: () => void;
  onVerify: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1 lg:justify-end">
      <button
        onClick={onView}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-primary hover:bg-secondary"
      >
        <Eye className="size-3.5" /> View
      </button>
      <button
        onClick={onVerify}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
          r.verified
            ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
            : "text-muted-foreground hover:bg-secondary"
        }`}
      >
        <BadgeCheck className="size-3.5" /> {r.verified ? "Verified" : "Verify"}
      </button>
      <button
        onClick={onDelete}
        aria-label={`Delete ${r.name}`}
        className="p-1.5 rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-500"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

function DetailDrawer({
  r,
  onClose,
  onVerify,
  onDelete,
  busy,
}: {
  r: AlumniRegistration;
  onClose: () => void;
  onVerify: () => void;
  onDelete: () => void;
  busy: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows: [string, ReactNode][] = [
    ["Gender", r.gender],
    ["Department", r.department],
    ["Programme", `${r.programme}${r.level ? ` (${r.level})` : ""}`],
    ["Years", [r.joinYear, r.passYear].filter(Boolean).join(" – ")],
    ["Register no.", r.rollNo],
    ["Current status", r.occupation],
    ["Organisation", r.organisation],
    ["Designation", r.designation],
    ["City", r.city],
    ["Address", r.address],
    [
      "LinkedIn",
      r.linkedin && /^https?:\/\//i.test(r.linkedin) ? (
        <a
          href={r.linkedin}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-primary hover:underline break-all"
        >
          {r.linkedin}
        </a>
      ) : (
        r.linkedin
      ),
    ],
    ["Would like to", r.contribute?.length ? r.contribute.join(", ") : ""],
    ["Message", r.message],
    ["Submitted", fmtDate(r.submittedAt)],
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-card shadow-elegant flex flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`Registration from ${r.name}`}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-border">
          <div className="min-w-0">
            <h2 className="font-extrabold text-foreground">{r.name}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Batch {r.passYear} · {r.department}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="size-8 grid place-items-center rounded-full hover:bg-secondary shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex gap-2 px-5 py-3 border-b border-border">
          <a
            href={`mailto:${r.email}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-xs font-semibold text-primary hover:bg-secondary/70 min-w-0"
          >
            <Mail className="size-3.5 shrink-0" /> <span className="truncate">{r.email}</span>
          </a>
          <a
            href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-secondary text-xs font-semibold text-primary hover:bg-secondary/70"
          >
            <Phone className="size-3.5" /> {r.phone}
          </a>
        </div>

        <dl className="flex-1 overflow-y-auto divide-y divide-border">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 px-5 py-3 text-sm">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-foreground break-words whitespace-pre-line">{v}</dd>
              </div>
            ))}
        </dl>

        <div className="flex gap-2 px-5 py-4 border-t border-border">
          <button
            onClick={onVerify}
            disabled={busy}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold disabled:opacity-60 ${
              r.verified
                ? "bg-secondary text-foreground"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            <BadgeCheck className="size-4" /> {r.verified ? "Mark unverified" : "Mark verified"}
          </button>
          <button
            onClick={onDelete}
            disabled={busy}
            className="px-4 py-2.5 rounded-xl border border-border text-sm font-semibold text-red-500 hover:bg-red-50 disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
