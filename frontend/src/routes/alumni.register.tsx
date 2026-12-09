import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Loader2,
  Users,
  GraduationCap,
  Handshake,
  CalendarHeart,
  Phone,
} from "lucide-react";
import { PageHero, Section, Reveal } from "@/components/site/PageShell";
import { NAV, SITE } from "@/lib/site-data";
import { getDepartments, submitAlumniRegistration } from "@/lib/content-fns";
import type { AlumniRegistrationInput } from "@/lib/content-fns";

export const Route = createFileRoute("/alumni/register")({
  head: () => ({
    meta: [
      { title: `Alumni Registration — ${SITE.name}` },
      {
        name: "description",
        content: `Former students of ${SITE.name}, Gudiyattam — register with the Alumni Association.`,
      },
      { property: "og:url", content: "/alumni/register" },
    ],
    links: [{ rel: "canonical", href: "/alumni/register" }],
  }),
  component: AlumniRegisterPage,
});

const STATUSES = [
  "Employed — private sector",
  "Government service",
  "Teaching / academia",
  "Self-employed / business",
  "Higher studies",
  "Homemaker",
  "Seeking opportunities",
  "Other",
];
const LEVELS = ["UG", "PG", "M.Phil.", "Ph.D."];
const CONTRIBUTE = [
  "Mentor current students",
  "Give a guest lecture",
  "Help with placements & internships",
  "Attend alumni meets",
  "Support college development",
];

const EMPTY: AlumniRegistrationInput = {
  name: "",
  gender: "",
  email: "",
  phone: "",
  department: "",
  programme: "",
  level: "UG",
  joinYear: "",
  passYear: "",
  rollNo: "",
  occupation: "",
  organisation: "",
  designation: "",
  city: "",
  address: "",
  linkedin: "",
  contribute: [],
  message: "",
  website: "",
};

const fieldCls =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

/** Department names as in the main menu — the admin-managed list once loaded. */
const MENU_DEPARTMENTS =
  NAV.find((n) => n.label === "Departments")?.children?.map((c) => c.label) ?? [];

