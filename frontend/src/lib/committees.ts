import { getSiteContent, upsertSiteContent } from "./content-fns";
import { SITE } from "./site-data";

/**
 * Committee pages (Governing Council, ICC, SGRC) share one shape. Each is stored
 * as a SiteContent row named `committee-<key>` and edited from Admin → Administration, ICC or SGRC;
 * until the admin saves one, the defaults below are shown.
 */
export type CommitteeMember = { id: string; name: string; designation: string; position: string };
export type CommitteeDoc = { name: string; url: string };

export type CommitteeData = {
  eyebrow: string;
  title: string;
  subtitle: string;
  aboutTitle: string;
  about: string[];
  pointsTitle: string;
  points: string[];
  membersTitle: string;
  members: CommitteeMember[];
  contactTitle: string;
  contact: string;
  documents: CommitteeDoc[];
};

export type CommitteeKey = "governing-council" | "icc" | "sgrc";

export const COMMITTEE_META: Record<CommitteeKey, { label: string; path: string }> = {
  "governing-council": { label: "Governing Council", path: "/governing-council" },
  icc: { label: "ICC", path: "/icc" },
  sgrc: { label: "SGRC", path: "/sgrc" },
};

const member = (id: number, name: string, designation: string, position = ""): CommitteeMember => ({
  id: String(id),
  name,
  designation,
  position,
});

export const COMMITTEE_DEFAULTS: Record<CommitteeKey, CommitteeData> = {
  "governing-council": {
    eyebrow: "Administration",
    title: "College Governing Council",
    subtitle:
      "The apex executive body responsible for core decision-making, strategic growth directives, and the maintenance of institutional excellence.",
    aboutTitle: "Role & Mandate of the Council",
    about: [
      "The College Council consists of all the Heads of Departments, the Controller of Examinations, the Physical Director and the Librarian. The council takes the strategic decisions of the college, approves its frameworks, and sets the developmental path for the campus infrastructure and curriculum.",
    ],
    pointsTitle: "",
    points: [],
    membersTitle: "Council Members",
    members: [
      member(1, "Dr. J. Ebanasar, M.Sc., Ph.D.", "Principal"),
      member(2, "Dr. A. Sridhar (I/C)", "Head, Dept. of English"),
      member(3, "Dr. D. Ramasamy", "Head, Dept. of Zoology"),
      member(4, "Dr. S. Karunanithi", "Head, Dept. of Mathematics"),
      member(5, "Dr. A. Thamarai", "Head, Dept. of Physics"),
      member(6, "Dr. A. Thamim Ansari", "Head, Dept. of Chemistry"),
      member(7, "Dr. K. Arulanandam", "Head, Dept. of Computer Applications"),
      member(8, "Dr. P. Karthikeyan", "Head, Dept. of Commerce"),
      member(9, "Dr. K. Vijayarangam", "Head, Dept. of History"),
      member(10, "Prof. S. Karpagam", "Head, Dept. of Economics"),
      member(11, "Dr. M.G. Loganathan", "Head, Dept. of Business Administration"),
      member(12, "Dr. M. Kalpana", "Head, Dept. of Tamil"),
      member(13, "Dr. Sujatha", "Head, Dept. of Botany (I/C)"),
      member(14, "Dr. K. Arulanandam", "Head, Dept. of Computer Science (I/C)"),
      member(15, "Dr. Chakravarthy", "Physical Director"),
      member(16, "Dr. S. Senthilkumar", "Librarian (I/C)"),
    ],
    contactTitle: "",
    contact: "",
    documents: [],
  },

  icc: {
    eyebrow: "ICC",
    title: "Internal Compliance Committee",
    subtitle: "The committee's members, mandate and contact details.",
    aboutTitle: "About the Committee",
    about: [
      "The Internal Compliance Committee (ICC) is constituted by the college. Its members and contact details are listed on this page.",
    ],
    pointsTitle: "",
    points: [],
    membersTitle: "Committee Members",
    members: [],
    contactTitle: "Contact the Committee",
    contact: `College Office\n${SITE.phone}\n${SITE.email}`,
    documents: [],
  },

  sgrc: {
    eyebrow: "SGRC · Student Welfare",
    title: "Students' Grievance Redressal Committee",
    subtitle:
      "A transparent, structured platform for students to voice their concerns and have them resolved fairly, keeping campus life harmonious.",
    aboutTitle: "Mandate & Objective",
    about: [
      "The Students' Grievance Redressal Committee encourages students to take an active, uninhibited part in every cell, club and wing of the college.",
      "It serves as a secure, listening body that acts promptly to resolve the day-to-day problems and operational issues students face on campus.",
    ],
    pointsTitle: "How to raise a grievance",
    points: [
      "Write down your grievance, feedback or complaint and drop it in the Complaint Box on campus.",
      "The Complaint Box is monitored routinely and every submission is handled confidentially.",
      "Each grievance is reviewed and processed fairly by the committee.",
    ],
    membersTitle: "Committee Members",
    members: [
      member(1, "Dr. P. Vasuki", "Principal (i/c) · Associate Professor & Head, Dept. of English"),
      member(2, "Dr. P. G. Aravindan", "Assistant Professor, Dept. of Physics"),
    ],
    contactTitle: "Raise a Grievance",
    contact: `Complaint Box — on campus\nCollege Office: ${SITE.phone}\n${SITE.email}`,
    documents: [],
  },
};

const section = (key: CommitteeKey) => `committee-${key}`;

export async function loadCommittee(key: CommitteeKey): Promise<CommitteeData> {
  try {
    const row = await getSiteContent({ data: { section: section(key) } });
    if (row?.data) return { ...COMMITTEE_DEFAULTS[key], ...(row.data as Partial<CommitteeData>) };
  } catch {
    // API unreachable — fall back to the defaults so the page still renders.
  }
  return COMMITTEE_DEFAULTS[key];
}

export function saveCommittee(key: CommitteeKey, data: CommitteeData) {
  return upsertSiteContent({ data: { section: section(key), data } });
}
