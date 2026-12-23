/**
 * The built-in Activities pages.
 *
 * The live site reads activities from the database once an admin has saved
 * them (Admin → Activities). Until then — and whenever the API cannot be
 * reached — the menu and the pages show this copy. Day-to-day edits belong in
 * the admin panel; edit here only to change what a fresh install starts with.
 *
 * Plain data on purpose (no asset imports): `image` names a bundled campus
 * photo by its key in `CAMPUS`, resolved by `activityPhoto`.
 */
import type { Activity } from "./content-fns";
import { ACTIVITY_MENU_DEFAULTS } from "./activity-menu";

/** Menu name and menu line live in `activity-menu.ts`, looked up here by address. */
const page = (
  a: Omit<Activity, "id" | "active" | "documents" | "image" | "imageCaption" | "label" | "desc"> &
    Partial<Activity>,
): Activity => {
  const menu = ACTIVITY_MENU_DEFAULTS.find((m) => m.slug === a.slug);
  if (!menu) throw new Error(`activity-menu.ts has no entry for "${a.slug}"`);
  return {
    id: a.slug,
    label: menu.label,
    desc: menu.desc,
    image: "",
    imageCaption: "",
    documents: [],
    active: true,
    ...a,
  };
};

export const ACTIVITY_DEFAULTS: Activity[] = [
  page({
    slug: "clp",
    eyebrow: "Government of Tamil Nadu Initiative",
    title: "Computer Literacy Programme (CLP)",
    subtitle:
      "Enriching undergraduate non-computer science students with core technical literacy and market-oriented skillsets since 2000-2001.",
    blocks: [
      {
        kind: "text",
        heading: "Programme Overview",
        icon: "GraduationCap",
        body: "Computer Literacy Programme was initiated by the Government of TamilNadu in all Government Colleges to enrich all Undergraduate Non-Computer Science students from the year 2000-2001.\n\nThis course was exclusively designed and geared with updated systems orienting towards providing the required knowledge to the students and for their upliftments in computer literacy. This course has been conducted for students from all disciplines excepting computer science.",
      },
      {
        kind: "list",
        heading: "Benefits of Computer Literacy Programme",
        icon: "Award",
        items: [
          "The Computer Literacy Program is being conducted for Non-computer science students.",
          "The students are being trained on the state-of-art technologies both theoretically and practically.",
          "The orientation of the training is towards job fetching in the IT market with renowned skills in recent developments.",
        ],
      },
      {
        kind: "text",
        heading: "Course Curriculum & Evaluation",
        icon: "BookOpen",
        body: "The students are trained on the basic knowledge of Ms-Office, Internet technologies, basics of C language and HTML.\n\n**State Certification Framework:** A common examination (theory) is conducted for the CLP students throughout Tamil Nadu, at the end of the course. Based on their performance, a Certificate is issued from the Government of Tamil Nadu which is of great potential to them during their placement opportunities.",
      },
    ],
    aside: [
      {
        kind: "facts",
        heading: "Batch Administration",
        icon: "Bookmark",
        items: [
          { label: "Students on Roll", value: "Around 867" },
          { label: "Academic Span", value: "13 Departments" },
          { label: "Class Timings", value: "9.00 AM to 5.00 PM" },
          { label: "Working Cadence", value: "All College Working Days" },
        ],
      },
      {
        kind: "people",
        heading: "Monitoring Body",
        icon: "Users",
        intro:
          "The **Department of Computer Science** is monitoring and managing the conduct of the programme.",
        items: [
          {
            name: "Dr. K.Arulanandam, MCA., M.Phil., Ph.D.",
            role: "Assistant Professor & Head",
            position: "Course Coordinator",
          },
        ],
      },
    ],
  }),

  page({
    slug: "ncc",
    eyebrow: "Ministry of Defence",
    title: "National Cadet Corps (NCC)",
    subtitle: "Empowering youth through character, adventure, and the ideals of selfless service.",
    image: "nccCadets",
    blocks: [
      {
        kind: "text",
        heading: "Introduction",
        icon: "Shield",
        body: "The 21st century has witnessed a drastic change due to globalization. Today, youth development and empowerment is the focus of almost all countries. One of the important key factors of empowering the youth is the National Cadet Corps (NCC).\n\nOriginally created by the British as the 'University Corps' to serve as a second line of defence during the First World War, it was renamed into the National Cadet Corps under the Parliament Act XXXI on 16th April 1948 following independence. Today, Indian NCC is the world’s largest youth organization, commanding a strength of 15 lakhs school and college students under the Ministry of Defence.",
      },
      {
        kind: "list",
        heading: "Aims of NCC",
        icon: "Award",
        items: [
          "To develop Character, Comradeship, Discipline, Secular outlook, Spirit of Adventure, Sportsmanship and ideals of selfless service among the youth of the Country.",
          "To create a Human Resource of organized, trained and motivated youth, to provide leadership in all walks of life and always be available for the service of the Nation.",
          "To provide a suitable environment to motivate the youth to take up a career in the Armed Forces.",
        ],
      },
      {
        kind: "list",
        heading: "Core Objectives",
        icon: "Milestone",
        items: [
          "Train volunteer youth to become confident, committed and competent leaders.",
          "Enhance awareness levels for being responsible citizens of the country.",
          "Provide opportunities to enhance life, soft, communication skills, and personality development.",
          "Conduct value-based contributions towards social and community development.",
          "Undertake adventure activities for leadership and risk-taking abilities.",
          'Launch "good-will ambassadors" to project the image of the country overseas.',
          "Provide an environment to motivate cadets to join the armed forces as a career.",
        ],
      },
    ],
    aside: [
      {
        kind: "facts",
        heading: "GTM NCC Unit",
        icon: "Bookmark",
        items: [
          { label: "NCC Unit", value: "1A Company" },
          { label: "Unit Raising Day", value: "4.09.2014" },
          { label: "Battalion", value: "10(TN) Bn NCC, Vellore" },
          { label: "Group HQ", value: "Madras ‘A’" },
          { label: "Sanctioned Strength", value: "104 Cadets" },
        ],
      },
      {
        kind: "people",
        heading: "Commanding Officer",
        icon: "Shield",
        items: [
          {
            name: "Lt. L.Vikraman",
            role: "Assistant Professor of Mathematics",
            position: "Associate NCC Officer",
          },
        ],
      },
    ],
  }),

  page({
    slug: "nss",
    eyebrow: "Social Service Wing",
    title: "National Service Scheme (NSS)",
    subtitle:
      "Fostering community service, leadership, and team spirit through social outreach since 1969.",
    image: "nccNssOffice",
    blocks: [
      {
        kind: "text",
        heading: "Programme Overview & Motto",
        icon: "HeartHandshake",
        quote: "The NSS Motto — “Not Me But You” / “Not me, not you, but we”",
        body: "Launched in 1969, the National Service Scheme (NSS) offers opportunities for services to develop character, team spirit, and leadership qualities while building a direct path to social awareness.\n\nThis expression underscores forgetting and surrendering the self to render selfless service to others. It expands into the guiding philosophies: *“I do not live for me but for you”* and *“The world is not only for me but to you also.”*",
      },
      {
        kind: "text",
        heading: "The NSS Symbol",
        icon: "Compass",
        body: "The official symbol of the National Service Scheme is based on the **‘Rath’ wheel of the Konark Sun Temple of Orissa**. These giant wheels portray the cycle of creation, preservation, and release, signifying dynamic movement across time and space. The simplified Sun-chariot wheel layout highlights a progressive cycle of life.",
      },
      {
        kind: "facts",
        heading: "Mandated Activities & Project Types",
        icon: "Award",
        intro:
          "Volunteers learn from people in villages how to lead a good life despite a scarcity of resources, participating in deployment projects such as:",
        items: [
          { label: "Adopted Area", value: "40hrs + 40hrs" },
          { label: "University Level", value: "10hrs + 10hrs" },
          { label: "College Level", value: "10hrs + 10hrs" },
          { label: "Regular Programs", value: "120 hours per year requirement" },
          { label: "Special Camping Programs", value: "Structured and conducted every year" },
        ],
      },
    ],
    aside: [
      {
        kind: "facts",
        heading: "Unit Configuration",
        icon: "Bookmark",
        intro:
          "**Note:** Students must maintain mandatory registration for consecutive TWO years to earn completion validation.",
        items: [
          { label: "Total Units", value: "4 Active Units" },
          { label: "Enrolled Volunteers", value: "400 Students" },
          { label: "Service Window", value: "Min. 2 Consecutive Years" },
          { label: "Annual Engagement", value: "120 Hours Min." },
        ],
      },
      {
        kind: "people",
        heading: "NSS Program Officers",
        icon: "Users",
        intro: "**Supervisory Head:** The College Principal",
        items: [
          { name: "Dr. P. Chakkaravarthy", role: "", position: "Unit I" },
          { name: "Prof. M. Malarvizhi", role: "", position: "Unit II" },
          { name: "Dr. P. Puvi Arasu", role: "", position: "Unit III" },
          { name: "Dr. S. Manigandan", role: "", position: "Unit IV" },
        ],
      },
    ],
  }),

  page({
    slug: "yrc",
    eyebrow: "Indian Red Cross Society Constituent",
    title: "Youth Red Cross (YRC)",
    subtitle:
      "An international student group movement dedicated to the core values of humanitarian service, protection of health, and world friendliness.",
    blocks: [
      {
        kind: "text",
        heading: "Overview & Motto",
        icon: "Heart",
        quote: "Official YRC Motto — “To Serve”",
        body: "The International Red Cross movement is a well-known worldwide humanitarian organization present in almost all countries. The Youth Red Cross (YRC) is the most crucial constituent of its parent organization, the Indian Red Cross Society.\n\nOrganized at its initial stages for students between 18 and 25 years of age within colleges, this group movement functions with a singular focus: serving people under distress without any consideration of caste, religion, language, or nationality.",
      },
      {
        kind: "list",
        heading: "Fundamental Principles",
        icon: "CheckCircle",
        half: true,
        items: [
          "Humanity",
          "Impartiality",
          "Neutrality",
          "Independence",
          "Voluntary Service",
          "Unity & Universality",
        ],
      },
      {
        kind: "list",
        heading: "Three YRC Principles",
        icon: "Award",
        half: true,
        items: [
          "Protection of health and life",
          "Service to the sick and suffering",
          "Promotion of national and international friendship to develop the mental and moral capacities of youth",
        ],
      },
      {
        kind: "list",
        heading: "Strategic Activities & Relief Operations",
        icon: "BookOpen",
        intro:
          "Under the guidance of the designated Programme Officer, student volunteers are thoroughly trained and encouraged to actively coordinate and manage vital humanitarian channels:",
        items: [
          "Promotion of community health and hygiene.",
          "Direct service deployment to needy or vulnerable demographics.",
          "Relief operations during critical crises like floods, fires, and natural calamities.",
          "Fostering structural national integration and world friendliness.",
        ],
      },
    ],
    aside: [
      {
        kind: "people",
        heading: "Unit Leadership",
        icon: "Users",
        items: [
          {
            name: "Prof. N. GAJALAKSHMI",
            role: "Assistant Professor, Department of Mathematics",
            position: "YRC Programme Officer",
          },
        ],
      },
      {
        kind: "cards",
        heading: "Campus Operational Framework",
        icon: "Users",
        items: [
          {
            title: "Orientation Protocol",
            text: "On the first day of college reopening, the exact aims, operational mandates, and community functions of the YRC are thoroughly presented to the student body members.",
          },
          {
            title: "Blood Donation Camp",
            text: "Every single academic year, a voluntary blood donation camp is structured and hosted on campus by the YRC purely on the basis of humanitarian service.",
          },
        ],
      },
      {
        kind: "list",
        heading: "Conducted Awareness Hubs",
        icon: "Sparkles",
        items: [
          "Health Counseling",
          "Meditation",
          "Environmental Protection",
          "First Aid",
          "Disaster Management",
        ],
      },
    ],
  }),

  page({
    slug: "sports",
    eyebrow: "Department of Physical Education",
    title: "Sports & Athletics Department",
    subtitle:
      "Nurturing physical excellence, mental fortitude, and ethical sportsmanship to cultivate a wholesome personality.",
    image: "playground",
    blocks: [
      {
        kind: "text",
        heading: "Philosophy & Core Benefits",
        icon: "Dumbbell",
        body: "Justifying the timeless philosophy, **“a sound mind resides only in a sound body,”** sports education at our institution actively refines physical stamina alongside essential lifestyle metrics like obedience, self-discipline, punctuality, and willpower.\n\nBy blending structural athletics with academic modules, the department helps students protect themselves against lifestyle conditions like obesity, diabetes, and heart problems while actively managing stress, anxiety, and performance challenges.",
      },
      {
        kind: "list",
        heading: "Vision & Mission",
        icon: "Trophy",
        intro:
          "**Strategic Vision:** *“Our vision is to promote ethical behavior and good Sportsmanship where every woman pupil is guided and facilitated to become a wholesome personality with high principles relevant to today’s global reality and the challenges of tomorrow.”* **Operational Mission:**",
        items: [
          "Identify and nurture intrinsic athletic skills.",
          "Provide robust, competition-ready tournament training.",
          "Extend holistic health counseling and consultative support.",
          "Develop highly disciplined professionals contributing to societal needs.",
        ],
      },
      {
        kind: "text",
        heading: "Outreach & Social Development",
        icon: "Award",
        body: "**Sports Camp for Differently Abled & Rural Children**\n\nAs a pillar of community empowerment, the department steps beyond regular student modules. Every single academic year, the college organizes specialized sports training camps designed to uplift and provide dedicated coaching to rural school children and differently-abled persons.",
      },
    ],
    aside: [
      {
        kind: "people",
        heading: "Department Head",
        icon: "Users",
        items: [
          {
            name: "Dr. M.MURALI KRISHNA",
            role: "Director of Physical Education",
            position: "Physical Director",
          },
        ],
      },
      {
        kind: "list",
        heading: "Infrastructure & Features",
        icon: "Bookmark",
        items: [
          "Exceptionally spacious playground facilities",
          "Separate fitness center infrastructures for Men & Women",
          "Dedicated Self-Defense Training programs",
        ],
      },
      {
        kind: "list",
        heading: "Available Club Sports",
        icon: "Trophy",
        twoCol: true,
        items: ["Chess", "Cricket", "Foot Ball", "Volley Ball", "Badminton", "Hand Ball"],
      },
    ],
  }),

  page({
    slug: "extension",
    eyebrow: "Institutional Outreach & Social Action",
    title: "Extension Activities & Outreach",
    subtitle:
      "Mobilizing student volunteers for nation-building, healthcare campaigns, environmental sustainability, and cultural preservation.",
    blocks: [
      {
        kind: "cards",
        heading: "National Service Campaigns",
        icon: "Milestone",
        items: [
          {
            title: "Swachh Bharat Mission (Clean India) — 250 Volunteers",
            text: "Implemented as a nation-wide campaign (Janandolan) aiming at eliminating open defecation in rural areas through mass-scale behavior change. Student volunteers actively drive awareness frameworks and clean-up mechanisms across adopted rural sectors.",
          },
          {
            title: "Fit India Movement Cycle Rally — 03.06.2021",
            text: "A nation-wide campaign encouraging people to incorporate dynamic physical activities and sports into their everyday lives. A dedicated group of 200 NSS candidates participated in the localized cycle rally to champion fitness awareness.",
          },
          {
            title: "Jal Shakti Abhiyan (Water Conservation) — 350 Volunteers",
            text: "Inspired by the vision of Prime Minister Shri Narendra Modi on Jal Sanchay, this time-bound, mission-mode campaign gathers student volunteers from rural backgrounds. During the campaign, groundwater experts, officers, and scientists from the Government of India share conservation insights with students via online modes.",
          },
        ],
      },
      {
        kind: "cards",
        heading: "Public Health & Wellness Campaigns",
        icon: "HeartPulse",
        items: [
          {
            title: "International Yoga Day — 21-Jun-2020",
            text: "Derived from the Sanskrit word *“Yuja”* (to unite, representing the unification of body and consciousness), this day focuses on spreading yoga's immense health merits. 85 students participated in driving outreach to local communities.",
          },
          {
            title: "Annual Blood Donation — ~100 Units",
            text: "The institution organizes a highly successful blood donation camp regularly every year. Leveraging high rural potential and enthusiasm for blood donation, these student efforts directly benefit the public good through local medical channels.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Cultural Heritage & Arts Awareness",
        icon: "Sparkles",
        body: "Conducted by the **Department of Tamil**, a dedicated heritage carnival is hosted to protect, highlight, and spread awareness of traditional Tamil arts and indigenous culture. The platform serves as an open forum featuring various forms of Tamil performing arts and speeches that bring out the hidden creative talents of the student community.",
      },
    ],
    aside: [
      {
        kind: "facts",
        heading: "Uniformed Services Training",
        icon: "Shield",
        intro:
          "Responding to high student interest in serving the nation, the wing relentlessly trains individuals to secure careers within the armed forces, BSF, CRPF, and State Police services. **Performance tracking (2020-2021):**",
        items: [
          { label: "“B” Certificates", value: "51" },
          { label: "“C” Certificates", value: "25" },
        ],
      },
      {
        kind: "cards",
        heading: "Distinctions",
        icon: "Award",
        items: [
          {
            title: "Republic Day Parade",
            text: "An NCC cadet successfully represented the institution in the Republic Day celebration parade in Delhi.",
          },
          {
            title: "UMT Championship",
            text: "Secured a prestigious IV place finish at the competitive championship.",
          },
        ],
      },
      {
        kind: "facts",
        heading: "Wing Summary",
        icon: "Bookmark",
        items: [
          { label: "Primary Focus", value: "Rural Integration" },
          { label: "Coordinating Bodies", value: "NCC, NSS & Depts" },
          { label: "Deployment Scope", value: "Social Welfare" },
        ],
      },
    ],
  }),

  page({
    slug: "sc-st-welfare",
    eyebrow: "Equity & Statutory Compliance",
    title: "SC / ST Welfare Cell",
    subtitle:
      "Coordinating, monitoring, and implementing affirmative policies, scholarships, and remedial coaching programs for academic empowerment.",
    blocks: [
      {
        kind: "text",
        heading: "Cell Mandate & Objective",
        icon: "Scale",
        body: "The SC/ST Cell was established to coordinate closely with college authorities in implementing various welfare policies and programs launched by the Central Government, MHRD, UGC, and State Government for the benefit of SC/ST students.\n\nThe staff are actively engaged in solving admission matters, announcing scholarship details, and managing critical hostel accommodations for both men and women students—acting as a user-friendly counselor to all SC/ST employees and scholars, especially those from rural backgrounds.",
      },
      {
        kind: "cards",
        heading: "Monitored Core Activities",
        icon: "CheckCircle",
        items: [
          {
            title: "Academic Alignment",
            text: "Implements MHRD and UGC learning-level schemes to bridge community gaps and bring candidates up to general education levels.",
          },
          {
            title: "Publicity & Distribution",
            text: "Issues widespread circulars regarding Post-Matric, Meritorious, and Women Scholarships, as well as Fellowships for Research Scholars.",
          },
          {
            title: "Institutional Grievance Management",
            text: "Amicably resolves structural or professional issues faced by SC/ST students and employees with the management.",
          },
          {
            title: "Statutory Reservations Advisory",
            text: "Provides active legal position guidance to University Committees regarding recruitments and promotions.",
          },
          {
            title: "Book Bank & Grants",
            text: "Establishes dedicated library Book Banks and advises students to utilize resource lending based on availability.",
          },
        ],
      },
      {
        kind: "list",
        heading: "Available Schemes & Fellowships",
        icon: "Award",
        twoCol: true,
        intro:
          "The cell provides continuous moral guidance to help scholars apply for funding through proper channels with robust follow-up activities:",
        items: [
          "Educational Loans & Fee Concessions",
          "Gold Medal for Toppers",
          "Merit-cum-Means / Post Matric Schemes",
          "National Overseas Scholarships for Education Abroad",
          "PG Indira Gandhi Scholarship for Single Girl Child",
          "Rajiv Gandhi National Fellowship for SC/ST / PwD",
          "Maulana Azad National Fellowship for Minorities",
          "CSIR / DST / ICMR Junior & Senior Fellowships",
          "Dr. D.S. Kothari Post-Doctoral Fellowships (Sciences)",
          "Dr. S. Radhakrishnan PDF (Humanities & Social Sciences)",
          "DST Start-up Research Grants (Young Scientists)",
          "Faculty Recharge Programmes for Researchers",
          "Raman Fellowships for Post-Doctoral Research in USA",
          "ICMR Short-Term Research Studentships",
        ],
      },
    ],
    aside: [
      {
        kind: "list",
        heading: "Special Tuning Activities",
        icon: "GraduationCap",
        intro:
          "Government Thirumagal Mills College has launched customized vertical training tracks to explicitly tune and uplift SC/ST student competency matrices:",
        items: [
          "Remedial English Coaching Classes",
          "CSIR-JRF, NET, SLET, GATE & CAT Guidance",
          "Dedicated Banking Exam Coaching",
          "Professional Placement Coaching Tracks",
        ],
      },
      {
        kind: "text",
        heading: "Operational Windows",
        icon: "Clock",
        body: "To guarantee zero disruption to core degree curriculums, competitive coaching and service commission programs are hosted flexibly:\n\n**Evenings and Weekends**",
      },
    ],
  }),

  // The original page was a placeholder for the committee PDFs; they are added
  // under Documents in the admin panel.
  page({
    slug: "college-committees",
    eyebrow: "Administrative Infrastructure",
    title: "College Committees Document Ledger",
    subtitle: "Official regulatory constitution structure and statutory member logs.",
    blocks: [],
    aside: [],
  }),

  page({
    slug: "womens-cell",
    eyebrow: "Empowerment & Gender Equity Hub",
    title: "Women's Development Cell",
    subtitle:
      "Fostering a harmonious institutional atmosphere that enables women to pursue their work with dignity, reassurance, and holistic health.",
    blocks: [
      {
        kind: "text",
        heading: "Vision & True Potential",
        icon: "Sparkles",
        body: "The Women's Cell is systematically constituted to help maintain a perfectly harmonious, safe, and collaborative atmosphere across our institution. It functions actively to empower and orient women to recognize their true inner strength, helping them achieve their personal and professional goals within an increasingly competitive global environment.\n\n**Core Directive:** *“Enabling women to pursue their academic, clinical, and administrative work with full dignity, institutional reassurance, and psychological safety.”*",
      },
      {
        kind: "cards",
        heading: "Objectives & Structural Features",
        icon: "CheckCircle",
        intro:
          "Living in a patriarchal social structure with deep-rooted and socio-cultural values of male superiority, the cell drives strategic actions to fulfill an egalitarian baseline:",
        items: [
          {
            title: "Egalitarian Focus",
            text: "Actively dismantles traditional gender biases to construct a balanced, fair, and just campus society.",
          },
          {
            title: "Psychological Balance",
            text: "Helps female students steer a balanced course in life where they neither lurk into depression nor feel forced to adopt outward aggression.",
          },
          {
            title: "Holistic Health Safeguards",
            text: "Monitors parameters to ensure female students and staff remain strictly healthy both physically and mentally.",
          },
          {
            title: "Omnipresent Growth",
            text: "Places specific emphasis on the intentional advancement, development, and scaling of women in every single intellectual and socio-cultural sphere.",
          },
          {
            title: "Empowerment Frameworks",
            text: "Organizes structured events, community forums, and target workshops designed exclusively around complete women empowerment.",
          },
        ],
      },
    ],
    aside: [
      {
        kind: "people",
        heading: "Appointed Committee Members",
        icon: "Users",
        intro: "Cell Executive Council",
        items: [
          {
            name: "Dr. P. Vasuki",
            role: "Associate Professor & Head, Dept. of English",
            position: "Principal (i/c)",
          },
          { name: "Dr. A. Thamarai", role: "Assistant Professor of Physics" },
          { name: "Prof. N. Gajalakshmi", role: "Assistant Professor of Mathematics" },
          { name: "Prof. M. Malarvizhi", role: "Assistant Professor of Mathematics" },
          { name: "Prof. S. Bharathi", role: "Assistant Professor of English" },
        ],
      },
      {
        kind: "text",
        heading: "Support Architecture",
        icon: "ShieldAlert",
        body: "The cell focuses on cultivating an inclusive environment that actively helps women realize their maximum potential, giving their absolute best back to the academic ecosystem and global reality.",
      },
    ],
  }),

  page({
    slug: "placement",
    eyebrow: "Corporate Relations & Career Launchpad",
    title: "Placement & Career Guidance Cell",
    subtitle:
      "Bridging the gap between corporate industry networks and student talent through training, counseling, and recruitment drives.",
    blocks: [
      {
        kind: "text",
        heading: "Industry Integration Platform",
        icon: "Briefcase",
        body: "The Placement Cell acts as a vital platform that bridges corporate industries and the students of the College. The cell structures campus recruitment drives for both part-time and full-time career opportunities across diverse market sectors.\n\nSpecialized industry internship opportunities are actively created—focusing with particular attention on the practical requirements of the **Computer Science** student cohort. Beyond placements, individualized counseling is offered regarding job mapping and higher education tracks abroad.",
      },
      {
        kind: "cards",
        heading: "Strategic Objectives",
        icon: "Compass",
        intro:
          "The Career Guidance and Placement Cell drives day-to-day operations to fulfill three core institutional aims:",
        items: [
          {
            title: "Recruitment Sourcing",
            text: "Actively inviting recruiting agencies and premier corporate firms to conduct rigorous on-campus interviews for final-year UG and PG students.",
          },
          {
            title: "Database Sharing",
            text: "Formatting and securely sharing student credentials and databases for off-campus pooling and direct hiring avenues.",
          },
          {
            title: "Perspective Highlighting",
            text: "Organizing comprehensive career guidance programs for outgoing final-year students, highlighting future perspectives of higher education alongside upcoming job opportunities.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Skill Transformation & Free Coaching",
        icon: "BookOpen",
        body: "To transform and fulfill our career guidance mandates, the cell hosts **free coaching classes** for highly competitive examinations like the Civil Services (UPSC), TNPSC examinations, and Railway Recruitment Board (RRB) exams. These classes are handled in direct association with designated district employment officials.\n\nTo continually motivate, inspire, and guide students, the unit schedules structured leadership modules, skill development frameworks, and professional seminars by inviting domain experts and technical pioneers from various industries.",
      },
    ],
    aside: [
      {
        kind: "people",
        heading: "Placement Leadership",
        icon: "Users",
        items: [
          {
            name: "Dr. V. K. SIVAKUMAR",
            role: "Assistant Professor & Head, Department of Zoology",
            position: "Cell Coordinator",
          },
        ],
      },
      {
        kind: "list",
        heading: "Recruitment Hub Mobility",
        icon: "MapPin",
        intro:
          "In addition to on-campus drives, students are consistently mobilized and directed to attend highly competitive off-campus placement interviews across primary regional employment hubs:",
        items: ["Chennai Hub", "Vellore District Circuits"],
      },
      {
        kind: "list",
        heading: "Operational Highlights",
        icon: "Sparkles",
        items: [
          "Core & Off-Campus Pooling",
          "Public Sector Exam Training",
          "Higher Education Counseling",
        ],
      },
    ],
  }),

  page({
    slug: "anti-ragging",
    eyebrow: "Statutory Compliance & Student Safety",
    title: "Anti-Ragging & Anti-Eveteasing Committee",
    subtitle:
      "Enforcing strict statutory guidelines and active surveillance to sustain a secure, disciplined, and zero-tolerance campus.",
    blocks: [
      {
        kind: "text",
        heading: "Regulatory Mandate & History",
        icon: "Scale",
        body: "The Anti-Ragging Cell constitutes a core, mandatory element of the institution's student welfare mechanism. Established in strict alignment with the statutory guidelines of the University Grants Commission (UGC) under the Act of 1956, and modified under the **UGC Regulations on Curbing the Menace of Ragging in Higher Educational Institutions, 2009**, the setting up of this defensive framework is strictly compulsory.\n\n**Zero-Tolerance Charter:** The committee functions as the apex supervisory and advisory arm dedicated to preserving a permanent, absolute culture of a **Ragging-Free Campus Environment**.",
      },
      {
        kind: "cards",
        heading: "Core Strategic Objectives",
        icon: "CheckCircle",
        items: [
          {
            title: "Dehumanizing Awareness",
            text: "Educating the student collective regarding the dehumanizing psychological and legal effects inherent to the perversity of ragging.",
          },
          {
            title: "Continuous Surveillance",
            text: "Maintaining active, continuous watch, vigil, and situational mapping across campus spaces to completely block occurrence and recurrence.",
          },
          {
            title: "Stringent Enforcement",
            text: "Promptly, transparently, and rigorously processing any institutional or digital incidents brought directly to the committee's notice.",
          },
          {
            title: "Disciplinary Atmosphere",
            text: "Distributing an unambiguous, institutional notice that no form of harassment shall be tolerated, left unnoticed, or unpunished.",
          },
        ],
      },
      {
        kind: "list",
        heading: "Prohibited Offenses & Violations",
        icon: "AlertTriangle",
        twoCol: true,
        intro:
          "As per orders issued by the Hon’ble Supreme Court of India and subsequent UGC notifications, actions constituting ragging or human rights violations comprise:",
        items: [
          "Any act of indiscipline, teasing, or rudeness.",
          "Disrupting or blocking regular academic activities.",
          "Causing annoyance, hardship, or psychological apprehension.",
          "Financial extortion or forcing unlawful expenditure.",
          "Physical abuse, assault, or actions endangering health.",
          "Abuse via spoken words, emails, SMS, or public insults.",
          "Confinement, trespassing, intimidation, or conspiracy.",
          "Any structural infringement on human dignity.",
        ],
      },
      {
        kind: "list",
        heading: "Statutory Penal Actions",
        icon: "Gavel",
        twoCol: true,
        intro:
          "Any student found guilty of offenses inside or outside campus parameters will face immediate, severe penal enforcement:",
        items: [
          "Debarring from Sessional / University Exams",
          "Suspension from Attending Classes",
          "Withdrawal of Scholarships & Benefits",
          "Immediate Suspension from College",
          "Cancellation of Admission",
          "Withholding of Academic Results",
        ],
      },
    ],
    aside: [
      {
        kind: "text",
        heading: "Immediate Reporting Protocol",
        icon: "ShieldAlert",
        body: "Students suffering from or witnessing acts of ragging or eve-teasing must immediately contact the **Principal**, their respective **Head of Department (HOD)**, or any nearby faculty member to report the matter without delay.\n\n**Committee Monitoring Audit:** Convenes Every Single Month",
      },
      {
        kind: "people",
        heading: "Anti-Ragging Committee Members",
        icon: "Users",
        intro: "Statutory Board",
        items: [
          { name: "Dr. P. Vasuki", role: "Principal (i/c), Head & Assoc. Prof. of English" },
          { name: "Dr. V. K. Sivakumar", role: "Head & Assistant Professor of Zoology" },
          { name: "Dr. S. Karunanithi", role: "Head & Assistant Professor of Mathematics" },
          { name: "Dr. A. Thamarai", role: "Head & Assistant Professor of Physics" },
          { name: "Prof. L. Vikraman", role: "Assistant Professor of Mathematics" },
          { name: "Dr. M. Muralikrishna", role: "Physical Director" },
        ],
      },
    ],
  }),

  page({
    slug: "counseling",
    eyebrow: "Mental Health & Holistic Well-being",
    title: "Student Counseling & Mentorship Cell",
    subtitle:
      "Empowering students to overcome psychological, academic, and socio-cultural barriers within an absolute confidential ecosystem.",
    blocks: [
      {
        kind: "text",
        heading: "Personal Well-being & Care",
        icon: "Heart",
        body: "The Students Counselling Cell systematically facilitates the personal well-being of the student body through the dedicated support and guidance of trained counselors. It addresses diverse social and personal issues—including depression, low self-esteem, disruptive classroom behavior, and chronic stress—by conducting structural, individual counseling sessions.\n\n**Confidentiality Guarantee:** The cell guarantees a strictly confidential atmosphere in which students can securely talk through and discuss any mental, domestic, or environmental concerns they may have.",
      },
      {
        kind: "cards",
        heading: "Roles & Responsibilities",
        icon: "BrainCircuit",
        items: [
          {
            title: "Academic Support",
            text: "Helps students experiencing academic difficulties and offers tailored guidance and counseling to slow learners.",
          },
          {
            title: "Strengths Identification",
            text: "Assists individuals to map out their inner strengths and weaknesses to catalyze holistic personal development.",
          },
          {
            title: "Mental Health Literacy",
            text: "Organizes dedicated awareness lectures focused on mental health, resilience, and general addiction issues.",
          },
          {
            title: "Clinical Referrals",
            text: "Directs and refers students to professional psychiatrists or external clinicians for guidance in severe cases.",
          },
          {
            title: "Barrier Demolition",
            text: "Provides strategic toolkits to help students systematically overcome economic, social, and cultural barriers.",
          },
          {
            title: "Continuous Monitoring",
            text: "Performs continuous tracking via re-evaluation frameworks and recommends coping strategies for post-counseling issues.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Interpersonal Ecosystem Calibration",
        icon: "Users",
        body: "To create a comprehensive support network, the cell initiates customized counseling sessions aimed specifically at improving and calibrating the crucial **teacher-student relationship**.\n\nFurthermore, in resolving deep-seated or persistent student issues, the cell actively seeks the alignment and help of the **students' parents**, arranging joint counseling sessions whenever needed to establish stability.",
      },
    ],
    aside: [
      {
        kind: "people",
        heading: "Counselling Committee",
        icon: "Users",
        intro: "Advisory Board",
        items: [
          { name: "Dr. P. Vasuki", role: "Principal (i/c), Head & Assoc. Prof. of English" },
          { name: "Dr. V. K. Sivakumar", role: "Head & Assistant Professor of Zoology" },
          { name: "Dr. S. Karunanithi", role: "Head & Assistant Professor of Mathematics" },
          { name: "Dr. S. Sagayaraj", role: "Head & Assistant Professor of Commerce" },
        ],
      },
      {
        kind: "text",
        heading: "Cell Facilities",
        icon: "Landmark",
        body: "The institution facilitates the department with the proper private infrastructure and spaces required for running awareness programs and safe one-on-one sessions seamlessly.",
      },
    ],
  }),
];