function AlumniRegisterPage() {
  const [form, setForm] = useState<AlumniRegistrationInput>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const { data: depts } = useQuery({
    queryKey: ["nav-departments"],
    queryFn: getDepartments,
    staleTime: 60000,
  });
  const departments = depts?.length ? depts.map((d) => d.name) : MENU_DEPARTMENTS;
  const thisYear = new Date().getFullYear();

  const set = <K extends keyof AlumniRegistrationInput>(
    key: K,
    value: AlumniRegistrationInput[K],
  ) => setForm((f) => ({ ...f, [key]: value }));

  function toggleContribute(item: string) {
    set(
      "contribute",
      form.contribute.includes(item)
        ? form.contribute.filter((c) => c !== item)
        : [...form.contribute, item],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError("Please confirm the declaration at the end of the form.");
      return;
    }
    setStatus("sending");
    try {
      await submitAlumniRegistration(form);
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Alumni Association"
        title="Alumni Registration"
        subtitle="Studied at GTMC? Register to stay connected with your alma mater — alumni meets, mentoring and news from the college."
      />

      <Section>
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0">
            {status === "done" ? (
              <Reveal>
                <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
                  <div className="mx-auto size-16 rounded-full bg-emerald-500/10 text-emerald-600 grid place-items-center">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold text-primary">
                    Thank you, {form.name.split(" ")[0]}!
                  </h2>
                  <p className="mt-3 text-muted-foreground max-w-md mx-auto leading-relaxed">
                    Your registration has been received. The Alumni Association will be in touch
                    about meets and activities.
                  </p>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link
                      to="/alumni"
                      className="px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-bold hover:opacity-90"
                    >
                      Alumni Association
                    </Link>
                    <Link
                      to="/"
                      className="px-6 py-3 rounded-full border border-border text-sm font-semibold hover:bg-secondary"
                    >
                      Back to home
                    </Link>
                  </div>
                </div>
              </Reveal>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-sm space-y-9"
                noValidate={false}
              >
                {/* Honeypot: hidden from people, filled by bots. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => set("website", e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <Fieldset step={1} title="Personal details">
                  <Field label="Full name" required className="sm:col-span-2">
                    <input
                      required
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      className={fieldCls}
                      placeholder="As in your college records"
                      autoComplete="name"
                    />
                  </Field>
                  <Field label="Gender">
                    <select
                      value={form.gender}
                      onChange={(e) => set("gender", e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Select</option>
                      <option>Female</option>
                      <option>Male</option>
                      <option>Other</option>
                      <option>Prefer not to say</option>
                    </select>
                  </Field>
                  <Field label="City / town" required>
                    <input
                      required
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      className={fieldCls}
                      placeholder="e.g. Gudiyattam"
                      autoComplete="address-level2"
                    />
                  </Field>
                  <Field label="E-mail" required>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      className={fieldCls}
                      placeholder="you@email.com"
                      autoComplete="email"
                    />
                  </Field>
                  <Field label="Mobile number" required>
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      className={fieldCls}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                    />
                  </Field>
                  <Field label="Postal address" className="sm:col-span-2">
                    <textarea
                      rows={2}
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      className={`${fieldCls} resize-y`}
                      autoComplete="street-address"
                    />
                  </Field>
                </Fieldset>

                <Fieldset step={2} title="Your time at GTMC">
                  <Field label="Department" required>
                    <select
                      required
                      value={form.department}
                      onChange={(e) => set("department", e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Select department</option>
                      {departments.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Level">
                    <select
                      value={form.level}
                      onChange={(e) => set("level", e.target.value)}
                      className={fieldCls}
                    >
                      {LEVELS.map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Programme / degree" required className="sm:col-span-2">
                    <input
                      required
                      value={form.programme}
                      onChange={(e) => set("programme", e.target.value)}
                      className={fieldCls}
                      placeholder="e.g. B.Sc. Physics"
                    />
                  </Field>
                  <Field label="Year of joining">
                    <input
                      type="number"
                      min={1964}
                      max={thisYear}
                      value={form.joinYear}
                      onChange={(e) => set("joinYear", e.target.value)}
                      className={fieldCls}
                      placeholder="e.g. 2015"
                    />
                  </Field>
                  <Field label="Year of passing" required>
                    <input
                      required
                      type="number"
                      min={1964}
                      max={thisYear + 1}
                      value={form.passYear}
                      onChange={(e) => set("passYear", e.target.value)}
                      className={fieldCls}
                      placeholder="e.g. 2018"
                    />
                  </Field>
                  <Field
                    label="Register number"
                    className="sm:col-span-2"
                    hint="Optional — helps the college find your record."
                  >
                    <input
                      value={form.rollNo}
                      onChange={(e) => set("rollNo", e.target.value)}
                      className={fieldCls}
                    />
                  </Field>
                </Fieldset>

                <Fieldset step={3} title="What you do now">
                  <Field label="Current status" required className="sm:col-span-2">
                    <select
                      required
                      value={form.occupation}
                      onChange={(e) => set("occupation", e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Select</option>
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Organisation / institution">
                    <input
                      value={form.organisation}
                      onChange={(e) => set("organisation", e.target.value)}
                      className={fieldCls}
                      placeholder="Company, office or university"
                      autoComplete="organization"
                    />
                  </Field>
                  <Field label="Designation / course">
                    <input
                      value={form.designation}
                      onChange={(e) => set("designation", e.target.value)}
                      className={fieldCls}
                      placeholder="e.g. Software Engineer, M.Sc."
                      autoComplete="organization-title"
                    />
                  </Field>
                  <Field label="LinkedIn profile" className="sm:col-span-2">
                    <input
                      type="url"
                      value={form.linkedin}
                      onChange={(e) => set("linkedin", e.target.value)}
                      className={fieldCls}
                      placeholder="https://linkedin.com/in/…"
                    />
                  </Field>
                </Fieldset>

                <Fieldset step={4} title="Stay involved">
                  <div className="sm:col-span-2">
                    <p className="text-sm font-semibold text-foreground">I would like to…</p>
                    <div className="mt-3 grid sm:grid-cols-2 gap-2">
                      {CONTRIBUTE.map((c) => (
                        <label
                          key={c}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                            form.contribute.includes(c)
                              ? "border-primary bg-primary/5 text-primary font-semibold"
                              : "border-border hover:bg-secondary/60"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={form.contribute.includes(c)}
                            onChange={() => toggleContribute(c)}
                            className="size-4 accent-[var(--color-primary)]"
                          />
                          {c}
                        </label>
                      ))}
                    </div>
                  </div>
                  <Field
                    label="Achievements or a message for the college"
                    className="sm:col-span-2"
                  >
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                      className={`${fieldCls} resize-y`}
                      maxLength={1000}
                    />
                  </Field>
                </Fieldset>

                <label className="flex items-start gap-3 text-sm text-foreground/85 leading-relaxed">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 size-4 shrink-0 accent-[var(--color-primary)]"
                  />
                  <span>
                    I confirm these details are correct and agree to be contacted by the college's
                    Alumni Association. <span className="text-red-500">*</span>
                  </span>
                </label>

                {error && (
                  <p
                    role="alert"
                    className="text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3.5 rounded-full bg-primary text-primary-foreground font-bold hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                  {status === "sending" && <Loader2 className="size-4 animate-spin" />}
                  {status === "sending" ? "Submitting…" : "Submit registration"}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32">
            <div className="rounded-2xl bg-primary text-primary-foreground p-6 shadow-elegant">
              <h2 className="font-bold text-lg">Why register?</h2>
              <ul className="mt-4 space-y-4 text-sm text-white/85">
                {[
                  {
                    icon: CalendarHeart,
                    text: "Invitations to the annual alumni meet and college events.",
                  },
                  {
                    icon: Handshake,
                    text: "Mentor juniors and support placements and internships.",
                  },
                  { icon: GraduationCap, text: "Keep in touch with your department and teachers." },
                  { icon: Users, text: "Reconnect with classmates from your batch." },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <Icon className="size-5 text-gold shrink-0" />
                    <span className="leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
                <Phone className="size-4 text-gold-deep" /> Questions?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Contact the college office at{" "}
                <a
                  href={`tel:${SITE.phone.replace(/[^\d+]/g, "")}`}
                  className="font-semibold text-primary hover:underline"
                >
                  {SITE.phone}
                </a>{" "}
                or{" "}
                <a
                  href={`mailto:${SITE.email}`}
                  className="font-semibold text-primary hover:underline break-words"
                >
                  {SITE.email}
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Fieldset({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="flex items-center gap-3 mb-5">
        <span className="grid place-items-center size-7 rounded-full bg-gold/15 text-gold-deep text-xs font-bold tabular-nums">
          {step}
        </span>
        <span className="text-lg font-bold text-primary">{title}</span>
      </legend>
      <div className="grid sm:grid-cols-2 gap-x-4 gap-y-4">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  required,
  hint,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {hint && <span className="block mt-1 text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}
